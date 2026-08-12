import { useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'

// ** MUI Imports
import { Divider, CardHeader, Grid, Card } from '@mui/material'

// ** ALL Imports
import TccDataTable from 'src/customComponents/data-table/table'
import { appErrors, SEARCH_DELAY_TIME } from 'src/AppConstants'
import { createPagination } from 'src/utils/sharedFunction'
import { ICommonPagination } from 'src/data/interface'
import { GET_RECENT_SEARCH_DATA } from 'src/services/AdminServices'


const PopularSearchModule = () => {

  // ** State's

  let timer: any;
  const [searchFilter, setSearchFilter] = useState('')
  const [getData, setGetData] = useState([]);
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" });
  const [isLoadingNew, setIsLoadingNew] = useState(true)

  // ** Get API
  const getAllDataApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await GET_RECENT_SEARCH_DATA(mbPagination);
      if (data.code === 200 || data.code === "200") {
        setGetData(data.data.result);
        setPagination(data.data.pagination)
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
    finally {
      setIsLoadingNew(false)
    }
  }

  const handleChangePerPageRows = (perPageRows: any) => {
    getAllDataApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleOnPageChange = (page: number) => {
    getAllDataApi({ ...pagination, current_page: page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getAllDataApi({ ...pagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })
  }
  const searchData = async () => {
    if (timer) {
      clearTimeout(timer);
    }

    timer = setTimeout(() => {
      getAllDataApi({ ...pagination, current_page: 1, search_text: searchFilter });
    }, SEARCH_DELAY_TIME);
  }

  // ** UseEffect's

  useEffect(() => {
    searchData();
  }, [searchFilter]);

  useEffect(() => {
    getAllDataApi(pagination);
  }, []);

  // ** Table column render
  const column = [
    {
      width: 150,

      value: 'full_name',
      headerName: 'User Name',
      field: 'full_name',
      text: 'text'
    },
    {
      width: 150,

      value: 'value',
      headerName: 'recent search',
      field: 'value',
      text: 'text'
    },
  ]

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='Recent Search History'></CardHeader>
          <Divider />
          <TccDataTable
            isLoading={isLoadingNew}
            column={column}
            rows={getData}
            handleSortChanges={handleChangeSortBy}
            pageSize={parseInt(pagination?.per_page_rows.toString())}
            onChangepage={handleOnPageChange}
            rowCount={pagination?.total_items}
            page={pagination?.current_page - 1}
            onPageChange={handleChangePerPageRows}
            iconTitle='recent search'
          />
        </Card>
      </Grid>
    </Grid>
  )
}


export default PopularSearchModule

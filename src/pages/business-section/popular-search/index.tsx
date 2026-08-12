import { useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'

// ** MUI Imports
import { Divider, CardHeader, Grid, Card } from '@mui/material'

// ** ALL Imports
import TccDataTable from 'src/customComponents/data-table/table'
import { appErrors, SEARCH_DELAY_TIME } from 'src/AppConstants'
import { createPagination } from 'src/utils/sharedFunction'
import { ICommonPagination } from 'src/data/interface'
import { DELETE_SEARCH_PRODUCT, GET_POPULAR_SEARCH_DATA } from 'src/services/AdminServices'
import DeleteDataModel from 'src/customComponents/delete-model'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
const PopularSearchModule = () => {

  // ** State's

  let timer: any;
  const [searchFilter, setSearchFilter] = useState('')
  const [showModel, setShowModel] = useState(false)
  const [id, setId] = useState("")
  const [getData, setGetData] = useState([]);
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" });
  const [isLoadingNew, setIsLoadingNew] = useState(true)

  // ** OnClick Handler
  const deleteOnClickHandler = async (data: any) => {
    setId(data.ids)
    setShowModel(!showModel)
  }

  // ** Get API

  const getAllDataApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await GET_POPULAR_SEARCH_DATA(mbPagination);
      if (data.code === 200 || data.code === "200") {
        let uniqueIdData: any = []
        data.data.result.map((value: any, index: any) => {
          const data: any = {
            id: index + 1, value: value.value, count: value.count, ids: value.ids
          }
          uniqueIdData.push(data)
        })
        setGetData(uniqueIdData);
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


  // ** Delete API
  const deleteApi = async () => {
    try {
      const data = await DELETE_SEARCH_PRODUCT(id);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setShowModel(!showModel)
        getAllDataApi(pagination)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
        position: "top-left"
      })
    }
  }

  // ** Table column render
  const router = useRouter()
  const currentpath = router.pathname

  const permissions = GetPermissions(currentpath)

  const column = [
    {
      width: 100,

      headerName: 'Action',
      field: 'action',
      deleted: 'deleted',
      nameAction: permissions,
      deletedOnClick: deleteOnClickHandler
    },

    {
      width: 150,

      value: 'value',
      headerName: 'popular search',
      field: 'value',
      text: 'text'
    },
    {
      width: 150,

      value: 'count',
      headerName: 'count',
      field: 'count',
      text: 'text'
    },

  ]

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='Popular Search History'></CardHeader>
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
            iconTitle='Popular search'
          />
          <DeleteDataModel showModel={showModel} toggle={(show: any) => setShowModel(show)} onClick={deleteApi} />
        </Card>
      </Grid>
    </Grid>
  )
}


export default PopularSearchModule

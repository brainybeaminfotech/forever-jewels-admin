// ** MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import CardHeader from '@mui/material/CardHeader'
import { Divider } from '@mui/material'
import TCCTableHeader from 'src/customComponents/data-table/header'
import { useEffect, useRef, useState } from 'react'
import TccDataTable from 'src/customComponents/data-table/table'
import TccSelect from 'src/customComponents/Form-Elements/select'
import { Box, width } from '@mui/system'
import { ICommonOrderPagination, ICommonPagination } from 'src/data/interface'
import { GET_ORDER_TRANSACTION } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { SEARCH_DELAY_TIME, appErrors } from 'src/AppConstants'
import { createPagination } from 'src/utils/sharedFunction'
import OrderTransaction from 'src/componets/Icons/OrderTransaction'
import HelpButton from 'src/componets/HelpButton'

const initialOptions = [

  { title: 'All', id: 1 },
  { title: 'Pending', id: 2 },
  { title: "Success", id: 3 },
  { title: "Failed", id: 4 },


]

const TransactionOrder = () => {

  let timer: any
  const [searchFilter, setSearchFilter] = useState()
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" })
  const [result, setResult] = useState([])
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const timerRef = useRef<NodeJS.Timeout | null>(null);


  /////////////////////// GET API ////////////////////////////

  const getAllApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await GET_ORDER_TRANSACTION(mbPagination);
      if (data.code === 200 || data.code === "200") {
        setPagination(data.data.pagination)
        setResult(data.data.result)
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
    finally {
      setIsLoadingNew(false)
    }

    return false;
  }

  const handleChangePerPageRows = (perPageRows: any) => {
    getAllApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getAllApi({ ...pagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })
  }

  const searchBusinessUser = async () => {
    getAllApi({
      ...pagination,
      current_page: 1,
      search_text: searchFilter,
    });
  };

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    if (searchFilter) {
      timerRef.current = setTimeout(() => {
        searchBusinessUser();
      }, SEARCH_DELAY_TIME);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [searchFilter]);

  const column = [

    {
      width: 250,
      value: 'user_name',
      headerName: 'Name',
      field: 'user_name',
      gustName: 'gustName',
      value2: 'gust_name',
    },
    {
      width: 280,
      value: 'user_email',
      headerName: 'Email',
      field: 'user_email',
      gustEmail: 'gustEmail',
      value2: 'gust_email',
    },
    {
      width: 180,
      value: 'order_number',
      headerName: 'Order Number',
      field: 'order_number',
      text: 'text'
    },
    {
      width: 180,
      value: 'payment_transaction_id',
      headerName: 'Transaction ID',
      field: 'payment_transaction_id',
      text: 'text'
    },
    {
      width: 150,
      value: 'order_amount',
      headerName: 'Order Amount',
      field: 'order_amount',
      amount: 'amount'
    },
    {
      value: 'user_name',
      headerName: 'Guest account',
      GuestAccount: 'GuestAccount',
      width: 150,
      field: 'guest account'


    },
    {
      width: 150,
      headerName: 'Payment Status',
      field: 'Payment status',
      payment_status_chip: 'payment_status_chip',
      value: 'payment_status',
      sortable: false
    },

  ]

  return (
    <Grid container spacing={0}>
      <Grid container spacing={0}>
  <Grid item xs={12}>
    <CardHeader
      title={
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <OrderTransaction />
          <span>Order Transaction</span>
        </Box>
      }
      action={
        <HelpButton href="https://tcc-web-document.vercel.app/docs/order-management/order-transactions" />
      }
    />
  </Grid>
</Grid>
      <Grid item xs={12}>
        <Card>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

            <TCCTableHeader
              value={searchFilter}
              onChange={(e: any) => {
                setSearchFilter(e.target.value)
                if (e.target.value === "") {
                  getAllApi({
                    ...pagination,
                    current_page: 1,
                    search_text: e.target.value,
                  });
                }
              }}
            />
            {/* <TccSelect
              sx={{ mr: 4 }}
              inputLabel="Select"
              defaultValue=""
              label='Select'
              Options={initialOptions}
            /> */}
          </Box>
          <TccDataTable
            isLoading={isLoadingNew}
            column={column}
            rows={result}
            pageSize={parseInt(pagination.per_page_rows.toString())}
            rowCount={pagination.total_items}
            handleSortChanges={handleChangeSortBy}
            page={pagination.current_page - 1}
            onPageChange={handleChangePerPageRows}
          />
        </Card>
      </Grid>
    </Grid>
  )
}

export default TransactionOrder

// ** MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import { Typography } from '@mui/material'
import { forwardRef, useEffect, useRef, useState } from 'react'
import TccDataTable from 'src/customComponents/data-table/table'
import { Box } from '@mui/system'
import Router from 'next/router'
import { ICommonOrderPagination } from 'src/data/interface'
import { GET_ALL_ORDERS } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { SEARCH_DELAY_TIME, appErrors } from 'src/AppConstants'
import { createOrderPagination } from 'src/utils/sharedFunction'
import { OrderStatus } from 'src/data/type'
import format from 'date-fns/format'
import DatePickerWrapper from 'src/@core/styles/libs/react-datepicker'
import moment from 'moment'
import { useRouter } from 'next/router'
import GetPermissions from 'src/services/GetPermissions'
import TccTab from 'src/@core/components/TccTab'
import NewOrderIcon from 'src/componets/Icons/NewOrderIcon'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import CustomDateRangePickerSingle from 'src/customComponents/Form-Elements/date-picker'
import HelpButton from 'src/componets/HelpButton'

interface PickerProps {
  label?: string
  end: Date | number
  start: Date | number
}

type DateType = Date | undefined

type statusCount = {
  all_order: number
  total_pending_order: number
  total_confirm_order: number
  total_in_process_order: number
  total_out_of_delivery_order: number
  total_delivery_order: number
  total_returned_order: number
  total_cancel_order: number
  total_fail_order: number
}
const OrdersList = () => {

  let timer: any;

  const [searchFilter, setSearchFilter] = useState()

  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [pagination, setPagination] = useState({ ...createOrderPagination(), order_status: 0 })
  const [result, setResult] = useState<any>()
  const [count, setCount] = useState<Partial<statusCount>>({})
  const [orderDate, setOrderDate] = useState({})
  const [pageSize, setPageSize] = useState(10)
  const [orderNumber, setOrderNumber] = useState('')
  const [orderStatus, setOrderStatus] = useState<number>()
  const [selectedTab, setSelectedTab] = useState("");
  const [isLoading, setIsLoading] = useState(true)
  const today = new Date();
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const lastWeek = new Date();
  lastWeek.setDate(today.getDate() - 7);
  const [dateRange, setDateRange] = useState({
    startDate: lastWeek as Date | null,
    endDate: today as Date | null,
    key: 'selection',
  });
  const handleDateRangeChange = (range: { startDate: Date | null; endDate: Date | null; key: string }) => {
    setDateRange(range);
  };

  useEffect(() => {
    if (!dateRange?.startDate || !dateRange?.endDate) {
      return
    }

    getAllApi({
      ...pagination,
      order_status: orderStatus ?? 0,
      current_page: 1,
      start_date: moment(dateRange.startDate).format('ddd MMM DD YYYY'),
      end_date: moment(dateRange.endDate).format('ddd MMM DD YYYY'),
    })
  }, [dateRange, orderStatus])

  const viewOnClickHandler = (data: any) => {
    Router.push({ pathname: "/orders/orders-details", query: { orderNumber: data.order_number } })
  }

  /////////////////////// GET API ///////////////////////

  const getAllApi = async (mbPagination: ICommonOrderPagination) => {

    try {
      const data = await GET_ALL_ORDERS(mbPagination);


      if (data.code === 200 || data.code === "200") {

        setPagination(data.data.pagination)
        const finalData: any[] = []
        data?.data?.result?.map((t: any) => {
          const data: any = {
            id: t?.id ?? t?.order_number, user_id: t?.user_id, sub_total: t?.sub_total ?? 0, total_tax: t?.total_tax ?? 0, order_taxs: t?.order_taxs, order_number: t?.order_number, order_date: t?.order_date, user_name: t?.user_name ?? '-',
            email: t?.email ?? '-', order_total: t?.order_total ?? 0, order_status: t?.order_status, payment_status: t?.payment_status,
            currency_symbol: t?.currency_symbol, currency_symbol_placement: t?.currency_symbol_placement, currency_code: t?.currency_code,
            currency_value: t?.currency_value
          }
          finalData.push(data)
        })
        setResult(finalData)
        setCount(data.data.count || {})
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
    finally {
      setIsLoading(false)
    }

    return false;
  }

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    if (searchFilter && dateRange) {
      timerRef.current = setTimeout(() => {
        getAllApi({
          ...pagination,
          search_text: searchFilter,
          start_date: moment(dateRange?.startDate).format("ddd MMM DD YYYY"),
          end_date: moment(dateRange?.endDate).format("ddd MMM DD YYYY"),
        });
      }, SEARCH_DELAY_TIME);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [searchFilter, dateRange]);

  const handleChangePerPageRows = (perPageRows: any) => {
    if (startDate !== null && endDate !== null) {
      getAllApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1, order_status: orderStatus, start_date: (moment(dateRange?.startDate).format('ddd MMM DD YYYY')), end_date: (moment(dateRange?.endDate).format('ddd MMM DD YYYY')) })
    } else {
      getAllApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1, order_status: orderStatus, start_date: (moment(dateRange?.startDate).format('ddd MMM DD YYYY')), end_date: (moment(dateRange?.endDate).format('ddd MMM DD YYYY')) })
    }
  }

  const handleOnPageChange = (page: number) => {
    getAllApi({ ...pagination, current_page: page + 1, order_status: orderStatus, start_date: (moment(dateRange?.startDate).format('ddd MMM DD YYYY')), end_date: (moment(dateRange?.endDate).format('ddd MMM DD YYYY')) })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getAllApi({ ...pagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort), start_date: (moment(dateRange?.startDate).format('ddd MMM DD YYYY')), end_date: (moment(dateRange?.endDate).format('ddd MMM DD YYYY')) })
  }

  const router = useRouter()
  const currentpath = router.pathname

  const permissions = GetPermissions(currentpath)

  const PageName = router.pathname.split("/")[1];
  const handleOnChangeDate = (dates: [Date | null, Date | null]) => {
    const [start, end] = dates;
    setStartDate(start);
    setEndDate(end);
  };
  const formattedRange =
    startDate && endDate
      ? `${format(startDate, 'yyyy-MM-dd')} to ${format(endDate, 'yyyy-MM-dd')}`
      : '';
  const column = [
    {
      width: 90,
      headerName: 'Action',
      field: 'action',
      view: 'view',
      nameAction: permissions,
      viewOnClick: viewOnClickHandler
    },
    {
      value: 'order_number',
      headerName: 'Order Number',
      field: 'order_number',
      text: 'text',
      width: 140,
    },
    {
      value: 'order_date',
      headerName: 'date',
      field: 'order_date',
      date: 'date',
      width: 100,
    },
    {
      value: 'user_name',
      headerName: 'Customer Name',
      field: 'customer Name',
      gustName: 'gustName',
      value2: 'full_name',
      width: 180,
      sortable: false
    },

    {
      value: 'email',
      headerName: 'email',
      field: 'email',
      gustName: 'gustName',
      value1: 'email',
      width: 250,
      sortable: false
    },
    {
      width: 130,
      value: 'order_total',
      headerName: 'Total',
      field: 'order_total',
      price: 'price',

    },
    {
      value: 'user_name',
      headerName: 'Guest account',
      GuestAccount: 'GuestAccount',
      width: 150,
      field: 'guest account',
      sortable: false

    },
    {
      headerName: 'order status',
      field: 'order_status',
      value: 'order_status',
      order_status_chip: "order_status_chip",
      width: 150,
    },
    {
      width: 150,
      headerName: 'payment status',
      field: 'payment_status',
      value: 'payment_status',
      payment_status_chip: "payment_status_chip",

    },

  ]


  const handleOnChange = (dates: any) => {
    const [start, end] = dates
    if (start !== null && end !== null) {
      getAllApi({ ...pagination, current_page: 1, order_status: orderStatus, start_date: (moment(start).format('ddd MMM DD YYYY')), end_date: (moment(end).format('ddd MMM DD YYYY')), sort_by: "id", order_by: "asc" })
    }
    setStartDate(start)
    setEndDate(end)
  }

  const CustomInput = forwardRef((props: PickerProps, ref) => {
    const startDate = props.start !== null ? format(props.start, 'MM/dd/yyyy') : ''
    const endDate = props.end !== null ? ` - ${format(props.end, 'MM/dd/yyyy')}` : ''
    const value = `${startDate}${endDate !== null ? endDate : ''}`

    return <TccInput

      sx={{ mb: 4 }}
      size='small'
      fullWidth
      inputRef={ref}
      label={props.label || ''} {...props}
      value={value}
    />
  })

  return (
    <Grid container spacing={6}>

      <Grid item xs={12}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          width: "100%",
          mb: 3,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
          <NewOrderIcon />
          <Typography
            sx={{
              fontWeight: 600,
              fontSize: 16,
              color: "#161616",
              textTransform: "capitalize",
            }}
          >
            {PageName}
          </Typography>
        </Box>
          <HelpButton href="https://tcc-web-document.vercel.app/docs/order-management/orders" />
        </Box>
        <Box sx={{ width: '100%', overflowX: 'auto', pb: 4 }}>
          <Box sx={{
            display: 'flex',
            justifyContent: 'flex-start',
            alignItems: 'center',
            gap: 2,
            fontSize: 'medium',
            flexWrap: 'nowrap',
            whiteSpace: 'nowrap',
            overflowX: 'auto',
            pb: 1,
            '&::-webkit-scrollbar': { display: 'none' }

          }}>
            <TccTab name="All" count={count.all_order} onClick={() => setOrderStatus(OrderStatus.All)} selectedTab={selectedTab} onSelect={setSelectedTab} />
            <TccTab name="Pending" count={count.total_pending_order} onClick={() => setOrderStatus(OrderStatus.Pending)} selectedTab={selectedTab} onSelect={setSelectedTab} />
            <TccTab name="Confirmed" count={count.total_confirm_order} onClick={() => setOrderStatus(OrderStatus.Confirmed)} selectedTab={selectedTab} onSelect={setSelectedTab} />
            <TccTab name="Processing" count={count.total_in_process_order} onClick={() => setOrderStatus(OrderStatus.Processing)} selectedTab={selectedTab} onSelect={setSelectedTab} />
            <TccTab name="Out For delivery" count={count.total_out_of_delivery_order} onClick={() => setOrderStatus(OrderStatus.OutOfDelivery)} selectedTab={selectedTab} onSelect={setSelectedTab} />
            <TccTab name="Delivered" count={count.total_delivery_order} onClick={() => setOrderStatus(OrderStatus.Delivered)} selectedTab={selectedTab} onSelect={setSelectedTab} />
            <TccTab name="Returned" count={count.total_returned_order} onClick={() => setOrderStatus(OrderStatus.Returned)} selectedTab={selectedTab} onSelect={setSelectedTab} />
            <TccTab name="Failed" count={count.total_fail_order} onClick={() => setOrderStatus(OrderStatus.Failed)} selectedTab={selectedTab} onSelect={setSelectedTab} />
            <TccTab name="Cancelled" count={count.total_cancel_order} onClick={() => setOrderStatus(OrderStatus.Canceled)} selectedTab={selectedTab} onSelect={setSelectedTab} />
          </Box>
        </Box>

        <Card>


          <Box sx={{ display: 'flex', mb: 3, mt: 5, ml: 7, alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, width: "40%" }}>
              <TccInput
                sx={{ flex: 1, mt: 1.1 }}
                size="small"
                value={searchFilter}
                placeholder="Search"

                onChange={(e: any) => {
                  setSearchFilter(e.target.value)
                  if (e.target.value === "") {
                    getAllApi({
                      ...pagination,
                      search_text: e.target.value,
                      start_date: moment(dateRange?.startDate).format("ddd MMM DD YYYY"),
                      end_date: moment(dateRange?.endDate).format("ddd MMM DD YYYY"),
                    });
                  }
                }}

              />
            </Box>

            <DatePickerWrapper sx={{ mr: 5 }} >
              <CustomDateRangePickerSingle range={dateRange} onChange={handleDateRangeChange} />
            </DatePickerWrapper>
          </Box>

          <Box sx={{ width: '100%' }}>
            <TccDataTable
              isLoading={isLoading}
              column={column}
              rows={result}
              handleSortChanges={handleChangeSortBy}
              pageSize={parseInt(pagination.per_page_rows.toString())}
              rowCount={pagination.total_items}
              page={pagination.current_page - 1}
              onPageChange={handleChangePerPageRows}
            />
          </Box>
        </Card>
      </Grid>
    </Grid>
  )
}

export default OrdersList

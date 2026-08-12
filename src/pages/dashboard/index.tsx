import { Icon } from "@iconify/react"
import { Box, Card, CardContent, Dialog, Grid, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TablePagination, TableRow, Typography } from "@mui/material"
import Router from "next/router"
import { use, useEffect, useState } from "react"
import { toast } from "react-hot-toast"
import { COMPANY_KEY, DATEPICKER_DATE_FORMAT } from "src/AppConfig"
import { appErrors } from "src/AppConstants"
import DashboardIcon from "src/componets/Icons/DashboardIcon"
import { GET_ALL_DASHBOARD, GET_ENQUIRIES, GET_RECENT_ORDERS } from "src/services/AdminServices"
import CanceledIcon from "src/componets/Icons/DashboardIcon/CanceledIcon"
import ConfirmedIcon from "src/componets/Icons/DashboardIcon/ConfirmedIcon"
import Delivered from "src/componets/Icons/DashboardIcon/Delivered"
import InProgressIcon from "src/componets/Icons/DashboardIcon/Inprogress"
import FailedIcon from "src/componets/Icons/DashboardIcon/FailedIcon"
import OutOfDelivery from "src/componets/Icons/DashboardIcon/OutOfDelivery"
import ReturnedIcon from "src/componets/Icons/DashboardIcon/ReturnedIcon"
import OrderIcon from "src/componets/Icons/DashboardIcon/OrdersIcon"
import { useRouter } from "next/router"
import StarFavicon from "src/componets/Icons/DashboardIcon/StarFavicon"
import RevenueChart from "./RevenueChart"
import EnquireIcon from "src/componets/Icons/DashboardIcon/EnquireIcon"
import MyAreaChart from "./EnquireChart"
import StatusBadge from "src/customComponents/Status-Badge"
import moment from "moment"
import ThreeDotIcon2 from "src/componets/Icons/threeDotIocn"
import WebButton from "src/componets/Button"
import { getCompanyKey, getWebSetting } from "src/utils/helper"
import MonthPicker from "src/customComponents/Form-Elements/month-picker-button"
import MonthPickerWithButton from "src/customComponents/Form-Elements/month-picker-button"
import dayjs, { Dayjs } from "dayjs";
import DateRangePicker from "src/customComponents/Form-Elements/month-picker-button"
import { ICommonOrderPagination, ICommonPagination } from "src/data/interface"
import { createOrderPagination, createPagination } from "src/utils/sharedFunction"
import { usePermissions } from "src/customComponents/IsDisabled"
import useViewPermissions from "src/services/UseViewPermission"
import HelpButton from "src/componets/HelpButton"

type OrderStatisticsData = {
  new_order: number
  Confirm_order: number
  In_process_order: number
  out_of_delivery_order: number
  delivery_order: number
  cancel_order: number
  return_order: number
  failed_order: number
  total_order: number
  total_revenue: any
  new_order_last_week: any
  confirm_order_last_week: any
  In_process_order_last_week: any
  out_of_delivery_order_last_week: any
  delivery_order_last_week: any
  cancel_order_last_week: any
  return_order_last_week: any
  failed_order_last_week: any
  order_revenue: any
}

type TotalRevenue = {
  total: number
}

type TotalItem = {
  item: any
}
const Home = () => {
  // ---- Constants ----
  const webSetting = getWebSetting();

  const [result, setResult] = useState<Partial<OrderStatisticsData>>({})
  const [totalRevenue, setTotalRevenue] = useState<Partial<TotalRevenue>>({})
  const [totalItem, setTotalItem] = useState<Partial<TotalItem>>({})
  const [topSellingProduct, setTopSellingProduct] = useState<{ id: number, name: any, sku: any, slug: any, order_count: number, image_path: any }[]>([])
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [recentEnquiries, setRecentEnquiries] = useState<any[]>([])
  const [openCalendar, setOpenCalendar] = useState(false)
  const [enquiries, setEnquiries] = useState([])
  const [pagination, setPagination] = useState({ ...createOrderPagination(), order_status: 0 })
  const [ordersPagination, setOrdersPagination] = useState({ ...createPagination() })
  const [enquiriesPagination, setEnquiriesPagination] = useState({ ...createPagination() })
  const [totalEnq, setTotalEnq] = useState(0)
  const router = useRouter()
  const currentPath = router.pathname.replace(/^\/+/, "");
  const { isOrderView, isProductView } = useViewPermissions();

  const [startDate, setStartDate] = useState<Date | null>(
    dayjs().subtract(2, "month").startOf("month").toDate()
  );
  const [endDate, setEndDate] = useState<Date | null>(
    dayjs().toDate()
  );
  const [image, setImage] = useState('')
  const [popupImage, setPopupImage] = useState<string | null>(null);
  const [popupPosition, setPopupPosition] = useState<{ x: number; y: number } | null>(null);


  const orderStatus: any = {
    1: { title: 'Pending', color: 'primary' },
    2: { title: 'Confirmed', color: 'success' },
    3: { title: 'Processing', color: 'warning' },
    4: { title: 'Out For Delivery', color: 'info' },
    5: { title: 'Delivered', color: 'success' },
    6: { title: 'Returned', color: 'warning' },
    7: { title: "Failed", color: "error" },
    8: { title: "Cancelled", color: "error" }
  }

  const paymentStatusList: any = {
    0: { title: 'Pending', color: 'error' },
    1: { title: 'Paid', color: 'success' },
    2: { title: 'Failed', color: 'error' }
  }
  const orderStatus2: any = {
    1: { title: 'Pending', color: '#F5FAFF', textColor: '#161616' },
    2: { title: 'Confirmed', color: '#28C76F29', textColor: '#28C76F' },
    3: { title: 'Processing', color: '#ff9800', textColor: '#ffffff' },
    4: { title: 'Out For Delivery', color: '#2196f3', textColor: '#ffffff' },
    5: { title: 'Delivered', color: '#28C76F29', textColor: '#ffffff' },
    6: { title: 'Returned', color: '	#ff9800', textColor: '#ffffff' },
    7: { title: "Failed", color: "#FFE0E0", textColor: '#B00101' },
    8: { title: "Cancelled", color: "#FFE0E0", textColor: '#B00101' }
  }
  const paymentStatusList2: any = {
    0: { title: 'Pending', color: '#FFE0E0', textColor: '#B00101' },
    1: { title: 'Paid', color: '#28C76F29', textColor: '#28C76F' },
    2: { title: 'Failed', color: '#FFE0E0', textColor: '#B00101' }
  }



  /////////////////////// GET API ///////////////////////

  const getAllApi = async (mbPagination: ICommonOrderPagination) => {
    try {
      const data = await GET_ALL_DASHBOARD(mbPagination);
      if (data.code === 200 || data.code === "200") {
        setResult(data.data)
        setTotalRevenue(data.data.total_revenue)
        setTotalItem(data.data.total_items)
        setEnquiries(data?.data?.enquiries)
        const topSellingTableData = [];
        for (const item of data.data.top_selling_product) {
          topSellingTableData.push({ id: item.product_id, name: item.name, sku: item.sku, slug: item.slug, order_count: item.order_count, image_path: item.image_path });
        }
        setTopSellingProduct(topSellingTableData)
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
    }

    return false;
  }
  const getRecentOrders = async (mbPagination: ICommonPagination) => {
    try {
      const result = await GET_RECENT_ORDERS(mbPagination);
      if (result.code === 200 || result.code === "200") {
        setRecentOrders(result.data.result);
        setOrdersPagination(result.data.pagination);
      }
    } catch (error: any) {
      toast.error(error?.data?.message)
    }
  };
  const getRecentEnquiries = async (mbPagination: ICommonPagination) => {
    try {
      const result = await GET_ENQUIRIES(mbPagination)
      if (result.code === 200 || result.code === "200") {
        setRecentEnquiries(result?.data?.result)
        setEnquiriesPagination(result.data.pagination)
      }
    } catch (error: any) {
      toast.error(error?.data?.message)
    }
  }

  const handleOrdersPageChange = (_: unknown, page: number) => {
    getRecentOrders({ ...ordersPagination, current_page: page + 1 })
  }

  const handleOrdersRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    getRecentOrders({
      ...ordersPagination,
      per_page_rows: parseInt(event.target.value, 10),
      current_page: 1,
    })
  }

  const handleEnquiriesPageChange = (_: unknown, page: number) => {
    getRecentEnquiries({ ...enquiriesPagination, current_page: page + 1 })
  }

  const handleEnquiriesRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    getRecentEnquiries({
      ...enquiriesPagination,
      per_page_rows: parseInt(event.target.value, 10),
      current_page: 1,
    })
  }

  useEffect(() => {
    getRecentEnquiries({ ...createPagination() })
  }, [])
  useEffect(() => {
    getRecentOrders({ ...createPagination() })
  }, [])

  useEffect(() => {
    const total = enquiries?.reduce((acc: number, enq: any) => acc + parseInt(enq.count || "0"), 0);
    setTotalEnq(total);
  }, [enquiries]);

  const handleDateChange = (start: Date | null, end: Date | null) => {
    setStartDate(start);
    setEndDate(end);
  };

  useEffect(() => {
    const formattedStart = startDate ? dayjs(startDate).format('ddd MMM DD YYYY') : null;
    const formattedEnd = endDate ? dayjs(endDate).format('ddd MMM DD YYYY') : null;

    getAllApi({ ...pagination, start_date: formattedStart, end_date: formattedEnd });
  }, [startDate, endDate]);


  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, m: 3 }}>
        <DashboardIcon />
        <h2 style={{ margin: 0, marginBottom: 8, fontSize: 16, fontWeight: 600, textTransform: 'uppercase', color: '#161616' }} className={"MuiCardHeader-title"}>{currentPath}</h2>
        <Box sx={{ ml: 'auto' }}>
          <HelpButton href="https://tcc-web-document.vercel.app/docs/dashboard-overview" />
        </Box>
      </Box>
      <Grid container spacing={7} mb={6}>
        {/* Card 1 */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
            <CardContent sx={{ margin: '5px' }}>
              <Box display="flex" alignItems="center" gap={3}>
                <OrderIcon />
                <Typography sx={{ fontSize: 24, fontWeight: 500, color: '#161616', lineHeight: '38px' }}>{result.new_order}</Typography>
              </Box>

              <Typography sx={{ fontSize: 15, color: "#808080", fontWeight: 400, lineHeight: '22px', mt: '2px' }}>No. of Orders</Typography>
              <Box sx={{ display: 'flex', gap: 2, mt: '2px' }}>
                <Typography
                  sx={{
                    lineHeight: '22px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                >
                  {`${result?.new_order_last_week?.percentChange >= 0 ? '+' : ''}${Number(result?.new_order_last_week?.percentChange || 0).toFixed(2)}%`}
                </Typography>
                <Typography sx={{ fontSize: 13, color: "#B4B4B4", fontWeight: 400, lineHeight: '20px' }}>than last week</Typography>

              </Box>



            </CardContent>
          </Card>
        </Grid>

        {/* Card 2 */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
            <CardContent sx={{ margin: '8px' }}>
              <Box display="flex" alignItems="center" gap={3}>
                <ConfirmedIcon />
                <Typography sx={{ fontSize: 24, fontWeight: 500, color: '#161616', lineHeight: '38px' }}>{result.Confirm_order}</Typography>
              </Box>

              <Typography sx={{ fontSize: 15, color: "#808080", fontWeight: 400, lineHeight: '22px', mt: '2px' }}>Confirm Orders</Typography>
              <Box sx={{ display: 'flex', gap: 2, mt: '2px' }}>
                {`${result?.confirm_order_last_week?.percentChange >= 0 ? '+' : ''}${Number(result?.confirm_order_last_week?.percentChange || 0).toFixed(2)}%`}
                <Typography sx={{ fontSize: 13, color: "#B4B4B4", fontWeight: 400, lineHeight: '20px' }}>than last week</Typography>

              </Box>



            </CardContent>
          </Card>
        </Grid>

        {/* Card 3 */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
            <CardContent sx={{ margin: '8px' }}>
              <Box display="flex" alignItems="center" gap={3}>
                <InProgressIcon />
                <Typography sx={{ fontSize: 24, fontWeight: 500, color: '#161616', lineHeight: '38px' }}>{result.In_process_order}</Typography>
              </Box>

              <Typography sx={{ fontSize: 15, color: "#808080", fontWeight: 400, lineHeight: '22px', mt: '2px' }}>In Process</Typography>
              <Box sx={{ display: 'flex', gap: 2, mt: '2px' }}>
                {`${result?.In_process_order_last_week?.percentChange >= 0 ? '+' : ''}${Number(result?.In_process_order_last_week?.percentChange || 0).toFixed(2)}%`}
                <Typography sx={{ fontSize: 13, color: "#B4B4B4", fontWeight: 400, lineHeight: '20px' }}>than last week</Typography>

              </Box>



            </CardContent>
          </Card>
        </Grid>

        {/* Card 4 */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
            <CardContent sx={{ margin: '8px' }}>
              <Box display="flex" alignItems="center" gap={3}>
                <OutOfDelivery />
                <Typography sx={{ fontSize: 24, fontWeight: 500, color: '#161616', lineHeight: '38px' }}>{result.out_of_delivery_order}</Typography>
              </Box>

              <Typography sx={{ fontSize: 15, color: "#808080", fontWeight: 400, lineHeight: '22px', mt: '2px' }}>Out of delivery</Typography>
              <Box sx={{ display: 'flex', gap: 2, mt: '2px' }}>
                {`${result?.out_of_delivery_order_last_week?.percentChange >= 0 ? '+' : ''}${Number(result?.out_of_delivery_order_last_week?.percentChange || 0).toFixed(2)}%`}
                <Typography sx={{ fontSize: 13, color: "#B4B4B4", fontWeight: 400, lineHeight: '20px' }}>than last week</Typography>

              </Box>



            </CardContent>
          </Card>
        </Grid>
        {/* Card 4 */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
            <CardContent sx={{ margin: '8px' }}>
              <Box display="flex" alignItems="center" gap={3}>
                <Delivered />
                <Typography sx={{ fontSize: 24, fontWeight: 500, color: '#161616', lineHeight: '38px' }}>{result.delivery_order}</Typography>
              </Box>

              <Typography sx={{ fontSize: 15, color: "#808080", fontWeight: 400, lineHeight: '22px', mt: '2px' }}>Delivered</Typography>
              <Box sx={{ display: 'flex', gap: 2, mt: '2px' }}>
                {`${result?.delivery_order_last_week?.percentChange >= 0 ? '+' : ''}${Number(result?.delivery_order_last_week?.percentChange || 0).toFixed(2)}%`}
                <Typography sx={{ fontSize: 13, color: "#B4B4B4", fontWeight: 400, lineHeight: '20px' }}>than last week</Typography>

              </Box>



            </CardContent>
          </Card>
        </Grid>
        {/* Card 4 */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
            <CardContent sx={{ margin: '8px' }}>
              <Box display="flex" alignItems="center" gap={3}>
                <CanceledIcon />
                <Typography sx={{ fontSize: 24, fontWeight: 500, color: '#161616', lineHeight: '38px' }}>{result.cancel_order}</Typography>
              </Box>

              <Typography sx={{ fontSize: 15, color: "#808080", fontWeight: 400, lineHeight: '22px', mt: '2px' }}>Cancelled</Typography>
              <Box sx={{ display: 'flex', gap: 2, mt: '2px' }}>
                {`${result?.cancel_order_last_week?.percentChange >= 0 ? '+' : ''}${Number(result?.cancel_order_last_week?.percentChange || 0).toFixed(2)}%`}
                <Typography sx={{ fontSize: 13, color: "#B4B4B4", fontWeight: 400, lineHeight: '20px' }}>than last week</Typography>

              </Box>



            </CardContent>
          </Card>
        </Grid>
        {/* Card 4 */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
            <CardContent sx={{ margin: '8px' }}>
              <Box display="flex" alignItems="center" gap={3}>
                <ReturnedIcon />
                <Typography sx={{ fontSize: 24, fontWeight: 500, color: '#161616', lineHeight: '38px' }}>{result.return_order}</Typography>
              </Box>

              <Typography sx={{ fontSize: 15, color: "#808080", fontWeight: 400, lineHeight: '22px', mt: '2px' }}>Return</Typography>
              <Box sx={{ display: 'flex', gap: 2, mt: '2px' }}>
                {`${result?.return_order_last_week?.percentChange >= 0 ? '+' : ''}${Number(result?.return_order_last_week?.percentChange || 0).toFixed(2)}%`}
                <Typography sx={{ fontSize: 13, color: "#B4B4B4", fontWeight: 400, lineHeight: '20px' }}>than last week</Typography>

              </Box>



            </CardContent>
          </Card>
        </Grid>
        {/* Card 4 */}
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, boxShadow: 3 }}>
            <CardContent sx={{ margin: '8px' }}>
              <Box display="flex" alignItems="center" gap={3}>
                <FailedIcon />
                <Typography sx={{ fontSize: 24, fontWeight: 500, color: '#161616', lineHeight: '38px' }}>{result.failed_order}</Typography>
              </Box>

              <Typography sx={{ fontSize: 15, color: "#808080", fontWeight: 400, lineHeight: '22px', mt: '2px' }}>Failed</Typography>
              <Box sx={{ display: 'flex', gap: 2, mt: '2px' }}>
                {`${result?.failed_order_last_week?.percentChange >= 0 ? '+' : ''}${Number(result?.failed_order_last_week?.percentChange || 0).toFixed(2)}%`}
                <Typography sx={{ fontSize: 13, color: "#B4B4B4", fontWeight: 400, lineHeight: '20px' }}>than last week</Typography>

              </Box>



            </CardContent>
          </Card>
        </Grid>
      </Grid>
      <Card sx={{ borderRadius: '12px' }}>
        <CardContent>
          <Box display={"flex"} alignItems={"center"} justifyContent={'space-between'}>
            <Box >
              <Typography sx={{ fontSize: '18px', fontWeight: '500', color: '#161616' }}>
                Revenue Report
              </Typography>
              <Typography sx={{ fontSize: '15px', fontWeight: '400', color: '#2F2B3D8C' }}>
                Commercial networks & enterprises              </Typography>
            </Box>
            <DateRangePicker
              startDate={startDate}
              endDate={endDate}
              onChange={handleDateChange}
            />     </Box>

          <RevenueChart revenueData={result?.order_revenue} />


        </CardContent>

      </Card>


      <Card sx={{ mt: '20px' }}>

        <TableContainer component={Paper}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '10px' }}>
            <Typography sx={{ fontSize: "18px", fontWeight: 500, color: "#161616", ml: '10px' }}>
              Top Selling Products
            </Typography>
            <IconButton>
            </IconButton>
          </Box>


          <Box sx={{ width: '100%', overflowX: 'auto' }}>
            <Table sx={{ minWidth: 600 }}>
              <TableHead sx={{ backgroundColor: '#F5FAFF', whiteSpace: 'nowrap' }}>
                <TableRow>
                  <TableCell align="left" sx={{ fontSize: '13px', fontWeight: 600, color: '#161616' }}>Image</TableCell>
                  <TableCell align="left" sx={{ fontSize: '13px', fontWeight: 600, color: '#161616' }}>Product Name</TableCell>
                  <TableCell align="left" sx={{ fontSize: '13px', fontWeight: 600, color: '#161616' }}>SKU</TableCell>
                  <TableCell align="left" sx={{ fontSize: '13px', fontWeight: 600, color: '#161616' }}>Order Count</TableCell>
                  <TableCell align="left" sx={{ fontSize: '13px', fontWeight: 600, color: '#161616' }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody sx={{ whiteSpace: 'nowrap' }}>
                {topSellingProduct.length === 0 ?
                  <TableRow sx={{ height: 50 }}>
                    <TableCell style={{ borderBottom: 'none' }} colSpan={5} align="center">
                      Data Not Available
                    </TableCell>
                  </TableRow> :
                  topSellingProduct?.map((value: any, index: number) => (
                    <TableRow key={index} sx={{ height: 50 }}>
                      <TableCell align="left">
                        <div style={{ width: 30, height: 30, overflow: 'hidden', borderRadius: '50%' }}>
                          <img
                            alt="Product"
                            onMouseEnter={e => {
                              setImage(value?.image_path ? `${webSetting?.image_base_url}${value?.image_path}` : "/default-image.png");
                              const rect = (e.target as HTMLElement).getBoundingClientRect();
                              setPopupImage(value?.image_path ? `${webSetting?.image_base_url}${value?.image_path}` : "/default-image.png");
                              setPopupPosition({ x: rect.left, y: rect.top });
                            }}
                            onMouseLeave={() => {
                              setImage('');
                              setPopupImage(null);
                              setPopupPosition(null);
                            }}
                            src={value?.image_path ? `${webSetting?.image_base_url}${value.image_path}` : "/default-image.png"}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              borderRadius: '50%',
                              display: 'block',
                            }}
                            className='image-zoom-list'
                          />
                        </div>
                      </TableCell>

                      <TableCell align='left'>
                        <Typography sx={{ fontSize: '13px', fontWeight: 500, color: '#161616' }}>{value?.name}</Typography>
                      </TableCell>
                      <TableCell align='left'>
                        <Typography sx={{ fontSize: '13px', fontWeight: 500, color: '#161616' }}>{value?.sku}</Typography>
                      </TableCell>
                      <TableCell align='left'>
                        <Typography sx={{ fontSize: '13px', fontWeight: 500, color: '#161616' }}>{value?.order_count}</Typography>
                      </TableCell>
                      <TableCell align='left'>
                        <IconButton
                          disabled={!isProductView}
                          size='small'
                          sx={{ color: 'text.secondary' }}
                          onClick={() =>
                            Router.push({ pathname: `/product/all-products/add-product-variant/`, query: { id: value.id, action: "view" } })
                          }
                        >
                          <Icon icon='tabler:eye' />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </Box>
        </TableContainer>

        {popupImage && popupPosition && (
          <img
            src={popupImage}
            alt=""
            className="image-popup-animate"
            style={{
              position: 'fixed',
              left: popupPosition.x - 10 + 17,
              top: popupPosition.y - 260,
              width: 240,
              height: 240,
              zIndex: 9999,
              background: '#fff',
              boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
              borderRadius: 8,
              animation: 'zoomInImage 0.3s forwards'
            }}
          />
        )}

      </Card>
      <Card sx={{ mt: '20px' }}>
        <TableContainer component={Paper}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '10px' }}>
            <Typography sx={{ fontSize: "18px", fontWeight: 500, color: "#161616", ml: '10px' }}>
              Recent Orders
            </Typography>
            <IconButton>
            </IconButton>
          </Box>
          <TableContainer component={Paper} sx={{ maxHeight: 580 }}>
            <Table stickyHeader aria-label="recent orders table">
              <TableHead sx={{ backgroundColor: '#F5FAFF', whiteSpace: 'nowrap' }}>
                <TableRow sx={{ height: 50 }} >
                  <TableCell align="left" sx={{ fontSize: '13px', fontWeight: 600, color: '#161616' }} > Order Number</TableCell>
                  <TableCell align="left" sx={{ fontSize: '13px', fontWeight: 600, color: '#161616' }}>date</TableCell>
                  <TableCell align="left" sx={{ fontSize: '13px', fontWeight: 600, color: '#161616' }}>Customer Name</TableCell>
                  <TableCell align="left" sx={{ fontSize: '13px', fontWeight: 600, color: '#161616' }}>Guest Account</TableCell>
                  <TableCell align="left" sx={{ fontSize: '13px', fontWeight: 600, color: '#161616' }}>email</TableCell>
                  <TableCell align="left" sx={{ fontSize: '13px', fontWeight: 600, color: '#161616' }}>Total</TableCell>
                  <TableCell align="left" sx={{ fontSize: '13px', fontWeight: 600, color: '#161616' }}>order status</TableCell>
                  <TableCell align="left" sx={{ fontSize: '13px', fontWeight: 600, color: '#161616' }}>payment status</TableCell>
                  <TableCell align="left" sx={{ fontSize: '13px', fontWeight: 600, color: '#161616' }}>Action</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recentOrders.length === 0 ?
                  <TableRow sx={{ height: 50 }}>
                    <TableCell style={{ borderBottom: 'none' }} colSpan={9} align="center">Data Not Available</TableCell>
                  </TableRow> :
                  recentOrders.map((value: any, index: number) => (
                    <TableRow key={index} sx={{ height: 50, whiteSpace: 'nowrap' }}>
                      <TableCell align="left" sx={{ fontSize: '12px !important', fontWeight: 500, color: '#161616 !important' }}>{value.order_number}</TableCell>
                      <TableCell align="left" sx={{ fontSize: '13px', fontWeight: 500, color: '#161616  !important' }}>{moment(value.order_date).format(DATEPICKER_DATE_FORMAT)}</TableCell>
                      <TableCell align="left" sx={{ fontSize: '13px', fontWeight: 500, color: '#161616 !important' }}>{value.user_name ? value.user_name : value.full_name}</TableCell>
                      <TableCell align="left" sx={{ fontSize: '13px', fontWeight: 500, color: '#161616 !important' }}><StatusBadge
                        rounded skin="light" size="small"
                        status={value.user_name ? "No" : "Yes"}
                        bgColor={value.user_name ? "#FFE0E0" : "#28C76F29"}
                        textColor={value.user_name ? "#B00101" : "#28C76F"}
                        sx={{ fontSize: '13px', fontWeight: 500 }}
                      /></TableCell>



                      <TableCell align="left" sx={{ fontSize: '13px', fontWeight: 500, color: '#161616 !important' }}>{value.email}</TableCell>
                      <TableCell align="left" sx={{ fontSize: '13px', fontWeight: 500, color: '#161616 !important' }}>$ {value.order_total}</TableCell>
                      <TableCell align="left" sx={{ fontSize: '13px', fontWeight: 500, color: '#161616 !important' }}> <StatusBadge

                        status={orderStatus2[value.order_status]?.title}
                        bgColor={orderStatus2[value.order_status]?.color}
                        textColor={orderStatus2[value.order_status]?.textColor}
                      /></TableCell>

                      <TableCell align="left" sx={{ fontSize: '14px', fontWeight: 500, color: '#161616 !important' }}>
                        <StatusBadge
                          status={paymentStatusList2[value.payment_status]?.title}
                          bgColor={paymentStatusList2[value.payment_status]?.color}
                          textColor={paymentStatusList2[value.payment_status]?.textColor}
                        />
                      </TableCell>
                      <TableCell align="left"><IconButton
                        disabled={!isOrderView}
                        size='small'
                        sx={{ color: 'text.secondary' }}
                        onClick={() =>
                          Router.push({ pathname: `/orders/orders-details`, query: { orderNumber: value.order_number } })
                        }
                      >
                        <Icon icon='tabler:eye' />
                      </IconButton>
                      </TableCell>


                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={ordersPagination.total_items}
            page={ordersPagination.current_page - 1}
            onPageChange={handleOrdersPageChange}
            rowsPerPage={ordersPagination.per_page_rows}
            onRowsPerPageChange={handleOrdersRowsPerPageChange}
            rowsPerPageOptions={[25, 50, 75, 100]}
          />
        </TableContainer>

      </Card>









      <Grid sx={{ mt: '10px' }} container spacing={4} alignItems="stretch">
        <Grid item xs={12} sm={12} md={12} lg={12} xl={8} sx={{ display: "flex", flexDirection: "column" }}>
          <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>

            <TableContainer component={Paper}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '10px' }}>
                <Typography sx={{ fontSize: "18px", fontWeight: 500, color: "#161616", ml: '10px' }}>
                  Recent Enquiries
                </Typography>
                <IconButton>
                </IconButton>
              </Box>
              <TableContainer component={Paper} sx={{ maxHeight: 550 }}>
                <Table stickyHeader aria-label="recent enquiries table">
                  <TableHead sx={{ backgroundColor: '#F5FAFF', whiteSpace: 'nowrap' }}>
                    <TableRow sx={{ backgroundColor: "#F5FAFF", height: 50 }} >
                      <TableCell sx={{ fontSize: "12px", fontWeight: 600, color: "#161616" }}>Product Name</TableCell>
                      <TableCell sx={{ fontSize: "12px", fontWeight: 600, color: "#161616" }}>SKU</TableCell>
                      <TableCell sx={{ fontSize: "12px", fontWeight: 600, color: "#161616" }}>Date</TableCell>
                      <TableCell sx={{ fontSize: "12px", fontWeight: 600, color: "#161616" }}>Action</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody sx={{ whiteSpace: 'nowrap' }}>
                    {recentEnquiries?.length === 0 ?
                      <TableRow sx={{ height: 50 }}>
                        <TableCell style={{ borderBottom: 'none' }} colSpan={4} align="center">Data Not Available</TableCell>
                      </TableRow> : recentEnquiries?.map((value: any, index: number) => (
                        <TableRow key={index} sx={{ height: 50 }}>
                          <TableCell align="left" sx={{ fontSize: "12px !important", fontWeight: 500, color: "#161616 !important" }}>
                            {value.product_name}
                          </TableCell>
                          <TableCell align="left" sx={{ fontSize: "12px !important", fontWeight: 500, color: "#161616 !important" }}>
                            {value.product_sku}
                          </TableCell>
                          <TableCell align="left" sx={{ fontSize: "12px !important", fontWeight: 500, color: "#161616 !important" }}>
                            {value.date}
                          </TableCell>
                          <TableCell align="left">
                            <IconButton
                              size="small"
                              sx={{ color: "text.secondary" }}
                              onClick={() => Router.push({ pathname: `/enquiries/product-enquirie-details`, query: { id: value.id } })}
                            >
                              <Icon icon="tabler:eye" />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <TablePagination
                component="div"
                count={enquiriesPagination.total_items}
                page={enquiriesPagination.current_page - 1}
                onPageChange={handleEnquiriesPageChange}
                rowsPerPage={enquiriesPagination.per_page_rows}
                onRowsPerPageChange={handleEnquiriesRowsPerPageChange}
                rowsPerPageOptions={[25, 50, 75, 100]}
              />
            </TableContainer>
          </Card>
        </Grid>

        <Grid item xs={12} sm={12} md={12} lg={12} xl={4} sx={{ display: "flex", flexDirection: "column" }}>
          <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
            <CardContent sx={{ flexGrow: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography sx={{ fontSize: "18px", fontWeight: 500, color: "#161616" }}>
                  Total Enquiries
                </Typography>
                <IconButton>
                </IconButton>
              </Box>
              <Box display="flex" alignItems="center" justifyContent="space-between" p={2} mt={3}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: "8px",
                    backgroundColor: "#FFEFD5",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    mr: 2,
                  }}
                >
                  <EnquireIcon />
                </Box>
                <Box flex={1}>
                  <Typography fontWeight={500} fontSize="15px" color="#2F2B3DE5">
                    {totalEnq}
                  </Typography>
                  <Typography fontWeight={400} fontSize="14px" color="#2F2B3DB2">
                    Total Enquiries
                  </Typography>
                </Box>

              </Box>
              <MyAreaChart enquireData={enquiries} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>


    </>

  )
}

export default Home


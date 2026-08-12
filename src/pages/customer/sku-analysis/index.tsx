import React, { useEffect, useState } from 'react'
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Grid,
  Typography,
  Button,
  FormControl,
  Select,
  MenuItem,
  TextField,
  InputAdornment,
  Divider,
} from '@mui/material'
import { Icon } from '@iconify/react'
import { BarChart } from '@mui/x-charts/BarChart'
import TccDataTable from 'src/customComponents/data-table/table'
import CustomerReport from 'src/componets/Icons/CustomerReport'
import { GET_SKU_VIEWS, GET_SKU_VIEWS_TABLE } from 'src/services/AdminServices'
import { ICommonPagination } from 'src/data/interface'
import { createPagination } from 'src/utils/sharedFunction'
import toast from 'react-hot-toast'
import { useRouter } from 'next/router'
import GetPermissions from 'src/services/GetPermissions'
import TCCTableHeader from 'src/customComponents/data-table/header'
import DateRangePicker from 'src/customComponents/Form-Elements/month-picker-button'
import dayjs from 'dayjs'
import HelpButton from 'src/componets/HelpButton'

const SKUAnalytics = () => {
  const router = useRouter()
  const [searchSku, setSearchSku] = useState('')
  const [dropdown1Value, setDropdown1Value] = useState('All Countries')
  const [dropdown2Value, setDropdown2Value] = useState('All Devices')
  const [dropdown3Value, setDropdown3Value] = useState('All Product Types')
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" })
  const [result, setResult] = useState([])
  const [isTableLoading, setIsTableLoading] = useState(false)
  const [countryOptions,setCountryOptions] = useState<any>([])
  const [deviceOptions,setDeviceOptions] = useState<any>([])
  const [productOptions, setProductOptions] = useState<any>([])
  const [grandTotal, setGrandTotal] = useState({ total_views: '0', unique_ips: '0' })
  const [chartData,setChartData]=useState<any>([])
  const [startDate, setStartDate] = useState<Date | null>(
    dayjs().subtract(2, "month").startOf("month").toDate()
  );
  const [endDate, setEndDate] = useState<Date | null>(
    dayjs().toDate()
  );
  // Dropdown options data
  const dropdown1Options = [
    { value: 'All Countries', label: 'All Countries' },
    ...countryOptions.map((country: any) => ({
      value: country?.country,
      label: country?.country,
    })),
  ]

  const dropdown2Options = [
    { value: 'All Devices', label: 'All Devices' },
    ...deviceOptions.map((device: any) => ({
      value: device?.device,
      label: device?.device,
    })),
  ]

  const dropdown3Options = [
    { value: 'All Product Types', label: 'All Product Types' },
    ...productOptions.map((product: any) => ({
      value: product?.product_type,
      label: product?.product_type,
    })),
  ]

  
  const buildSkuQueryPayload = (mbPagination: ICommonPagination) => {
    const queryParams = router.query

    const payload: ICommonPagination & {
      company_key?: string
      sku?: string
      country?: string
      region?: string
      city?: string
      product_type?: string
      device?: string
      start_date?: string
      end_date?: string
    } = {
      ...mbPagination,
      company_key: typeof queryParams.company_key === 'string' ? queryParams.company_key : 'TCC_TECH',
      sku: searchSku?.trim() || (typeof queryParams.sku === 'string' ? queryParams.sku : undefined),
      country:
        dropdown1Value !== 'All Countries'
          ? dropdown1Value
          : typeof queryParams.country === 'string'
          ? queryParams.country
          : undefined,
      device:
        dropdown2Value !== 'All Devices'
          ? dropdown2Value
          : typeof queryParams.device === 'string'
          ? queryParams.device
          : undefined,
      region: typeof queryParams.region === 'string' ? queryParams.region : undefined,
      city: typeof queryParams.city === 'string' ? queryParams.city : undefined,
      product_type:
        dropdown3Value !== 'All Product Types'
          ? dropdown3Value
          : typeof queryParams.product_type === 'string'
          ? queryParams.product_type
          : undefined,
      start_date: startDate ? dayjs(startDate).toISOString() : undefined,
      end_date: endDate ? dayjs(endDate).toISOString() : undefined,
    }

    return payload
  }

  const getSkuViewsChart = async (mbPagination: ICommonPagination) => {
    try {
      const response: any = await GET_SKU_VIEWS(buildSkuQueryPayload(mbPagination))
      if (response.code === 200 || response.code === "200") {
        // setPagination(response.data.pagination)
        const {
          grandTotal,
          chartData,  
          filterData: {
            countries = [],
            deviceTypes = [],
            productTypes = [],
          } = {}
        } = response?.data || {};
        setGrandTotal(grandTotal || { total_views: '0', unique_ips: '0' })
        setChartData(chartData)
        setCountryOptions(countries)
        setDeviceOptions(deviceTypes)
        setProductOptions(productTypes)
      } else {
        return toast.error(response.message);
      }
    }
    catch (error) {
      console.error('Error fetching SKU views:', error)
    }
  }

  const getSkuViewsTable = async (mbPagination: ICommonPagination) => {
    setIsTableLoading(true)
    try {
      const response: any = await GET_SKU_VIEWS_TABLE(buildSkuQueryPayload(mbPagination))

      if (response.code === 200 || response.code === '200') {
        const { pagination: tablePagination, result: tableResult = [] } = response?.data || {}

        const rowsWithId = tableResult.map((item: any, index: number) => ({
          id: index + 1 + ((Number(tablePagination?.current_page || 1) - 1) * Number(tablePagination?.per_page_rows || 10)),
          ...item,
        }))

        setResult(rowsWithId)
        if (tablePagination) {
          setPagination((prev: any) => ({
            ...prev,
            ...tablePagination,
          }))
        }
      } else {
        toast.error(response.message)
      }
    } catch (error) {
      console.error('Error fetching SKU views table:', error)
    } finally {
      setIsTableLoading(false)
    }
  }

  useEffect(() => {
    getSkuViewsChart(pagination)
  }, [searchSku, dropdown1Value, dropdown2Value, dropdown3Value, startDate, endDate, router.query])

  useEffect(() => {
    getSkuViewsTable(pagination)
  }, [
    pagination.current_page,
    pagination.per_page_rows,
    pagination.search_text,
    pagination.order_by,
    pagination.sort_by,
    searchSku,
    dropdown1Value,
    dropdown2Value,
    dropdown3Value,
    startDate,
    endDate,
    router.query,
  ])
  
    const column = [
      {
        width: 350,
        headerName: 'sku',
        field: 'sku',
        value: 'sku',
        text: 'text'
      },
      {
        width: 150,
        value: 'product_type',
        headerName: 'product type',
        field: 'product_type',
        text: 'text'
      },
      {
        width: 100,
        value: 'country',
        headerName: 'country',
        field: 'country',
        text: 'text'
      },
      {
        width: 100,
        value: 'region',
        headerName: 'region',
        field: 'region',
        text: 'text'
      },
      {
        width: 150,
        value: 'city',
        headerName: 'city',
        field: 'city',
        text: 'text'
      },
      {
        width: 150,
        value: 'device',
        headerName: 'device',
        field: 'device',
        text: 'text',
        sortable:false
      },   
    {
        width: 150,
        value: 'total_views',
        headerName: 'total_views',
        field: 'total_views',
        text: 'text',
        sortable:false
      },
        {
        width: 150,
        value: 'unique_ips',
        headerName: 'unique ips',
        field: 'unique_ips',
        text: 'text',
        sortable:false
      },

    ]
    const handleDateChange = (start: Date | null, end: Date | null) => {
    setStartDate(start);
    setEndDate(end);
  };

    const chartMonths = chartData.map((item: any) => item?.month || '')
    const chartTotalViews = chartData.map((item: any) => Number(item?.total_views || 0))
 const handleChangePerPageRows = (perPageRows: any) => {
    setPagination((prev: any) => ({
      ...prev,
      per_page_rows: perPageRows.pageSize,
      current_page: perPageRows.page + 1,
    }))
  }

  const handleChangeSortBy = (orderSort: any) => {
    setPagination((prev: any) => ({
      ...prev,
      sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field),
      order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort),
      current_page: 1,
    }))
  }
  return (
    <Box sx={{ p: 6 }}>
      {/* Header */}
      <Box
  sx={{
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    mb: 3,
  }}
>
  <Box>
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
      <CustomerReport />
      <Typography variant="h5" sx={{ fontWeight: 700 }}>
        SKU View Analytics
      </Typography>
    </Box>

    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
      Real-time monitoring of product engagement across your store.
    </Typography>
  </Box>

  <HelpButton href="https://tcc-web-document.vercel.app/docs/reports/sku-analytics" />
</Box>
 {/* Filter Bar */}
      <Card sx={{ mb: 6, p: 4, borderRadius: 3 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              md: 'minmax(220px, 1.2fr) minmax(150px, 0.8fr) minmax(150px, 0.8fr) minmax(170px, 0.9fr) auto',
            },
            gap: 3,
            alignItems: 'center',
          }}
        >
          <TextField
            size="small"
            placeholder="Search SKU..."
            value={searchSku}
            onChange={(e) => setSearchSku(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Icon icon="tabler:search" width={18} />
                </InputAdornment>
              ),
            }}
            sx={{ width: '100%' }}
          />

          <Select
            size="small"
            value={dropdown1Value}
            onChange={(e) => setDropdown1Value(e.target.value)}
            sx={{ width: '100%' }}
          >
            {dropdown1Options.map((option: any) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>

          <Select
            size="small"
            value={dropdown2Value}
            onChange={(e) => setDropdown2Value(e.target.value)}
            sx={{ width: '100%' }}
          >
            {dropdown2Options.map((option: any) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>

          <Select
            size="small"
            value={dropdown3Value}
            onChange={(e) => setDropdown3Value(e.target.value)}
            sx={{ width: '100%' }}
          >
            {dropdown3Options.map((option: any) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>

          <Box
            sx={{
              display: 'flex',
              justifyContent: { xs: 'flex-start', md: 'flex-end' },
              width: '100%',
            }}
          >
            <DateRangePicker
              startDate={startDate}
              endDate={endDate}
              onChange={handleDateChange}
            />
          </Box>
        </Box>
      </Card>
  

      {/* Summary Cards */}
      <Grid container spacing={6} sx={{ mb: 6 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, height: '100%', transition: '0.3s', '&:hover': { boxShadow: 10 } }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                  Total Views
                </Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 700, mb: 4 }}>
                {grandTotal.total_views}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 3, height: '100%', transition: '0.3s', '&:hover': { boxShadow: 10 } }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                  Unique IPs
                </Typography>
              </Box>
              <Typography variant="h4" sx={{ fontWeight: 700, mb: 4 }}>
                {grandTotal.unique_ips}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
   

      {/* Charts Section */}
      <Grid container spacing={6} sx={{ mb: 6 }}>
        <Grid item xs={12}>
          <Card sx={{ borderRadius: 3, height: '100%' }}>
            <CardHeader title="SKU Views Over Time" />
            <CardContent>
              <Box sx={{ width: '100%', height: 300 }}>
                <BarChart
                  xAxis={[{ scaleType: 'band', data: chartMonths }]}
                  axisHighlight={{ x: 'band', y: 'none' }}
                  series={[
                    {
                      data: chartTotalViews,
                      label: 'Total Views',
                      color: '#6366f1',
                    },
                  ]}
                  height={300}
                  margin={{ left: 50, right: 20, top: 20, bottom: 30 }}
                  sx={{
                    '& .MuiChartsAxisHighlight-root': {
                      fill: 'transparent',
                    },
                  }}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        {/* <Grid item xs={12} lg={4}>
          <Card sx={{ borderRadius: 3, height: '100%' }}>
            <CardHeader title="Device Distribution" />
            <CardContent>
              <Box sx={{ position: 'relative', height: 200, display: 'flex', justifyContent: 'center', mb: 4 }}>
                <Box
                  sx={{
                    width: 150,
                    height: 150,
                    borderRadius: '50%',
                    background: 'conic-gradient(#6366f1 0% 60%, #a5b4fc 60% 90%, #e0e7ff 90% 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    '&::after': {
                      content: '""',
                      width: 100,
                      height: 100,
                      bgcolor: 'background.paper',
                      borderRadius: '50%',
                    },
                  }}
                >
                  <Box sx={{ position: 'absolute', textAlign: 'center' }}>
                    <Typography variant="h5" sx={{ fontWeight: 700 }}>100%</Typography>
                    <Typography variant="caption" color="text.secondary">TRAFFIC</Typography>
                  </Box>
                </Box>
              </Box>
              <Box sx={{ mt: 4 }}>
                {[
                  { label: 'Desktop', value: '60%', color: '#6366f1' },
                  { label: 'Mobile', value: '30%', color: '#a5b4fc' },
                  { label: 'Tablet', value: '10%', color: '#e0e7ff' },
                ].map((item) => (
                  <Box key={item.label} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: item.color }} />
                      <Typography variant="body2">{item.label}</Typography>
                    </Box>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{item.value}</Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid> */}
      </Grid>
      
      {/* Tables Section */}
 <Card>
           <CardHeader title='Sku Analytics'></CardHeader>
           <Divider />
           <Box>
             <TCCTableHeader
                hideSearch
              // dropdown1Options={dropdown1Options}
              // dropdown1Value={dropdown1Value}
              // onDropdown1Change={(e: any) => setDropdown1Value(e.target.value)}
              // dropdown2Options={dropdown2Options}
              // dropdown2Value={dropdown2Value}
              // onDropdown2Change={(e: any) => setDropdown2Value(e.target.value)}
              //  isButton
              //  value={searchFilter}
              //  onChange={(e: any) => {
              //    setSearchFilter(e.target.value)
              //    if (e.target.value === "") {
              //      getAllApi({
              //        ...pagination,
              //        current_page: 1,
              //        search_text: e.target.value,
              //      });
              //    }
              //  }}
              //  toggle={() => {
              //    setDialogTitle('Add')
              //    setIsLoading(false)
              //    toggleAddDiamondDrawer()
              //    clearFormDataHandler()
              //  }}
              //  permissions={permissions}
 
              //  ButtonName='Add Diamond Shape'
              //  infoButton
              //  infotoggle={() => {
              //    toggleEditorDrawer()
              //  }}
             />

           </Box>
           <TccDataTable
             isLoading={isTableLoading}
             column={column}
             rows={result}
             handleSortChanges={handleChangeSortBy}
             pageSize={parseInt(pagination.per_page_rows.toString())}
             rowCount={pagination.total_items}
             page={pagination.current_page - 1}
             onPageChange={handleChangePerPageRows}
             iconTitle='Sku Analytics'
           />
         </Card>
    </Box>
  )
}

export default SKUAnalytics

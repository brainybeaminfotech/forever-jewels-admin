/* eslint-disable react/jsx-key */
import { Icon } from '@iconify/react'
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Avatar,
  Button,
  Card,
  CardContent,
  CardHeader,
  Divider,
  Grid,
  IconButton,
  Tooltip,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material'
import { Box } from '@mui/system'
import moment from 'moment'
import Router, { useRouter } from 'next/router'
import { useContext, useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'
import { DATEPICKER_DATE_FORMAT } from 'src/AppConfig'
import { All_PRODUCT_TYPE, appErrors, CONFIGURATOR_MANAGE_KEY, PAYMENT_STATUS } from 'src/AppConstants'
import TccSelect from 'src/customComponents/Form-Elements/select'
import TccInput from 'src/customComponents/Form-Elements/inputField'

import { firstLetterUpperCaseText } from 'src/utils/sharedFunction'
import UserIcon from 'src/componets/Icons/UserIcon'
import MailIcon from 'src/componets/Icons/MaiIcon'
import CallIcon from 'src/componets/Icons/CallIcon'
import StatusBadge from 'src/customComponents/Status-Badge'
import NewOrderIcon from 'src/componets/Icons/NewOrderIcon'
import WebButton from 'src/componets/Button'
import React from 'react'
import {
  Label12Regular,
  Label14Medium,
  Label14SemiBold,
  Label16Medium,
  Label16SemiBold
} from 'src/componets/typography'
import { blankIfNull, getWebSetting } from 'src/utils/helper'
import { CompanyInfoContext } from 'src/context/company_info'
import * as XLSX from 'xlsx'
import { CADCO } from 'src/utils/constant'
import TablePopupDialog from 'src/customComponents/Table-popup'
import { DELIVERY_STATUS, ORDER_STATUS_UPDATE, ORDERS_DETAIL, CADCO_DESIGN_SYNC, GET_PRODUCT_PRICE_DETAIL, ORDERS_DETAIL_EXCEL, ORDERS_DETAIL_DIAMOND_EXCEL } from 'src/services/AdminServices'

import { DiamondTypeNames } from 'src/data/enum'
import { COLORS } from 'src/componets/consts'


const OrderStatus = [
  { title: 'Pending', id: 1 },
  { title: 'Confirmed', id: 2 },
  { title: 'Processing', id: 3 },
  { title: 'Out For Delivery', id: 4 },
  { title: 'Delivered', id: 5 },
  { title: 'Returned', id: 6 },
  { title: 'Failed', id: 7 },
  { title: 'Cancelled', id: 8 }
]

const shippingMethod = [
  { title: 'Pick up at showroom ', id: 1 },
  { title: 'Ship to my address', id: 2 }
]
type OrderData = {
  id: number
  order_number: string
  order_status: any
  order_date: string
  email: string
  user_name: string
  user_email: string
  user_phone_number: string
  shipping_add_country: string
  shipping_add_state: string
  shipping_add_city: string
  billing_add_country: string
  billing_add_state: string
  billing_add_city: string
  sub_total: any
  total_tax: number
  shipping_cost: any
  payment_method: any
  discount: any
  coupon_discount: any
  order_shipping_address: any
  order_billing_address: any
  payment_status: any
  order_total: any
  payment_transaction_id: any
  shipping_method: any
  currency: any
  store_address: any
  order: any
  order_note: string
}

type ShippingData = {
  house_builing: string
  area_name: string
  pincode: number
  city_id: number
  city: string
  state: string
  country: string
  state_id: number
  country_id: number
  phone_number: number
}

type BillingData = {
  house_builing: string
  area_name: string
  pincode: number
  city_id: number
  state_id: number
  city: string
  state: string
  country: string
  country_id: number
  phone_number: number
}

const OrderDetails = () => {
  // ...existing code...
  // State for Engraving Details accordion expansion
  const [engravingExpanded, setEngravingExpanded] = React.useState<string | number | false>(false)

  // Handler for Engraving Details accordion expansion
  const engravingHandleChange = (panel: string | number) => (_event: React.SyntheticEvent, isExpanded: boolean) => {
    setEngravingExpanded(isExpanded ? panel : false)
  }

  // ...existing code...
  // State for Design Specifications accordion expansion
  const [designSpecExpanded, setDesignSpecExpanded] = React.useState<string | number | false>(false)

  // Handler for Design Specifications accordion expansion
  const designSpecHandleChange = (panel: string | number) => (_event: React.SyntheticEvent, isExpanded: boolean) => {
    setDesignSpecExpanded(isExpanded ? panel : false)
  }

  // ---- Constants ----
  const webSetting = getWebSetting()

  const [orderDetailData, setOrderDetailData] = useState<
    {
      id: number
      quantity: number
      sub_total: number
      product_tax: any
      product_name: string
      product_sku: string
      metal: string
      diamond_rate: any
      Karat: number
      Metal_tone: string
      product_size: number
      product_length: number
      product_image: any[]
      engraving: any[]
      product_type: any
      gemstone: any[]
      product_price: any
      delivery_status: any
      discount: any
      sort_description: any
      product_details_json: any
      head_metal_tone: string
      shank_metal_tone: string
      band_metal_tone: string
      stud_push: string
      stud_back: string
      making_charge: any
      finding_charge:any
      other_charge:any
    }[]
  >([])
  const [orderData, setOrderData] = useState<Partial<OrderData>>({})
  const [shippingData, setShippingData] = useState<Partial<ShippingData>>({})
  const [billingData, setBillingData] = useState<Partial<BillingData>>({})
  const [orderStatusUpdate, setOrderStatusUpdate] = useState('')
  const [deliveryStatus, setDeliveryStatus] = useState('')
  const [orderNumberData, setOrderNumber] = useState('')
  const [orderTaxData, setOrderTaxData] = useState([])
  const [trackingLink, setTrackingLink] = useState<any>(null)
  const router = useRouter()
  const { orderNumber } = router.query
  const karatData = webSetting?.metal_karat_value
  const [metalDetailExpanded, setMetalDetailExpanded] = useState<string | null>(null)
  const [diamondDetailExpanded, setDiamondDetailExpanded] = useState<string | null>(null)
  const [stoneDetailExpanded, setStoneDetailExpanded] = useState<string | null>(null)
  const [syncProductLoading, setSyncProductLoading] = useState(false)
  const [syncProductModalOpen, setSyncProductModalOpen] = useState(false)
  const [syncProductForm, setSyncProductForm] = useState<any>({
    company_key: '',
    diamond_color: '',
    diamond_clarity: ''
  })

  // Product Popup State
  const [productPopupOpen, setProductPopupOpen] = useState(false)
  const [productPopupData, setProductPopupData] = useState<any>(null)
  const [isProductLoading, setIsProductLoading] = useState(false)
  const [popupProductId, setPopupProductId] = useState(0)

  const { companyInfo } = useContext(CompanyInfoContext)

  // ---- Const ----
  const imageBaseUrl = companyInfo?.web_setting?.image_base_url

  const getAccordionKey = (section: string, details: any, index: number) => {
    return `${section}-${details?.variant_id ?? details?.id ?? index}`
  }

  const metalhandleChange = (panelId: string) => (_event: any, isExpanded: boolean) => {
    setMetalDetailExpanded(isExpanded ? panelId : null) // Open only the clicked one
  }
  const diamondHandleChange = (panelId: string) => (_event: any, isExpanded: boolean) => {
    setDiamondDetailExpanded(isExpanded ? panelId : null)

  }
  const stonehandleChange = (panelId: string) => (_event: any, isExpanded: boolean) => {
    setStoneDetailExpanded(isExpanded ? panelId : null) // Open only the clicked one
  }
  const invoiceOnClick = () => {
    Router.push({ pathname: '/orders/invoice/invoice-list', query: { id: orderData.id } })
  }

  const invoicePrintOnClick = () => {
    Router.push({ pathname: '/orders/invoice/invoice-layout', query: { id: orderData.id } })
  }

  const currentProduct = orderDetailData.find((item: any) => item?.id === popupProductId)

  const orderStatus: any = {
    1: { title: 'Pending', color: '#F5FAFF', textColor: '#161616' },
    2: { title: 'Confirmed', color: '#28C76F29', textColor: '#28C76F' },
    3: { title: 'Processing', color: '#ff9800', textColor: '#ffffff' },
    4: { title: 'Out For Delivery', color: '#2196f3', textColor: '#ffffff' },
    5: { title: 'Delivered', color: '#28C76F29', textColor: '#28C76F' },
    6: { title: 'Returned', color: '	#ff9800', textColor: '#ffffff' },
    7: { title: 'Failed', color: '#FFE0E0', textColor: '#B00101' },
    8: { title: 'Cancelled', color: '#FFE0E0', textColor: '#B00101' }
  }

  const deliveryStatusList: any = {
    1: { title: 'Pending', color: 'primary' },
    2: { title: 'Deliver', color: 'success' }
  }

  const paymentStatusList: any = {
    0: { title: 'Pending', color: 'error' },
    1: { title: 'Paid', color: 'success' },
    2: { title: 'Failed', color: 'error' }
  }

  const goldMetalId = companyInfo?.web_setting?.metal_gold_id

  /////////////////////// ORDER-DETAILS //////////////////////////

  const ordersDetailsData = async (orderNumber: any) => {
    const payload = {
      order_number: orderNumber
    }
    try {
      const data = await ORDERS_DETAIL(payload)
      if ((data && data.code === 200) || data.code === '200') {
        setOrderData(data.data)
        setOrderTaxData(JSON.parse(data.data.order_taxs))
        setOrderStatusUpdate(data.data.order_status)
        const orderTableData: any = []
        for (const item of data?.data?.order) {
          orderTableData.push({
            id: item?.product_id,
            quantity: item?.quantity,
            sub_total: item?.sub_total?.toFixed(2),
            product_tax:
              item?.product_tax == null ? <Typography>00.00</Typography> : <Typography>{item?.product_tax}</Typography>,
            product_name: item?.product_name ? item?.product_name.replace('ct', `${karatData ? karatData : ''}`) : '',
            product_sku:item?.order_details_json?.product_details_data?.SKU ??  item?.product_sku ,
            metal: item?.metal,
            diamond_rate: item?.diamond_rate,
            Karat: item?.Karat,
            metal_rate: item?.metal_rate,
            head_metal_tone: item?.head_metal_tone,
            shank_metal_tone: item?.shank_metal_tone,
            band_metal_tone: item?.band_metal_tone,
            Metal_tone: item?.Metal_tone,
            stud_push:item?.stud_push,
            stud_back:item?.stud_back,
            product_size: item.product_size,
            product_length: item.product_length,
            product_image: item.product_image,
            product_price: item.product_price?.toFixed(2),
            delivery_status: item.delivery_status,
            discount: !item.discount ? <Typography>00.00</Typography> : <Typography>{item.discount}</Typography>,
            gemstone: item.order_details_json.gemstone,
            engraving: item.order_details_json.engraving,
            product_type: item.order_details_json.product_type,
            sort_description: item?.product ? item?.product?.sort_description : item?.sort_description,
            product_details_json: item?.product_details_json,
            order_details_json: item?.order_details_json,
            variant_id: item?.variant_id,
            with_chain:item?.order_details_json?.product_details_data?.with_chain,
            chain_details:item?.product_details_json?.chain_metal_price_details?.chain_details,
            making_charge: item?.makring_charge,
            finding_charge: item?.finding_charge,
            other_charge: item?.other_charge
          })
        }

        setOrderDetailData(orderTableData)
        setShippingData(data.data.order_shipping_address)
        setBillingData(data.data.order_billing_address)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }
  useEffect(() => {
    const orderNumberValue: string = orderNumber as string
    if (orderNumberValue != undefined) {
      setOrderNumber(orderNumberValue)
      ordersDetailsData(orderNumber)
    }
  }, [router.isReady])

  //////////////////// ORDER STATUS API ///////////////////////

  const orderStatusApi = async (order: number) => {
    const payload = {
      id: orderData.id,
      order_status: order
    }
    try {
      const data = await ORDER_STATUS_UPDATE(payload)
      if (data.code === 200 || data.code === '200') {
        ordersDetailsData(orderNumber)

        toast.success(data.message)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }

  const handleChangeOrderStatus = (e: any) => {
    orderStatusApi(e.target.value)
    setOrderStatusUpdate(e.target.value)
  }

  const handleChangeDeliveryStatus = (event: any) => {
    deliveryStatusApi(event.target.value)
    setDeliveryStatus(event.target.value)
  }

  //////////////////// DELIVERY STATUS API ///////////////////////

  const deliveryStatusApi = async (delivery: number) => {
    const payload = {
      order_id: orderData.id,
      delivery_status: delivery
    }
    try {
      const data = await DELIVERY_STATUS(payload)
      if (data.code === 200 || data.code === '200') {
        ordersDetailsData(orderNumber)
        setDeliveryStatus(data.data)
        toast.success(data.message)
        ordersDetailsData
      } else {
        return toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }

  const handleDownloadExcel = async () => {
    try {
      const data = await ORDERS_DETAIL_EXCEL(orderNumber, CONFIGURATOR_MANAGE_KEY?.DynamicProduct)
      const diamondData = await ORDERS_DETAIL_DIAMOND_EXCEL(orderNumber)

      if (!data?.data || data.data.length === 0) {
        toast.error('No data to export')

        return
      }

      const excelData = data?.data?.map((item: any) => ({
        is_parent: blankIfNull(item?.is_parent),
        category: blankIfNull(item?.category),
        sub_category: blankIfNull(item?.sub_category),
        sub_sub_category: blankIfNull(item?.sub_sub_category),
        name: blankIfNull(item?.name),
        sku: blankIfNull(item?.sku),
        parent_sku: blankIfNull(item?.parent_sku),
        is_customization: blankIfNull(item?.is_customization),
        collection: blankIfNull(item?.collection),
        tag: blankIfNull(item?.tag),
        short_description: blankIfNull(item?.short_description),
        long_description: blankIfNull(item?.long_description),
        finding_charge: blankIfNull(item?.finding_charge),
        other_charge: blankIfNull(item?.other_charge),
        setting_style_type: blankIfNull(item?.setting_style_type),
        size: blankIfNull(item?.size),
        length: blankIfNull(item?.length),
        metal: blankIfNull(item?.metal),
        karat: blankIfNull(item?.karat),
        metal_tone: blankIfNull(item?.metal_tone),
        metal_weight: blankIfNull(item?.metal_weight),
        labour_charge: blankIfNull(item?.labour_charge),
        quantity: blankIfNull(item?.quantity),
        stone: blankIfNull(item?.stone),
        shape: blankIfNull(item?.shape),
        mm_size: blankIfNull(item?.mm_size),
        color: blankIfNull(item?.color),
        clarity: blankIfNull(item?.clarity),
        cut: blankIfNull(item?.cut),
        stone_type: blankIfNull(item?.stone_type),
        stone_setting: blankIfNull(item?.stone_setting),
        stone_weight: blankIfNull(item?.stone_weight),
        stone_count: blankIfNull(item?.stone_count),
        gender: blankIfNull(item?.gender),
        meta_title: blankIfNull(item?.meta_title),
        meta_description: blankIfNull(item?.meta_description),
        meta_tag: blankIfNull(item?.meta_tag),
        additional_detail: blankIfNull(item?.additional_detail),
        certification: blankIfNull(item?.certification),
        shipping_days: blankIfNull(item?.shipping_days)
      }))

      const diamondExcelData = (diamondData?.data || []).map((item: any) => ({
        stone: blankIfNull(item?.stone),
        shape: blankIfNull(item?.shape),
        seive_size: blankIfNull(item?.seive_size),
        mm_size: blankIfNull(item?.mm_size),
        carat: blankIfNull(item?.carat),
        min_carat_range: blankIfNull(item?.min_carat_range),
        max_carat_range: blankIfNull(item?.max_carat_range),
        average_carat: blankIfNull(item?.average_carat),
        color: blankIfNull(item?.color),
        clarity: blankIfNull(item?.clarity),
        cuts: blankIfNull(item?.cuts),
        natural_rate: blankIfNull(item?.natural_rate),
        synthetic_rate: blankIfNull(item?.synthetic_rate)
      }))

      const worksheet = XLSX.utils.json_to_sheet(excelData)
      const diamondWorksheet = XLSX.utils.json_to_sheet(diamondExcelData)
      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Order Details')
      XLSX.utils.book_append_sheet(workbook, diamondWorksheet, 'Diamond Group Master')
      XLSX.writeFile(workbook, 'order_details.xlsx')
    } catch (error) {
      console.error('Error downloading excel:', error)
      toast.error('Failed to export data')
    }
  }

  const handleSyncProduct = async () => {
    setSyncProductModalOpen(true)
  }

  const handleSyncProductSubmit = async () => {
    const productIds = orderDetailData?.map(t => t.id)

    const payload = {
      ...syncProductForm,
      product_ids: productIds
    }

    try {
      setSyncProductLoading(true)
      const response = await CADCO_DESIGN_SYNC(payload)

      if ((response && response.code === 200) || response.code === '200') {
        toast.success('Product sync completed successfully!')
        setSyncProductModalOpen(false)
        setSyncProductForm({})
      } else {
        toast.error(response?.message || 'Failed to sync products')
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'An error occurred while syncing products')
    } finally {
      setSyncProductLoading(false)
    }
  }

  const handleProductSkuClick = async (id: any) => {
    if (!id) return
    setIsProductLoading(true)
    setPopupProductId(id)
    try {
      const response = await GET_PRODUCT_PRICE_DETAIL(id)
      if (response && response.data) {
        setProductPopupData(response.data[0])
        setProductPopupOpen(true)
      } else {
        toast.error('Product not found')
      }
    } catch (error) {
      console.error(error)
      toast.error('Failed to fetch product details')
    } finally {
      setIsProductLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setSyncProductForm((prev: any) => ({
      ...prev,
      [field]: value
    }))
  }

  const handleCertificateClick = (certificateUrl: string) => {
    if (certificateUrl) {
      window.open(certificateUrl, '_blank')
    } else {
      toast.error('Certificate URL not available')
    }
  }

  const isDynamicProduct = orderData.order?.some((item: any) => item.product_type === All_PRODUCT_TYPE?.Product)

  return (
    <>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, margin: 3, flexWrap: 'wrap' }}>
        {/* <Image src='/images/pages/image.png' style={{ objectFit: 'contain' }} width={100} height={100} alt="Orders Image" /> */}
        <NewOrderIcon />
        <Typography variant='body1' sx={{ fontWeight: 600, fontSize: '16px', color: '#161616' }}>
          Orders
        </Typography>

        <Typography variant='body1' sx={{ fontWeight: 600, fontSize: '15px', color: '#072957' }}>
          /
        </Typography>
        <Typography variant='body1' sx={{ fontWeight: 600, fontSize: '15px', color: '#072957' }}>
          Order details
        </Typography>
      </Box>
      {/* new code */}
      <Card sx={{ width: '100%', p: 2 }}>
        <Typography sx={{ fontWeight: 400, fontSize: '18px', color: '#000000', mx: 7, mb: 2, mt: 2 }}>Items</Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', ml: '20px', gap: '12px', flexWrap: 'wrap' }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: '90px',
                minHeight: '28px',
                whiteSpace: 'nowrap',
                border: 0.5,
                borderColor: '#00000017',
                borderRadius: '11px',
                backgroundColor: '#FFFFFF',

                boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.1)'
              }}
            >
              {' '}
              <Typography
                fontWeight={500}
                fontSize={14}
                sx={{ pl: 2, mr: 4, color: '#161616', fontSize: { xs: '10px', md: '14px' }, textAlign: 'center' }}
              >
                {orderData?.order_number}
              </Typography>
            </Box>
            <StatusBadge
              status={orderStatus[orderData?.order_status]?.title}
              bgColor={orderStatus[orderData?.order_status]?.color}
              textColor={orderStatus[orderData?.order_status]?.textColor}
            />
            <Typography fontWeight={400} sx={{ fontSize: '14px', color: '#161616', whiteSpace: 'nowrap' }}>
              {moment(orderData?.order_date).format(DATEPICKER_DATE_FORMAT)}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 3 }}>
            {isDynamicProduct && <IconButton onClick={() => handleDownloadExcel()}>
              <Tooltip title='Download Excel'>
                <Icon icon='vscode-icons:file-type-excel2'></Icon>
              </Tooltip>
            </IconButton>}
            {companyInfo?.company_key === CADCO && (
              <WebButton
                sx={{ mb: 2, fontSize: '12px' }}
                startIcon={
                  syncProductLoading ? (
                    <Icon icon='eos-icons:loading' style={{ fontSize: '20px', marginRight: 8 }} />
                  ) : (
                    <Icon icon='tabler:eye' style={{ fontSize: '20px', marginRight: 8 }} />
                  )
                }
                fontColor='black'
                color='primary'
                disabled={syncProductLoading}
                onClick={handleSyncProduct}
              >
                {syncProductLoading ? 'Syncing...' : 'Sync Product'}
              </WebButton>
            )}
            <WebButton
              startIcon={<Icon icon='tabler:printer' style={{ fontSize: '20px', marginRight: 8 }} />}
              fontColor='black'
              sx={{ mb: 2, fontSize: '12px', mr: 2 }}
              color='primary'
              disabled={orderData?.payment_status === PAYMENT_STATUS.paid ? false : true}
              onClick={invoicePrintOnClick}
            >
              print Invoice
            </WebButton>
            <WebButton
              sx={{ mb: 2, fontSize: '12px' }}
              startIcon={<Icon icon='tabler:eye' style={{ fontSize: '20px', marginRight: 8 }} />}
              fontColor='black'
              color='primary'
              disabled={orderData?.payment_status === PAYMENT_STATUS.paid ? false : true}
              onClick={invoiceOnClick}
            >
              View Invoice
            </WebButton>
          </Box>
        </Box>
        <Grid container spacing={4}>
          {/* First Box */}
          <Grid item xs={12} sm={12} md={6} lg={6}>
            <Box>
              {/* Product List */}
              <Box>
                <CardContent>
                  {orderDetailData?.map((value: any) => {
                  return (
                      <Box key={value?.id}>
                        <Card
                          sx={{
                            marginBottom: 3,
                            backgroundColor: '#ffffffff',
                            borderRadius: '18px',
                            position: 'relative',
                            overflow: 'hidden',
                            transition: 'box-shadow 0.3s, border-color 0.3s',
                            '&:before': {
                              content: '""',
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              width: '100%',
                              height: '100%',
                              opacity: 0.08,
                              zIndex: 0
                            }
                          }}
                        >
                          <CardContent>
                            <Grid
                              container
                              item
                              xs={12}
                              spacing={2}
                              alignItems='center'
                              flexDirection={{ xs: 'column', sm: 'row' }}
                            >
                              <Grid
                                item
                                xs={12}
                                sm='auto'
                                display='flex'
                                justifyContent={{ xs: 'center', sm: 'flex-start' }}
                              >
                                <Box
                                  sx={{
                                    width: 110,
                                    height: 110,
                                    borderRadius: '18px',
                                    overflow: 'hidden',
                                    border: '2px solid #e0e7ef',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    background: 'white'
                                  }}
                                >
                                  <img
                                    src={value.product_image  ? imageBaseUrl + value.product_image : value?.order_details_json?.diamond?.image_url}
                                    alt='Product'
                                    style={{
                                      width: '100%',
                                      height: '100%',
                                      objectFit: 'cover',
                                      borderRadius: '16px',
                                      transition: 'transform 0.3s ease-in-out',
                                      cursor: 'pointer'
                                    }}
                                    onMouseOver={e => (e.currentTarget.style.transform = 'scale(1.08)')}
                                    onMouseOut={e => (e.currentTarget.style.transform = 'scale(1)')}
                                  />
                                </Box>
                              </Grid>

                              <Grid item xs={12} sm>
                                <Typography
                                  sx={{
                                    fontSize: '18px',
                                    fontWeight: '600',
                                    color: '#1e293b',
                                    mb: 0.5,
                                    letterSpacing: 0.2
                                  }}
                                >
                                  {value?.order_details_json?.product_details_data?.product_name || value?.product_name || value?.product_details_json?.product_title || value?.product_details_json?.name || value?.order_details_json?.diamond?.title}
                                </Typography>
                                <Typography sx={{ fontSize: '15px', fontWeight: '400', color: '#64748b', mb: 0.5 }}>
                                  {value?.sort_description || value?.product_details_json?.product_sort_des||value?.product_details_json?.sort_description}
                                </Typography>
                                <Typography sx={{ fontSize: '14px', fontWeight: '400', color: '#94a3b8',  wordBreak:'break-all', whiteSpace:'normal' }}>
                                  SKU: {value?.product_sku || value?.product_details_json?.sku}
                                </Typography>
                                {value?.order_details_json?.diamond?.certificate_url && <Button
                                   onClick={() => handleCertificateClick(value?.order_details_json?.diamond?.certificate_url)}
                                   sx={{
                                     fontSize: '14px',
                                     fontWeight: '500',
                                     color: COLORS.Certificate_link, // blue like a link
                                     mt: 1,
                                     display: 'inline',
                                     border: 'none',
                                     background: 'none',
                                     boxShadow: 'none',
                                     borderRadius: 0,
                                     padding: 0,
                                     minWidth: 0,
                                     textTransform: 'none',
                                     textDecoration: 'underline',
                                     cursor: 'pointer',
                                     transition: 'color 0.2s',
                                     '&:hover': {
                                       color: COLORS.Certificate_link_hover, // darker blue on hover
                                       backgroundColor: 'transparent',
                                       textDecoration: 'underline'
                                     }
                                   }}
                                 >
                                   Certificate View
                                 </Button>}
                              </Grid>

                              <Grid
                                item
                                xs={12}
                                sm='auto'
                                display='flex'
                                justifyContent={{ xs: 'center', sm: 'flex-start' }}
                              >
                                <Box
                                  sx={{
                                    px: 2,
                                    py: 1,
                                    background: 'linear-gradient(90deg, #e0e7ef 0%, #f1f5f9 100%)',
                                    borderRadius: '12px',
                                    boxShadow: '0 1px 4px 0 rgba(60,72,88,0.10)',
                                    minWidth: 90,
                                    textAlign: 'center'
                                  }}
                                >
                                  <Typography sx={{ fontSize: '16px', fontWeight: '600', letterSpacing: 0.5 }}>
                                    {orderData?.currency?.symbol_placement === 'left'
                                      ? `${orderData?.currency?.symbol}${value?.product_price}`
                                      : `${value?.product_price}${orderData?.currency?.symbol}`}
                                  </Typography>
                                </Box>
                              </Grid>
                            </Grid>
                          </CardContent>
                        </Card>
                      </Box>
                    )
                  })}
                </CardContent>
              </Box>

              {/* Order Summary (Appears Only Once) */}
              <Card
                sx={{
                  mx: 4,
                  mb: 2,
                  border: 1,
                  borderColor: '#EEECEC',
                  borderRadius: '16px',
                  padding: 2,
                  backgroundColor: '#FFFF'
                }}
              >
                <CardContent>
                  <Typography sx={{ fontSize: '16px', fontWeight: '600', color: '#161616' }}>Order Summary</Typography>
                  <Divider sx={{ my: 1 }} />

                  <Grid container spacing={1}>
                    {/* Sub Total */}
                    <Grid item xs={8} mt={2} mb={2}>
                      <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#161616' }}>
                        Sub Total (items added)
                      </Typography>
                    </Grid>
                    <Grid item xs={4} mt={2} textAlign='right' mb={3}>
                      {orderData?.sub_total === null ? (
                        <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                          {`${orderData?.currency?.symbol}`} 00.00
                        </Typography>
                      ) : (
                        <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                          {orderData?.currency?.symbol_placement === 'left'
                            ? `${orderData?.currency?.symbol}${orderData?.sub_total}`
                            : `${orderData?.sub_total}${orderData?.currency?.symbol}`}
                        </Typography>
                      )}
                    </Grid>

                    {/* Shipping */}
                    <Grid item xs={8} mb={2}>
                      <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#161616' }}>
                        Shipping
                      </Typography>
                    </Grid>
                    <Grid item xs={4} textAlign='right' mb={3}>
                      {orderData?.shipping_cost === null ? (
                        <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                          {`${orderData?.currency?.symbol}`} 00.00
                        </Typography>
                      ) : (
                        <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                          {orderData?.currency?.symbol_placement === 'left'
                            ? `${orderData?.currency?.symbol}${orderData?.shipping_cost}`
                            : `${orderData?.shipping_cost}${orderData?.currency?.symbol}`}
                        </Typography>
                      )}
                    </Grid>

                    {/* Discount */}
                    <Grid item xs={8} mb={2}>
                      <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#161616' }}>
                        Discount
                      </Typography>
                    </Grid>
                    <Grid item xs={4} textAlign='right' mb={3}>
                      <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                        {orderData?.currency?.symbol_placement === 'left'
                          ? `${orderData?.currency?.symbol}${Number(orderData?.discount || 0).toFixed(3)}`
                          : `${Number(orderData?.discount || 0).toFixed(3)}${orderData?.currency?.symbol}`}
                      </Typography>
                    </Grid>

                    {/* Taxes */}
                    {orderTaxData &&
                      orderTaxData.map((t: any) => (
                        <>
                          <Grid item xs={8} mb={2}>
                            <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#161616' }}>
                              {t.name} ({t.rate}%)
                            </Typography>
                          </Grid>
                          <Grid item xs={4} textAlign='right' mb={3}>
                            <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                              {orderData?.currency?.symbol_placement === 'left'
                                ? `${orderData?.currency?.symbol} ${
                                    Number(t.tax_amount) % 1 === 0
                                      ? Number(t.tax_amount)
                                      : Number(t.tax_amount).toFixed(2)
                                  }`
                                : `${
                                    Number(t.tax_amount) % 1 === 0
                                      ? Number(t.tax_amount)
                                      : Number(t.tax_amount).toFixed(2)
                                  } ${orderData?.currency?.symbol}`}
                            </Typography>
                          </Grid>
                          <Divider sx={{ mb: 2, mt: 1 }} />
                        </>
                      ))}

                    {/* Total */}
                    <Grid item xs={8} mb={2}>
                      <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#161616' }}>
                        Total
                      </Typography>
                    </Grid>
                    <Grid item xs={4} textAlign='right' mb={3}>
                      <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                        {orderData?.order_total !== undefined &&
                        orderData?.order_total !== null &&
                        orderData?.currency?.symbol
                          ? orderData?.currency?.symbol_placement === 'left'
                            ? `${orderData?.currency?.symbol} ${orderData?.order_total?.toFixed(2)}`
                            : `${orderData?.order_total?.toFixed(2)} ${orderData?.currency?.symbol}`
                          : '0'}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>

              {/* Product Details */}
              <Card
                sx={{
                  mx: 4,
                  mb: 2,
                  border: 1,
                  borderColor: '#EEECEC',
                  borderRadius: '16px',
                  padding: 2,
                  backgroundColor: '#FFFF'
                }}>
                <CardContent>
                  <Label16SemiBold sx={{ color: '#161616' }}>Product Details</Label16SemiBold>
                  <Divider sx={{ my: 1 }} />
                  {orderDetailData.map((details: any, index: any) => {

                    const measurement = [
                      details?.order_details_json?.diamond?.measurement_depth,
                      details?.order_details_json?.diamond?.measurement_length,
                      details?.order_details_json?.diamond?.measurement_width,
                    ]
                      .filter((value) => value)
                      .join(" * ");

                    return (
                      <>
                        <Grid container spacing={1} mt={2}>
                          <Box display='block'>
                            <Label14SemiBold sx={{ color: '#161616', my: 2 }}>
                              {details?.order_details_json?.product_details_data?.product_name ||details.product_name ||
                                (details?.product_details_json?.product_title || details?.order_details_json?.diamond?.title) &&
                                  firstLetterUpperCaseText(
                                    details?.order_details_json?.product_details_data?.product_name || details.product_name || details?.product_details_json?.product_title || details?.order_details_json?.diamond?.title
                                  )}
                            </Label14SemiBold>

                            {details?.product_type === All_PRODUCT_TYPE?.Product && <Box
                              onClick={() => handleProductSkuClick(details?.product_id || details?.id)}
                              sx={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                backgroundColor: '#F3F4F6',
                                borderRadius: '6px',
                                padding: '4px 8px',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                my: 2,
                                border: '1px solid transparent',
                                '&:hover': {
                                  backgroundColor: '#E5E7EB',
                                  borderColor: '#D1D5DB'
                                }
                              }}>
                              <Icon icon='tabler:barcode' style={{ fontSize: '16px', color: '#6B7280' }} />
                              <Typography
                                sx={{
                                  fontSize: '12px',
                                  fontWeight: 600,
                                  color: '#374151',
                                  letterSpacing: '0.02em'
                                }}
                              >
                                {details.product_sku}
                              </Typography>
                            </Box>}


                            {details?.product_type === All_PRODUCT_TYPE?.ChooseDiamondChooseSettingConfig || details?.product_type === All_PRODUCT_TYPE?.SingleTreasure && (
                              <>
                                <Label14SemiBold sx={{ color: '#161616', my: 2, fontSize: '14px' }}>
                                  Setting Price : {orderData?.currency?.symbol}{' '}
                                  {details?.order_details_json?.choose_ring_config_query?.selectedprice || details?.order_details_json?.settingPrice || '-'}
                                </Label14SemiBold>
                                <Label14SemiBold sx={{ color: '#161616', my: 2, fontSize: '14px' }}>
                                  Diamond Price : {orderData?.currency?.symbol}{' '}
                                  {details?.product_details_json?.diamond?.price || '-'}
                                </Label14SemiBold>
                              </>
                            )}
                          </Box>

                          {(details?.product_type === All_PRODUCT_TYPE?.ChooseDiamondChooseSettingConfig || details?.product_type === All_PRODUCT_TYPE?.SingleTreasure || details?.product_type === All_PRODUCT_TYPE?.SingleTreasureCollectionCart) && (
                            <Accordion
                              sx={{ width: '100%' }}
                              key={getAccordionKey('diamond', details, index)}
                              id={getAccordionKey('diamond', details, index)}
                              expanded={diamondDetailExpanded === getAccordionKey('diamond', details, index)}
                              onChange={diamondHandleChange(getAccordionKey('diamond', details, index))}
                            >
                              <AccordionSummary
                                id={getAccordionKey('diamond', details, index)}
                                aria-controls='panel-content-diamond'
                                expandIcon={diamondDetailExpanded === getAccordionKey('diamond', details, index) ? '-' : '+'}
                              >
                                <Label16Medium sx={{ color: '#161616' }}>Diamond Details</Label16Medium>
                              </AccordionSummary>

                              {
                                (
                                  details?.product_type !== All_PRODUCT_TYPE?.SingleTreasureCollectionCart &&
                                  <AccordionDetails>
                                    <Grid container spacing={1} mt={2}>
                                      <Grid item xs={8} mb={2}>
                                        <Label14Medium sx={{ color: '#161616' }}>Shape</Label14Medium>
                                      </Grid>
                                      <Grid item xs={4} textAlign='right' mb={3}>
                                        <Label14Medium sx={{ color: '#999797' }}>
                                          {details?.product_details_json?.diamond?.shape || '-'}
                                        </Label14Medium>
                                      </Grid>
                                      <Grid item xs={8} mb={2}>
                                        <Label14Medium sx={{ color: '#161616' }}>Carat</Label14Medium>
                                      </Grid>
                                      <Grid item xs={4} textAlign='right' mb={3}>
                                        <Label14Medium sx={{ color: '#999797' }}>
                                          {details?.product_details_json?.diamond?.carat || '-'}
                                        </Label14Medium>
                                      </Grid>
                                      <Grid item xs={8} mb={2}>
                                        <Label14Medium sx={{ color: '#161616' }}>Color</Label14Medium>
                                      </Grid>
                                      <Grid item xs={4} textAlign='right' mb={3}>
                                        <Label14Medium sx={{ color: '#999797' }}>
                                          {details?.product_details_json?.diamond?.color || '-'}
                                        </Label14Medium>
                                      </Grid>
                                      <Grid item xs={8} mb={2}>
                                        <Label14Medium sx={{ color: '#161616' }}>Clarity</Label14Medium>
                                      </Grid>
                                      <Grid item xs={4} textAlign='right' mb={3}>
                                        <Label14Medium sx={{ color: '#999797' }}>
                                          {details?.product_details_json?.diamond?.clarity || '-'}
                                        </Label14Medium>
                                      </Grid>
                                    </Grid>
                                  </AccordionDetails>
                                )
                              }

                              {
                                (
                                  details?.product_type === All_PRODUCT_TYPE?.SingleTreasureCollectionCart &&
                                  <AccordionDetails>
                                    {details?.product_details_json?.PDO?.map((item: any, index: any) => (
                                      <Grid container spacing={1} mt={2} key={index}>
                                        <Grid item xs={8} mb={2}>
                                          <Label14Medium sx={{ color: '#161616' }}>Stone Type</Label14Medium>
                                        </Grid>
                                        <Grid item xs={4} textAlign='right' mb={3}>
                                          <Label14Medium sx={{ color: '#999797' }}>
                                            {item?.id_type === 1 ? DiamondTypeNames?.CenterDiamond : DiamondTypeNames?.SideDiamonds}
                                          </Label14Medium>
                                        </Grid>

                                        <Grid item xs={8} mb={2}>
                                          <Label14Medium sx={{ color: '#161616' }}>Shape</Label14Medium>
                                        </Grid>
                                        <Grid item xs={4} textAlign='right' mb={3}>
                                          <Label14Medium sx={{ color: '#999797' }}>
                                            {item?.rate?.shape_name || '-'}
                                          </Label14Medium>
                                        </Grid>
                                        <Grid item xs={8} mb={2}>
                                          <Label14Medium sx={{ color: '#161616' }}>Carat</Label14Medium>
                                        </Grid>
                                        <Grid item xs={4} textAlign='right' mb={3}>
                                          <Label14Medium sx={{ color: '#999797' }}>
                                            {item?.rate?.carat_name || '-'}
                                          </Label14Medium>
                                        </Grid>
                                        <Grid item xs={8} mb={2}>
                                          <Label14Medium sx={{ color: '#161616' }}>Color</Label14Medium>
                                        </Grid>
                                        <Grid item xs={4} textAlign='right' mb={3}>
                                          <Label14Medium sx={{ color: '#999797' }}>
                                            {item?.rate?.color_name || '-'}
                                          </Label14Medium>
                                        </Grid>
                                        <Grid item xs={8} mb={2}>
                                          <Label14Medium sx={{ color: '#161616' }}>Clarity</Label14Medium>
                                        </Grid>
                                        <Grid item xs={4} textAlign='right' mb={3}>
                                          <Label14Medium sx={{ color: '#999797' }}>
                                            {item?.rate?.clarity_name || '-'}
                                          </Label14Medium>
                                        </Grid>
                                        {index < details?.product_details_json?.PDO?.length - 1 && (
                                          <Grid item xs={12} mb={2}>
                                            <Divider />
                                          </Grid>
                                        )}
                                      </Grid>
                                    ))}
                                  </AccordionDetails>
                                )
                              }
                            </Accordion>
                          )}

                          {(details?.product_type === All_PRODUCT_TYPE?.LooseDiamond) &&
                            <Accordion
                              sx={{ width: '100%' }}
                              key={getAccordionKey('metal', details, index)}
                              id={getAccordionKey('metal', details, index)}
                              expanded={metalDetailExpanded === getAccordionKey('metal', details, index)}
                              onChange={metalhandleChange(getAccordionKey('metal', details, index))}
                            >
                              <AccordionSummary
                                id={getAccordionKey('metal', details, index)}
                                aria-controls='panel-content-1'
                                expandIcon={metalDetailExpanded === getAccordionKey('metal', details, index) ? '-' : '+'}
                              >
                                <Label16Medium sx={{ color: '#161616' }}>Diamond Details</Label16Medium>
                              </AccordionSummary>
                              <AccordionDetails>
                                <Grid container spacing={1} mt={2}>

                                  {/* Carat */}

                                  <Grid item xs={8} mb={2}>
                                    <Label14Medium sx={{ color: '#161616' }}>Carat</Label14Medium>
                                  </Grid>
                                  <Grid item xs={4} textAlign='right' mb={3}>
                                    <Label14Medium sx={{ color: '#999797' }}>
                                      {details?.order_details_json?.diamond?.carat || '-'} ct
                                    </Label14Medium>
                                  </Grid>

                                   {/* Shape */}
                                  <Grid item xs={8} mb={2}>
                                    <Label14Medium sx={{ color: '#161616' }}>Shape</Label14Medium>
                                  </Grid>
                                  <Grid item xs={4} textAlign='right' mb={3}>
                                    <Label14Medium sx={{ color: '#999797' }}>
                                      {details?.order_details_json?.diamond?.shape || '-'}
                                    </Label14Medium>
                                  </Grid>

                                   {/* Color */}
                                  <Grid item xs={8} mb={2}>
                                    <Label14Medium sx={{ color: '#161616' }}>Color</Label14Medium>
                                  </Grid>
                                  <Grid item xs={4} textAlign='right' mb={3}>
                                    <Label14Medium sx={{ color: '#999797' }}>
                                      {details?.order_details_json?.diamond?.color || '-'}
                                    </Label14Medium>
                                  </Grid>

                                  {/* Clarity */}
                                  <Grid item xs={8} mb={2}>
                                    <Label14Medium sx={{ color: '#161616' }}>Clarity</Label14Medium>
                                  </Grid>
                                  <Grid item xs={4} textAlign='right' mb={3}>
                                    <Label14Medium sx={{ color: '#999797' }}>
                                      {details?.order_details_json?.diamond?.clarity || '-'}
                                    </Label14Medium>
                                  </Grid>

                                   {/* Cut */}
                                  <Grid item xs={8} mb={2}>
                                    <Label14Medium sx={{ color: '#161616' }}>Cut</Label14Medium>
                                  </Grid>
                                  <Grid item xs={4} textAlign='right' mb={3}>
                                    <Label14Medium sx={{ color: '#999797' }}>
                                      {details?.order_details_json?.diamond?.cut || '-'}
                                    </Label14Medium>
                                  </Grid>

                                  {/* Polish */}
                                   <Grid item xs={8} mb={2}>
                                    <Label14Medium sx={{ color: '#161616' }}>Polish</Label14Medium>
                                  </Grid>
                                  <Grid item xs={4} textAlign='right' mb={3}>
                                    <Label14Medium sx={{ color: '#999797' }}>
                                      {details?.order_details_json?.diamond?.polish || '-'}
                                    </Label14Medium>
                                  </Grid>

                                  {/* Symmetry */}
                                  <Grid item xs={8} mb={2}>
                                    <Label14Medium sx={{ color: '#161616' }}>Symmetry</Label14Medium>
                                  </Grid>
                                  <Grid item xs={4} textAlign='right' mb={3}>
                                    <Label14Medium sx={{ color: '#999797' }}>
                                      {details?.order_details_json?.diamond?.symmetry || '-'}
                                    </Label14Medium>
                                  </Grid>

                                  {/* Fluorescence */}
                                  <Grid item xs={8} mb={2}>
                                    <Label14Medium sx={{ color: '#161616' }}>Fluorescence</Label14Medium>
                                  </Grid>
                                  <Grid item xs={4} textAlign='right' mb={3}>
                                    <Label14Medium sx={{ color: '#999797' }}>
                                      {details?.order_details_json?.diamond?.fluor || '-'}
                                    </Label14Medium>
                                  </Grid>

                                  {/* Table % */}
                                  <Grid item xs={8} mb={2}>
                                    <Label14Medium sx={{ color: '#161616' }}>Table %</Label14Medium>
                                  </Grid>
                                  <Grid item xs={4} textAlign='right' mb={3}>
                                    <Label14Medium sx={{ color: '#999797' }}>
                                      {details?.order_details_json?.diamond?.table || '-'}
                                    </Label14Medium>
                                  </Grid>

                                  {/* Depth % */}
                                  <Grid item xs={8} mb={2}>
                                    <Label14Medium sx={{ color: '#161616' }}>Depth %</Label14Medium>
                                  </Grid>
                                  <Grid item xs={4} textAlign='right' mb={3}>
                                    <Label14Medium sx={{ color: '#999797' }}>
                                      {details?.order_details_json?.diamond?.depth || '-'}
                                    </Label14Medium>
                                  </Grid>

                                  {/* Girdle */}
                                  <Grid item xs={8} mb={2}>
                                    <Label14Medium sx={{ color: '#161616' }}>Girdle</Label14Medium>
                                  </Grid>
                                  <Grid item xs={4} textAlign='right' mb={3}>
                                    <Label14Medium sx={{ color: '#999797' }}>
                                      {details?.order_details_json?.diamond?.girdle || '-'}
                                    </Label14Medium>
                                  </Grid>

                                  {/* Measurements */}
                                   <Grid item xs={8} mb={2}>
                                    <Label14Medium sx={{ color: '#161616' }}>Measurements</Label14Medium>
                                  </Grid>
                                  <Grid item xs={4} textAlign='right' mb={3}>
                                    <Label14Medium sx={{ color: '#999797' }}>
                                      {measurement}
                                    </Label14Medium>
                                  </Grid>


                                  <Grid item xs={8} mb={2}>
                                    <Label14Medium sx={{ color: '#161616' }}>Finding Charge</Label14Medium>
                                  </Grid>
                                  <Grid item xs={4} textAlign='right' mb={3}>
                                    <Label14Medium sx={{ color: '#999797' }}>
                                      {details?.finding_charge
                                        ? orderData?.currency?.symbol_placement === 'left'
                                          ? `${orderData?.currency?.symbol}${Number(
                                            details?.finding_charge
                                          ).toFixed(2)}`
                                          : `${Number(details?.finding_charge).toFixed(2)}${orderData?.currency?.symbol
                                          }`
                                        : '-'}
                                    </Label14Medium>
                                  </Grid>

                                  <Grid item xs={8} mb={2}>
                                    <Label14Medium sx={{ color: '#161616' }}>Other Charge</Label14Medium>
                                  </Grid>
                                  <Grid item xs={4} textAlign='right' mb={3}>
                                    <Label14Medium sx={{ color: '#999797' }}>
                                      {details?.other_charge
                                        ? orderData?.currency?.symbol_placement === 'left'
                                          ? `${orderData?.currency?.symbol}${Number(
                                            details?.other_charge
                                          ).toFixed(2)}`
                                          : `${Number(details?.other_charge).toFixed(2)}${orderData?.currency?.symbol
                                          }`
                                        : '-'}
                                    </Label14Medium>
                                  </Grid>
                                  <Grid item xs={8} mb={2}>
                                    <Label14Medium sx={{ color: '#161616' }}>Making Charge</Label14Medium>
                                  </Grid>
                                  <Grid item xs={4} textAlign='right' mb={3}>
                                    <Label14Medium sx={{ color: '#999797' }}>
                                      {details?.making_charge
                                        ? orderData?.currency?.symbol_placement === 'left'
                                          ? `${orderData?.currency?.symbol}${Number(
                                            details?.making_charge
                                          ).toFixed(2)}`
                                          : `${Number(details?.making_charge).toFixed(2)}${orderData?.currency?.symbol
                                          }`
                                        : '-'}
                                    </Label14Medium>
                                  </Grid>

                                  <Grid item xs={8} mb={2}>
                                    <Label14Medium sx={{ color: '#161616' }}>Quantity</Label14Medium>
                                  </Grid>
                                  <Grid item xs={4} textAlign='right' mb={3}>
                                    <Label14Medium sx={{ color: '#999797' }}>{details?.quantity}</Label14Medium>
                                  </Grid>
                                </Grid>
                              </AccordionDetails>
                            </Accordion>
                          }

                          {details?.product_type !== All_PRODUCT_TYPE?.LooseDiamond && <Accordion
                            sx={{ width: '100%' }}
                            key={`metal-${index}`}
                            id={details?.variant_id ? details?.variant_id : details?.id}
                            expanded={
                              details?.variant_id
                                ? metalDetailExpanded === details?.variant_id
                                : metalDetailExpanded === details?.id
                            }
                            onChange={metalhandleChange(details?.variant_id ? details?.variant_id : details?.id)}
                          >
                            <AccordionSummary
                              id={details?.id}
                              aria-controls='panel-content-1'
                              expandIcon={metalDetailExpanded === details?.id ? '-' : '+'}
                            >
                              <Label16Medium sx={{ color: '#161616' }}>Metal Details</Label16Medium>
                            </AccordionSummary>
                            <AccordionDetails>
                              <Grid container spacing={1} mt={2}>
                                {details?.order_details_json?.metal_id === Number(goldMetalId) && (
                                  <>
                                    <Grid item xs={8} mt={2} mb={2}>
                                      <Label14Medium sx={{ color: '#161616' }}>
                                        Gold KT ({orderData?.currency?.symbol})
                                      </Label14Medium>
                                    </Grid>
                                    {details?.product_type === All_PRODUCT_TYPE?.Product ? (
                                      <Grid item xs={4} mt={2} textAlign='right' mb={3}>
                                        <Label14Medium
                                          sx={{
                                            color: '#999797',
                                            wordWrap: 'break-word',
                                            overflowWrap: 'break-word',
                                            whiteSpace: 'normal'
                                          }}
                                        >{`${details.Karat}${companyInfo?.web_setting?.metal_karat_value} (${orderData?.currency?.symbol_placement === 'left'
                                          ? `${orderData?.currency?.symbol}${(
                                            Number(
                                              details?.product_details_json?.PMO?.[0]?.metal_karat?.calculate_rate
                                            ) *
                                            Number(
                                              details?.product_details_json?.PMO?.[0]?.metal_master?.metal_rate
                                            )
                                          ).toFixed(2) || '-'
                                          }`
                                          : `${(
                                            Number(
                                              details?.product_details_json?.PMO?.[0]?.metal_karat?.calculate_rate
                                            ) *
                                            Number(
                                              details?.product_details_json?.PMO?.[0]?.metal_master?.metal_rate
                                            )
                                          ).toFixed(2) || '-'
                                          }${orderData?.currency?.symbol}`
                                          })`}</Label14Medium>
                                      </Grid>
                                    ) : (
                                      <Grid item xs={4} mt={2} textAlign='right' mb={3}>
                                        <Label14Medium
                                          sx={{
                                            color: '#999797',
                                            wordWrap: 'break-word',
                                            overflowWrap: 'break-word',
                                            whiteSpace: 'normal'
                                          }}
                                        >
                                          {`${details.Karat}${companyInfo?.web_setting?.metal_karat_value} (${details?.product_details_json?.pmo
                                            ? orderData?.currency?.symbol_placement === 'left'
                                              ? `${orderData?.currency?.symbol}${(
                                                Number(details.product_details_json.pmo[0]?.karat_calculate) *
                                                Number(details.product_details_json.pmo[0]?.metal_rate)
                                              ).toFixed(2)}`
                                              : `${(
                                                Number(details.product_details_json.pmo[0]?.karat_calculate) *
                                                Number(details.product_details_json.pmo[0]?.metal_rate)
                                              ).toFixed(2)} ${orderData?.currency?.symbol}`
                                            : '-'
                                            })`}
                                        </Label14Medium>
                                      </Grid>
                                    )}
                                  </>
                                )}

                                {(() => {
                                  let metalText = ''
                                  if (details?.product_type === All_PRODUCT_TYPE?.Product) {
                                    const metalObj = details?.product_details_json.PMO?.[0]
                                    if (metalObj?.metal_id === Number(goldMetalId)) {
                                      metalText = firstLetterUpperCaseText(metalObj?.metal_master?.name)
                                    } else if (metalObj?.metal_master?.metal_rate) {
                                      metalText = `${firstLetterUpperCaseText(details?.metal)} (${orderData?.currency?.symbol_placement === 'left'
                                        ? `${orderData?.currency?.symbol}${metalObj?.metal_master?.metal_rate}`
                                        : `${metalObj?.metal_master?.metal_rate} ${orderData?.currency?.symbol}`
                                        })`
                                    }
                                  } else if (details?.product_type === All_PRODUCT_TYPE?.Bracelet_product) {
                                    const metalObj = details?.product_details_json.pmo?.[0]
                                    if (metalObj?.metal_id === Number(goldMetalId)) {
                                      metalText = firstLetterUpperCaseText(metalObj?.metal_name)
                                    } else if (metalObj?.metal_rate) {
                                      metalText = `${firstLetterUpperCaseText(details?.metal)} (${orderData?.currency?.symbol_placement === 'left'
                                        ? `${orderData?.currency?.symbol}${(metalObj?.metal_rate ?? 0).toFixed(2)}`
                                        : `${(metalObj?.metal_rate ?? 0).toFixed(2)} ${orderData?.currency?.symbol}`
                                        })`
                                    }
                                  } else if (details?.metal) {
                                    metalText = firstLetterUpperCaseText(details?.metal)
                                  }

                                  // Only show if metalText is valid
                                  return metalText && metalText !== 'undefined' && metalText !== 'null' ? (
                                    <>
                                      <Grid item xs={8} mb={2}>
                                        <Label14Medium sx={{ color: '#161616' }}>Metal</Label14Medium>
                                      </Grid>
                                      <Grid item xs={4} textAlign='right' mb={3}>
                                        <Label14Medium sx={{ color: '#999797' }}>{metalText}</Label14Medium>
                                      </Grid>
                                    </>
                                  ) : null
                                })()}
                                {
                                  details?.product_type === All_PRODUCT_TYPE?.Config_Ring_product && details?.order_details_json?.metal_id === Number(goldMetalId) && (
                                    <>
                                      <Grid item xs={8} mb={2}>
                                        <Label14Medium sx={{ color: '#161616' }}>Head metal tone </Label14Medium>
                                      </Grid>
                                      <Grid item xs={4} textAlign='right' mb={3}>
                                        <Label14Medium sx={{ color: '#999797' }}>{details?.head_metal_tone}</Label14Medium>
                                      </Grid>
                                      <Grid item xs={8} mb={2}>
                                        <Label14Medium sx={{ color: '#161616' }}>Shank metal tone </Label14Medium>
                                      </Grid>
                                      <Grid item xs={4} textAlign='right' mb={3}>
                                        <Label14Medium sx={{ color: '#999797' }}>{details?.shank_metal_tone}</Label14Medium>
                                      </Grid>
                                      <Grid item xs={8} mb={2}>
                                        <Label14Medium sx={{ color: '#161616' }}>Band metal tone </Label14Medium>
                                      </Grid>
                                      <Grid item xs={4} textAlign='right' mb={3}>
                                        <Label14Medium sx={{ color: '#999797' }}>{details?.band_metal_tone}</Label14Medium>
                                      </Grid>
                                    </>
                                  )
                                }
                                {
                                  details?.product_type === All_PRODUCT_TYPE?.Threestone_product && details?.order_details_json?.metal_id === Number(goldMetalId) && (
                                    <>
                                      <Grid item xs={8} mb={2}>
                                        <Label14Medium sx={{ color: '#161616' }}>Head metal tone </Label14Medium>
                                      </Grid>
                                      <Grid item xs={4} textAlign='right' mb={3}>
                                        <Label14Medium sx={{ color: '#999797' }}>{details?.head_metal_tone}</Label14Medium>
                                      </Grid>
                                      <Grid item xs={8} mb={2}>
                                        <Label14Medium sx={{ color: '#161616' }}>Shank metal tone </Label14Medium>
                                      </Grid>
                                      <Grid item xs={4} textAlign='right' mb={3}>
                                        <Label14Medium sx={{ color: '#999797' }}>{details?.shank_metal_tone}</Label14Medium>
                                      </Grid>
                                    </>
                                  )
                                }
                                {
                                  details?.product_type === All_PRODUCT_TYPE?.BirthStone_product && details?.order_details_json?.metal_id === Number(goldMetalId) && (
                                    <>
                                      <Grid item xs={8} mb={2}>
                                        <Label14Medium sx={{ color: '#161616' }}> Metal tone </Label14Medium>
                                      </Grid>
                                      <Grid item xs={4} textAlign='right' mb={3}>
                                        <Label14Medium sx={{ color: '#999797' }}>{details?.Metal_tone}</Label14Medium>
                                      </Grid>
                                    </>
                                  )
                                }
                                {
                                  details?.product_type === All_PRODUCT_TYPE?.Bracelet_product && details?.order_details_json?.metal_id === Number(goldMetalId) && (
                                    <>
                                      <Grid item xs={8} mb={2}>
                                        <Label14Medium sx={{ color: '#161616' }}> Metal tone </Label14Medium>
                                      </Grid>
                                      <Grid item xs={4} textAlign='right' mb={3}>
                                        <Label14Medium sx={{ color: '#999797' }}>{details?.Metal_tone}</Label14Medium>
                                      </Grid>
                                    </>
                                  )
                                }

                                {
                                  details?.product_type === All_PRODUCT_TYPE?.PendantConfigurator && details?.order_details_json?.metal_id === Number(goldMetalId) && (
                                    <>
                                      <Grid item xs={8} mb={2}>
                                        <Label14Medium sx={{ color: '#161616' }}> Metal tone </Label14Medium>
                                      </Grid>
                                      <Grid item xs={4} textAlign='right' mb={3}>
                                        <Label14Medium sx={{ color: '#999797' }}>{details?.Metal_tone}</Label14Medium>
                                      </Grid>
                                    </>
                                  )
                                }
                                {
                                  details?.product_type === All_PRODUCT_TYPE?.StudConfigurator && details?.order_details_json?.metal_id === Number(goldMetalId) && (
                                    <>
                                      <Grid item xs={8} mb={2}>
                                        <Label14Medium sx={{ color: '#161616' }}> Metal tone </Label14Medium>
                                      </Grid>
                                      <Grid item xs={4} textAlign='right' mb={3}>
                                        <Label14Medium sx={{ color: '#999797' }}>{details?.Metal_tone}</Label14Medium>
                                      </Grid>
                                    </>
                                  )
                                }
                                {details?.product_type === All_PRODUCT_TYPE?.Product ||
                                  (details?.product_type === All_PRODUCT_TYPE?.Eternity_product &&
                                    details.Karat !== null && (
                                      <>
                                        <Grid item xs={8} mb={2}>
                                          <Label14Medium sx={{ color: '#161616' }}>Metal Tone</Label14Medium>
                                        </Grid>
                                        <Grid item xs={4} textAlign='right' mb={3}>
                                          <Label14Medium sx={{ color: '#999797' }}>{details.Metal_tone}</Label14Medium>
                                        </Grid>
                                      </>
                                    ))}

                                {(details?.product_type === All_PRODUCT_TYPE?.Product && details.Karat === null) ||
                                  (details?.product_type === All_PRODUCT_TYPE?.BirthStone_product &&
                                    details.Karat === null && (
                                      <>
                                        <Grid item xs={8} mb={2}>
                                          <Label14Medium sx={{ color: '#161616' }}> Product Price </Label14Medium>
                                        </Grid>
                                        <Grid item xs={4} textAlign='right' mb={3}>
                                          <Label14Medium sx={{ color: '#999797' }}>
                                            {orderData?.currency?.symbol_placement === 'left'
                                              ? `${orderData?.currency?.symbol}${details.product_price}`
                                              : `${details.product_price} ${orderData?.currency?.symbol}`}
                                          </Label14Medium>
                                        </Grid>
                                      </>
                                    ))}

                                <Grid item xs={8} mb={2}>
                                  <Label14Medium sx={{ color: '#161616' }}>Finding Charge</Label14Medium>
                                </Grid>
                                <Grid item xs={4} textAlign='right' mb={3}>
                                  <Label14Medium sx={{ color: '#999797' }}>
                                    {details?.finding_charge
                                      ? orderData?.currency?.symbol_placement === 'left'
                                        ? `${orderData?.currency?.symbol}${Number(
                                          details?.finding_charge
                                        ).toFixed(2)}`
                                        : `${Number(details?.finding_charge).toFixed(2)}${orderData?.currency?.symbol
                                        }`
                                      : '-'}
                                  </Label14Medium>
                                </Grid>

                                <Grid item xs={8} mb={2}>
                                  <Label14Medium sx={{ color: '#161616' }}>Other Charge</Label14Medium>
                                </Grid>
                                <Grid item xs={4} textAlign='right' mb={3}>
                                  <Label14Medium sx={{ color: '#999797' }}>
                                    {details?.other_charge
                                      ? orderData?.currency?.symbol_placement === 'left'
                                        ? `${orderData?.currency?.symbol}${Number(
                                          details?.other_charge
                                        ).toFixed(2)}`
                                        : `${Number(details?.other_charge).toFixed(2)}${orderData?.currency?.symbol
                                        }`
                                      : '-'}
                                  </Label14Medium>
                                </Grid>
                                <Grid item xs={8} mb={2}>
                                  <Label14Medium sx={{ color: '#161616' }}>Making Charge</Label14Medium>
                                </Grid>
                                <Grid item xs={4} textAlign='right' mb={3}>
                                  <Label14Medium sx={{ color: '#999797' }}>
                                    {details?.making_charge
                                      ? orderData?.currency?.symbol_placement === 'left'
                                        ? `${orderData?.currency?.symbol}${Number(
                                          details?.making_charge
                                        ).toFixed(2)}`
                                        : `${Number(details?.making_charge).toFixed(2)}${orderData?.currency?.symbol
                                        }`
                                      : '-'}
                                  </Label14Medium>
                                </Grid>
                                {details.product_size !== null && (
                                  <>
                                    <Grid item xs={8} mb={2}>
                                      <Label14Medium sx={{ color: '#161616' }}>Size</Label14Medium>
                                    </Grid>

                                    <Grid item xs={4} textAlign='right' mb={3}>
                                      <Label14Medium sx={{ color: '#999797' }}>
                                        {details.product_size ? details.product_size : '-'}
                                      </Label14Medium>
                                    </Grid>
                                  </>
                                )}

                                {details.product_length !== null && (
                                  <>
                                    <Grid item xs={8} mb={2}>
                                      <Label14Medium sx={{ color: '#161616' }}>Length</Label14Medium>
                                    </Grid>

                                    <Grid item xs={4} textAlign='right' mb={3}>
                                      <Label14Medium sx={{ color: '#999797' }}>
                                        {details.product_length ? details.product_length : '-'}
                                      </Label14Medium>
                                    </Grid>
                                  </>
                                )}
                                <Grid item xs={8} mb={2}>
                                  <Label14Medium sx={{ color: '#161616' }}>Quantity</Label14Medium>
                                </Grid>
                                <Grid item xs={4} textAlign='right' mb={3}>
                                  <Label14Medium sx={{ color: '#999797' }}>{details?.quantity}</Label14Medium>
                                </Grid>

                                {details?.product_details_json?.PMO?.[0]?.side_dia_count && (
                                  <>
                                    <Grid item xs={8} mb={2}>
                                      <Label14Medium sx={{ color: '#161616' }}>Side Stone Count</Label14Medium>
                                    </Grid>
                                    <Grid item xs={4} textAlign='right' mb={3}>
                                      <Label14Medium sx={{ color: '#999797' }}>
                                        {details?.product_details_json?.PMO?.[0]?.side_dia_count}
                                      </Label14Medium>
                                    </Grid>
                                  </>
                                )}

                                {details?.product_details_json?.PMO?.[0]?.side_dia_weight && (
                                  <>
                                    <Grid item xs={8} mb={2}>
                                      <Label14Medium sx={{ color: '#161616' }}>Side Stone Weight</Label14Medium>
                                    </Grid>
                                    <Grid item xs={4} textAlign='right' mb={3}>
                                      <Label14Medium sx={{ color: '#999797' }}>
                                        {details?.product_details_json?.PMO?.[0]?.side_dia_weight}
                                      </Label14Medium>
                                    </Grid>
                                  </>
                                )}

                                {details?.product_details_json?.PMO?.[0]?.side_dia_weight &&
                                  details?.product_details_json?.PMO?.[0]?.side_dia_count && (
                                    <>
                                      <Grid item xs={8} mb={2}>
                                        <Label14Medium sx={{ color: '#161616' }}>Total Side Stone Weight</Label14Medium>
                                      </Grid>
                                      <Grid item xs={4} textAlign='right' mb={3}>
                                        <Label14Medium sx={{ color: '#999797' }}>
                                          {Number(
                                            details?.product_details_json?.PMO?.[0]?.side_dia_weight *
                                            details?.product_details_json?.PMO?.[0]?.side_dia_count
                                          )?.toFixed(3)}
                                        </Label14Medium>
                                      </Grid>
                                    </>
                                  )}
                              </Grid>
                            </AccordionDetails>
                          </Accordion>}

                          {(details?.product_type === All_PRODUCT_TYPE?.Product &&
                            Array.isArray(details?.product_details_json?.PDO) &&
                            details?.product_details_json?.PDO.length > 0) ||
                            (details?.product_type === All_PRODUCT_TYPE?.Config_Ring_product &&
                              (details?.product_details_json?.center_diamond_detail ||
                                (Array.isArray(details?.product_details_json?.pdo) &&
                                  details?.product_details_json?.pdo.length > 0))) ||
                            (details?.product_type === All_PRODUCT_TYPE?.Threestone_product &&
                              (details?.product_details_json?.center_diamond_detail ||
                                (Array.isArray(details?.product_details_json?.pdo) &&
                                  details?.product_details_json?.pdo.length > 0))) ||
                            (details?.product_type === All_PRODUCT_TYPE?.BirthStone_product &&
                              ((Array.isArray(details?.product_details_json?.bpdo) &&
                                details?.product_details_json?.bpdo.length > 0) ||
                                (Array.isArray(details?.gemstone) && details?.gemstone.length > 0))) ||
                            (details?.product_type === All_PRODUCT_TYPE?.Eternity_product &&
                              (details?.product_details_json?.diamond_detail ||
                                (Array.isArray(details?.product_details_json?.pdo) &&
                                  details?.product_details_json?.pdo.length > 0))) ||
                            (details?.product_type === All_PRODUCT_TYPE?.Bracelet_product &&
                              Array.isArray(details?.product_details_json?.pdo) &&
                              details?.product_details_json?.pdo.length > 0) ||
                            (details?.product_type === All_PRODUCT_TYPE?.StudConfigurator &&
                              details?.product_details_json?.center_dia_shape_name) ||
                            details?.product_details_json?.all_diamonds?.length > 0 ||
                            (details?.product_type === All_PRODUCT_TYPE?.PendantConfigurator &&
                              details?.product_details_json?.center_dia_shape_name) ||
                            details?.product_details_json?.all_diamonds?.length > 0 ? (
                            <Accordion
                              key={getAccordionKey('stone', details, index)}
                              id={getAccordionKey('stone', details, index)}
                              expanded={stoneDetailExpanded === getAccordionKey('stone', details, index)}
                              onChange={stonehandleChange(getAccordionKey('stone', details, index))}
                            >
                              <AccordionSummary
                                id={getAccordionKey('stone', details, index)}
                                aria-controls='panel-content-2'
                                expandIcon={stoneDetailExpanded === getAccordionKey('stone', details, index) ? '-' : '+'}
                              >
                                <Label16Medium sx={{ color: '#161616' }}>Stone Details</Label16Medium>
                              </AccordionSummary>
                              <AccordionDetails>
                                <Grid container spacing={1} mt={2}>
                                  {/* Single Product Stone Detail */}
                                  {details?.product_type === All_PRODUCT_TYPE?.Product &&
                                    [
                                      ...details?.product_details_json?.PDO?.filter((i: any) => i?.id_type === 1),
                                      ...details?.product_details_json?.PDO?.filter((i: any) => i?.id_type === 2)
                                    ]?.map((item: any, index: any) => {
                                      return (
                                        <Box key={index}>
                                          <Grid container spacing={1} key={index}>
                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>No.</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: 'black', fontWeight: 600 }}>
                                                Stone {index + 1}
                                              </Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Stone Type</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {item?.id_type === 1 ? 'Center' : 'Side'}
                                              </Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Stone Type</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {item?.rate?.stone_name || item?.stone}
                                              </Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Stone Shape</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {item?.rate?.shape_name || item?.shape}
                                              </Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Stone Color</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {item?.rate?.color_name || item?.color || '-'}
                                              </Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Stone Clarity</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {item?.rate?.clarity_name || item?.clarity || '-'}
                                              </Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Stone Cut</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {item?.rate?.cut_name || item?.cuts || '-'}
                                              </Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>MM Size</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {item?.rate?.mm_size_name || item?.mm_size || '-'}
                                              </Label14Medium>
                                            </Grid>

                                            {/* <Grid item xs={8} mb={2}>
                                      <Label14Medium sx={{ color: "#161616" }}>
                                        Stone Rate
                                      </Label14Medium>
                                    </Grid>
                                    <Grid item xs={4} textAlign="right" mb={3}>
                                      <Label14Medium sx={{ color: "#999797" }}>{orderData?.currency?.symbol_placement === 'left' ?
                                        orderData?.currency?.symbol + '' + item?.rate?.rate || item?.rate?.synthetic_rate
                                        : item?.rate?.rate || item?.rate?.synthetic_rate + ' ' + orderData?.currency?.symbol}
                                      </Label14Medium>
                                    </Grid> */}

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Per Stone Weight</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {item?.weight ? Number(item?.weight)?.toFixed(3) : '-'}
                                              </Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Stone Count</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {item?.count ? Number(item?.count) : '-'}
                                              </Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Total Weight</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {Number(item?.count) && Number(item?.weight)
                                                  ? (Number(item?.count) * Number(item?.weight)).toFixed(3)
                                                  : '-'}
                                              </Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Price</Label14Medium>
                                            </Grid>
                                            {item?.rate?.rate || item?.rate?.synthetic_rate ? (
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {orderData?.currency?.symbol_placement === 'left'
                                                    ? `${orderData?.currency?.symbol}${(
                                                      (item?.rate?.rate || item?.rate?.synthetic_rate) *
                                                      (item?.count || 0) *
                                                      (item?.weight || 0)
                                                    ).toFixed(2)}`
                                                    : `${(
                                                      (item?.rate?.rate || item?.rate?.synthetic_rate) *
                                                      (item?.count || 0) *
                                                      (item?.weight || 0)
                                                    ).toFixed(2)}${orderData?.currency?.symbol}`}
                                                </Label14Medium>
                                              </Grid>
                                            ) : (
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                -
                                              </Grid>
                                            )}
                                          </Grid>
                                          <Divider sx={{ my: 2 }} />
                                        </Box>
                                      )
                                    })}

                                  {/* Ring Config Product & Three Stone Config Product Stone Detail */}
                                  {details?.product_type === All_PRODUCT_TYPE?.Config_Ring_product && (
                                    <>
                                      {details?.product_details_json?.center_diamond_detail && (
                                        <Grid container spacing={1}>
                                          <Grid item xs={8} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>No.</Label14Medium>
                                          </Grid>
                                          <Grid item xs={4} textAlign='right' mb={3}>
                                            <Label14Medium sx={{ color: '#999797' }}>{`Stone 1`}</Label14Medium>
                                          </Grid>

                                          <Grid item xs={8} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>Stone Type</Label14Medium>
                                          </Grid>
                                          <Grid item xs={4} textAlign='right' mb={3}>
                                            <Label14Medium sx={{ color: '#999797' }}>Center</Label14Medium>
                                          </Grid>

                                          <Grid item xs={8} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>Count</Label14Medium>
                                          </Grid>
                                          <Grid item xs={4} textAlign='right' mb={3}>
                                            <Label14Medium sx={{ color: '#999797' }}>1</Label14Medium>
                                          </Grid>

                                          <Grid item xs={8} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>Stone</Label14Medium>
                                          </Grid>
                                          <Grid item xs={4} textAlign='right' mb={3}>
                                            <Label14Medium sx={{ color: '#999797' }}>
                                              {details?.product_details_json?.center_diamond_detail?.stone}
                                            </Label14Medium>
                                          </Grid>

                                          <Grid item xs={8} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>Shape</Label14Medium>
                                          </Grid>
                                          <Grid item xs={4} textAlign='right' mb={3}>
                                            <Label14Medium sx={{ color: '#999797' }}>
                                              {details?.product_details_json?.center_diamond_detail?.shape}
                                            </Label14Medium>
                                          </Grid>

                                          <Grid item xs={8} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>Color</Label14Medium>
                                          </Grid>
                                          <Grid item xs={4} textAlign='right' mb={3}>
                                            <Label14Medium sx={{ color: '#999797' }}>
                                              {details?.product_details_json?.center_diamond_detail?.color ?? '-'}
                                            </Label14Medium>
                                          </Grid>

                                          <Grid item xs={8} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>Clarity</Label14Medium>
                                          </Grid>
                                          <Grid item xs={4} textAlign='right' mb={3}>
                                            <Label14Medium sx={{ color: '#999797' }}>
                                              {details?.product_details_json?.center_diamond_detail?.clarity ?? '-'}
                                            </Label14Medium>
                                          </Grid>

                                          <Grid item xs={8} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>Cut</Label14Medium>
                                          </Grid>
                                          <Grid item xs={4} textAlign='right' mb={3}>
                                            <Label14Medium sx={{ color: '#999797' }}>
                                              {details?.product_details_json?.center_diamond_detail?.cuts
                                                ? details?.product_details_json?.center_diamond_detail?.cuts
                                                : '-'}
                                            </Label14Medium>
                                          </Grid>

                                          <Grid item xs={8} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>MM Size</Label14Medium>
                                          </Grid>
                                          <Grid item xs={4} textAlign='right' mb={3}>
                                            <Label14Medium sx={{ color: '#999797' }}>
                                              {details?.product_details_json?.center_diamond_detail?.mm_size
                                                ? details?.product_details_json?.center_diamond_detail?.mm_size
                                                : '-'}
                                            </Label14Medium>
                                          </Grid>

                                          <Grid item xs={8} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>Per Stone Weight</Label14Medium>
                                          </Grid>
                                          <Grid item xs={4} textAlign='right' mb={3}>
                                            <Label14Medium sx={{ color: '#999797' }}>
                                              {Number(
                                                details?.product_details_json?.center_diamond_detail?.carat_size
                                              )?.toFixed(3) || '-'}
                                            </Label14Medium>
                                          </Grid>

                                          <Grid item xs={8} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>Total Weight</Label14Medium>
                                          </Grid>
                                          <Grid item xs={4} textAlign='right' mb={3}>
                                            <Label14Medium sx={{ color: '#999797' }}>
                                              {details?.product_details_json?.center_diamond_detail?.carat_size
                                                ? Number(
                                                  details?.product_details_json?.center_diamond_detail?.carat_size
                                                )?.toFixed(3)
                                                : '-'}
                                            </Label14Medium>
                                          </Grid>

                                          <Grid item xs={8} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>Rate</Label14Medium>
                                          </Grid>
                                          <Grid item xs={4} textAlign='right' mb={3}>
                                            <Label14Medium sx={{ color: '#999797' }}>
                                              {orderData?.currency?.symbol_placement === 'left'
                                                ? `${orderData?.currency?.symbol} ${details?.product_details_json?.center_diamond_detail?.rate ||
                                                details?.product_details_json?.center_diamond_detail?.synthetic_rate
                                                }`
                                                : `${details?.product_details_json?.center_diamond_detail?.rate ||
                                                details?.product_details_json?.center_diamond_detail?.synthetic_rate
                                                } ${orderData?.currency?.symbol}`}
                                            </Label14Medium>
                                          </Grid>
                                          <Grid item xs={12} my={2}>
                                            <Divider />
                                          </Grid>
                                        </Grid>
                                      )}
                                      {details?.product_details_json?.pdo?.map((item: any, index: any) => (
                                        <Box key={index}>
                                          {item?.id !== null && (
                                            <Grid container spacing={1}>
                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>No.</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>{`Stone ${index + 2
                                                  }`}</Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Stone Type</Label14Medium>
                                              </Grid>
                                              {(item?.product_type === 'Side' ||
                                                item?.product_type === 'Head' ||
                                                item?.product_type === 'Shank' ||
                                                item?.product_type === 'Band') && (
                                                  <Grid item xs={4} textAlign='right' mb={3}>
                                                    <Label14Medium sx={{ color: '#999797' }}>Side</Label14Medium>
                                                  </Grid>
                                                )}
                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Count</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {item?.dia_count}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Stone</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>{item?.stone}</Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Shape</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>{item?.shape}</Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Color</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {item?.color ?? '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Clarity</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {item?.clarity ?? '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Cut</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {item?.cuts ? item?.cuts : '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>MM Size</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {item?.mm_size ? item?.mm_size : '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>
                                                  Per Stone Weight
                                                </Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {Number(item?.dia_weight)?.toFixed(3) ?? '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Total Weight</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {Number(item?.dia_weight * item?.dia_count)?.toFixed(3) ?? '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Rate</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {orderData?.currency?.symbol_placement === 'left'
                                                    ? `${orderData?.currency?.symbol} ${item?.rate || item?.synthetic_rate
                                                    }`
                                                    : `${item?.rate || item?.synthetic_rate} ${orderData?.currency?.symbol
                                                    }`}
                                                </Label14Medium>
                                              </Grid>
                                            </Grid>
                                          )}
                                          {index < details?.product_details_json?.pdo?.length - 1 && (
                                            <Divider sx={{ my: 4 }} />
                                          )}
                                        </Box>
                                      ))}
                                    </>
                                  )}

                                  {/* Three Stone Config Product Stone Detail */}
                                  {details?.product_type === All_PRODUCT_TYPE?.Threestone_product && (
                                    <>
                                      {details?.product_details_json?.center_diamond_detail && (
                                        <Box>
                                          <Grid container spacing={1}>
                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>No.</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>{`Stone 1`}</Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Stone Type</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>Center</Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Count</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>1</Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Stone</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {details?.product_details_json?.center_diamond_detail?.stone || '-'}
                                              </Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Shape</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {details?.product_details_json?.center_diamond_detail?.shape || '-'}
                                              </Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Color</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {details?.product_details_json?.center_diamond_detail?.color || '-'}
                                              </Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Clarity</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {details?.product_details_json?.center_diamond_detail?.clarity || '-'}
                                              </Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Cut</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {details?.product_details_json?.center_diamond_detail?.cuts
                                                  ? details?.product_details_json?.center_diamond_detail?.cuts
                                                  : '-'}
                                              </Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>MM Size</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {details?.product_details_json?.center_diamond_detail?.mm_size
                                                  ? details?.product_details_json?.center_diamond_detail?.mm_size
                                                  : '-'}
                                              </Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Per Stone Weight</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {Number(
                                                  details?.product_details_json?.center_diamond_detail?.carat_size
                                                )?.toFixed(3) || '-'}
                                              </Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Total Weight</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {Number(
                                                  details?.product_details_json?.center_diamond_detail?.carat_size
                                                )?.toFixed(3) || '-'}
                                              </Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Rate</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {orderData?.currency?.symbol_placement === 'left'
                                                  ? `${orderData?.currency?.symbol} ${details?.product_details_json?.center_diamond_detail?.rate ||
                                                  details?.product_details_json?.center_diamond_detail
                                                    ?.synthetic_rate
                                                  }`
                                                  : `${details?.product_details_json?.center_diamond_detail?.rate ||
                                                  details?.product_details_json?.center_diamond_detail
                                                    ?.synthetic_rate
                                                  } ${orderData?.currency?.symbol}`}
                                              </Label14Medium>
                                            </Grid>
                                          </Grid>
                                          <Divider sx={{ my: 4 }} />
                                        </Box>
                                      )}
                                      {details?.product_details_json?.pdo?.map((item: any, index: any) => (
                                        // eslint-disable-next-line react/jsx-key
                                        <Box>
                                          {item?.id !== null && (
                                            <Grid container spacing={1}>
                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>No.</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>{`Stone ${index + 2
                                                  }`}</Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Stone Type</Label14Medium>
                                              </Grid>
                                              {(item?.product_type === 'Side' || item?.product_type === 'Shank') && (
                                                <Grid item xs={4} textAlign='right' mb={3}>
                                                  <Label14Medium sx={{ color: '#999797' }}>Side</Label14Medium>
                                                </Grid>
                                              )}
                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Count</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {item?.dia_count}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Stone</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>{item?.stone}</Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Shape</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>{item?.shape}</Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Color</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {item?.color || '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Clarity</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {item?.clarity || '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Cut</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {item?.cuts ? item?.cuts : '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>MM Size</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {item?.mm_size ? item?.mm_size : '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>
                                                  Per Stone Weight
                                                </Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {Number(item?.dia_weight)?.toFixed(3) || '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Total Weight</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {Number(item?.dia_weight) * Number(item?.dia_count)
                                                    ? (Number(item?.dia_weight) * Number(item?.dia_count)).toFixed(3)
                                                    : '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Rate</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {orderData?.currency?.symbol_placement === 'left'
                                                    ? `${orderData?.currency?.symbol} ${item?.rate || item?.synthetic_rate
                                                    }`
                                                    : `${item?.rate || item?.synthetic_rate} ${orderData?.currency?.symbol
                                                    }`}
                                                </Label14Medium>
                                              </Grid>
                                            </Grid>
                                          )}
                                          {index < details?.product_details_json?.pdo?.length - 1 && (
                                            <Divider sx={{ my: 4 }} />
                                          )}
                                        </Box>
                                      ))}
                                    </>
                                  )}

                                  {/* Birthstone Product Stone Detail */}
                                  {details?.product_type === All_PRODUCT_TYPE?.BirthStone_product && (
                                    <>
                                      {details?.product_details_json?.bpdo
                                        ?.filter((item: any) => item?.id_type === 1)
                                        .map((item: any, index: any) => (
                                          // eslint-disable-next-line react/jsx-key
                                          <Box>
                                            <Grid container spacing={1}>
                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Stone Type</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>Fix</Label14Medium>
                                              </Grid>
                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>No.</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>{`Stone ${index + 1
                                                  }`}</Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Count</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>{item?.count}</Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Stone</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {item?.stone ?? '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Shape</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {item?.shape ?? '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Color</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {item?.color ? item?.color : '-'}
                                                </Label14Medium>
                                              </Grid>
                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Clarity</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {item?.clarity ? item?.clarity : '-'}
                                                </Label14Medium>
                                              </Grid>
                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Cut</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {item?.cut ? item?.cut : '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>MM Size</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {item?.mm_size ? item?.mm_size : '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>
                                                  Per Stone Weight
                                                </Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {item?.weight ? Number(item?.weight)?.toFixed(3) : '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Total Weight</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {item?.weight && item?.count
                                                    ? !isNaN(Number(item?.count))
                                                      ? (Number(item?.weight) * Number(item?.count)).toFixed(3)
                                                      : '-'
                                                    : '-'}
                                                </Label14Medium>
                                              </Grid>
                                            </Grid>
                                            <Divider sx={{ my: 2 }} />
                                          </Box>
                                        ))}
                                      {details?.gemstone?.map((item: any, index: any) => (
                                        <Box>
                                          <Grid container spacing={1}>
                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Stone Type</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>Changeable</Label14Medium>
                                            </Grid>
                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>No.</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>{`Stone ${index + 1
                                                }`}</Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Count</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>1</Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Stone</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {item?.stone_value ?? '-'}
                                              </Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Shape</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {item?.shape_value ?? '-'}
                                              </Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Cut</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {item?.cut_value ? item?.cut_value : '-'}
                                              </Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>MM Size</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {item?.mm_size_value ? item?.mm_size_value : '-'}
                                              </Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Per Stone Weight</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {item?.weight ? Number(item?.weight)?.toFixed(3) : '-'}
                                              </Label14Medium>
                                            </Grid>

                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Total Weight</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {item?.weight ? Number(item?.weight)?.toFixed(3) : '-'}
                                              </Label14Medium>
                                            </Grid>
                                          </Grid>
                                          <Divider sx={{ my: 2 }} />
                                        </Box>
                                      ))}
                                    </>
                                  )}

                                  {/* Eternity Band Product Stone Detail */}
                                  {details?.product_type === All_PRODUCT_TYPE?.Eternity_product && (
                                    <>
                                      {details?.product_details_json?.diamond_detail !== null && (
                                        <Grid container spacing={1}>
                                          <Grid item xs={8} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>No.</Label14Medium>
                                          </Grid>
                                          <Grid item xs={4} textAlign='right' mb={3}>
                                            <Label14Medium sx={{ color: '#999797' }}>{`Stone 1`}</Label14Medium>
                                          </Grid>

                                          <Grid item xs={8} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>Count</Label14Medium>
                                          </Grid>
                                          <Grid item xs={4} textAlign='right' mb={3}>
                                            <Label14Medium sx={{ color: '#999797' }}>
                                              {details?.product_details_json?.dia_count}
                                            </Label14Medium>
                                          </Grid>

                                          <Grid item xs={8} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>Stone</Label14Medium>
                                          </Grid>
                                          <Grid item xs={4} textAlign='right' mb={3}>
                                            <Label14Medium sx={{ color: '#999797' }}>
                                              {details?.product_details_json?.diamond_detail?.stone}
                                            </Label14Medium>
                                          </Grid>

                                          <Grid item xs={8} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>Shape</Label14Medium>
                                          </Grid>
                                          <Grid item xs={4} textAlign='right' mb={3}>
                                            <Label14Medium sx={{ color: '#999797' }}>
                                              {details?.product_details_json?.diamond_detail?.shape}
                                            </Label14Medium>
                                          </Grid>

                                          <Grid item xs={8} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>Color</Label14Medium>
                                          </Grid>
                                          <Grid item xs={4} textAlign='right' mb={3}>
                                            <Label14Medium sx={{ color: '#999797' }}>
                                              {details?.product_details_json?.diamond_detail?.color}
                                            </Label14Medium>
                                          </Grid>

                                          <Grid item xs={8} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>Clarity</Label14Medium>
                                          </Grid>
                                          <Grid item xs={4} textAlign='right' mb={3}>
                                            <Label14Medium sx={{ color: '#999797' }}>
                                              {details?.product_details_json?.diamond_detail?.clarity}
                                            </Label14Medium>
                                          </Grid>

                                          <Grid item xs={8} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>Cut</Label14Medium>
                                          </Grid>
                                          <Grid item xs={4} textAlign='right' mb={3}>
                                            <Label14Medium sx={{ color: '#999797' }}>
                                              {details?.product_details_json?.diamond_detail?.cuts
                                                ? details?.product_details_json?.diamond_detail?.cuts
                                                : '-'}
                                            </Label14Medium>
                                          </Grid>

                                          <Grid item xs={8} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>MM Size</Label14Medium>
                                          </Grid>
                                          <Grid item xs={4} textAlign='right' mb={3}>
                                            <Label14Medium sx={{ color: '#999797' }}>
                                              {details?.product_details_json?.diamond_detail?.mm_size
                                                ? details?.product_details_json?.diamond_detail?.mm_size
                                                : '-'}
                                            </Label14Medium>
                                          </Grid>

                                          <Grid item xs={8} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>Per Stone Weight</Label14Medium>
                                          </Grid>
                                          <Grid item xs={4} textAlign='right' mb={3}>
                                            <Label14Medium sx={{ color: '#999797' }}>
                                              {Number(
                                                details?.product_details_json?.diamond_detail?.carat_size
                                              ).toFixed(3)}
                                            </Label14Medium>
                                          </Grid>

                                          <Grid item xs={8} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>Total Weight</Label14Medium>
                                          </Grid>
                                          <Grid item xs={4} textAlign='right' mb={3}>
                                            <Label14Medium sx={{ color: '#999797' }}>
                                              {typeof details?.product_details_json?.dia_count === 'number' &&
                                                typeof details?.product_details_json?.diamond_detail?.carat_size ===
                                                'number'
                                                ? (
                                                  details?.product_details_json?.dia_count *
                                                  details?.product_details_json?.diamond_detail?.carat_size
                                                ).toFixed(3)
                                                : '-'}
                                            </Label14Medium>
                                          </Grid>

                                          <Grid item xs={8} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>Rate</Label14Medium>
                                          </Grid>
                                          <Grid item xs={4} textAlign='right' mb={3}>
                                            <Label14Medium sx={{ color: '#999797' }}>
                                              {orderData?.currency?.symbol_placement === 'left'
                                                ? `${orderData?.currency?.symbol} ${details?.product_details_json?.diamond_detail?.rate ||
                                                details?.product_details_json?.diamond_detail?.synthetic_rate
                                                }`
                                                : `${details?.product_details_json?.diamond_detail?.rate ||
                                                details?.product_details_json?.diamond_detail?.synthetic_rate
                                                } ${orderData?.currency?.symbol}`}
                                            </Label14Medium>
                                          </Grid>
                                        </Grid>
                                      )}

                                      <Grid item xs={12} my={2}>
                                        <Divider />
                                      </Grid>
                                      <Grid container spacing={1}>
                                        <>
                                          {details?.product_details_json?.pdo?.map((item: any, index: any) => (
                                            <>
                                              {item?.stone !== null && (
                                                <>
                                                  <Grid item xs={8} mb={2}>
                                                    <Label14Medium sx={{ color: '#161616' }}>No.</Label14Medium>
                                                  </Grid>
                                                  <Grid item xs={4} textAlign='right' mb={3}>
                                                    <Label14Medium sx={{ color: '#999797' }}>
                                                      {details?.product_details_json?.diamond_detail !== null
                                                        ? `Stone ${index + 1}`
                                                        : `Stone ${index + 2}`}
                                                    </Label14Medium>
                                                  </Grid>

                                                  <Grid item xs={8} mb={2}>
                                                    <Label14Medium sx={{ color: '#161616' }}>Count</Label14Medium>
                                                  </Grid>
                                                  <Grid item xs={4} textAlign='right' mb={3}>
                                                    <Label14Medium sx={{ color: '#999797' }}>
                                                      {item?.dia_count}
                                                    </Label14Medium>
                                                  </Grid>

                                                  <Grid item xs={8} mb={2}>
                                                    <Label14Medium sx={{ color: '#161616' }}>Stone</Label14Medium>
                                                  </Grid>
                                                  <Grid item xs={4} textAlign='right' mb={3}>
                                                    <Label14Medium sx={{ color: '#999797' }}>
                                                      {item?.stone}
                                                    </Label14Medium>
                                                  </Grid>

                                                  <Grid item xs={8} mb={2}>
                                                    <Label14Medium sx={{ color: '#161616' }}>Shape</Label14Medium>
                                                  </Grid>
                                                  <Grid item xs={4} textAlign='right' mb={3}>
                                                    <Label14Medium sx={{ color: '#999797' }}>
                                                      {item?.shape}
                                                    </Label14Medium>
                                                  </Grid>

                                                  <Grid item xs={8} mb={2}>
                                                    <Label14Medium sx={{ color: '#161616' }}>Color</Label14Medium>
                                                  </Grid>
                                                  <Grid item xs={4} textAlign='right' mb={3}>
                                                    <Label14Medium sx={{ color: '#999797' }}>
                                                      {item?.color ? item?.color : '-'}
                                                    </Label14Medium>
                                                  </Grid>

                                                  <Grid item xs={8} mb={2}>
                                                    <Label14Medium sx={{ color: '#161616' }}>Clarity</Label14Medium>
                                                  </Grid>
                                                  <Grid item xs={4} textAlign='right' mb={3}>
                                                    <Label14Medium sx={{ color: '#999797' }}>
                                                      {item?.clarity ? item?.clarity : '-'}
                                                    </Label14Medium>
                                                  </Grid>

                                                  <Grid item xs={8} mb={2}>
                                                    <Label14Medium sx={{ color: '#161616' }}>Cut</Label14Medium>
                                                  </Grid>
                                                  <Grid item xs={4} textAlign='right' mb={3}>
                                                    <Label14Medium sx={{ color: '#999797' }}>
                                                      {item?.cuts ? item?.cuts : '-'}
                                                    </Label14Medium>
                                                  </Grid>

                                                  <Grid item xs={8} mb={2}>
                                                    <Label14Medium sx={{ color: '#161616' }}>MM Size</Label14Medium>
                                                  </Grid>
                                                  <Grid item xs={4} textAlign='right' mb={3}>
                                                    <Label14Medium sx={{ color: '#999797' }}>
                                                      {item?.mm_size ? item?.mm_size : '-'}
                                                    </Label14Medium>
                                                  </Grid>

                                                  <Grid item xs={8} mb={2}>
                                                    <Label14Medium sx={{ color: '#161616' }}>
                                                      Per Stone Weight
                                                    </Label14Medium>
                                                  </Grid>
                                                  <Grid item xs={4} textAlign='right' mb={3}>
                                                    <Label14Medium sx={{ color: '#999797' }}>
                                                      {Number(item?.carat_size)?.toFixed(3)}
                                                    </Label14Medium>
                                                  </Grid>

                                                  <Grid item xs={8} mb={2}>
                                                    <Label14Medium sx={{ color: '#161616' }}>
                                                      Total Weight
                                                    </Label14Medium>
                                                  </Grid>
                                                  <Grid item xs={4} textAlign='right' mb={3}>
                                                    <Label14Medium sx={{ color: '#999797' }}>
                                                      {(Number(item?.carat_size) * Number(item?.dia_count)).toFixed(
                                                        3
                                                      ) || '-'}
                                                    </Label14Medium>
                                                  </Grid>

                                                  <Grid item xs={8} mb={2}>
                                                    <Label14Medium sx={{ color: '#161616' }}>Rate</Label14Medium>
                                                  </Grid>
                                                  <Grid item xs={4} textAlign='right' mb={3}>
                                                    <Label14Medium sx={{ color: '#999797' }}>
                                                      {orderData?.currency?.symbol_placement === 'left'
                                                        ? `${orderData?.currency?.symbol} ${item?.rate || item?.synthetic_rate
                                                        }`
                                                        : `${item?.rate || item?.synthetic_rate} ${orderData?.currency?.symbol
                                                        }`}
                                                    </Label14Medium>
                                                  </Grid>
                                                </>
                                              )}
                                            </>
                                          ))}
                                        </>
                                      </Grid>
                                    </>
                                  )}

                                  {/* Bracelet Config Product Stone Detail */}
                                  {details?.product_type === All_PRODUCT_TYPE?.Bracelet_product && (
                                    <Grid container spacing={1}>
                                      {details?.product_details_json?.pdo?.map((item: any, index: any) => (
                                        <>
                                          {item?.stone !== null && (
                                            <>
                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Count</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {item?.dia_count}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Stone</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>{item?.stone}</Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Shape</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>{item?.shape}</Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Color</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {item?.color ? item?.color : '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Clarity</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {item?.clarity ? item?.clarity : '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Cut</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {item?.cuts ? item?.cuts : '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>MM Size</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {item?.mm_size ? item?.mm_size : '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>
                                                  Per Stone Weight
                                                </Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {Number(item?.dia_weight)?.toFixed(3)}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Total Weight</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {item?.dia_weight && item?.dia_count
                                                    ? (Number(item?.dia_weight) * Number(item?.dia_count)).toFixed(3)
                                                    : '-'}
                                                </Label14Medium>
                                              </Grid>
                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Rate</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Typography
                                                  fontWeight={500}
                                                  sx={{ fontSize: '14px', color: '#999797' }}
                                                >
                                                  {orderData?.currency?.symbol_placement === 'left'
                                                    ? `${orderData?.currency?.symbol} ${item?.rate || item?.synthetic_rate
                                                    }`
                                                    : `${item?.rate || item?.synthetic_rate} ${orderData?.currency?.symbol
                                                    }`}
                                                </Typography>
                                              </Grid>
                                              <Grid item xs={12} my={2}>
                                                <Divider />
                                              </Grid>
                                            </>
                                          )}
                                        </>
                                      ))}
                                    </Grid>
                                  )}

                                  {/* Stud Configurator Product Details and Pendant Configurator Product Details */}

                                  {(details?.product_type === All_PRODUCT_TYPE?.StudConfigurator ||
                                    details?.product_type === All_PRODUCT_TYPE?.PendantConfigurator) && (
                                      <>
                                        {details?.product_details_json && (
                                          <Box>
                                            <Grid container spacing={1}>
                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>No.</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>{`Stone 1`}</Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Stone Type</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>Center</Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Count</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {details?.product_details_json?.center_dia_count || '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Stone</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {details?.order_details_json?.stone_name || '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Shape</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {details?.product_details_json?.center_dia_shape_name || '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Color</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {details?.order_details_json?.color_name || '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Clarity</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {details?.order_details_json?.clarity_name || '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Cut</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {details?.order_details_json?.cut_name || '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>MM Size</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {details?.product_details_json?.mm_size_value
                                                    ? details?.product_details_json?.mm_size_value
                                                    : '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Per Stone Weight</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {Number(details?.product_details_json?.center_dia_wt_value)?.toFixed(3)}
                                                </Label14Medium>
                                              </Grid>

                                              {details?.product_type === All_PRODUCT_TYPE?.PendantConfigurator && (
                                                <>
                                                  <Grid item xs={8} mb={2}>
                                                    <Label14Medium sx={{ color: '#161616' }}>Design Type</Label14Medium>
                                                  </Grid>
                                                  <Grid item xs={4} textAlign='right' mb={3}>
                                                    <Label14Medium sx={{ color: '#999797' }}>
                                                      {details?.product_details_json?.design_type_name
                                                        ? details?.product_details_json?.design_type_name
                                                        : '-'}
                                                    </Label14Medium>
                                                  </Grid>
                                                </>
                                              )}

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Total Weight</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {details?.product_details_json?.center_dia_wt_value &&
                                                    details?.product_details_json?.center_dia_count
                                                    ? (
                                                      Number(details?.product_details_json?.center_dia_wt_value) *
                                                      Number(details?.product_details_json?.center_dia_count)
                                                    ).toFixed(3)
                                                    : '-'}
                                                </Label14Medium>
                                              </Grid>

                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Rate</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {orderData?.currency?.symbol_placement === 'left'
                                                    ? `${orderData?.currency?.symbol} ${Number(details?.product_details_json?.center_dia_price)?.toFixed(
                                                      2
                                                    ) || 0
                                                    }`
                                                    : `${Number(details?.product_details_json?.center_dia_price)?.toFixed(
                                                      2
                                                    ) || 0
                                                    } ${orderData?.currency?.symbol}`}
                                                </Label14Medium>
                                              </Grid>
                                            </Grid>
                                            <Divider sx={{ my: 4 }} />
                                          </Box>
                                        )}
                                        {details?.product_details_json?.all_diamonds?.map((item: any, index: any) => (
                                          // eslint-disable-next-line react/jsx-key
                                          <Box>
                                            {item?.id !== null && (
                                              <Grid container spacing={1}>
                                                <Grid item xs={8} mb={2}>
                                                  <Label14Medium sx={{ color: '#161616' }}>No.</Label14Medium>
                                                </Grid>
                                                <Grid item xs={4} textAlign='right' mb={3}>
                                                  <Label14Medium sx={{ color: '#999797' }}>{`Stone ${index + 2
                                                    }`}</Label14Medium>
                                                </Grid>

                                                <Grid item xs={8} mb={2}>
                                                  <Label14Medium sx={{ color: '#161616' }}>Stone Type</Label14Medium>
                                                </Grid>

                                                <Grid item xs={4} textAlign='right' mb={3}>
                                                  <Label14Medium sx={{ color: '#999797' }}>Side</Label14Medium>
                                                </Grid>
                                                <Grid item xs={8} mb={2}>
                                                  <Label14Medium sx={{ color: '#161616' }}>Count</Label14Medium>
                                                </Grid>
                                                <Grid item xs={4} textAlign='right' mb={3}>
                                                  <Label14Medium sx={{ color: '#999797' }}>
                                                    {item?.count || '-'}
                                                  </Label14Medium>
                                                </Grid>

                                                <Grid item xs={8} mb={2}>
                                                  <Label14Medium sx={{ color: '#161616' }}>Stone</Label14Medium>
                                                </Grid>
                                                <Grid item xs={4} textAlign='right' mb={3}>
                                                  <Label14Medium sx={{ color: '#999797' }}>
                                                    {details?.order_details_json?.stone_name || '-'}
                                                  </Label14Medium>
                                                </Grid>

                                                <Grid item xs={8} mb={2}>
                                                  <Label14Medium sx={{ color: '#161616' }}>Shape</Label14Medium>
                                                </Grid>
                                                <Grid item xs={4} textAlign='right' mb={3}>
                                                  <Label14Medium sx={{ color: '#999797' }}>
                                                    {item?.shape_name || '-'}
                                                  </Label14Medium>
                                                </Grid>

                                                <Grid item xs={8} mb={2}>
                                                  <Label14Medium sx={{ color: '#161616' }}>Color</Label14Medium>
                                                </Grid>
                                                <Grid item xs={4} textAlign='right' mb={3}>
                                                  <Label14Medium sx={{ color: '#999797' }}>
                                                    {details?.order_details_json?.color_name || '-'}
                                                  </Label14Medium>
                                                </Grid>

                                                <Grid item xs={8} mb={2}>
                                                  <Label14Medium sx={{ color: '#161616' }}>Clarity</Label14Medium>
                                                </Grid>
                                                <Grid item xs={4} textAlign='right' mb={3}>
                                                  <Label14Medium sx={{ color: '#999797' }}>
                                                    {details?.order_details_json?.clarity_name || '-'}
                                                  </Label14Medium>
                                                </Grid>

                                                <Grid item xs={8} mb={2}>
                                                  <Label14Medium sx={{ color: '#161616' }}>Cut</Label14Medium>
                                                </Grid>
                                                <Grid item xs={4} textAlign='right' mb={3}>
                                                  <Label14Medium sx={{ color: '#999797' }}>
                                                    {details?.order_details_json?.cut_name || '-'}
                                                  </Label14Medium>
                                                </Grid>

                                                <Grid item xs={8} mb={2}>
                                                  <Label14Medium sx={{ color: '#161616' }}>MM Size</Label14Medium>
                                                </Grid>
                                                <Grid item xs={4} textAlign='right' mb={3}>
                                                  <Label14Medium sx={{ color: '#999797' }}>
                                                    {item?.mm_size_value ? item?.mm_size_value : '-'}
                                                  </Label14Medium>
                                                </Grid>

                                                <Grid item xs={8} mb={2}>
                                                  <Label14Medium sx={{ color: '#161616' }}>
                                                    Per Stone Weight
                                                  </Label14Medium>
                                                </Grid>
                                                <Grid item xs={4} textAlign='right' mb={3}>
                                                  <Label14Medium sx={{ color: '#999797' }}>
                                                    {Number(item?.weight)?.toFixed(3)}
                                                  </Label14Medium>
                                                </Grid>

                                                <Grid item xs={8} mb={2}>
                                                  <Label14Medium sx={{ color: '#161616' }}>Total Weight</Label14Medium>
                                                </Grid>
                                                <Grid item xs={4} textAlign='right' mb={3}>
                                                  <Label14Medium sx={{ color: '#999797' }}>
                                                    {(Number(item?.weight) * Number(item?.count)).toFixed(3)}
                                                  </Label14Medium>
                                                </Grid>

                                                <Grid item xs={8} mb={2}>
                                                  <Label14Medium sx={{ color: '#161616' }}>Rate</Label14Medium>
                                                </Grid>
                                                <Grid item xs={4} textAlign='right' mb={3}>
                                                  <Label14Medium sx={{ color: '#999797' }}>
                                                    {orderData?.currency?.symbol_placement === 'left'
                                                      ? `${orderData?.currency?.symbol} ${Number(item?.price)?.toFixed(
                                                        2
                                                      )}`
                                                      : `${Number(item?.price)?.toFixed(2) || 0} ${orderData?.currency?.symbol
                                                      }`}
                                                  </Label14Medium>
                                                </Grid>
                                              </Grid>
                                            )}
                                            {index < details?.product_details_json?.all_diamonds?.length - 1 && (
                                              <Divider sx={{ my: 4 }} />
                                            )}
                                          </Box>
                                        ))}
                                      </>
                                    )}
                                </Grid>
                              </AccordionDetails>
                            </Accordion>
                          ) : null}

                          {/* Only show Design Specifications for Config Ring, StudConfigurator, and PendantConfigurator */}
                          {(details?.product_type === All_PRODUCT_TYPE?.Config_Ring_product ||
                            details?.product_type === All_PRODUCT_TYPE?.StudConfigurator ||
                            details?.product_type === All_PRODUCT_TYPE?.PendantConfigurator) && (
                              <Accordion
                                sx={{ width: '100%' }}
                                key={getAccordionKey('design-spec', details, index)}
                                id={getAccordionKey('design-spec', details, index)}
                                expanded={designSpecExpanded === getAccordionKey('design-spec', details, index)}
                                onChange={designSpecHandleChange(getAccordionKey('design-spec', details, index))}
                              >
                                <AccordionSummary
                                  id={getAccordionKey('design-spec', details, index)}
                                  aria-controls='panel-content-design-spec'
                                  expandIcon={designSpecExpanded === getAccordionKey('design-spec', details, index) ? '-' : '+'}
                                >
                                  <Label16Medium sx={{ color: '#161616' }}>Design Specifications</Label16Medium>
                                </AccordionSummary>
                                <AccordionDetails>
                                  <Grid container spacing={1}>
                                    {/* Config Ring Product */}
                                    {details?.product_type === All_PRODUCT_TYPE?.Config_Ring_product && (
                                      <>
                                        <Grid item xs={8} mb={2}>
                                          <Label14Medium sx={{ color: '#161616' }}>Head No.</Label14Medium>
                                        </Grid>
                                        <Grid item xs={4} textAlign='right' mb={3}>
                                          <Label14Medium sx={{ color: '#999797' }}>
                                            {details?.product_details_json?.head_no}
                                          </Label14Medium>
                                        </Grid>
                                        <Grid item xs={8} mb={2}>
                                          <Label14Medium sx={{ color: '#161616' }}>Shank No.</Label14Medium>
                                        </Grid>
                                        <Grid item xs={4} textAlign='right' mb={3}>
                                          <Label14Medium sx={{ color: '#999797' }}>
                                            {details?.product_details_json?.shank_no}
                                          </Label14Medium>
                                        </Grid>
                                        {details?.order_details_json?.is_band !== '0' && (
                                          <>
                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Band No.</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {details?.product_details_json?.band_no}
                                              </Label14Medium>
                                            </Grid>
                                          </>
                                        )}
                                      </>
                                    )}
                                    {/* StudConfigurator Product */}
                                    {details?.product_type === All_PRODUCT_TYPE?.StudConfigurator && (
                                      <>
                                        <Grid item xs={8} mb={2}>
                                          <Label14Medium sx={{ color: '#161616' }}>Style No.</Label14Medium>
                                        </Grid>
                                        <Grid item xs={4} textAlign='right' mb={3}>
                                          <Label14Medium sx={{ color: '#999797' }}>
                                            {details?.product_details_json?.style_no || '-'}
                                          </Label14Medium>
                                        </Grid>
                                        {
                                          details?.product_details_json?.drop_no && (
                                            <>
                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Drop No.</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {details?.product_details_json?.drop_no || '-'}
                                                </Label14Medium>
                                              </Grid>
                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Huggies No.</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {details?.product_details_json?.huggies_no || '-'}
                                                </Label14Medium>
                                              </Grid>
                                            </>
                                          )
                                        }
                                        {
                                          details?.product_details_json?.push_style_no && (<>
                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Push Style No.</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {details?.product_details_json?.push_style_no || '-'}
                                              </Label14Medium>
                                            </Grid>
                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Back Style No.</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {details?.product_details_json?.back_style_no || '-'}
                                              </Label14Medium>
                                            </Grid>
                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Push Name.</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {details?.stud_push || '-'}
                                              </Label14Medium>
                                            </Grid>
                                            <Grid item xs={8} mb={2}>
                                              <Label14Medium sx={{ color: '#161616' }}>Back Name.</Label14Medium>
                                            </Grid>
                                            <Grid item xs={4} textAlign='right' mb={3}>
                                              <Label14Medium sx={{ color: '#999797' }}>
                                                {details?.stud_back || '-'}
                                              </Label14Medium>
                                            </Grid>
                                          </>)
                                        }
                                      </>
                                    )}
                                    {/* PendantConfigurator Product */}
                                    {details?.product_type === All_PRODUCT_TYPE?.PendantConfigurator && (
                                      <>
                                        <Grid item xs={8} mb={2}>
                                          <Label14Medium sx={{ color: '#161616' }}>Style No.</Label14Medium>
                                        </Grid>
                                        <Grid item xs={4} textAlign='right' mb={3}>
                                          <Label14Medium sx={{ color: '#999797' }}>
                                            {details?.product_details_json?.style_no || '-'}
                                          </Label14Medium>
                                        </Grid>
                                        <Grid item xs={8} mb={2}>
                                          <Label14Medium sx={{ color: '#161616' }}>Pendant Type.</Label14Medium>
                                        </Grid>
                                        <Grid item xs={4} textAlign='right' mb={3}>
                                          <Label14Medium sx={{ color: '#999797' }}>
                                            {details?.product_details_json?.bale_type || '-'}
                                          </Label14Medium>
                                        </Grid>
                                        {
                                          details?.with_chain === 'true' && (
                                            <>
                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Chain Style No.</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {details?.chain_details?.style_no || '-'}
                                                </Label14Medium>
                                              </Grid>
                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>Chain Type.</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>
                                                  {details?.chain_details?.value || '-'}
                                                </Label14Medium>
                                              </Grid>
                                            </>
                                          )
                                        }
                                      </>
                                    )}
                                  </Grid>
                                </AccordionDetails>
                              </Accordion>
                            )}
                          {/* Engraving Details accordion, individually expandable per product */}

                          {(details?.order_details_json?.engraving ||
                            details?.product_details_json?.engraving_count) && (
                              <Accordion
                                sx={{ width: '100%' }}
                                key={getAccordionKey('engraving', details, index)}
                                id={getAccordionKey('engraving', details, index)}
                                expanded={engravingExpanded === getAccordionKey('engraving', details, index)}
                                onChange={engravingHandleChange(getAccordionKey('engraving', details, index))}
                              >
                                <AccordionSummary
                                  id={getAccordionKey('engraving', details, index)}
                                  aria-controls='panel-content-engraving'
                                  expandIcon={engravingExpanded === getAccordionKey('engraving', details, index) ? '-' : '+'}
                                >
                                  <Label16Medium sx={{ color: '#161616' }}>Engraving Details</Label16Medium>
                                </AccordionSummary>

                                <AccordionDetails>
                                  <Grid container spacing={1}>
                                    {/* ✅ CASE 1: Multiple Engravings if engraving_count exists */}
                                    {details?.product_details_json?.engraving_count &&
                                      Array.isArray(details?.order_details_json?.engraving) &&
                                      details?.order_details_json?.engraving.length > 0 && (
                                        <>
                                          {details?.order_details_json?.engraving.map((item: any, i: number) => (
                                            <React.Fragment key={i}>
                                              <Grid item xs={8} mb={2}>
                                                <Label14Medium sx={{ color: '#161616' }}>{item?.text}</Label14Medium>
                                              </Grid>
                                              <Grid item xs={4} textAlign='right' mb={3}>
                                                <Label14Medium sx={{ color: '#999797' }}>{item?.value}</Label14Medium>
                                              </Grid>
                                            </React.Fragment>
                                          ))}
                                        </>
                                      )}

                                    {/* ✅ CASE 2: Single Engraving if simple string */}
                                    {typeof details?.order_details_json?.engraving === 'string' &&
                                      details?.order_details_json?.engraving.trim() !== '' && (
                                        <>
                                          <Grid item xs={8} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>Engraving Font</Label14Medium>
                                          </Grid>
                                          <Grid item xs={4} textAlign='right' mb={3}>
                                            <Label14Medium sx={{ color: '#999797' }}>
                                              {details?.order_details_json?.engraving}
                                            </Label14Medium>
                                          </Grid>
                                        </>
                                      )}

                                    {/* ✅ CASE 3: Font Style shown always if available */}
                                    {details?.order_details_json?.font_style && (
                                      <>
                                        <Grid item xs={8} mb={2}>
                                          <Label14Medium sx={{ color: '#161616' }}>Font Style</Label14Medium>
                                        </Grid>
                                        <Grid item xs={4} textAlign='right' mb={3}>
                                          <Label14Medium sx={{ color: '#999797' }}>
                                            {details?.order_details_json?.font_style}
                                          </Label14Medium>
                                        </Grid>
                                      </>
                                    )}
                                  </Grid>
                                </AccordionDetails>
                              </Accordion>
                            )}
                        </Grid>
                        <Divider sx={{ my: 4 }} />
                      </>
                    )
                  })}
                </CardContent>
              </Card>

              {/* Order Note */}
              {orderData?.order_note && (
                <Card
                  sx={{
                    mx: 4,
                    mb: 2,
                    border: 1,
                    borderColor: '#EEECEC',
                    borderRadius: '16px',
                    padding: 2,
                    backgroundColor: '#FFFF'
                  }}
                >
                  <CardContent>
                    <Label16SemiBold sx={{ color: '#161616' }}>Remark/Note</Label16SemiBold>
                    <Divider sx={{ my: 1 }} />
                    <Typography sx={{ fontSize: '14px', fontWeight: 400, color: '#64748b', mt: 1 }}>
                      {orderData.order_note}
                    </Typography>
                  </CardContent>
                </Card>
              )}

              {/* Customer Info (Appears Only Once) */}
              <Card
                sx={{
                  margin: 4,
                  border: 1,
                  borderColor: '#EEECEC',
                  borderRadius: '16px',
                  padding: 2,
                  backgroundColor: '#FFFF'
                }}
              >
                <CardContent>
                  <Typography sx={{ fontSize: '16px', fontWeight: '600', mb: 1, color: '#161616' }}>
                    Customer Info
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  <Grid container spacing={3} mt={2}>
                    {/* User Name */}
                    <Grid item xs={12} container alignItems='center' spacing={2}>
                      <Grid item>
                        <UserIcon />
                      </Grid>
                      <Grid item>
                        <Typography
                          sx={{
                            fontSize: '14px',
                            color: '#161616',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            maxWidth: { xs: '150px', sm: '280px', md: '640px' }
                          }}
                        >
                          {orderData?.order_shipping_address?.full_name || orderData?.order_billing_address?.full_name}
                        </Typography>
                      </Grid>
                    </Grid>

                    {/* Email */}
                    <Grid item xs={12} container alignItems='center' spacing={2}>
                      <Grid item>
                        <MailIcon />
                      </Grid>
                      <Grid item>
                        <Typography
                          sx={{
                            fontSize: '14px',
                            color: '#161616',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            maxWidth: { xs: '150px', sm: '280px', md: '640px' }
                          }}
                        >
                          {orderData?.email}
                        </Typography>
                      </Grid>
                    </Grid>

                    {/* Phone Number */}
                    <Grid item xs={12} container alignItems='center' spacing={2}>
                      <Grid item>
                        <CallIcon />
                      </Grid>
                      <Grid item>
                        <Typography sx={{ fontSize: '14px', color: '#161616' }}>
                          {orderData?.user_phone_number
                            ? orderData?.user_phone_number
                            : shippingData.phone_number || billingData?.phone_number}
                        </Typography>
                      </Grid>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Box>
          </Grid>

          {/* Second Box */}
          <Grid item xs={12} sm={12} md={6} lg={6}>
            <Box>
              <Card
                sx={{
                  marginTop: 7,
                  margin: 4,
                  border: 1,
                  borderColor: '#EEECEC',
                  borderRadius: '16px',
                  padding: 2,
                  backgroundColor: '#FFFF'
                }}
              >
                <CardContent>
                  {/* Shipping Info */}
                  <Typography sx={{ fontSize: '16px', fontWeight: '600', mb: 1, color: '#161616' }}>
                    Shipping info
                  </Typography>
                  <Divider sx={{ mb: 2 }} />
                  {/* payment */}
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography sx={{ fontSize: '14px', fontWeight: '500', color: '#161616' }}>
                        Payment Status
                      </Typography>
                    </Grid>
                    <Grid item xs={6} textAlign='right'>
                      <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                        {paymentStatusList[orderData?.payment_status]?.title || 'N/A'}
                      </Typography>
                    </Grid>
                    {/* Shipping Method */}
                    <Grid item xs={6}>
                      <Typography sx={{ fontSize: '14px', fontWeight: '500', color: '#161616' }}>
                        Shipping Method
                      </Typography>
                    </Grid>
                    <Grid item xs={6} textAlign='right'>
                      <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                        {' '}
                        {shippingMethod.find((t: any) => t.id === orderData?.shipping_method)?.title}{' '}
                      </Typography>
                    </Grid>
                    {/* delevery status */}
                    <Grid item xs={6}>
                      <Typography sx={{ fontSize: '14px', fontWeight: '500', color: '#161616' }}>
                        Delevery Status
                      </Typography>
                    </Grid>
                    <Grid item xs={6} textAlign='right'>
                      <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                        {orderStatus[orderData?.order_status]?.title}{' '}
                      </Typography>
                    </Grid>
                    <Typography sx={{ fontSize: '14px', fontWeight: '500', color: '#161616', ml: 2, mt: 1.5, mb: 1 }}>
                      Order Status
                    </Typography>

                    <TccSelect
                      disabled={(orderData?.payment_status === PAYMENT_STATUS.paid || (orderData?.order && orderData?.order.length > 0 && orderData?.order[0]?.order_details_json?.without_payment_order == true)) ? false : true}
                      inputLabel='Order Status'
                      Options={OrderStatus}
                      value={orderStatusUpdate}
                      title='title'
                      fullWidth
                      onChange={handleChangeOrderStatus}
                      sx={{
                        fontSize: '14px',
                        width: '100%',
                        fontFamily: 'inherit',
                        mt: '3px',
                        ml: 2,
                        color: '#161616 !important'
                      }}
                    />
                  </Grid>
                  <Divider sx={{ mb: 2, mt: 4 }} />
                  <Typography sx={{ fontSize: '16px', fontWeight: '600', mb: 1, color: '#161616' }}>
                    {orderData?.store_address ? 'Showroom Address' : 'Shipping Address'}
                  </Typography>
                  {!orderData?.store_address && (
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Typography sx={{ fontSize: '14px', fontWeight: '500', color: '#161616' }}>Name</Typography>
                      </Grid>
                      <Grid item xs={6} textAlign='right'>
                        <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                          {orderData?.order_shipping_address?.full_name}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography sx={{ fontSize: '14px', fontWeight: '500', color: '#161616' }}>Phone</Typography>
                      </Grid>
                      <Grid item xs={6} textAlign='right'>
                        <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                          {shippingData.phone_number}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography sx={{ fontSize: '14px', fontWeight: '500', color: '#161616' }}>Address</Typography>
                      </Grid>
                      <Grid item xs={6} textAlign='right'>
                        <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                          {orderData?.shipping_method === 1
                            ? process.env.NEXT_PUBLIC_ADDRESS
                            : shippingData.house_builing}
                        </Typography>
                      </Grid>
                      {shippingData.area_name && shippingData.area_name !== '' && (
                        <>
                          <Grid item xs={6}>
                            <Typography sx={{ fontSize: '14px', fontWeight: '500', color: '#161616' }}>
                              Area Name
                            </Typography>
                          </Grid>
                          <Grid item xs={6} textAlign='right'>
                            <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                              {shippingData.area_name || '-'}
                            </Typography>
                          </Grid>
                        </>
                      )}

                      <Grid item xs={6}>
                        <Typography sx={{ fontSize: '14px', fontWeight: '500', color: '#161616' }}>City</Typography>
                      </Grid>
                      <Grid item xs={6} textAlign='right'>
                        <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                          {shippingData?.city ?? '-'}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography sx={{ fontSize: '14px', fontWeight: '500', color: '#161616' }}>State</Typography>
                      </Grid>
                      <Grid item xs={6} textAlign='right'>
                        <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                          {shippingData?.state ?? '-'}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography sx={{ fontSize: '14px', fontWeight: '500', color: '#161616' }}>Zip Code</Typography>
                      </Grid>
                      <Grid item xs={6} textAlign='right'>
                        <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                          {shippingData?.pincode ?? '-'}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography sx={{ fontSize: '14px', fontWeight: '500', color: '#161616' }}>Country</Typography>
                      </Grid>
                      <Grid item xs={6} textAlign='right'>
                        <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                          {shippingData?.country ?? '-'}
                        </Typography>
                      </Grid>
                    </Grid>
                  )}

                  {orderData?.store_address && (
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Typography sx={{ fontSize: '14px', fontWeight: '500', color: '#161616' }}>Address</Typography>
                      </Grid>
                      <Grid item xs={6} textAlign='right'>
                        <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                          {orderData?.store_address?.address ?? '-'}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <Typography sx={{ fontSize: '14px', fontWeight: '500', color: '#161616' }}>
                          Branch Name
                        </Typography>
                      </Grid>
                      <Grid item xs={6} textAlign='right'>
                        <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                          {orderData.store_address?.branch_name ?? '-'}
                        </Typography>
                      </Grid>
                      <Grid item xs={6}>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                            orderData.store_address?.address ?? ''
                          )}`}
                          target='_blank'
                          rel='noopener noreferrer'
                          className='text-secondaryColor underline !text-[16px] font-semibold font-secondary focus:outline-none'
                        >
                          View in map
                        </a>
                      </Grid>
                    </Grid>
                  )}

                  <Divider sx={{ mt: 3, mb: 2 }} />

                  <Typography fontWeight={500} sx={{ fontSize: '16px', fontWeight: '600', mb: 1, color: '#161616' }}>
                    Billing Address
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography sx={{ fontSize: '14px', fontWeight: '500', color: '#161616' }}>Name</Typography>
                    </Grid>
                    <Grid item xs={6} textAlign='right'>
                      <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                        {orderData?.order_billing_address?.full_name ?? '-'}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography sx={{ fontSize: '14px', fontWeight: '500', color: '#161616' }}>Phone</Typography>
                    </Grid>
                    <Grid item xs={6} textAlign='right'>
                      <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                        {billingData.phone_number ?? '-'}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography sx={{ fontSize: '14px', fontWeight: '500', color: '#161616' }}>Address</Typography>
                    </Grid>
                    <Grid item xs={6} textAlign='right'>
                      <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                        {orderData?.shipping_method === 1 ? billingData.house_builing : billingData.house_builing}
                      </Typography>
                    </Grid>
                    {billingData.area_name && billingData.area_name !== '' && (
                      <>
                        <Grid item xs={6}>
                          <Typography sx={{ fontSize: '14px', fontWeight: '500', color: '#161616' }}>
                            Area Name
                          </Typography>
                        </Grid>
                        <Grid item xs={6} textAlign='right'>
                          <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                            {billingData.area_name || '-'}
                          </Typography>
                        </Grid>
                      </>
                    )}

                    <Grid item xs={6}>
                      <Typography sx={{ fontSize: '14px', fontWeight: '500', color: '#161616' }}>City</Typography>
                    </Grid>
                    <Grid item xs={6} textAlign='right'>
                      <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                        {billingData?.city ?? '-'}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography sx={{ fontSize: '14px', fontWeight: '500', color: '#161616' }}>State</Typography>
                    </Grid>
                    <Grid item xs={6} textAlign='right'>
                      <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                        {billingData?.state ?? '-'}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography sx={{ fontSize: '14px', fontWeight: '500', color: '#161616' }}>Zip Code</Typography>
                    </Grid>
                    <Grid item xs={6} textAlign='right'>
                      <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                        {billingData?.pincode ?? '-'}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography sx={{ fontSize: '14px', fontWeight: '500', color: '#161616' }}>Country</Typography>
                    </Grid>
                    <Grid item xs={6} textAlign='right'>
                      <Typography fontWeight={500} sx={{ fontSize: '14px', color: '#999797' }}>
                        {billingData?.country ?? '-'}
                      </Typography>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Box>
          </Grid>
        </Grid>
      </Card>

      {/* Sync Product Modal */}
      <Dialog
        open={syncProductModalOpen}
        onClose={() => {
          setSyncProductModalOpen(false)
          setSyncProductForm({})
        }}
        maxWidth='sm'
        fullWidth
      >
        <DialogTitle
          sx={{
            borderBottom: '1px solid #e0e0e0',
            pb: 2,
            fontWeight: 600,
            fontSize: '18px',
            color: '#161616'
          }}
        >
          Sync Product Configuration
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <TccInput
                fullWidth
                label='Company Key'
                value={syncProductForm.company_key}
                onChange={(e: any) => handleInputChange('company_key', e.target.value)}
                error={!syncProductForm.company_key}
                helperText={!syncProductForm.company_key ? 'Company Key is required' : ''}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TccInput
                fullWidth
                label='Diamond Color'
                value={syncProductForm.diamond_color}
                onChange={(e: any) => handleInputChange('diamond_color', e.target.value)}
                error={!syncProductForm.diamond_color}
                helperText={!syncProductForm.diamond_color ? 'Diamond Color is required' : ''}
                required
              />
            </Grid>
            <Grid item xs={12}>
              <TccInput
                fullWidth
                label='Diamond Clarity'
                value={syncProductForm.diamond_clarity}
                onChange={(e: any) => handleInputChange('diamond_clarity', e.target.value)}
                error={!syncProductForm.diamond_clarity}
                helperText={!syncProductForm.diamond_clarity ? 'Diamond Clarity is required' : ''}
                required
              />
            </Grid>
            <Grid item xs={12}>
              {(!syncProductForm.company_key || !syncProductForm.diamond_color || !syncProductForm.diamond_clarity) && (
                <Typography color='error' sx={{ mt: 1, fontSize: 13 }}>
                  Please fill all required fields to sync products.
                </Typography>
              )}
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions
          sx={{
            borderTop: '1px solid #e0e0e0',
            pt: 2,
            px: 3,
            pb: 3
          }}
        >
          <Button
            onClick={() => {
              setSyncProductForm({})
              setSyncProductModalOpen(false)
            }}
            variant='outlined'
            color='primary'
            sx={{
              borderColor: 'primary.main',
              color: 'primary.main',
              fontWeight: 600,
              borderRadius: 2,
              px: 3,
              py: 1,
              letterSpacing: 1,
              boxShadow: '0 2px 8px 0 rgba(25, 118, 210, 0.08)',
              transition: 'all 0.2s',
              '&:hover': {
                borderColor: 'primary.dark',
                color: 'primary.dark'
              }
            }}
            startIcon={<Icon icon='mdi:close' style={{ fontSize: 20 }} />}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSyncProductSubmit}
            variant='contained'
            color='primary'
            disabled={
              syncProductLoading ||
              !syncProductForm.company_key ||
              !syncProductForm.diamond_color ||
              !syncProductForm.diamond_clarity
            }
            sx={{
              fontWeight: 600,
              borderRadius: 2,
              px: 3,
              py: 1,
              letterSpacing: 1,
              boxShadow: '0 2px 8px 0 rgba(25, 118, 210, 0.12)',
              transition: 'all 0.2s',
              background: 'linear-gradient(90deg, #1976d2 0%, #42a5f5 100%)',
              color: '#fff',
              '&:hover': {
                background: 'linear-gradient(90deg, #1565c0 0%, #1976d2 100%)',
                color: '#fff'
              },
              '&:disabled': {
                background: '#e0e0e0',
                color: '#999'
              }
            }}
            startIcon={
              syncProductLoading ? (
                <Icon icon='eos-icons:loading' style={{ fontSize: 20 }} />
              ) : (
                <Icon icon='mdi:sync' style={{ fontSize: 20 }} />
              )
            }
          >
            {syncProductLoading ? 'Syncing...' : 'Sync Products'}
          </Button>
        </DialogActions>
      </Dialog>
      {productPopupOpen && (
        <TablePopupDialog
          open={productPopupOpen}
          page="order-details"
          onClose={() => setProductPopupOpen(false)}
          selectedRowData={productPopupData}
          modelType='product-popup'
          selctedMetal={currentProduct?.Karat ? currentProduct?.Karat : currentProduct?.metal}
          selctedImage={currentProduct?.product_image}
        />
      )}

    </>
  )
}
export default OrderDetails

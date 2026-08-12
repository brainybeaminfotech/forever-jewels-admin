import { Icon } from '@iconify/react'
import { Box, BoxProps, Button, Grid, Typography } from '@mui/material'
import { styled, useTheme } from '@mui/material/styles'
import TableCell, { TableCellBaseProps } from '@mui/material/TableCell'
import Cookies from 'js-cookie'
import moment from 'moment'
import Link from 'next/link'
import Router, { useRouter } from 'next/router'
import React, { useContext, useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'
import BackButton from 'src/@core/components/backButton'
import { CURRENCY_VALUE, DATEPICKER_DATE_FORMAT } from 'src/AppConfig'
import { All_PRODUCT_TYPE, appErrors } from 'src/AppConstants'
import WebButton from 'src/componets/Button'
import { formatCurrencyAmount, isNotNilOrBlank } from 'src/componets/consts'

// ** Configs
import { CompanyInfoContext } from 'src/context/company_info'
import InvoiceTableRow from 'src/customComponents/tableRowRender'
import { INVOICE_DETAIL } from 'src/services/AdminServices'
import { decodeData, getWebSetting } from 'src/utils/helper'
import { firstLetterUpperCaseText } from 'src/utils/sharedFunction'

const MUITableCell = styled(TableCell)<TableCellBaseProps>(({ theme }) => ({
  borderBottom: 0,
  paddingLeft: '0 !important',
  paddingRight: '0 !important',
  '&:not(:last-child)': {
    paddingRight: `${theme.spacing(2)} !important`
  }
}))

type InvoiceData = {
  invoice_number: any
  invoice_date: any
  invoice_amount: number
  order_id: any
  shipping_country: string
  shipping_state: string
  shipping_city: string
  billing_country: string
  billing_state: string
  billing_city: string
  transactions_id: string
}

type InvoicePrice = {
  order_total: any
  sub_total: any
  total_tax: any
  discount: any
  order_number: any
  order_date: string
  payment_method: string
  currency: any
  shipping_cost: any
}

type ShippingAdressData = {
  full_name: string
  house_builing: string
  area_name: string
  pincode: number
  phone_number: number
  city_id: number | null
}
type StoreAddressData = {
  address: string
  branch_name: string
}

type BillingAdressData = {
  house_builing: string
  area_name: string
  pincode: number
  phone_number: number
}
const paymentMethod = [
  { title: 'CashOnDelivery', id: 1 },
  { title: 'Paypal', id: 2 },
  { title: 'Affirm', id: 3 },
  { title: 'YOCO', id: 4 },
  { title: 'Card', id: 5 },
  { title: 'Razorpay', id: 6 }
]
const InvoiceDetails = () => {
  // ---- Constants ----
  const webSetting = getWebSetting()

  const [invoiceData, setInvoiceData] = useState<Partial<InvoiceData>>({})
  const [shippingAdressData, setShippingAdressData] = useState<Partial<ShippingAdressData>>({})
  const [storeAddressData, setStoreAddressData] = useState<Partial<StoreAddressData>>({})
  const [billingAdressData, setBillingAdressData] = useState<Partial<BillingAdressData>>({})
  const [orderInvoiceData, setOrderInvoiceData] = useState<
    {
      id: number
      product_name: string
      product_price: number
      quantity: number
      product_tax: any
      sub_total: any
      product_image: any
      discount: any
    }[]
  >([])
  const [orderDetailId, setOrderDetailId] = useState(0)
  const [orederTaxData, setOrderTaxData] = useState([])
  const [orderTotalPrice, setOrderTotalPrice] = useState<Partial<InvoicePrice>>({})
  const karatData = webSetting?.metal_karat_value
  const companyInfoData = decodeData(Cookies.get('Comapany_info')!)
  const finalKeyData = companyInfoData
  const { companyInfo }: any = useContext(CompanyInfoContext)

  const orderID = invoiceData.order_id

  const router = useRouter()
  const { id } = router.query

  /////////////////////// INVOICE-DETAILS //////////////////////////

  const invoiceDetailsData = async (id: number) => {
    const payload = {
      order_id: id
    }
    try {
      const data = await INVOICE_DETAIL(payload)
      if (data.code === 200 || data.code === '200') {
        setInvoiceData(data.data)
        setOrderTotalPrice(data.data.order_invoice)
        setShippingAdressData(data.data.shipping_address)
        setStoreAddressData(data.data.order_invoice.store_address)
        setBillingAdressData(data.data.billing_address)
        setOrderTaxData(JSON.parse(data.data.order_invoice.order_taxs))
        const invoiceOrderProductList: any = []
        for (const orderProduct of data.data.order_invoice.order) {
          let metal_weight = 0
          let rate = 0
          let amount = 0
          let laboreCharge = 0
          let otherCharge = 0

          if (orderProduct?.order_details_json?.product_type === All_PRODUCT_TYPE?.Product) {
            metal_weight =
              orderProduct?.karat != null
                ? orderProduct?.product_details_json?.PMO[0]?.metal_wt &&
                  `${orderProduct?.product_details_json?.PMO[0]?.metal_wt}  `
                : orderProduct?.product_details_json?.PMO[0]?.metal_weight &&
                  `${orderProduct?.product_details_json?.PMO[0]?.metal_weight} `
            rate =
              orderProduct?.Karat != null
                ? Number(orderProduct?.product_details_json?.PMO[0]?.metal_karat?.calculate_rate) *
                  Number(orderProduct?.product_details_json?.PMO[0]?.metal_master?.metal_rate)
                : orderProduct?.product_details_json?.PMO[0]?.metal_master?.metal_rate
            amount = orderProduct?.Karat
              ? Number(orderProduct?.product_details_json?.PMO[0]?.metal_karat?.calculate_rate) *
                Number(orderProduct?.product_details_json?.PMO[0]?.metal_master?.metal_rate) *
                Number(orderProduct?.product_details_json?.PMO[0]?.metal_weight)
              : Number(orderProduct?.product_details_json?.PMO[0]?.metal_weight) *
                Number(orderProduct?.product_details_json?.PMO[0]?.metal_master?.metal_rate)
            laboreCharge = orderProduct?.makring_charge
            otherCharge = orderProduct?.finding_charge + orderProduct?.other_charge
          } else if (orderProduct?.order_details_json?.product_type === All_PRODUCT_TYPE?.Config_Ring_product) {
            const pmoList =
              orderProduct?.order_details_json?.is_band == '0'
                ? orderProduct?.product_details_json?.pmo?.filter(
                    (t: any) => t?.head_shank_band?.toLowerCase() != 'band'
                  )
                : orderProduct?.product_details_json?.pmo

            pmoList?.reduce((a: number, b: any) => {
              return a + (b?.metal_wt ?? 0)
            }, 0)
            const totalMetalWeight = pmoList?.reduce((acc: any, item: any) => acc + item.metal_wt, 0)
            rate =
              orderProduct?.product_details_json?.pmo[0]?.metal_rate *
              orderProduct?.product_details_json?.pmo[0]?.karat_calculate

            amount = pmoList?.reduce((a: any, b: any) => {
              return a + b?.metal_rate * b?.karat_calculate * b?.metal_wt
            }, 0)

            laboreCharge = pmoList?.reduce((a: any, b: any) => {
              return a?.labor_charge + b?.labor_charge
            })
            otherCharge = orderProduct?.finding_charge + orderProduct?.other_charge
            metal_weight = totalMetalWeight.toFixed(2)
          } else if (orderProduct?.order_details_json?.product_type === All_PRODUCT_TYPE?.Threestone_product) {
            const totalMetalWeight = orderProduct?.product_details_json?.pmo[0]?.metal_wt
            rate =
              orderProduct?.product_details_json?.pmo[0]?.metal_rate *
              orderProduct?.product_details_json?.pmo[0]?.karat_calculate
            amount =
              orderProduct?.product_details_json?.pmo[0]?.metal_rate *
              orderProduct?.product_details_json?.pmo[0]?.karat_calculate *
              orderProduct?.product_details_json?.pmo[0]?.metal_wt
            laboreCharge = orderProduct?.product_details_json?.pmo[0]?.labor_charge
            otherCharge = orderProduct?.finding_charge + orderProduct?.other_charge
            metal_weight = totalMetalWeight
          } else if (orderProduct?.order_details_json?.product_type === All_PRODUCT_TYPE?.Eternity_product) {
            metal_weight =
              orderProduct?.karat !== null
                ? orderProduct?.product_details_json?.pmo[0]?.metal_wt &&
                  `${orderProduct?.product_details_json?.pmo[0]?.metal_wt}  `
                : orderProduct?.product_details_json?.pmo[0]?.metal_wt &&
                  `${orderProduct?.product_details_json?.pmo[0]?.metal_wt} `
            rate =
              orderProduct?.karat !== null
                ? orderProduct?.product_details_json?.pmo[0]?.karat_calculate *
                  orderProduct?.product_details_json?.pmo[0]?.metal_rate
                : orderProduct?.product_details_json?.pmo[0]?.metal_master?.metal_rate
            amount =
              orderProduct?.karat !== null
                ? orderProduct?.product_details_json?.pmo[0]?.karat_calculate *
                  orderProduct?.product_details_json?.pmo[0]?.metal_rate *
                  orderProduct?.product_details_json?.pmo[0]?.metal_wt
                : Number(orderProduct?.product_details_json?.pmo[0]?.metal_weight) *
                  Number(orderProduct?.product_details_json?.pmo[0]?.metal_master?.metal_rate)
            laboreCharge = orderProduct?.product_details_json?.pmo[0]?.labor_charge
            otherCharge = orderProduct?.finding_charge + orderProduct?.other_charge
          } else if (orderProduct?.order_details_json?.product_type === All_PRODUCT_TYPE?.Threestone_product) {
            const totalMetalWeight = orderProduct?.product_details_json?.pmo[0]?.metal_wt
            rate =
              orderProduct?.product_details_json?.pmo[0]?.metal_rate *
              orderProduct?.product_details_json?.pmo[0]?.karat_calculate
            amount =
              orderProduct?.product_details_json?.pmo[0]?.metal_rate *
              orderProduct?.product_details_json?.pmo[0]?.karat_calculate *
              orderProduct?.product_details_json?.pmo[0]?.metal_wt
            laboreCharge = orderProduct?.product_details_json?.pmo[0]?.labor_charge
            otherCharge = orderProduct?.finding_charge + orderProduct?.other_charge
            metal_weight = totalMetalWeight
          } else if (orderProduct?.order_details_json?.product_type === All_PRODUCT_TYPE?.Bracelet_product) {
            const totalMetalWeight = orderProduct?.product_details_json?.pmo[0]?.metal_wt
            rate =
              orderProduct?.product_details_json?.pmo[0]?.metal_rate *
              orderProduct?.product_details_json?.pmo[0]?.karat_calculate
            amount =
              orderProduct?.product_details_json?.pmo[0]?.metal_rate *
              orderProduct?.product_details_json?.pmo[0]?.karat_calculate *
              orderProduct?.product_details_json?.pmo[0]?.metal_wt
            laboreCharge = orderProduct?.product_details_json?.pmo[0]?.labor_charge
            otherCharge = orderProduct?.finding_charge + orderProduct?.other_charge
            metal_weight = totalMetalWeight
          } else if (orderProduct?.order_details_json?.product_type === All_PRODUCT_TYPE?.BirthStone_product) {
            laboreCharge = orderProduct?.makring_charge
            otherCharge = orderProduct?.finding_charge + orderProduct?.other_charge
          } else if (
            orderProduct?.order_details_json?.product_type === All_PRODUCT_TYPE?.ChooseDiamondChooseSettingConfig
          ) {
            const pmoList =
              orderProduct?.order_details_json?.is_band == '0'
                ? orderProduct?.product_details_json?.pmo?.filter(
                  (t: any) => t?.head_shank_band?.toLowerCase() != 'band'
                )
                : orderProduct?.product_details_json?.pmo

            pmoList?.reduce((a: number, b: any) => {
              return a + (b?.metal_wt ?? 0)
            }, 0)
            const totalMetalWeight = pmoList.reduce((acc: any, item: any) => acc + item.metal_wt, 0)
            rate =
              orderProduct?.product_details_json?.pmo[0]?.metal_rate *
              orderProduct?.product_details_json?.pmo[0]?.karat_calculate

            amount = pmoList?.reduce((a: any, b: any) => {
              return a + b?.metal_rate * b?.karat_calculate * b?.metal_wt
            }, 0)

            laboreCharge = pmoList?.reduce((a: any, b: any) => {
              return a?.labor_charge + b?.labor_charge
            })
            otherCharge = orderProduct?.finding_charge + orderProduct?.other_charge
            metal_weight = totalMetalWeight.toFixed(2)
          } else if (orderProduct?.order_details_json?.product_type === All_PRODUCT_TYPE?.SingleTreasure) {
            const pmoList =
              orderProduct?.order_details_json?.is_band == '0'
                ? orderProduct?.product_details_json?.pmo?.filter(
                  (t: any) => t?.head_shank_band?.toLowerCase() != 'band'
                )
                : orderProduct?.product_details_json?.pmo

            pmoList?.reduce((a: number, b: any) => {
              return a + (b?.metal_wt ?? 0)
            }, 0)
            const totalMetalWeight = pmoList?.reduce((acc: any, item: any) => acc + item.metal_wt, 0)
            rate =
              orderProduct?.product_details_json?.pmo?.[0]?.metal_rate *
              orderProduct?.product_details_json?.pmo?.[0]?.karat_calculate

            amount = pmoList?.reduce((a: any, b: any) => {
              return a + b?.metal_rate * b?.karat_calculate * b?.metal_wt
            }, 0)

            laboreCharge = pmoList?.reduce((a: any, b: any) => {
              return a?.labor_charge + b?.labor_charge
            })
            otherCharge = orderProduct?.finding_charge + orderProduct?.other_charge
            metal_weight = totalMetalWeight?.toFixed(2)
          } else if (orderProduct?.order_details_json?.product_type === All_PRODUCT_TYPE?.StudConfigurator) {
            const totalMetalWeight = orderProduct?.product_details_json?.metal_wt
            rate =
              orderProduct?.product_details_json?.metal_rate *
              orderProduct?.product_details_json?.karat_calculate_rate
            amount =
              orderProduct?.product_details_json?.metal_rate *
              orderProduct?.product_details_json?.karat_calculate_rate *
              orderProduct?.product_details_json?.metal_wt
            laboreCharge = orderProduct?.product_details_json?.labor_charge
            otherCharge = orderProduct?.finding_charge + orderProduct?.other_charge
            metal_weight = totalMetalWeight
          } else if (orderProduct?.order_details_json?.product_type === All_PRODUCT_TYPE?.PendantConfigurator) {
            const totalMetalWeight = orderProduct?.product_details_json?.metal_wt
            rate =
              orderProduct?.product_details_json?.metal_rate *
              orderProduct?.product_details_json?.karat_calculate_rate
            amount =
              orderProduct?.product_details_json?.metal_rate *
              orderProduct?.product_details_json?.karat_calculate_rate *
              orderProduct?.product_details_json?.metal_wt
            laboreCharge = orderProduct?.product_details_json?.labor_charge
            otherCharge = orderProduct?.finding_charge + orderProduct?.other_charge
            metal_weight = totalMetalWeight
          }
          invoiceOrderProductList.push({
            id: orderProduct?.product_id,
            product_name: orderProduct?.product_name?.replace('ct', `${karatData}`),
            product_sku:  orderProduct?.order_details_json?.product_details_data?.SKU ?? orderProduct?.product_sku,
            product_price: orderProduct?.product_price?.toFixed(2),
            quantity: orderProduct?.quantity ? orderProduct?.quantity : '0',
            product_tax:
              orderProduct?.product_tax == null ? (
                <Typography>0</Typography>
              ) : (
                <Typography>{orderProduct?.product_tax}</Typography>
              ),
            sub_total: orderProduct?.sub_total?.toFixed(2),
            product_image: orderProduct?.product_image,
            discount:
              orderProduct.discount == null ? (
                <Typography>00.00</Typography>
              ) : (
                <Typography>{orderProduct?.discount}</Typography>
              ),
            karat: orderProduct?.Karat,
            metal: orderProduct?.metal,
            metal_tone: orderProduct?.Metal_tone,
            metal_weight: isNotNilOrBlank(metal_weight) ? Number(metal_weight).toFixed(2) : '-',
            rate: rate,
            amount: amount,
            otherCharge: otherCharge,
            laboreCharge: laboreCharge,
            band_metal_tone: orderProduct?.band_metal_tone,
            head_metal_tone: orderProduct?.head_metal_tone,
            shank_metal_tone: orderProduct?.shank_metal_tone,
            product_details_json: orderProduct?.product_details_json,
            order_details_json: orderProduct?.order_details_json,
            diamond_rate: orderProduct?.diamond_rate,
            makingCharge: '',
            product_type: orderProduct?.order_details_json?.product_type
          })
        }
        setOrderInvoiceData(invoiceOrderProductList)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }
  useEffect(() => {
    const orderId: string = id as string
    if (orderId != undefined) {
      setOrderDetailId(parseInt(orderId))
      invoiceDetailsData(parseInt(orderId))
    }
  }, [router.isReady])

  return (
    <>
      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
        <WebButton
          startIcon={<Icon icon='material-symbols:arrow-back-rounded' />}
          variant='contained'
          sx={{ mr: 3, mb: 4, '& svg': { mr: 2 } }}
          onClick={() => Router.back()}
        >
          Back
        </WebButton>
        <WebButton
          sx={{ mb: 2, height: '10%', width: '8%' }}
          target='_blank'
          component={Link}
          variant='outlined'
          fontColor='black'
          href={`/orders/invoice/invoice-layout/?id=${orderID}`}
        >
          Print
        </WebButton>
      </Box>

      <Grid>
        <div id='print-content'>
          <div style={{ border: '1px solid black', margin: '20px' }}>
            <div style={{ borderBottom: '1px solid black', padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <div style={{ flex: '0 0 16.66%' }}>
                  <img
                    src={`${webSetting?.image_base_url}${finalKeyData?.dark_image_path}`}
                    alt='Logo'
                    height={90}
                    width={200}
                  />
                </div>
                <div style={{ flex: '1', textAlign: 'center' }}>
                  <h6
                    className='invoice-title'
                    style={{
                      fontWeight: 'bold',
                      color: 'blue',
                      margin: '0',
                      fontSize: '20px !important',
                      marginBottom: '5px'
                    }}
                  >
                    Order Confirmation
                  </h6>
                  <p style={{ margin: '0', fontSize: '12px' }}>{companyInfo?.company_address}</p>
                  <p style={{ margin: '0', fontSize: '12px' }}>
                    <strong style={{ marginRight: '2px' }}>MOB: </strong> {companyInfo?.company_phone}{' '}
                    <strong style={{ marginRight: '2px' }}> GSTIN NO: </strong>
                    {companyInfo?.gst_number !== 'null' ? companyInfo?.gst_number : '-'}
                  </p>
                </div>
              </div>
            </div>
            <div
              style={{ display: 'flex', justifyContent: 'space-around', borderBottom: '1px solid', padding: '0 4px' }}
            >
              <strong style={{ fontSize: '15px' }}>Order Confirmation</strong>
              <strong style={{ fontSize: '15px' }}>
                {shippingAdressData?.city_id !== null ? 'Shipping Address' : 'Store Address'}
              </strong>
              <strong style={{ fontSize: '15px' }}>Billing Address</strong>
            </div>
            <div style={{ padding: '0 2px' }}>
              <div style={{ display: 'flex' }}>
                <div style={{ flex: '1', borderRight: '1px solid', padding: '4px' }}>
                  <p style={{ fontSize: '13px', margin: '0' }}>
                    <strong>Order Number:</strong> {orderTotalPrice.order_number}
                  </p>
                  <p style={{ fontSize: '13px', margin: '0' }}>
                    <strong>Invoice Number:</strong> {invoiceData?.invoice_number}
                  </p>
                  <p style={{ fontSize: '13px', margin: '0' }}>
                    <strong>Order Date:</strong> {moment(orderTotalPrice.order_date).format(DATEPICKER_DATE_FORMAT)}
                  </p>
                  <p style={{ fontSize: '13px', margin: '0' }}>
                    <strong>Created:</strong> {moment(invoiceData.invoice_date).format(DATEPICKER_DATE_FORMAT)}
                  </p>
                  <p style={{ fontSize: '13px', margin: '0' }}>
                    <strong>Payment Method:</strong>{' '}
                    {paymentMethod.find((t: any) => t.id === orderTotalPrice?.payment_method)?.title}
                  </p>
                  <p style={{ fontSize: '13px', margin: '0' }}>
                    <strong>Transaction ID:</strong> {invoiceData.transactions_id}
                  </p>
                  <p style={{ fontSize: '13px', margin: '0' }}>
                    <strong>HSN Code:</strong> 711319
                  </p>
                </div>
                <div style={{ flex: '1', borderRight: '1px solid', padding: '4px' }}>
                  {shippingAdressData?.city_id !== null ? (
                    <>
                      <p style={{ fontSize: '13px', margin: '0' }}>{shippingAdressData.house_builing}</p>
                      <p style={{ fontSize: '13px', margin: '0' }}>
                        {shippingAdressData.area_name} {invoiceData.shipping_city}, {invoiceData.shipping_state}
                      </p>
                      <p style={{ fontSize: '13px', margin: '0' }}>
                        <p style={{ fontSize: '13px', margin: '0' }}>
                          {shippingAdressData.pincode}, {invoiceData.shipping_country}
                        </p>
                      </p>
                      <p style={{ fontSize: '13px', margin: '0' }}>
                        <p style={{ fontSize: '13px', margin: '0' }}>{shippingAdressData.phone_number}</p>
                      </p>
                    </>
                  ) : (
                    <>
                      <p style={{ fontSize: '13px', margin: '0' }}>{storeAddressData?.address}</p>
                      <p style={{ fontSize: '13px', margin: '0' }}>{storeAddressData?.branch_name}</p>
                    </>
                  )}
                </div>
                <div style={{ flex: '1', padding: '4px' }}>
                  <p style={{ fontSize: '13px', margin: '0' }}>{billingAdressData.house_builing}</p>
                  <p style={{ fontSize: '13px', margin: '0' }}>
                    {billingAdressData.area_name} {invoiceData.billing_city}, {invoiceData.billing_state}
                  </p>
                  <p style={{ fontSize: '13px', margin: '0' }}>
                    {billingAdressData.pincode}, {invoiceData.billing_country}
                  </p>
                  <p style={{ fontSize: '13px', margin: '0' }}>{billingAdressData.phone_number}</p>
                </div>
              </div>
            </div>
            <div style={{ overflowX: 'auto', padding: '0 4px' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead style={{ backgroundColor: '#f5f5f5' }}>
                  <tr>
                    <th style={{ border: '1px solid black', fontWeight: 'bold', fontSize: '13px' }}>Sr No</th>
                    <th style={{ border: '1px solid black', fontWeight: 'bold', fontSize: '13px' }}>Product Name</th>
                    <th style={{ border: '1px solid black', fontWeight: 'bold', fontSize: '13px' }}>Qty</th>
                    <th style={{ border: '1px solid black', fontWeight: 'bold', fontSize: '13px' }}>Purity</th>
                    <th style={{ border: '1px solid black', fontWeight: 'bold', fontSize: '13px' }}>Metal wt.</th>
                    <th style={{ border: '1px solid black', fontWeight: 'bold', fontSize: '13px' }}>
                      Rate {orderTotalPrice?.currency?.symbol}
                    </th>
                    <th style={{ border: '1px solid black', fontWeight: 'bold', fontSize: '13px' }}>
                      Amount {orderTotalPrice?.currency?.symbol}
                    </th>
                    <th style={{ border: '1px solid black', fontWeight: 'bold', fontSize: '13px' }}>
                      Dia Amount {orderTotalPrice?.currency?.symbol}
                    </th>
                    <th style={{ border: '1px solid black', fontWeight: 'bold', fontSize: '13px' }}>
                      Making Charges {orderTotalPrice?.currency?.symbol}
                    </th>
                    <th style={{ border: '1px solid black', fontWeight: 'bold', fontSize: '13px' }}>
                      Other Charges {orderTotalPrice?.currency?.symbol}
                    </th>
                    <th style={{ border: '1px solid black', fontWeight: 'bold', fontSize: '13px' }}>
                      Total Amount {orderTotalPrice?.currency?.symbol}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {orderInvoiceData?.map((t: any, index: any) => {
                    const commonProps = {
                      item: t,
                      index,
                      orderTotalPrice,
                      webSetting,
                      firstLetterUpperCaseText
                    }

                    const renderRow = () => {
                      switch (t?.product_type) {
                        case All_PRODUCT_TYPE?.ChooseDiamondChooseSettingConfig:
                          return InvoiceTableRow.ChooseDiamondChooseSetting(commonProps)

                        case All_PRODUCT_TYPE?.SingleTreasure:
                          return InvoiceTableRow.SingleTreasure(commonProps)

                        case All_PRODUCT_TYPE?.BirthStone_product:
                          return InvoiceTableRow.BirthStone(commonProps)
                        case All_PRODUCT_TYPE?.LooseDiamond:
                          return InvoiceTableRow.LooseDiamond(commonProps)

                        case All_PRODUCT_TYPE?.Product:
                        case All_PRODUCT_TYPE?.Config_Ring_product:
                        case All_PRODUCT_TYPE?.Threestone_product:
                        case All_PRODUCT_TYPE?.Eternity_product:
                        case All_PRODUCT_TYPE?.Bracelet_product:
                        case All_PRODUCT_TYPE?.StudConfigurator:
                        case All_PRODUCT_TYPE?.PendantConfigurator:
                        case All_PRODUCT_TYPE?.SingleTreasureCollectionCart:
                          return InvoiceTableRow.Standard(commonProps)

                        default:
                          return null
                      }
                    }

                    return <React.Fragment key={t?.id}>{renderRow()}</React.Fragment>
                  })}
                  {[...Array(4)].map((_, index) => (
                    <tr key={index}>
                      <td style={{ border: '1px solid black', fontSize: '13px' }}>&nbsp;</td>
                      <td style={{ border: '1px solid black', fontSize: '13px' }}>&nbsp;</td>
                      <td style={{ border: '1px solid black', fontSize: '13px' }}>&nbsp;</td>
                      <td style={{ border: '1px solid black', fontSize: '13px' }}>&nbsp;</td>
                      <td style={{ border: '1px solid black', fontSize: '13px' }}>&nbsp;</td>
                      <td style={{ border: '1px solid black', fontSize: '13px' }}>&nbsp;</td>
                      <td style={{ border: '1px solid black', fontSize: '13px' }}>&nbsp;</td>
                      <td style={{ border: '1px solid black', fontSize: '13px' }}>&nbsp;</td>
                      <td style={{ border: '1px solid black', fontSize: '13px' }}>&nbsp;</td>
                      <td style={{ border: '1px solid black', fontSize: '13px' }}>&nbsp;</td>
                      <td style={{ border: '1px solid black', fontSize: '13px' }}>&nbsp;</td>
                    </tr>
                  ))}
                  <tr>
                    <td
                      colSpan={8}
                      style={{ border: '1px solid black', fontWeight: 'bold', fontSize: '12px', paddingLeft: '4px' }}
                    ></td>
                    <td colSpan={3} style={{ border: '1px solid black', paddingLeft: '4px', paddingRight: '4px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                        <span>
                          <strong>Sub Total :</strong>
                        </span>
                        <span>
                          <strong>
                            {' '}
                            {orderTotalPrice?.sub_total
                              ? formatCurrencyAmount(
                                  Number(orderTotalPrice?.sub_total)?.toFixed(2),
                                  orderTotalPrice?.currency,
                                  orderTotalPrice?.currency?.code
                                )
                              : formatCurrencyAmount(
                                  '00.00',
                                  orderTotalPrice?.currency,
                                  orderTotalPrice?.currency?.code
                                )}
                          </strong>
                        </span>
                      </div>

                      {orderTotalPrice?.shipping_cost ?? orderTotalPrice?.shipping_cost === 0 ? (
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                          <span>
                            <strong>Shipping :</strong>
                          </span>
                          <span>
                            <strong>
                              {formatCurrencyAmount(
                                Number(orderTotalPrice?.shipping_cost)?.toFixed(2),
                                orderTotalPrice?.currency,
                                orderTotalPrice?.currency?.code
                              )}
                            </strong>
                          </span>
                        </div>
                      ) : null}

                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                        <span>
                          <strong>Discount :</strong>
                        </span>
                        <span>
                          <strong>
                            {!orderTotalPrice?.discount
                              ? formatCurrencyAmount(
                                  '00.00',
                                  orderTotalPrice?.currency,
                                  orderTotalPrice?.currency?.code
                                )
                              : formatCurrencyAmount(
                                  Number(orderTotalPrice?.discount)?.toFixed(2),
                                  orderTotalPrice?.currency,
                                  orderTotalPrice?.currency?.code
                                )}
                          </strong>
                        </span>
                      </div>
                      {orederTaxData &&
                        orederTaxData.map((t: any) => (
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                            <span>
                              <strong>
                                {t.name}({t.rate})% :
                              </strong>
                            </span>
                            <span>
                              <strong>
                                {t.tax_amount
                                  ? formatCurrencyAmount(
                                      Number(t.tax_amount)?.toFixed(2),
                                      orderTotalPrice?.currency,
                                      orderTotalPrice?.currency?.code
                                    )
                                  : formatCurrencyAmount(
                                      '00.00',
                                      orderTotalPrice?.currency,
                                      orderTotalPrice?.currency?.code
                                    )}
                              </strong>
                            </span>
                          </div>
                        ))}
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                        <span>
                          <strong>Grand Total:</strong>
                        </span>
                        <span>
                          <strong>
                            {orderTotalPrice?.order_total
                              ? formatCurrencyAmount(
                                  Number(orderTotalPrice?.order_total)?.toFixed(2),
                                  orderTotalPrice?.currency,
                                  orderTotalPrice?.currency?.code
                                )
                              : formatCurrencyAmount(
                                  '00.00',
                                  orderTotalPrice?.currency,
                                  orderTotalPrice?.currency?.code
                                )}
                          </strong>
                        </span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', height: '80px' }}>
                <div style={{ flex: 8, padding: '4px', fontSize: '13px' }}>
                  <p style={{ margin: 0, fontSize: '13px' }}>
                    <strong>Note :</strong>
                  </p>
                  <p style={{ margin: 0, fontSize: '13px' }}>
                    We declare to the best of our knowledge and belief that the particulars stated herein are true and
                    correct
                  </p>
                  <p style={{ margin: 0, fontSize: '13px' }}>
                    This is Computerised generated invoice if any query please contact on {companyInfo.company_email}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Grid>
    </>
  )
}

export default InvoiceDetails

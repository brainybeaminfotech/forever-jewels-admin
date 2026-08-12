import React from 'react'

// Common styles for table cells
const tableCellStyle = {
  border: '1px solid black',
  fontSize: '13px',
  paddingLeft: '3px'
}
const tableCellStyleWithWidth = (width: string) => ({
  ...tableCellStyle,
  width
})

// Helper function to render metal tone information
const renderMetalToneInfo = (item: any) => {
  const tones = []
  if (item?.metal_tone) tones.push(`Metal tone: ${item?.metal_tone}`)
  if (item?.head_metal_tone) tones.push(`Head metal tone: ${item?.head_metal_tone}`)
  if (item?.band_metal_tone) tones.push(`Band metal tone: ${item?.band_metal_tone}`)
  if (item?.shank_metal_tone) tones.push(`Shank metal tone: ${item?.shank_metal_tone}`)
  
  return tones.join(' | ')
}

// Helper function to render diamond information
const renderDiamondInfo = (item: any, orderTotalPrice: any) => {
  const diamondData = item?.product_details_json?.diamond
  if (!diamondData) return null
  
return (
    <span>
      {diamondData?.carat && `Diamond Carat: ${diamondData?.carat} | `}
      {diamondData?.color && `Diamond Color: ${diamondData?.color} | `}
      {diamondData?.clarity && `Diamond Clarity: ${diamondData?.clarity} | `}
      <br />
      {diamondData?.price && `Diamond Price: ${orderTotalPrice?.currency?.symbol} ${diamondData?.price}`}
    </span>
  )
}

// Helper function to render setting price
const renderSettingPrice = (item: any, orderTotalPrice: any, productType: string) => {
  if (productType === 'ChooseDiamondChooseSettingConfig') {
    return item?.order_details_json?.choose_ring_config_query
      ? `Setting Price : ${orderTotalPrice?.currency?.symbol} ${item?.order_details_json.choose_ring_config_query.selectedprice}  `
      : ''
  } else if (productType === 'SingleTreasure') {
    return item?.order_details_json
      ? `Setting Price : ${orderTotalPrice?.currency?.symbol} ${item?.order_details_json.settingPrice}  `
      : ''
  }
  
return ''
}
interface InvoiceTableRowProps {
  item: any
  index: number
  orderTotalPrice: any
  webSetting: any
  firstLetterUpperCaseText: (text: string) => string
  productType?: string
  showDiamondInfo?: boolean
  showSettingPrice?: boolean
  useProductDetailsJson?: boolean
}

/**
 * Reusable component to render invoice table rows
 * This component handles the common structure for different product types
 */
export const renderInvoiceTableRow = ({
  item,
  index,
  orderTotalPrice,
  webSetting,
  firstLetterUpperCaseText,
  productType,
  showDiamondInfo = false,
  showSettingPrice = false,
  useProductDetailsJson = false
}: InvoiceTableRowProps) => {
  // Determine product name and SKU based on data structure
  
  const productName =
    item?.order_details_json?.product_details_data?.product_name ||
    (useProductDetailsJson
      ? item?.product_details_json?.product_title
      : item?.product_name);

  const productSku = useProductDetailsJson
    ? item?.product_details_json?.sku
    : item?.product_sku

return (
    <tr key={item?.id}>
      {/* Serial Number */}
      <td style={tableCellStyle}>{index + 1}</td>
      {/* Product Name and Details */}
      <td style={tableCellStyle}>
        <span>{productName}</span>
        <br />
        <span>{`${productSku}(${orderTotalPrice?.order_number})`}</span>
        <br />
        <br />
        
        {/* Metal Tone Information */}
        <span>{renderMetalToneInfo(item)}</span>
        <br />
        {/* Setting Price (if applicable) */}
        {showSettingPrice && (
          <>
            <span>{renderSettingPrice(item, orderTotalPrice, productType || '')}</span>
            <br />
          </>
        )}
        {/* Diamond Information (if applicable) */}
        {showDiamondInfo && renderDiamondInfo(item, orderTotalPrice)}
      </td>
      {/* Quantity */}
      <td style={tableCellStyle}>{item?.quantity}</td>
      {/* Purity/Karat */}
      <td style={tableCellStyle}>
        {item?.karat !== null
          ? `${item?.karat}${webSetting?.metal_karat_value}`
          : firstLetterUpperCaseText(item?.metal)}
      </td>
      {/* Metal Weight */}
      <td style={tableCellStyleWithWidth('80px')}>
        {item?.metal_weight ? `${item?.metal_weight} gm ` : '-'}{' '}
      </td>
      {/* Rate */}
      <td style={tableCellStyleWithWidth('100px')}>
        {item?.rate ? `${item?.rate.toFixed(2)} / gm` : '-'}
      </td>
      {/* Amount */}
      <td style={tableCellStyle}>
        {item?.amount ? `${Math.ceil(item?.amount)}` : '-'}
      </td>
      {/* Diamond Rate */}
      <td style={tableCellStyle}>
        {item?.diamond_rate ? Math.ceil(item?.diamond_rate) : '-'}
      </td>
      {/* Making Charges */}
      <td style={tableCellStyle}>
        {item?.laboreCharge ? `${Math.ceil(item?.laboreCharge)}` : '-'}
      </td>
      {/* Other Charges */}
      <td style={tableCellStyle}>
        {item?.otherCharge ? Math.ceil(item?.otherCharge) : '-'}
      </td>
      {/* Total Amount */}
      <td style={tableCellStyle}>{Math.ceil(item?.product_price)}</td>
    </tr>
  )
}

export const looseDiamondRenderInvoiceTableRow = ({
  item,
  index,
  orderTotalPrice,
  webSetting,
  firstLetterUpperCaseText,
  productType,
  showDiamondInfo = false,
  showSettingPrice = false,
  useProductDetailsJson = false
}: InvoiceTableRowProps) => {

  // Determine product name and SKU based on data structure
  const productName = useProductDetailsJson
    ? item?.order_details_json?.diamond?.title
    : item?.order_details_json?.diamond?.title

return (
    <tr key={item?.id}>
      {/* Serial Number */}
      <td style={tableCellStyle}>{index + 1}</td>
      {/* Product Name and Details */}
      <td style={tableCellStyle}>
        <span>{productName}</span>
        <br />
        <span>{`(${orderTotalPrice?.order_number})`}</span>
        <br />
        <br />
        
        {/* Metal Tone Information */}
        <span>{renderMetalToneInfo(item)}</span>
        <br />
        {/* Setting Price (if applicable) */}
        {showSettingPrice && (
          <>
            <span>{renderSettingPrice(item, orderTotalPrice, productType || '')}</span>
            <br />
          </>
        )}
        {/* Diamond Information (if applicable) */}
        {showDiamondInfo && renderDiamondInfo(item, orderTotalPrice)}
      </td>
      {/* Quantity */}
      <td style={tableCellStyle}>{item?.quantity}</td>
      {/* Purity/Karat */}
      <td style={tableCellStyle}>
        -
      </td>
      {/* Metal Weight */}
      <td style={tableCellStyleWithWidth('80px')}>
        -
      </td>
      {/* Rate */}
      <td style={tableCellStyleWithWidth('100px')}>
        -
      </td>
      {/* Amount */}
      <td style={tableCellStyle}>
        -
      </td>
      {/* Diamond Rate */}
      <td style={tableCellStyle}>
        {item?.order_details_json?.diamond?.price ? Math.ceil(item?.order_details_json?.diamond?.price) : '-'}
      </td>
      {/* Making Charges */}
      <td style={tableCellStyle}>
        {item?.laboreCharge ? `${Math.ceil(item?.laboreCharge)}` : '-'}
      </td>
      {/* Other Charges */}
      <td style={tableCellStyle}>
        {item?.otherCharge ? Math.ceil(item?.otherCharge) : '-'}
      </td>
      {/* Total Amount */}
      <td style={tableCellStyle}>{Math.ceil(item?.order_details_json?.diamond?.price)}</td>
    </tr>
  )
}

/**
 * Wrapper function to render different product types
 * This makes it easy to call from the main component
 */
export const InvoiceTableRow = {
  // For ChooseDiamondChooseSettingConfig products
  ChooseDiamondChooseSetting: (props: Omit<InvoiceTableRowProps, 'productType' | 'showDiamondInfo' | 'showSettingPrice' | 'useProductDetailsJson'>) =>
    renderInvoiceTableRow({
      ...props,
      productType: 'ChooseDiamondChooseSettingConfig',
      showDiamondInfo: true,
      showSettingPrice: true,
      useProductDetailsJson: true
    }),

  // For SingleTreasure products
  SingleTreasure: (props: Omit<InvoiceTableRowProps, 'productType' | 'showDiamondInfo' | 'showSettingPrice' | 'useProductDetailsJson'>) =>
    renderInvoiceTableRow({
      ...props,
      productType: 'SingleTreasure',
      showDiamondInfo: true,
      showSettingPrice: true,
      useProductDetailsJson: true
    }),

  // For standard products (Product, Config_Ring_product, Threestone_product, etc.)
  Standard: (props: Omit<InvoiceTableRowProps, 'productType' | 'showDiamondInfo' | 'showSettingPrice' | 'useProductDetailsJson'>) =>
    renderInvoiceTableRow({
      ...props,
      showDiamondInfo: false,
      showSettingPrice: false,
      useProductDetailsJson: false
    }),

  LooseDiamond: (props: Omit<InvoiceTableRowProps, 'productType' | 'showDiamondInfo' | 'showSettingPrice' | 'useProductDetailsJson'>) =>
    looseDiamondRenderInvoiceTableRow({
      ...props,
      showDiamondInfo: true,
      showSettingPrice: false,
      useProductDetailsJson: true
    }),

  // For BirthStone products (special case with different metal weight source)
  BirthStone: (props: Omit<InvoiceTableRowProps, 'productType' | 'showDiamondInfo' | 'showSettingPrice' | 'useProductDetailsJson'>) => {
    const modifiedItem = {
      ...props.item,
      metal_weight: props.item?.product_details_json?.bpmo?.[0]?.metal_weight || null,
      rate: null,
      amount: null,
      diamond_rate: null
    }
    
    return renderInvoiceTableRow({
      ...props,
      item: modifiedItem,
      showDiamondInfo: false,
      showSettingPrice: false,
      useProductDetailsJson: false
    })
  }
}
export default InvoiceTableRow
// ** MUI Imports + others
import { Icon } from '@iconify/react'
import {
  Grid,
  Card,
  Typography,
  Box,
  Divider,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  CircularProgress,
  Tooltip,
  IconButton
} from '@mui/material'
import { useContext, useEffect, useMemo, useRef, useState } from 'react'
import { CompanyInfoContext } from 'src/context/company_info'
import { calculateMarkupPercentage } from 'src/utils/helper'
import { RingConfigurator_Details } from 'src/data/enum'
import { Diamond, Balance, Lock, Settings } from '@mui/icons-material'
import { PricingRow } from 'src/utils/PricingRow'

const getAssetUrl = (baseUrl?: string, assetPath?: string) => {
  if (!assetPath) return ''

  if (/^https?:\/\//i.test(assetPath)) {
    return encodeURI(assetPath)
  }

  const normalizedBaseUrl = (baseUrl || '').replace(/\/+$/, '')
  const normalizedAssetPath = assetPath.replace(/^\/+/, '')

  return normalizedBaseUrl ? encodeURI(`${normalizedBaseUrl}/${normalizedAssetPath}`) : encodeURI(assetPath)
}

const getProxiedImageUrl = (url?: string) => {
  if (!url) return ''

  return `/api/proxy-image?url=${encodeURIComponent(url)}`
}

const ConfigDetailsPage = ({ detailData, companyInfo: companyInfoProp, isPdfExport = false }: any) => {
  const contextValue: any = useContext(CompanyInfoContext)
  const companyInfo = companyInfoProp || contextValue?.companyInfo
  const firstPageRef = useRef<HTMLDivElement | null>(null)
  const prePricingRef = useRef<HTMLDivElement | null>(null)
  const pricingRef = useRef<HTMLDivElement | null>(null)
  const [movePricingToNextPage, setMovePricingToNextPage] = useState(false)
  const imageBaseUrl = companyInfo?.img_url || companyInfo?.web_setting?.image_base_url || ''
  const logoUrl = useMemo(
    () => getAssetUrl(imageBaseUrl, companyInfo?.dark_image_path || companyInfo?.favicon_image_path),
    [companyInfo?.dark_image_path, companyInfo?.favicon_image_path, imageBaseUrl]
  )
  const fallbackLogoUrl = useMemo(
    () => getAssetUrl(imageBaseUrl, companyInfo?.default_image_path || companyInfo?.favicon_image_path),
    [companyInfo?.default_image_path, companyInfo?.favicon_image_path, imageBaseUrl]
  )
  const proxiedLogoUrl = useMemo(() => getProxiedImageUrl(logoUrl), [logoUrl])
  const proxiedFallbackLogoUrl = useMemo(() => getProxiedImageUrl(fallbackLogoUrl), [fallbackLogoUrl])

  // ────────────────────────────────────────────────
  //  Prepare data (from original logic)
  // ────────────────────────────────────────────────
  const headData = detailData?.CPMO?.find((item: any) => (item?.product_type === "HEAD" || item?.product_type === "Head"));
  const shankData = detailData?.CPMO?.find((item: any) => (item?.product_type === "SHANK" || item?.product_type === "Shank"));
  const bandData = detailData?.CPMO?.find((item: any) => (item?.product_type === "BAND" || item?.product_type === "Band"));

  const diamond_price_without_tariff =
    Number(detailData?.total_diamond_without_band_without_tariff_price || 0) +
    Number(detailData?.center_dia_price_without_tariff_price || 0)

  const diamond_price_with_band_without_tariff =
    Number(detailData?.total_diamond_with_band_without_tariff_price || 0) +
    Number(detailData?.center_dia_price_without_tariff_price || 0)

  const diamond_price =
    Number(detailData?.total_diamond_without_band_price || 0) + Number(detailData?.center_dia_price || 0)
  const diamond_price_without_margin =
    Number(detailData?.total_diamond_without_band_without_margin_price || 0) +
    Number(detailData?.center_dia_price_without_mrgin || 0)

  const diamond_price_with_band =
    Number(detailData?.total_diamond_with_band_price || 0) + Number(detailData?.center_dia_price || 0)
  const diamond_price_with_band_without_margin =
    Number(detailData?.total_diamond_with_band_without_margin_price || 0) +
    Number(detailData?.center_dia_price_without_mrgin || 0)

  // Center + side stones
  const centerDiamond: any = detailData?.center_stone_id ? {
    type: "Center",
    stone: detailData?.center_stone,
    diamond_shape: detailData?.center_diamond_shape,
    diamond_color: detailData?.center_diamond_color,
    diamond_clarity: detailData?.center_diamond_clarity,
    diamond_diamond_cut: detailData?.center_diamond_cut,
    dia_count: 1,
    dia_weight: detailData?.center_diamond_carat,
    per_stone_weight: detailData?.center_diamond_carat,
    price: detailData?.center_dia_price,
    without_margin_price: detailData?.center_dia_price_without_mrgin,
    margin: detailData?.center_diamond_margin
  } : null

  const combinedStoneArray: any = centerDiamond
    ? [centerDiamond, ...(detailData?.CPDO || [])]
    : (detailData?.CPDO || [])

  useEffect(() => {
    setMovePricingToNextPage(false)
  }, [detailData, isPdfExport])

  useEffect(() => {
    if (movePricingToNextPage) return
    if (!firstPageRef.current || !prePricingRef.current || !pricingRef.current) return

    const measure = () => {
      if (!firstPageRef.current || !prePricingRef.current || !pricingRef.current) return

      const pageEl = firstPageRef.current
      const preEl = prePricingRef.current
      const pricingEl = pricingRef.current
      const pageStyle = window.getComputedStyle(pageEl)
      const paddingTop = parseFloat(pageStyle.paddingTop) || 0
      const pxPerMm = pageEl.clientWidth / 210
      const contentHeightLimit = 273 * pxPerMm
      const usedHeightBeforePricing = preEl.offsetTop + preEl.offsetHeight - paddingTop
      const pricingHeight = pricingEl.offsetHeight
      const shouldMove = usedHeightBeforePricing + pricingHeight > contentHeightLimit + 1

      if (shouldMove) {
        setMovePricingToNextPage(true)
      }
    }

    const rafId = window.requestAnimationFrame(measure)

    return () => {
      window.cancelAnimationFrame(rafId)
    }
  }, [movePricingToNextPage, detailData, isPdfExport])

  const renderPricingSection = (sectionRef?: any) => (
    <Box
      ref={sectionRef}
      sx={{
        '& .pricing-small .MuiTypography-root': { fontSize: '12px' },
        '& .pricing-small .final-price': { fontSize: '12px !important' }
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <Balance fontSize="small" color="disabled" />
        <Typography variant="overline" sx={{ fontWeight: 800 }}>Cost & Retail Breakdown</Typography>
      </Box>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper className='pricing-small' sx={{ bgcolor: '#fff', border: '1px solid #e0e0e0', p: 1.5, borderRadius: '6px', boxShadow: 0 }}>
            <Typography fontWeight={700} color='text.primary' mb={1} sx={{ fontSize: 12, letterSpacing: 0.3 }}>
              Product Pricing Breakdown
            </Typography>
            <Divider sx={{ mb: 1 }} />

            <Typography fontWeight={700} sx={{ fontSize: 10, color: 'text.primary', mb: 0.8 }}>Cost Calculation</Typography>
            <Grid container spacing={0.6} alignItems='center'>
              <PricingRow
                label='Total Diamond Cost'
                value={`${companyInfo?.default_currency?.symbol}${Number(diamond_price_without_tariff || 0).toFixed(2)}`}
                valueColor='gray'
              />
              <PricingRow
                label='Total Setting Cost'
                value={`${companyInfo?.default_currency?.symbol}${Number(detailData?.total_metal_without_band_without_tariff_price || 0).toFixed(2)}`}
              />
              <PricingRow
                label='Labour'
                value={`${companyInfo?.default_currency?.symbol}${Number(detailData?.total_without_band_labor_charge_without_tariff || 0).toFixed(2)}`}
              />
              <PricingRow
                label='Other Charges'
                value={`${companyInfo?.default_currency?.symbol}${Number(detailData?.total_without_band_other_charge_without_tariff || 0).toFixed(2)}`}
              />
              <PricingRow
                label='Duty'
                value={(() => {
                  const metal = Number(detailData?.total_metal_without_band_without_tariff_price) || 0
                  const diamond = Number(diamond_price_without_tariff) || 0
                  const labour = Number(detailData?.total_without_band_labor_charge_without_tariff) || 0
                  const otherCharges = Number(detailData?.total_without_band_other_charge_without_tariff) || 0
                  const tariff = Number(detailData?.tariff_percentage) || 0
                  const base = metal + diamond + labour + otherCharges
                  const value = ((base * tariff) / 100).toFixed(2)

                  return `${companyInfo?.default_currency?.symbol}${value} ` + (tariff ? `(${tariff}%)` : '(0%)')
                })()}
                valueColor='gray'
              />
              <Grid item xs={12}><Divider sx={{ my: 0.5 }} /></Grid>
              <PricingRow
                label='= Landed Cost'
                value={`${companyInfo?.default_currency?.symbol}${detailData?.final_without_band_without_margin_price || 0}`}
                isBold
                color='text.primary'
              />
            </Grid>

            <Typography fontWeight={700} sx={{ fontSize: 10, color: 'text.primary', mt: 1.2, mb: 0.8 }}>Margin Cost</Typography>
            <Grid container spacing={0.6}>
              <PricingRow
                label='+ Diamond Margin'
                value={`${companyInfo?.default_currency?.symbol}${Number(diamond_price - diamond_price_without_margin || 0).toFixed(2)} (${calculateMarkupPercentage(diamond_price, diamond_price_without_margin)})`}
                valueColor='gray'
              />
              <PricingRow
                label='+ Metal Margin'
                value={`${companyInfo?.default_currency?.symbol}${Number(detailData?.total_metal_without_band_price - detailData?.total_metal_without_band_without_margin_price || 0).toFixed(2)} (${calculateMarkupPercentage(detailData?.total_metal_without_band_price, detailData?.total_metal_without_band_without_margin_price)})`}
              />
              <PricingRow
                label={
                  <>
                    + Product Margin
                    <Tooltip title='Once the metal margin and diamond margin are applied, the product margin is then added on top of the total price'>
                      <IconButton size='small'>
                        <Icon icon='mdi:information-outline' />
                      </IconButton>
                    </Tooltip>
                  </>
                }
                value={(() => {
                  const margin = detailData?.without_band_product_margin_details
                  if (!margin) return `${companyInfo?.default_currency?.symbol}0.00`
                  if (margin?.margin_type === 'flat') {
                    return `${companyInfo?.default_currency?.symbol}${Number(margin?.margin_amount || 0).toFixed(2)}`
                  }
                  if (margin?.margin_type === 'percentage') {
                    return `${companyInfo?.default_currency?.symbol}${Number(margin?.margin_amount || 0).toFixed(2)} (${margin?.margin_value || 0}%)`
                  }

                  return `${companyInfo?.default_currency?.symbol}0.00`
                })()}
              />
            </Grid>

            <Typography fontWeight={700} sx={{ fontSize: 10, color: 'text.primary', mt: 1.2, mb: 0.8 }}>Retail Calculation</Typography>
            <Grid container spacing={0.6}>
              <PricingRow
                label='Subtotal (Landed Cost + Margin)'
                value={`${companyInfo?.default_currency?.symbol}${detailData?.final_without_band_price || 0}`}
              />
              <PricingRow
                label='Rounding Adjustment'
                value={`${companyInfo?.default_currency?.symbol}${detailData?.rounding_adjustment || 0}`}
                valueColor='gray'
              />
            </Grid>

            <Box sx={{ mt: 1.2, p: 2, bgcolor: '#f0fdf4', borderRadius: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Typography sx={{ fontSize: 10, fontWeight: 700 }}>Final Retail Price</Typography>
              <Typography className='final-price' sx={{ fontSize: 14, fontWeight: 800 }}>
                {companyInfo?.default_currency?.symbol}{detailData?.final_without_band_price || 0}
              </Typography>
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper className='pricing-small' sx={{ bgcolor: '#fff', border: '1px solid #e0e0e0', p: 1.5, borderRadius: '6px', boxShadow: 0 }}>
            <Typography fontWeight={700} color='text.primary' mb={1} sx={{ fontSize: 12, letterSpacing: 0.3 }}>
              Product Pricing Breakdown (With Bands)
            </Typography>
            <Divider sx={{ mb: 1 }} />

            <Typography fontWeight={700} sx={{ fontSize: 10, color: 'text.primary', mb: 0.8 }}>Cost Calculation</Typography>
            <Grid container spacing={0.6} alignItems='center'>
              <PricingRow
                label='Total Diamond Cost'
                value={`${companyInfo?.default_currency?.symbol}${Number(diamond_price_with_band_without_tariff || 0).toFixed(2)}`}
                valueColor='gray'
              />
              <PricingRow
                label='Total Setting Cost'
                value={`${companyInfo?.default_currency?.symbol}${Number(detailData?.total_metal_band_without_tariff_price || 0).toFixed(2)}`}
              />
              <PricingRow
                label='Labour'
                value={`${companyInfo?.default_currency?.symbol}${Number(detailData?.total_with_band_labor_charge_without_tariff || 0).toFixed(2)}`}
              />
              <PricingRow
                label='Other Charges'
                value={`${companyInfo?.default_currency?.symbol}${Number(detailData?.total_with_band_other_charge_without_tariff || 0).toFixed(2)}`}
              />
              <PricingRow
                label='Duty'
                value={(() => {
                  const metal = Number(detailData?.total_metal_band_without_tariff_price) || 0
                  const diamond = Number(diamond_price_with_band_without_tariff) || 0
                  const labour = Number(detailData?.total_with_band_labor_charge_without_tariff) || 0
                  const otherCharges = Number(detailData?.total_with_band_other_charge_without_tariff) || 0
                  const tariff = Number(detailData?.tariff_percentage) || 0
                  const base = metal + diamond + labour + otherCharges
                  const value = ((base * tariff) / 100).toFixed(2)

                  return `${companyInfo?.default_currency?.symbol}${value} ` + (tariff ? `(${tariff}%)` : '(0%)')
                })()}
                valueColor='gray'
              />
              <Grid item xs={12}><Divider sx={{ my: 0.5 }} /></Grid>
              <PricingRow
                label='= Landed Cost'
                value={`${companyInfo?.default_currency?.symbol}${detailData?.final_with_band_without_margin_price || 0}`}
                isBold
                color='text.primary'
              />
            </Grid>

            <Typography fontWeight={700} sx={{ fontSize: 10, color: 'text.primary', mt: 1.2, mb: 0.8 }}>Margin Cost</Typography>
            <Grid container spacing={0.6}>
              <PricingRow
                label='+ Diamond Margin'
                value={`${companyInfo?.default_currency?.symbol}${Number(diamond_price_with_band - diamond_price_with_band_without_margin || 0).toFixed(2)} (${calculateMarkupPercentage(diamond_price_with_band, diamond_price_with_band_without_margin)})`}
                valueColor='gray'
              />
              <PricingRow
                label='+ Metal Margin'
                value={`${companyInfo?.default_currency?.symbol}${Number(detailData?.total_metal_with_band_price - detailData?.total_metal_with_band_without_margin_price || 0).toFixed(2)} (${calculateMarkupPercentage(detailData?.total_metal_with_band_price, detailData?.total_metal_with_band_without_margin_price)})`}
              />
              <PricingRow
                label={
                  <>
                    + Product Margin
                    <Tooltip title='Once the metal margin and diamond margin are applied, the product margin is then added on top of the total price'>
                      <IconButton size='small'>
                        <Icon icon='mdi:information-outline' />
                      </IconButton>
                    </Tooltip>
                  </>
                }
                value={(() => {
                  const margin = detailData?.with_band_product_margin_details
                  if (!margin) return `${companyInfo?.default_currency?.symbol}0.00`
                  if (margin?.margin_type === 'flat') {
                    return `${companyInfo?.default_currency?.symbol}${Number(margin?.margin_amount || 0).toFixed(2)}`
                  }
                  if (margin?.margin_type === 'percentage') {
                    return `${companyInfo?.default_currency?.symbol}${Number(margin?.margin_amount || 0).toFixed(2)} (${margin?.margin_value || 0}%)`
                  }

                  return `${companyInfo?.default_currency?.symbol}0.00`
                })()}
              />
            </Grid>

            <Typography fontWeight={700} sx={{ fontSize: 10, color: 'text.primary', mt: 1.2, mb: 0.8 }}>Retail Calculation</Typography>
            <Grid container spacing={0.6}>
              <PricingRow
                label='Subtotal (Landed Cost + Margin)'
                value={`${companyInfo?.default_currency?.symbol}${detailData?.final_with_band_price || 0}`}
              />
              <PricingRow
                label='Rounding Adjustment'
                value={`${companyInfo?.default_currency?.symbol}${detailData?.rounding_adjustment || 0}`}
                valueColor='gray'
              />
            </Grid>

            <Box sx={{ mt: 1.2, p: 2,  bgcolor: '#f0fdf4', borderRadius: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Typography sx={{ fontSize: 10, fontWeight: 700 }}>Final Retail Price</Typography>
              <Typography className='final-price' sx={{ fontSize: 14, fontWeight: 800 }}>
                {companyInfo?.default_currency?.symbol}{detailData?.final_with_band_price || 0}
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  )


  // ────────────────────────────────────────────────
  //  Render
  // ────────────────────────────────────────────────

  return (
    <Box
      className='no-print-bg'
      sx={{
        bgcolor: isPdfExport ? '#fff' : 'grey.100',
        minHeight: isPdfExport ? 'auto' : '100vh',
        py: isPdfExport ? 0 : 4,
        px: isPdfExport ? 0 : 2
      }}
    >
      <Box className='a4-container' sx={{ width: '210mm', mx: 'auto' }}>
        <Paper
          ref={firstPageRef}
          elevation={isPdfExport ? 0 : 6}
          className='pdf-page'
          sx={{
            width: '210mm',
            minHeight: '297mm',
            bgcolor: 'white',
            p: '12mm 10mm',
            position: 'relative',
            boxShadow: { xs: 0, md: isPdfExport ? 0 : 8 },
            mb: isPdfExport ? 0 : 2
          }}
        >
        {/* Header with logo */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid black', pb: 2, mb: 3 }}>
          <Box sx={{ maxWidth: '75%' }}>
            {/* <Typography variant="overline" sx={{ letterSpacing: 4, fontWeight: 700, color: 'text.disabled' }}>Ring Configurator Export</Typography> */}
            <Typography variant="h6" sx={{ fontFamily: 'Cinzel, serif', fontWeight: 900, textTransform: 'uppercase', mt: 0.5 }}>{detailData?.product_title}</Typography>
            <Typography variant="caption" sx={{ fontFamily: 'monospace', color: 'text.secondary' }}>SKU: {detailData?.sku}</Typography>
          </Box>
          <Box sx={{ textAlign: 'center' }}>
            <Box sx={{ width: 80, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', ml: 'auto', mb: 0.1 }}>
              {proxiedLogoUrl ? (
                <img
                  loading='eager'
                  decoding='sync'
                  src={proxiedLogoUrl}
                  alt='Logo'
                  onError={event => {
                    const imageElement = event.currentTarget

                    if (proxiedFallbackLogoUrl && imageElement.src !== proxiedFallbackLogoUrl) {
                      imageElement.src = proxiedFallbackLogoUrl

                      return
                    }

                    imageElement.style.display = 'none'
                  }}
                  style={{ width: 80, height: 80, objectFit: 'contain' }}
                />
              ) : null}
            </Box>
            <Typography variant="caption" sx={{ fontWeight: 900, letterSpacing: 2 }}>{companyInfo?.company_name}</Typography>
          </Box>
        </Box>

        <Box ref={prePricingRef}>
        {/* Gold reference */}
        <Box sx={{ mb: 4, }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <Lock fontSize="small" color="disabled" />
            <Typography variant="overline" sx={{ fontWeight: 800 }}>Metal Price Reference</Typography>
          </Box>
          <Grid container spacing={2} sx={{ mb: 5 }}>
            {(() => {
              // Check if all metals are Gold, Platinum, or Silver
              const metalsArr = [headData, shankData, bandData].filter(Boolean)
              const allMetalType = (type: string) =>
                metalsArr.length > 0 && metalsArr.every((item: any) => item?.metal_name?.toLowerCase() === type)
              let metalsToShow = detailData?.metal_master_data
              if (allMetalType('gold')) {
                metalsToShow = detailData?.metal_master_data?.filter((metal: any) => metal.name.toLowerCase() === 'gold')
              } else if (allMetalType('platinum')) {
                metalsToShow = detailData?.metal_master_data?.filter(
                  (metal: any) => metal.name.toLowerCase() === 'platinum'
                )
              } else if (allMetalType('silver')) {
                metalsToShow = detailData?.metal_master_data?.filter(
                  (metal: any) => metal.name.toLowerCase() === 'silver'
                )
              }

              return metalsToShow?.map((metal: any, idx: any) => (
                <Grid item xs={12} md={4} key={metal.id}>
                  <Paper
                    sx={{
                      p: 0,
                      borderRadius: '6px',
                      minHeight: 60,
                      overflow: 'hidden',
                      position: 'relative',
                      border: '1px solid #e0e0e0',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Box
                      sx={{
                        p: 3,
                        width: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <Box sx={{ mb: 2, mt: 1 }}>
                        {metal.name.toLowerCase() === 'gold' && (
                          <Icon icon='mdi:gold' style={{ fontSize: 33, color: '#FFD700' }} />
                        )}
                        {metal.name.toLowerCase() === 'silver' && (
                          <Icon icon='mdi:gold' style={{ fontSize: 33, color: '#B0B0B0' }} />
                        )}
                        {metal.name.toLowerCase() === 'platinum' && (
                          <Icon icon='mdi:gold' style={{ fontSize: 33, color: '#A0A0A0' }} />
                        )}
                      </Box>
                      <Typography fontWeight={700} color='text.primary' mb={1} sx={{ fontSize: 13, letterSpacing: 0.5 }}>
                        {metal.name} Price
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Typography fontWeight={700} fontSize={13} color='text.primary' sx={{ ml: 1 }}>
                          {companyInfo?.default_currency?.symbol}
                          {metal.metal_rate}
                        </Typography>
                      </Box>
                    </Box>
                  </Paper>
                </Grid>
              ))
            })()}
          </Grid>
        </Box>

        {/* Metal Components – compact style */}
        <Box sx={{ mb: 5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
            <Settings fontSize="small" color="disabled" />
            <Typography variant="overline" sx={{ fontWeight: 800, fontSize: 10 }}>Metal Component Details</Typography>
          </Box>
          <Grid container spacing={2}>
            {[
              { title: 'Head', data: headData, id: detailData?.head_no, name: detailData?.head_name },
              { title: 'Shank', data: shankData, id: detailData?.shank_no ? detailData?.shank_no : detailData?.style_no, name: detailData?.shank_name },
              { title: 'Band', data: bandData, id: detailData?.band_no, name: detailData?.band_name }
            ]
              ?.filter(comp => comp?.data)
              ?.map((comp, i) => (
                <Grid item xs={12} sm={4} key={i}>
                  <Paper variant="outlined" sx={{ p: 1.5, height: '100%' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1, pb: 0.75, borderBottom: '1px solid #eee', fontSize: 11 }}>
                      {comp.title} Details
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.6, fontSize: '0.74rem' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'gray', fontWeight: 500, fontSize: '12px' }}>No / Style</span>
                        <span style={{ fontWeight: 600, fontSize: '12px' }}>{comp.id || '—'} {comp.name && `(${comp.name})`}</span>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'gray', fontWeight: 500, fontSize: '12px' }}>Metal</span>
                        <span style={{ fontWeight: 600, fontSize: '12px' }}>{comp.data?.metal_name || '—'}</span>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'gray', fontWeight: 500, fontSize: '12px' }}>Weight</span>
                        <span style={{ fontWeight: 600, fontSize: '12px' }}>{comp.data?.metal_wt ? `${Number(comp.data.metal_wt).toFixed(2)} gm` : '—'}</span>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                        <span style={{ color: 'gray', fontWeight: 500, fontSize: '12px' }}>Metal Price</span>
                        <span style={{ fontWeight: 600, fontSize: '12px' }}>
                          {companyInfo?.default_currency?.symbol}
                          {comp.data?.without_margin_price ? Number(comp.data.without_margin_price).toFixed(2) : '—'}
                        </span>
                      </Box>
                    </Box>
                  </Paper>
                </Grid>
              ))}
          </Grid>
        </Box>

        {/* Diamond table – keep detailed */}
        <Box sx={{ mb: 5 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
            <Diamond fontSize="small" color="disabled" />
            <Typography variant="overline" sx={{ fontWeight: 800 }}>Diamond / Stone Specification</Typography>
          </Box>
          <Paper variant="outlined" >
            <Table size="small">
              <TableHead sx={{ bgcolor: 'grey.100' }}>
                <TableRow>
                  <TableCell sx={{ fontSize: '0.75rem', fontWeight: 700 }}>Type</TableCell>
                  <TableCell sx={{ fontSize: '0.75rem', fontWeight: 700 }}>Shape</TableCell>
                  <TableCell align="center" sx={{ fontSize: '0.75rem', fontWeight: 700 }}>Count</TableCell>
                  <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 700 }}>Weight (ct)</TableCell>
                  <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 700 }}>Price</TableCell>
                  <TableCell align="right" sx={{ fontSize: '0.75rem', fontWeight: 700 }}>Margin</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {combinedStoneArray.length > 0 ? (
                  combinedStoneArray.map((row: any, idx: number) => {
                    return (
                      <TableRow key={idx} hover>
                        <TableCell sx={{ fontSize: '0.78rem', fontWeight: row.type === 'Center' ? 700 : 400 }}>
                          {row.stone} <small style={{ color: '#777' }}>({row.type || "Side"})</small>
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.78rem' }}>{row.diamond_shape || '-'}</TableCell>
                        <TableCell align="center" sx={{ fontSize: '0.78rem' }}>{row.dia_count || 1}</TableCell>
                        <TableCell align="right" sx={{ fontSize: '0.78rem' }}>
                          {row.dia_weight ? Number(row.dia_weight).toFixed(3) : '-'}
                        </TableCell>
                        <TableCell align="right" sx={{ fontSize: '0.78rem', fontWeight: 700 }}>
                          {companyInfo?.default_currency?.symbol}
                          {Number(row.price || 0).toFixed(2)}
                        </TableCell>
                        <TableCell align="right" sx={{ fontSize: '0.78rem' }}>
                          {row?.margin && row?.margin?.margin_value
                            ? `${row?.margin?.margin_type === 'percentage' ? '%' : companyInfo?.default_currency?.symbol
                            } ${row?.margin?.margin_value} `
                            : '-'}
                        </TableCell>
                      </TableRow>
                    )
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                      No stones configured
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Paper>
        </Box>
        </Box>

        {!movePricingToNextPage && renderPricingSection(pricingRef)}
        </Paper>

        {movePricingToNextPage && (
          <Paper
            elevation={isPdfExport ? 0 : 6}
            className='pdf-page'
            sx={{
              width: '210mm',
              minHeight: '297mm',
              bgcolor: 'white',
              p: '12mm 10mm',
              position: 'relative',
              boxShadow: { xs: 0, md: isPdfExport ? 0 : 8 },
              mb: isPdfExport ? 0 : 2
            }}
          >
            {renderPricingSection()}
          </Paper>
        )}
      </Box>
    </Box>
  )
}

export default ConfigDetailsPage
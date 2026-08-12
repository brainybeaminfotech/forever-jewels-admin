// ** MUI Imports + others
import { Icon } from '@iconify/react'
import {
    Grid,
    Typography,
    Box,
    Divider,
    Paper,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Tooltip,
    IconButton
} from '@mui/material'
import { useContext, useMemo } from 'react'
import { CompanyInfoContext } from 'src/context/company_info'
import { calculateMarkupPercentage } from 'src/utils/helper'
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

    const studPriceData: any = detailData || {}

    const diamond_price = studPriceData?.side_diamond_price + studPriceData?.center_dia_price

    const sideDiamondPriceWithOutMargin = studPriceData?.all_diamonds?.map((t: any) => t?.without_margin_price).reduce((a: any, b: any) => a + b, 0)

    const diamond_price_without_margin = sideDiamondPriceWithOutMargin + studPriceData?.center_dia_price_without_margin

    const sideDiamondPriceWithOutTariff = studPriceData?.all_diamonds?.map((t: any) => t?.without_tariff_price).reduce((a: any, b: any) => a + b, 0)


    const diamond_price_without_tariff = sideDiamondPriceWithOutTariff + studPriceData?.center_dia_stone_price_without_tariff

    const sideStoneArray = studPriceData?.all_diamonds || []

    const centerDiamond = {
        "id": studPriceData?.center_stone_id,
        "price": studPriceData?.center_dia_price,
        "stone": studPriceData?.stone || '',
        "margin_detail": studPriceData?.center_dia_margin_detail,
        "dia_cts": null,
        "dia_size": null,
        "group_id": null,
        "count": 1,
        "weight": studPriceData?.center_dia_wt_value,
        "diamond_cut": studPriceData?.diamond_cut || null,
        "stone_price": studPriceData?.center_dia_price_without_margin,
        "shape_name": studPriceData?.center_dia_shape_name,
        "diamond_color": studPriceData?.diamond_color || null,
        "diamond_cut_id": null,
        "diamond_clarity": studPriceData?.diamond_clarity || null,
        "diamond_mm_size": null,
        "stone_sort_code": studPriceData?.center_stone_sort_code,
        "per_stone_weight": studPriceData?.center_dia_wt_value,
        "diamond_Diamond_cut": studPriceData?.center_Diamond_cut,
        "without_margin_price": studPriceData?.center_dia_price_without_margin,
        "Diamond_shape_sort_code": null,
        "type": "Center"
    };

    const combinedStoneArray = sideStoneArray ? [centerDiamond, ...sideStoneArray] : [centerDiamond];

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
                            <Typography variant="h6" sx={{ fontFamily: 'Cinzel, serif', fontWeight: 900, textTransform: 'uppercase', mt: 0.5 }}>{detailData?.name}</Typography>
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

                    <Grid container spacing={2} sx={{ mb: 5, alignItems: 'stretch' }}>
                        {/* Gold reference */}
                        <Grid item xs={6} sx={{ display: 'flex' }}>
                            <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                    <Lock fontSize="small" color="disabled" />
                                    <Typography variant="overline" sx={{ fontWeight: 800 }}>Metal Price Reference</Typography>
                                </Box>
                                <Grid container spacing={2} sx={{ flexGrow: 1, height: '100%' }}>
                                    {(() => {
                                        // Check if all metals are Gold, Platinum, or Silver
                                        const metalsArr = detailData?.metal_master_data?.filter((t: any) => t?.id === Number(detailData?.metal_id)) || [];

                                        const allMetalType = (type: string) => metalsArr.find(
                                            (item: any) => item && item.name && item.name.toLowerCase() === type
                                        );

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
                                            <Grid item xs={12} key={metal.id} sx={{ display: 'flex', flexGrow: 1 }}>
                                                <Paper
                                                    sx={{
                                                        p: 0,
                                                        borderRadius: '6px',
                                                        minHeight: 60,
                                                        width: '100%',
                                                        height: '100%',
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
                        </Grid>

                        {/* Metal Components – compact style */}
                        <Grid item xs={6} sx={{ display: 'flex' }}>
                            <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%', height: '100%' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                                    <Settings fontSize="small" color="disabled" />
                                    <Typography variant="overline" sx={{ fontWeight: 800, fontSize: 10 }}>Metal Component Details</Typography>
                                </Box>
                                <Grid container spacing={2} sx={{ flexGrow: 1, height: '100%' }}>
                                    {(() => {
                                        const metalDetails: [string, string][] = [
                                            ["Style No", detailData?.style_no ?? "-"],
                                            ["Karat", detailData?.karat_name ? `${detailData?.karat_name} K` : "-"],
                                            ["Metal", detailData?.metal_master_data?.find((item: any) => item.id === Number(detailData?.metal_id))?.name ?? "-"],
                                            ["Metal weight", detailData?.metal_wt ? `${Number(detailData?.metal_wt).toFixed(3)} gm` : "-"],
                                            ["Metal price", detailData?.metal_price_without_margin ? `${companyInfo?.default_currency?.symbol} ${Number(detailData.metal_price_without_margin)?.toFixed(2)}` : "-"]
                                        ]

                                        return (
                                            <Grid item xs={12} sx={{ display: 'flex', flexGrow: 1 }}>
                                                <Paper
                                                    variant="outlined"
                                                    sx={{
                                                        p: 1.5,
                                                        borderRadius: '6px',
                                                        width: '100%',
                                                        height: '100%',
                                                        minHeight: 0,
                                                    }}
                                                >
                                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                                        {metalDetails.map(([label, value], i) => (
                                                            <Box
                                                                key={i}
                                                                sx={{
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'space-between',
                                                                    width: '100%',
                                                                }}
                                                            >
                                                                <Typography sx={{ color: 'gray', fontWeight: 500, fontSize: '12px', width: '50%' }}>
                                                                    {label}
                                                                </Typography>
                                                                <Typography sx={{ fontSize: '12px', color: 'gray', textAlign: 'center' }}>
                                                                    :
                                                                </Typography>
                                                                <Typography sx={{ fontWeight: 600, fontSize: '12px', width: '50%' }}>
                                                                    {value}
                                                                </Typography>
                                                            </Box>
                                                        ))}
                                                    </Box>
                                                </Paper>
                                            </Grid>
                                        )
                                    })()}
                                </Grid>
                            </Box>
                        </Grid>
                    </Grid>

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
                                    {combinedStoneArray?.length > 0 ? (
                                        combinedStoneArray?.map((row: any, idx: number) => {
                                            return (
                                                <TableRow key={idx} hover>
                                                    <TableCell sx={{ fontSize: '0.78rem', fontWeight: row.type === 'Center' ? 700 : 400 }}>
                                                        {studPriceData?.stone} <small style={{ color: '#777' }}>({row.type || "Side"})</small>
                                                    </TableCell>
                                                    <TableCell sx={{ fontSize: '0.78rem' }}>{row.shape_name || '-'}</TableCell>
                                                    <TableCell align="center" sx={{ fontSize: '0.78rem' }}>{row.dia_count || 1}</TableCell>
                                                    <TableCell align="right" sx={{ fontSize: '0.78rem' }}>
                                                        {row?.weight ? `${Number(row?.weight * row?.count).toFixed(3)} ct` : '-'}
                                                    </TableCell>
                                                    <TableCell align="right" sx={{ fontSize: '0.78rem', fontWeight: 700 }}>
                                                        {companyInfo?.default_currency?.symbol}
                                                        {Number(row.price || 0).toFixed(2)}
                                                    </TableCell>
                                                    <TableCell align="right" sx={{ fontSize: '0.78rem' }}>
                                                        {row?.margin_detail && row?.margin_detail?.margin_value
                                                            ? `${row?.margin_detail?.margin_type === 'percentage' ? '%' : companyInfo?.default_currency?.symbol} ${row?.margin_detail?.margin_value} `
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

                    {/* Pricing comparison – two columns style from new code */}
                    <Box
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
                                            value={`${companyInfo?.default_currency?.symbol}${Number((studPriceData?.metal_price_without_tariff_price ?? studPriceData?.total_metal_price_withOut_tariff) || 0).toFixed(2)}`}
                                        />
                                        <PricingRow
                                            label='Labour'
                                            value={`${companyInfo?.default_currency?.symbol}${Number((studPriceData?.labour_charge_without_tariff ?? studPriceData?.total_labour_charge_withOut_tariff) || 0).toFixed(2)}`}
                                        />
                                        <PricingRow
                                            label='Other Charges'
                                            value={`${companyInfo?.default_currency?.symbol}${Number((studPriceData?.other_charge_without_tariff ?? studPriceData?.total_other_charge_withOut_tariff) || 0).toFixed(2)}`}
                                        />
                                        <PricingRow
                                            label='Duty'
                                            value={(() => {
                                                const metal = Number(studPriceData?.metal_price_without_tariff_price ?? studPriceData?.total_metal_price_withOut_tariff) || 0
                                                const diamond = Number(diamond_price_without_tariff) || 0
                                                const labour = Number(studPriceData?.labour_charge_without_tariff ?? studPriceData?.total_labour_charge_withOut_tariff) || 0
                                                const other = Number(studPriceData?.other_charge_without_tariff ?? studPriceData?.total_other_charge_withOut_tariff) || 0
                                                const tariff = Number(studPriceData?.tariff_percentage) || 0
                                                const base = metal + diamond + labour + other
                                                const value = ((base * tariff) / 100).toFixed(2)

                                                return `${companyInfo?.default_currency?.symbol}${value} ` + `(${tariff}%)`
                                            })()}
                                            valueColor='gray'
                                        />
                                        <Grid item xs={12}><Divider sx={{ my: 0.5 }} /></Grid>
                                        <PricingRow
                                            label='= Landed Cost'
                                            value={`${companyInfo?.default_currency?.symbol}${(studPriceData?.total_price_with_out_margin ?? studPriceData?.final_price_with_out_margin) || 0}`}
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
                                            value={`${companyInfo?.default_currency?.symbol}${Number((Number(studPriceData?.metal_price ?? studPriceData?.total_metal_price) || 0) - (Number(studPriceData?.metal_price_without_margin ?? studPriceData?.total_metal_price_without_margin) || 0)).toFixed(2)} (${calculateMarkupPercentage(studPriceData?.metal_price ?? studPriceData?.total_metal_price, studPriceData?.metal_price_without_margin ?? studPriceData?.total_metal_price_without_margin)})`}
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
                                                const margin = studPriceData?.product_margin_detail || studPriceData?.product_margin_details
                                                if (!margin) return `${companyInfo?.default_currency?.symbol}0.00`
                                                if (margin?.margin_type === 'flat') {
                                                    return `${companyInfo?.default_currency?.symbol}${Number((margin?.margin_price ?? margin?.price_after_margin) || 0).toFixed(2)}`
                                                }
                                                if (margin?.margin_type === 'percentage') {
                                                    return `${companyInfo?.default_currency?.symbol}${Number((margin?.margin_price ?? margin?.price_after_margin) || 0).toFixed(2)} (${margin?.margin_value || 0}%)`
                                                }

                                                return `${companyInfo?.default_currency?.symbol}0.00`
                                            })()}
                                        />
                                    </Grid>

                                    <Typography fontWeight={700} sx={{ fontSize: 10, color: 'text.primary', mt: 1.2, mb: 0.8 }}>Retail Calculation</Typography>
                                    <Grid container spacing={0.6}>
                                        <PricingRow
                                            label='Subtotal (Landed Cost + Margin)'
                                            value={`${companyInfo?.default_currency?.symbol}${(studPriceData?.total_price ?? studPriceData?.final_price) || 0}`}
                                        />
                                        <PricingRow
                                            label='Rounding Adjustment'
                                            value={`${companyInfo?.default_currency?.symbol}${studPriceData?.rounding_adjustment || 0}`}
                                            valueColor='gray'
                                        />
                                    </Grid>

                                    <Box sx={{ mt: 1.2, p: 2,  bgcolor: '#f0fdf4', borderRadius: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <Typography sx={{ fontSize: 10, fontWeight: 700 }}>Final Retail Price</Typography>
                                        <Typography className='final-price' sx={{ fontSize: 14, fontWeight: 800 }}>
                                            {companyInfo?.default_currency?.symbol}{(studPriceData?.total_price ?? studPriceData?.final_price) || 0}
                                        </Typography>
                                    </Box>
                                </Paper>
                            </Grid>
                        </Grid>
                    </Box>

                    {/* Optional watermark / decoration */}
                    <Box
                        sx={{
                            position: 'absolute',
                            bottom: '20mm',
                            right: '20mm',
                            opacity: 0.04,
                            pointerEvents: 'none',
                            fontSize: '120px',
                            color: '#1976d2'
                        }}
                    >
                        <Diamond />
                    </Box>
                </Paper>
            </Box>
        </Box>
    )
}

export default ConfigDetailsPage
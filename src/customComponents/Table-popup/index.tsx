import React, { useContext, useEffect, useState } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import IconButton from '@mui/material/IconButton'
import Divider from '@mui/material/Divider'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Chip from '@mui/material/Chip'
import Button from '@mui/material/Button'
import moment from 'moment'
import { Label16SemiBold, Label14SemiBold, Label12Regular, Label14Medium } from '../../componets/typography'
import { Icon } from '@iconify/react'
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Container,
  Box as MuiBox,
  Card,
  CardContent,
  TableHead,
  Paper,
  Tabs,
  Tab,
  Divider as MuiDivider,
  Stack,
  Tooltip,
  Grid
} from '@mui/material'
import { CompanyInfoContext } from 'src/context/company_info'
import { calculateMarkupPercentage } from 'src/utils/helper'
import { ProductType } from 'src/data/enum'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import WebButton from 'src/componets/Button'
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import { PricingRow } from 'src/utils/PricingRow'
import { CircularProgress } from '@mui/material'
import { CONFIG_DROP_DOWN_LIST, GET_ORDER_PRODUCT_LIST_DETAIL, GET_PRODUCT_LIST_DETAIL } from 'src/services/AdminServices'

interface TablePopupDialogProps {
  open: boolean
  onClose: () => void
  selectedRowData?: any
  isDetailsPopupOpen?: boolean
  LogsActivityType?: Record<string, string>
  LogsType?: Record<string, string>
  modelType: string
  selctedMetal?: any
  selctedImage?: any
  page?: string
}

interface PricingUIProps {
  currency?: string
  isConfigUpdating?: boolean
  priceData: any
  targetData: any
  diamondData: any[]
  defaultCurrency?: string
  selctedMetal?: any
  selctedImage?: any
  selectedRowData?: any
  configDropDownData: any
  selectedStone: any
  selectedColorClarity: any
  selectedCut: any
  setSelectedStone: (v: any) => void
  setSelectedColorClarity: (v: any) => void
  setSelectedCut: (v: any) => void
  fetchDetailWithConfig: (productId: string | number, stone: any, colorClarity: any, cut: any, is3dProduct: any) => void
  companyInfo: any
  imageBaseUrl: any
}

// Hoisted to module scope so its identity is stable across parent re-renders —
// keeping it as an inline component inside TablePopupDialog caused React to
// remount it (and reset selectedMetal/activeTab) on every parent state change.
const PricingUI: React.FC<PricingUIProps> = ({
  currency = '$',
  isConfigUpdating = false,
  priceData,
  targetData,
  diamondData,
  defaultCurrency,
  selctedMetal,
  selctedImage,
  selectedRowData,
  configDropDownData,
  selectedStone,
  selectedColorClarity,
  selectedCut,
  setSelectedStone,
  setSelectedColorClarity,
  setSelectedCut,
  fetchDetailWithConfig,
  companyInfo,
  imageBaseUrl
}) => {
  // pick a sensible default tab: the first metal key we have
  const priceKeys = Object.keys(priceData)
  const initialSelected = priceKeys.length > 0 ? priceKeys[0] : 'platinum'
  const [selectedMetal, setSelectedMetal] = useState<any>(initialSelected)

  const currentData = priceData[selectedMetal] || {
    sku: targetData?.sku || '-',
    name: targetData?.name || '-',
    metalType: '',
    metalLockPrice: 0,
    costing: { landedCost: 0, dutyAndTariff: 0, labour: 0, settingCost: 0 },
    margins: { diamondMarginAmount: 0, metalMarginAmount: 0, diamondMarginPercent: 0, metalMarginPercent: 0 },
    retail: { roundingAdjustment: 0, finalPrice: 0 }
  }

  const showDiamondMargin =
    currentData?.chooseSettingProduct === ProductType?.WithChooseSettingProduct
      ? (currentData?.productType === ProductType?.catalogProduct || currentData?.productType === ProductType?.NormalProduct)
      : currentData?.chooseSettingProduct === ProductType?.WithoutChooseSettingProduct
        ? (currentData?.productType === ProductType?.NormalProduct || currentData?.productType === ProductType?.catalogProduct)
        : true;

  const totalCostPrice = currentData?.totalCostPrice || 0

  const fmt = (val: number | string) => {
    const n = typeof val === 'string' ? parseFloat(val.replace(/,/g, '')) : Number(val)
    if (Number.isNaN(n)) return `${currency}0.00`

    return `${currency}${n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  // active view tab: 'price' | 'specs'
  const [activeTab, setActiveTab] = useState<'price' | 'specs'>('price')

  const handleViewTabChange = (event: React.SyntheticEvent, newValue: string) => {
    setActiveTab(newValue === 'specs' ? 'specs' : 'price')
  }

  function formatMetalName(name: any) {
    return name
      .replace(/([a-zA-Z]+)(\d+)/, '$2KT $1') // Move number before text and add "KT"
      .toUpperCase(); // Capitalize everything
  }

  // prepare metal keys in a deterministic order (gold with karat first, then others alphabetically)
  const sortedMetalKeys = Object.keys(priceData).sort((a, b) => {
    const isGoldA = a.startsWith('gold')
    const isGoldB = b.startsWith('gold')
    if (isGoldA && isGoldB) {
      // compare numeric part if present
      const numA = parseInt(a.replace(/[^0-9]/g, '') || '0', 10)
      const numB = parseInt(b.replace(/[^0-9]/g, '') || '0', 10)

      return numA - numB
    }
    if (isGoldA) return -1
    if (isGoldB) return 1

    return a.localeCompare(b)
  })

  useEffect(() => {
    const preselectedMetal = sortedMetalKeys.find((item: any) => item.includes(String(selctedMetal)?.toLowerCase()))
    if (preselectedMetal) {
      setSelectedMetal(preselectedMetal)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selctedMetal])

  // if the currently selected metal is no longer available in the refreshed
  // price data (e.g. config change removed that metal), fall back to the first
  // available option instead of silently showing stale/empty data
  useEffect(() => {
    if (sortedMetalKeys.length === 0) return
    if (!sortedMetalKeys.includes(selectedMetal)) {
      setSelectedMetal(sortedMetalKeys[0])
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortedMetalKeys.join('|')])

  const metalData = priceData[selectedMetal] || {}

  const handleDownloadPDF = async () => {
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    // --- 1. HEADER & LOGO ---
    const logoPath = companyInfo?.favicon_image_path || companyInfo?.dark_image_path;
    if (logoPath) {
      try {
        const response = await fetch(`/api/proxy-image?url=${encodeURIComponent(imageBaseUrl + logoPath)}`);
        const blob = await response.blob();
        const logoImg = new Image();
        const objectUrl = URL.createObjectURL(blob);

        await new Promise((resolve) => {
          logoImg.onload = resolve;
          logoImg.src = objectUrl;
        });

        const canvas = document.createElement('canvas');
        canvas.width = logoImg.width;
        canvas.height = logoImg.height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(logoImg, 0, 0);
          const imgData = canvas.toDataURL('image/png');

          const logoWidth = 22;
          const logoHeight = 22;
          const logoX = pageWidth - logoWidth - 15;
          const logoY = 10;

          pdf.addImage(imgData, 'PNG', logoX, logoY, logoWidth, logoHeight);
        }
        URL.revokeObjectURL(objectUrl);
      } catch (e) { console.error(e); }
    }

    // Company Name
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(20, 40, 75);
    pdf.text(companyInfo?.company_name || 'TCC', 15, 15);

    // Metadata Block
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(170, 170, 170);
    const metaY = 27;
    pdf.text('SKU:', 15, metaY);
    pdf.text('Date:', 15, metaY + 4);
    pdf.text('Collection:', 15, metaY + 8);

    pdf.setTextColor(0);
    pdf.setFont('helvetica', 'bold');
    pdf.text(currentData?.sku || '-', 35, metaY);
    pdf.text(new Date().toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' }), 35, metaY + 4);
    pdf.text(currentData?.collection_name || 'Eternal Radiance', 35, metaY + 8);

    // --- PRODUCT SPECIFICATION REPORT ---
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'bold');
    const titleY = 48;
    pdf.text('PRODUCT SPECIFICATION', pageWidth / 2, titleY, { align: 'center' });

    pdf.setDrawColor(50);
    pdf.setLineWidth(0.4);
    pdf.line(pageWidth / 2 - 15, titleY + 4, pageWidth / 2 + 15, titleY + 4);

    // --- 2. COST & RETAIL CALCULATION ---
    let yPosition = 67;
    const colWidth = 80;

    pdf.setFontSize(9.5);
    pdf.setTextColor(100);
    pdf.text('COST CALCULATION', 15, yPosition);
    pdf.text('RETAIL CALCULATION', 110, yPosition);
    pdf.setDrawColor(235);
    pdf.line(15, yPosition + 2, 15 + colWidth, yPosition + 2);
    pdf.line(110, yPosition + 2, 110 + colWidth, yPosition + 2);

    yPosition += 10;
    pdf.setFontSize(8.5);

    const drawRow = (label:string, value:string, x:number, y:number) => {
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(150);
      pdf.text(label, x, y);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(0);
      pdf.text(value, x + colWidth, y, { align: 'right' });
    };

    drawRow('Total Diamond Cost', fmt(currentData?.costing?.landedCost), 15, yPosition);
    drawRow('Total Setting Cost', fmt(currentData?.costing?.settingCost), 15, yPosition + 6);
    drawRow('Labour & Casting', fmt(currentData?.costing?.labour), 15, yPosition + 12);
    drawRow('Duty / Import', '$0.00', 15, yPosition + 18);

    drawRow(`+ Diamond Margin (${currentData?.margins?.diamondMarginPercent || '0%'})`, fmt(currentData?.margins?.diamondMarginAmount), 110, yPosition);
    drawRow(`+ Metal Margin (${currentData?.margins?.metalMarginPercent || '0%'})`, fmt(currentData?.margins?.metalMarginAmount), 110, yPosition + 6);
    drawRow('+ Product Margin', fmt(currentData?.product_margin_price || 0), 110, yPosition + 12);
    drawRow('Rounding Adj.', '$0.00', 110, yPosition + 18);

    // Totals & Green Box
    yPosition += 30;
    pdf.setFontSize(7.5);
    pdf.setFont('helvetica', 'bold');
    pdf.setTextColor(0);
    pdf.text('LANDED COST', 15, yPosition);
    pdf.text(fmt(totalCostPrice), 15 + colWidth, yPosition, { align: 'right' });

    // FINAL RETAIL PRICE BOX
    pdf.setFillColor(235, 252, 245);
    pdf.rect(110, yPosition - 7, colWidth + 5, 12, 'F');
    pdf.setTextColor(40, 120, 80);
    pdf.setFontSize(7.5);
    pdf.text('FINAL RETAIL PRICE', 113, yPosition);
    pdf.setFontSize(13);
    pdf.text(fmt(currentData?.totalPrice), 110 + colWidth + 2, yPosition + 1, { align: 'right' });

    // --- 3. PHYSICAL & METAL SPECIFICATIONS ---
    yPosition += 20;
    pdf.setFontSize(9.5);
    pdf.setTextColor(100);
    pdf.setFont('helvetica', 'bold');
    pdf.text('PHYSICAL & METAL SPECIFICATIONS', 15, yPosition);
    pdf.setDrawColor(235);
    pdf.line(15, yPosition + 2, pageWidth - 15, yPosition + 2);

    yPosition += 10;
    const specItems = [
      ['Metal Karat:', `${metalData?.metalType || '-'}`, 'Metal Weight:', `${metalData?.metalWeight || '-'} g`],
    ];

    specItems.forEach((row, i) => {
      pdf.setFont('helvetica', 'normal'); pdf.setTextColor(160); pdf.setFontSize(8.5);
      pdf.text(row[0], 15, yPosition + (i * 7));
      pdf.text(row[2], 110, yPosition + (i * 7));
      pdf.setFont('helvetica', 'bold'); pdf.setTextColor(0);
      pdf.text(row[1], 50, yPosition + (i * 7));
      pdf.text(row[3], pageWidth - 15, yPosition + (i * 7), { align: 'right' });
    });

    // --- 4. STONE SPECIFICATIONS ---
    yPosition += 15;
    pdf.setFontSize(9.5);
    pdf.setTextColor(100);
    pdf.setFont('helvetica', 'bold');
    pdf.text('STONE SPECIFICATIONS', 15, yPosition);
    pdf.line(15, yPosition + 2, pageWidth - 15, yPosition + 2);

    const diamondRows = diamondData.map((d:any) => [
      `${d?.type || ''} Stone`, d.shape || '-', d.color || '-', d.clarity || '-', d.cuts || '-', d.count || '-',
      (d.total_weight_ct || 0).toFixed(3), 'IGI-Ex', fmt(d.stone_price_with_margin)
    ]);

    autoTable(pdf, {
      startY: yPosition + 8,
      head: [['TYPE', 'SHAPE', 'COLOR', 'CLARITY', 'CUT', 'QTY', 'WT(CT)', 'LAB', 'TOTAL (IN)']],
      body: diamondRows,
      theme: 'plain',
      headStyles: {
        fontSize: 7.5,
        textColor: [150, 150, 150],
        fontStyle: 'bold',
        cellPadding: { top: 2, bottom: 4 },
        halign: 'left'
      },
      styles: {
        fontSize: 8.5,
        cellPadding: 2.5,
        valign: 'middle',
        halign: 'left'
      },
      columnStyles: {
        0: { halign: 'left' },
        1: { halign: 'left' },
        2: { halign: 'left' },
        3: { halign: 'left' },
        4: { halign: 'left' },
        5: { halign: 'left' },
        6: { halign: 'left' },
        7: { halign: 'left' },
        8: { halign: 'left', fontStyle: 'bold' }
      },
      didParseCell: (data: any) => {
        if (data.section === 'head') {
          data.cell.styles.lineWidth = { top: 0, right: 0, bottom: 0.2, left: 0 }
          data.cell.styles.lineColor = [0, 0, 0]
        }
      },

    });

    // --- 5. LEGAL NOTICE ---
    const noticeTitle = 'LEGAL NOTICE'
    const noticeText =
      'This document serves as a technical specification sheet and price breakdown for internal and client reference. It is not a legal appraisal. Weights and measurements are approximate. Valuation is based on current market metal prices and diamond indices at the date of issuance. Unauthorized reproduction is prohibited.'

    const lastTableY = (pdf as any).lastAutoTable?.finalY || (yPosition + 8)
    const noticeX = 15
    const noticeWidth = pageWidth - 30
    const noticePadding = 6
    const noticeStartY = lastTableY + 12

    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(8)
    const noticeLines = pdf.splitTextToSize(noticeText, noticeWidth - noticePadding * 2)
    const noticeHeight = noticePadding + 5 + 3 + noticeLines.length * 4 + noticePadding

    let noticeY = noticeStartY
    if (noticeY + noticeHeight > pageHeight - 12) {
      pdf.addPage()
      noticeY = 20
    }

    pdf.setFillColor(247, 248, 250)
    pdf.setDrawColor(225, 228, 232)
    pdf.setLineWidth(0.2)
    pdf.rect(noticeX, noticeY, noticeWidth, noticeHeight, 'FD')

    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(8.5)
    pdf.setTextColor(80, 88, 102)
    pdf.text(noticeTitle, noticeX + noticePadding, noticeY + noticePadding + 2)

    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(8)
    pdf.setTextColor(120, 130, 145)
    pdf.text(noticeLines, noticeX + noticePadding, noticeY + noticePadding + 9)

    pdf.save(`${currentData?.sku || 'Product'}_Report.pdf`);
  };

  const preSelectedImage = selctedImage || targetData?.image_path

  return (
    <Container sx={{ bgcolor: 'grey.20', p: { xs: 2, sm: 4 }, minHeight: '100%' }}>
      <MuiBox sx={{ maxWidth: '1100px', mx: 'auto' }}>
        <Stack spacing={3}>
          {/* Top header: left image area and right details */}
          <MuiBox sx={{ display: 'flex', gap: 3, alignItems: 'flex-start', pb: 2, borderBottom: 1, borderColor: 'divider' }}>
            {/* Left: image/placeholder */}
            <MuiBox sx={{ width: 300, height: 300, bgcolor: 'grey.200', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
              <img
                src={imageBaseUrl + preSelectedImage}
                alt={preSelectedImage || targetData?.sku || 'product image'}
                style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
              />
            </MuiBox>

            {/* Right: details */}
            <MuiBox sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              {/* Top area: title and inline actions */}
              <MuiBox sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <Typography variant="h4" component="h1" fontWeight="bold">{currentData?.name}</Typography>
                  <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 0.5 }}>SKU: {currentData?.sku}</Typography>

                  <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'center' }}>{targetData?.created_date ? moment(targetData.created_date).format('MM-DD-YYYY') : ''}</Typography>
                  </Stack>

                  {/* Metal configuration buttons (render from priceData keys) */}
                  <Stack direction="row" spacing={1} rowGap={3} sx={{ mt: 3, flexWrap: 'wrap' }}>
                    {sortedMetalKeys.length === 0 ? (
                      <Chip label="Default" sx={{ my: 1 }} />
                    ) : (
                      sortedMetalKeys.map((key) => (
                        <Button
                          key={key}
                          size="small"

                          variant={selectedMetal === key ? 'contained' : 'outlined'}
                          onClick={() => {
                            setSelectedMetal(key)
                            setActiveTab('price')
                          }}
                          sx={{ display: key === "undefined" ? 'none' : 'inline-flex', borderRadius: '10px', textTransform: 'none', px: 2, gap: 1 }}
                        >
                          {formatMetalName(key)}
                        </Button>
                      ))
                    )}
                  </Stack>

                  {/* Config option selectors: Stone Type, Color & Clarity, Cut */}
                  {configDropDownData && (
                    <Stack spacing={2} sx={{ mt: 3 }}>
                      {/* Stone Type */}
                      {configDropDownData?.stone_type_list?.length > 0 && (
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ flexWrap: 'wrap', gap: 1 }}>
                          <Typography variant="caption" color="text.secondary" sx={{ minWidth: 90 }}>Stone Type:</Typography>
                          {configDropDownData.stone_type_list.map((stone: any) => (
                            <Button
                              key={stone.value}
                              size="small"
                              disabled={isConfigUpdating}
                              variant={selectedStone?.value === stone.value ? 'contained' : 'outlined'}
                              onClick={() => {
                                setSelectedStone(stone)
                                fetchDetailWithConfig(selectedRowData?.id, stone, selectedColorClarity, selectedCut, selectedRowData?.is_3d_product)
                              }}
                              sx={{ borderRadius: '10px', textTransform: 'none', px: 2 }}
                            >
                              {stone.diamond_name}
                            </Button>
                          ))}
                        </Stack>
                      )}

                      {/* Diamond Color & Clarity — only for product_type 1 or 3 */}
                      {(targetData?.product_type === 1 || targetData?.product_type === 3) && configDropDownData?.colorClarityList?.length > 0 && (
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ flexWrap: 'wrap', gap: 1 }}>
                          <Typography variant="caption" color="text.secondary" sx={{ minWidth: 90 }}>Color & Clarity:</Typography>
                          {configDropDownData.colorClarityList.map((cc: any) => (
                            <Button
                              key={`${cc.id_color}-${cc.id_clarity}`}
                              size="small"
                              disabled={isConfigUpdating}
                              variant={selectedColorClarity?.id_color === cc.id_color && selectedColorClarity?.id_clarity === cc.id_clarity ? 'contained' : 'outlined'}
                              onClick={() => {
                                setSelectedColorClarity(cc)
                                fetchDetailWithConfig(selectedRowData?.id, selectedStone, cc, selectedCut, selectedRowData?.is_3d_product)
                              }}
                              sx={{ borderRadius: '10px', textTransform: 'none', px: 2 }}
                            >
                              {cc.color_name} / {cc.clarity_name}
                            </Button>
                          ))}
                        </Stack>
                      )}

                      {/* Diamond Cut */}
                      {configDropDownData?.cutsList?.length > 0 && (
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ flexWrap: 'wrap', gap: 1 }}>
                          <Typography variant="caption" color="text.secondary" sx={{ minWidth: 90 }}>Diamond Cut:</Typography>
                          {configDropDownData.cutsList.map((cut: any) => (
                            <Button
                              key={cut.id}
                              size="small"
                              disabled={isConfigUpdating}
                              variant={selectedCut?.id === cut.id ? 'contained' : 'outlined'}
                              onClick={() => {
                                setSelectedCut(cut)
                                fetchDetailWithConfig(selectedRowData?.id, selectedStone, selectedColorClarity, cut, selectedRowData?.is_3d_product)
                              }}
                              sx={{ borderRadius: '10px', textTransform: 'none', px: 2 }}
                            >
                              {cut.value}
                            </Button>
                          ))}
                        </Stack>
                      )}
                    </Stack>
                  )}
                </div>
              </MuiBox>

              {/* Right bottom: Final price (plain, no background) */}
              <Stack direction="row" spacing={2} justifyContent="flex-start" alignItems="center" sx={{ mt: 4, opacity: isConfigUpdating ? 0.5 : 1, transition: 'opacity 0.15s ease' }}>
                <MuiBox sx={{ minWidth: 220 }}>
                  <Typography variant="h4" fontWeight="bold" sx={{ fontFamily: 'monospace' }}>{fmt(currentData?.totalPrice)}</Typography>
                </MuiBox>
                {isConfigUpdating && <CircularProgress size={20} />}
              </Stack>
              {/* small specification summary table */}
              <MuiBox sx={{ mt: 6, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
                <Label14SemiBold>Total Metal Weight :-</Label14SemiBold>
                <Label14Medium>{currentData?.metalWeight ?? '-'} grams</Label14Medium>
              </MuiBox>
            </MuiBox>
          </MuiBox>

          {/* Tabs: Specifications / Price Breakdown */}
          <Card variant="elevation" sx={{ boxShadow: 3 }}>
            <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'stretch', sm: 'flex-end' }, borderBottom: 1, borderColor: 'divider', pb: { xs: 2, sm: 0 }, gap: { xs: 2, sm: 0 } }}>
                <Tabs value={activeTab} onChange={handleViewTabChange} aria-label="pricing tabs">
                  <Tab value={'price'} label="Price Breakdown" />
                  <Tab value={'specs'} label="Specifications" />
                </Tabs>
                <Box sx={{ pb: { sm: 1 } }}>
                  <WebButton startIcon={<Icon icon='material-symbols:download' fontSize='1.125rem' />} variant='contained' sx={{ '& svg': { mr: 2 }, width: { xs: '100%', sm: 'auto' } }} onClick={handleDownloadPDF} >
                    Download pdf
                  </WebButton>
                </Box>
              </Box>

              <MuiBox sx={{ mt: 3, opacity: isConfigUpdating ? 0.5 : 1, transition: 'opacity 0.15s ease', pointerEvents: isConfigUpdating ? 'none' : 'auto' }}>
                {activeTab === 'price' ? (
                  <Grid container spacing={4}>
                    {/* Ring Only Calculation */}
                    <Grid item xs={12} md={12}>
                      <Box>
                        {/* Cost Calculation */}
                        <Typography fontWeight={700} sx={{ fontSize: 15, color: 'text.primary', mb: 1.5 }}>Cost Calculation</Typography>
                        <Grid container spacing={1} alignItems="center">
                          <PricingRow
                            label="Total Diamond Cost"
                            value={fmt(currentData?.costing?.landedCost || 0.00)}
                            valueColor="gray"
                          />
                          <PricingRow
                            label="Total Setting Cost"
                            value={fmt(currentData?.costing?.settingCost || 0.00)}
                          />
                          <PricingRow
                            label="Labour"
                            value={fmt(currentData?.costing?.labour || 0.00)}
                          />
                          <PricingRow
                            label="Duty"
                            value={`${fmt(currentData?.costing?.dutyAndTariff || 0.00)} (${currentData?.costing?.tariff_percentage || 0}%)`}
                            valueColor="gray"
                          />
                          <Grid item xs={12}><Divider sx={{ my: 1 }} /></Grid>
                          <PricingRow
                            label="= Landed Cost"
                            value={fmt(totalCostPrice)}
                            isBold
                            color="text.primary"
                          />
                        </Grid>
                        {/* Margin Cost */}
                        <Typography fontWeight={700} sx={{ fontSize: 15, color: 'text.primary', mt: 3, mb: 1.5 }}>Margin Cost</Typography>
                        <Grid container spacing={1}>
                          {showDiamondMargin && (
                            <PricingRow
                              label="+ Diamond Margin"
                              value={`${fmt(currentData?.margins?.diamondMarginAmount || 0.00)} (${currentData?.margins?.diamondMarginPercent || '0%'})`}
                              valueColor="gray"
                            />
                          )}
                          {showDiamondMargin && (
                            <PricingRow
                              label="+ Metal Margin"
                              value={`${fmt(currentData?.margins?.metalMarginAmount || 0.00)} (${currentData?.margins?.metalMarginPercent || '0%'})`}
                            />
                          )}
                          <PricingRow
                            label={
                              <>
                                + Product Margin
                                <Tooltip title="Once the metal margin and diamond margin are applied, the product margin is then added on top of the total price">
                                  <IconButton size="small">
                                    <Icon icon="mdi:information-outline" />
                                  </IconButton>
                                </Tooltip>
                              </>
                            }
                            value={`${fmt(currentData?.product_margin_price || 0)}${currentData?.product_margin_type === 'percentage' ? ` (${currentData?.product_margin_percent || 0}%)` : ''}`}
                          />
                        </Grid>
                        {/* Retail Price */}
                        <Typography fontWeight={700} sx={{ fontSize: 15, color: 'text.primary', mt: 3, mb: 1.5 }}>Retail Calculation</Typography>
                        <Grid container spacing={1}>
                          <PricingRow
                            label="Subtotal (Landed Cost + Margin)"
                            value={fmt(currentData?.totalPrice - (currentData?.retail?.roundingAdjustment || 0))}
                          />
                          <PricingRow
                            label="Rounding Adjustment"
                            value={fmt(currentData?.retail?.roundingAdjustment)}
                            valueColor="gray"
                          />
                        </Grid>
                        {/* Final Price Box */}
                        <Box sx={{ mt: 3, p: 2, bgcolor: '#f0fdf4', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <Typography sx={{ fontSize: 14, fontWeight: 700 }}>Final Retail Price</Typography>
                          <Typography sx={{ fontSize: 20, fontWeight: 800 }}>
                            {fmt(currentData?.totalPrice)}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>
                  </Grid>
                ) : (
                  <TableContainer component={Paper} variant="outlined">
                    <Table size="small">
                      <TableHead sx={{ bgcolor: 'grey.50' }}>
                        <TableRow>
                          {(() => {
                            const showPriceColumns = currentData?.productType === ProductType?.NormalProduct || currentData?.productType === ProductType?.catalogProduct;
                            const headers = showPriceColumns
                              ? ['Type', 'Shape', 'Color', 'Clarity', 'Cut', 'Count', 'Weight (CT)', 'Price/ct', 'Total Price (with Margin)', 'Total Price (without margin)']
                              : ['Type', 'Shape', 'Color', 'Clarity', 'Cut', 'Count', 'Weight (CT)'];
                            const colWidths = showPriceColumns
                              ? ["auto", "auto", "auto", "auto", "auto", "auto", "auto", "auto", "auto", "auto"]
                              : ["14.28%", "14.28%", "14.28%", "14.28%", "14.28%", "14.28%", "14.28%"];

                            return headers.map((h, idx) => (
                              <TableCell key={h} sx={!showPriceColumns ? { width: colWidths[idx] } : {}}><Typography variant="caption" fontWeight="bold">{h}</Typography></TableCell>
                            ));
                          })()}
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {diamondData.length === 0 && (
                          <TableRow>
                            <TableCell colSpan={currentData?.productType === ProductType?.NormalProduct || currentData?.productType === ProductType?.catalogProduct ? 10 : 7} sx={{ textAlign: 'center', py: 3, color: 'text.secondary' }}>No diamond entries</TableCell>
                          </TableRow>
                        )}

                        {diamondData.map((diamond: any, index: number) => {
                          const showPriceColumns = currentData?.productType === ProductType?.NormalProduct || currentData?.productType === ProductType?.catalogProduct;

                          return (
                            <TableRow key={index}>
                              <TableCell sx={!showPriceColumns ? { width: '14.28%' } : {}}>{diamond?.type || "-"}</TableCell>
                              <TableCell sx={!showPriceColumns ? { width: '14.28%' } : {}}>{diamond?.shape || "-"}</TableCell>
                              <TableCell sx={!showPriceColumns ? { width: '14.28%' } : {}}>{diamond?.color || "-"}</TableCell>
                              <TableCell sx={!showPriceColumns ? { width: '14.28%' } : {}}>{diamond?.clarity || "-"}</TableCell>
                              <TableCell sx={!showPriceColumns ? { width: '14.28%' } : {}}>{diamond?.cuts || "-"}</TableCell>
                              <TableCell sx={!showPriceColumns ? { width: '14.28%' } : {}}>{diamond?.count ?? "-"}</TableCell>
                              <TableCell sx={!showPriceColumns ? { width: '14.28%' } : {}}>{typeof diamond?.total_weight_ct === 'number' ? diamond.total_weight_ct.toFixed(3) : '-'}</TableCell>
                              {showPriceColumns && (
                                <>
                                  <TableCell>{defaultCurrency}{typeof diamond?.price_per_ct === 'number' ? diamond.price_per_ct.toFixed(3) : '-'}</TableCell>
                                  <TableCell>{defaultCurrency}{typeof diamond?.stone_price_with_margin === 'number' ? diamond.stone_price_with_margin.toFixed(3) : '-'}</TableCell>
                                  <TableCell>{defaultCurrency}{typeof diamond?.stone_price_without_margin === 'number' ? diamond.stone_price_without_margin.toFixed(3) : '-'}</TableCell>
                                </>
                              )}
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )}
              </MuiBox>
            </CardContent>
          </Card>
        </Stack>
      </MuiBox>
    </Container>
  )
}

const TablePopupDialog: React.FC<TablePopupDialogProps> = ({
  open,
  onClose,
  selectedRowData,
  LogsActivityType = {},
  LogsType = {},
  modelType,
  selctedMetal,
  selctedImage,
  page
}) => {

  const [detailData, setDetailData] = useState<any>(null)
  const [isLoadingDetails, setIsLoadingDetails] = useState(false)
  const [isConfigUpdating, setIsConfigUpdating] = useState(false)
  const [configDropDownData, setConfigDropDownData] = useState<any>(null)
  const [selectedStone, setSelectedStone] = useState<any>(null)
  const [selectedColorClarity, setSelectedColorClarity] = useState<any>(null)
  const [selectedCut, setSelectedCut] = useState<any>(null)

  const fetchDetailWithConfig = async (
    productId: string | number,
    stone: any,
    colorClarity: any,
    cut: any,
    is3dProduct: any
  ) => {
    setIsConfigUpdating(true)
    try {
      const params: Record<string, any> = {
        is_3d_product: is3dProduct ? 1 : 0,
        diamond_type: stone?.value || stone?.name || undefined,
        id_color: colorClarity?.id_color || undefined,
        id_clarity: colorClarity?.id_clarity || undefined,
        id_cut: cut?.id || undefined,
      }
      const res = await GET_PRODUCT_LIST_DETAIL(productId, params)
      if (res.code === 200 || res.code === '200') {
        setDetailData(res?.data)
      }
    } catch (error) {
      // keep existing detailData on error
    } finally {
      setIsConfigUpdating(false)
    }
  }

  useEffect(() => {
    if (open && selectedRowData?.id && modelType !== 'audit-log') {
      const fetchDetail = async () => {
        setIsLoadingDetails(true)
        try {
          let res
          if (page === "order-details") {
            res = await GET_ORDER_PRODUCT_LIST_DETAIL(selectedRowData.id)
          } else {
            res = await GET_PRODUCT_LIST_DETAIL(selectedRowData.id)
          }
          if (res.code === 200 || res.code === '200') {
            setDetailData(res?.data)
          } else {
            setDetailData(null)
          }
        } catch (error) {
          setDetailData(null)
        } finally {
          setIsLoadingDetails(false)
        }
      }

      const fetchConfigDropDown = async () => {
        try {
          const flag = selectedRowData?.is_3d_product ? 'is_hld=1' : 'is_single=1'
          const res = await CONFIG_DROP_DOWN_LIST(flag)
          if (res.code === 200 || res.code === '200') {
            const data = res.data
            const sortedArr = [...data?.stone_type_list].sort((a, b) => a.value - b.value);
            setConfigDropDownData({...data, stone_type_list: sortedArr})
            const defaultStone = sortedArr?.find((s: any) => s.is_diamond === 1) || sortedArr[0] || null
            const defaultCC = data?.colorClarityList?.[0] || null
            const defaultCut = data?.cutsList?.[0] || null
            setSelectedStone(defaultStone)
            setSelectedColorClarity(defaultCC)
            setSelectedCut(defaultCut)

            // Re-fetch pricing with default config selections
            fetchDetailWithConfig(selectedRowData.id, defaultStone, defaultCC, defaultCut, selectedRowData?.is_3d_product)
          }
        } catch (error) {
          setConfigDropDownData(null)
        }
      }

      fetchDetail()
      fetchConfigDropDown()
    } else {
      setDetailData(null)
      setConfigDropDownData(null)
      setSelectedStone(null)
      setSelectedColorClarity(null)
      setSelectedCut(null)
    }
  }, [open, selectedRowData?.id, modelType])

  const targetData = detailData || selectedRowData

  // defualt currency symbol
  const { companyInfo, } = useContext(CompanyInfoContext)

  const imageBaseUrl = companyInfo?.web_setting?.image_base_url

  // new response rendering of audit log ...
  const defaultCurrency = companyInfo?.default_currency?.symbol

  const renderChangeLogs = (data: any) => {
    const formatVal = (val: any) => {
      if (typeof val === 'boolean') return val ? 'true' : 'false'
      if (val === null || val === undefined) return '-'
      if (Array.isArray(val)) return JSON.stringify(val, null, 2)
      if (typeof val === 'object') return null

      let strVal = String(val)

      if (strVal.includes('<') && strVal.includes('>')) {
        strVal = strVal.replace(/<[^>]*>/g, '')
        strVal = strVal
          .replace(/&nbsp;/g, ' ')
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'")
        strVal = strVal.trim().replace(/\s+/g, ' ')
      }

      return strVal
    }

    return Object.entries(data || {}).map(([key, value]: [string, any]) => {
      if (value && typeof value === 'object' && 'oldValue' in value && 'newValue' in value) {
        const oldVal = formatVal(value.oldValue)
        const newVal = formatVal(value.newValue)

        return (
          <div
            key={key}
            style={{
              background: '#e2f0e9',
              marginBottom: '8px',
              padding: '8px',
              borderRadius: '4px'
            }}
          >
            <strong style={{ textTransform: 'capitalize' }}>{key}</strong>
            <span style={{ marginLeft: '6px', fontSize: '14px' }}>
              {value.oldValue != null ? `was changed from ${oldVal} to ` : 'set to '}
              <strong>{newVal}</strong>
            </span>
          </div>
        )
      }

      if (value && typeof value === 'object') {
        return (
          <div key={key} style={{ marginBottom: '8px' }}>
            <strong style={{ textTransform: 'capitalize' }}>{key}</strong>
            <div style={{ marginLeft: '16px' }}>{renderChangeLogs(value)}</div>
          </div>
        )
      }

      const formatted = formatVal(value)
      if (formatted !== null) {
        return (
          <div key={key} style={{ marginBottom: '6px', fontSize: '14px' }}>
            <strong style={{ textTransform: 'capitalize' }}>{key}</strong>: {formatted}
          </div>
        )
      }

      return null
    })
  }

  // --- Pricing UI (replaced product price details) ---
  const priceData: any = {};

  targetData?.quantity_details?.forEach((item: any) => {

    // normalize keys
    const metalKey =
      item?.metal?.toLowerCase() === "gold"
        ? `gold${item.karat ?? ""}` // gold14, gold18, etc.
        : item?.metal?.toLowerCase(); // silver, platinum

    // helper: safely parse numbers from strings (handles commas, nulls)
    const toNumber = (v: any) => {
      if (v === null || v === undefined || v === '') return 0
      const s = String(v).replace(/,/g, '')
      const n = parseFloat(s)

      return Number.isFinite(n) ? n?.toFixed(2) : 0
    }

    const metal_price_without_margin: any = toNumber(item?.metal_price_without_margin)
    const without_tariff_metal_price: any = toNumber(item?.metal_price_without_tariff)
    const without_tariff_diamond_price: any = toNumber(targetData?.total_diamond_price_without_tariff)
    const total_diamond_price: any = toNumber(targetData?.total_diamond_price)
    const labour_charge: any = toNumber(item?.labour_charge)
    const finding_charge:any = toNumber(targetData?.finding_charge)
    const making_charge: any = toNumber(targetData?.making_charge)
    const other_charge: any = toNumber(targetData?.other_charge)
    const metal_price: any = toNumber(item?.metal_price)
    const metal_rate: any = toNumber(item?.metal_rate)
    const labor_cost: any = Number(labour_charge) + Number(finding_charge) + Number(making_charge) + Number(other_charge)
    const product_margin_price = item?.product_margin_detail?.margin_type === "percentage"
      ? `${toNumber(item?.product_margin_detail?.margin_amount)} (${item?.product_margin_detail?.margin_value}%)`
      : `${defaultCurrency} ${toNumber(item?.product_margin_detail?.margin_amount)}` || '0.00'

    const total_price = toNumber(item?.final_product_price)
    const tariff_price = item?.tariff_tax;


    // compute diamond margin amount & percent (safe against zero/undefined)

    priceData[metalKey] = {
      sku: targetData?.sku,
      metalData: item,
      name: targetData?.name,
      metalType:
        item?.metal?.toLowerCase() === "gold"
          ? `${item.karat}K Gold`
          : item.metal,
      metalLockPrice: metal_rate,
      metalWeight: item.metal_weight,
      diamondSpecs: [], // you can replace with selectedRowData?.diamonds or similar
      costing: {
        landedCost: Number(without_tariff_diamond_price),
        settingCost: Number(without_tariff_metal_price),
        dutyAndTariff: tariff_price,
        tariff_percentage: targetData?.tariff_percentage || 0,
        labour: labor_cost,
      },
      totalPrice: total_price,
      totalCostPrice: toNumber(item?.total_price_without_margin),
      product_margin_price: product_margin_price,
      productType: targetData?.product_type,
      chooseSettingProduct: targetData?.is_choose_setting,
      margins: {
        metalMarginAmount: metal_price - metal_price_without_margin,
        metalMarginPercent: item.margin_detail?.margin_value ? `${item.margin_detail?.margin_value} ${item.margin_detail?.margin_type === 'percentage' ? '%' : 'Flat'}` : '0',
        diamondMarginAmount: Number(toNumber(targetData?.total_diamond_price_with_margin)) - Number(toNumber(targetData?.total_diamond_price)),
        diamondMarginPercent: calculateMarkupPercentage(toNumber(targetData?.total_diamond_price_with_margin), toNumber(targetData?.total_diamond_price)),
      },
      retail: {
        roundingAdjustment: 0,
        finalPrice: 0,
      },
    };
  });


  const diamondData = targetData?.diamonds || [];
  const ReferenceData = targetData?.referance_data;

  if (modelType !== 'audit-log') {
    // for product price details
    return (
      <Dialog
        open={open}
        onClose={onClose}
        maxWidth={false}
        fullWidth
        PaperProps={{
          sx: {
            boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
            width: '100%',
            maxWidth: '1000px',
            minWidth: { xs: '90vw', md: '1000px' }
          }
        }}
      >
        <DialogTitle
          sx={{
            borderBottom: '1px solid #e0e0e0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <Label16SemiBold>Product Price Details</Label16SemiBold>
          <IconButton onClick={onClose} sx={{ color: '#666' }}>
            <Icon icon='mdi:close' />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ minHeight: '300px', ...(isLoadingDetails && { display: 'flex', justifyContent: 'center', alignItems: 'center' }) }}>
          {isLoadingDetails ? (
            <CircularProgress />
          ) : (
            <PricingUI
              currency={defaultCurrency || '$'}
              isConfigUpdating={isConfigUpdating}
              priceData={priceData}
              targetData={targetData}
              diamondData={diamondData}
              defaultCurrency={defaultCurrency}
              selctedMetal={selctedMetal}
              selctedImage={selctedImage}
              selectedRowData={selectedRowData}
              configDropDownData={configDropDownData}
              selectedStone={selectedStone}
              selectedColorClarity={selectedColorClarity}
              selectedCut={selectedCut}
              setSelectedStone={setSelectedStone}
              setSelectedColorClarity={setSelectedColorClarity}
              setSelectedCut={setSelectedCut}
              fetchDetailWithConfig={fetchDetailWithConfig}
              companyInfo={companyInfo}
              imageBaseUrl={imageBaseUrl}
            />
          )}
        </DialogContent>
      </Dialog>
    )
  }

  // for audit log details
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={false}
      fullWidth
      PaperProps={{
        sx: {
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
          width: '100%',
          maxWidth: '1000px',
          minWidth: { xs: '90vw', md: '1000px' }
        }
      }}
    >
      <DialogTitle
        sx={{
          borderBottom: '1px solid #e0e0e0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        <Label16SemiBold>Change Logs Details</Label16SemiBold>
        <IconButton onClick={onClose} sx={{ color: '#666' }}>
          <Icon icon='mdi:close' />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pt: 3 }}>
        {selectedRowData && (
          <Box>
            <Box
              sx={{
                bgcolor: '#f6f8fa',
                borderRadius: 2,
                p: 3,
                mb: 8,
                display: 'flex',
                flexWrap: 'wrap',
                gap: 3,
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
              }}
            >
              <Box sx={{ minWidth: 150 }}>
                <Label14SemiBold sx={{ color: 'text.secondary', mb: 2 }}>Activity Type</Label14SemiBold>
                <Typography sx={{ color: 'text.primary', fontWeight: 500 }}>
                  {LogsActivityType[selectedRowData?.activity_type] || '-'}
                </Typography>
              </Box>
              <Box sx={{ minWidth: 250 }}>
                <Label14SemiBold sx={{ color: 'text.secondary', mb: 2 }}>User</Label14SemiBold>
                <Typography sx={{ color: 'text.primary', fontWeight: 500 }}>
                  {selectedRowData?.User?.username || '-'}
                </Typography>
              </Box>
              <Box sx={{ minWidth: 350 }}>
                <Label14SemiBold sx={{ color: 'text.secondary', mb: 2 }}>Log Type</Label14SemiBold>
                <Typography sx={{ color: 'text.primary', fontWeight: 500 }}>
                  {selectedRowData?.log_type || '-'}
                </Typography>
              </Box>
              <Box sx={{ minWidth: 100 }}>
                <Label14SemiBold sx={{ color: 'text.secondary', mb: 2 }}>Date</Label14SemiBold>
                <Typography sx={{ color: 'text.primary', fontWeight: 500 }}>
                  {selectedRowData?.created_date ? moment(selectedRowData.created_date).format('MM-DD-YYYY') : '-'}
                </Typography>
              </Box>

              <Box sx={{ minWidth: 100 }}>
                <Label14SemiBold sx={{ color: 'text.secondary', mb: 2 }}>Reference</Label14SemiBold>
                <Typography sx={{ color: 'text.primary', fontWeight: 500 }}>
                  {ReferenceData && typeof ReferenceData === 'object'
                    ? Object.entries(ReferenceData).map(([key, value]) => {
                        const formattedKey = key
                          .replace(/([A-Z])/g, ' $1')
                          .replace(/^./, str => str.toUpperCase())
                          .trim();

return (
                          <div key={key} style={{ marginBottom: '4px' }}>
                            <strong>{formattedKey}:</strong> {String(value)}
                          </div>
                        );
                      })
                    : ReferenceData || '-'
                  }
                </Typography>
              </Box>
            </Box>

            <Divider />
            <Label14SemiBold sx={{ mx: 3, my: 2 }}>The Following Changes Have Been Made:</Label14SemiBold>

            <div
              style={{
                padding: '12px',
                borderRadius: '6px',
                height: '400px',
                overflowY: 'auto'
              }}
            >
              {/* called component of rendering change logs */}
              <div>{renderChangeLogs(selectedRowData?.context)}</div>
            </div>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default TablePopupDialog

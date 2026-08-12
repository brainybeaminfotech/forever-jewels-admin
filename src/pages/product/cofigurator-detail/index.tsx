
// ** MUI Imports
import { Icon } from '@iconify/react'
import { Grid, Card, Typography, IconButton, Button, Box, Divider, Paper, Dialog, DialogTitle, DialogContent, CircularProgress, DialogContentText, DialogActions, Table, TableHead, TableRow, TableCell, TableBody, Tooltip, FormHelperText } from '@mui/material'
import dynamic from 'next/dynamic';
import Router, { useRouter } from 'next/router'
import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';

// import CanvasRenderComponent from 'src/@core/components/common/canvas-render';
import { appErrors } from 'src/AppConstants';
import WebButton from 'src/componets/Button';
import { CONFIG_DROP_DOWN_LIST, GET_CONFIG_SETTINGS_DETAIL, GET_CONFIGURATOR_DETAIL, RING_CONFIGURATOR_PRICE_FIND } from 'src/services/AdminServices';
import { CompanyInfoContext } from 'src/context/company_info'
import VisibilityIcon from '@mui/icons-material/Visibility';
import { firstLetterUpperCaseText } from 'src/utils/sharedFunction';
import CloseIcon from '@mui/icons-material/Close';
import { Label18SemiBold } from 'src/componets/typography';
import { backButtonStyle, isNotNilOrBlank } from 'src/componets/consts';
import { calculateMarkupPercentage, filterCutsByTypeAndStone } from 'src/utils/helper';
import { ColorClarityStoneType, DiamondType, RingConfigurator_Details, StoneType } from 'src/data/enum';
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper';
import { Controller, useForm } from 'react-hook-form';
import TCCAutoComplete from 'src/customComponents/Form-Elements/auto-complete';
import TccInput from 'src/customComponents/Form-Elements/inputField';
import { BandTypes } from 'src/utils/constant';
import { PricingRow } from 'src/utils/PricingRow'
import { downloadPdfFromContainer } from 'src/utils/pdfExport'
import ConfigDetailsPage from './config-detail-print';
import { set } from 'nprogress';

const ServerSideCanvasRenderComponent = dynamic(
  () => import("src/@core/components/common/canvas-render/index"),
  {
    ssr: false,
  }
);

const ClientSideCanvasRenderComponent = dynamic(
  () => import("src/@core/components/common/canvas-render/index"),
  {
    ssr: false,
  }
);

const DetailsData = () => {

  const router = useRouter();
  const { id } = router.query;
  const [detailData, setDetailData] = useState<any>()
  const [sideDiamondPrice, setSideDiamondPrice] = useState<number>()
  const [metalPrice, setMetalPrice] = useState<any>()
  const [withoutBandMetalPrice, setWithoutBandMetalPrice] = useState<any>()
  const [detailId, setDetailId] = useState(0)
  const [configSettings, setConfigSettings] = useState<any>()
  const { companyInfo } = useContext(CompanyInfoContext)
  const imageBaseUrl = companyInfo?.web_setting?.image_base_url
  const [openPricingDialog, setOpenPricingDialog] = useState(false);
  const [openGLBDialog, setOpenGLBDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [printData, setPrintData] = useState<any>(null);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [isMarginInfoShow, setIsMarginInfoShow] = useState({
    show: false,
    label: ''
  });
  const [configDropDownDataList, setConfigDropDownDataList] = useState<any>();
  const pdfContainerRef = useRef<HTMLDivElement | null>(null);


  const { handleSubmit, control, watch, setValue, formState: { errors }, getValues } = useForm();

  // ---- Ring Stone Detail Api ----
  const getAllApi = async (productId: number) => {
    try {
      const data = await GET_CONFIGURATOR_DETAIL(productId);
      if (data.code === 200 || data.code === "200") {
        // setDetailData(data?.data)
        setIsLoading(false);
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
  }

  const ringConfiguratorPriceFind = async (productId: number, data: any) => {
    if (data?.diamondType?.id !== undefined && data?.stone?.id !== undefined) {

      const payload = {
        "color": data?.stone?.is_diamond === StoneType?.Diamond && data?.diamondType?.id !== DiamondType?.NoDiamond ? data?.colorClarity?.id_color : null,
        "clarity": data?.stone?.is_diamond === StoneType?.Diamond && data?.diamondType?.id !== DiamondType?.NoDiamond ? data?.colorClarity?.id_clarity : null,
        "cuts": data?.cut?.id || null,
        "side_diamond_cut": data?.sideCut?.id || null,
        "stone": data?.stone?.id,
        "side_diamond_color": data?.sideColorClarity?.id_color || null,
        "side_diamond_clarity": data?.sideColorClarity?.id_clarity || null,
        "diamond_type": data?.diamondType?.id,
        "side_diamond_type": data?.sideDiamondType?.id || null,
        id_head_metal_tone: data?.headMetalTone?.id || null,
        id_shank_metal_tone: data?.shankMetalTone?.id || null,
        id_band_metal_tone:  data?.bandType?.value === 1 ? data?.bandMetalTone?.id : null,
        is_band: data?.bandType?.value === 1 ? 1 : 0
      }

      try {
        const data = await RING_CONFIGURATOR_PRICE_FIND(productId, payload);
        if (data.code === 200 || data.code === "200") {
          setDetailData(data?.data)
          setIsLoading(false);
        } else {
          return toast.error(data.message);
        }
      } catch (e: any) {
        toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
      }

      return false;

    }

  }

  useEffect(() => {
    if (!detailData) return;

    // Helper to sum prices safely
    const sumPrices = (arr: any, key = 'price') =>
      arr?.reduce((acc: any, item: any) => acc + (item?.[key] ? parseFloat(Number(item[key]).toFixed(2)) : 0), 0);

    setSideDiamondPrice(sumPrices(detailData.CPDO));
    setMetalPrice(sumPrices(detailData.CPMO));
    setWithoutBandMetalPrice(sumPrices(detailData.CPMO.filter((v: any) => v.product_type !== "BAND")));
  }, [detailData]);


  const getConfigData = async () => {
    try {
      const data = await GET_CONFIG_SETTINGS_DETAIL();
      if (data.code === 200 || data.code === "200") {
        setConfigSettings(data?.data)
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
  }

  const getConfigDropDownData = async () => {
    try {
      const data = await CONFIG_DROP_DOWN_LIST(`is_config=1`);
      if (data.code === 200 || data.code === "200") {
        setConfigDropDownDataList(data?.data)

      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
  }

  const onSubmit = (data: any) => {
    ringConfiguratorPriceFind(id as any, data);
  };

  const selectedStone = watch("stone");

  const centerDiamondType = useMemo(
    () =>
      configDropDownDataList?.stone_type_list
        ?.filter((item: any) => item?.stone_type_id?.includes(1))
        ?.map((item: any) => ({
          id: item.value,
          name:
            selectedStone?.is_diamond === StoneType.Diamond
              ? item.diamond_name
              : item.gemstone_name,
        })) || [],
    [configDropDownDataList, selectedStone?.is_diamond]
  );

  const sideDiamondType = useMemo(
    () =>
      configDropDownDataList?.stone_type_list
        ?.filter((item: any) => item?.stone_type_id?.includes(2))
        ?.map((item: any) => ({
          id: item.value,
          name: item.diamond_name
        })) || [],
    [configDropDownDataList]
  );


  const diamondType = watch("diamondType")?.id;
  const sideDiamondTypeId = watch("sideDiamondType")?.id;

  const options = useMemo(() => {
    let filteredList = configDropDownDataList?.colorClarityList || [];
    if (diamondType === ColorClarityStoneType.Natural) {
      filteredList = filteredList.filter((item: any) => item.is_diamond_type === ColorClarityStoneType.Natural || item.is_diamond_type === ColorClarityStoneType.Both);
    } else if (diamondType === ColorClarityStoneType.LabGrown) {
      filteredList = filteredList.filter((item: any) => item.is_diamond_type === ColorClarityStoneType.LabGrown || item.is_diamond_type === ColorClarityStoneType.Both);
    }

    return filteredList.map((item: any) => ({
      ...item,
      name: `${item?.color_name} / ${item?.clarity_name}`,
      id: `${item?.color_name} / ${item?.clarity_name}`
    }));
  }, [configDropDownDataList, diamondType]);

  // side color clarity options based on diamond type

  const sideColorOptions = useMemo(() => {
    let filteredList = configDropDownDataList?.sideColorClarityList || [];
    if (sideDiamondTypeId === ColorClarityStoneType.Natural) {
      filteredList = filteredList.filter((item: any) => item.is_diamond_type === ColorClarityStoneType.Natural || item.is_diamond_type === ColorClarityStoneType.Both);
    } else if (sideDiamondTypeId === ColorClarityStoneType.LabGrown) {
      filteredList = filteredList.filter((item: any) => item.is_diamond_type === ColorClarityStoneType.LabGrown || item.is_diamond_type === ColorClarityStoneType.Both);
    }

    return filteredList.map((item: any) => ({
      ...item,
      name: `${item?.color_name} / ${item?.clarity_name}`,
      id: `${item?.color_name} / ${item?.clarity_name}`
    }));
  }, [configDropDownDataList, sideDiamondTypeId]);

  // Side stones are always diamonds, so side cuts are matched against the fixed "Diamond" stone entry
  const sideDiamondStoneId = useMemo(
    () => configDropDownDataList?.gemstoneList?.find((item: any) => item.is_diamond === StoneType.Diamond)?.id,
    [configDropDownDataList]
  );

  const cutOptions = useMemo(
    () => filterCutsByTypeAndStone(configDropDownDataList?.cutsList, diamondType, selectedStone?.id)
      .map((item: any) => ({ name: item?.value, id: item?.id })),
    [configDropDownDataList, diamondType, selectedStone?.id]
  );

  const sideCutOptions = useMemo(
    () => filterCutsByTypeAndStone(configDropDownDataList?.sideCutsList, sideDiamondTypeId, sideDiamondStoneId)
      .map((item: any) => ({ name: item?.value, id: item?.id })),
    [configDropDownDataList, sideDiamondTypeId, sideDiamondStoneId]
  );

  useEffect(() => {
    setValue('cut', cutOptions?.[0] || null);
  }, [cutOptions, setValue]);

  useEffect(() => {
    setValue('sideCut', sideCutOptions?.[0] || null);
  }, [sideCutOptions, setValue]);

  // Re-sync diamondType / sideDiamondType labels when stone changes
  useEffect(() => {
    if (!centerDiamondType.length && !sideDiamondType.length) return;

    const currentCenterId = getValues('diamondType')?.id;
    const matchedCenter =
      centerDiamondType.find((item: any) => item.id === currentCenterId) ||
      centerDiamondType[0];
    if (matchedCenter) setValue('diamondType', matchedCenter);

    const currentSideId = getValues('sideDiamondType')?.id;
    const matchedSide =
      sideDiamondType.find((item: any) => item.id === currentSideId) ||
      sideDiamondType[0];
    if (matchedSide) setValue('sideDiamondType', matchedSide);
  }, [selectedStone?.is_diamond, centerDiamondType, sideDiamondType]);

  useEffect(() => {
    if (options && options.length > 0) {
      setValue('colorClarity', { ...options[0], name: options[0]?.name, id: options[0]?.id });
    } else {
      setValue('colorClarity', null);
    }
  }, [diamondType, options, setValue]);


  useEffect(() => {
    if (sideColorOptions && sideColorOptions.length > 0) {
      setValue('sideColorClarity', { ...sideColorOptions[0], name: sideColorOptions[0]?.name, id: sideColorOptions[0]?.id });
    } else {
      setValue('sideColorClarity', null);
    }
  }, [sideDiamondType, sideColorOptions, setValue]);


  useEffect(() => {
    getConfigData()
    getConfigDropDownData()
  }, [])

  useEffect(() => {
    if (configDropDownDataList) {
      setValue('bandType', BandTypes[0]);
      setValue('headMetalTone', null);
      setValue('shankMetalTone', null);
      setValue('bandMetalTone', null);
      setValue('diamondType', centerDiamondType[0]);
      setValue('sideDiamondType', sideDiamondType[0]);
      setValue('stone', configDropDownDataList?.gemstoneList?.filter((item: any) => item.is_diamond === 1)[0] || null);
    }
  }, [configDropDownDataList, setValue]);

  useEffect(() => {
    const productId: string = id as string
    if (productId !== undefined) {
      getAllApi(parseInt(productId))
      setDetailId(parseInt(productId))
    }
  }, [router.isReady])

  useEffect(() => {
    if (id === undefined) return;
    let timeout: NodeJS.Timeout | null = null;
    const subscription = watch((values) => {
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(() => {
        onSubmit(values);
      }, 200);
    });

    return () => {
      if (timeout) clearTimeout(timeout);
      subscription.unsubscribe();
    };
  }, [watch, id]);

  const handleOpenGLBDialog = () => {
    setOpenGLBDialog(true);
  };

  const handleCloseGLBDialog = () => {
    setOpenGLBDialog(false);
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  const handleInfoClose = () => {
    setIsMarginInfoShow({ show: false, label: '' });
  };

  // Extracted finds for repeated use
  const headData = detailData?.CPMO?.find((item: any) => item?.product_type === RingConfigurator_Details?.HEAD || item?.product_type === RingConfigurator_Details?.head);
  const shankData = detailData?.CPMO?.find((item: any) => item?.product_type === RingConfigurator_Details?.SHANK || item?.product_type === RingConfigurator_Details?.shank);
  const bandData = detailData?.CPMO?.find((item: any) => item?.product_type === RingConfigurator_Details?.BAND || item?.product_type === RingConfigurator_Details?.band);

  const diamond_price = detailData?.total_diamond_without_band_price + detailData?.center_dia_price
  const diamond_price_without_margin = detailData?.total_diamond_without_band_without_margin_price + detailData?.center_dia_price_without_mrgin

  const diamond_price_without_tariff = detailData?.total_diamond_without_band_without_tariff_price + detailData?.center_dia_price_without_tariff_price

  const diamond_price_with_band = detailData?.total_diamond_with_band_price + detailData?.center_dia_price
  const diamond_price_with_band_without_margin = detailData?.total_diamond_with_band_without_margin_price + detailData?.center_dia_price_without_mrgin

  const diamond_price_with_band_without_tariff = detailData?.total_diamond_with_band_without_tariff_price + detailData?.center_dia_price_without_tariff_price

  const sideStoneArray = detailData?.CPDO

  const centerDiamond: any = {
    "id": detailData?.center_stone_id,
    "price": detailData?.center_dia_price,
    "stone": detailData?.center_stone,
    "margin": detailData?.center_diamond_margin,
    "dia_cts": null,
    "dia_size": null,
    "group_id": null,
    "dia_count": 1,
    "dia_weight": detailData?.center_diamond_carat,
    "diamond_cut": null,
    "stone_price": detailData?.center_dia_price,
    "diamond_shape": detailData?.center_diamond_shape,
    "diamond_color": detailData?.center_diamond_color,
    "diamond_cut_id": null,
    "diamond_clarity": detailData?.center_diamond_clarity,
    "diamond_mm_size": null,
    "stone_sort_code": detailData?.center_stone_sort_code,
    "per_stone_weight": detailData?.center_diamond_carat,
    "diamond_diamond_cut": detailData?.center_diamond_cut,
    "without_margin_price": detailData?.center_dia_price_without_mrgin,
    "Diamond_shape_sort_code": null,
    "type": "Center"
  };

  let combinedStoneArray: any[] = [];
  if (sideStoneArray?.length > 0) {
    if (centerDiamond?.stone == null) {
      combinedStoneArray = [...sideStoneArray];
    } else {
      combinedStoneArray = [centerDiamond, ...sideStoneArray];
    }
  } else if (centerDiamond?.stone != null) {
    combinedStoneArray = [centerDiamond];
  }

  const handleDownloadPDF = async (data: any) => {
    await downloadPdfFromContainer({
      data,
      setLoading: setIsDownloadingPdf,
      setPrintData,
      getPdfElement: () => pdfContainerRef.current?.querySelector('.a4-container') as HTMLElement | null,
      getFileName: value => value?.sku || value?.product_title || 'config-detail',
      onNoData: () => toast.error('No configuration data available for PDF download'),
      onError: () => toast.error('Failed to download PDF')
    })
  }

  return (
    <>
      <Box sx={{ mb: 2 }}>
        <WebButton
          startIcon={<Icon icon='material-symbols:arrow-back-rounded' />}
          sx={backButtonStyle}
          fontColor='black'
          variant='contained'
          onClick={() => Router.back()}
        >
          Back
        </WebButton>
      </Box>

      <Paper elevation={3} sx={{ p: 4, borderRadius: 3, mb: 5 }}>
        <form style={{ width: '100%' }} onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>
            {/* Diamond Type */}
            <Grid item xs={12} sm={4} md={3}>
              <InputFieldWrapper label='Diamond type'>
                <Controller
                  name="diamondType"
                  control={control}
                  rules={{ required: 'Diamond type is required' }}
                  render={({ field }) => (
                    <TCCAutoComplete
                      {...field}
                      fullWidth
                      value={isNotNilOrBlank(field?.value) ? field?.value : centerDiamondType?.[0]}
                      onChange={(event: any, newValue: any) => field.onChange(newValue)}
                      getOptionLabel={(option: any) => option?.name || ''}
                      id="diamond-type"
                      size='small'
                      options={centerDiamondType || []}
                      error={!!errors.diamondType}
                      renderInput={(params: any) =>
                        <TccInput
                          {...params}
                          label="Diamond type"
                          error={!!errors.diamondType}
                        />
                      }
                    />
                  )}
                />
                {errors.diamondType && <FormHelperText error>{typeof errors.diamondType.message === 'string' ? errors.diamondType.message : ''}</FormHelperText>}
              </InputFieldWrapper>
            </Grid>

            {/* Side Diamond Type */}
            <Grid item xs={12} sm={4} md={3}>
              <InputFieldWrapper label='Side Diamond type'>
                <Controller
                  name="sideDiamondType"
                  control={control}
                  rules={{ required: 'Side Diamond type is required' }}
                  render={({ field }) => (
                    <TCCAutoComplete
                      {...field}
                      fullWidth
                      value={isNotNilOrBlank(field?.value) ? field?.value : sideDiamondType?.[0]}
                      onChange={(event: any, newValue: any) => field.onChange(newValue)}
                      getOptionLabel={(option: any) => option?.name || ''}
                      id="side-diamond-type"
                      size='small'
                      options={sideDiamondType || []}
                      error={!!errors.sideDiamondType}
                      renderInput={(params: any) =>
                        <TccInput
                          {...params}
                          label="Side Diamond type"
                          error={!!errors.sideDiamondType}
                        />
                      }
                    />
                  )}
                />
                {errors.sideDiamondType && <FormHelperText error>{typeof errors.sideDiamondType.message === 'string' ? errors.sideDiamondType.message : ''}</FormHelperText>}
              </InputFieldWrapper>
            </Grid>

            {/* Stone */}
            <Grid item xs={12} sm={4} md={3}>
              <InputFieldWrapper label='Stone'>
                <Controller
                  name="stone"
                  control={control}
                  rules={{ required: 'Stone is required' }}
                  render={({ field }) => (
                    <TCCAutoComplete
                      {...field}
                      fullWidth
                      value={isNotNilOrBlank(field?.value) ? field?.value : configDropDownDataList?.gemstoneList?.[0]}
                      onChange={(event: any, newValue: any) => {
                        field.onChange(newValue)
                      }}
                      getOptionLabel={(option: any) => option?.name || ''}
                      id="stone"
                      size='small'
                      options={configDropDownDataList?.gemstoneList || []}
                      error={!!errors.stone}
                      renderInput={(params: any) =>
                        <TccInput
                          {...params}
                          label="Stone"
                          error={!!errors.stone}
                        />
                      }
                    />
                  )}
                />
                {errors.stone && <FormHelperText error>{typeof errors.stone.message === 'string' ? errors.stone.message : ''}</FormHelperText>}
              </InputFieldWrapper>
            </Grid>

            {/* Color & Clarity */}
            {watch("stone")?.is_diamond === StoneType?.Diamond && watch("diamondType")?.id !== DiamondType?.NoDiamond && (
              <Grid item xs={12} sm={4} md={3}>
                <InputFieldWrapper label='Color & Clarity'>
                  <Controller
                    name="colorClarity"
                    control={control}
                    rules={{ required: 'Color & Clarity is required' }}
                    render={({ field }) => (
                      <TCCAutoComplete
                        {...field}
                        value={isNotNilOrBlank(field?.value) ? field?.value : options?.[0]}
                        fullWidth
                        onChange={(event: any, newValue: any) => field.onChange(newValue)}
                        getOptionLabel={(option: any) => option?.name || ''}
                        id="color-clarity"
                        size='small'
                        options={options || []}
                        error={!!errors.colorClarity}
                        renderInput={(params: any) =>
                          <TccInput
                            {...params}
                            label="Color & Clarity"
                            error={!!errors.colorClarity}
                          />
                        }
                      />
                    )}
                  />
                  {errors.colorClarity && <FormHelperText error>{typeof errors.colorClarity.message === 'string' ? errors.colorClarity.message : ''}</FormHelperText>}
                </InputFieldWrapper>
              </Grid>
            )}

            {/* Cut */}
            {selectedStone && (
              <Grid item xs={12} sm={4} md={3}>
                <InputFieldWrapper label='Cut'>
                  <Controller
                    name="cut"
                    control={control}
                    rules={{ required: 'Cut is required' }}
                    render={({ field }) => (
                      <TCCAutoComplete
                        {...field}
                        fullWidth
                        value={
                          (isNotNilOrBlank(field?.value) && cutOptions?.some((opt: any) => opt.id === field.value?.id))
                            ? field.value
                            : (cutOptions?.[0] || null)
                        }
                        onChange={(event: any, newValue: any) => field.onChange(newValue)}
                        getOptionLabel={(option: any) => option?.name || ''}
                        id="cut"
                        size='small'
                        options={cutOptions || []}
                        error={!!errors.cut}
                        renderInput={(params: any) =>
                          <TccInput
                            {...params}
                            label="Cut"
                            error={!!errors.cut}
                          />
                        }
                      />
                    )}
                  />
                  {errors.cut && <FormHelperText error>{typeof errors.cut.message === 'string' ? errors.cut.message : ''}</FormHelperText>}
                </InputFieldWrapper>
              </Grid>
            )}

            {/* Side Cut */}
            <Grid item xs={12} sm={4} md={3}>
              <InputFieldWrapper label='Side Cut'>
                <Controller
                  name="sideCut"
                  control={control}
                  rules={{ required: 'Side Cut is required' }}
                  render={({ field }) => (
                    <TCCAutoComplete
                      {...field}
                      fullWidth
                      value={
                        (isNotNilOrBlank(field?.value) && sideCutOptions?.some((opt: any) => opt.id === field.value?.id))
                          ? field.value
                          : (sideCutOptions?.[0] || null)
                      }
                      onChange={(event: any, newValue: any) => field.onChange(newValue)}
                      getOptionLabel={(option: any) => option?.name || ''}
                      id="side-cut"
                      size='small'
                      options={sideCutOptions || []}
                      error={!!errors.sideCut}
                      renderInput={(params: any) =>
                        <TccInput
                          {...params}
                          label="Side Cut"
                          error={!!errors.sideCut}
                        />
                      }
                    />
                  )}
                />
                {errors.sideCut && <FormHelperText error>{typeof errors.sideCut.message === 'string' ? errors.sideCut.message : ''}</FormHelperText>}
              </InputFieldWrapper>
            </Grid>

            <Grid item xs={12} sm={3} md={3}>
              <InputFieldWrapper label='Side Diamond Color & Clarity'>
                <Controller
                  name="sideColorClarity"
                  control={control}
                  rules={{ required: 'Side Diamond Color & Clarity is required' }}
                  render={({ field }) => (
                    <TCCAutoComplete
                      {...field}
                      value={isNotNilOrBlank(field?.value) ? field?.value : sideColorOptions?.[0]}
                      fullWidth
                      onChange={(event: any, newValue: any) => field.onChange(newValue)}
                      getOptionLabel={(option: any) => option?.name || ''}
                      id="side-color-clarity"
                      size='small'
                      options={sideColorOptions?.map((item: any) => ({
                        ...item,
                        name: `${item?.color_name} / ${item?.clarity_name}`,
                        id: `${item?.color_name} / ${item?.clarity_name}`
                      })) || []}
                      error={!!errors.sideColorClarity}
                      renderInput={(params: any) =>
                        <TccInput
                          {...params}
                          label="Side Diamond Color & Clarity"
                          error={!!errors.sideColorClarity}
                        />
                      }
                    />
                  )}
                />
                {errors.sideColorClarity && <FormHelperText error>{typeof errors.sideColorClarity.message === 'string' ? errors.sideColorClarity.message : ''}</FormHelperText>}
              </InputFieldWrapper>
            </Grid>

            {/* Head Metal Tone  */}
            <Grid item xs={12} sm={4} md={3}>
              <InputFieldWrapper label='Head Metal Tone'>
                <Controller
                  name="headMetalTone"
                  control={control}
                  rules={{ required: 'Head Metal Tone is required' }}
                  render={({ field }) => (
                    <TCCAutoComplete
                      {...field}
                      fullWidth
                      value={isNotNilOrBlank(field?.value) ? field?.value : null}
                      onChange={(event: any, newValue: any) => field.onChange(newValue)}
                      getOptionLabel={(option: any) => option?.name || ''}
                      id="head-metal-tone"
                      size='small'
                      options={configDropDownDataList?.metalToneList}
                      error={!!errors.headMetalTone}
                      renderInput={(params: any) =>
                        <TccInput
                          {...params}
                          label="Head Metal Tone"
                          error={!!errors.headMetalTone}
                        />
                      }
                    />
                  )}
                />
                {errors.diamondType && <FormHelperText error>{typeof errors.diamondType.message === 'string' ? errors.diamondType.message : ''}</FormHelperText>}
              </InputFieldWrapper>
            </Grid>

            {/* Shank Metal Tone  */}
            <Grid item xs={12} sm={4} md={3}>
              <InputFieldWrapper label='Shank Metal Tone'>
                <Controller
                  name="shankMetalTone"
                  control={control}
                  rules={{ required: 'Shank Metal Tone is required' }}
                  render={({ field }) => (
                    <TCCAutoComplete
                      {...field}
                      fullWidth
                      value={isNotNilOrBlank(field?.value) ? field?.value : null}
                      onChange={(event: any, newValue: any) => field.onChange(newValue)}
                      getOptionLabel={(option: any) => option?.name || ''}
                      id="shank-metal-tone"
                      size='small'
                      options={configDropDownDataList?.metalToneList}
                      error={!!errors.shankMetalTone}
                      renderInput={(params: any) =>
                        <TccInput
                          {...params}
                          label="Shank Metal Tone"
                          error={!!errors.shankMetalTone}
                        />
                      }
                    />
                  )}
                />
                {errors.shankMetalTone && <FormHelperText error>{typeof errors.shankMetalTone.message === 'string' ? errors.shankMetalTone.message : ''}</FormHelperText>}
              </InputFieldWrapper>
            </Grid>

             {/* Band Type */}
            <Grid item xs={12} sm={4} md={3}>
              <InputFieldWrapper label='Band type'>
                <Controller
                  name="bandType"
                  control={control}
                  rules={{ required: 'Band type is required' }}
                  render={({ field }) => (
                    <TCCAutoComplete
                      {...field}
                      fullWidth
                      value={isNotNilOrBlank(field?.value) ? field?.value : BandTypes?.[0]}
                      onChange={(event: any, newValue: any) => field.onChange(newValue)}
                      getOptionLabel={(option: any) => option?.name || ''}
                      id="band-type"
                      size='small'
                      options={BandTypes}
                      error={!!errors.bandType}
                      renderInput={(params: any) =>
                        <TccInput
                          {...params}
                          label="Band type"
                          error={!!errors.bandType}
                        />
                      }
                    />
                  )}
                />
                {errors.bandType && <FormHelperText error>{typeof errors.bandType.message === 'string' ? errors.bandType.message : ''}</FormHelperText>}
              </InputFieldWrapper>
            </Grid>

             {/* Band Metal Tone  */}
            {watch("bandType")?.value === 1 && <Grid item xs={12} sm={4} md={3}>
              <InputFieldWrapper label='Band Metal Tone'>
                <Controller
                  name="bandMetalTone"
                  control={control}
                  rules={{ required: 'Band Metal Tone is required' }}
                  render={({ field }) => (
                    <TCCAutoComplete
                      {...field}
                      fullWidth
                      value={isNotNilOrBlank(field?.value) ? field?.value : null}
                      onChange={(event: any, newValue: any) => field.onChange(newValue)}
                      getOptionLabel={(option: any) => option?.name || ''}
                      id="band-metal-tone"
                      size='small'
                      options={configDropDownDataList?.metalToneList}
                      error={!!errors.bandMetalTone}
                      renderInput={(params: any) =>
                        <TccInput
                          {...params}
                          label="Band Metal Tone"
                          error={!!errors.bandMetalTone}
                        />
                      }
                    />
                  )}
                />
                {errors.bandMetalTone && <FormHelperText error>{typeof errors.bandMetalTone.message === 'string' ? errors.bandMetalTone.message : ''}</FormHelperText>}
              </InputFieldWrapper>
            </Grid>}

          </Grid>
        </form>
      </Paper>

      <Card elevation={4} sx={{ bgcolor: '#f3f4f6', p: 0, borderRadius: 4, boxShadow: 3 }}>
        <Box sx={{ mx: 'auto', p: { xs: 2, sm: 4, md: 6 } }}>
          {/* Header Section */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              justifyContent: 'space-between',
              alignItems: { xs: 'flex-start', sm: 'center' },
              mb: 6,
              pb: 4,
              borderBottom: '1px solid #e5e7eb'
            }}
          >
            <Box>
              <Typography variant='h5' fontWeight={700} color='primary.main' sx={{ fontSize: { xs: 16, sm: 18 } }}>
                Ring Configurator Product
              </Typography>
            </Box>
            <Box>
              <Button
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  px: 3,
                  py: 1,
                  mr: 2,
                  fontWeight: 500,
                  fontSize: '14px'
                }}
                variant='outlined'
                color='primary'
                disabled={isDownloadingPdf || !detailData}
                startIcon={isDownloadingPdf ? <CircularProgress size={16} /> : <Icon icon='material-icon-theme:pdf' />}
                onClick={() => handleDownloadPDF(detailData)}
              >
                {isDownloadingPdf ? 'Generating PDF...' : 'Download PDF'}
              </Button>
              <Button
                variant='contained'
                startIcon={<VisibilityIcon />}
                onClick={handleOpenGLBDialog}
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  px: 3,
                  py: 1,
                  fontWeight: 500,
                  fontSize: '14px',
                  background: 'linear-gradient(90deg, #000, #333)',
                  '&:hover': {
                    background: 'linear-gradient(90deg, #222, #555)'
                  }
                }}
              >
                Show GLB
              </Button>
            </Box>
          </Box>

          {/* Price and SKU Section */}
          <Grid container spacing={3} sx={{ mb: 6 }}>
            <Grid item xs={12}>
              <Paper
                sx={{
                  bgcolor: '#e3f2fd',
                  border: '1px solid #90caf9',
                  p: { xs: 3, sm: 4 },
                  borderRadius: 4,
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  boxShadow: 2
                }}
              >
                <Typography fontWeight={700} color='primary.dark' sx={{ fontSize: 17, mb: 1 }}>
                  {detailData?.product_title ?? 'Ring Configurator Product'}
                </Typography>
                <Typography color='text.secondary' sx={{ fontSize: 12, mb: 2 }}>
                  SKU: {detailData?.sku ?? '-'}
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    gap: { xs: 2, sm: 6 },
                    mt: 2,
                    width: '100%',
                    justifyContent: 'center',
                    alignItems: 'stretch'
                  }}
                >
                  <Box
                    sx={{
                      minWidth: 180,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      mb: { xs: 2, sm: 0 }
                    }}
                  >
                    <Typography fontWeight={600} color='primary.dark' sx={{ fontSize: 15, mb: 1 }}>
                      Without Band Price
                    </Typography>
                    <Typography fontWeight={700} color='primary.dark' sx={{ fontSize: 22, letterSpacing: 1 }}>
                      {companyInfo?.default_currency?.symbol}
                      {detailData?.final_without_band_price ?? '-'}
                    </Typography>
                  </Box>
                  <Divider
                    orientation='vertical'
                    flexItem
                    sx={{
                      display: { xs: 'none', sm: 'block' },
                      mx: 2,
                      bgcolor: '#e0e0e0',
                      width: '2px',
                      borderRadius: 1
                    }}
                  />
                  <Box sx={{ minWidth: 180, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <Typography fontWeight={600} color='primary' sx={{ fontSize: 15, mb: 1 }}>
                      With Band Price
                    </Typography>
                    <Typography fontWeight={700} color='primary' sx={{ fontSize: 22, letterSpacing: 1 }}>
                      {companyInfo?.default_currency?.symbol}
                      {detailData?.final_with_band_price ?? '-'}
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            </Grid>
          </Grid>

          {/* Metal Price Breakdown Section */}
          <Typography
            variant='h6'
            fontWeight={700}
            color='primary.main'
            mb={2}
            sx={{ fontSize: 15, display: 'flex', alignItems: 'center' }}
          >
            <Icon
              icon='mdi:currency-usd'
              style={{ verticalAlign: 'middle', marginRight: 8, fontSize: 20, color: '#1976d2' }}
            />
            <Box component='span' sx={{ fontSize: 13, fontWeight: 700, color: 'secondary.main' }}>
              Metal Lock Price
            </Box>
          </Typography>
          <Grid container spacing={2} sx={{ mb: 4 }}>
            {(() => {
              // Check if all metals are Gold, Platinum, or Silver
              const metalsArr = [headData, shankData, bandData]
              const allMetalType = (type: string) =>
                metalsArr.every(item => item && item.metal_name && item.metal_name.toLowerCase() === type)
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
                      borderRadius: 2,
                      minHeight: 160,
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
                          <Icon icon='mdi:gold' style={{ fontSize: 36, color: '#FFD700' }} />
                        )}
                        {metal.name.toLowerCase() === 'silver' && (
                          <Icon icon='mdi:gold' style={{ fontSize: 36, color: '#B0B0B0' }} />
                        )}
                        {metal.name.toLowerCase() === 'platinum' && (
                          <Icon icon='mdi:gold' style={{ fontSize: 36, color: '#A0A0A0' }} />
                        )}
                      </Box>
                      <Typography fontWeight={700} color='primary.main' mb={1} sx={{ fontSize: 18, letterSpacing: 0.5 }}>
                        {metal.name} Price
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Typography fontWeight={700} fontSize={18} color='primary.dark' sx={{ ml: 1 }}>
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

          {/* Jewelry Details Section */}
          <Typography
            variant='h6'
            fontWeight={700}
            color='primary.main'
            mb={2}
            sx={{ fontSize: 15, display: 'flex', alignItems: 'center' }}
          >
            <Icon
              icon='mdi:necklace'
              style={{ verticalAlign: 'middle', marginRight: 8, fontSize: 20, color: '#1976d2' }}
            />
            <Box component='span' sx={{ fontSize: 13, fontWeight: 700, color: 'secondary.main' }}>
              Metal Jewelry Component Details
            </Box>
          </Typography>
          <Grid container spacing={2} sx={{ mb: 6 }}>
            <Grid item xs={12} md={4}>
              <Paper
                sx={{
                  p: 4,
                  borderRadius: 2,
                  bgcolor: '#f9fafb',
                  border: '1px solid #e0e0e0',
                  boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                  minHeight: 180,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  gap: 1
                }}
              >
                <Typography fontWeight={700} color='primary.main' mb={3} sx={{ fontSize: 16, letterSpacing: 0.5 }}>
                  Head Details
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Typography fontWeight={700} fontSize={13} color='text.primary' sx={{ minWidth: 110 }}>
                    Head No
                  </Typography>
                  <Typography fontWeight={400} fontSize={13} color='text.secondary'>
                    {detailData?.head_no ?? '-'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Typography fontWeight={700} fontSize={13} color='text.primary' sx={{ minWidth: 110 }}>
                    Style
                  </Typography>
                  <Typography fontWeight={400} fontSize={13} color='text.secondary'>
                    {detailData?.head_name ?? '-'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Typography fontWeight={700} fontSize={13} color='text.primary' sx={{ minWidth: 110 }}>
                    Metal
                  </Typography>
                  <Typography fontWeight={400} fontSize={13} color='text.secondary'>
                    {headData?.metal_name ?? '-'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Typography fontWeight={700} fontSize={13} color='text.primary' sx={{ minWidth: 110 }}>
                    Weight
                  </Typography>
                  <Typography fontWeight={400} fontSize={13} color='text.secondary'>
                    {headData?.metal_wt ? `${Number(headData.metal_wt).toFixed(2)} gm` : '-'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Typography fontWeight={700} fontSize={13} color='text.primary' sx={{ minWidth: 110 }}>
                    Price Per Gram
                  </Typography>
                  <Typography fontWeight={400} fontSize={13} color='text.secondary'>
                    {headData?.metal_wt && headData?.without_margin_price
                      ? `${companyInfo?.default_currency?.symbol}${(
                        headData.without_margin_price / headData.metal_wt
                      ).toFixed(2)}`
                      : '-'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography fontWeight={700} fontSize={13} color='text.primary' sx={{ minWidth: 110 }}>
                    Metal price
                  </Typography>
                  <Typography fontWeight={400} fontSize={13} color='text.secondary'>
                    {headData?.price
                      ? `${companyInfo?.default_currency?.symbol}${Number(headData.without_margin_price)?.toFixed(2)}`
                      : '-'}
                  </Typography>
                </Box>
              </Paper>
            </Grid>
            <Grid item xs={12} md={4}>
              <Paper
                sx={{
                  p: 4,
                  borderRadius: 2,
                  bgcolor: '#f9fafb',
                  border: '1px solid #e0e0e0',
                  boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                  minHeight: 180,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  gap: 1
                }}
              >
                <Typography fontWeight={700} color='primary.main' mb={3} sx={{ fontSize: 16, letterSpacing: 0.5 }}>
                  Shank Details
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Typography fontWeight={700} fontSize={13} color='text.primary' sx={{ minWidth: 110 }}>
                    Shank No
                  </Typography>
                  <Typography fontWeight={400} fontSize={13} color='text.secondary'>
                    {detailData?.shank_no ?? '-'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Typography fontWeight={700} fontSize={13} color='text.primary' sx={{ minWidth: 110 }}>
                    Style
                  </Typography>
                  <Typography fontWeight={400} fontSize={13} color='text.secondary'>
                    {detailData?.shank_name ?? '-'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Typography fontWeight={700} fontSize={13} color='text.primary' sx={{ minWidth: 110 }}>
                    Metal
                  </Typography>
                  <Typography fontWeight={400} fontSize={13} color='text.secondary'>
                    {shankData?.metal_name ?? '-'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Typography fontWeight={700} fontSize={13} color='text.primary' sx={{ minWidth: 110 }}>
                    Weight
                  </Typography>
                  <Typography fontWeight={400} fontSize={13} color='text.secondary'>
                    {shankData?.metal_wt ? `${Number(shankData.metal_wt).toFixed(2)} gm` : '-'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Typography fontWeight={700} fontSize={13} color='text.primary' sx={{ minWidth: 110 }}>
                    Price Per Gram
                  </Typography>
                  <Typography fontWeight={400} fontSize={13} color='text.secondary'>
                    {shankData?.metal_wt && shankData?.without_margin_price
                      ? `${companyInfo?.default_currency?.symbol}${(
                        shankData.without_margin_price / shankData.metal_wt
                      ).toFixed(2)}`
                      : '-'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography fontWeight={700} fontSize={13} color='text.primary' sx={{ minWidth: 110 }}>
                    Metal price
                  </Typography>
                  <Typography fontWeight={400} fontSize={13} color='text.secondary'>
                    {shankData?.without_margin_price
                      ? `${companyInfo?.default_currency?.symbol}${Number(shankData.without_margin_price)?.toFixed(2)}`
                      : '-'}
                  </Typography>
                </Box>
              </Paper>
            </Grid>
            <Grid item xs={12} md={4}>
              <Paper
                sx={{
                  p: 4,
                  borderRadius: 2,
                  bgcolor: '#f9fafb',
                  border: '1px solid #e0e0e0',
                  boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                  minHeight: 180,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  gap: 1
                }}
              >
                <Typography fontWeight={700} color='primary.main' mb={3} sx={{ fontSize: 16, letterSpacing: 0.5 }}>
                  Band Details
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Typography fontWeight={700} fontSize={13} color='text.primary' sx={{ minWidth: 110 }}>
                    Band No
                  </Typography>
                  <Typography fontWeight={400} fontSize={13} color='text.secondary'>
                    {detailData?.band_no ?? '-'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Typography fontWeight={700} fontSize={13} color='text.primary' sx={{ minWidth: 110 }}>
                    Style
                  </Typography>
                  <Typography fontWeight={400} fontSize={13} color='text.secondary'>
                    {detailData?.band_name ?? '-'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Typography fontWeight={700} fontSize={13} color='text.primary' sx={{ minWidth: 110 }}>
                    Metal
                  </Typography>
                  <Typography fontWeight={400} fontSize={13} color='text.secondary'>
                    {bandData?.metal_name ?? '-'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Typography fontWeight={700} fontSize={13} color='text.primary' sx={{ minWidth: 110 }}>
                    Weight
                  </Typography>
                  <Typography fontWeight={400} fontSize={13} color='text.secondary'>
                    {bandData?.metal_wt ? `${Number(bandData.metal_wt).toFixed(2)} gm` : '-'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                  <Typography fontWeight={700} fontSize={13} color='text.primary' sx={{ minWidth: 110 }}>
                    Price Per Gram
                  </Typography>
                  <Typography fontWeight={400} fontSize={13} color='text.secondary'>
                    {bandData?.metal_wt && bandData?.without_margin_price
                      ? `${companyInfo?.default_currency?.symbol}${(
                        bandData.without_margin_price / bandData.metal_wt
                      ).toFixed(2)}`
                      : '-'}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Typography fontWeight={700} fontSize={13} color='text.primary' sx={{ minWidth: 110 }}>
                    Metal price
                  </Typography>
                  <Typography fontWeight={400} fontSize={13} color='text.secondary'>
                    {bandData?.without_margin_price
                      ? `${companyInfo?.default_currency?.symbol}${Number(bandData.without_margin_price)?.toFixed(2)}`
                      : '-'}
                  </Typography>
                </Box>
              </Paper>
            </Grid>
          </Grid>

          {/* Diamond Specification Sheet - Overall Summary */}
          <Typography
            variant='h6'
            fontWeight={700}
            color='primary.main'
            mb={2}
            sx={{ fontSize: 15, display: 'flex', alignItems: 'center' }}
          >
            <Icon
              icon='mdi:diamond'
              style={{ verticalAlign: 'middle', marginRight: 8, fontSize: 20, color: '#1976d2' }}
            />
            <Box component='span' sx={{ fontSize: 13, fontWeight: 700, color: 'secondary.main' }}>
              Diamond Specification Sheet
            </Box>
          </Typography>

          {/* Diamond Specification Sheet - Detailed Breakdown */}
          <Paper elevation={4} sx={{ bgcolor: '#fff', p: 3, borderRadius: 3, mb: 6, boxShadow: 2 }}>
            <Typography fontWeight={700} sx={{ fontSize: 16, mb: 2 }}>
              Detailed Breakdown
            </Typography>
            <Box sx={{ overflowX: 'auto' }}>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: '#f3f4f6' }}>
                    <TableCell sx={{ fontWeight: 700, fontSize: 10 }}>Type</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 10 }}>Shape</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 10 }}>Color</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 10 }}>Clarity</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 10 }}>Cut</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 10 }}>Count</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 10 }}>Weight (ct)</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 10 }}>Weight/Stone</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 10 }}>Price/Ct.</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 10 }}>Stone Price (without margin)</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 10 }}>Stone Price (with margin)</TableCell>
                    <TableCell sx={{ fontWeight: 700, fontSize: 10 }}>Margin (%)</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {combinedStoneArray?.length > 0 ? (
                    combinedStoneArray?.filter((row: any) => row !== null)
                      .map((row: any, idx: number) => (
                        <TableRow
                          key={row?.id || idx}
                          sx={{
                            bgcolor: row?.type === "Center" && row?.type === "Center" && idx === 0 ? 'rgba(25,118,210,0.06)' : 'transparent'
                          }}
                        >
                          <TableCell
                            sx={{ fontWeight: row?.type === "Center" ? idx === 0 ? 700 : 400 : 400, color: idx === 0 ? 'primary.main' : 'inherit' }}
                          >
                            {row?.stone} <span style={{ color: row?.type === 'Center' ? '#888' : 'inherit', fontSize: 10 }}>({row?.type || 'Side'})</span>
                          </TableCell>
                          <TableCell sx={{ fontWeight: row?.type === "Center" && idx === 0 ? 700 : 400 }}>{row?.diamond_shape || '-'}</TableCell>
                          <TableCell sx={{ fontWeight: row?.type === "Center" && idx === 0 ? 700 : 400 }}>{row?.diamond_color || '-'}</TableCell>
                          <TableCell sx={{ fontWeight: row?.type === "Center" && idx === 0 ? 700 : 400 }}>{row?.diamond_clarity || '-'}</TableCell>
                          <TableCell sx={{ fontWeight: row?.type === "Center" && idx === 0 ? 700 : 400 }}>{row?.diamond_diamond_cut ?? '-'}</TableCell>
                          <TableCell sx={{ fontWeight: row?.type === "Center" && idx === 0 ? 700 : 400 }}>{row?.dia_count ?? '-'}</TableCell>
                          <TableCell sx={{ fontWeight: row?.type === "Center" && idx === 0 ? 700 : 400 }}>
                            {row?.dia_weight ? Number(row?.dia_weight)?.toFixed(3) : '-'}
                          </TableCell>
                          <TableCell sx={{ fontWeight: row?.type === "Center" && idx === 0 ? 700 : 400 }}>
                            {row?.per_stone_weight ? `${Number(row?.per_stone_weight)} ct` : '-'}
                          </TableCell>
                          <TableCell sx={{ fontWeight: row?.type === "Center" && idx === 0 ? 700 : 400 }}>
                            {row?.price
                              ? `${companyInfo?.default_currency?.symbol}${Number(
                                row?.price / (row?.per_stone_weight * row?.dia_count)
                              )?.toFixed(2)}`
                              : '-'}
                          </TableCell>
                          <TableCell sx={{ fontWeight: row?.type === "Center" && idx === 0 ? 700 : 400 }}>
                            {row?.price
                              ? `${companyInfo?.default_currency?.symbol}${Number(row?.without_margin_price)?.toFixed(2)}`
                              : '-'}
                          </TableCell>
                          <TableCell sx={{ fontWeight: row?.type === "Center" && idx === 0 ? 700 : 400 }}>
                            {row?.price ? `${companyInfo?.default_currency?.symbol}${Number(row?.price)?.toFixed(2)}` : '-'}
                          </TableCell>
                          <TableCell sx={{ fontWeight: row?.type === "Center" && idx === 0 ? 700 : 400 }}>
                            {row?.margin && row?.margin?.margin_value
                              ? `${row?.margin?.margin_type === 'percentage' ? '%' : companyInfo?.default_currency?.symbol
                              } ${row?.margin?.margin_value} `
                              : '-'}
                          </TableCell>
                        </TableRow>
                      ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={9} align='center'>
                        No diamond breakdown data
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Box>
          </Paper>

          {/* Pricing Calculation Section */}
          <Typography variant='h6' fontWeight={700} color='text.primary' mb={2}>
            <Icon
              icon='mdi:calculator'
              style={{ verticalAlign: 'middle', marginRight: 8, fontSize: 20, color: '#1976d2' }}
            />
            <Box component='span' sx={{ fontSize: 13, fontWeight: 700, color: 'secondary.main' }}>
              Cost Calculation Comparison
            </Box>
          </Typography>
          <Grid container spacing={4}>
            {/* Ring Only Calculation */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ bgcolor: '#fff', border: '1px solid #e0e0e0', p: 3, borderRadius: 2, boxShadow: 0 }}>
                <Typography fontWeight={700} color="text.primary" mb={2} sx={{ fontSize: 20, letterSpacing: 0.5 }}>Product Pricing Breakdown</Typography>
                <Divider sx={{ mb: 2 }} />
                {/* Cost Calculation */}
                <Typography fontWeight={700} sx={{ fontSize: 15, color: 'text.primary', mb: 1.5 }}>Cost Calculation</Typography>
                <Grid container spacing={1} alignItems='center'>
                  <PricingRow
                    label='Total Diamond Cost'
                    value={`${companyInfo?.default_currency?.symbol}${Number(diamond_price_without_tariff || 0).toFixed(3)}`}
                    valueColor='gray'
                  />
                  <PricingRow
                    label='Total Setting Cost'
                    value={`${companyInfo?.default_currency?.symbol}${Number(detailData?.total_metal_without_band_without_tariff_price || 0).toFixed(3)}`}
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
                      const other = Number(detailData?.total_without_band_other_charge_without_tariff) || 0
                      const tariff = Number(detailData?.tariff_percentage) || 0
                      const base = metal + diamond + labour + other
                      const value = ((base * tariff) / 100).toFixed(2)

                      return `${companyInfo?.default_currency?.symbol}${value} ` + (tariff ? `(${tariff}%)` : '(0%)')
                    })()}
                    valueColor='gray'
                  />

                  <Grid item xs={12}><Divider sx={{ my: 1 }} /></Grid>

                  <PricingRow
                    label='= Landed Cost'
                    value={`${companyInfo?.default_currency?.symbol}${detailData?.final_without_band_without_margin_price || 0}`}
                    isBold
                    color='text.primary'
                  />
                </Grid>

                {/* Margin Cost */}
                <Typography fontWeight={700} sx={{ fontSize: 15, color: 'text.primary', mt: 3, mb: 1.5 }}>Margin Cost</Typography>
                <Grid container spacing={1} alignItems='center'>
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
                      const margin = detailData?.without_band_product_margin_details;
                      if (!margin) return `${companyInfo?.default_currency?.symbol}0`;
                      if (margin?.margin_type === 'flat') {
                        return `${companyInfo?.default_currency?.symbol}${Number(margin?.margin_amount)?.toFixed(2) ?? 0}`;
                      }
                      if (margin?.margin_type === 'percentage') {
                        return `${companyInfo?.default_currency?.symbol}${Number(margin?.margin_amount)?.toFixed(2) ?? 0} (${margin?.margin_value ?? 0}%)`;
                      }

                      return `${companyInfo?.default_currency?.symbol}0`
                    })()}
                  />
                </Grid>

                {/* Retail Calculation */}
                <Typography fontWeight={700} sx={{ fontSize: 15, color: 'text.primary', mt: 3, mb: 1.5 }}>Retail Calculation</Typography>
                <Grid container spacing={1} alignItems='center'>
                  <PricingRow
                    label='Subtotal (Landed Cost + Margin)'
                    value={`${companyInfo?.default_currency?.symbol}${detailData?.final_without_band_price || 0}`}
                  />
                  <PricingRow
                    label='Rounding Adjustment'
                    value={`${companyInfo?.default_currency?.symbol}${detailData?.rounding_adjustment ?? 0}`}
                    valueColor='gray'
                  />
                </Grid>

                <Box sx={{ mt: 3, p: 2, bgcolor: '#f0fdf4', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Typography sx={{ fontSize: 14, fontWeight: 700 }}>Final Retail Price</Typography>
                  <Typography sx={{ fontSize: 20, fontWeight: 800 }}>
                    {companyInfo?.default_currency?.symbol}
                    {detailData?.final_without_band_price || 0}
                  </Typography>
                </Box>
              </Paper>
            </Grid>

            {/* With Band Calculation */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ bgcolor: '#fff', border: '1px solid #e0e0e0', p: 3, borderRadius: 2, boxShadow: 0 }}>
                <Typography fontWeight={700} color="text.primary" mb={2} sx={{ fontSize: 20, letterSpacing: 0.5 }}>Product Pricing Breakdown (With bands)</Typography>
                <Divider sx={{ mb: 2 }} />
                {/* Cost Calculation */}
                <Typography fontWeight={700} sx={{ fontSize: 15, color: 'text.primary', mb: 1.5 }}>Cost Calculation</Typography>
                <Grid container spacing={1} alignItems='center'>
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
                      const other = Number(detailData?.total_with_band_other_charge_without_tariff) || 0
                      const tariff = Number(detailData?.tariff_percentage) || 0
                      const base = metal + diamond + labour + other
                      const value = ((base * tariff) / 100).toFixed(2)

                      return `${companyInfo?.default_currency?.symbol}${value} ` + (tariff ? `(${tariff}%)` : '(0%)')
                    })()}
                    valueColor='gray'
                  />

                  <Grid item xs={12}><Divider sx={{ my: 1 }} /></Grid>

                  <PricingRow
                    label='= Landed Cost'
                    value={`${companyInfo?.default_currency?.symbol}${detailData?.final_with_band_without_margin_price || 0}`}
                    isBold
                    color='text.primary'
                  />
                </Grid>

                {/* Margin Cost */}
                <Typography fontWeight={700} sx={{ fontSize: 15, color: 'text.primary', mt: 3, mb: 1.5 }}>Margin Cost</Typography>
                <Grid container spacing={1} alignItems='center'>
                  <PricingRow
                    label='+ Diamond Margin'
                    value={`${companyInfo?.default_currency?.symbol}${Number(diamond_price_with_band - diamond_price_with_band_without_margin || 0).toFixed(2)} (${calculateMarkupPercentage(diamond_price, diamond_price_without_margin)})`}
                    valueColor='gray'
                  />
                  <PricingRow
                    label='+ Metal Margin'
                    value={`${companyInfo?.default_currency?.symbol}${Number(detailData?.total_metal_with_band_price - detailData?.total_metal_with_band_without_margin_price || 0).toFixed(2)} (${calculateMarkupPercentage(detailData?.total_metal_without_band_price, detailData?.total_metal_without_band_without_margin_price)})`}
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
                      const margin = detailData?.with_band_product_margin_details;
                      if (!margin) return `${companyInfo?.default_currency?.symbol}0`;
                      if (margin?.margin_type === 'flat') {
                        return `${companyInfo?.default_currency?.symbol}${Number(margin?.margin_amount)?.toFixed(2) ?? 0}`;
                      }
                      if (margin?.margin_type === 'percentage') {
                        return `${companyInfo?.default_currency?.symbol}${Number(margin?.margin_amount)?.toFixed(2) ?? 0} (${margin?.margin_value ?? 0}%)`;
                      }

                      return `${companyInfo?.default_currency?.symbol}0`
                    })()}
                  />
                </Grid>

                {/* Retail Calculation */}
                <Typography fontWeight={700} sx={{ fontSize: 15, color: 'text.primary', mt: 3, mb: 1.5 }}>Retail Calculation</Typography>
                <Grid container spacing={1} alignItems='center'>
                  <PricingRow
                    label='Subtotal (Landed Cost + Margin)'
                    value={`${companyInfo?.default_currency?.symbol}${detailData?.final_with_band_price || 0}`}
                  />
                  <PricingRow
                    label='Rounding Adjustment'
                    value={`${companyInfo?.default_currency?.symbol}${detailData?.rounding_adjustment ?? 0}`}
                    valueColor='gray'
                  />
                </Grid>

                <Box sx={{ mt: 3, p: 2, bgcolor: '#f0fdf4', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Typography sx={{ fontSize: 14, fontWeight: 700 }}>Final Retail Price</Typography>
                  <Typography sx={{ fontSize: 20, fontWeight: 800 }}>
                    {companyInfo?.default_currency?.symbol}
                    {detailData?.final_with_band_price || 0}
                  </Typography>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </Box>
      </Card>

      <Dialog open={openGLBDialog} onClose={handleCloseGLBDialog} fullWidth maxWidth='lg'>
        <DialogTitle sx={{ m: 0, p: 2, position: 'relative' }}>
          <IconButton
            aria-label='close'
            onClick={handleCloseGLBDialog}
            sx={{
              position: 'absolute',
              right: 0,
              top: 0,
              zIndex: 1
            }}
            size='large'
          >
            <CloseIcon fontSize='medium' />
          </IconButton>
        </DialogTitle>
        <DialogContent
          sx={{
            height: '75vh',
            p: 0
          }}
        >
          <Box sx={{ width: '100%', height: '100%' }}>
            {detailId !== 0 ? (
              <>
                {detailData?.product_type === 'Ring' && (
                  <ClientSideCanvasRenderComponent
                    detailData={detailData}
                    jsonFile={
                      imageBaseUrl +
                      configSettings?.configurator
                        ?.find((val: any) => val?.key === 'ring-configurator')
                        ?.config_setting?.find((val: any) => val?.key === 'configJson')?.file_path
                    }
                    vjsonFile={
                      imageBaseUrl +
                      configSettings?.configurator
                        ?.find((val: any) => val?.key === 'ring-configurator')
                        ?.config_setting?.find((val: any) => val?.key === 'vjson')?.file_path
                    }
                    bandKey={companyInfo?.web_setting?.band_glb_key}
                    glbKey={companyInfo?.web_setting?.glb_key}
                    showBand={true}
                    centerDiamond={firstLetterUpperCaseText(detailData?.center_stone_sort_code)}
                    uv_glb={
                      imageBaseUrl +
                      configSettings?.configurator
                        ?.find((val: any) => val?.key === 'ring-configurator')
                        ?.config_setting?.find((val: any) => val?.key === 'UV')?.file_path
                    }
                    metalData={detailData?.CPMO?.[0]?.metal_id}
                  />
                )}
                {detailData?.product_type === 'Three stone' && (
                  <ClientSideCanvasRenderComponent
                    detailData={detailData}
                    jsonFile={
                      imageBaseUrl +
                      configSettings?.configurator
                        ?.find((val: any) => val?.key === 'three-stone')
                        ?.config_setting?.find((val: any) => val?.key === 'configJson')?.file_path
                    }
                    vjsonFile={
                      imageBaseUrl +
                      configSettings?.configurator
                        ?.find((val: any) => val?.key === 'three-stone')
                        ?.config_setting?.find((val: any) => val?.key === 'vjson')?.file_path
                    }
                    bandKey={companyInfo?.web_setting?.band_glb_key}
                    glbKey={companyInfo?.web_setting?.three_stone_glb_key}
                    showBand={false}
                    centerDiamond={firstLetterUpperCaseText(detailData?.center_stone_sort_code)}
                    sideDiamond={firstLetterUpperCaseText(detailData?.CPDO?.[0]?.stone_sort_code)}
                    uv_glb={
                      imageBaseUrl +
                      configSettings?.configurator
                        ?.find((val: any) => val?.key === 'three-stone')
                        ?.config_setting?.find((val: any) => val?.key === 'UV')?.file_path
                    }
                    metalData={detailData?.CPMO?.[0]?.metal_id}
                  />
                )}
              </>
            ) : (
              <>
                {detailData?.product_type === 'Ring' && (
                  <ServerSideCanvasRenderComponent
                    detailData={detailData && detailData}
                    jsonFile={
                      imageBaseUrl +
                      configSettings?.configurator
                        ?.find((val: any) => val?.key === 'ring-configurator')
                        ?.config_setting?.find((val: any) => val?.key === 'configJson')?.file_path
                    }
                    vjsonFile={
                      imageBaseUrl +
                      configSettings?.configurator
                        ?.find((val: any) => val?.key === 'ring-configurator')
                        ?.config_setting?.find((val: any) => val?.key === 'vjson')?.file_path
                    }
                    bandKey={companyInfo?.web_setting?.band_glb_key}
                    glbKey={companyInfo?.web_setting?.glb_key}
                    showBand={true}
                    centerDiamond={firstLetterUpperCaseText(detailData?.center_stone_sort_code)}
                    uv_glb={
                      imageBaseUrl +
                      configSettings?.configurator
                        ?.find((val: any) => val?.key === 'ring-configurator')
                        ?.config_setting?.find((val: any) => val?.key === 'UV')?.file_path
                    }
                    metalData={detailData?.CPMO[0].metal_id}
                  />
                )}
                {detailData?.product_type === 'Three stone' && (
                  <ServerSideCanvasRenderComponent
                    detailData={detailData}
                    jsonFile={
                      imageBaseUrl +
                      configSettings?.configurator
                        ?.find((val: any) => val?.key === 'three-stone')
                        ?.config_setting?.find((val: any) => val?.key === 'configJson')?.file_path
                    }
                    vjsonFile={
                      imageBaseUrl +
                      configSettings?.configurator
                        ?.find((val: any) => val?.key === 'three-stone')
                        ?.config_setting?.find((val: any) => val?.key === 'vjson')?.file_path
                    }
                    bandKey={companyInfo?.web_setting?.band_glb_key}
                    glbKey={companyInfo?.web_setting?.three_stone_glb_key}
                    showBand={false}
                    centerDiamond={firstLetterUpperCaseText(detailData?.center_stone_sort_code)}
                    sideDiamond={firstLetterUpperCaseText(detailData?.CPDO[0].stone_sort_code)}
                    uv_glb={
                      imageBaseUrl +
                      configSettings?.configurator
                        ?.find((val: any) => val?.key === 'three-stone')
                        ?.config_setting?.find((val: any) => val?.key === 'UV')?.file_path
                    }
                    metalData={detailData?.CPMO[0].metal_id}
                  />
                )}
              </>
            )}
          </Box>
        </DialogContent>
      </Dialog>

      <Dialog open={isMarginInfoShow.show} onClose={handleInfoClose} fullWidth maxWidth='md'>
        <DialogTitle>Margin Information</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {isMarginInfoShow?.label === 'Metal price' && (
              <Box>
                {detailData?.CPMO &&
                  Array.from({ length: Math.ceil(detailData.CPMO.length / 3) }).map((_, rowIdx) => (
                    <Grid container spacing={3} key={rowIdx} sx={{ mb: 2 }}>
                      {detailData.CPMO.slice(rowIdx * 3, rowIdx * 3 + 3).map((item: any, colIdx: number) => (
                        <Grid item xs={12} md={4} key={item.id || colIdx}>
                          {/* <Paper elevation={2} sx={{ p: 2, borderRadius: 2 }}> */}
                          {[
                            ['Product Type', item.product_type],
                            ['Margin Type', item.margin_detail?.margin_type],
                            ['Apply Type', item.margin_detail?.margin_apply_type],
                            ['Margin Price', item.margin_detail?.price_margin]
                          ].map(([label, value], i) => (
                            <Box key={i} sx={{ display: 'flex', mb: 1 }}>
                              <Typography
                                sx={{ fontWeight: 500, minWidth: 110, fontSize: '14px', color: 'text.primary' }}
                              >
                                {label}
                              </Typography>
                              <Typography sx={{ ml: 1, fontSize: '14px', color: 'text.secondary' }}>
                                : {value ?? '-'}
                              </Typography>
                            </Box>
                          ))}
                          {/* </Paper> */}
                        </Grid>
                      ))}
                    </Grid>
                  ))}
              </Box>
            )}
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleInfoClose}>Close</Button>
        </DialogActions>
      </Dialog>
      {/* Off-screen PDF render target for html2canvas capture */}
      {printData && (
        <Box
          ref={pdfContainerRef}
          aria-hidden='true'
          sx={{
            position: 'fixed',
            left: '-10000px',
            top: 0,
            width: '210mm',
            bgcolor: '#fff',
            zIndex: -1,
            pointerEvents: 'none'
          }}
        >
          <ConfigDetailsPage detailData={printData} companyInfo={companyInfo} isPdfExport />
        </Box>
      )}
    </>
  )
}
export default DetailsData
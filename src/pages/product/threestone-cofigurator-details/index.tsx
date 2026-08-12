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
import { CONFIG_DROP_DOWN_LIST, GET_CONFIG_SETTINGS_DETAIL, THREE_STONE_CONFIGURATOR_PRICE_FIND } from 'src/services/AdminServices';
import { CompanyInfoContext } from 'src/context/company_info'
import VisibilityIcon from '@mui/icons-material/Visibility';
import { calculateMarkupPercentage, filterCutsByTypeAndStone } from 'src/utils/helper';
import { firstLetterUpperCaseText } from 'src/utils/sharedFunction';
import CloseIcon from '@mui/icons-material/Close';
import { backButtonStyle, isNotNilOrBlank } from 'src/componets/consts';
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper';
import { Controller, useForm } from 'react-hook-form';
import TCCAutoComplete from 'src/customComponents/Form-Elements/auto-complete';
import TccInput from 'src/customComponents/Form-Elements/inputField';
import { ColorClarityStoneType, DiamondType, StoneType } from 'src/data/enum';
import { PricingRow } from 'src/utils/PricingRow';
import ConfigDetailsPage from './threestone-details-print';
import { downloadPdfFromContainer } from 'src/utils/pdfExport';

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
  const [detailId, setDetailId] = useState(0)
  const [configSettings, setConfigSettings] = useState<any>()
  const { companyInfo } = useContext(CompanyInfoContext)
  const imageBaseUrl = companyInfo?.web_setting?.image_base_url
  const [openGLBDialog, setOpenGLBDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [printData, setPrintData] = useState<any>(null);
  
  const [isMarginInfoShow, setIsMarginInfoShow] = useState({
    show: false,
    label: ''
  });
  const [configDropDownDataList, setConfigDropDownDataList] = useState<any>();

  // ** React Hook Form
  const { handleSubmit, control, watch, setValue, formState: { errors } } = useForm();
  
  // Config Dropdown Data List
  const pdfContainerRef = useRef<HTMLDivElement | null>(null);
  

  // ---- Three Stone Detail Api ----

  const getConfigDropDownData = async () => {
    try {
      const data = await CONFIG_DROP_DOWN_LIST(`is_three_stone=1`);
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

  // Config Settings Detail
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

  // Three Stone Configurator Price Find
  const threeStoneConfiguratorPriceFind = async (productId: number, data: any) => {
    if (data?.diamondType?.id !== undefined && data?.stone?.id !== undefined) {

      const payload = {
        "color": data?.stone?.is_diamond === StoneType?.Diamond && data?.diamondType?.id !== DiamondType?.NoDiamond ? data?.colorClarity?.id_color : null,
        "clarity": data?.stone?.is_diamond === StoneType?.Diamond && data?.diamondType?.id !== DiamondType?.NoDiamond ? data?.colorClarity?.id_clarity : null,
        "cuts": data?.cut?.id || null,
        "side_diamond_cut": data?.sideCut?.id || null,
        "stone": data?.stone?.id,
        "side_stone": data?.sideStone?.id,
        "side_diamond_color": data?.sideColorClarity?.id_color || null,
        "side_diamond_clarity": data?.sideColorClarity?.id_clarity || null,
        "diamond_type": data?.diamondType?.id,
        "side_diamond_type": data?.sideDiamondType?.id || null,
        "head_diamond_type": data?.headDiamondType?.id || null,
        "head_side_stone_color": data?.sideStone?.is_diamond === StoneType?.Diamond ? data?.colorClarity?.id_color : null,
        "head_side_stone_clarity": data?.sideStone?.is_diamond === StoneType?.Diamond ? data?.colorClarity?.id_clarity : null,
        "head_side_stone_cut": data?.head_cut?.id || null,
        id_head_metal_tone: data?.headMetalTone?.id || null,
        id_shank_metal_tone: data?.shankMetalTone?.id || null,
      }

      try {
        const data = await THREE_STONE_CONFIGURATOR_PRICE_FIND(productId, payload);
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

  const onSubmit = (data: any) => {
    threeStoneConfiguratorPriceFind(id as any, data);
  };

  const selectedStone = watch("stone");
  const selectedSideStone = watch("sideStone");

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
          name: item.diamond_name,
        })) || [],
    [configDropDownDataList]
  );

  const headDiamondType = useMemo(
    () =>
      configDropDownDataList?.stone_type_list
        ?.filter((item: any) => item?.stone_type_id?.includes(3))
        ?.map((item: any) => ({
          id: item.value,
          name: item.diamond_name,
        })) || [],
    [configDropDownDataList]
  );

  const diamondType = watch("diamondType")?.id;
  const sideDiamondTypeId = watch("sideDiamondType")?.id;
  const headDiamondTypeId = watch("headDiamondType")?.id;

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

  // side color clarity options based on side diamond type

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

  const cutOptions = useMemo(
    () => filterCutsByTypeAndStone(configDropDownDataList?.cutsList, diamondType, selectedStone?.id)
      .map((item: any) => ({ name: item?.value, id: item?.id })),
    [configDropDownDataList, diamondType, selectedStone?.id]
  );

  // Head cuts are matched against the head diamond type and the selected side stone
  const headCutOptions = useMemo(
    () => filterCutsByTypeAndStone(configDropDownDataList?.headCutsList, headDiamondTypeId, selectedSideStone?.id)
      .map((item: any) => ({ name: item?.value, id: item?.id })),
    [configDropDownDataList, headDiamondTypeId, selectedSideStone?.id]
  );

  // Side stones are always diamonds, so side cuts are matched against the fixed "Diamond" stone entry
  const sideDiamondStoneId = useMemo(
    () => configDropDownDataList?.gemstoneList?.find((item: any) => item.is_diamond === StoneType.Diamond)?.id,
    [configDropDownDataList]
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
    setValue('head_cut', headCutOptions?.[0] || null);
  }, [headCutOptions, setValue]);

  useEffect(() => {
    setValue('sideCut', sideCutOptions?.[0] || null);
  }, [sideCutOptions, setValue]);

  // Re-sync diamondType / sideDiamondType labels when stone changes
  useEffect(() => {
    if (!centerDiamondType.length && !sideDiamondType.length) return;

    const currentCenterId = watch('diamondType')?.id;
    const matchedCenter =
      centerDiamondType.find((item: any) => item.id === currentCenterId) ||
      centerDiamondType[0];
    if (matchedCenter) setValue('diamondType', matchedCenter);

    const currentSideId = watch('sideDiamondType')?.id;
    const matchedSide =
      sideDiamondType.find((item: any) => item.id === currentSideId) ||
      sideDiamondType[0];
    if (matchedSide) setValue('sideDiamondType', matchedSide);

    const currentHeadId = watch('headDiamondType')?.id;
    const matchedHead =
      headDiamondType.find((item: any) => item.id === currentHeadId) ||
      headDiamondType[0];
    if (matchedHead) setValue('headDiamondType', matchedHead);
  }, [selectedStone?.is_diamond, centerDiamondType, sideDiamondType, headDiamondType]);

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
      setValue('diamondType', centerDiamondType[0]);
      setValue('sideDiamondType', sideDiamondType[0]);
      setValue('headDiamondType', headDiamondType[0]);
      setValue('stone', configDropDownDataList?.gemstoneList?.filter((item: any) => item.is_diamond === 1)[0] || null);
      setValue('sideStone', configDropDownDataList?.gemstoneList?.filter((item: any) => item.is_diamond === 1)[0] || null);
      setValue('headMetalTone', null);
      setValue('shankMetalTone', null);
    }
  }, [configDropDownDataList, setValue]);

  useEffect(() => {
    const productId: string = id as string
    if (productId !== undefined) {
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
  }, [id]);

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

  const headData = detailData?.CPMO?.find((item: any) => item?.product_type === "HEAD");
  const shankData = detailData?.CPMO?.find((item: any) => item?.product_type === "SHANK");
  const bandData = detailData?.CPMO?.find((item: any) => item?.product_type === "BAND");

  const diamond_price = detailData?.total_diamond_without_band_price + detailData?.center_dia_price
  const diamond_price_without_margin = detailData?.total_diamond_without_band_without_margin_price + detailData?.center_dia_price_without_mrgin

  const diamond_price_without_tariff = detailData?.total_diamond_with_band_without_tariff_price + detailData?.center_dia_price_without_tariff_price

  const sideStoneArray = detailData.CPDO

  const centerDiamond = {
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

  const combinedStoneArray = sideStoneArray ? [centerDiamond, ...sideStoneArray] : [centerDiamond];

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
        <WebButton startIcon={<Icon icon='material-symbols:arrow-back-rounded' />
        }
          sx={backButtonStyle}
          fontColor='black'
          variant='contained' onClick={() => Router.back()}>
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

            {/* Head Diamond Type */}
            <Grid item xs={12} sm={4} md={3}>
              <InputFieldWrapper label='Head Diamond type'>
                <Controller
                  name="headDiamondType"
                  control={control}
                  rules={{ required: 'Head Diamond type is required' }}
                  render={({ field }) => (
                    <TCCAutoComplete
                      {...field}
                      fullWidth
                      value={isNotNilOrBlank(field?.value) ? field?.value : headDiamondType?.[0]}
                      onChange={(event: any, newValue: any) => field.onChange(newValue)}
                      getOptionLabel={(option: any) => option?.name || ''}
                      id="head-diamond-type"
                      size='small'
                      options={headDiamondType || []}
                      error={!!errors.headDiamondType}
                      renderInput={(params: any) =>
                        <TccInput
                          {...params}
                          label="Head Diamond type"
                          error={!!errors.headDiamondType}
                        />
                      }
                    />
                  )}
                />
                {errors.headDiamondType && <FormHelperText error>{typeof errors.headDiamondType.message === 'string' ? errors.headDiamondType.message : ''}</FormHelperText>}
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

             {/*Head Side Stone */}
            <Grid item xs={12} sm={4} md={3}>
              <InputFieldWrapper label='Head Side Stone'>
                <Controller
                  name="sideStone"
                  control={control}
                  rules={{ required: 'Head Side Stone is required' }}
                  render={({ field }) => (
                    <TCCAutoComplete
                      {...field}
                      fullWidth
                      value={isNotNilOrBlank(field?.value) ? field?.value : configDropDownDataList?.gemstoneList?.[0]}
                      onChange={(event: any, newValue: any) => {
                        field.onChange(newValue)
                      }}
                      getOptionLabel={(option: any) => option?.name || ''}
                      id="side-stone"
                      size='small'
                      options={configDropDownDataList?.gemstoneList || []}
                      error={!!errors.sideStone}
                      renderInput={(params: any) =>
                        <TccInput
                          {...params}
                          label="Head Side Stone"
                          error={!!errors.sideStone}
                        />
                      }
                    />
                  )}
                />
                {errors.sideStone && <FormHelperText error>{typeof errors.sideStone.message === 'string' ? errors.sideStone.message : ''}</FormHelperText>}
              </InputFieldWrapper>
            </Grid>

            {/* Color & Clarity */}
            {(watch("stone")?.is_diamond === StoneType?.Diamond || watch("sideStone")?.is_diamond === StoneType?.Diamond) && watch("diamondType")?.id !== DiamondType?.NoDiamond && (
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

            {/* Head Side Stone Cut */}
            {selectedSideStone && (
              <Grid item xs={12} sm={4} md={3}>
                <InputFieldWrapper label='Head Side Stone Cut'>
                  <Controller
                    name="head_cut"
                    control={control}
                    rules={{ required: 'Head Side Stone Cut is required' }}
                    render={({ field }) => (
                      <TCCAutoComplete
                        {...field}
                        fullWidth
                        value={
                          (isNotNilOrBlank(field?.value) && headCutOptions?.some((opt: any) => opt.id === field.value?.id))
                            ? field.value
                            : (headCutOptions?.[0] || null)
                        }
                        onChange={(event: any, newValue: any) => field.onChange(newValue)}
                        getOptionLabel={(option: any) => option?.name || ''}
                        id="head-cut"
                        size='small'
                        options={headCutOptions || []}
                        error={!!errors.head_cut}
                        renderInput={(params: any) =>
                          <TccInput
                            {...params}
                            label="Head Side Stone Cut"
                            error={!!errors.head_cut}
                          />
                        }
                      />
                    )}
                  />
                  {errors.head_cut && <FormHelperText error>{typeof errors.head_cut.message === 'string' ? errors.head_cut.message : ''}</FormHelperText>}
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

            {/* Side Diamond Color & Clarity */}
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
                      options={sideColorOptions || []}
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

          </Grid>
        </form>
      </Paper>

      <Card elevation={4} sx={{ bgcolor: '#f3f4f6', p: 0, borderRadius: 4, boxShadow: 3 }}>
        <Box sx={{ mx: 'auto', p: { xs: 2, sm: 4, md: 6 } }}>

          {/* Header Section */}
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, mb: 6, pb: 4, borderBottom: '1px solid #e5e7eb' }}>
            <Box>
              <Typography variant="h5" fontWeight={700} color="primary.main" sx={{ fontSize: { xs: 16, sm: 18 } }}>
                Three Stone Configurator Product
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
                startIcon={isDownloadingPdf ? <CircularProgress size={16} /> : <Icon icon='material-icon-theme:pdf'/>}
                onClick={() => handleDownloadPDF(detailData)}
              >
                {isDownloadingPdf ? 'Generating PDF...' : 'Download PDF'}
              </Button>
              <Button
                variant="contained"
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
                    background: 'linear-gradient(90deg, #222, #555)',
                  },
                }}
              >
                Show GLB
              </Button>
            </Box>

          </Box>

          {/* Price and SKU Section */}
          <Grid container spacing={3} sx={{ mb: 6 }}>
            <Grid item xs={12}>
              <Paper sx={{
                bgcolor: '#e3f2fd',
                border: '1px solid #90caf9',
                py: 4,
                px: 6,
                borderRadius: 4,
                textAlign: 'center',
                boxShadow: 2,
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1.5
              }}>
                <Box sx={{ width: { xs: '100%', sm: '85%' }, textAlign: { xs: 'center', sm: 'left' } }}>
                  <Typography variant="subtitle1" fontWeight={700} color="primary.main" sx={{ display: 'flex', alignItems: 'center', mb: 1, fontSize: { xs: 13, sm: 15 } }}>
                    <Icon icon="mdi:tag" style={{ marginRight: 8, fontSize: 18, color: '#1976d2' }} />
                    {detailData?.product_title ? detailData.product_title.toUpperCase() : '-'}
                  </Typography>
                  <Typography color="primary.main" sx={{ display: 'flex', alignItems: 'center', fontSize: 12 }}>
                    <Icon icon="mdi:barcode" style={{ marginRight: 6, fontSize: 14, color: '#90caf9' }} />
                    SKU: <Box component="span" sx={{ fontWeight: 500, ml: 1, fontSize: 12 }}>{detailData?.sku ?? '-'}</Box>
                  </Typography>
                </Box>
                {/* Vertical border next to price section */}
                <Box sx={{ display: { xs: 'none', sm: 'block' }, height: '60px', borderLeft: '2px solid #90caf9', mx: 2 }} />
                <Box sx={{ width: { xs: '100%', sm: '20%' }, textAlign: { xs: 'center', sm: 'right' } }}>
                  <Typography variant="body2" color="primary.main" sx={{ mb: 1, fontWeight: 700, letterSpacing: 1, fontSize: 12 }}>
                    PRODUCT PRICE
                  </Typography>
                  <Typography variant="h6" fontWeight={700} color="success.dark" sx={{ mb: 1, fontSize: { xs: 15, sm: 17 } }}>
                    {companyInfo?.default_currency?.symbol}{detailData?.final_with_band_price ?? '-'}
                  </Typography>
                </Box>
              </Paper>
            </Grid>
          </Grid>

          {/* Metal Price Breakdown Section */}
          <Typography variant="h6" fontWeight={700} color="primary.main" mb={2} sx={{ fontSize: 15, display: 'flex', alignItems: 'center' }}>
            <Icon icon="mdi:currency-usd" style={{ verticalAlign: 'middle', marginRight: 8, fontSize: 20, color: '#1976d2' }} />
            <Box component="span" sx={{ fontSize: 13, fontWeight: 700, color: 'secondary.main' }}>Metal Lock Price</Box>
          </Typography>
          <Grid container spacing={2} sx={{ mb: 4 }}>
            {(() => {
              // Check if all metals are Gold, Platinum, or Silver
              const metalsArr = [headData, shankData, bandData];

              const allMetalType = (type: string) => metalsArr.find(
                (item) => item && item.metal_name && item.metal_name.toLowerCase() === type
              );

              let metalsToShow = detailData?.metal_master_data;
              if (allMetalType('gold')) {
                metalsToShow = detailData?.metal_master_data?.filter((metal: any) => metal.name.toLowerCase() === 'gold');
              } else if (allMetalType('platinum')) {
                metalsToShow = detailData?.metal_master_data?.filter((metal: any) => metal.name.toLowerCase() === "platinum");
              } else if (allMetalType('silver')) {
                metalsToShow = detailData?.metal_master_data?.filter((metal: any) => metal.name.toLowerCase() === 'silver');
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
                      justifyContent: 'center',
                    }}
                  >
                    <Box sx={{ p: 3, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                      <Box sx={{ mb: 2, mt: 1 }}>
                        {metal.name.toLowerCase() === 'gold' && <Icon icon="mdi:gold" style={{ fontSize: 36, color: '#FFD700' }} />}
                        {metal.name.toLowerCase() === 'silver' && <Icon icon="mdi:gold" style={{ fontSize: 36, color: '#B0B0B0' }} />}
                        {metal.name.toLowerCase() === 'platinum' && <Icon icon="mdi:gold" style={{ fontSize: 36, color: '#A0A0A0' }} />}
                      </Box>
                      <Typography fontWeight={700} color="primary.main" mb={1} sx={{ fontSize: 18, letterSpacing: 0.5 }}>{metal.name} Price</Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                        <Typography fontWeight={700} fontSize={18} color="primary.dark" sx={{ ml: 1 }}>{companyInfo?.default_currency?.symbol}{metal.metal_rate}</Typography>
                      </Box>
                    </Box>
                  </Paper>
                </Grid>
              ));
            })()}
          </Grid>

          {/* Jewelry Details Section */}
          <Grid container spacing={2} sx={{ mb: 6 }}>
            {/* Left: Jewelry Section */}
            <Grid item xs={12} md={4} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start', height: '100%' }}>
              <Typography variant="h6" fontWeight={700} color="primary.main" mb={2} sx={{ fontSize: 15, display: 'flex', alignItems: 'center' }}>
                <Icon icon="mdi:necklace" style={{ verticalAlign: 'middle', marginRight: 8, fontSize: 20, color: '#1976d2' }} />
                <Box component="span" sx={{ fontSize: 13, fontWeight: 700, color: 'secondary.main' }}>Metal Jewelry Component Details</Box>
              </Typography>
              {detailData?.CPMO?.map((item: any) => (
                <Paper key={item.id} sx={{ p: 4, borderRadius: 3, bgcolor: '#f9fafb', border: '1px solid #e0e0e0', boxShadow: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography sx={{ fontSize: 13, textAlign: 'left', fontWeight: 700, width: '50%' }}>Style No</Typography>
                        <Typography sx={{ fontSize: 13, textAlign: 'left', width: '50%' }}>: {detailData?.head_no ?? '-'}</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography sx={{ fontSize: 13, textAlign: 'left', fontWeight: 700, width: '50%' }}>Style</Typography>
                        <Typography sx={{ fontSize: 13, textAlign: 'left', width: '50%' }}>: {detailData?.head_name ?? '-'}</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography sx={{ fontSize: 13, textAlign: 'left', fontWeight: 700, width: '50%' }}>Metal</Typography>
                        <Typography sx={{ fontSize: 13, textAlign: 'left', width: '50%' }}>: {item?.metal_name ?? '-'}</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography sx={{ fontSize: 13, textAlign: 'left', fontWeight: 700, width: '50%' }}>Weight</Typography>
                        <Typography sx={{ fontSize: 13, textAlign: 'left', width: '50%' }}>: {item?.metal_wt ? `${Number(item?.metal_wt)?.toFixed(3)} gm` : '-'}</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography sx={{ fontSize: 13, textAlign: 'left', fontWeight: 700, width: '50%' }}>Price Per Gram</Typography>
                        <Typography sx={{ fontSize: 13, textAlign: 'left', width: '50%' }}>: {item?.without_margin_price ? `${companyInfo?.default_currency?.symbol} ${(item?.price / Number(item?.metal_wt))?.toFixed(2)}` : '-'}</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography sx={{ fontSize: 13, textAlign: 'left', fontWeight: 700, width: '50%' }}>Metal price</Typography>
                        <Typography sx={{ fontSize: 13, textAlign: 'left', width: '50%' }}>: {item?.without_margin_price ? `${companyInfo?.default_currency?.symbol} ${(item?.without_margin_price)?.toFixed(2)}` : '-'}</Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </Paper>
              ))}
            </Grid>
          </Grid>

          {/* Diamond Specification Sheet - Overall Summary */}
          <Typography variant="h6" fontWeight={700} color="primary.main" mb={2} sx={{ fontSize: 15, display: 'flex', alignItems: 'center' }}>
            <Icon icon="mdi:diamond" style={{ verticalAlign: 'middle', marginRight: 8, fontSize: 20, color: '#1976d2' }} />
            <Box component="span" sx={{ fontSize: 13, fontWeight: 700, color: 'secondary.main' }}>Diamond Specification Sheet</Box>
          </Typography>

          {/* Diamond Specification Sheet - Detailed Breakdown */}
          <Paper elevation={4} sx={{ bgcolor: '#fff', p: 3, borderRadius: 3, mb: 6, boxShadow: 2 }}>
            <Typography fontWeight={700} sx={{ fontSize: 16, mb: 2 }}>Detailed Breakdown</Typography>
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
                  {combinedStoneArray?.length > 0 ? combinedStoneArray.map((row: any, idx: number) => (
                    <TableRow
                     key={row.id || idx}
                      sx={{
                        bgcolor: idx === 0 ? 'rgba(25,118,210,0.06)' : 'transparent'
                      }}>
                      <TableCell sx={{ fontWeight: idx === 0 ? 700 : 400 }}>{row.stone} <span style={{ color: '#888', fontSize: 10 }}>({row.type || "Side"})</span></TableCell>
                      <TableCell sx={{ fontWeight: idx === 0 ? 700 : 400 }}>{row.diamond_shape || "-"}</TableCell>
                      <TableCell sx={{ fontWeight: idx === 0 ? 700 : 400 }}>{row.diamond_color || "-"}</TableCell>
                      <TableCell sx={{ fontWeight: idx === 0 ? 700 : 400 }}>{row.diamond_clarity || "-"}</TableCell>
                      <TableCell sx={{ fontWeight: idx === 0 ? 700 : 400 }}>{row.diamond_diamond_cut ?? "-"}</TableCell>
                      <TableCell sx={{ fontWeight: idx === 0 ? 700 : 400 }}>{row.dia_count || "-"}</TableCell>
                      <TableCell sx={{ fontWeight: idx === 0 ? 700 : 400 }}>{row.dia_weight ? Number(row.dia_weight).toFixed(3) : '-'}</TableCell>
                      <TableCell sx={{ fontWeight: idx === 0 ? 700 : 400 }}>{row.per_stone_weight ? `${Number(row.per_stone_weight)?.toFixed(3)} ct` : '-'}</TableCell>
                      <TableCell sx={{ fontWeight: idx === 0 ? 700 : 400 }}>{row.price ? `${companyInfo?.default_currency?.symbol}${Number(row.price / (row.per_stone_weight * row.dia_count))?.toFixed(2)}` : '-'}</TableCell>
                      <TableCell sx={{ fontWeight: idx === 0 ? 700 : 400 }}>{row.price ? `${companyInfo?.default_currency?.symbol}${Number(row.without_margin_price)?.toFixed(2)}` : '-'}</TableCell>
                      <TableCell sx={{ fontWeight: idx === 0 ? 700 : 400 }}>{row.price ? `${companyInfo?.default_currency?.symbol}${Number(row.price)?.toFixed(2)}` : '-'}</TableCell>
                      <TableCell sx={{ fontWeight: idx === 0 ? 700 : 400 }}>
                        {row.margin && row.margin?.margin_value
                          ? `${row.margin?.margin_type === 'percentage' ? '%' : companyInfo?.default_currency?.symbol} ${row.margin?.margin_value} `
                          : '-'}
                      </TableCell>
                    </TableRow>
                  )) : (
                    <TableRow>
                      <TableCell colSpan={9} align="center">No diamond breakdown data</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </Box>
          </Paper>

          {/* Pricing Calculation Section */}
          <Typography variant="h6" fontWeight={700} color="text.primary" mb={2}>
            <Icon icon="mdi:calculator" style={{ verticalAlign: 'middle', marginRight: 8, fontSize: 20, color: '#1976d2' }} />
            <Box component="span" sx={{ fontSize: 13, fontWeight: 700, color: 'secondary.main' }}>Cost Calculation Comparison</Box>
          </Typography>
          <Grid container spacing={4}>
            {/* Ring Only Calculation */}
            <Grid item xs={12} md={6}>
              <Paper sx={{ bgcolor: '#fff', border: '1px solid #e0e0e0', p: 3, borderRadius: 2, boxShadow: 0 }}>
                <Typography fontWeight={700} color="text.primary" mb={2} sx={{ fontSize: 20, letterSpacing: 0.5 }}>Product Pricing Breakdown</Typography>
                <Divider sx={{ mb: 2 }} />
                {/* Cost Calculation */}
                <Typography fontWeight={700} sx={{ fontSize: 15, color: 'text.primary', mb: 1.5 }}>Cost Calculation</Typography>
                <Grid container spacing={1} alignItems="center">
                  <PricingRow
                    label="Total Diamond Cost"
                    value={`${companyInfo?.default_currency?.symbol}${Number(diamond_price_without_tariff || 0).toFixed(2)}`}
                    valueColor="gray"
                  />
                  <PricingRow
                    label="Total Setting Cost"
                    value={`${companyInfo?.default_currency?.symbol}${Number(detailData?.total_metal_without_band_without_tariff_price || 0).toFixed(2)}`}
                  />
                  <PricingRow
                    label="Labour"
                    value={`${companyInfo?.default_currency?.symbol}${Number(detailData?.total_with_band_labor_charge_without_tariff || 0).toFixed(2)}`}
                  />
                   <PricingRow
                    label="Other Charges"
                    value={`${companyInfo?.default_currency?.symbol}${detailData?.total_with_band_other_charge_without_tariff ? Number(detailData?.total_with_band_other_charge_without_tariff)?.toFixed(2) : 0.00}`}
                  />
                  <PricingRow
                    label="Duty"
                    value={(() => {
                        const metal = Number(detailData?.total_metal_without_band_without_tariff_price) || 0;
                        const diamond = Number(diamond_price_without_tariff) || 0;
                        const labour = Number(detailData?.total_with_band_labor_charge_without_tariff) || 0;
                        const otherCharges = Number(detailData?.total_with_band_other_charge_without_tariff) || 0;
                        const tariff = Number(detailData?.tariff_percentage) || 0;
                        const base = metal + diamond + labour + otherCharges;
                        const value = (base * tariff / 100).toFixed(2);

                        return `${companyInfo?.default_currency?.symbol}${value} ` + (tariff ? `(${tariff}%)` : '(0%)');
                      })()}
                    valueColor="gray"
                  />

                  <Grid item xs={12}><Divider sx={{ my: 1 }} /></Grid>

                  <PricingRow
                    label="= Landed Cost"
                    value={`${companyInfo?.default_currency?.symbol}${detailData?.final_without_band_without_margin_price || 0}`}
                    isBold
                    color="text.primary"
                  />
                </Grid>

                {/* Margin Cost */}
                <Typography fontWeight={700} sx={{ fontSize: 15, color: 'text.primary', mt: 3, mb: 1.5 }}>Margin Cost</Typography>
                <Grid container spacing={1}>
                  <PricingRow
                    label="+ Diamond Margin"
                    value={`${companyInfo?.default_currency?.symbol}${Number(diamond_price - diamond_price_without_margin || 0).toFixed(2)} (${calculateMarkupPercentage(diamond_price, diamond_price_without_margin)})`}
                    valueColor="gray"
                  />
                  <PricingRow
                    label="+ Metal Margin"
                    value={`${companyInfo?.default_currency?.symbol}${Number(detailData?.total_metal_without_band_price - detailData?.total_metal_without_band_without_margin_price || 0).toFixed(2)} (${calculateMarkupPercentage(detailData?.total_metal_without_band_price, detailData?.total_metal_without_band_without_margin_price)})`}
                  />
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
                    value={(() => {
                      const margin = detailData?.without_band_product_margin_details;
                      if (!margin) return `${companyInfo?.default_currency?.symbol}0.00`;
                      if (margin.margin_type === 'flat') {
                        return `${companyInfo?.default_currency?.symbol}${Number(margin.margin_amount || 0).toFixed(2)}`;
                      }
                      if (margin.margin_type === 'percentage') {
                        return `${companyInfo?.default_currency?.symbol}${Number(margin.margin_amount || 0).toFixed(2)} (${margin.margin_value || 0}%)`;
                      }

                      return `${companyInfo?.default_currency?.symbol}0.00`;
                    })()}
                  />
                </Grid>

                {/* Retail Price */}
                <Typography fontWeight={700} sx={{ fontSize: 15, color: 'text.primary', mt: 3, mb: 1.5 }}>Retail Calculation</Typography>
                <Grid container spacing={1}>
                  <PricingRow label="Subtotal (Landed Cost + Margin)" value={`${companyInfo?.default_currency?.symbol}${detailData?.final_without_band_price || 0}`} />
                  <PricingRow label="Rounding Adjustment" value={`${companyInfo?.default_currency?.symbol}${detailData?.rounding_adjustment || 0}`} valueColor="gray" />
                </Grid>

                {/* Final Price Box */}
                <Box sx={{ mt: 3, p: 2, bgcolor: '#f0fdf4', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Typography sx={{ fontSize: 14, fontWeight: 700 }}>Final Retail Price</Typography>
                  <Typography sx={{ fontSize: 20, fontWeight: 800 }}>
                    {companyInfo?.default_currency?.symbol}{detailData?.final_without_band_price || 0}
                  </Typography>
                </Box>
              </Paper>
            </Grid>
          </Grid>

        </Box>
      </Card>

      <Dialog
        open={openGLBDialog}
        onClose={handleCloseGLBDialog}
        fullWidth
        maxWidth="lg"
      >
        <DialogTitle sx={{ m: 0, p: 2, position: 'relative' }}>
          <IconButton
            aria-label="close"
            onClick={handleCloseGLBDialog}
            sx={{
              position: 'absolute',
              right: 0,
              top: 0,
              zIndex: 1,
            }}
            size="large"
          >
            <CloseIcon fontSize="medium" />
          </IconButton>
        </DialogTitle>
        <DialogContent
          sx={{
            height: '75vh',
            p: 0,
          }}
        >
          <Box sx={{ width: '100%', height: '100%' }}>
            {detailId !== 0 ? (
              <>
                {detailData?.product_type === "Three stone" && (
                  <ClientSideCanvasRenderComponent
                    detailData={detailData}
                    jsonFile={imageBaseUrl + configSettings?.configurator?.find((val: any) => val?.key === 'three-stone')?.config_setting?.find((val: any) => val?.key === 'configJson')?.file_path}
                    vjsonFile={imageBaseUrl + configSettings?.configurator?.find((val: any) => val?.key === 'three-stone')?.config_setting?.find((val: any) => val?.key === 'vjson')?.file_path}
                    bandKey={companyInfo?.web_setting?.band_glb_key}
                    glbKey={companyInfo?.web_setting?.three_stone_glb_key}
                    showBand={false}
                    centerDiamond={firstLetterUpperCaseText(detailData?.center_stone_sort_code)}
                    sideDiamond={firstLetterUpperCaseText(detailData?.CPDO?.[0]?.stone_sort_code)}
                    uv_glb={imageBaseUrl + configSettings?.configurator?.find((val: any) => val?.key === 'three-stone')?.config_setting?.find((val: any) => val?.key === 'UV')?.file_path}
                    metalData={detailData?.CPMO?.[0]?.metal_id}
                  />
                )}
              </>
            ) : (
              <>
                {detailData?.product_type === "Three stone" &&
                  (
                    <ServerSideCanvasRenderComponent
                      detailData={detailData}
                      jsonFile={imageBaseUrl + configSettings?.configurator?.find((val: any) => val?.key === 'three-stone')?.config_setting?.find((val: any) => val?.key === 'configJson')?.file_path}
                      vjsonFile={imageBaseUrl + configSettings?.configurator?.find((val: any) => val?.key === 'three-stone')?.config_setting?.find((val: any) => val?.key === 'vjson')?.file_path}
                      bandKey={companyInfo?.web_setting?.band_glb_key}
                      glbKey={companyInfo?.web_setting?.three_stone_glb_key}
                      showBand={false}
                      centerDiamond={firstLetterUpperCaseText(detailData?.center_stone_sort_code)}
                      sideDiamond={firstLetterUpperCaseText(detailData?.CPDO[0].stone_sort_code)}
                      uv_glb={imageBaseUrl + configSettings?.configurator?.find((val: any) => val?.key === 'three-stone')?.config_setting?.find((val: any) => val?.key === 'UV')?.file_path}
                      metalData={detailData?.CPMO[0].metal_id}
                    />
                  )
                }
              </>
            )}
          </Box>
        </DialogContent>
      </Dialog>

      <Dialog
        open={isMarginInfoShow.show}
        onClose={handleInfoClose}
        fullWidth
        maxWidth="md"
      >
        <DialogTitle>Margin Information</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {isMarginInfoShow?.label === "Metal price" &&
              <Box>
                {detailData?.CPMO &&
                  Array.from({ length: Math.ceil(detailData.CPMO.length / 3) }).map((_, rowIdx) => (
                    <Grid container spacing={3} key={rowIdx} sx={{ mb: 2 }}>
                      {detailData.CPMO.slice(rowIdx * 3, rowIdx * 3 + 3).map((item: any, colIdx: number) => (
                        <Grid item xs={12} md={4} key={item.id || colIdx}>
                          {/* <Paper elevation={2} sx={{ p: 2, borderRadius: 2 }}> */}
                          {[
                            ["Product Type", item.product_type],
                            ["Margin Type", item.margin_detail?.margin_type],
                            ["Apply Type", item.margin_detail?.margin_apply_type],
                            ["Margin Price", item.margin_detail?.price_margin]
                          ].map(([label, value], i) => (
                            <Box key={i} sx={{ display: 'flex', mb: 1 }}>
                              <Typography sx={{ fontWeight: 500, minWidth: 110, fontSize: '14px', color: 'text.primary' }}>
                                {label}
                              </Typography>
                              <Typography sx={{ ml: 1, fontSize: '14px', color: 'text.secondary' }}>
                                :  {value ?? '-'}
                              </Typography>
                            </Box>
                          ))}
                          {/* </Paper> */}
                        </Grid>
                      ))}
                    </Grid>
                  ))
                }
              </Box>
            }
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleInfoClose}>Close</Button>
        </DialogActions>
      </Dialog>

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

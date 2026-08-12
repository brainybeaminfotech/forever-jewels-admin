// ** MUI Imports
import { Icon } from '@iconify/react'
import { Grid, Card, Typography, IconButton, Button, Box, Divider, Paper, Dialog, DialogTitle, DialogContent, CircularProgress, Table, TableHead, TableRow, TableCell, TableBody, Tooltip, FormHelperText, Switch } from '@mui/material'
import dynamic from 'next/dynamic';
import Router, { useRouter } from 'next/router'
import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { appErrors } from 'src/AppConstants';
import WebButton from 'src/componets/Button';
import { BRACELET_CONFIGURATOR_PRICE_FIND, CONFIG_DROP_DOWN_LIST, GET_CONFIG_SETTINGS_DETAIL } from 'src/services/AdminServices';
import { CompanyInfoContext } from 'src/context/company_info'
import VisibilityIcon from '@mui/icons-material/Visibility';
import { firstLetterUpperCaseText } from 'src/utils/sharedFunction';
import CloseIcon from '@mui/icons-material/Close';
import { backButtonStyle, isNotNilOrBlank } from 'src/componets/consts';
import { calculateMarkupPercentage, filterCutsByTypeAndStone } from 'src/utils/helper';
import { Controller, useForm } from 'react-hook-form';
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper';
import TCCAutoComplete from 'src/customComponents/Form-Elements/auto-complete';
import TccInput from 'src/customComponents/Form-Elements/inputField';
import { ColorClarityStoneType, DiamondType, StoneType } from 'src/data/enum';
import { PricingRow } from 'src/utils/PricingRow'
import ConfigDetailsPage from '../print';
import { downloadPdfFromContainer } from 'src/utils/pdfExport';

const ServerSideCanvasRenderComponent = dynamic(
    () => import("src/@core/components/common/canvas-render/index"),
    {
        ssr: false,
    }
);

const DetailsData = () => {

    const router = useRouter();
    const { id } = router.query;

    const { handleSubmit, control, watch, setValue, formState: { errors }, getValues } = useForm();

    const [detailData, setDetailData] = useState<any>()
    const [configSettings, setConfigSettings] = useState<any>()
    const { companyInfo } = useContext(CompanyInfoContext)
    const imageBaseUrl = companyInfo?.web_setting?.image_base_url
    const [openGLBDialog, setOpenGLBDialog] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [configDropDownDataList, setConfigDropDownDataList] = useState<any>();
    const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
    const [printData, setPrintData] = useState<any>(null);

    const pdfContainerRef = useRef<HTMLDivElement | null>(null);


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
            const data = await CONFIG_DROP_DOWN_LIST(`is_bracelet=1`);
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

    const braceletConfiguratorPriceFind = async (productId: number, data: any) => {
        if (data?.diamondType?.id !== undefined && data?.stone?.id !== undefined) {

            const payload = {
                "id_color": data?.stone?.is_diamond === StoneType?.Diamond && data?.diamondType?.id !== DiamondType?.NoDiamond ? data?.colorClarity?.id_color : null,
                "id_clarity": data?.stone?.is_diamond === StoneType?.Diamond && data?.diamondType?.id !== DiamondType?.NoDiamond ? data?.colorClarity?.id_clarity : null,
                "id_cut": data?.stoneCut?.id || null,
                "id_diamond_cut": data?.diamondCut?.id || null,
                "alternate_id_stone": data?.isAlternateStone ? data?.alternateStone?.id : data?.stone?.id,
                "alternate_id_cut": data?.isAlternateStone ? data?.stoneCut?.id : null,
                "alternate_id_color": data?.stone?.is_diamond === StoneType?.Diamond && !data?.isAlternateStone ? data?.colorClarity?.id_color : null,
                "alternate_id_clarity": data?.stone?.is_diamond === StoneType?.Diamond && !data?.isAlternateStone ? data?.colorClarity?.id_clarity : null,
                "id_stone": data?.stone?.id,
                "diamond_type": data?.diamondType?.id,
                "id_metal_tone": data?.headMetalTone?.id || null,
            }

            try {
                const data = await BRACELET_CONFIGURATOR_PRICE_FIND(productId, payload);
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
        getConfigData()
        getConfigDropDownData()
    }, [])


    const handleOpenGLBDialog = () => {
        setOpenGLBDialog(true);
    };

    const handleCloseGLBDialog = () => {
        setOpenGLBDialog(false);
    };

    const onSubmit = (data: any) => {
        braceletConfiguratorPriceFind(id as any, data);
    };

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

    const selectedStone = watch("stone");

    const centerDiamondType = useMemo(
        () =>
            configDropDownDataList?.stone_type_list
                ?.filter((item: any) => item?.stone_type_id?.includes(1))
                ?.map((item: any) => ({
                    id: item.value,
                    name: item.diamond_name,
                })) || [],
        [configDropDownDataList, selectedStone?.is_diamond]
    )

    const diamondType = watch("diamondType")?.id;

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

    useEffect(() => {
        if (options && options.length > 0) {
            setValue('colorClarity', { ...options[0], name: options[0]?.name, id: options[0]?.id });
        } else {
            setValue('colorClarity', null);
        }
    }, [diamondType, options, setValue]);

    useEffect(() => {
        if (watch("stone")?.is_diamond !== StoneType?.Diamond) {
            setValue('isAlternateStone', false);
        }
    }, [watch("stone")?.is_diamond])

    // The gemstone-portion cut targets the main stone when it's a gemstone,
    // otherwise the alternate stone when the alternate toggle is on.
    const isAlternateStoneWatch = watch("isAlternateStone");
    const alternateStoneWatch = watch("alternateStone");
    const gemstoneCutStoneId = isAlternateStoneWatch ? alternateStoneWatch?.id : selectedStone?.id;

    const stoneCutOptions = useMemo(
        () => filterCutsByTypeAndStone(configDropDownDataList?.cutsList, diamondType, gemstoneCutStoneId)
            .map((item: any) => ({ name: item?.value, id: item?.id })),
        [configDropDownDataList, diamondType, gemstoneCutStoneId]
    );

    // Diamond-portion cut always targets the main stone's own id (only relevant when the main stone is a diamond)
    const diamondCutOptions = useMemo(
        () => filterCutsByTypeAndStone(configDropDownDataList?.cutsList, diamondType, selectedStone?.id)
            .map((item: any) => ({ name: item?.value, id: item?.id })),
        [configDropDownDataList, diamondType, selectedStone?.id]
    );

    useEffect(() => {
        setValue('stoneCut', stoneCutOptions?.[0] || null);
    }, [stoneCutOptions, setValue]);

    useEffect(() => {
        setValue('diamondCut', diamondCutOptions?.[0] || null);
    }, [diamondCutOptions, setValue]);

    useEffect(() => {
        if (configDropDownDataList) {
            setValue('diamondType', centerDiamondType[0]);
            setValue('headMetalTone', null);
            configDropDownDataList?.gemstoneList?.length && setValue('stone', configDropDownDataList?.gemstoneList?.filter((item: any) => item.is_diamond === 1)[0] || null);
            setValue('alternateStone', configDropDownDataList?.gemstoneList?.length ? configDropDownDataList?.gemstoneList?.filter((item: any) => item.is_diamond === 2)[0] : null);
        }
    }, [configDropDownDataList, setValue]);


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

    const diamond_price = detailData?.total_stone_price
    const diamond_price_without_margin = detailData?.total_stone_price_without_margin

    const sideStoneArray = detailData?.config_product_diamond_details

    const combinedStoneArray = sideStoneArray;

    if (isLoading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <>
            <Box sx={{ mb: 2 }}>
                <WebButton
                    sx={backButtonStyle}
                    startIcon={<Icon icon='material-symbols:arrow-back-rounded' />}
                    variant='contained'
                    fontColor='black'
                    onClick={() => Router.back()}
                >
                    Back
                </WebButton>
            </Box>

            <Paper elevation={3} sx={{ p: 4, borderRadius: 3, mb: 5 }}>
                <form style={{ width: '100%' }} onSubmit={handleSubmit(onSubmit)} onChange={handleSubmit(onSubmit)}>
                    <Grid container spacing={3}>
                        {/* Diamond Type */}
                        {watch("diamondType") && <Grid item xs={12} sm={4} md={watch("isAlternateStone") ? 2.5 : 3}>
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
                                            options={centerDiamondType}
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
                        </Grid>}

                        {/* Stone */}
                        <Grid item xs={12} sm={4} md={watch("isAlternateStone") ? 2.5 : 3}>
                            <InputFieldWrapper label='Stone'>
                                <Controller
                                    name="stone"
                                    control={control}
                                    rules={{ required: 'Stone is required' }}
                                    render={({ field }) => (
                                        <TCCAutoComplete
                                            {...field}
                                            fullWidth
                                            value={field?.value}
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
                        {watch("stone")?.is_diamond === StoneType?.Diamond && watch("diamondType")?.id !== DiamondType?.NoDiamond  && (
                            <Grid item xs={3} sm={3} md={watch("isAlternateStone") ? 2 : 3}>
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

                        {/* Stone */}
                        {watch("alternateStone") && watch("isAlternateStone") && <Grid item xs={12} sm={4} md={3}>
                            <InputFieldWrapper label='Alternate Stone'>
                                <Controller
                                    name="alternateStone"
                                    control={control}
                                    rules={{ required: 'Stone is required' }}
                                    render={({ field }) => (
                                        <TCCAutoComplete
                                            {...field}
                                            fullWidth
                                            value={field?.value}
                                            onChange={(event: any, newValue: any) => {
                                                field.onChange(newValue)
                                            }}
                                            getOptionLabel={(option: any) => option?.name || ''}
                                            id="alternateStone"
                                            size='small'
                                            options={configDropDownDataList?.gemstoneList?.filter((t: any) => t?.is_diamond === watch("alternateStone")?.is_diamond) || []}
                                            error={!!errors.alternateStone}
                                            renderInput={(params: any) =>
                                                <TccInput
                                                    {...params}
                                                    label="Alternate Stone"
                                                    error={!!errors.alternateStone}
                                                />
                                            }
                                        />
                                    )}
                                />
                                {errors.alternateStone && <FormHelperText error>{typeof errors.alternateStone.message === 'string' ? errors.alternateStone.message : ''}</FormHelperText>}
                            </InputFieldWrapper>
                        </Grid>}

                        {/* Gemstone Cut */}
                        {(watch("stone")?.is_diamond !== StoneType?.Diamond || watch("isAlternateStone")) && (
                            <Grid item xs={12} sm={4} md={watch("stone")?.is_diamond === StoneType?.Diamond ? 2 : 3}>
                                <InputFieldWrapper label='Cut'>
                                    <Controller
                                        name="stoneCut"
                                        control={control}
                                        render={({ field }) => (
                                            <TCCAutoComplete
                                                {...field}
                                                fullWidth
                                                value={
                                                    (isNotNilOrBlank(field?.value) && stoneCutOptions?.some((opt: any) => opt.id === field.value?.id))
                                                        ? field.value
                                                        : (stoneCutOptions?.[0] || null)
                                                }
                                                onChange={(event: any, newValue: any) => field.onChange(newValue)}
                                                getOptionLabel={(option: any) => option?.name || ''}
                                                id="cut"
                                                size='small'
                                                options={stoneCutOptions || []}
                                                error={!!errors.stoneCut}
                                                renderInput={(params: any) =>
                                                    <TccInput
                                                        {...params}
                                                        label="Cut"
                                                        error={!!errors.stoneCut}
                                                    />
                                                }
                                            />
                                        )}
                                    />
                                    {errors.stoneCut && <FormHelperText error>{typeof errors.stoneCut.message === 'string' ? errors.stoneCut.message : ''}</FormHelperText>}
                                </InputFieldWrapper>
                            </Grid>
                        )}

                        {/* Diamond Cut */}
                        {watch("stone")?.is_diamond === StoneType?.Diamond && (
                            <Grid item xs={12} sm={4} md={2}>
                                <InputFieldWrapper label='Diamond Cut'>
                                    <Controller
                                        name="diamondCut"
                                        control={control}
                                        render={({ field }) => (
                                            <TCCAutoComplete
                                                {...field}
                                                fullWidth
                                                value={
                                                    (isNotNilOrBlank(field?.value) && diamondCutOptions?.some((opt: any) => opt.id === field.value?.id))
                                                        ? field.value
                                                        : (diamondCutOptions?.[0] || null)
                                                }
                                                onChange={(event: any, newValue: any) => field.onChange(newValue)}
                                                getOptionLabel={(option: any) => option?.name || ''}
                                                id="diamond-cut"
                                                size='small'
                                                options={diamondCutOptions || []}
                                                error={!!errors.diamondCut}
                                                renderInput={(params: any) =>
                                                    <TccInput
                                                        {...params}
                                                        label="Diamond Cut"
                                                        error={!!errors.diamondCut}
                                                    />
                                                }
                                            />
                                        )}
                                    />
                                    {errors.diamondCut && <FormHelperText error>{typeof errors.diamondCut.message === 'string' ? errors.diamondCut.message : ''}</FormHelperText>}
                                </InputFieldWrapper>
                            </Grid>
                        )}

                        {/* Head Metal Tone  */}
                        <Grid item xs={12} sm={4} md={watch("diamondType")?.id === DiamondType?.NoDiamond ? 2 : 3}>
                            <InputFieldWrapper label='Metal Tone'>
                                <Controller
                                    name="headMetalTone"
                                    control={control}
                                    rules={{ required: false }}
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
                                                    label="Metal Tone"
                                                    error={!!errors.headMetalTone}
                                                />
                                            }
                                        />
                                    )}
                                />
                                {errors.diamondType && <FormHelperText error>{typeof errors.diamondType.message === 'string' ? errors.diamondType.message : ''}</FormHelperText>}
                            </InputFieldWrapper>
                        </Grid>

                        {/* Switch  */}
                       {watch("stone")?.is_diamond === StoneType?.Diamond && <Grid item xs={2} sm={2} md={2} >
                            <InputFieldWrapper label='Alternate Stone'>
                                <Controller
                                    name="isAlternateStone"
                                    control={control}
                                    defaultValue={false}
                                    render={({ field }: any) => (
                                        <Switch
                                            checked={field.value}
                                            onChange={(event: any, newValue: any) => field.onChange(newValue)}
                                            color="primary"
                                        />
                                    )}
                                />
                            </InputFieldWrapper>
                        </Grid>}
                    </Grid>
                </form>
            </Paper>

            <Card elevation={4} sx={{ bgcolor: '#f3f4f6', p: 0, borderRadius: 4, boxShadow: 3 }}>
                <Box sx={{ mx: 'auto', p: { xs: 2, sm: 4, md: 6 } }}>
                    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, mb: 6, pb: 4, borderBottom: '1px solid #e5e7eb' }}>
                        <Box>
                            <Typography variant="h5" fontWeight={700} color="primary.main" sx={{ fontSize: { xs: 16, sm: 18 } }}>
                                Bracelet Configurator Product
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
                                        {detailData?.product_title.toUpperCase() ?? '-'}
                                    </Typography>
                                    <Typography color="primary" sx={{ display: 'flex', alignItems: 'center', fontSize: 12 }}>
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
                                        {companyInfo?.default_currency?.symbol}{detailData?.final_price ?? '-'}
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
                            const metalsArr = detailData?.metal_master_data?.filter((t: any) => t?.id === Number(detailData?.config_product_metal_details?.id_metal)) || [];

                            const allMetalType = (type: string) => metalsArr.find(
                                (item: any) => item && item.name && item.name.toLowerCase() === type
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

                    <Grid container spacing={2} sx={{ mb: 6 }}>
                        <Grid item xs={12} md={4} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start', height: '100%' }}>
                            <Typography variant="h6" fontWeight={700} color="primary.main" mb={2} sx={{ fontSize: 15, display: 'flex', alignItems: 'center' }}>
                                <Icon icon="mdi:necklace" style={{ verticalAlign: 'middle', marginRight: 8, fontSize: 20, color: '#1976d2' }} />
                                <Box component="span" sx={{ fontSize: 13, fontWeight: 700, color: 'secondary.main' }}>Metal Jewelry Component Details</Box>
                            </Typography>
                            <Paper sx={{ p: 4, borderRadius: 3, bgcolor: '#fff', border: '1px solid #e0e0e0', boxShadow: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', flexGrow: 1 }}>
                                <Grid container spacing={2}>
                                    {[
                                        ["Bracelet no", detailData?.bracelet_no],
                                        ["Style no", detailData?.style_no],
                                        ["Product style", detailData?.product_style],
                                        ['Product length', detailData?.length_value],
                                        ["Metal weight type", detailData?.metal_weight_type],
                                        ["Metal name", detailData?.config_product_metal_details?.metal_name],
                                        ["Metal karat", detailData?.config_product_metal_details?.karat_name ? `${detailData?.config_product_metal_details?.karat_name} k` : '-'],
                                        ["Metal weight", `${detailData?.config_product_metal_details?.metal_wt ? detailData?.config_product_metal_details?.metal_wt?.toFixed(3) : 0} gm`],
                                        ["Metal Price", `${detailData?.config_product_metal_details?.metal_price ? companyInfo?.default_currency?.symbol + ' ' + Number(detailData?.config_product_metal_details?.metal_price)?.toFixed(2) : companyInfo?.default_currency?.symbol + ' 0'}`],

                                    ].map(([label, value], idx) => (
                                        <Grid key={idx} item xs={12} sm={12}>
                                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                <Typography sx={{ fontSize: 13, textAlign: 'left', fontWeight: 700, width: '50%' }}>{label}</Typography>
                                                <Typography sx={{ fontSize: 13, textAlign: 'left', width: '50%' }}>: {value ?? '-'}</Typography>
                                            </Box>
                                        </Grid>
                                    ))}
                                </Grid>
                            </Paper>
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
                                        <TableCell sx={{ fontWeight: 700, fontSize: 10 }}>Stone Name</TableCell>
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
                                    {combinedStoneArray?.length > 0 ? combinedStoneArray?.map((row: any) => (
                                        <TableRow>
                                            <TableCell>{row?.stone_type} <span style={{ color: '#888', fontSize: 10 }}>({row?.type || "Side"})</span></TableCell>
                                            <TableCell>{row?.stone_name || "-"}</TableCell>
                                            <TableCell>{firstLetterUpperCaseText(row?.diamond_shape_name) || "-"}</TableCell>
                                            <TableCell>{row?.diamond_color_name || "-"}</TableCell>
                                            <TableCell>{row?.diamond_clarity_value || "-"}</TableCell>
                                            <TableCell>{row?.diamond_cut_value ?? "-"}</TableCell>
                                            <TableCell>{row?.dia_count || "-"}</TableCell>
                                            <TableCell>{row?.diamond_carat_size && row?.dia_count ? `${Number(row?.diamond_carat_size * row?.dia_count).toFixed(3)} ct` : '-'}</TableCell>
                                            <TableCell>{row?.diamond_carat_size ? `${Number(row?.diamond_carat_size)?.toFixed(3)} ct` : '-'}</TableCell>
                                            <TableCell>{row?.diamond_price ? `${companyInfo?.default_currency?.symbol}${Number(row?.diamond_price / (row?.diamond_carat_size * row?.dia_count))?.toFixed(2)}` : '-'}</TableCell>
                                            <TableCell>{row?.total_diamond_price_without_margin ? `${companyInfo?.default_currency?.symbol}${Number(row?.total_diamond_price_without_margin)?.toFixed(2)}` : '-'}</TableCell>
                                            <TableCell>{row?.total_diamond_price ? `${companyInfo?.default_currency?.symbol}${Number(row?.total_diamond_price)?.toFixed(2)}` : '-'}</TableCell>
                                            <TableCell>
                                                {row?.margin && row?.margin?.margin_value
                                                    ? `${row?.margin?.margin_type === 'percentage' ? '%' : companyInfo?.default_currency?.symbol} ${row?.margin?.margin_value} `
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
                                        value={`${companyInfo?.default_currency?.symbol}${Number(detailData?.total_stone_price_withOut_tariff || 0).toFixed(2)}`}
                                        valueColor="gray"
                                    />
                                    <PricingRow
                                        label="Total Setting Cost"
                                        value={`${companyInfo?.default_currency?.symbol}${Number(detailData?.total_metal_price_withOut_tariff || 0).toFixed(2)}`}
                                    />
                                    <PricingRow
                                        label="Labour"
                                        value={`${companyInfo?.default_currency?.symbol}${Number(detailData?.total_labour_charge_withOut_tariff || 0).toFixed(2)}`}
                                    />
                                    <PricingRow
                                        label="Other Charges"
                                        value={`${companyInfo?.default_currency?.symbol}${Number(detailData?.total_other_charge_withOut_tariff || 0).toFixed(2)}`}
                                    />
                                    <PricingRow
                                        label="Duty"
                                        value={(() => {
                                            const metal = Number(detailData?.total_metal_price_withOut_tariff) || 0;
                                            const diamond = Number(detailData?.total_stone_price_withOut_tariff) || 0;
                                            const labour = Number(detailData?.total_labour_charge_withOut_tariff) || 0;
                                            const tariff = Number(detailData?.tariff_percentage) || 0;
                                            const base = metal + diamond + labour;
                                            const value = (base * tariff / 100).toFixed(2);

                                            return `${companyInfo?.default_currency?.symbol}${value} ` + (tariff ? `(${tariff}%)` : '(0%)');
                                        })()}
                                        valueColor="gray"
                                    />

                                    <Grid item xs={12}><Divider sx={{ my: 1 }} /></Grid>

                                    <PricingRow
                                        label="= Landed Cost"
                                        value={`${companyInfo?.default_currency?.symbol}${detailData?.final_price_with_out_margin || 0}`}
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
                                        value={`${companyInfo?.default_currency?.symbol}${Number(detailData?.total_metal_price - detailData?.total_metal_price_without_margin || 0).toFixed(2)} (${calculateMarkupPercentage(detailData?.total_metal_price, detailData?.total_metal_price_without_margin)})`}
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
                                            const margin = detailData?.product_margin_details;
                                            if (!margin) return `${companyInfo?.default_currency?.symbol}0.00`;
                                            if (margin.margin_type === 'flat') {
                                                return `${companyInfo?.default_currency?.symbol}${Number(margin.margin_price || 0).toFixed(2)}`;
                                            }
                                            if (margin.margin_type === 'percentage') {
                                                return `${companyInfo?.default_currency?.symbol}${Number(margin.margin_price || 0).toFixed(2)} (${margin.margin_value || 0}%)`;
                                            }

                                            return `${companyInfo?.default_currency?.symbol}0.00`;
                                        })()}
                                    />
                                </Grid>

                                {/* Retail Price */}
                                <Typography fontWeight={700} sx={{ fontSize: 15, color: 'text.primary', mt: 3, mb: 1.5 }}>Retail Calculation</Typography>
                                <Grid container spacing={1}>
                                    <PricingRow label="Subtotal (Landed Cost + Margin)" value={`${companyInfo?.default_currency?.symbol}${detailData?.final_price || 0}`} />
                                    <PricingRow label="Rounding Adjustment" value={`${companyInfo?.default_currency?.symbol}${detailData?.rounding_adjustment || 0}`} valueColor="gray" />
                                </Grid>

                                {/* Final Price Box */}
                                <Box sx={{ mt: 3, p: 2, bgcolor: '#f0fdf4', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <Typography sx={{ fontSize: 14, fontWeight: 700 }}>Final Retail Price</Typography>
                                    <Typography sx={{ fontSize: 20, fontWeight: 800 }}>
                                        {companyInfo?.default_currency?.symbol}{detailData?.final_price || 0}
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
                        <ServerSideCanvasRenderComponent
                            detailData={detailData && detailData}
                            jsonFile={imageBaseUrl + configSettings?.configurator?.filter((value: any) => value?.key === 'bracelete')[0]?.config_setting[1]?.file_path}
                            vjsonFile={imageBaseUrl + configSettings?.configurator?.filter((value: any) => value?.key === 'bracelete')[0]?.config_setting[0]?.file_path}
                            glbKey={companyInfo?.web_setting?.glb_key}
                            centerDiamond={firstLetterUpperCaseText(detailData?.config_product_diamond_details?.[0]?.stone_sort_code)}
                            sideDiamond={firstLetterUpperCaseText(detailData?.config_product_diamond_details?.[1]?.stone_sort_code)}
                            uv_glb={imageBaseUrl + configSettings?.configurator?.filter((value: any) => value?.key === 'bracelete')[0]?.config_setting[2]?.file_path}
                            metalData={detailData?.config_product_metal_details?.id_metal}
                        />
                    </Box>
                </DialogContent>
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
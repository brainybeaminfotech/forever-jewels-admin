// ** MUI Imports
import { Icon } from '@iconify/react'
import { Grid, Card, Typography, IconButton, Button, FormHelperText, Box, Divider, Paper, Dialog, DialogTitle, DialogContent, CircularProgress, Table, TableHead, TableRow, TableCell, TableBody, Tooltip } from '@mui/material'
import dynamic from 'next/dynamic';
import Router, { useRouter } from 'next/router'
import { useContext, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';

import { appErrors, StoneType, STUD_PUSH_BACK_TYPE } from 'src/AppConstants';
import WebButton from 'src/componets/Button';
import { CONFIG_DROP_DOWN_LIST, GET_CONFIG_SETTINGS_DETAIL, GET_STUD_CONFIG_PRODUCT_DETAIL, GET_STUD_PRICE } from 'src/services/AdminServices';
import { CompanyInfoContext } from 'src/context/company_info'
import VisibilityIcon from '@mui/icons-material/Visibility';
import { calculateMarkupPercentage, filterCutsByTypeAndStone } from 'src/utils/helper';
import { firstLetterUpperCaseText } from 'src/utils/sharedFunction';
import CloseIcon from '@mui/icons-material/Close';
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper';
import TCCAutoComplete from 'src/customComponents/Form-Elements/auto-complete';
import TccInput from 'src/customComponents/Form-Elements/inputField';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { backButtonStyle, isNotNilOrBlank } from 'src/componets/consts';
import { ColorClarityStoneType, DiamondType } from 'src/data/enum';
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
    const [detailData, setDetailData] = useState<any>()
    const [detailId, setDetailId] = useState(0)
    const [configSettings, setConfigSettings] = useState<any>()
    const { companyInfo } = useContext(CompanyInfoContext)
    const imageBaseUrl = companyInfo?.web_setting?.image_base_url
    const [openGLBDialog, setOpenGLBDialog] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [configDropDownDataList, setConfigDropDownDataList] = useState<any>();
    const [studPriceData, setStudPriceData] = useState<any>();
    const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
    const [printData, setPrintData] = useState<any>(null);
    const [studBackOptions, setStudBackOptions] = useState<any>([]);

    const { handleSubmit, control, watch, setValue, formState: { errors }, getValues } = useForm();

    const hasInitialApiCalled = useRef(false);
    const debounceTimeout: any = useRef(null);
    const pdfContainerRef = useRef<HTMLDivElement | null>(null);

    // ---- Three Stone Detail Api ----

    const getAllApi = async (productId: number) => {
        try {
            const data = await GET_STUD_CONFIG_PRODUCT_DETAIL(productId);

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
            const data = await CONFIG_DROP_DOWN_LIST(`is_earring=1`);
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

    const getPriceFind = async (allData: any) => {
        if (detailData) {
            const payload = {
                "color": allData?.diamondType?.id !== DiamondType?.NoDiamond ? allData?.colorClarity?.id_color || null : null,
                "clarity": allData?.diamondType?.id !== DiamondType?.NoDiamond ? allData?.colorClarity?.id_clarity || null : null,
                "cut": allData?.cut?.id || null,
                "side_diamond_cut": allData?.sideCut?.id || null,
                "diamond_type": allData?.diamondType?.id,
                "side_diamond_type": allData?.sideDiamondType?.id || null,
                "id_stone": allData?.stone?.id,
                "id_stud_push": allData?.studPush?.id || null,
                "id_stud_back": allData?.studBack?.id || null,
                "side_diamond_color": allData?.sideColorClarity?.id_color || null,
                "side_diamond_clarity": allData?.sideColorClarity?.id_clarity || null,
                "id_metal_tone": allData?.headMetalTone?.id || null,
            }

            try {
                const data = await GET_STUD_PRICE(detailData?.id, payload);
                if (data.code === 200 || data.code === "200") {
                    setStudPriceData(data?.data)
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
        getConfigDropDownData()
        getConfigData()
    }, [])


    const selectedStone = watch("stone");

    const centerDiamondType = useMemo(
        () =>
            configDropDownDataList?.stone_type_list
                ?.filter((item: any) => item?.stone_type_id?.includes(1))
                ?.map((item: any) => ({
                    id: item.value,
                    name:
                        selectedStone?.is_diamond === StoneType.diamond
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

    const colorDiamondType = watch("diamondType")?.id;
    const sideDiamondTypeId = watch("sideDiamondType")?.id;

    const options = useMemo(() => {
        let filteredList = configDropDownDataList?.colorClarityList || [];
        if (colorDiamondType === ColorClarityStoneType.Natural) {
            filteredList = filteredList.filter((item: any) => item.is_diamond_type === ColorClarityStoneType.Natural || item.is_diamond_type === ColorClarityStoneType.Both);
        } else if (colorDiamondType === ColorClarityStoneType.LabGrown) {
            filteredList = filteredList.filter((item: any) => item.is_diamond_type === ColorClarityStoneType.LabGrown || item.is_diamond_type === ColorClarityStoneType.Both);
        }

        return filteredList.map((item: any) => ({
            ...item,
            name: `${item?.color_name} / ${item?.clarity_name}`,
            id: `${item?.color_name} / ${item?.clarity_name}`
        }));
    }, [configDropDownDataList, colorDiamondType]);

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

    // Side stones are always diamonds, so side cuts are matched against the fixed "Diamond" stone entry
    const sideDiamondStoneId = useMemo(
        () => configDropDownDataList?.gemstoneList?.find((item: any) => item.is_diamond === StoneType.diamond)?.id,
        [configDropDownDataList]
    );

    const cutOptions = useMemo(
        () => filterCutsByTypeAndStone(configDropDownDataList?.cutsList, colorDiamondType, selectedStone?.id)
            .map((item: any) => ({ name: item?.value, id: item?.id })),
        [configDropDownDataList, colorDiamondType, selectedStone?.id]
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

    useEffect(() => {
        if (options && options.length > 0) {
            setValue('colorClarity', { ...options[0], name: options[0]?.name, id: options[0]?.id });
        } else {
            setValue('colorClarity', null);
        }
    }, [colorDiamondType, options, setValue]);


    useEffect(() => {
        if (sideColorOptions && sideColorOptions.length > 0) {
            setValue('sideColorClarity', { ...sideColorOptions[0], name: sideColorOptions[0]?.name, id: sideColorOptions[0]?.id });
        } else {
            setValue('sideColorClarity', null);
        }
    }, [sideDiamondType, sideColorOptions, setValue]);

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
    }, [selectedStone?.is_diamond, centerDiamondType, sideDiamondType]);

    useEffect(() => {
        if (configDropDownDataList) {
            setValue('diamondType', centerDiamondType[0]);
            setValue('sideDiamondType', sideDiamondType[0]);
            setValue('stone', configDropDownDataList?.gemstoneList?.filter((item: any) => item.is_diamond === 1)[0] || null);
        }
    }, [configDropDownDataList, setValue]);

    useEffect(() => {
        if (watch("stone")?.is_diamond === StoneType?.gemstone) {
            setValue('colorClarity', null)
        } else if (configDropDownDataList) {
            setValue(
                'colorClarity',
                options?.length
                    ? {
                        ...options[0],
                        name: `${options[0]?.color_name} / ${options[0]?.clarity_name}`,
                        id: `${options[0]?.color_name} / ${options[0]?.clarity_name}`
                    }
                    : null
            );
        }
    }, [watch("stone")?.is_diamond, configDropDownDataList]);

    useEffect(() => {
        const productId: string = id as string
        if (productId !== undefined) {
            getAllApi(parseInt(productId))
            setDetailId(parseInt(productId))
        }
    }, [router.isReady])

    useEffect(() => {
        if (detailData) {
            if (!configDropDownDataList || hasInitialApiCalled.current) return;

            const defaultDiamondType = centerDiamondType[0] || null;
            const defaultSideDiamondType = sideDiamondType[0] || null;
            const defaultStone = configDropDownDataList?.gemstoneList?.find((item: any) => item.is_diamond === 1) || null;
            const defaultColorClarity = options?.[0];
            const defaultSideColorClarity = sideColorOptions?.[0];

            const colorClarityFormatted = defaultColorClarity
                ? {
                    ...defaultColorClarity,
                    name: `${defaultColorClarity.color_name} / ${defaultColorClarity.clarity_name}`,
                    id: `${defaultColorClarity.color_name} / ${defaultColorClarity.clarity_name}`,
                }
                : null;

            const sideColorClarityFormatted = defaultSideColorClarity
                ? {
                    ...defaultSideColorClarity,
                    name: `${defaultSideColorClarity.color_name} / ${defaultSideColorClarity.clarity_name}`,
                    id: `${defaultSideColorClarity.color_name} / ${defaultSideColorClarity.clarity_name}`,
                }
                : null;

            const defaultStudPush = configDropDownDataList?.studPushList?.map((item: any) => ({
                    ...item,
                    name: item?.name,
                    id: item?.id
                }))?.[0] || null;

            const allBacks = configDropDownDataList?.studBackList || [];
            const matchedBacks = allBacks.filter((b: any) =>
                Array.isArray(defaultStudPush?.back_type_id) && defaultStudPush.back_type_id.includes(b?.id)
            );

            const defaultStudBack = matchedBacks?.map((item: any) => ({
                    name: item?.name,
                    id: item?.id
                }))?.[0] || null;

            setValue('diamondType', defaultDiamondType);
            setValue('sideDiamondType', defaultSideDiamondType);
            setValue('stone', defaultStone);
            setValue('cut', null);
            setValue('sideCut', null);
            setValue('colorClarity', colorClarityFormatted);
            setValue('studPush', defaultStudPush);
            setValue('studBack', defaultStudBack);
            setValue('sideColorClarity', sideColorClarityFormatted);
            setValue('headMetalTone', null);

            getPriceFind({
                diamondType: defaultDiamondType,
                sideDiamondType: defaultSideDiamondType,
                stone: defaultStone,
                cut: null,
                sideCut: null,
                colorClarity: colorClarityFormatted,
                studPush: defaultStudPush,
                studBack: defaultStudBack,
                sideColorClarity: sideColorClarityFormatted,
                headMetalTone: null,
            });

            hasInitialApiCalled.current = true;
        }

    }, [configDropDownDataList, detailData]);

    useEffect(() => {
        if(watch('studPush')){
            const defaultStudPush = watch('studPush');
            const allBacks = configDropDownDataList?.studBackList || [];
            const matchedBacks = allBacks.filter((b: any) =>
                Array.isArray(defaultStudPush?.back_type_id) && defaultStudPush.back_type_id.includes(b?.id)
            );
            setValue('studBack', matchedBacks?.map((item: any) => ({
                name: item?.name,
                id: item?.id
            }))?.[0] || null);
            setStudBackOptions(matchedBacks);
        }
    },[watch('studPush')])

    const diamondTypeWatch = useWatch({ control, name: 'diamondType' });
    const sideDiamondTypeWatch = useWatch({ control, name: 'sideDiamondType' });
    const stoneWatch = useWatch({ control, name: 'stone' });
    const cutWatch = useWatch({ control, name: 'cut' });
    const sideCutWatch = useWatch({ control, name: 'sideCut' });
    const colorClarityWatch = useWatch({ control, name: 'colorClarity' });
    const studPushWatch = useWatch({ control, name: 'studPush' });
    const studBackWatch = useWatch({ control, name: 'studBack' });
    const sideColorClarityWatch = useWatch({ control, name: 'sideColorClarity' });
    const headMetalToneWatch = useWatch({ control, name: 'headMetalTone' });

    useEffect(() => {
        if (!hasInitialApiCalled.current) return;

        const isValid =
            diamondTypeWatch &&
            stoneWatch &&
            cutWatch &&
            ((stoneWatch?.is_diamond === StoneType?.diamond && colorClarityWatch) ||
                stoneWatch?.is_diamond === StoneType?.gemstone);

        if (debounceTimeout.current) {
            clearTimeout(debounceTimeout.current);
        }

        if (isValid) {
            debounceTimeout.current = setTimeout(() => {
                getPriceFind({
                    diamondType: diamondTypeWatch,
                    sideDiamondType: sideDiamondTypeWatch,
                    stone: stoneWatch,
                    cut: cutWatch,
                    sideCut: sideCutWatch,
                    colorClarity: colorClarityWatch,
                    studPush: studPushWatch,
                    studBack: studBackWatch,
                    sideColorClarity: sideColorClarityWatch,
                    headMetalTone: headMetalToneWatch
                });
            }, 400);
        }

        return () => {
            if (debounceTimeout.current) {
                clearTimeout(debounceTimeout.current);
            }
        };
    }, [diamondTypeWatch, sideDiamondTypeWatch, stoneWatch, cutWatch, sideCutWatch, colorClarityWatch, studPushWatch, studBackWatch, sideColorClarityWatch, headMetalToneWatch, router]);

    const handleOpenGLBDialog = () => {
        setOpenGLBDialog(true);
    };

    const handleCloseGLBDialog = () => {
        setOpenGLBDialog(false);
    };

    const onSubmit = (data: any) => {
        getPriceFind(data);
    };

    if (isLoading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    const sideStoneArray = studPriceData?.all_diamonds?.map((item:any) => {
        return {
            ...item,
            "diamond_color": watch("sideColorClarity")?.color_name || null,
            "diamond_clarity": watch("sideColorClarity")?.clarity_name || null,
        }
    } ) || []

    const centerDiamond = {
        "id": studPriceData?.center_stone_id,
        "price": studPriceData?.center_dia_price,
        "stone": watch("stone")?.name || '',
        "margin_detail": studPriceData?.center_dia_margin_detail,
        "dia_cts": null,
        "dia_size": null,
        "group_id": null,
        "count": 1,
        "weight": studPriceData?.center_dia_wt_value,
        "diamond_cut": watch("cut")?.name || null,
        "stone_price": studPriceData?.center_dia_price_without_margin,
        "shape_name": studPriceData?.center_dia_shape_name,
        "diamond_color": watch("colorClarity")?.color_name || null,
        "diamond_cut_id": null,
        "diamond_clarity": watch("colorClarity")?.clarity_name || null,
        "diamond_mm_size": null,
        "stone_sort_code": studPriceData?.center_stone_sort_code,
        "per_stone_weight": studPriceData?.center_dia_wt_value,
        "diamond_Diamond_cut": studPriceData?.center_Diamond_cut,
        "without_margin_price": studPriceData?.center_dia_price_without_margin,
        "Diamond_shape_sort_code": null,
        "type": "Center"
    };

    const studPriceDataWithSelection = {
        ...(studPriceData || {}),
        stone: watch("stone")?.name || null,
        diamond_color:watch("colorClarity")?.color_name || null,
        diamond_clarity:watch("colorClarity")?.clarity_name || null,
        diamond_cut: watch("cut")?.value || null,
    }

    const combinedStoneArray = sideStoneArray ? [centerDiamond, ...sideStoneArray] : [centerDiamond];

    const diamond_price = studPriceData?.side_diamond_price + studPriceData?.center_dia_price

    const sideDiamondPriceWithOutMargin = studPriceData?.all_diamonds?.map((t: any) => t?.without_margin_price).reduce((a: any, b: any) => a + b, 0)

    const diamond_price_without_margin = sideDiamondPriceWithOutMargin + studPriceData?.center_dia_price_without_margin

    const sideDiamondPriceWithOutTariff = studPriceData?.all_diamonds?.map((t: any) => t?.without_tariff_price).reduce((a: any, b: any) => a + b, 0)


    const diamond_price_without_tariff = sideDiamondPriceWithOutTariff + studPriceData?.center_dia_stone_price_without_tariff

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

            {/* Header */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <WebButton startIcon={<Icon icon='material-symbols:arrow-back-rounded' />
                }
                    sx={backButtonStyle}
                    fontColor='black'
                    variant='contained' onClick={() => Router.back()}>
                    Back
                </WebButton>
            </Box>

            {/* Form Section */}
            {Object.keys(getValues())?.length !== 0 && <Paper elevation={3} sx={{ p: 4, borderRadius: 3, mb: 5 }}>
                <form style={{ width: '100%' }} onSubmit={handleSubmit(onSubmit)}>
                    <Grid container spacing={3}>
                        {/* Diamond Type */}
                        <Grid item xs={12} sm={4} md={4}>
                            <InputFieldWrapper label='Diamond type'>
                                <Controller
                                    name="diamondType"
                                    control={control}
                                    rules={{ required: 'Diamond type is required' }}
                                    render={({ field }) => (
                                        <TCCAutoComplete
                                            {...field}
                                            fullWidth
                                            value={field.value || centerDiamondType[0]}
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
                        <Grid item xs={12} sm={4} md={4}>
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
                        <Grid item xs={12} sm={4} md={4}>
                            <InputFieldWrapper label='Stone'>
                                <Controller
                                    name="stone"
                                    control={control}
                                    rules={{ required: 'Stone is required' }}
                                    render={({ field }) => (
                                        <TCCAutoComplete
                                            {...field}
                                            fullWidth
                                            value={field.value || configDropDownDataList?.gemstoneList?.[0] || null}
                                            onChange={(event: any, newValue: any) => {
                                                field.onChange(newValue)

                                                // setValue("cut", null)
                                                // setValue("colorClarity", null)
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
                        {watch("stone")?.is_diamond === StoneType?.diamond &&  watch("diamondType")?.id !== DiamondType?.NoDiamond && (
                            <Grid item xs={12} sm={4} md={4}>
                                <InputFieldWrapper label='Color & Clarity'>
                                    <Controller
                                        name="colorClarity"
                                        control={control}
                                        rules={{ required: 'Color & Clarity is required' }}
                                        render={({ field }) => (
                                            <TCCAutoComplete
                                                {...field}
                                                value={field.value || options?.[0] || null}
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
                            <Grid item xs={12} sm={4} md={4}>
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
                        <Grid item xs={12} sm={4} md={4}>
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

                        <Grid item xs={12} sm={4} md={4}>
                            <InputFieldWrapper label='Stud Push'>
                                <Controller
                                    name="studPush"
                                    control={control}
                                    rules={{ required: 'Stud Push is required' }}
                                    render={({ field }) => (
                                        <TCCAutoComplete
                                            {...field}
                                            fullWidth
                                            value={field.value || configDropDownDataList?.studPushList?.[0] || null}
                                            onChange={(event: any, newValue: any) => field.onChange(newValue)}
                                            getOptionLabel={(option: any) => option?.name || ''}
                                            id="stud-push"
                                            size='small'
                                            options={configDropDownDataList?.studPushList || []}
                                            error={!!errors.studPush}
                                            renderInput={(params: any) =>
                                                <TccInput
                                                    {...params}
                                                    label="Stud Push"
                                                    error={!!errors.studPush}
                                                />
                                            }
                                        />
                                    )}
                                />
                                {errors.studPush && <FormHelperText error>{typeof errors.studPush.message === 'string' ? errors.studPush.message : ''}</FormHelperText>}
                            </InputFieldWrapper>
                        </Grid>

                        <Grid item xs={12} sm={4} md={4}>
                            <InputFieldWrapper label='Stud Back'>
                                <Controller
                                    name="studBack"
                                    control={control}
                                    rules={{ required: 'Stud Back is required' }}
                                    render={({ field }) => (
                                        <TCCAutoComplete
                                            {...field}
                                            fullWidth
                                            value={field.value || studBackOptions?.[0] || null}
                                            onChange={(event: any, newValue: any) => field.onChange(newValue)}
                                            getOptionLabel={(option: any) => option?.name || ''}
                                            id="stud-back"
                                            size='small'
                                            options={studBackOptions || []}
                                            error={!!errors.studBack}
                                            renderInput={(params: any) =>
                                                <TccInput
                                                    {...params}
                                                    label="Stud Back"
                                                    error={!!errors.studBack}
                                                />
                                            }
                                        />
                                    )}
                                />
                                {errors.studBack && <FormHelperText error>{typeof errors.studBack.message === 'string' ? errors.studBack.message : ''}</FormHelperText>}
                            </InputFieldWrapper>
                        </Grid>

                        <Grid item xs={12} sm={4} md={4}>
                            <InputFieldWrapper label='Side Diamond Color & Clarity'>
                                <Controller
                                    name="sideColorClarity"
                                    control={control}
                                    rules={{ required: 'Side Diamond Color & Clarity is required' }}
                                    render={({ field }) => (
                                        <TCCAutoComplete
                                            {...field}
                                            value={field.value || sideColorOptions?.[0] || null}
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
                            <InputFieldWrapper label='Metal Tone'>
                                <Controller
                                    name="headMetalTone"
                                    control={control}
                                    rules={{ required: 'Metal Tone is required' }}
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

                    </Grid>
                </form>
            </Paper>}

            <Card elevation={4} sx={{ bgcolor: '#f3f4f6', p: 0, borderRadius: 4, boxShadow: 3 }}>
                <Box sx={{ mx: 'auto', p: { xs: 2, sm: 4, md: 6 } }}>

                    {/* Header Section */}
                    <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'center' }, mb: 6, pb: 4, borderBottom: '1px solid #e5e7eb' }}>
                        <Box>
                            <Typography variant="h5" fontWeight={700} color="primary.main" sx={{ fontSize: { xs: 16, sm: 18 } }}>
                                Stud Configurator Product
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
                                onClick={() => handleDownloadPDF(studPriceDataWithSelection)}
                            >
                                {isDownloadingPdf ? 'Generating PDF...' : 'Download PDF'}
                            </Button>
                            {/* <Button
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
                            </Button> */}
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
                                        {studPriceData?.name.toUpperCase() ?? '-'}
                                    </Typography>
                                    <Typography color="primary" sx={{ display: 'flex', alignItems: 'center', fontSize: 12 }}>
                                        <Icon icon="mdi:barcode" style={{ marginRight: 6, fontSize: 14, color: '#90caf9' }} />
                                        SKU: <Box component="span" sx={{ fontWeight: 500, ml: 1, fontSize: 12 }}>{studPriceData?.sku ?? '-'}</Box>
                                    </Typography>
                                </Box>
                                {/* Vertical border next to price section */}
                                <Box sx={{ display: { xs: 'none', sm: 'block' }, height: '60px', borderLeft: '2px solid #90caf9', mx: 2 }} />
                                <Box sx={{ width: { xs: '100%', sm: '20%' }, textAlign: { xs: 'center', sm: 'right' } }}>
                                    <Typography variant="body2" color="primary.main" sx={{ mb: 1, fontWeight: 700, letterSpacing: 1, fontSize: 12 }}>
                                        PRODUCT PRICE
                                    </Typography>
                                    <Typography variant="h6" fontWeight={700} color="success.dark" sx={{ mb: 1, fontSize: { xs: 15, sm: 17 } }}>
                                        {companyInfo?.default_currency?.symbol}{studPriceData?.total_price ?? '-'}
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
                            const metalsArr = studPriceData?.metal_master_data?.filter((t: any) => t?.id === Number(detailData?.metal_id)) || [];

                            const allMetalType = (type: string) => metalsArr.find(
                                (item: any) => item && item.name && item.name.toLowerCase() === type
                            );

                            let metalsToShow = studPriceData?.metal_master_data;
                            if (allMetalType('gold')) {
                                metalsToShow = studPriceData?.metal_master_data?.filter((metal: any) => metal.name.toLowerCase() === 'gold');
                            } else if (allMetalType('platinum')) {
                                metalsToShow = studPriceData?.metal_master_data?.filter((metal: any) => metal.name.toLowerCase() === "platinum");
                            } else if (allMetalType('silver')) {
                                metalsToShow = studPriceData?.metal_master_data?.filter((metal: any) => metal.name.toLowerCase() === 'silver');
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
                        {/* Left: Jewelry Section */}
                        <Grid item xs={12} md={4} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start', height: '100%' }}>
                            <Typography variant="h6" fontWeight={700} color="primary.main" mb={2} sx={{ fontSize: 15, display: 'flex', alignItems: 'center' }}>
                                <Icon icon="mdi:necklace" style={{ verticalAlign: 'middle', marginRight: 8, fontSize: 20, color: '#1976d2' }} />
                                <Box component="span" sx={{ fontSize: 13, fontWeight: 700, color: 'secondary.main' }}>Metal Jewelry Component Details</Box>
                            </Typography>
                            <Paper sx={{ p: 4, borderRadius: 3, bgcolor: '#f9fafb', border: '1px solid #e0e0e0', boxShadow: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                                {(() => {
                                    const metalDetails = [
                                        ["Style No", studPriceData?.style_no ?? "-"],
                                        ["Karat", studPriceData?.karat_name ? `${studPriceData?.karat_name} K` : "-"],
                                        ["Metal", studPriceData?.metal_master_data?.find((item: any) => item.id === Number(studPriceData?.metal_id))?.name ?? "-"],
                                        ["Metal weight", studPriceData?.metal_wt ? `${Number(studPriceData?.metal_wt).toFixed(3)} gm` : "-"],
                                        ["Metal price", studPriceData?.metal_price_without_margin ? `${companyInfo?.default_currency?.symbol} ${Number(studPriceData.metal_price_without_margin)?.toFixed(2)}` : "-"]
                                    ];

                                    return (
                                        <Grid container spacing={2} alignItems="center">
                                            {metalDetails.map(([label, value], idx) => (
                                                <Grid item xs={12} key={idx}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                                        <Typography sx={{ fontSize: 13, textAlign: 'left', fontWeight: 700, width: '50%' }}>{label}</Typography>
                                                        <Typography sx={{ fontSize: 13, textAlign: 'left', width: '50%' }}>: {value}</Typography>
                                                    </Box>
                                                </Grid>
                                            ))}
                                        </Grid>
                                    );
                                })()}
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
                                    {combinedStoneArray?.length > 0 ? combinedStoneArray.map((row: any, idx: number) => {
                                        return (
                                            <TableRow key={row?.id || idx}>
                                                <TableCell>{watch("stone")?.name || "-"} <span style={{ color: '#888', fontSize: 10 }}>({row?.type || "Side"})</span></TableCell>
                                                <TableCell>{row?.shape_name || "-"}</TableCell>
                                                <TableCell>{row?.diamond_color || "-"}</TableCell>
                                                <TableCell>{row?.diamond_clarity || "-"}</TableCell>
                                                <TableCell>{row?.diamond_cut || "-"}</TableCell>
                                                <TableCell>{row?.count || "-"}</TableCell>
                                                <TableCell>{row?.weight ? `${Number(row?.weight * row?.count).toFixed(4)} ct` : '-'}</TableCell>
                                                <TableCell>{row?.weight ? `${Number(row?.weight)?.toFixed(4)} ct` : '-'}</TableCell>
                                                <TableCell>{row?.price ? `${companyInfo?.default_currency?.symbol}${Number(row?.price / (row?.weight * row?.count))?.toFixed(2)}` : '-'}</TableCell>
                                                <TableCell>{row?.price ? `${companyInfo?.default_currency?.symbol}${Number(row?.without_margin_price)?.toFixed(2)}` : '-'}</TableCell>
                                                <TableCell>{row?.price ? `${companyInfo?.default_currency?.symbol}${Number(row?.price)?.toFixed(2)}` : '-'}</TableCell>
                                                <TableCell>
                                                    {row?.margin_detail && row?.margin_detail?.margin_value
                                                        ? `${row?.margin_detail?.margin_type === 'percentage' ? '%' : companyInfo?.default_currency?.symbol} ${row?.margin_detail?.margin_value} `
                                                        : '-'}
                                                </TableCell>
                                            </TableRow>
                                        )
                                    }) : (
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
                                        value={`${companyInfo?.default_currency?.symbol}${Number(studPriceData?.metal_price_without_tariff_price || 0).toFixed(2)}`}
                                    />
                                    <PricingRow
                                        label="Labour"
                                        value={`${companyInfo?.default_currency?.symbol}${Number(studPriceData?.labour_charge_without_tariff || 0).toFixed(2)}`}
                                    />
                                    <PricingRow
                                        label="Other Charge"
                                        value={`${companyInfo?.default_currency?.symbol}${Number(studPriceData?.other_charge_without_tariff || 0).toFixed(2)}`}
                                    />
                                    <PricingRow
                                        label="Duty"
                                        value={(() => {
                                            const metal = Number(studPriceData?.metal_price_without_tariff_price) || 0;
                                            const diamond = Number(diamond_price_without_tariff) || 0;
                                            const labour = Number(studPriceData?.labour_charge_without_tariff) || 0;
                                            const other = Number(studPriceData?.other_charge_without_tariff) || 0;
                                            const tariff = Number(studPriceData?.tariff_percentage) || 0;
                                            const base = metal + diamond + labour + other;
                                            const value = (base * tariff / 100).toFixed(2);

                                            return `${companyInfo?.default_currency?.symbol}${value} ` + `(${tariff}%)`;
                                        })()}
                                        valueColor="gray"
                                    />

                                    <Grid item xs={12}><Divider sx={{ my: 1 }} /></Grid>

                                    <PricingRow
                                        label="= Landed Cost"
                                        value={`${companyInfo?.default_currency?.symbol}${studPriceData?.total_price_with_out_margin || 0}`}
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
                                        value={`${companyInfo?.default_currency?.symbol}${Number(studPriceData?.metal_price - studPriceData?.metal_price_without_margin || 0).toFixed(2)} (${calculateMarkupPercentage(studPriceData?.metal_price, studPriceData?.metal_price_without_margin)})`}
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
                                        value={`${companyInfo?.default_currency?.symbol}${Number(studPriceData?.product_margin_detail?.price_after_margin || 0).toFixed(2)}${studPriceData?.product_margin_detail?.margin_type === 'percentage' ? ` (${studPriceData?.product_margin_detail?.margin_value || 0}%)` : ''}`}
                                    />
                                </Grid>

                                {/* Retail Price */}
                                <Typography fontWeight={700} sx={{ fontSize: 15, color: 'text.primary', mt: 3, mb: 1.5 }}>Retail Calculation</Typography>
                                <Grid container spacing={1}>
                                    <PricingRow label="Subtotal (Landed Cost + Margin)" value={`${companyInfo?.default_currency?.symbol}${studPriceData?.total_price || 0}`} />
                                    <PricingRow label="Rounding Adjustment" value={`${companyInfo?.default_currency?.symbol}${studPriceData?.rounding_adjustment || 0}`} valueColor="gray" />
                                </Grid>

                                {/* Final Price Box */}
                                <Box sx={{ mt: 3, p: 2, bgcolor: '#f0fdf4', borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <Typography sx={{ fontSize: 14, fontWeight: 700 }}>Final Retail Price</Typography>
                                    <Typography sx={{ fontSize: 20, fontWeight: 800 }}>
                                        {companyInfo?.default_currency?.symbol}{studPriceData?.total_price || 0}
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
                            jsonFile={imageBaseUrl + configSettings?.configurator?.filter((value: any) => value?.key === 'stud-configurator')[0]?.config_setting?.find((val: any) => val?.key === 'configJson')?.file_path}
                            vjsonFile={imageBaseUrl + configSettings?.configurator?.filter((value: any) => value?.key === 'stud-configurator')[0]?.config_setting?.find((val: any) => val?.key === 'vjson')?.file_path}
                            bandKey={companyInfo?.web_setting?.band_glb_key}
                            glbKey={companyInfo?.web_setting?.stud_glb_key}
                            centerDiamond={firstLetterUpperCaseText(watch('stone')?.sort_code)}
                            uv_glb={imageBaseUrl + configSettings?.configurator?.filter((value: any) => value?.key === 'stud-configurator')[0]?.config_setting[2]?.file_path}
                            metalData={detailData?.metal_id}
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
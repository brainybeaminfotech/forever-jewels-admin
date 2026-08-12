import { Box, Button, Card, CardContent, Divider, FormControl, FormHelperText, Grid } from "@mui/material"
import Router, { useRouter } from "next/router"
import { appErrors, COLORS, DEFAULT_STATUS_CODE_SUCCESS } from "src/AppConstants"
import WebButton from "src/componets/Button"
import TccInput from "src/customComponents/Form-Elements/inputField"
import { useEffect, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { yupResolver } from "@hookform/resolvers/yup"
import * as yup from 'yup'
import TCCAutoComplete from "src/customComponents/Form-Elements/auto-complete"
import { InputFieldWrapper } from "src/customComponents/Form-Elements/inputField/input-field-wrapper"
import { Icon } from "@iconify/react"
import { Label20Medium } from "src/componets/typography"
import { ADD_LOOSE_DIAMOND, EDIT_LOOSE_DIAMOND, LOOSE_DIAMOND_ALL_MASTER, LOOSE_DIAMOND_DETAIL } from "src/services/AdminServices"
import toast from "react-hot-toast"
import { DIAMOND_ORIGIN } from "src/data/enum"
type FormValues = {
    stock_id: string,
    availability: string,
    stone: string,
    stone_type: string,
    shape: string,
    weight: string,
    color: string,
    clarity: string,
    mm_size: string,
    seive_size: string,
    cut_grade: string,
    polish: string,
    symmetry: string,
    fluorescence_intensity: string,
    fluorescence_color: string,
    measurements: string,
    lab: string,
    certificate: string,
    certificate_url: string,
    fancy_color: string,
    fancy_color_intensity: string,
    fancy_color_overtone: string,
    depth_per: string,
    table_per: string,
    girdle_per: string,
    culet_size: string,
    sort_description: string,
    long_description: string,
    country: string,
    state: string,
    city: string,
    in_matched_pair_separable: string,
    pair_stock: string,
    image_link: string,
    video_link: string,
    growth_type: string,
    price_ct: string,
    quantity: string,
    order_time_compare_price: string,
};


const AddDiamond = () => {

    // ** state

    const [decodedId, setDecodedId] = useState<any>()
    const [masterData, setMasterData] = useState<Record<string, any>>({});
    const [loading, setLoading] = useState(false)

    // ** const 

    const route = useRouter()
    const { id }: any = route.query

    // ** useEffect
    useEffect(() => {
        if (id) {
            const decoded = Buffer.from(id as string, 'base64').toString('utf-8')
            setDecodedId(decoded)
        }
    }, [id])

    //** Function to get a loose diamond by id
    const getStock = async (decodedId: string): Promise<boolean> => {
        setLoading(true);
        try {
            const data = await LOOSE_DIAMOND_DETAIL(decodedId);
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                setValue('stock_id', data?.data?.stock_id);
                setValue('availability', data?.data?.availability_id);
                setValue('stone', data?.data?.stone_id);
                setValue('stone_type', data?.data?.stone_type === "natural" ? '1' : '2');
                setValue('shape', data?.data?.shape_id);

                setValue('weight', data?.data?.weight);
                setValue('color', data?.data?.color_id);
                setValue('clarity', data?.data?.clarity_id);
                setValue('mm_size', data?.data?.mm_size);
                setValue('seive_size', data?.data?.seive_size);

                setValue('cut_grade', data?.data?.cut_grade_id);
                setValue('polish', data?.data?.polish_id);
                setValue('symmetry', data?.data?.symmetry_id);
                setValue('fluorescence_intensity', data?.data?.fluorescence_intensity_id);
                setValue('fluorescence_color', data?.data?.fluorescence_color_id);

                setValue('measurements', data?.data?.measurements);
                setValue('lab', data?.data?.lab_id);
                setValue('certificate', data?.data?.certificate); // mapped
                setValue('certificate_url', data?.data?.certificate_url);
                setValue('fancy_color', data?.data?.fancy_color_id);

                setValue('fancy_color_intensity', data?.data?.fancy_color_intensity_id);
                setValue('fancy_color_overtone', data?.data?.fancy_color_overtone_id);
                setValue('depth_per', data?.data?.depth_per);
                setValue('table_per', data?.data?.table_per);
                setValue('girdle_per', data?.data?.girdle_per);

                setValue('culet_size', data?.data?.culet_size);
                setValue('sort_description', data?.data?.sort_description);
                setValue('long_description', data?.data?.long_description);
                setValue('country', data?.data?.country_id);
                setValue('state', data?.data?.state_id);

                setValue('city', data?.data?.city_id);
                setValue('in_matched_pair_separable', data?.data?.in_matched_pair_separable);
                setValue('pair_stock', data?.data?.pair_stock);
                setValue('image_link', data?.data?.image_link);
                setValue('video_link', data?.data?.video_link);

                setValue('growth_type', data?.data?.growth_type_id);
                setValue('order_time_compare_price', data?.data?.order_time_compare_price);
                setValue('price_ct', data?.data?.price_ct); // mapped
                setValue('quantity', data?.data?.quantity);

            } else {
                toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message);
        } finally {
            setLoading(false);
        }

        return false;
    };

    useEffect(() => {
        if (decodedId) {
            getStock(decodedId);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [decodedId])

    const schema = yup.object().shape({
        stock_id: yup.string().required("Stock ID is required"),
        weight: yup
            .number()
            .typeError("Weight must be a number")
            .required("Weight is required"),
        availability: yup.string().nullable().required("Availability is required"),
        quantity: yup
            .number()
            .required("Quantity is required")
            .typeError("Quantity must be a number"),
        
        order_time_compare_price: yup
            .number()
            .typeError("Rate must be a number")
            .required("Rate is required"),

        price_ct: yup
            .number()
            .typeError("Price must be a number")
            .required("Price is required"),
        measurements: yup.string().required("Measurements is required"),
        shape: yup.string().required("Shape is required"),
        color: yup.string().required("Color is required"),
        stone: yup.string().required("Stone is required"),
        stone_type: yup.string().required("Stone Type is required"),

        cut_grade: yup.string().nullable(),
        clarity: yup.string().nullable(),
        mm_size: yup.string().nullable(),
        seive_size: yup.string().nullable(),
        polish: yup.string().nullable(),

        symmetry: yup.string().nullable(),
        fluorescence_intensity: yup.string().nullable(),
        fluorescence_color: yup.string().nullable(),
        lab: yup.string().nullable(),
        certificate: yup.string().nullable(),

        certificate_url: yup.string().nullable(),
        fancy_color: yup.string().nullable(),
        fancy_color_intensity: yup.string().nullable(),
        fancy_color_overtone: yup.string().nullable(),
        depth_per: yup.string().nullable(),

        table_per: yup.string().nullable(),
        girdle_thin: yup.string().nullable(),
        girdle_per: yup.string().nullable(),
        culet_size: yup.string().nullable(),
        sort_description: yup.string().nullable(),

        long_description: yup.string().nullable(),
        country: yup.string().nullable(),
        state: yup.string().nullable(),
        city: yup.string().nullable(),
        in_matched_pair_separable: yup.string().nullable(),

        pair_stock: yup.string().nullable(),
        image_link: yup.string().nullable(),
        video_link: yup.string().nullable(),
        growth_type: yup.string().nullable(),
    });

    const defaultValues = {
        stockId: '',
        quantity: '',
        rate: '',
        company: '',
        weight: '',
        report: '',
        tableValue: '',
        depthValue: '',
        ratio: '',
        measurementHeight: '',
        measurementWidth: '',
        measurementDepth: '',
        status: '',
        shape: '',
        color: '',
        colorIntensity: '',
        clarity: '',
        lab: '',
        polish: '',
        symmetry: '',
        fluorescence: '',
        video: '',
        image: '',
        certificate: '',
        userComments: '',
        adminComments: '',
        localLocation: '',
    };

    const {
        control,
        setValue,
        reset,
        handleSubmit,
        formState: { errors }
    } = useForm<FormValues>({
        defaultValues,
        resolver: yupResolver(schema as any),
    });

    const stoneTypeData = [
        {
            "id": 1,
            "name": "Natural",
        },
        {
            "id": 2,
            "name": "Labgrown",
        },
    ]

    const stoneData: any[] = masterData?.Stone?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const stoneType = stoneTypeData?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const availability: any[] = masterData?.Availability?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const cutGrade: any[] = masterData?.CutGrade?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const fluorescenceColor: any[] = masterData?.fluorescenceColor?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const fancyColor: any[] = masterData?.fancyColor?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const fancyColorIntensity: any[] = masterData?.fancyColorIntensity?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const fancyColorOvertone = masterData?.fancyColorOvertone?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const country = masterData?.country?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const state = masterData?.state?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const city = masterData?.city?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const pairStock = masterData?.pairStock?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const growthType = masterData?.growthType?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const stoneShapeData: any[] = masterData?.Stone_shape?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const diamondColorData = masterData?.Diamond_color?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const colorData = masterData?.Diamond_color?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const diamondClarityData = masterData?.Diamond_clarity?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const diamondLabData = masterData?.lab?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const diamondPolishData = masterData?.Polish?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const diamondSymmetryData = masterData?.symmetry?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const diamondFluoreData = masterData?.fluorescenceIntensity?.map((item: any) => ({
        value: item.id,
        label: item.name,
    }));

    const getAllMasterDataApi = async () => {
        try {
            const data = await LOOSE_DIAMOND_ALL_MASTER();
            if (data.code === 200 || data.code === '200') {
                setMasterData(data?.data);
            } else {
                toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    };

    useEffect(() => {
        getAllMasterDataApi()
    }, []);

    //** Function to add loose diamond 
    const addApi = async (data: any) => {
        setLoading(true)

        let id
        if (data?.certificate) {
            id = data?.certificate.slice(data?.certificate.indexOf("?r=") + 3);
        }

        const payload: any = {
            stock_id: data?.stock_id,
            shape: data?.shape,
            color: data?.color,
            weight: data?.weight,
            total_price: data?.order_time_compare_price,
            quantity: data?.quantity,
            price_ct: data.price_ct,
            stone: data?.stone,
            availability: data.availability,
            stone_type: data.stone_type === '1' ? DIAMOND_ORIGIN?.Natural : DIAMOND_ORIGIN?.LabGrown,

            mm_size: data.mm_size || null,
            seive_size: data.seive_size || null,
            cut_grade: data.cut_grade || null,
            certificate: data.certificate || null,
            fluorescence_intensity: data.fluorescence_intensity || null,
            measurements: data.measurements || null,
            certificate_url: data.certificate_url || null,

            fancy_color: data.fancy_color || null,
            fancy_color_intensity: data.fancy_color_intensity || null,
            fancy_color_overtone: data.fancy_color_overtone || null,
            depth_per: data.depth_per || null,
            table_per: data.table_per || null,

            girdle_thin: data.girdle_thin || null,
            girdle_per: data.girdle_per || null,
            culet_size: data.culet_size || null,


            sort_description: data.sort_description || null,
            long_description: data.long_description || null,
            country: data.country || null,
            state: data.state || null,
            city: data.city || null,

            in_matched_pair_separable: data.in_matched_pair_separable || null,
            pair_stock: data.pair_stock || null,
            image_link: data.image_link || null,
            video_link: data.video_link || null,
            growth_type: data.growth_type || null,
            fluorescence_color: data.fluorescence_color || null,
            clarity: data.clarity || null,
            lab: data.lab || null,
            report: data.report || null,
            polish: data.polish || null,
            symmetry: data.symmetry || null,
            ...(data?.report
                ? { report: data.report, certificate: `https://www.igi.org/verify-your-report/?r=${data.report}` }
                : data?.certificate
                    ? { certificate: data.certificate, report: id }
                    : {}),
        }
        try {
            const data = await ADD_LOOSE_DIAMOND(payload)
            if (data.code === 200 || data.code === '200') {
                toast.success(data.message)
                route.push('/product/loose-diamond-products')
                reset()
            } else {
                return toast.error(data.message, {
                    position: 'top-right'
                })
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        } finally {
            setLoading(false)
        }
        
return false
    }

    //** Function to edit loose diamond 
    const editApi = async (decodedId: number, data: any) => {
        setLoading(true)

        let id
        if (data?.certificate) {
            id = data?.certificate.slice(data?.certificate.indexOf("?r=") + 3);
        }

        const payload: any = {
            stock_id: data?.stock_id,
            shape: data?.shape,
            color: data?.color,
            weight: data?.weight,
            total_price: data?.order_time_compare_price,
            quantity: data?.quantity,
            price_ct: data.price_ct,
            stone: data?.stone,
            availability: data.availability,
            stone_type: data.stone_type === '1' ? DIAMOND_ORIGIN?.Natural : DIAMOND_ORIGIN?.LabGrown,

            mm_size: data.mm_size || null,
            seive_size: data.seive_size || null,
            cut_grade: data.cut_grade || null,
            certificate: data.certificate || null,
            fluorescence_intensity: data.fluorescence_intensity || null,
            measurements: data.measurements || null,
            certificate_url: data.certificate_url || null,

            fancy_color: data.fancy_color || null,
            fancy_color_intensity: data.fancy_color_intensity || null,
            fancy_color_overtone: data.fancy_color_overtone || null,
            depth_per: data.depth_per || null,
            table_per: data.table_per || null,

            girdle_per: data.girdle_per || null,
            culet_size: data.culet_size || null,


            sort_description: data.sort_description || null,
            long_description: data.long_description || null,
            country: data.country || null,
            state: data.state || null,
            city: data.city || null,

            in_matched_pair_separable: data.in_matched_pair_separable || null,
            pair_stock: data.pair_stock || null,
            image_link: data.image_link || null,
            video_link: data.video_link || null,


            member_comment: data.member_comment || null,
            growth_type: data.growth_type || null,
            fluorescence_color: data.fluorescence_color || null,
            clarity: data.clarity || null,
            lab: data.lab || null,
            report: data.report || null,
            polish: data.polish || null,
            symmetry: data.symmetry || null,
            ...(data?.report
                ? { report: data.report, certificate: `https://www.igi.org/verify-your-report/?r=${data.report}` }
                : data?.certificate
                    ? { certificate: data.certificate, report: id }
                    : {}),
        }

        try {
            const data = await EDIT_LOOSE_DIAMOND(decodedId, payload)
            if (data.code === 200 || data.code === '200') {
                toast.success(data.message)
                route.push('/product/loose-diamond-products')
                reset()
            } else {
                return toast.error(data.message, {
                    position: 'top-right'
                })
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
                position: 'top-right'
            })
        } finally {
            setLoading(false)
        }

        return false
    }

    const onSubmit = (data: any) => {
        if (decodedId === undefined) {
            addApi(data)
        } else {
            editApi(decodedId, data)
        }
    }

    type FieldConfig = {
        name: keyof FormValues;
        label: string;
        required: boolean;
        type: 'input' | 'autocomplete';
        card_type: string;
        option: any
    };

    const formFieldsVariant: FieldConfig[] = [
        { name: 'stock_id', label: 'Stock Id', required: true, type: 'input', card_type: '1', option: '' },
        { name: 'weight', label: 'Weight', required: true, type: 'input', card_type: '1', option: '' },
        { name: 'order_time_compare_price', label: 'Total Price', required: true, type: 'input', card_type: '1', option: '' },
        { name: 'price_ct', label: 'Price / ct', required: true, type: 'input', card_type: '1', option: '' },
        { name: 'quantity', label: 'Quantity', required: true, type: 'input', card_type: '1', option: '' },
        { name: 'measurements', label: 'Measurements', required: true, type: 'input', card_type: '1', option: '' },
        { name: 'certificate', label: 'Certificate', required: false, type: 'input', card_type: '1', option: '' },
        { name: 'certificate_url', label: 'Certificate URL', required: false, type: 'input', card_type: '1', option: '' },
        { name: 'depth_per', label: 'Depth %', required: false, type: 'input', card_type: '1', option: '' },
        { name: 'table_per', label: 'Table %', required: false, type: 'input', card_type: '1', option: '' },
        { name: 'girdle_per', label: 'Girdle %', required: false, type: 'input', card_type: '1', option: '' },
        { name: 'sort_description', label: 'Sort Description', required: false, type: 'input', card_type: '1', option: '' },
        { name: 'long_description', label: 'Long Description', required: false, type: 'input', card_type: '1', option: '' },
        { name: 'in_matched_pair_separable', label: 'In Matched Pair Separable', required: false, type: 'input', card_type: '1', option: '' },
        { name: 'image_link', label: 'Image Link', required: false, type: 'input', card_type: '1', option: '' },
        { name: 'video_link', label: 'Video Link', required: false, type: 'input', card_type: '1', option: '' },
        { name: 'availability', label: 'Availability', required: true, type: 'autocomplete', card_type: '2', option: availability },
        { name: 'stone', label: 'Stone', required: true, type: 'autocomplete', card_type: '2', option: stoneData },
        { name: 'stone_type', label: 'Stone Type', required: true, type: 'autocomplete', card_type: '2', option: stoneType },
        { name: 'shape', label: 'Shape', required: true, type: 'autocomplete', card_type: '2', option: stoneShapeData },
        { name: 'color', label: 'Color', required: true, type: 'autocomplete', card_type: '2', option: colorData },
        { name: 'clarity', label: 'Clarity', required: false, type: 'autocomplete', card_type: '2', option: diamondClarityData },
        { name: 'mm_size', label: 'MM Size', required: false, type: 'input', card_type: '2', option: '' },
        { name: 'seive_size', label: 'Seive Size', required: false, type: 'input', card_type: '2', option: '' },
        { name: 'cut_grade', label: 'Cut Grade', required: false, type: 'autocomplete', card_type: '2', option: cutGrade },
        { name: 'polish', label: 'Polish', required: false, type: 'autocomplete', card_type: '2', option: diamondPolishData },
        { name: 'symmetry', label: 'Symmetry', required: false, type: 'autocomplete', card_type: '2', option: diamondSymmetryData },
        { name: 'fluorescence_intensity', label: 'Fluorescence Intensity', required: false, type: 'autocomplete', card_type: '2', option: diamondFluoreData },
        { name: 'fluorescence_color', label: 'Fluorescence Color', required: false, type: 'autocomplete', card_type: '2', option: fluorescenceColor },
        { name: 'lab', label: 'Lab', required: false, type: 'autocomplete', card_type: '2', option: diamondLabData },
        { name: 'fancy_color', label: 'Fancy Color', required: false, type: 'autocomplete', card_type: '2', option: fancyColor },
        { name: 'fancy_color_intensity', label: 'Fancy Color Intensity', required: false, type: 'autocomplete', card_type: '2', option: fancyColorIntensity },
        { name: 'fancy_color_overtone', label: 'Fancy Color Overtone', required: false, type: 'autocomplete', card_type: '2', option: fancyColorOvertone },
        { name: 'culet_size', label: 'Culet Size', required: false, type: 'input', card_type: '2', option: '' },
        { name: 'country', label: 'Country', required: false, type: 'autocomplete', card_type: '2', option: country },
        { name: 'state', label: 'State', required: false, type: 'autocomplete', card_type: '2', option: state },
        { name: 'city', label: 'City', required: false, type: 'autocomplete', card_type: '2', option: city },
        { name: 'growth_type', label: 'Growth Type', required: false, type: 'autocomplete', card_type: '2', option: growthType },
        { name: 'pair_stock', label: 'Pair Stock', required: false, type: 'autocomplete', card_type: '2', option: pairStock }
    ];

    return (
        <div>
            <Box display={'flex'} justifyContent={'start'} >
                <WebButton startIcon={<Icon icon='material-symbols:arrow-back-rounded' />} fontColor='black' variant='text' onClick={() => Router.push({ pathname: '/product/loose-diamond-products/' })}>
                    Back
                </WebButton>
            </Box>
            <Box
                sx={{
                    rowGap: 2,
                    columnGap: 4,
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                }}
            >
                <Label20Medium sx={{ color: '#161616', my: 5, mx: 3 }}>{decodedId ? 'Edit Diamond' : 'Add Diamond'}</Label20Medium>
                {decodedId ? '' :
                    <WebButton variant='contained' fontColor={COLORS.white} sx={{ mr: 4, height: '35px', width: 'auto' }} onClick={() => Router.push({ pathname: '/product/loose-diamond-products/bulk-upload' })}>
                        Bulk Upload
                    </WebButton>
                }
            </Box>

            <form onSubmit={handleSubmit(onSubmit)}>
                <Card sx={{ mt: 2 }}>
                    <Label20Medium variant="h6" sx={{ mb: 4, mt: 4, ml: 7 }}>
                        Inventory
                    </Label20Medium>
                    <Divider sx={{ my: 2, borderColor: '#d3d3d3' }} />
                    <CardContent >
                        <Grid container columnSpacing={7} rowSpacing={2}>
                            {formFieldsVariant.map((fieldDef) => {
                                return (
                                    <>
                                        {
                                            fieldDef.type === 'input' && fieldDef.card_type === '1' && (
                                                <Grid item xs={3} key={fieldDef.name}>
                                                    <FormControl fullWidth>
                                                        <Controller
                                                            name={fieldDef.name}
                                                            control={control}
                                                            rules={{
                                                                required: fieldDef.required
                                                                    ? `${fieldDef.label} is required`
                                                                    : false,
                                                            }}
                                                            render={({ field }) =>
                                                                <TccInput fullWidth
                                                                    label={
                                                                        <>
                                                                            {fieldDef.label}
                                                                            {fieldDef.required && <span style={{ color: 'red' }}> *</span>}
                                                                        </>
                                                                    }
                                                                    error={!!errors[fieldDef.name]} fieldName={fieldDef?.name} control={control} {...field} />
                                                            }
                                                        />
                                                        {!!errors[fieldDef.name] && (
                                                            <FormHelperText sx={{ color: 'error.main' }}>
                                                                {errors[fieldDef.name]?.message}
                                                            </FormHelperText>
                                                        )}
                                                    </FormControl>
                                                </Grid>
                                            )
                                        }
                                    </>

                                );
                            })}
                        </Grid>
                    </CardContent>
                </Card>

                <Grid container columnSpacing={4} rowSpacing={2} sx={{ mt: 0 }}>
                    <Grid item xs={8}>
                        <Card sx={{ mt: 2 }}>
                            <Label20Medium variant="h6" sx={{ mb: 4, mt: 4, ml: 7 }}>
                                Variants
                            </Label20Medium>
                            <Divider sx={{ my: 2, borderColor: '#d3d3d3' }} />
                            <CardContent >
                                <Grid container columnSpacing={7} rowSpacing={2}>
                                    {formFieldsVariant.map((fieldDef) => {
                                        return (
                                            <>
                                                {
                                                    fieldDef.type === 'autocomplete' && fieldDef.card_type === '2' && (
                                                        <Grid item xs={4} key={fieldDef.name}>
                                                            <InputFieldWrapper
                                                                label={
                                                                    <>
                                                                        {fieldDef.label}
                                                                        {fieldDef.required && <span style={{ color: 'red' }}> *</span>}
                                                                    </>
                                                                }
                                                            />
                                                            <FormControl fullWidth>
                                                                <Controller
                                                                    name={fieldDef.name}
                                                                    control={control}
                                                                    rules={{
                                                                        required: fieldDef.required
                                                                            ? `${fieldDef.label} is required`
                                                                            : false,
                                                                    }}
                                                                    render={({ field }) =>
                                                                        <TCCAutoComplete
                                                                            {...field}
                                                                            fullWidth
                                                                            options={Array.isArray(fieldDef.option) ? fieldDef.option : []}
                                                                            error={!!errors[fieldDef.name]}
                                                                            value={
                                                                                Array.isArray(fieldDef.option) &&
                                                                                fieldDef.option.find((option) => option.value == field.value) || null
                                                                            }
                                                                            onChange={(e: any, value: any) => field.onChange(value?.value)}
                                                                            renderInput={(params: any) => (
                                                                                <TccInput
                                                                                    {...params}
                                                                                    label={fieldDef.label}
                                                                                    error={!!errors[fieldDef.name]}
                                                                                    helperText={errors[fieldDef.name]?.message}
                                                                                />
                                                                            )}
                                                                        />
                                                                    }
                                                                />
                                                                {!!errors[fieldDef.name] && (
                                                                    <FormHelperText sx={{ color: 'error.main' }}>
                                                                        {errors[fieldDef.name]?.message}
                                                                    </FormHelperText>
                                                                )}
                                                            </FormControl>
                                                        </Grid>
                                                    )
                                                }

                                                {
                                                    fieldDef.type === 'input' && fieldDef.card_type === '2' && (
                                                        <Grid item xs={4} key={fieldDef.name}>
                                                            <FormControl fullWidth>
                                                                <Controller
                                                                    name={fieldDef.name}
                                                                    control={control}
                                                                    rules={{
                                                                        required: fieldDef.required
                                                                            ? `${fieldDef.label} is required`
                                                                            : false,
                                                                    }}
                                                                    render={({ field }) =>
                                                                        <TccInput fullWidth
                                                                            label={
                                                                                <>
                                                                                    {fieldDef.label}
                                                                                    {fieldDef.required && <span style={{ color: 'red' }}> *</span>}
                                                                                </>
                                                                            }
                                                                            error={!!errors[fieldDef.name]} fieldName={fieldDef?.name} control={control} {...field} />
                                                                    }
                                                                />
                                                                {!!errors[fieldDef.name] && (
                                                                    <FormHelperText sx={{ color: 'error.main' }}>
                                                                        {errors[fieldDef.name]?.message}
                                                                    </FormHelperText>
                                                                )}
                                                            </FormControl>
                                                        </Grid>
                                                    )
                                                }
                                            </>)
                                    })}
                                </Grid>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>

                <Box sx={{ display: "flex", justifyContent: "flex-end", mt: 4 }}>
                    <WebButton
                        type="submit"
                        variant="contained"
                        sx={{ mr: 2, width: '100px' }}
                        disabled={loading}
                        isLoading={loading}
                    >
                        {loading ? <span className='loader'></span> : `${decodedId ? 'Edit' : 'ADD'}`}
                    </WebButton>
                    {!id &&
                        <WebButton
                            sx={{ width: '100px' }}
                            variant="outlined"
                            fontColor={COLORS.black}
                            onClick={() => {
                                reset(
                                    {
                                        mm_size: '',
                                        seive_size: '',
                                        stock_id: '',
                                        price_ct: '',
                                        measurements: '',
                                        certificate_url: '',
                                        depth_per: '',
                                        table_per: '',
                                        girdle_per: '',
                                        long_description: '',
                                        sort_description: '',
                                        in_matched_pair_separable: '',
                                        image_link: '',
                                        video_link: '',
                                        culet_size: '',
                                        order_time_compare_price: '',
                                    }
                                )
                            }}
                        >
                            Cancel
                        </WebButton>
                    }
                </Box>
            </form>
        </div>
    )
}
export default AddDiamond

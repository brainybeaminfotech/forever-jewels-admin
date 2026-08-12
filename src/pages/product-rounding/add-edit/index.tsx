import { Box, Card, Divider, Grid, Radio, RadioGroup, FormControlLabel, FormControl, Tooltip, Switch, Typography, IconButton } from "@mui/material";
import { Icon } from '@iconify/react';
import WebButton from "src/componets/Button";
import { backButtonStyle } from "src/componets/consts";
import { Label12SemiBold, Label14SemiBold, Label18SemiBold } from "src/componets/typography";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from "yup";
import TccInput from "src/customComponents/Form-Elements/inputField";
import TccSelect from "src/customComponents/Form-Elements/select";
import { useEffect, useState } from "react";
import { ProductTypeList } from "src/utils/constant";
import { useRouter } from "next/router";
import { ADD_EDIT_PRODUCT_ROUNDING, GET_PRODUCT_ROUNDING, GET_PRODUCT_ROUNDING_DETAILS } from "src/services/AdminServices";
import toast from "react-hot-toast";
import { priceRoundingType } from "src/data/enum";
import { appErrors } from "src/AppConstants";

// Validation schema
const schema = yup.object().shape({
    roundingType: yup.string().required('Rounding Type is required'),
    allowDecimals: yup.boolean(),
    decimalPlaces: yup
        .number()
        .transform((value, originalValue) => (originalValue === '' ? undefined : value))
        .when('allowDecimals', {
            is: true,
            then: s => s.required('Decimal Places is required').oneOf([1, 2], 'Number of Decimal Places must be 1 or 2'),
            otherwise: s => s.notRequired()
        }),
    roundingValue: yup
        .mixed()
        .when(['allowDecimals', 'decimalPlaces'], {
            is: (allowDecimals: boolean, decimalPlaces: number) => allowDecimals === true,
            then: yup
                .number()
                .typeError('Rounding Value must be a number')
                .required('Rounding Value is required')
                .test('decimal-range', function (value) {
                    const { decimalPlaces } = this.parent;
                    if (decimalPlaces === 1) {
                        if (typeof value !== 'number' || value === undefined || value < 0.1 || value > 0.9) {
                            return this.createError({ message: 'Rounding Value must be between 0.1 and 0.9' });
                        }
                        // Check for exactly 1 digit after decimal
                        if (!/^\d\.\d$/.test(String(value))) {
                            return this.createError({ message: 'Rounding Value must have exactly 1 digit after the decimal point' });
                        }
                    } else if (decimalPlaces === 2) {
                        if (typeof value !== 'number' || value === undefined || value < 0.01 || value > 0.99) {
                            return this.createError({ message: 'Rounding Value must be between 0.01 and 0.99' });
                        }
                        // Check for exactly 2 digits after decimal
                        if (!/^\d\.\d{2}$/.test(String(value))) {
                            return this.createError({ message: 'Rounding Value must have exactly 2 digits after the decimal point' });
                        }
                    }
                    return true;
                }),
            otherwise: yup
                .number()
                .typeError('Rounding Value must be a number')
                .required('Rounding Value is required')
                .min(0, 'Rounding Value must be between 0 and 9')
                .max(9, 'Rounding Value must be between 0 and 9')
                .integer('Rounding Value must be an integer'),
        }),
    productType: yup.string().required('Product Type is required'),
});

const ProductRounding = () => {
    const {
        control,
        handleSubmit,
        watch,
        getValues,
        formState: { errors },
        setValue
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            roundingType: 'up',
            roundingValue: '',
            allowDecimals: false,
            decimalPlaces: 1,
            productType: '',
            is_active: '1',
        }
    });

    const roundingType = watch('roundingType');
    const allowDecimals = watch('allowDecimals');
    const decimalPlaces = watch('decimalPlaces');
    const roundingValue = watch('roundingValue');
    const productType = watch('productType');
    const router = useRouter()

    const [preview, setPreview] = useState<any>(null);
    const [previewShow, setPreviewShow] = useState(false);
    const [isLoader, setIsLoader] = useState(false)
    const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
    const [result, setResult] = useState<any>([])

    // *************  ADD API  *****************

    const getById = async (id: any) => {
        try {
            const data = await GET_PRODUCT_ROUNDING_DETAILS(id);
            if (data?.code === 200 || data?.code === "200") {
                setValue('allowDecimals', data?.data?.allow_decimals);
                setValue('decimalPlaces', data?.data?.decimal_digits);
                setValue('roundingType', data?.data?.mode);
                setValue('roundingValue', data?.data?.round_off);
                setValue('productType', data?.data?.product_type);
                setValue('is_active', data?.data?.is_active);
                handleButtonPreview(getValues());
            } else {
                return toast.error(data?.data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
                position: "top-right"
            });
        }
        return false;
    }

    const getAllApi = async () => {
        try {
            const data = await GET_PRODUCT_ROUNDING();
            if (data?.code === 200 || data?.code === "200") {
                setResult(data?.data)
            } else {
                return toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }

        return false;
    }

    const alreadyExist = result?.some((item: any) => item?.product_type === productType)

    useEffect(() => {
        getAllApi()
    }, [])

    useEffect(() => {
        if (router?.query?.id) {
            getById(router?.query?.id)
            setDialogTitle('Edit')
        }
    }, [router?.query?.id])


    // *************  ADD API  *****************

    const addApi = async (data: any) => {
        setIsLoader(true)

        const payload = {

            "product_type": data?.productType,
            "is_active": data?.is_active,
            "round_off": data?.roundingValue,
            "mode": data?.roundingType,
            "allow_decimals": data?.allowDecimals,
            "decimal_digits": data?.allowDecimals === true ? data?.decimalPlaces : 0,
            'incremental_value': data?.allowDecimals === true ? 1 : 10
        };

        try {
            const data = await ADD_EDIT_PRODUCT_ROUNDING(payload);
            if (data?.code === 200 || data?.code === "200") {
                toast.success(`Product Rounding ${dialogTitle === 'Add' ? 'added' : 'updated'} successfully.`);
                router.push('/product-rounding')
            } else {
                return toast.error(data?.data?.message, {
                    position: "top-right"
                });
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
                position: "top-right"
            });
        } finally {
            setIsLoader(false)
        }

        return false;
    }

    // *************  PRICE CALCULATION LOGIC  *****************

    const calculateRoundedPrice = (
        price: number,
        roundingValue: number,
        roundingType: string,
        allowDecimals: boolean,
        decimalPlaces: number,
        baseUnit: number
    ) => {
        if (allowDecimals) {
            const factor = Math.pow(10, decimalPlaces);
            const scaledPrice = Math.round(price * factor);
            const scaledTarget = Math.round(roundingValue * factor);
            const scaledBase = Math.round(baseUnit * factor);

            const base = Math.floor(scaledPrice / scaledBase) * scaledBase;
            const remainder = scaledPrice % scaledBase;

            let result;

            if (roundingType === 'up') {
                result = remainder > scaledTarget
                    ? base + scaledBase + scaledTarget
                    : base + scaledTarget;
            } else if (roundingType === 'down') {
                result = remainder < scaledTarget
                    ? base - scaledBase + scaledTarget
                    : base + scaledTarget;
            } else if (roundingType === 'standard') {
                const up = remainder > scaledTarget
                    ? base + scaledBase + scaledTarget
                    : base + scaledTarget;
                const down = remainder < scaledTarget
                    ? base - scaledBase + scaledTarget
                    : base + scaledTarget;
                result = Math.abs(scaledPrice - up) < Math.abs(scaledPrice - down) ? up : down;
            }

            return parseFloat(((result ?? scaledPrice) / factor).toFixed(decimalPlaces));
        } else {
            let remainder = price % baseUnit;

            if (roundingType === 'standard') {
                // Standard: round to nearest ending with roundingValue
                const lowerBound = Math.floor((price - roundingValue) / baseUnit) * baseUnit + roundingValue;
                const upperBound = lowerBound + baseUnit;
                const lowerDiff = Math.abs(price - lowerBound);
                const upperDiff = Math.abs(price - upperBound);
                return lowerDiff <= upperDiff ? lowerBound : upperBound;
            } else if (roundingType === 'up') {
                // Up: next number ending with roundingValue
                return remainder > roundingValue
                    ? price + baseUnit - remainder + roundingValue
                    : price + roundingValue - remainder;
            } else if (roundingType === 'down') {
                // Down: previous number ending with roundingValue
                return remainder < roundingValue
                    ? price - remainder - (baseUnit - roundingValue)
                    : price - (remainder - roundingValue);
            }
            return Number(price).toFixed(decimalPlaces);
        }
    };

    // *************  PREVIEW BUTTON LOGIC  *****************

    const handleButtonPreview = (data: any) => {
        const price = 123.456;
        const baseUnit = data?.allowDecimals === true ? 1 : 10;
        const roundedPrice = calculateRoundedPrice(
            price,
            Number(data.roundingValue),
            data.roundingType,
            data.allowDecimals,
            data.decimalPlaces,
            baseUnit
        );

        setPreviewShow(true);
        setPreview({
            original: price,
            value: data.roundingValue,
            rounded: Number(roundedPrice)?.toFixed(data?.allowDecimals ? data.decimalPlaces : 0),
            type: data.roundingType === 'up' ? priceRoundingType.up : data.roundingType === 'down' ? priceRoundingType.down : 'Automatic',
            decimals: data.allowDecimals ? data.decimalPlaces : 0
        });
    };

    // *************  SAVE BUTTON LOGIC  *****************

    const handlePreview = (data: any) => {
        if (router?.query?.id) {
            addApi(data)
        } else {
            if (alreadyExist === true) {
                toast.error('Rounding method already applied for this product type');
            } else {
                addApi(data)
            }
        }
    };

    return (
        <Box sx={{ width: '100%', p: { xs: 2, md: 4 } }}>
            <WebButton
                sx={backButtonStyle}
                startIcon={<Icon icon='material-symbols:arrow-back-rounded' />}
                variant='contained'
                fontColor='black'
                onClick={() => window.history.back()}
            >
                Back
            </WebButton>
            <Card sx={{ mt: 2, p: { xs: 2, md: 4 } }}>
                <Label18SemiBold sx={{ mb: 4 }}>Product Rounding</Label18SemiBold>
                <Divider sx={{ my: 2 }} />
                <form onSubmit={handleSubmit(handlePreview)}>
                    <Grid container spacing={4}>
                        {/* Left Section */}
                        <Grid item xs={12} md={12}>
                            <Box sx={{ mb: 3 }}>
                                <FormControl component="fieldset" fullWidth sx={{ mb: 3 }}>
                                    <Label14SemiBold sx={{ mb: 3 }}>Rounding Type</Label14SemiBold>
                                    <Controller
                                        name="roundingType"
                                        control={control}
                                        render={({ field }) => (
                                            <RadioGroup {...field} sx={{ display: 'flex', flexDirection: 'row', gap: 18 }}>
                                                <FormControlLabel
                                                    value="up"
                                                    control={<Radio />}
                                                    label={
                                                        <Box display="flex" alignItems="center">
                                                            <Label12SemiBold>{priceRoundingType.up}</Label12SemiBold>
                                                            <Tooltip placement="right" title="Rounds up to the nearest whole number with the specified ending digit. Example (with rounding value 9): 56 → 59, 53 → 59, 51 → 59.">
                                                                <IconButton size="small" sx={{ ml: 1 }}>
                                                                    <Icon icon="material-symbols:info-outline" fontSize={18} />
                                                                </IconButton>
                                                            </Tooltip>
                                                        </Box>
                                                    }
                                                />
                                                <FormControlLabel
                                                    value="down"
                                                    control={<Radio />}
                                                    label={
                                                        <Box display="flex" alignItems="center">
                                                            <Label12SemiBold>{priceRoundingType.down}</Label12SemiBold>
                                                            <Tooltip placement="right" title="Rounds down to the nearest whole number with the specified ending digit. Example (with rounding value 9): 56 → 49, 53 → 49, 51 → 49.">
                                                                <IconButton size="small" sx={{ ml: 1 }}>
                                                                    <Icon icon="material-symbols:info-outline" fontSize={18} />
                                                                </IconButton>
                                                            </Tooltip>
                                                        </Box>
                                                    }
                                                />
                                                <FormControlLabel
                                                    value="standard"
                                                    control={<Radio />}
                                                    label={
                                                        <Box display="flex" alignItems="center">
                                                            <Label12SemiBold>{priceRoundingType.nearest}</Label12SemiBold>
                                                            <Tooltip placement="right" title={`Prices are automatically rounded to the nearest value ending with the entered value for better consistency.
                                                            For example: 124.45 → 119 and 125.89 → 129`}>
                                                                <IconButton size="small" sx={{ ml: 1 }}>
                                                                    <Icon icon="material-symbols:info-outline" fontSize={18} />
                                                                </IconButton>
                                                            </Tooltip>
                                                        </Box>
                                                    }
                                                />
                                            </RadioGroup>
                                        )}
                                    />
                                </FormControl>

                                <Box display="flex" alignItems="center" mb={3}>
                                    <Label12SemiBold>Allow Decimals</Label12SemiBold>
                                    <Controller
                                        name="allowDecimals"
                                        control={control}
                                        render={({ field }) => (
                                            <Switch
                                                checked={field.value}
                                                onChange={field.onChange}
                                            />
                                        )}
                                    />
                                </Box>
                            </Box>

                            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', gap: 3 }}>

                                <Box sx={{ width: '100%' }}>
                                    <Controller
                                        name="roundingValue"
                                        control={control}
                                        render={({ field }) => (
                                            <TccInput
                                                fullWidth
                                                size='small'
                                                onInvalid={(e: any) => e.preventDefault()}
                                                type="number"
                                                label={
                                                    allowDecimals
                                                        ? Number(decimalPlaces) === 1
                                                            ? 'Rounding Value (0.1 - 0.9)'
                                                            : 'Rounding Value (0.01 - 0.99)'
                                                        : 'Rounding Value (0-9)'
                                                }
                                                {...field}
                                                error={Boolean(errors.roundingValue)}
                                                inputProps={{
                                                    min: allowDecimals ? (Number(decimalPlaces) === 1 ? 0.1 : 0.01) : 0,
                                                    max: allowDecimals ? (Number(decimalPlaces) === 1 ? 0.9 : 0.99) : 9,
                                                    step: allowDecimals ? (Number(decimalPlaces) === 1 ? 0.1 : 0.01) : 1
                                                }}
                                            />
                                        )}
                                    />
                                    {errors.roundingValue && (
                                        <Typography color="error" variant="caption">{errors.roundingValue.message}</Typography>
                                    )}
                                </Box>

                                {allowDecimals && <Box sx={{ width: '100%' }}>
                                    {allowDecimals && (
                                        <Controller
                                            name="decimalPlaces"
                                            control={control}
                                            render={({ field }) => (
                                                <TccInput
                                                    fullWidth
                                                    size='small'
                                                    onInvalid={(e: any) => e.preventDefault()}
                                                    type="number"
                                                    label='Number of Decimal Places (max 2)'
                                                    {...field}
                                                    error={Boolean(errors.decimalPlaces)}
                                                    inputProps={{ min: 1, max: 2 }}
                                                />
                                            )}
                                        />
                                    )}
                                    {allowDecimals && errors.decimalPlaces && (
                                        <Typography color="error" variant="caption">{errors.decimalPlaces.message}</Typography>
                                    )}
                                </Box>}

                                <Box sx={{ width: '100%' }}>
                                    <FormControl fullWidth>
                                        <Controller
                                            name="productType"
                                            control={control}
                                            render={({ field }) => (
                                                <TccSelect
                                                    fullWidth
                                                    inputLabel="Select Rounding category"
                                                    label='Select Rounding category'
                                                    value={field.value}
                                                    id='controlled-select'
                                                    onChange={field.onChange}
                                                    title='label'
                                                    Options={ProductTypeList}
                                                    error={Boolean(errors.productType)}
                                                />
                                            )}
                                        />
                                        {errors.productType && (
                                            <Typography color="error" variant="caption">{errors.productType.message}</Typography>
                                        )}
                                    </FormControl>
                                </Box>

                            </Box>

                        </Grid>
                        <Box sx={{ display: 'flex', justifyContent: 'end', width: '100%', my: 3 }}>
                            <WebButton isLoading={isLoader} disabled={isLoader} variant='contained' sx={{ ml: 3 }} type="submit">

                                {dialogTitle === 'Add' ? 'Save' : 'Edit'}

                            </WebButton>
                            <WebButton
                                variant='outlined' color='secondary' fontColor='black'
                                sx={{ ml: 2 }}
                                onClick={handleSubmit(handleButtonPreview)}
                                disabled={!(roundingType && roundingValue !== '' && (allowDecimals ? decimalPlaces !== undefined && decimalPlaces !== null : true) && productType)}
                            >
                                Preview
                            </WebButton>
                        </Box>
                        {/* Preview Section */}
                        {previewShow && preview && <Box sx={{ width: '100%', display: 'flex', justifyContent: 'end' }}>
                            <Card sx={{ mt: 2, p: 3, bgcolor: "#F5FAFF", borderRadius: 2, boxShadow: 0, width: { xs: '100%', md: '50%' } }}>
                                <Box display="flex" alignItems="center" my={3}>
                                    <Icon icon="mdi:calculator-variant" fontSize={28} color="#1976d2" />
                                    <Label14SemiBold sx={{ ml: 1 }}>Rounding Preview</Label14SemiBold>
                                </Box>
                                <Divider sx={{ mb: 3 }} />
                                {previewShow && preview ? (
                                    <Box sx={{ px: '32px' }}>
                                        <Box display="flex" justifyContent="space-between" mb={2}>
                                            <Label14SemiBold>Original Price</Label14SemiBold>
                                            <Label14SemiBold>$ {preview.original}</Label14SemiBold>
                                        </Box>
                                        <Box display="flex" justifyContent="space-between" mb={2}>
                                            <Label14SemiBold>Rounding Type</Label14SemiBold>
                                            <Label14SemiBold fontWeight={600} color="primary">{preview.type.charAt(0).toUpperCase() + preview.type.slice(1)}</Label14SemiBold>
                                        </Box>
                                        <Box display="flex" justifyContent="space-between" mb={2}>
                                            <Label14SemiBold>Rounding Value</Label14SemiBold>
                                            <Label14SemiBold fontWeight={600}>{preview.value}</Label14SemiBold>
                                        </Box>
                                        <Box display="flex" justifyContent="space-between" mb={2}>
                                            <Label14SemiBold>Decimal Places</Label14SemiBold>
                                            <Label14SemiBold fontWeight={600}>{preview.decimals}</Label14SemiBold>
                                        </Box>
                                        <Divider sx={{ my: 2 }} />
                                        <Box display="flex" justifyContent="space-between" mb={2}>
                                            <Label14SemiBold fontWeight={600}>Rounded Price</Label14SemiBold>
                                            <Label14SemiBold fontWeight={700}>$ {preview.rounded}</Label14SemiBold>
                                        </Box>
                                    </Box>
                                ) : (
                                    <Label14SemiBold color="text.secondary" sx={{ px: '30px' }}>Enter rounding details and click Preview to see calculation.</Label14SemiBold>
                                )}
                            </Card>
                        </Box>}
                    </Grid>
                </form>
            </Card>
        </Box>
    );
};

export default ProductRounding;
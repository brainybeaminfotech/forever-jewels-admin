import { Box, Card, Divider, Grid, Typography, Select, MenuItem, Switch, TextField, RadioGroup, FormControlLabel, Radio, Button, IconButton, FormControl } from "@mui/material";
import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import TccInput from "src/customComponents/Form-Elements/inputField";
import TccSelect from "src/customComponents/Form-Elements/select";
import WebButton from "src/componets/Button";
import { InputFieldWrapper } from "src/customComponents/Form-Elements/inputField/input-field-wrapper";
import { backButtonStyle } from "src/componets/consts";
import { Label12SemiBold, Label14SemiBold, Label18SemiBold } from "src/componets/typography";
import { useRouter } from "next/router";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from "yup";
import toast from "react-hot-toast";
import { ADD_EDIT_METAL_MARGIN, GET_METAL_MARGIN_DETAILS } from "src/services/AdminServices";
import { appErrors } from "src/AppConstants";

const metals = [
    { id: 1, name: "Gold" },
    { id: 2, name: "Silver" },
    { id: 3, name: "Platinum" },
];

const providers = [
    { id: 'mcx', name: "MCX" },
    { id: 'lbma', name: "LBMA" },
    { id: 'kitco', name: "Kitco" },
];

const marginTypes = [
    { id: 'percentage', name: 'Percentage (%)' },
    { id: 'flat', name: 'Fixed Price' },
];

// Validation schema
const schema = yup.object().shape({
    metal: yup.number().required("Metal is required"),
    autoUpdate: yup.boolean(),
    provider: yup
        .string()
        .transform((value, originalValue) => originalValue === '' ? undefined : value)
        .when("autoUpdate", {
            is: true,
            then: s => s.required("Provider is required"),
            otherwise: s => s.notRequired()
        }),
    apiKey: yup.string().when("autoUpdate", {
        is: true,
        then: s => s.required("API Key is required"),
        otherwise: s => s.notRequired()
    }),
    apiUrl: yup.string()
        .when("autoUpdate", {
            is: true,
            then: s => s.required("API URL is required").url("Enter a valid URL"),
            otherwise: s => s.notRequired()
        }),
    apiSecret: yup.string().when("autoUpdate", {
        is: true,
        then: s => s.required("API Secret is required"),
        otherwise: s => s.notRequired()
    }),
    manualRate: yup.string().when("autoUpdate", {
        is: false,
        then: s => s.required("Manual Metal Rate is required"),
        otherwise: s => s.notRequired()
    }),
    unit: yup.string().required("Unit is required"),
    slabRules: yup.string().required("Slab rule is required"),
    slabs: yup.array().when('slabRules', {
        is: 'range-wise',
        then: yup.array().of(
            yup.object().shape({
                type: yup
                    .mixed()
                    .test('required-if-any', 'Margin Type is required', function (value) {
                        const { start, end, value: val } = this.parent;
                        if (
                            value === "" &&
                            (start === "" && end === "" && (val === "" || val === null))
                        ) {
                            return true;
                        }
                        
return value !== "" && value !== null;
                    }),
                value: yup
                    .mixed()
                    .test('required-if-any', 'Value is required', function (value) {
                        const { start, end, type } = this.parent;
                        if (
                            (value === "" || value === null) &&
                            (start === "" && end === "" && type === "")
                        ) {
                            return true;
                        }
                        
return value !== "" && value !== null;
                    })
                    .test('is-number', 'Value must be a number', function (value) {
                        if (value === "" || value === null) return true;
                        
return !isNaN(Number(value));
                    }),
            })
        ),
        otherwise: yup.array().notRequired()
    }),
    selectType: yup
        .mixed()
        .test('required-if-any', 'Margin Type is required', function (value) {
            const { marginValue } = this.parent;
            if ((value === "" || value === null) && (marginValue === "" || marginValue === null)) {
                return true;
            }
            
return value !== "" && value !== null;
        })
        .when("slabRules", {
            is: "overall",
            then: s => s.required("Margin Type is required"),
            otherwise: s => s.notRequired()
        }),

    marginValue: yup
        .mixed()
        .test('required-if-any', 'Margin Value is required', function (value) {
            const { selectType } = this.parent;
            if ((value === "" || value === null) && (selectType === "" || selectType === null)) {
                return true;
            }
            
return value !== "" && value !== null;
        })
        .test('is-number', 'Margin Value must be a number', function (value) {
            if (value === "" || value === null) return true;
            
return !isNaN(Number(value));
        })
        .when("slabRules", {
            is: "overall",
            then: s => s.required("Margin Value is required"),
            otherwise: s => s.notRequired()
        }),
});

const MetalManagement = () => {
    const router = useRouter();

    const {
        control,
        handleSubmit,
        watch,
        setValue,
        clearErrors,
        formState: { errors }
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            metal: metals[0].id,
            autoUpdate: false,
            provider: "",
            apiKey: "",
            apiSecret: "",
            manualRate: "",
            unit: "per_gram",
            slabRules: "range-wise",
            selectType: "",
            marginValue: "",
            apiUrl: "",
            slabs: [{ start: "", end: "", type: "", value: "" }]
        }
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: "slabs"
    });

    const autoUpdate = watch("autoUpdate");
    const slabRules = watch("slabRules");
    const unit = watch("unit");
    const selectType = watch("selectType");

    useEffect(() => {
        if(watch("autoUpdate") === true){
            clearErrors("manualRate");
        }
    },[watch("autoUpdate")]);

    // ******** Get Unit Type ********

    const getById = async (id: any) => {
        try {
            const data = await GET_METAL_MARGIN_DETAILS(id);
            if (data?.code === 200 || data?.code === "200") {
                const metalMarginData = data?.data[0]
               setValue("metal", metalMarginData?.id || metals[0].id);
               setValue("autoUpdate", metalMarginData?.is_rate_auto_update || false);
               setValue("provider", metalMarginData?.rate_update_third_party_provider || "");
               setValue("apiKey", metalMarginData?.api_key || "");
               setValue("apiSecret", metalMarginData?.api_secret || "");
               setValue("manualRate", metalMarginData?.metal_rate || "");
               setValue("unit", metalMarginData?.unit_type || "per_gram");
                setValue("apiUrl", metalMarginData?.api_url || "");

                if (metalMarginData?.margins?.length === 0) {
                    setValue("slabRules", "range-wise");
                    setValue("slabs", [{ start: "", end: "", type: "", value: "" }]);
                } else {
                    if (metalMarginData?.margins?.find((t: any) => t.margin_apply_type === 'all') !== undefined) {
                        setValue("slabRules", "overall");
                        setValue("selectType", metalMarginData?.margins?.[0]?.margin_type || "");
                        setValue("marginValue", metalMarginData?.margins?.[0]?.margin_value || "");
                    } else {
                        setValue("slabRules", "range-wise");
                        setValue("slabs", metalMarginData?.margins?.map((t: any) => {
                            return { start: t.min_metal_weight || "", end: t.max_metal_weight || "", type: t.margin_type || "", value: t.margin_value || "" }
                        }) || []);
                    }
                }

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

    useEffect(() => {
        if (router?.query?.id) {
            getById(router?.query?.id)
        }
    }, [router?.query?.id])

    // ********* Update API Call *********

    const getMargins = (data: any) => {
        if (data?.slabRules === "overall") {
            if (
                !data?.selectType ||
                !data?.marginValue ||
                data?.selectType === "" ||
                data?.marginValue === ""
            ) {
                return undefined;
            }
            
return [{
                margin_type: data?.selectType,
                margin_value: data?.marginValue
            }];
        }
        if (data?.slabRules === "range-wise") {
            const validSlabs = data?.slabs?.filter(
                (item: any) =>
                    item.start !== "" && item.start !== null ||
                    item.end !== "" && item.end !== null ||
                    item.type !== "" && item.type !== null ||
                    item.value !== "" && item.value !== null
            );
            if (!validSlabs?.length) {
                return undefined;
            }
            
return validSlabs.map((item: any) => ({
                margin_type: item.type,
                margin_value: item.value,
                ...(item.start !== "" && item.start !== null && { min_metal_weight: item.start }),
                ...(item.end !== "" && item.end !== null && { max_metal_weight: item.end }),
            }));
}
        
return undefined;
    };

    const metalMarginAddApi =async(data:any) => {
        const payload:any = {
            "is_rate_auto_update": data?.autoUpdate,
            "metal_rate": data?.manualRate || null,
            'api_url':data?.apiUrl,
            "api_key": data?.autoUpdate ? data?.apiKey : null,
            "api_secret": data?.autoUpdate ? data?.apiSecret : null,
            "rate_update_third_party_provider": data?.autoUpdate ? data?.provider : null,
            "unit_type":data?.unit,
        }

        const margins:any = getMargins(data);
        if (margins) {
            payload.margins = margins;
        }

        try{
            const data = await ADD_EDIT_METAL_MARGIN(payload, Number(router?.query?.id));
            if(data?.code === 200){
                toast.success("Metal Management data submitted!");
               router.push('/settings/metal-rate-setting');
            }else{
                toast.error(data?.data?.data?.map((t:any) => t.msg).join(", "));
            }
        }catch(err:any){
            toast.error(err?.data?.message || "Something went wrong");
        }
    }

    useEffect(() => {
        if(router?.query?.id){
            setValue("metal", Number(router?.query?.id) || metals[0].id);
        }
    },[router?.query])

    const onSubmit = (data: any) => {
        metalMarginAddApi(data);
    };

    return (
        <Box sx={{ p: { xs: 2, md: 4 }, width: '100%', }}>
            <WebButton
                sx={backButtonStyle}
                startIcon={<Icon icon='material-symbols:arrow-back-rounded' />}
                variant='contained'
                fontColor='black'
                onClick={() => router.back()}
            >
                Back
            </WebButton>
            <Card sx={{ mt: 2, p: { xs: 2, md: 4 } }}>
                <Label18SemiBold sx={{ mb: 4 }}>Metal Management</Label18SemiBold>
                <Divider sx={{ mb: 4 }} />
                <form onSubmit={handleSubmit(onSubmit)}>
                    <Grid container spacing={3}>
                        {/* Metal Selection */}
                        <Grid item xs={12}>
                            <Controller
                                name="metal"
                                control={control}
                                render={({ field }) => (
                                    <TccSelect
                                        fullWidth
                                        disabled={true}
                                        inputLabel="Select Metal"
                                        label='Select Metal'
                                        value={field.value}
                                        id='controlled-select'
                                        onChange={field.onChange}
                                        title='name'
                                        Options={metals}
                                        error={Boolean(errors.metal)}
                                    />
                                )}
                            />
                            {errors.metal && <Typography color="error" variant="caption">{errors.metal.message}</Typography>}
                        </Grid>
                        {/* Auto Update Switch */}
                        <Grid item xs={12} sx={{ mb: 2 }}>
                            <Box display="flex" alignItems="center" >
                                <Label14SemiBold>Auto Update</Label14SemiBold>
                                <Controller
                                    name="autoUpdate"
                                    control={control}
                                    render={({ field }) => (
                                        <Switch
                                            checked={field.value}
                                            onChange={field.onChange}
                                        />
                                    )}
                                />
                            </Box>
                        </Grid>
                        {/* Unit Selection */}
                        <Grid item xs={12}>
                            <Label14SemiBold mb={1}>Unit Selection</Label14SemiBold>
                            <Controller
                                name="unit"
                                control={control}
                                render={({ field }) => (
                                    <RadioGroup
                                        row
                                        value={field.value}
                                        onChange={field.onChange}
                                    >
                                        <FormControlLabel value="per_gram" control={<Radio />} label={<Typography sx={{ fontSize: '13px', fontWeight: 500 }}>Per Gram</Typography>} />
                                        <FormControlLabel value="per_ounce" control={<Radio />} label={<Typography sx={{ fontSize: '13px', fontWeight: 500 }}>Per Ounce</Typography>} />
                                    </RadioGroup>
                                )}
                            />
                            {errors.unit && <Typography color="error" variant="caption">{errors.unit.message}</Typography>}
                        </Grid>
                        {/* Metal Rate Section */}
                        <Grid item xs={12}>
                            {autoUpdate ? (
                                <Grid container spacing={3}>
                                    <Grid item xs={12} md={3}>
                                        <Controller
                                            name="provider"
                                            control={control}
                                            render={({ field }) => (
                                                <TccSelect
                                                    fullWidth
                                                    inputLabel="Select Provider"
                                                    label='Select Provider'
                                                    value={field.value}
                                                    id='controlled-select'
                                                    onChange={field.onChange}
                                                    title='name'
                                                    Options={providers}
                                                    error={Boolean(errors.provider)}
                                                />
                                            )}
                                        />
                                        {errors.provider && <Typography color="error" variant="caption">{errors.provider.message}</Typography>}
                                    </Grid>
                                    <Grid item xs={12} md={3}>
                                        <Controller
                                            name="apiUrl"
                                            control={control}
                                            render={({ field }) => (
                                                <TccInput
                                                    fullWidth
                                                    size="small"
                                                    label="API URL"
                                                    {...field}
                                                    error={Boolean(errors.apiUrl)}
                                                />
                                            )}
                                        />
                                        {errors.apiUrl && <Typography color="error" variant="caption">{errors.apiUrl.message}</Typography>}
                                    </Grid>
                                    <Grid item xs={12} md={3}>
                                        <Controller
                                            name="apiKey"
                                            control={control}
                                            render={({ field }) => (
                                                <TccInput
                                                    fullWidth
                                                    size="small"
                                                    label="API Key"
                                                    {...field}
                                                    error={Boolean(errors.apiKey)}
                                                />
                                            )}
                                        />
                                        {errors.apiKey && <Typography color="error" variant="caption">{errors.apiKey.message}</Typography>}
                                    </Grid>
                                    <Grid item xs={12} md={3}>
                                        <Controller
                                            name="apiSecret"
                                            control={control}
                                            render={({ field }) => (
                                                <TccInput
                                                    fullWidth
                                                    size="small"
                                                    label="API Secret"
                                                    {...field}
                                                    error={Boolean(errors.apiSecret)}
                                                />
                                            )}
                                        />
                                        {errors.apiSecret && <Typography color="error" variant="caption">{errors.apiSecret.message}</Typography>}
                                    </Grid>
                                </Grid>
                            ) : (
                                <Controller
                                    name="manualRate"
                                    control={control}
                                    render={({ field }) => (
                                        <TccInput
                                            fullWidth
                                            size="small"
                                            label="Manual Metal Rate"
                                            {...field}
                                            error={Boolean(errors.manualRate)}
                                            sx={{ mt: 1 }}
                                        />
                                    )}
                                />
                            )}
                            {errors.manualRate && <Typography color="error" variant="caption">{errors.manualRate.message}</Typography>}
                        </Grid>
                        {/* Slab Section */}
                        <Grid item xs={12}>
                            <Label14SemiBold my={3}>Slab Rules</Label14SemiBold>
                            <Grid item xs={12} sx={{ mb: 2 }}>
                                <Controller
                                    name="slabRules"
                                    control={control}
                                    render={({ field }) => (
                                        <RadioGroup
                                            row
                                            value={field.value}
                                            onChange={field.onChange}
                                        >
                                            <FormControlLabel value="range-wise" control={<Radio />} label={<Typography sx={{ fontSize: '13px', fontWeight: 500 }}>Range-wise Margin</Typography>} />
                                            <FormControlLabel value="overall" control={<Radio />} label={<Typography sx={{ fontSize: '13px', fontWeight: 500 }}>Overall Margin</Typography>} />
                                        </RadioGroup>
                                    )}
                                />
                            </Grid>
                            {errors.slabRules && <Typography color="error" variant="caption">{errors.slabRules.message}</Typography>}
                            {slabRules === "range-wise" && (
                                <>
                                    {fields.map((slab, idx) => (
                                        <Grid container spacing={2} key={slab.id} alignItems="flex-start" sx={{ mb: 3 }}>
                                            <Grid item xs={3}>
                                                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                                    <Controller
                                                        name={`slabs.${idx}.start`}
                                                        control={control}
                                                        render={({ field }) => (
                                                            <TccInput
                                                                fullWidth
                                                                size="small"
                                                                label={`Min Range (${unit === "per_gram" ? "gm" : "oz"})`}
                                                                {...field}
                                                            />
                                                        )}
                                                    />
                                                    {errors.slabs?.[idx]?.start && (
                                                        <Typography color="error" variant="caption">{errors.slabs?.[idx]?.start?.message}</Typography>
                                                    )}
                                                </Box>
                                            </Grid>
                                            <Grid item xs={3}>
                                                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                                    <Controller
                                                        name={`slabs.${idx}.end`}
                                                        control={control}
                                                        render={({ field }) => (
                                                            <TccInput
                                                                fullWidth
                                                                size="small"
                                                                {...field}
                                                                label={`Max (${unit === "per_gram" ? "gm" : "oz"})`}
                                                            />
                                                        )}
                                                    />
                                                    {errors.slabs?.[idx]?.end && (
                                                        <Typography color="error" variant="caption">{errors.slabs?.[idx]?.end?.message}</Typography>
                                                    )}
                                                </Box>
                                            </Grid>
                                            <Grid item xs={3}>
                                                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                                    <Controller
                                                        name={`slabs.${idx}.type`}
                                                        control={control}
                                                        render={({ field }) => (
                                                            <TccSelect
                                                                fullWidth
                                                                inputLabel="Select Margin Type"
                                                                label='Select Margin Type'
                                                                value={field.value}
                                                                id='controlled-select'
                                                                onChange={field.onChange}
                                                                title='name'
                                                                Options={marginTypes}
                                                                error={Boolean(errors.slabs?.[idx]?.type)}
                                                            />
                                                        )}
                                                    />
                                                    {errors.slabs?.[idx]?.type && (
                                                        <Typography color="error" variant="caption">{String(errors.slabs?.[idx]?.type)}</Typography>
                                                    )}
                                                </Box>
                                            </Grid>
                                            <Grid item xs={2}>
                                                <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                                    <Controller
                                                        name={`slabs.${idx}.value`}
                                                        control={control}
                                                        render={({ field }) => (
                                                            <TccInput
                                                                fullWidth
                                                                size="small"
                                                                {...field}
                                                                label="Value"
                                                                error={Boolean(errors.slabs?.[idx]?.value)}
                                                            />
                                                        )}
                                                    />
                                                    {errors.slabs?.[idx]?.value && (
                                                        <Typography color="error" variant="caption">{errors.slabs?.[idx]?.value?.message}</Typography>
                                                    )}
                                                </Box>
                                            </Grid>
                                            <Grid item xs={1} sx={{mt:4}}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
                                                    {/* {fields.length > 1 && ( */}
                                                        <IconButton onClick={() => {
                                                            remove(idx)
                                                            if(idx === 0){
                                                                 setValue("slabs", [{ start: "", end: "", type: "", value: "" }]);
                                                            }
                                                            }}>
                                                            <Icon icon="material-symbols:delete-outline" color="red" />
                                                        </IconButton>
                                                    {/* )} */}
                                                </Box>
                                            </Grid>
                                        </Grid>
                                    ))}
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        sx={{ mt: 1 }}
                                        startIcon={<Icon icon="material-symbols:add" />}
                                        onClick={() => append({ start: "", end: "", type: "", value: "" })}
                                    >
                                        Add
                                    </Button>
                                </>
                            )}
                            {/* Default Margin */}
                            {slabRules === 'overall' && (
                                <Grid container spacing={2} alignItems="flex-start" sx={{ mb: 1 }}>
                                    <Grid item xs={3}>
                                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                            <Controller
                                                name="selectType"
                                                control={control}
                                                render={({ field }) => (
                                                    <TccSelect
                                                        fullWidth
                                                        inputLabel="Select Margin Type"
                                                        label='Select Margin Type'
                                                        value={field.value}
                                                        id='controlled-select'
                                                        onChange={field.onChange}
                                                        title='name'
                                                        Options={marginTypes}
                                                        error={Boolean(errors.selectType)}
                                                    />
                                                )}
                                            />
                                            {errors.selectType && (
                                                <Typography color="error" variant="caption">{errors.selectType.message}</Typography>
                                            )}
                                        </Box>
                                    </Grid>
                                    <Grid item xs={3}>
                                        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                                            <InputFieldWrapper label="Margin Value">
                                                <Controller
                                                    name="marginValue"
                                                    control={control}
                                                    render={({ field }) => (
                                                        <TextField
                                                            fullWidth
                                                            size="small"
                                                            {...field}
                                                            InputProps={{
                                                                endAdornment: <Typography sx={{ ml: 1 }}>{selectType === "percentage" ? "%" : "₹"}</Typography>
                                                            }}
                                                            error={Boolean(errors.marginValue)}
                                                        />
                                                    )}
                                                />
                                            </InputFieldWrapper>
                                            {errors.marginValue && (
                                                <Typography color="error" variant="caption">{errors.marginValue.message}</Typography>
                                            )}
                                        </Box>
                                    </Grid>
                                </Grid>
                            )}
                        </Grid>
                        {/* Save Button */}
                        <Grid item xs={12} sx={{ textAlign: 'right', mt: 4 }}>
                            <WebButton fontColor='black' variant='outlined' color='secondary' sx={{ mr: 2 }}>Cancel</WebButton>
                            <WebButton variant="contained" type="submit">Save</WebButton>
                        </Grid>
                    </Grid>
                </form>
            </Card>
        </Box>
    );
};

export default MetalManagement;

import React, { useContext, useEffect, useState } from "react";
import { Typography, Switch, Box, MenuItem, Select, InputAdornment, IconButton, FormHelperText } from "@mui/material";
import { Grid, FormControl, TextField, Button } from "@mui/material";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Controller, useForm } from "react-hook-form";
import { REQUIRED_ERROR, TCC_TECH_COMPANY_KEY } from "src/utils/constant";
import { DEFAULT_METAL_KARAT, EDIT_GENERAL_SETTINGS, GET_GENERAL_SETTINGS, METAL_TONE_GET } from "src/services/AdminServices";
import toast from "react-hot-toast";
import { appErrors } from "src/AppConstants";
import { CircularProgress } from "@mui/material";
import { replaceErrorString } from "src/utils/helper";
import { InputFieldWrapper } from "src/customComponents/Form-Elements/inputField/input-field-wrapper";
import WebButton from "src/componets/Button";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import TccSelect from "src/customComponents/Form-Elements/select";
import { ContinuousColorLegend } from "@mui/x-charts";
import { CompanyInfoContext } from "src/context/company_info";

const schema = yup.object().shape({

    glb_key: yup.string()
        .transform((value, originalValue) => (originalValue === null ? "" : value)),
    band_glb_key: yup.string()
        .transform((value, originalValue) => (originalValue === null ? "" : value)),
    eternity_band_glb_key: yup.string()
        .transform((value, originalValue) => (originalValue === null ? "" : value)),
    three_stone_glb_key: yup.string()
        .transform((value, originalValue) => (originalValue === null ? "" : value)),
    bracelet_glb_key: yup.string()
        .transform((value, originalValue) => (originalValue === null ? "" : value)),
    pendant_glb_key: yup.string()
        .transform((value, originalValue) => (originalValue === null ? "" : value)),
    stud_glb_key: yup.string()
        .transform((value, originalValue) => (originalValue === null ? "" : value)),
    metal_karat_value: yup.string()
        .transform((value, originalValue) => (originalValue === null ? "" : value)),
    default_metal_karat: yup.string()
        .transform((value, originalValue) => (originalValue === null ? "" : value)),
    metal_silver_id: yup.number().required("Metal silver id is required"),
    metal_gold_id: yup.number().required("Metal gold id is required"),
    metal_platinum_id: yup.number().required("Metal platinum id is required"),

    // google_font_key: yup.string()
    //     .transform((value, originalValue) => (originalValue === null ? "" : value)).required(replaceErrorString('google font key', REQUIRED_ERROR)),
    metal_tone_identifier: yup.number().typeError(replaceErrorString('metal tone identifier', REQUIRED_ERROR)).required(replaceErrorString('metal tone identifier', REQUIRED_ERROR)),
    glb_url: yup.string()
        .transform((value, originalValue) => (originalValue === null ? "" : value)).required(replaceErrorString('glb url', REQUIRED_ERROR)),
    image_base_url: yup.string()
        .transform((value, originalValue) => (originalValue === null ? "" : value)).required(replaceErrorString('glb url', REQUIRED_ERROR)),
    google_map_api_key: yup.string()
        .transform((value, originalValue) => (originalValue === null ? "" : value)).required(replaceErrorString('Google Map API Key', REQUIRED_ERROR)),
    fronted_base_url: yup.string()
        .transform((value, originalValue) => (originalValue === null ? "" : value))
        .required(replaceErrorString('Site URL', REQUIRED_ERROR))
        .matches(
            /^(https?:\/\/)?([\w\-]+\.)+[\w\-]+(\/[\w\-./?%&=]*)?$/,
            "Enter a valid Site URL"
        ),

    reset_pass_url: yup.string()
        .transform((value, originalValue) => (originalValue === null ? "" : value))
        .required(replaceErrorString('Reset Password', REQUIRED_ERROR)),

    // .matches(
    //     /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/,
    //     "Password must be at least 8 characters, include letters, numbers, and a special character"
    // ),
    diamond_port_api_key: yup.string()
      .transform((value, originalValue) => (originalValue === null ? "" : value)),
    diamond_port_api_url: yup.string()
      .transform((value, originalValue) => (originalValue === null ? "" : value))
      .nullable()
      .notRequired()
      .test(
        'is-valid-url',
        'Enter a valid HTTP/HTTPS URL',
        value => {
          if (!value || value.trim() === "") return true;
            
         return /^(https?:\/\/)[\w\-]+(\.[\w\-]+)+([\w\-.,@?^=%&:/~+#]*[\w\-@?^=%&/~+#])?$/.test(value);
        }
      ),
    kitco_api_key: yup.string()
      .transform((value, originalValue) => (originalValue === null ? "" : value)),
    kitco_api_url: yup.string()
      .transform((value, originalValue) => (originalValue === null ? "" : value))
      .nullable()
      .notRequired()
      .test(
        'no-protocol',
        'No need to add http:// or https:// in the URL',
        value => {
          if (!value || value.trim() === "") return true;

          return !/^https?:\/\//i.test(value);
        }
      ),
      diamond_inventory_type: yup.string()
      .transform((value, originalValue) => (originalValue === null ? "" : value)),
      subscription_extend_day: yup.string()
      .transform((value, originalValue) => (originalValue === null ? "" : value)),
      stripe_subscription_success_url: yup.string()
      .transform((value, originalValue) => (originalValue === null ? "" : value)),
})
const WebSetting = ({ permissions }: { permissions: boolean }) => {

    const {
        control,
        handleSubmit,
        setValue,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(schema)
    })

    const [loading, setLoading] = useState<boolean>(false)
    const [googleAuthStatus, setGoogleAuthStatus] = useState(false)
    const [faceBookAuthStatus, setFaceAuthbookStatus] = useState(false)
    const [instaAuthstatus, setInstaAuthStatus] = useState(false)
    const [appleAuthStatus, setAppleAuthStatus] = useState(false)
    const [metalToneIdentifiers, setMetalIdentifiers] = useState([])
    const [metalKaratOptions,setMetalKaratOptions] = useState([])
    const [showFields, setShowFields] = useState<{ [key: string]: boolean }>({});
    const [whatsAppStatus, setWhatsAppStatus] = useState(false)
    const [whatsAppAllData, setWhatsAppAllData] = useState({
        whats_app_send_message_api: "",
        whats_app_send_message_api_token: ""
    })
    const { companyInfo } = useContext(CompanyInfoContext)
    const goldId = companyInfo?.web_setting?.metal_gold_id;
    const isTccTech = companyInfo?.company_key === TCC_TECH_COMPANY_KEY;

    const GetGeneralSetting = async () => {
        try {
            const response = await GET_GENERAL_SETTINGS();
            if (response.code === 200 || response.code === "200") {
                const data = response.data;
                setValue('glb_key', data?.glb_key);
                setValue('glb_url', data?.glb_url);
                setValue('band_glb_key', data?.band_glb_key);
                setValue('bracelet_glb_key', data?.bracelet_glb_key);
                setValue('eternity_band_glb_key', data?.eternity_band_glb_key);
                setValue('three_stone_glb_key', data?.three_stone_glb_key);
                setValue('metal_karat_value', data?.metal_karat_value);
                setValue('metal_silver_id', data?.metal_silver_id);
                setValue('metal_gold_id', data?.metal_gold_id);
                setValue('metal_platinum_id', data?.metal_platinum_id);
                setValue('pendant_glb_key', data?.pendant_glb_key);
                setValue('stud_glb_key', data?.stud_glb_key);
                setValue('google_map_api_key', data?.google_map_api_key);

                // setValue('google_font_key', data?.google_font_key);
                setValue('metal_tone_identifier', data?.metal_tone_identifier);
                setValue('google_auth_key', data?.google_auth_key);
                setValue('after_login_redirect_path', data?.after_login_redirect_path);
                setValue('facebook_auth_key', data?.facebook_auth_key);
                setValue('insta_auth_key', data?.insta_auth_key);
                setValue('metal_gold_id', data?.metal_gold_id);
                setValue('apple_auth_key', data?.apple_auth_key);
                setValue('insta_secret_key', data?.insta_secret_key);
                setValue('glb_url', data?.glb_url);
                setValue('fronted_base_url', data?.fronted_base_url)
                setValue('image_base_url', data?.image_base_url);
                setValue('reset_pass_url', data?.reset_pass_url)
                setValue('whats_app_send_message_api', data?.whats_app_send_message_api)
                setValue('whats_app_send_message_api_token', data?.whats_app_send_message_api_token)
                setGoogleAuthStatus(data?.google_auth_status === "1");
                setFaceAuthbookStatus(data?.facebook_auth_status === "1")
                setInstaAuthStatus(data?.insta_auth_status === "1")
                setAppleAuthStatus(data?.apple_auth_status === "1")
                setWhatsAppStatus(data?.whats_app_send_message_status)
                setWhatsAppAllData({
                    whats_app_send_message_api: data?.whats_app_send_message_api || "",
                    whats_app_send_message_api_token: data?.whats_app_send_message_api_token || ""
                })
                setValue('diamond_port_api_url', data?.diamond_port_api_url);
                setValue('diamond_port_api_key', data?.diamond_port_api_key);
                setValue('kitco_api_url', data?.kitco_api_url);
                setValue('kitco_api_key', data?.kitco_api_key);
                setValue('diamond_inventory_type', data?.diamond_inventory_type);
                setValue('subscription_extend_day', data?.subscription_extend_day);
                setValue('stripe_subscription_success_url', data?.stripe_subscription_success_url);
                // Gold options have non-null default_metal_karat; non-gold have null
                if (data?.default_metal_karat != null) {
                    setValue('default_metal_karat', data?.default_metal_karat);
                } else {
                    setValue('default_metal_karat', data?.default_metal);
                }
            }
        } catch (error: any) {
            toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    };

    const EditSecuritySetting = async (data: any) => {
        setLoading(true)

        const FinalPayload = {
            ...data,
            apple_auth_status: appleAuthStatus ? "1" : "0",
            insta_auth_status: instaAuthstatus ? "1" : "0",
            facebook_auth_status: faceBookAuthStatus ? "1" : "0",
            google_auth_status: googleAuthStatus ? "1" : "0",
            whats_app_send_message_status: whatsAppStatus,
            whats_app_send_message_api: whatsAppStatus ? data?.whats_app_send_message_api : "",
            whats_app_send_message_api_token: whatsAppStatus ? data?.whats_app_send_message_api_token : "",
            diamond_port_api_url: data?.diamond_port_api_url?.trim() === "" ? "" : data?.diamond_port_api_url,
            diamond_port_api_key: data?.diamond_port_api_key?.trim() === "" ? "" : data?.diamond_port_api_key,
            kitco_api_url: data?.kitco_api_url?.trim() === "" ? "" : data?.kitco_api_url,
            kitco_api_key: data?.kitco_api_key?.trim() === "" ? "" : data?.kitco_api_key,
            subscription_extend_day: data?.subscription_extend_day ? Number(data.subscription_extend_day) : null,
            stripe_subscription_success_url:
                data?.stripe_subscription_success_url?.trim() === "" ? "" : data?.stripe_subscription_success_url,
            default_metal: (() => {
                const selectedOpt = (metalKaratOptions as any[]).find(opt => opt.id_karat == data?.default_metal_karat);
                return selectedOpt ? selectedOpt.id_metal : data?.default_metal_karat;
            })(),
            default_metal_karat: (() => {
                const selectedOpt = (metalKaratOptions as any[]).find(opt => opt.id_karat == data?.default_metal_karat);
                return selectedOpt ? data?.default_metal_karat : null;
            })(),
        }
        const selectedOpt = (metalKaratOptions as any[]).find(opt => {opt.id_karat === data?.default_metal_karat})
       


        try {
            const response = await EDIT_GENERAL_SETTINGS(FinalPayload);
            if (response.code === 200) {
                toast.success(response.message);
                GetGeneralSetting()
            }
            else {
                return toast.error(response?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
            }
        } catch (error: any) {
            toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
        finally {
            setLoading(false)
        }
    }

    const toggleVisibility = (fieldName: string) => {
        setShowFields((prev) => ({
            ...prev,
            [fieldName]: !prev[fieldName],
        }));
    };

    useEffect(() => {
        GetGeneralSetting()
    }, [])

    const MetalToneIdentifier = async () => {
        try {
            const response = await METAL_TONE_GET()
            const data = response.data
            setMetalIdentifiers(data)
        } catch (error: any) {
            toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    }

    useEffect(() => {
        MetalToneIdentifier()
    }, [])
    
    const DefaultMetalKarat = async () => {
        try {
            const response = await DEFAULT_METAL_KARAT()
            const data = response.data
            setMetalKaratOptions(data)
        } catch (error: any) {
            toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    }
      useEffect(() => {
        DefaultMetalKarat()
    }, [])

    useEffect(() => {
        if (whatsAppStatus === false) {
            setValue('whats_app_send_message_api', whatsAppAllData?.whats_app_send_message_api)
            setValue('whats_app_send_message_api_token', whatsAppAllData?.whats_app_send_message_api_token)
        }
    }, [whatsAppStatus])

    return (
        <div style={{ padding: 20, height: '100%' }}>
            <Typography sx={{ fontWeight: 600, pb: 3, pt: 0 }}>Security settings</Typography>
            <form onSubmit={handleSubmit((data) => EditSecuritySetting(data))}>
                <Grid container spacing={3}>

                    <Grid item xs={4}>
                        <FormControl fullWidth>
                            <Controller
                                name="glb_key"
                                control={control}
                                render={({ field }) => (

                                    <InputFieldWrapper label="Glb Key">
                                        <TextField
                                            size="small"
                                            {...field}
                                            fullWidth
                                            disabled={permissions}
                                            error={!!errors.glb_key}
                                            helperText={errors.glb_key?.message as string}
                                            InputLabelProps={{ shrink: !!field.value }}
                                            type={showFields['glb_key'] ? 'text' : 'password'}
                                            InputProps={{
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton onClick={() => toggleVisibility('glb_key')} edge="end">
                                                            {showFields['glb_key'] ? <VisibilityOff /> : <Visibility />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                    </InputFieldWrapper>
                                )}
                            />
                        </FormControl>
                    </Grid>
                    <Grid item xs={4}>
                        <FormControl fullWidth>
                            <Controller
                                name="band_glb_key"
                                control={control}
                                render={({ field }) => (
                                    <InputFieldWrapper label="Band Glb Key">
                                        <TextField
                                            size="small"
                                            {...field}
                                            fullWidth
                                            disabled={permissions}
                                            error={!!errors.band_glb_key}
                                            helperText={errors.band_glb_key?.message as string}
                                            InputLabelProps={{ shrink: !!field.value }}
                                            type={showFields['band_glb_key'] ? 'text' : 'password'}
                                            InputProps={{
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton onClick={() => toggleVisibility('band_glb_key')} edge="end">
                                                            {showFields['band_glb_key'] ? <VisibilityOff /> : <Visibility />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                    </InputFieldWrapper>
                                )}
                            />
                        </FormControl>
                    </Grid>
                    <Grid item xs={4}>
                        <FormControl fullWidth>
                            <Controller
                                name="eternity_band_glb_key"
                                control={control}
                                render={({ field }) => (
                                    <InputFieldWrapper label="Eternity Band Glb Key">
                                        <TextField
                                            size="small"
                                            {...field}
                                            fullWidth
                                            disabled={permissions}
                                            error={!!errors.eternity_band_glb_key}
                                            helperText={errors.eternity_band_glb_key?.message as string}
                                            InputLabelProps={{ shrink: !!field.value }}
                                            type={showFields['eternity_band_glb_key'] ? 'text' : 'password'}
                                            InputProps={{
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton onClick={() => toggleVisibility('eternity_band_glb_key')} edge="end">
                                                            {showFields['eternity_band_glb_key'] ? <VisibilityOff /> : <Visibility />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                    </InputFieldWrapper>
                                )}
                            />
                        </FormControl>
                    </Grid>
                    <Grid item xs={4}>
                        <FormControl fullWidth>
                            <Controller
                                name="three_stone_glb_key"
                                control={control}
                                render={({ field }) => (
                                    <InputFieldWrapper label="Three Stone Glb Key">
                                        <TextField
                                            size="small"
                                            {...field}
                                            fullWidth
                                            disabled={permissions}
                                            error={!!errors.three_stone_glb_key}
                                            helperText={errors.three_stone_glb_key?.message as string}
                                            InputLabelProps={{ shrink: !!field.value }}
                                            type={showFields['three_stone_glb_key'] ? 'text' : 'password'}
                                            InputProps={{
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton onClick={() => toggleVisibility('three_stone_glb_key')} edge="end">
                                                            {showFields['three_stone_glb_key'] ? <VisibilityOff /> : <Visibility />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                    </InputFieldWrapper>
                                )}
                            />
                        </FormControl>
                    </Grid>
                    <Grid item xs={4}>
                        <FormControl fullWidth>
                            <Controller
                                name="bracelet_glb_key"
                                control={control}
                                render={({ field }) => (
                                    <InputFieldWrapper label="Bracelet Glb Key">
                                        <TextField
                                            size="small"
                                            {...field}
                                            fullWidth
                                            disabled={permissions}
                                            error={!!errors.bracelet_glb_key}
                                            helperText={errors.bracelet_glb_key?.message as string}
                                            InputLabelProps={{ shrink: !!field.value }}
                                            type={showFields['bracelet_glb_key'] ? 'text' : 'password'}
                                            InputProps={{
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton onClick={() => toggleVisibility('bracelet_glb_key')} edge="end">
                                                            {showFields['bracelet_glb_key'] ? <VisibilityOff /> : <Visibility />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                    </InputFieldWrapper>
                                )}
                            />
                        </FormControl>
                    </Grid>
                    <Grid item xs={4}>
                        <FormControl fullWidth>
                            <Controller
                                name="pendant_glb_key"
                                control={control}
                                render={({ field }) => (
                                    <InputFieldWrapper label="Pendant Glb Key">
                                        <TextField
                                            size="small"
                                            {...field}
                                            fullWidth
                                            disabled={permissions}
                                            error={!!errors.pendant_glb_key}
                                            helperText={errors.pendant_glb_key?.message as string}
                                            InputLabelProps={{ shrink: !!field.value }}
                                            type={showFields['pendant_glb_key'] ? 'text' : 'password'}
                                            InputProps={{
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton onClick={() => toggleVisibility('pendant_glb_key')} edge="end">
                                                            {showFields['pendant_glb_key'] ? <VisibilityOff /> : <Visibility />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                    </InputFieldWrapper>
                                )}
                            />
                        </FormControl>
                    </Grid>
                    <Grid item xs={4}>
                        <FormControl fullWidth>
                            <Controller
                                name="stud_glb_key"
                                control={control}
                                render={({ field }) => (
                                    <InputFieldWrapper label="Stud Glb Key">
                                        <TextField
                                            size="small"
                                            {...field}
                                            fullWidth
                                            disabled={permissions}
                                            error={!!errors.stud_glb_key}
                                            helperText={errors.stud_glb_key?.message as string}
                                            InputLabelProps={{ shrink: !!field.value }}
                                            type={showFields['stud_glb_key'] ? 'text' : 'password'}
                                            InputProps={{
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton onClick={() => toggleVisibility('stud_glb_key')} edge="end">
                                                            {showFields['stud_glb_key'] ? <VisibilityOff /> : <Visibility />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                    </InputFieldWrapper>
                                )}
                            />
                        </FormControl>
                    </Grid>
                    <Grid item xs={4}>
                        <FormControl fullWidth>
                            <Controller
                                name="metal_karat_value"
                                control={control}
                                render={({ field }) => (
                                    <InputFieldWrapper label="Metal Karat Value">
                                        <TextField
                                            size="small"
                                            {...field}
                                            fullWidth
                                            disabled={permissions}
                                            error={!!errors.metal_karat_value}
                                            helperText={errors.metal_karat_value?.message as string}
                                            InputLabelProps={{ shrink: !!field.value }}
                                            type={showFields['metal_karat_value'] ? 'text' : 'password'}
                                            InputProps={{
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton onClick={() => toggleVisibility('metal_karat_value')} edge="end">
                                                            {showFields['metal_karat_value'] ? <VisibilityOff /> : <Visibility />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                    </InputFieldWrapper>
                                )}
                            />
                        </FormControl>
                    </Grid>
                    <Grid item xs={4}>
                        <FormControl fullWidth>
                            <Controller
                                name="default_metal_karat"
                                control={control}
                                render={({ field }) => (
                                    <InputFieldWrapper label="Default Metal / Karat">
                                        <Select
                                            size="small"
                                            {...field}
                                            fullWidth
                                            disabled={permissions}
                                            displayEmpty
                                            value={field.value ?? ""}
                                            onChange={(e) => field.onChange(e.target.value)}
                                            error={!!errors.default_metal_karat}
                                        >
                                            {metalKaratOptions.map((option: any, index: number) => (
                                                <MenuItem key={index} value={option.id_metal === goldId ? option.id_karat : option.id_metal}>
                                                    {option.id_metal === goldId ? `${option.name}K` : option.name.charAt(0).toUpperCase() + option.name.slice(1)}
                                                </MenuItem>
                                            ))}
                                        </Select>
                                        {!!errors.default_metal_karat && (
                                            <FormHelperText sx={{ color: 'error.main' }}>
                                                {errors.default_metal_karat?.message as string}
                                            </FormHelperText>
                                        )}
                                    </InputFieldWrapper>
                                )}
                            />
                        </FormControl>
                    </Grid>
                    <Grid item xs={4}>
                        <FormControl fullWidth>
                            <Controller
                                name="metal_silver_id"
                                control={control}
                                render={({ field }) => (
                                    <InputFieldWrapper label="Metal Silver Id ">
                                        <TextField
                                            size="small"
                                            {...field}
                                            fullWidth
                                            disabled={permissions}
                                            error={!!errors.metal_silver_id}
                                            helperText={errors.metal_silver_id ? 'metal silver id is required' : ''}
                                            InputLabelProps={{ shrink: !!field.value }}
                                            type={showFields['metal_silver_id'] ? 'number' : 'password'}
                                            inputProps={{
                                                inputMode: 'numeric',
                                                pattern: '[0-9]*',

                                            }}
                                            onChange={(e) => {
                                                const numericValue = e.target.value.replace(/\D/g, '');
                                                field.onChange(numericValue); // Only allow digits
                                            }}
                                            InputProps={{
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton onClick={() => toggleVisibility('metal_silver_id')} edge="end">
                                                            {showFields['metal_silver_id'] ? <VisibilityOff /> : <Visibility />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />

                                    </InputFieldWrapper>
                                )}
                            />
                        </FormControl>
                    </Grid>
                    <Grid item xs={4}>
                        <FormControl fullWidth>
                            <Controller
                                name="metal_gold_id"
                                control={control}
                                render={({ field }) => (
                                    <InputFieldWrapper label=" Metal Gold Id ">
                                        <TextField
                                            size="small"
                                            {...field}
                                            fullWidth
                                            disabled={permissions}
                                            error={!!errors.metal_gold_id}
                                            helperText={errors.metal_gold_id ? 'metal gold id is required' : ''}
                                            InputLabelProps={{ shrink: !!field.value }}
                                            type={showFields['metal_gold_id'] ? 'number' : 'password'}
                                            inputProps={{
                                                inputMode: 'numeric',
                                                pattern: '[0-9]*',

                                            }}
                                            onChange={(e) => {
                                                const numericValue = e.target.value.replace(/\D/g, '');
                                                field.onChange(numericValue);
                                            }}
                                            InputProps={{
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton onClick={() => toggleVisibility('metal_gold_id')} edge="end">
                                                            {showFields['metal_gold_id'] ? <VisibilityOff /> : <Visibility />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                    </InputFieldWrapper>
                                )}
                            />
                        </FormControl>
                    </Grid>
                    <Grid item xs={4}>
                        <FormControl fullWidth>
                            <Controller
                                name="metal_platinum_id"
                                control={control}
                                render={({ field }) => (
                                    <InputFieldWrapper label="Metal Platinum Id">
                                        <TextField
                                            fullWidth
                                            disabled={permissions}
                                            size="small"
                                            {...field}
                                            error={!!errors.metal_platinum_id}
                                            helperText={errors.metal_platinum_id ? 'metal platinum id is required' : ''}
                                            InputLabelProps={{ shrink: !!field.value }}
                                            type={showFields['metal_platinum_id'] ? 'number' : 'password'}
                                            inputProps={{
                                                inputMode: 'numeric',
                                                pattern: '[0-9]*',

                                            }}
                                            onChange={(e) => {
                                                const numericValue = e.target.value.replace(/\D/g, '');
                                                field.onChange(numericValue);
                                            }}
                                            InputProps={{
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton onClick={() => toggleVisibility('metal_platinum_id')} edge="end">
                                                            {showFields['metal_platinum_id'] ? <VisibilityOff /> : <Visibility />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                    </InputFieldWrapper>
                                )}
                            />
                        </FormControl>
                    </Grid>
                    <Grid item xs={4}>
                        <FormControl fullWidth>
                            <Controller
                                name="metal_tone_identifier"
                                control={control}
                                render={({ field }) => (
                                    <TccSelect
                                        fullWidth
                                        label='Metal Tone Identifier'
                                        id='controlled-select'
                                        title='name'
                                        Options={metalToneIdentifiers}
                                        error={errors.metal_tone_identifier}
                                        {...field}
                                        onChange={(e:any) => field.onChange(e.target.value)}
                                    />
                                )}
                            />
                            {!!errors.metal_tone_identifier && <FormHelperText sx={{ color: 'error.main' }}>{errors?.metal_tone_identifier?.message as string}</FormHelperText>}
                        </FormControl>

                    </Grid>
                    {/* <Grid item xs={4}>
                        <FormControl fullWidth>
                            <Controller
                                name="google_font_key"
                                control={control}
                                render={({ field }) => (
                                    <InputFieldWrapper label="Google Font Key">
                                        <TextField
                                            size="small"
                                            {...field}
                                            fullWidth
                                            error={!!errors.google_font_key}
                                            helperText={errors.google_font_key?.message as string}
                                            InputLabelProps={{ shrink: !!field.value }}
                                            type={showFields['google_font_key'] ? 'text' : 'password'}
                                            InputProps={{
                                                endAdornment: (
                                                    <InputAdornment position="end">
                                                        <IconButton onClick={() => toggleVisibility('google_font_key')} edge="end">
                                                            {showFields['google_font_key'] ? <VisibilityOff /> : <Visibility />}
                                                        </IconButton>
                                                    </InputAdornment>
                                                ),
                                            }}
                                        />
                                    </InputFieldWrapper>
                                )}
                            />
                        </FormControl>
                    </Grid> */}

            <Grid item xs={4}>
              <FormControl fullWidth>
                <Controller
                  name='insta_secret_key'
                  control={control}
                  render={({ field }) => (
                    <InputFieldWrapper label='Instagram Secret Key'>
                      <TextField
                        size='small'
                        {...field}
                        fullWidth
                        disabled={permissions}
                        error={!!errors.insta_secret_key}
                        helperText={errors.insta_secret_key?.message as string}
                        InputLabelProps={{ shrink: !!field.value }}
                        type={showFields['insta_secret_key'] ? 'text' : 'password'}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position='end'>
                              <IconButton onClick={() => toggleVisibility('insta_secret_key')} edge='end'>
                                {showFields['insta_secret_key'] ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                      />
                    </InputFieldWrapper>
                  )}
                />
              </FormControl>
            </Grid>
            <Grid item xs={4}>
              <FormControl fullWidth>
                <Controller
                  name='glb_url'
                  control={control}
                  render={({ field }) => (
                    <InputFieldWrapper label='Glb url'>
                      <TextField
                        size='small'
                        {...field}
                        fullWidth
                        disabled={permissions}
                        error={!!errors.glb_url}
                        helperText={errors.glb_url?.message as string}
                        InputLabelProps={{ shrink: !!field.value }}
                        type={showFields['glb_url'] ? 'text' : 'password'}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position='end'>
                              <IconButton onClick={() => toggleVisibility('glb_url')} edge='end'>
                                {showFields['glb_url'] ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                      />
                    </InputFieldWrapper>
                  )}
                />
              </FormControl>
            </Grid>

            {/* Site URL Field */}
            <Grid item xs={4}>
              <FormControl fullWidth>
                <Controller
                  name='fronted_base_url'
                  control={control}
                  render={({ field }) => (
                    <InputFieldWrapper label='Site url'>
                      <TextField
                        size='small'
                        {...field}
                        fullWidth
                        disabled={permissions}
                        error={!!errors.fronted_base_url}
                        helperText={errors.fronted_base_url?.message as string}
                        InputLabelProps={{ shrink: !!field.value }}
                        type={showFields['fronted_base_url'] ? 'text' : 'password'}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position='end'>
                              <IconButton onClick={() => toggleVisibility('fronted_base_url')} edge='end'>
                                {showFields['fronted_base_url'] ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                      />
                    </InputFieldWrapper>
                  )}
                />
              </FormControl>
            </Grid>

            {/* Reset Password Field */}
            <Grid item xs={4}>
              <FormControl fullWidth>
                <Controller
                  name='reset_pass_url'
                  control={control}
                  render={({ field }) => (
                    <InputFieldWrapper label='Reset Password'>
                      <TextField
                        size='small'
                        {...field}
                        fullWidth
                        disabled={permissions}
                        error={!!errors.reset_pass_url}
                        helperText={errors.reset_pass_url?.message as string}
                        InputLabelProps={{ shrink: !!field.value }}
                        type={showFields['reset_pass_url'] ? 'text' : 'password'}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position='end'>
                              <IconButton onClick={() => toggleVisibility('reset_pass_url')} edge='end'>
                                {showFields['reset_pass_url'] ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                      />
                    </InputFieldWrapper>
                  )}
                />
              </FormControl>
            </Grid>

            <Grid item xs={4}>
              <FormControl fullWidth>
                <Controller
                  name='image_base_url'
                  control={control}
                  render={({ field }) => (
                    <InputFieldWrapper label='Image Base Url'>
                      <TextField
                        size='small'
                        {...field}
                        fullWidth
                        disabled={permissions}
                        error={!!errors.image_base_url}
                        helperText={errors.image_base_url?.message as string}
                        InputLabelProps={{ shrink: !!field.value }}
                        type={showFields['image_base_url'] ? 'text' : 'password'}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position='end'>
                              <IconButton onClick={() => toggleVisibility('image_base_url')} edge='end'>
                                {showFields['image_base_url'] ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                      />
                    </InputFieldWrapper>
                  )}
                />
              </FormControl>
            </Grid>
            <Grid item xs={4}>
              <FormControl fullWidth>
                <Controller
                  name='google_map_api_key'
                  control={control}
                  render={({ field }) => (
                    <InputFieldWrapper label='Google Map Api Key'>
                      <TextField
                        size='small'
                        {...field}
                        fullWidth
                        disabled={permissions}
                        error={!!errors.google_map_api_key}
                        helperText={errors.google_map_api_key?.message as string}
                        InputLabelProps={{ shrink: !!field.value }}
                        type={showFields['google_map_api_key'] ? 'text' : 'password'}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position='end'>
                              <IconButton onClick={() => toggleVisibility('google_map_api_key')} edge='end'>
                                {showFields['google_map_api_key'] ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                      />
                    </InputFieldWrapper>
                  )}
                />
              </FormControl>
            </Grid>

            {whatsAppStatus && (
              <>
                <Grid item xs={4}>
                  <FormControl fullWidth>
                    <Box display='flex' justifyContent='center' alignItems='center'>
                      <Controller
                        name='whats_app_send_message_api'
                        control={control}
                        render={({ field }) => (
                          <InputFieldWrapper label='WhatsApp send message api'>
                            <Box sx={{ display: 'flex' }}>
                              <TextField
                                size='small'
                                {...field}
                                fullWidth
                                disabled={permissions}
                                error={!!errors.whats_app_send_message_api}
                                helperText={errors.whats_app_send_message_api?.message as string}
                                InputLabelProps={{ shrink: !!field.value }}
                                type={showFields['whats_app_send_message_api'] ? 'text' : 'password'}
                                InputProps={{
                                  endAdornment: (
                                    <InputAdornment position='end'>
                                      <IconButton
                                        onClick={() => toggleVisibility('whats_app_send_message_api')}
                                        edge='end'
                                      >
                                        {showFields['whats_app_send_message_api'] ? <VisibilityOff /> : <Visibility />}
                                      </IconButton>
                                    </InputAdornment>
                                  )
                                }}
                              />
                            </Box>
                          </InputFieldWrapper>
                        )}
                      />
                    </Box>
                  </FormControl>
                </Grid>

                <Grid item xs={4}>
                  <FormControl fullWidth>
                    <Box display='flex' justifyContent='center' alignItems='center'>
                      <Controller
                        name='whats_app_send_message_api_token'
                        control={control}
                        render={({ field }) => (
                          <InputFieldWrapper label='WhatsApp send message api token'>
                            <Box sx={{ display: 'flex' }}>
                              <TextField
                                size='small'
                                {...field}
                                fullWidth
                                disabled={permissions}
                                error={!!errors.whats_app_send_message_api_token}
                                helperText={errors.whats_app_send_message_api_token?.message as string}
                                InputLabelProps={{ shrink: !!field.value }}
                                type={showFields['whats_app_send_message_api_token'] ? 'text' : 'password'}
                                InputProps={{
                                  endAdornment: (
                                    <InputAdornment position='end'>
                                      <IconButton
                                        onClick={() => toggleVisibility('whats_app_send_message_api_token')}
                                        edge='end'
                                      >
                                        {showFields['whats_app_send_message_api_token'] ? (
                                          <VisibilityOff />
                                        ) : (
                                          <Visibility />
                                        )}
                                      </IconButton>
                                    </InputAdornment>
                                  )
                                }}
                              />
                            </Box>
                          </InputFieldWrapper>
                        )}
                      />
                    </Box>
                  </FormControl>
                </Grid>
              </>
            )}

            <Grid item xs={4}>
              <FormControl fullWidth>
                <Controller
                  name='diamond_port_api_url'
                  control={control}
                  render={({ field }) => (
                    <InputFieldWrapper label='Diamond Port API URL'>
                      <TextField
                        size='small'
                        {...field}
                        fullWidth
                        disabled={permissions}
                        error={!!errors.diamond_port_api_url}
                        helperText={errors.diamond_port_api_url?.message as string}
                        InputLabelProps={{ shrink: !!field.value }}
                        type={showFields['diamond_port_api_url'] ? 'text' : 'password'}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position='end'>
                              <IconButton onClick={() => toggleVisibility('diamond_port_api_url')} edge='end'>
                                {showFields['diamond_port_api_url'] ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                      />
                    </InputFieldWrapper>
                  )}
                />
              </FormControl>
            </Grid>

            <Grid item xs={4}>
              <FormControl fullWidth>
                <Controller
                  name='diamond_port_api_key'
                  control={control}
                  render={({ field }) => (
                    <InputFieldWrapper label='Diamond Port API Key'>
                      <TextField
                        size='small'
                        {...field}
                        fullWidth
                        disabled={permissions}
                        error={!!errors.diamond_port_api_key}
                        helperText={errors.diamond_port_api_key?.message as string}
                        InputLabelProps={{ shrink: !!field.value }}
                        type={showFields['diamond_port_api_key'] ? 'text' : 'password'}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position='end'>
                              <IconButton onClick={() => toggleVisibility('diamond_port_api_key')} edge='end'>
                                {showFields['diamond_port_api_key'] ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                      />
                    </InputFieldWrapper>
                  )}
                />
              </FormControl>
            </Grid>

            <Grid item xs={4}>
              <FormControl fullWidth>
                <Controller
                  name='kitco_api_url'
                  control={control}
                  render={({ field }) => (
                    <InputFieldWrapper label='Kitco API URL'>
                      <TextField
                        size='small'
                        {...field}
                        fullWidth
                        disabled={permissions}
                        error={!!errors.kitco_api_url}
                        helperText={errors.kitco_api_url?.message as string}
                        InputLabelProps={{ shrink: !!field.value }}
                        type={showFields['kitco_api_url'] ? 'text' : 'password'}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position='end'>
                              <IconButton onClick={() => toggleVisibility('kitco_api_url')} edge='end'>
                                {showFields['kitco_api_url'] ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                      />
                    </InputFieldWrapper>
                  )}
                />
              </FormControl>
            </Grid>

            <Grid item xs={4}>
              <FormControl fullWidth>
                <Controller
                  name='kitco_api_key'
                  control={control}
                  render={({ field }) => (
                    <InputFieldWrapper label='Kitco API Key'>
                      <TextField
                        size='small'
                        {...field}
                        fullWidth
                        disabled={permissions}
                        error={!!errors.kitco_api_key}
                        helperText={errors.kitco_api_key?.message as string}
                        InputLabelProps={{ shrink: !!field.value }}
                        type={showFields['kitco_api_key'] ? 'text' : 'password'}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position='end'>
                              <IconButton onClick={() => toggleVisibility('kitco_api_key')} edge='end'>
                                {showFields['kitco_api_key'] ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                      />
                    </InputFieldWrapper>
                  )}
                />
              </FormControl>
            </Grid>

            <Grid item xs={4}>
              <FormControl fullWidth>
                <Controller
                  name='after_login_redirect_path'
                  control={control}
                  render={({ field }) => (
                    <InputFieldWrapper label='Login Redirection Path'>
                      <TextField
                        size='small'
                        {...field}
                        fullWidth
                        disabled={permissions}
                        error={!!errors.after_login_redirect_path}
                        helperText={errors.after_login_redirect_path?.message as string}
                        InputLabelProps={{ shrink: !!field.value }}
                      />
                    </InputFieldWrapper>
                  )}
                />
              </FormControl>
            </Grid>

             <Grid item xs={4}>
              <FormControl fullWidth>
                <Controller
                  name='diamond_inventory_type'
                  control={control}
                  render={({ field }) => (
                    <InputFieldWrapper label='Diamond Inventory Type'>
                      <TextField
                        size='small'
                        {...field}
                        fullWidth
                        disabled={permissions}
                        error={!!errors.diamond_inventory_type}
                        helperText={errors.diamond_inventory_type?.message as string}
                        InputLabelProps={{ shrink: !!field.value }}
                        type={showFields['diamond_inventory_type'] ? 'text' : 'password'}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position='end'>
                              <IconButton onClick={() => toggleVisibility('diamond_inventory_type')} edge='end'>
                                {showFields['diamond_inventory_type'] ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                      />
                    </InputFieldWrapper>
                  )}
                />
              </FormControl>
            </Grid>

            <Grid item xs={4}>
              <FormControl fullWidth>
                <Controller
                  name='subscription_extend_day'
                  control={control}
                  render={({ field }) => (
                    <InputFieldWrapper label='Subscription Extend Day'>
                      <TextField
                        size='small'
                        {...field}
                        fullWidth
                        disabled={permissions}
                        error={!!errors.subscription_extend_day}
                        helperText={errors.subscription_extend_day?.message as string}
                        InputLabelProps={{ shrink: !!field.value }}
                        type={showFields['subscription_extend_day'] ? 'number' : 'password'}
                        inputProps={{
                          inputMode: 'numeric',
                          pattern: '[0-9]*'
                        }}
                        onChange={e => {
                          const numericValue = e.target.value.replace(/\D/g, '')
                          field.onChange(numericValue)
                        }}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position='end'>
                              <IconButton onClick={() => toggleVisibility('subscription_extend_day')} edge='end'>
                                {showFields['subscription_extend_day'] ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                      />
                    </InputFieldWrapper>
                  )}
                />
              </FormControl>
            </Grid>

            <Grid item xs={4}>
              <FormControl fullWidth>
                <Controller
                  name='stripe_subscription_success_url'
                  control={control}
                  render={({ field }) => (
                    <InputFieldWrapper label='Stripe Subscription Success Url'>
                      <TextField
                        size='small'
                        {...field}
                        fullWidth
                        disabled={permissions || !isTccTech}
                        error={!!errors.stripe_subscription_success_url}
                        helperText={errors.stripe_subscription_success_url?.message as string}
                        InputLabelProps={{ shrink: !!field.value }}
                        type={showFields['stripe_subscription_success_url'] ? 'text' : 'password'}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position='end'>
                              <IconButton onClick={() => toggleVisibility('stripe_subscription_success_url')} edge='end'>
                                {showFields['stripe_subscription_success_url'] ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          )
                        }}
                      />
                    </InputFieldWrapper>
                  )}
                />
              </FormControl>
            </Grid>

            <Grid item xs={4}>
              <FormControl fullWidth>
                <Box display='flex' justifyContent='center' alignItems='center'>
                  <Controller
                    name='google_auth_key'
                    control={control}
                    render={({ field }) => (
                      <>
                        <InputFieldWrapper label='Google Auth Status And Key'>
                          <Box sx={{ display: 'flex' }}>
                            <TextField
                              size='small'
                              fullWidth
                              {...field}
                              disabled={permissions}
                              error={!!errors.google_auth_key}
                              helperText={errors.google_auth_key?.message as string}
                              InputLabelProps={{ shrink: !!field.value }}
                              type={showFields['google_auth_key'] ? 'text' : 'password'}
                              InputProps={{
                                endAdornment: (
                                  <InputAdornment position='end'>
                                    <IconButton onClick={() => toggleVisibility('google_auth_key')} edge='end'>
                                      {showFields['google_auth_key'] ? <VisibilityOff /> : <Visibility />}
                                    </IconButton>
                                  </InputAdornment>
                                )
                              }}
                            />
                            <Switch
                              checked={googleAuthStatus}
                              disabled={permissions}
                              onChange={e => setGoogleAuthStatus(e.target.checked)}
                            />
                          </Box>
                        </InputFieldWrapper>
                      </>
                    )}
                  />
                </Box>
              </FormControl>
            </Grid>

            <Grid item xs={4}>
              <FormControl fullWidth>
                <Box display='flex' justifyContent='center' alignItems='center'>
                  <Controller
                    name='facebook_auth_key'
                    control={control}
                    render={({ field }) => (
                      <InputFieldWrapper label='Facebook Auth Status And Key'>
                        <Box sx={{ display: 'flex' }}>
                          <TextField
                            size='small'
                            {...field}
                            fullWidth
                            disabled={permissions}
                            error={!!errors.facebook_auth_key}
                            helperText={errors.facebook_auth_key?.message as string}
                            InputLabelProps={{ shrink: !!field.value }}
                            type={showFields['facebook_auth_key'] ? 'text' : 'password'}
                            InputProps={{
                              endAdornment: (
                                <InputAdornment position='end'>
                                  <IconButton onClick={() => toggleVisibility('facebook_auth_key')} edge='end'>
                                    {showFields['facebook_auth_key'] ? <VisibilityOff /> : <Visibility />}
                                  </IconButton>
                                </InputAdornment>
                              )
                            }}
                          />
                          <Switch
                            disabled={permissions}
                            checked={faceBookAuthStatus}
                            onChange={e => setFaceAuthbookStatus(e.target.checked)}
                          />
                        </Box>
                      </InputFieldWrapper>
                    )}
                  />
                </Box>
              </FormControl>
            </Grid>

            <Grid item xs={4}>
              <FormControl fullWidth>
                <Box display='flex' justifyContent='center' alignItems='center'>
                  <Controller
                    name='insta_auth_key'
                    control={control}
                    render={({ field }) => (
                      <InputFieldWrapper label='Instagram Auth Status And Key'>
                        <Box sx={{ display: 'flex' }}>
                          <TextField
                            size='small'
                            {...field}
                            fullWidth
                            disabled={permissions}
                            error={!!errors.insta_auth_key}
                            helperText={errors.insta_auth_key?.message as string}
                            InputLabelProps={{ shrink: !!field.value }}
                            type={showFields['insta_auth_key'] ? 'text' : 'password'}
                            InputProps={{
                              endAdornment: (
                                <InputAdornment position='end'>
                                  <IconButton onClick={() => toggleVisibility('insta_auth_key')} edge='end'>
                                    {showFields['insta_auth_key'] ? <VisibilityOff /> : <Visibility />}
                                  </IconButton>
                                </InputAdornment>
                              )
                            }}
                          />
                          <Switch
                            disabled={permissions}
                            checked={instaAuthstatus}
                            onChange={e => setInstaAuthStatus(e.target.checked)}
                          />
                        </Box>
                      </InputFieldWrapper>
                    )}
                  />
                </Box>
              </FormControl>
            </Grid>

            <Grid item xs={4}>
              <FormControl fullWidth>
                <Box display='flex' justifyContent='center' alignItems='center'>
                  <Controller
                    name='apple_auth_key'
                    control={control}
                    render={({ field }) => (
                      <InputFieldWrapper label='Apple Auth Status And Key'>
                        <Box sx={{ display: 'flex' }}>
                          <TextField
                            size='small'
                            {...field}
                            fullWidth
                            disabled={permissions}
                            error={!!errors.apple_auth_key}
                            helperText={errors.apple_auth_key?.message as string}
                            InputLabelProps={{ shrink: !!field.value }}
                            type={showFields['apple_auth_key'] ? 'text' : 'password'}
                            InputProps={{
                              endAdornment: (
                                <InputAdornment position='end'>
                                  <IconButton onClick={() => toggleVisibility('apple_auth_key')} edge='end'>
                                    {showFields['apple_auth_key'] ? <VisibilityOff /> : <Visibility />}
                                  </IconButton>
                                </InputAdornment>
                              )
                            }}
                          />
                          <Switch
                            disabled={permissions}
                            checked={appleAuthStatus}
                            onChange={e => setAppleAuthStatus(e.target.checked)}
                          />
                        </Box>
                      </InputFieldWrapper>
                    )}
                  />
                </Box>
              </FormControl>
            </Grid>

            <Grid item xs={4} sx={{ display: 'flex', alignItems: 'center' }}>
              <FormControl fullWidth sx={{ mt: !whatsAppStatus ? '22px' : '0px' }}>
                <Box display='flex' alignItems='center'>
                  <Box display='flex' alignItems='center'>
                    <InputFieldWrapper label='WhatsApp send message status' sx={{ m: 0 }} />
                    <Switch
                      disabled={permissions}
                      checked={whatsAppStatus}
                      onChange={e => setWhatsAppStatus(e.target.checked)}
                    />
                  </Box>
                </Box>
              </FormControl>
            </Grid>

          </Grid>

          <Box display='flex' justifyContent='flex-end' mt={2}>
            <WebButton
              isLoading={loading}
              variant='contained'
              color='primary'
              type='submit'
              disabled={loading || permissions}
            >
              Save
            </WebButton>
          </Box>
        </form>
      </div>
    )
};

export default WebSetting;
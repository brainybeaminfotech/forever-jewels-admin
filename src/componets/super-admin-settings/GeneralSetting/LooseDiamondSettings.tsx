import { Box, FormControl, Grid, IconButton, InputAdornment, TextField, Typography, Checkbox, FormGroup, FormControlLabel, Card, CardContent, Divider } from "@mui/material"
import { Controller, useForm } from "react-hook-form"
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useEffect, useState } from "react";
import { EDIT_GENERAL_SETTINGS, GET_GENERAL_SETTINGS } from "src/services/AdminServices";
import toast from "react-hot-toast";
import { appErrors } from "src/AppConstants";
import { InputFieldWrapper } from "src/customComponents/Form-Elements/inputField/input-field-wrapper";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import WebButton from "src/componets/Button";

const schema = yup.object().shape({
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
      diamond_inventory_type: yup.string()
      .transform((value, originalValue) => (originalValue === null ? "" : value)),
})

const LooseDiamondSettings = ({ permissions }: { permissions: boolean }) =>{
    const [diamondSyncSources, setDiamondSyncSources] = useState<{ [key: string]: boolean }>({});
    const [diamondApiConfigDraft, setDiamondApiConfigDraft] = useState<{ [key: string]: any }>({});
    const [loading, setLoading] = useState<boolean>(false)
    const [showFields, setShowFields] = useState<{ [key: string]: boolean }>({});

    const GetGeneralSetting = async () => {
        try {
            const response = await GET_GENERAL_SETTINGS();
            if (response.code === 200 || response.code === "200") {
                const data = response.data;
                setDiamondSyncSources(data?.diamond_sync_sources || {});
                setDiamondApiConfigDraft(data?.diamond_api_config ? JSON.parse(JSON.stringify(data.diamond_api_config)) : {});
            }
        } catch (error: any) {
            toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    };

    const EditSecuritySetting = async () => {
        setLoading(true)

        const diamond_api_config: { [key: string]: any } = {};
        Object.keys(diamondApiConfigDraft).forEach((key) => {
            if (diamondSyncSources[key]) {
                diamond_api_config[key] = { ...diamondApiConfigDraft[key] };
            } else {
                // Set all fields to blank string
                diamond_api_config[key] = Object.fromEntries(
                    Object.keys(diamondApiConfigDraft[key] || {}).map((field) => [field, ""])
                );
            }
        });
        const FinalPayload = {
           diamond_sync_sources: diamondSyncSources,
           diamond_api_config
        }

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

    // Handle checkbox change (multi-select)
    const handleSyncSourceChange = (key: string) => (event: React.ChangeEvent<HTMLInputElement>) => {
        setDiamondSyncSources(prev => ({ ...prev, [key]: event.target.checked }));
    };

    // Handle diamond_api_config field change
    const handleApiConfigChange = (api: string, field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
        setDiamondApiConfigDraft(prev => ({
            ...prev,
            [api]: {
                ...prev[api],
                [field]: e.target.value
            }
        }));
    };

    useEffect(() =>{
        GetGeneralSetting()
    },[])

    // Save handler: update main config from draft
    const handleSave = () => {
        EditSecuritySetting();
    };

    return (
        <div style={{ padding: 20, height: '100%' }}>
            <Typography sx={{ fontWeight: 600, pb: 3, pt: 0 }}>Loose Diamond Settings</Typography>


            {/* Diamond Sync Sources Checkboxes and API Config Fields */}
            <Box mb={3}>
                <FormGroup row>
                    {Object.keys(diamondSyncSources).map((key) => (
                        <FormControlLabel
                            key={key}
                            control={
                                <Checkbox
                                    checked={diamondSyncSources[key]}
                                    onChange={handleSyncSourceChange(key)}
                                    disabled={permissions}
                                />
                            }
                            label={key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        />
                    ))}
                </FormGroup>

                {/* Show API config fields for checked sources only if config exists */}
                <Box mt={2}>
                    {Object.keys(diamondSyncSources)
                        .filter((key) => diamondSyncSources[key] && diamondApiConfigDraft[key])
                        .map((key) => (
                            <Card key={key} variant="outlined" sx={{ mb: 2, background: '#fafbfc' }}>
                                <CardContent>
                                    <Typography sx={{ fontWeight: 600, mb: 1}}>{key.toUpperCase()} API Config</Typography>
                                    <Divider sx={{ mb: 2 }} />
                                    <Grid container spacing={2}>
                                        {Object.keys(diamondApiConfigDraft[key]).map((field) => (
                                            <Grid item xs={12} sm={6} key={field}>
                                                <InputFieldWrapper label={field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}>
                                                    <TextField
                                                        size='small'
                                                        fullWidth
                                                        disabled={permissions}
                                                        value={diamondApiConfigDraft[key][field]}
                                                        onChange={handleApiConfigChange(key, field)}
                                                        type={showFields[`${key}_${field}`] ? 'text' : 'password'}
                                                        InputProps={{
                                                            endAdornment: (
                                                                <InputAdornment position='end'>
                                                                    <IconButton onClick={() => toggleVisibility(`${key}_${field}`)} edge='end'>
                                                                        {showFields[`${key}_${field}`] ? <VisibilityOff /> : <Visibility />}
                                                                    </IconButton>
                                                                </InputAdornment>
                                                            )
                                                        }}
                                                    />
                                                </InputFieldWrapper>
                                            </Grid>
                                        ))}
                                    </Grid>
                                </CardContent>
                            </Card>
                        ))}
                </Box>
            </Box>

            <Box display='flex' justifyContent='flex-end' mt={2}>
                <WebButton
                    isLoading={loading}
                    variant='contained'
                    color='primary'
                    onClick={handleSave}
                    disabled={loading || permissions}
                >
                    Save
                </WebButton>
            </Box>
        </div>
    )
}
export default LooseDiamondSettings
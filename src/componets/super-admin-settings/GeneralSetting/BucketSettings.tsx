import { Typography, RadioGroup, FormControlLabel, Radio, Box, InputAdornment, IconButton } from "@mui/material";
import React, { useEffect, useState } from "react";
import { Grid, FormControl, TextField, Button } from "@mui/material";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Controller, useForm } from "react-hook-form";
import { REQUIRED_ERROR } from "src/utils/constant";
import { EDIT_GENERAL_SETTINGS, GET_GENERAL_SETTINGS } from "src/services/AdminServices";
import toast from "react-hot-toast";
import { appErrors } from "src/AppConstants";
import { CircularProgress } from "@mui/material";
import { InputFieldWrapper } from "src/customComponents/Form-Elements/inputField/input-field-wrapper";
import WebButton from "src/componets/Button";
import { Visibility, VisibilityOff } from "@mui/icons-material";

const validationSchema = yup.object().shape({
  s3_bucket_name: yup.string()
    .required('S3 bucket name is required')
    .matches(/^[a-z0-9.-]{3,63}$/, 'Invalid bucket name format'),

  s3_bucket_region: yup.string()
    .required('Region is required'),

  s3_bucket_secret_access_key: yup.string()
    .required('Secret Access Key is required')
    .min(20, 'Secret Access Key must be at least 20 characters'),

  s3_bucket_access_key: yup.string()
    .required('Access Key is required')
    .min(16, 'Access Key must be at least 16 characters'),

  s3_bucket_status: yup.string()
    .required('Status is required')
    .oneOf(['active', 'inactive'], 'Status must be either active or inactive'),
});

const BucketSettings = ({ permissions }: { permissions: boolean }) => {

  // ---- States ----
  const [loading, setLoading] = useState(false)
  const [showFields, setShowFields] = useState<{ [key: string]: boolean }>({});


  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      s3_bucket_name: "",
      s3_bucket_region: "",
      s3_bucket_secret_access_key: "",
      s3_bucket_status: "",
      s3_bucket_access_key: "",
    },
  });

  const GetGeneralSetting = async () => {
    try {
      const response = await GET_GENERAL_SETTINGS();
      if (response.code === 200) {
        const data = response.data;
        setValue("s3_bucket_name", data?.s3_bucket_name || "");
        setValue("s3_bucket_region", data?.s3_bucket_region || "");
        setValue("s3_bucket_secret_access_key", data?.s3_bucket_secret_access_key || "");
        setValue("s3_bucket_access_key", data?.s3_bucket_access_key || "");
        setValue("s3_bucket_status", data?.s3_bucket_status === "1" ? "active" : "inactive");
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  };

  const OrderInvoiceSetting = async (data: any) => {
    setLoading(true)
    try {
      const response = await EDIT_GENERAL_SETTINGS(data);
      if (response.code === 200) {
        toast.success(response.message);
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
  };

  const toggleVisibility = (fieldName: string) => {
    setShowFields((prev) => ({
      ...prev,
      [fieldName]: !prev[fieldName],
    }));
  };

  useEffect(() => {
    GetGeneralSetting();
  }, []);

  return (
    <div style={{ padding: 20, height: "100%" }}>
      <Typography sx={{ fontWeight: 600, pb: 3, pt: 0 }}>S3 Bucket Settings</Typography>
      <form onSubmit={handleSubmit(OrderInvoiceSetting)}>
        <Grid container spacing={3}>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="s3_bucket_name"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="S3 Bucket Name">
                    <TextField
                      {...field}
                      size="small"
                      fullWidth
                      disabled={permissions}
                      error={!!errors.s3_bucket_name}
                      helperText={errors.s3_bucket_name?.message}
                      InputLabelProps={{ shrink: !!field.value }}
                      type={showFields['s3_bucket_name'] ? 'text' : 'password'}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => toggleVisibility('s3_bucket_name')} edge="end">
                              {showFields['s3_bucket_name'] ? <VisibilityOff /> : <Visibility />}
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
          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="s3_bucket_region"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="S3 Bucket Region"
                  >
                    <TextField
                      fullWidth
                      disabled={permissions}
                      size="small"
                      {...field}
                      error={!!errors.s3_bucket_region}
                      helperText={errors.s3_bucket_region?.message}
                      InputLabelProps={{ shrink: !!field.value }}
                      type={showFields['s3_bucket_region'] ? 'text' : 'password'}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => toggleVisibility('s3_bucket_region')} edge="end">
                              {showFields['s3_bucket_region'] ? <VisibilityOff /> : <Visibility />}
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
          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="s3_bucket_secret_access_key"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="S3 Bucket Secret Access Key"
                  >
                    <TextField
                      fullWidth
                      size="small"
                      {...field}
                      disabled={permissions}
                      error={!!errors.s3_bucket_secret_access_key}
                      helperText={errors.s3_bucket_secret_access_key?.message}
                      InputLabelProps={{ shrink: !!field.value }}
                      type={showFields['s3_bucket_secret_access_key'] ? 'text' : 'password'}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => toggleVisibility('s3_bucket_secret_access_key')} edge="end">
                              {showFields['s3_bucket_secret_access_key'] ? <VisibilityOff /> : <Visibility />}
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
          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="s3_bucket_status"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="S3 Bucket Status"
                  >
                    <TextField
                      fullWidth
                      size="small"
                      {...field}
                      disabled={permissions}
                      error={!!errors.s3_bucket_status}
                      helperText={errors.s3_bucket_status?.message}
                      InputLabelProps={{ shrink: !!field.value }}
                      type={showFields['s3_bucket_status'] ? 'text' : 'password'}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => toggleVisibility('s3_bucket_status')} edge="end">
                              {showFields['s3_bucket_status'] ? <VisibilityOff /> : <Visibility />}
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
          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="s3_bucket_access_key"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="S3 Bucket Access Key"
                  >
                    <TextField
                      fullWidth
                      size="small"
                      disabled={permissions}
                      {...field}
                      error={!!errors.s3_bucket_access_key}
                      helperText={errors.s3_bucket_access_key?.message}
                      InputLabelProps={{ shrink: !!field.value }}
                      type={showFields['s3_bucket_access_key'] ? 'text' : 'password'}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => toggleVisibility('s3_bucket_access_key')} edge="end">
                              {showFields['s3_bucket_access_key'] ? <VisibilityOff /> : <Visibility />}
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

        </Grid>
        <Box display="flex" justifyContent="flex-end" mt={2}>
          <WebButton isLoading={loading} variant="contained" color="primary" type="submit" disabled={loading || permissions}>
            Save
          </WebButton>
        </Box>
      </form>
    </div>
  );
};

export default BucketSettings;

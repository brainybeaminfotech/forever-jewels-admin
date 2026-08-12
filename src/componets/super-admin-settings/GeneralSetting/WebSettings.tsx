import React, { useEffect, useState } from "react";
import { Typography, RadioGroup, FormControlLabel, Radio } from "@mui/material";
import { Grid, FormControl, TextField, Button } from "@mui/material";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Controller, useForm } from "react-hook-form";
import { REQUIRED_ERROR } from "src/utils/constant";
import { EDIT_GENERAL_SETTINGS, GET_GENERAL_SETTINGS } from "src/services/AdminServices";
import toast from "react-hot-toast";
import { appErrors } from "src/AppConstants";
import { CircularProgress } from "@mui/material";
import { replaceErrorString } from "src/utils/helper";
import { InputFieldWrapper } from "src/customComponents/Form-Elements/inputField/input-field-wrapper";
import WebButton from "src/componets/Button";
const schema = yup.object().shape({
  secure_communication: yup.number()
    .oneOf([0, 1], "Must be Yes (1) or No (0)")
    .required(REQUIRED_ERROR),
  secure_key: yup.string().min(64, 'length must be 64').max(64, 'length must be 64').required(replaceErrorString('Secure Key', REQUIRED_ERROR)),
  secure_iv: yup.string().min(32, 'length must be 32 ').max(32, 'length must be 32').required(replaceErrorString('Secure iv', REQUIRED_ERROR))
})
const WebSettings = () => {
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema)
  })
  const [loading, setLoading] = useState<boolean>(false)
  const [secureCom, setSecureCom] = useState(false)
  const EditSecuritySetting = async (data: any) => {
    setLoading(true)
    try {
      const response = await EDIT_GENERAL_SETTINGS(data);
      if (response.code === 200) {
        toast.success(response.message);
      }
      else {
        return toast.error(response.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);

    }
    finally {
      setLoading(false)
    }

  }
  const GetGeneralSetting = async () => {
    try {
      const response = await GET_GENERAL_SETTINGS();
      if (response.code === 200 || response.code === "200") {
        const data = response.data;
        const secureCommValue = data.secure_communication ? 1 : 0;
        setSecureCom(secureCommValue === 1);
        setValue('secure_communication', secureCommValue);
        setValue('secure_key', data?.secure_key);
        setValue('secure_iv', data?.secure_iv);
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  };

  useEffect(() => {
    GetGeneralSetting()
  }, [])
  return (
    <div style={{ padding: 20, height: '100%' }}>
      <Typography sx={{ fontWeight: 600, px: 2, pb: 3, pt: 0 }}>Security settings</Typography>
      <form onSubmit={handleSubmit((data) => EditSecuritySetting(data))}>
        <Grid container spacing={3}>

          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="secure_key"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="Enter secure key">
                    <TextField
                      size="small"
                      disabled={!secureCom}
                      {...field}
                      fullWidth
                      error={!!errors.secure_key}
                      helperText={errors.secure_key?.message as string}
                      InputLabelProps={{ shrink: !!field.value }}
                    />
                  </InputFieldWrapper>
                )}
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="secure_key"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="Enter secure key">
                    <TextField
                      size="small"
                      disabled={!secureCom}
                      {...field}
                      fullWidth
                      error={!!errors.secure_key}
                      helperText={errors.secure_key?.message as string}
                      InputLabelProps={{ shrink: !!field.value }}
                    />
                  </InputFieldWrapper>
                )}
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="secure_key"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="Enter secure key">
                    <TextField
                      size="small"
                      disabled={!secureCom}
                      {...field}
                      fullWidth
                      error={!!errors.secure_key}
                      helperText={errors.secure_key?.message as string}
                      InputLabelProps={{ shrink: !!field.value }}
                    />
                  </InputFieldWrapper>
                )}
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="secure_key"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="Enter secure key">
                    <TextField
                      size="small"
                      disabled={!secureCom}
                      {...field}
                      fullWidth
                      error={!!errors.secure_key}
                      helperText={errors.secure_key?.message as string}
                      InputLabelProps={{ shrink: !!field.value }}
                    />
                  </InputFieldWrapper>
                )}
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="secure_key"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="Enter secure key">
                    <TextField
                      size="small"
                      disabled={!secureCom}
                      {...field}
                      fullWidth
                      error={!!errors.secure_key}
                      helperText={errors.secure_key?.message as string}
                      InputLabelProps={{ shrink: !!field.value }}
                    />
                  </InputFieldWrapper>
                )}
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="secure_key"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="Enter secure key">
                    <TextField
                      size="small"
                      disabled={!secureCom}
                      {...field}
                      fullWidth
                      error={!!errors.secure_key}
                      helperText={errors.secure_key?.message as string}
                      InputLabelProps={{ shrink: !!field.value }}
                    />
                  </InputFieldWrapper>
                )}
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="secure_key"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="Enter secure key">
                    <TextField
                      size="small"
                      disabled={!secureCom}
                      {...field}
                      fullWidth
                      error={!!errors.secure_key}
                      helperText={errors.secure_key?.message as string}
                      InputLabelProps={{ shrink: !!field.value }}
                    />
                  </InputFieldWrapper>
                )}
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="secure_key"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="Enter secure key">
                    <TextField
                      size="small"
                      disabled={!secureCom}
                      {...field}
                      fullWidth
                      error={!!errors.secure_key}
                      helperText={errors.secure_key?.message as string}
                      InputLabelProps={{ shrink: !!field.value }}
                    />
                  </InputFieldWrapper>
                )}
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="secure_iv"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="Enter secure iv"
                  >
                    <TextField
                      fullWidth
                      size="small"
                      disabled={!secureCom}
                      {...field}
                      error={!!errors.secure_iv}
                      helperText={errors.secure_iv?.message as string}
                      InputLabelProps={{ shrink: !!field.value }}
                    />
                  </InputFieldWrapper>
                )}
              />
            </FormControl>
          </Grid>



        </Grid>
        <WebButton isLoading={loading} variant="contained" color="primary" type="submit" sx={{ position: 'absolute', right: 20, bottom: 20 }} disabled={loading}>
          Save
        </WebButton>
      </form>
    </div>
  )
};

export default WebSettings;

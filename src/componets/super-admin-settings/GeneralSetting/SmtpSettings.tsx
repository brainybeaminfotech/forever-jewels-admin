import React, { useEffect, useState } from 'react';
import { yupResolver } from '@hookform/resolvers/yup';
import { Card, Typography, Grid, FormControl, TextField, Button, CircularProgress, Box, InputAdornment, IconButton } from '@mui/material';
import * as yup from 'yup';
import { Controller, useForm } from 'react-hook-form';
import { replaceErrorString } from 'src/utils/helper';
import { REQUIRED_ERROR } from 'src/utils/constant';
import { EDIT_GENERAL_SETTINGS, GET_GENERAL_SETTINGS } from 'src/services/AdminServices';
import toast from 'react-hot-toast';
import { appErrors } from 'src/AppConstants';
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper';
import WebButton from 'src/componets/Button';
import { Visibility, VisibilityOff } from '@mui/icons-material';

const schema = yup.object().shape({
  smtp_user_name: yup.string().required(replaceErrorString('Username', REQUIRED_ERROR)),
  smtp_password: yup.string().required(replaceErrorString('Password', REQUIRED_ERROR)),
  smtp_host: yup.string().required(replaceErrorString('Host', REQUIRED_ERROR)),
  smtp_port: yup
    .number()
    .typeError('Port must be a number')
    .required(replaceErrorString('Port', REQUIRED_ERROR)),
  smtp_secure: yup.string().required(replaceErrorString('This field', REQUIRED_ERROR)),
  smtp_from: yup.string().email('Invalid email format').required(replaceErrorString('SMTP From', REQUIRED_ERROR)),
  smtp_service: yup.string().required(replaceErrorString('SMTP service', REQUIRED_ERROR))
});

const SmtpSettings = ({ permissions }: { permissions: boolean }) => {

  // ---- Const ----
  const [loading, setLoading] = useState(false)
  const [showFields, setShowFields] = useState<{ [key: string]: boolean }>({});

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema)
  });
  const SmtpOnSubmit = async (data: any) => {
    setLoading(true)

    try {
      const response = await EDIT_GENERAL_SETTINGS(data)
      if (response.code === 200 || response.code === "200") {
        GetGeneralSetting()
        toast.success(response.message);
      } else {
        return toast.error(response.data.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
    finally {
      setLoading(false)
    }
  };

  const GetGeneralSetting = async () => {
    try {
      const response = await GET_GENERAL_SETTINGS()
      const data = response.data
      setValue('smtp_user_name', data?.smtp_user_name)
      setValue('smtp_password', data?.smtp_password)
      setValue('smtp_host', data?.smtp_host)
      setValue('smtp_port', data?.smtp_port)
      setValue('smtp_secure', data?.smtp_secure)
      setValue('smtp_from', data?.smtp_from)
      setValue('smtp_service', data?.smtp_service)

    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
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

  return (
    <div style={{ padding: 20, height: '100%' }}>
      <Typography sx={{ fontWeight: 600, pb: 3, pt: 0 }}>SMTP SETTINGS</Typography>
      <form onSubmit={handleSubmit(SmtpOnSubmit)}>
        <Grid container spacing={3}>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name='smtp_user_name'
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label='SMTP Username'
                  >
                    <TextField
                      fullWidth
                      disabled={permissions}
                      size='small'
                      {...field}
                      error={!!errors.smtp_user_name}
                      helperText={errors.smtp_user_name?.message as string}
                      InputLabelProps={{ shrink: !!field.value }}
                      type={showFields['smtp_user_name'] ? 'text' : 'password'}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => toggleVisibility('smtp_user_name')} edge="end">
                              {showFields['smtp_user_name'] ? <VisibilityOff /> : <Visibility />}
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
                name='smtp_password'
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label='SMTP Password'
                  >
                    <TextField
                      size='small'
                      disabled={permissions}
                      fullWidth
                      {...field}
                      error={!!errors.smtp_password}
                      helperText={errors.smtp_password?.message as string}
                      InputLabelProps={{ shrink: !!field.value }}
                      type={showFields['smtp_password'] ? 'text' : 'password'}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => toggleVisibility('smtp_password')} edge="end">
                              {showFields['smtp_password'] ? <VisibilityOff /> : <Visibility />}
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
                name='smtp_host'
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label='SMTP Host'
                  >
                    <TextField
                      size='small'
                      fullWidth
                      disabled={permissions}
                      {...field}
                      error={!!errors.smtp_host}
                      helperText={errors.smtp_host?.message as string}
                      InputLabelProps={{ shrink: !!field.value }}
                      type={showFields['smtp_host'] ? 'text' : 'password'}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => toggleVisibility('smtp_host')} edge="end">
                              {showFields['smtp_host'] ? <VisibilityOff /> : <Visibility />}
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
                name='smtp_port'
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label='SMTP Port'
                  >
                    <TextField
                      size='small'
                      fullWidth
                      disabled={permissions}
                      {...field}
                      error={!!errors.smtp_port}
                      helperText={errors.smtp_port?.message as string}
                      InputLabelProps={{ shrink: !!field.value }}
                      type={showFields['smtp_port'] ? 'number' : 'password'}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => toggleVisibility('smtp_port')} edge="end">
                              {showFields['smtp_port'] ? <VisibilityOff /> : <Visibility />}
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
                name='smtp_secure'
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label='SMTP Secure'>
                    <TextField
                      size='small'
                      fullWidth
                      disabled={permissions}
                      {...field}
                      error={!!errors.smtp_secure}
                      helperText={errors.smtp_secure?.message as string}
                      InputLabelProps={{ shrink: !!field.value }}
                      type={showFields['smtp_secure'] ? 'text' : 'password'}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => toggleVisibility('smtp_secure')} edge="end">
                              {showFields['smtp_secure'] ? <VisibilityOff /> : <Visibility />}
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
                name='smtp_from'
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label='SMTP From'
                  >
                    <TextField
                      fullWidth
                      disabled={permissions}
                      size='small'
                      {...field}
                      error={!!errors.smtp_from}
                      helperText={errors.smtp_from?.message as string}
                      InputLabelProps={{ shrink: !!field.value }}
                      type={showFields['smtp_from'] ? 'text' : 'password'}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => toggleVisibility('smtp_from')} edge="end">
                              {showFields['smtp_from'] ? <VisibilityOff /> : <Visibility />}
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
                name='smtp_service'
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label='SMTP Service'>
                    <TextField
                      size='small'
                      {...field}
                      fullWidth
                      disabled={permissions}
                      error={!!errors.smtp_service}
                      helperText={errors.smtp_service?.message as string}
                      InputLabelProps={{ shrink: !!field.value }}
                      type={showFields['smtp_service'] ? 'text' : 'password'}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => toggleVisibility('smtp_service')} edge="end">
                              {showFields['smtp_service'] ? <VisibilityOff /> : <Visibility />}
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
          <WebButton variant="contained" color="primary" type="submit" disabled={loading || permissions} isLoading={loading}>
            Save
          </WebButton>
        </Box>
      </form>
    </div>
  );
};

export default SmtpSettings;

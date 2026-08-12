import React, { useEffect, useState } from 'react';
import { Card, Typography, Grid, FormControl, TextField, Button, CircularProgress, Box, InputAdornment, IconButton } from '@mui/material';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { Controller, useForm } from 'react-hook-form';
import { replaceErrorString } from 'src/utils/helper';
import { InstagramAccessToken, InstagramApiEndpoint } from 'src/utils/constant';
import { EDIT_GENERAL_SETTINGS, GET_GENERAL_SETTINGS } from 'src/services/AdminServices';
import toast from 'react-hot-toast';
import { appErrors } from 'src/AppConstants';
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper';
import WebButton from 'src/componets/Button';
import { Visibility, VisibilityOff } from '@mui/icons-material';

const validationSchema = yup.object().shape({
  insta_api_endpoint: yup.string().required(InstagramApiEndpoint),
  insta_access_token: yup.string().required(InstagramAccessToken),
});

const Instagram = ({ permissons }: { permissons: boolean }) => {

  // ---- States ----
  const [loading, setLoading] = useState(false);
  const [showFields, setShowFields] = useState<{ [key: string]: boolean }>({});

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(validationSchema),
  });


  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      const response = await EDIT_GENERAL_SETTINGS(data)
      if (response.code === 200 || response.code === "200") {
        toast.success(response.message);
      } else {
        return toast.error(response?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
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
      setValue('insta_api_endpoint', data?.insta_api_endpoint ?? '')
      setValue('insta_access_token', data?.insta_access_token ?? '')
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
      <Typography sx={{ fontWeight: 600, pb: 3, pt: 0 }}>Instagram</Typography>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={3}>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="insta_api_endpoint"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="Instagram api endpoint"
                  >
                    <TextField
                      fullWidth
                      disabled={permissons}
                      size='small'
                      {...field}
                      name="insta_api_endpoint"
                      error={!!errors.insta_api_endpoint}
                      helperText={errors.insta_api_endpoint?.message as string}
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
                name="insta_access_token"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="Instagram Access token"
                  >
                    <TextField
                      fullWidth
                      disabled={permissons}
                      size='small'
                      {...field}
                      name="insta_access_token"
                      error={!!errors.insta_access_token}
                      helperText={errors.insta_access_token?.message as string}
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
          <WebButton isLoading={loading} variant="contained" color="primary" type="submit" disabled={loading || permissons}>
            Save
          </WebButton>
        </Box>
      </form>
    </div>
  );
};

export default Instagram;

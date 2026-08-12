import { Typography, Grid, TextField, Button, FormControl, Box } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { COMPANY_INFO_KEY } from 'src/AppConfig';
import { appErrors } from 'src/AppConstants';
import { ADD_EDIT_COMPANY_COLOR, EDIT_COMPANY_INFO_CLIENT, GET_COMPANY_INFO_CLIENT, GET_COMPANY_INFO_NEW } from 'src/services/AdminServices';
import { REQUIRED_ERROR } from 'src/utils/constant';
import { replaceErrorString } from 'src/utils/helper';
import { CircularProgress } from "@mui/material";
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper';
import WebButton from 'src/componets/Button';
import { useRouter } from 'next/router';

const colorArray = [
  { name: 'Primary Color', color: '#000000', value: 'primary_color' },
  { name: 'Secondary Color', color: '#000000', value: 'secondary_color' },

];

const createDefaultValues = () => {
  const defaultValues: Record<string, string> = {};
  colorArray.forEach((item) => {
    defaultValues[item.value] = item.color;
  });

  return defaultValues;
};

const AddEditColor = ({ permissions }: { permissions: boolean }) => {
  const {
    handleSubmit,
    control,
    formState: { errors },
    reset,
    watch,
  } = useForm({
    defaultValues: createDefaultValues(),
  });
  const [loading, setLoading] = useState<boolean>(false)
  const [companyInfo, setCompanyInfo] = useState({
    companyName: '',
    companyEmail: '',
    companyPhone: '',
    companyAddress: '',
    companyEmbed: '',
    companyMap: '',
    primary: '',
    secondary: ''
  })

  const router = useRouter()

  const CompanyEditColor = async (Payload: any) => {
    setLoading(true)
    try {
      const data = await ADD_EDIT_COMPANY_COLOR(Payload)
      if (data.code === 200 || data?.code === "200") {
        toast.success(data.message)
      }
      else {
        toast.error(data.message)
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
    finally {
      setLoading(false)
    }
  }

  const getCompanyInfo = async () => {
    try {
      const data = await GET_COMPANY_INFO_NEW();
      if (data.code === 200 || data.code === "200") {
        reset(() => {
          return {
            primary_color: data.data.primary_color,
            secondary_color: data?.data?.secondary_color,
          }
        })
      }
    }
    catch (error: any) {
      toast.error(error.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

  }

  const getCompanyInfoClientSide = async () => {
    try {
      const data = await GET_COMPANY_INFO_CLIENT()
      if (data.code === 200 || data.code === "200") {
        setCompanyInfo({
          companyAddress: data?.data?.companyInfo?.company_address,
          companyEmbed: data?.data?.companyInfo?.address_embed_map,
          companyName: data?.data?.companyInfo?.company_name,
          companyEmail: data?.data?.companyInfo?.company_email,
          companyMap: data?.data?.companyInfo?.address_map_link,
          companyPhone: data?.data?.companyInfo?.company_phone?.replace(/\s+/g, '').replace(/^\+91/, ''),
          primary: data?.data?.companyInfo?.web_primary_color,
          secondary: data?.data?.companyInfo?.web_secondary_color
        })
        reset(() => {
          return {
            primary_color: data?.data?.companyInfo?.web_primary_color,
            secondary_color: data?.data?.companyInfo?.web_secondary_color,
          }
        })
      } else {
        return toast.error(data.data.message);
      }


    } catch (error: any) {
      toast.error(error.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)

    }
  }

  const CompanyAddClientInfo = async (data: any) => {
    setLoading(true)

    const Payload = {
      company_name: companyInfo?.companyName,
      company_email: companyInfo?.companyEmail,
      company_phone: companyInfo?.companyPhone,
      company_address: companyInfo?.companyAddress,
      address_embed_map: companyInfo?.companyEmbed,
      address_map_link: companyInfo?.companyMap,
      primary_color: data?.primary_color,
      secondary_color: data?.secondary_color,
      script: data?.script
    };

    try {
      const data = await EDIT_COMPANY_INFO_CLIENT(Payload);
      if (data.code === 200 || data.code === "200") {
        toast.success("Success")
      } else {
        return toast.error(data.data.message);
      }
    } catch (error: any) {
      toast.error(error?.data?.msg || appErrors.UNKNOWN_ERROR_TRY_AGAIN);


    }
    finally {
      setLoading(false)
    }
  }

  const onSubmit = (data: any) => {
    if (router?.pathname === '/company-info') {
      CompanyAddClientInfo(data);
    } else {
      CompanyEditColor(data);
    }
  };

  useEffect(() => {
    if (router?.pathname === "/company-info") {
      getCompanyInfoClientSide()
    } else {
      getCompanyInfo()
    }
  }, [router])

  return (
    <div style={{ padding: 20 }}>
      {router?.pathname !== "/company-info" && <Typography sx={{ fontWeight: 600, pb: 5, pt: 0 }}>Color Setting</Typography>}
      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={5}>
          {colorArray.map((item) => (
            <Grid item xs={6} md={4} key={item.value}>
              <FormControl fullWidth>
                <Controller
                  name={item.value}
                  control={control}
                  rules={{
                    required: {
                      value: true,
                      message: replaceErrorString(item.name, REQUIRED_ERROR),
                    },
                  }}
                  render={({ field }) => (
                    <InputFieldWrapper label={item.name}
                    >
                      <TextField
                        {...field}
                        disabled={permissions}
                        fullWidth
                        type="color"
                        error={Boolean(errors[item.value]?.message)}
                        helperText={errors[item.value]?.message as string}
                        size="small"
                        sx={{
                          "& .MuiFormHelperText-root": {
                            fontSize: '14px',
                          },
                        }}
                      />
                    </InputFieldWrapper>
                  )}
                />
              </FormControl>
            </Grid>
          ))}
        </Grid>
        <Box display="flex" justifyContent="flex-end" mt={2}>
          <WebButton variant="contained" isLoading={loading} color="primary" type="submit" disabled={loading || permissions}>
            Save
          </WebButton>
        </Box>
      </form>
    </div>
  );
};

export default AddEditColor;

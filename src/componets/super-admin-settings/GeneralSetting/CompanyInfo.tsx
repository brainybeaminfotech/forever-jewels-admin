
import { yupResolver } from '@hookform/resolvers/yup'
import { Card, Typography, Grid, FormControl, TextField, Button, Box } from '@mui/material'
import React, { useEffect, useState } from 'react'
import * as yup from 'yup'
import { Controller, useForm } from 'react-hook-form'
import { replaceErrorString } from 'src/utils/helper'
import { PHONE_NUMBER_ERROR, REQUIRED_ERROR } from 'src/utils/constant'
import { ADD_EDIT_COMPANY_INFO, EDIT_COMPANY_INFO_CLIENT, GET_COMPANY_INFO, GET_COMPANY_INFO_CLIENT, GET_COMPANY_INFO_NEW, GET_COMPANY_INFOS } from 'src/services/AdminServices'
import toast from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import WebButton from 'src/componets/Button'
import { useRouter } from 'next/router'
import HelpButton from 'src/componets/HelpButton'

const CompanyInfo = ({ permissions }: { permissions: boolean }) => {

  const [loading, setLoading] = useState<boolean>(false)
  const [color, setColor] = useState({
    primaryColor: '',
    secondaryColor: ''
  })

  const router = useRouter()

  const schema = yup.object().shape({
    companyName: yup.string().nullable()
      .transform((value, originalValue) => originalValue === null ? '' : value).required(replaceErrorString('Company Name', REQUIRED_ERROR)),
    companyPhoneNumber: yup.string().nullable()
      .transform((value, originalValue) => originalValue === null ? '' : value).required(replaceErrorString('Company Phone Number', REQUIRED_ERROR)).matches(/^\d+$/, "Phone number must be digits only").min(8, PHONE_NUMBER_ERROR).max(10, PHONE_NUMBER_ERROR),
    companyEmail: yup.string().nullable()
      .transform((value, originalValue) => originalValue === null ? '' : value).email('Enter a valid email address').required(replaceErrorString('Company Email', REQUIRED_ERROR)),
    companyAddressLink: yup.string().nullable()
      .transform((value, originalValue) => originalValue === null ? '' : value).required(replaceErrorString('Address link', REQUIRED_ERROR)).url('Enter a valid Address link'),
    companyAddress: yup.string().nullable()
      .transform((value, originalValue) => originalValue === null ? '' : value).required(replaceErrorString('Address', REQUIRED_ERROR)),
    embedMap: yup.string().nullable()
      .transform((value, originalValue) => originalValue === null ? '' : value).required(replaceErrorString('Embed Map', REQUIRED_ERROR)).url('Enter a valid Embed Map link'),
    ...(router?.pathname !== "/company-info" && {
      companyKey: yup.string().nullable()
        .transform((value, originalValue) => originalValue === null ? '' : value).required(replaceErrorString('Company Key', REQUIRED_ERROR)),
    }),
    copyRight: yup.string().nullable()
      .transform((value, originalValue) => originalValue === null ? '' : value).required(replaceErrorString('Copy Right', REQUIRED_ERROR)),
  });

  // ---- hook ----
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema)
  })

  const CompanyAddInfo = async (data: any) => {
    setLoading(true)
    const Payload = {
      company_name: data.companyName,
      company_email: data.companyEmail,
      company_phone: data.companyPhoneNumber,
      company_address: data.companyAddress,
      address_embed_map: data.embedMap,
      address_map_link: data.companyAddressLink,
      copy_right: data?.copyRight
    };

    try {
      const data = await ADD_EDIT_COMPANY_INFO(Payload);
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

  const getCompanyInfo = async () => {
    try {
      const data = await GET_COMPANY_INFO_NEW()
      if (data.code === 200 || data.code === "200") {

        setValue('companyPhoneNumber', data?.data?.company_phone?.replace(/\s+/g, '').replace(/^\+91/, ''));
        setValue('companyEmail', data?.data?.company_email);
        setValue('companyAddressLink', data?.data?.address_map_link);
        setValue('companyAddress', data?.data?.company_address);
        setValue('embedMap', data?.data?.address_embed_map);
        setValue('companyKey', data?.data?.key);
        setValue('copyRight', data?.data?.copy_right)
        setValue('companyName', data?.data?.company_name);
      } else {
        return toast.error(data.data.message);
      }


    } catch (error: any) {
      toast.error(error.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)

    }
  }

  const getCompanyInfoClientSide = async () => {
    try {
      const data = await GET_COMPANY_INFO_CLIENT()
      if (data.code === 200 || data.code === "200") {

        setValue('companyPhoneNumber', data?.data?.companyInfo?.company_phone?.replace(/\s+/g, '').replace(/^\+91/, ''));
        setValue('companyEmail', data?.data?.companyInfo?.company_email);
        setValue('companyAddressLink', data?.data?.companyInfo?.address_map_link);
        setValue('companyAddress', data?.data?.companyInfo?.company_address);
        setValue('embedMap', data?.data?.companyInfo?.address_embed_map);
        setValue('companyName', data?.data?.companyInfo?.company_name);
        setValue('copyRight', data?.data?.companyInfo?.copy_right)
        setColor({
          primaryColor: data?.data?.companyInfo?.web_primary_color,
          secondaryColor: data?.data?.companyInfo?.web_secondary_color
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
      company_name: data.companyName,
      company_email: data.companyEmail,
      company_phone: data.companyPhoneNumber,
      company_address: data.companyAddress,
      address_embed_map: data.embedMap,
      address_map_link: data.companyAddressLink,
      primary_color: color?.primaryColor || '#000000',
      secondary_color: color?.secondaryColor || '#000000',
      copy_right: data?.copyRight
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

  useEffect(() => {
    if (router?.pathname === "/company-info") {
      getCompanyInfoClientSide()
    } else {

      getCompanyInfo()
    }
  }, [router])

  const onSubmit = (data: any) => {
    if (router?.pathname === '/company-info') {
      CompanyAddClientInfo(data);
    } else {
      CompanyAddInfo(data);
    }
  };

  const containerStyle = router?.pathname === "/company-info"
    ? { padding: 20, }
    : { padding: 20, height: '100%' };

  return (

    <div style={containerStyle}>
      {router?.pathname !== "/company-info" && <Typography sx={{ fontWeight: 600, pb: 3, pt: 0 }}>Company Info</Typography>}
      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={3}>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name='companyName'
                control={control}
                render={({ field }) => {
                  return (
                    <InputFieldWrapper label="Company Name">
                      <TextField
                        fullWidth
                        disabled={permissions}
                        {...field}
                        value={field.value}
                        size='small'
                        error={errors.companyName?.message ? true : false}
                        id="outlined-error-helper-text"
                        helperText={errors.companyName?.message as string}
                        InputLabelProps={{
                          shrink: Boolean(field.value)
                        }}
                      />
                    </InputFieldWrapper>
                  )
                }}
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name='companyEmail'
                control={control}
                render={({ field }) => {
                  return (
                    <InputFieldWrapper label="Company Email">
                      <TextField
                        fullWidth
                        disabled={permissions}
                        {...field}
                        error={errors.companyEmail?.message ? true : false}
                        id="outlined-error-helper-text"
                        onChange={(e) => {
                          field.onChange(e);
                        }}
                        value={field.value}
                        helperText={errors.companyEmail?.message as string}
                        size='small'
                        InputLabelProps={{
                          shrink: Boolean(field.value)
                        }}
                      />
                    </InputFieldWrapper>
                  )
                }}
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name='companyPhoneNumber'
                control={control}
                render={({ field }) => {
                  return (
                    <InputFieldWrapper label='Company Phone No'>
                      <TextField
                        fullWidth
                        disabled={permissions}
                        {...field}
                        error={errors.companyPhoneNumber?.message ? true : false}
                        id="outlined-error-helper-text"
                        value={field.value}
                        onChange={(e) => {
                          field.onChange(e);
                        }}
                        type='number'
                        helperText={errors.companyPhoneNumber?.message as string}
                        size='small'
                        InputLabelProps={{
                          shrink: Boolean(field.value)
                        }}
                      />
                    </InputFieldWrapper>
                  )
                }}
              />
            </FormControl>
          </Grid>
          {router?.pathname !== "/company-info" && <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name='companyKey'
                control={control}
                render={({ field }) => {
                  return (
                    <InputFieldWrapper label='Company Key'>
                      <TextField
                        fullWidth
                        {...field}
                        disabled={true}
                        error={errors.companyKey?.message ? true : false}
                        id="outlined-error-helper-text"
                        value={field.value}
                        onChange={(e) => {
                          field.onChange(e);
                        }}
                        helperText={errors.companyKey?.message as string}
                        size='small'
                        InputLabelProps={{
                          shrink: Boolean(field.value)
                        }}
                      />
                    </InputFieldWrapper>
                  )
                }}
              />
            </FormControl>
          </Grid>}
          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name='embedMap'
                control={control}
                render={({ field }) => {
                  return (
                    <InputFieldWrapper label='Company Address - Google Map Embed'>
                      <TextField
                        fullWidth
                        disabled={permissions}
                        {...field}
                        error={errors.embedMap?.message ? true : false}
                        id="outlined-error-helper-text"
                        value={field.value}
                        onChange={(e) => {
                          field.onChange(e);
                        }}
                        helperText={errors.embedMap?.message as string}
                        size='small'
                        InputLabelProps={{
                          shrink: Boolean(field.value)
                        }}
                      />
                    </InputFieldWrapper>
                  )
                }}
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name='companyAddressLink'
                control={control}
                render={({ field }) => {
                  return (
                    <InputFieldWrapper label='Company Address Link'>
                      <TextField
                        fullWidth
                        disabled={permissions}
                        {...field}
                        error={errors.companyAddressLink?.message ? true : false}
                        id="outlined-error-helper-text"
                        onChange={(e) => {
                          field.onChange(e);
                        }}
                        value={field.value}
                        helperText={errors.companyAddressLink?.message as string}
                        size='small'
                        InputLabelProps={{
                          shrink: Boolean(field.value)
                        }}
                      />
                    </InputFieldWrapper>
                  )
                }}
              />
            </FormControl>
          </Grid>

          <Grid item xs={router?.pathname === "/company-info" ? 6 : 12}>
            <FormControl fullWidth>
              <Controller
                name='copyRight'
                control={control}
                render={({ field }) => {
                  return (
                    <InputFieldWrapper label='Copy Right'>
                      <TextField
                        fullWidth
                        disabled={permissions}
                        {...field}
                        error={errors.copyRight?.message ? true : false}
                        id="outlined-error-helper-text"
                        onChange={(e) => {
                          field.onChange(e);
                        }}
                        value={field.value}
                        helperText={errors.copyRight?.message as string}
                        size='small'
                        InputLabelProps={{
                          shrink: Boolean(field.value)
                        }}
                      />
                    </InputFieldWrapper>
                  )
                }}
              />
            </FormControl>
          </Grid>

          <Grid item xs={12}>
            <FormControl fullWidth>
              <Controller
                name='companyAddress'
                control={control}
                render={({ field }) => {
                  return <InputFieldWrapper label='Company Address'>
                    <TextField
                      fullWidth
                      disabled={permissions}
                      {...field}
                      error={errors.companyAddress?.message ? true : false}
                      id="outlined-error-helper-text"
                      value={field.value}
                      onChange={(e) => {
                        field.onChange(e);
                      }}
                      helperText={errors.companyAddress?.message as string}
                      size='small'
                      InputLabelProps={{
                        shrink: Boolean(field.value)
                      }}
                      rows={5}
                      multiline
                    />
                  </InputFieldWrapper>
                }}
              />
            </FormControl>
          </Grid>
        </Grid>
        <Box display="flex" justifyContent="flex-end" alignItems="center" mt={2}>
          <WebButton isLoading={loading} variant="contained" color="white" type="submit" disabled={loading || permissions}>
            Save
          </WebButton>
        </Box>
      </form>
    </div >
  )
}

export default CompanyInfo


import { Typography, TextField, Button, FormControl, Box } from '@mui/material'
import React, { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { ADD_EDIT_COMPANY_SCRIPT, EDIT_COMPANY_INFO_CLIENT, GET_COMPANY_INFO_CLIENT, GET_COMPANY_INFO_NEW } from 'src/services/AdminServices'
import { REQUIRED_ERROR } from 'src/utils/constant'
import { replaceErrorString } from 'src/utils/helper'
import { CircularProgress } from "@mui/material";
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import WebButton from 'src/componets/Button'
import { useRouter } from 'next/router'

const AddEditScript = ({ permissions }: { permissions: boolean }) => {

  const { handleSubmit,
    control,
    formState: { errors },
    setValue,
  } = useForm()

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

  const CompanyEditScript = async (Payload: any) => {
    setLoading(true)
    try {
      const data = await ADD_EDIT_COMPANY_SCRIPT(Payload)
      if (data.code === 200 || data.code === "200") {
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
      const data = await GET_COMPANY_INFO_NEW()
      if (data.code === 200 || data.code === "200") {
        setValue('script', data?.data?.script);
      }

    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)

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
        setValue('script', data?.data?.companyInfo?.script);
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
      primary_color: companyInfo?.primary,
      secondary_color: companyInfo?.secondary,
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
      CompanyEditScript(data);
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
      <form onSubmit={handleSubmit(onSubmit)}>
        {router?.pathname !== "/company-info" && <Typography sx={{ fontWeight: 600, pb: 3, pt: 0 }}>Script Manager</Typography>}
        <FormControl fullWidth>
          <Controller
            name='script'
            control={control}
            rules={{
              required: {
                value: true,
                message: replaceErrorString('Script', REQUIRED_ERROR)
              },
              validate: value => {
                if (!value.trim().startsWith('<script') || !value.trim().endsWith('</script>')) {
                  return "Script must start with '<script>' and end with '</script>'"
                }

                return true
              }
            }}
            render={({ field }) => (
              <InputFieldWrapper label='Script'>
                <TextField
                  {...field}
                  fullWidth
                  disabled={permissions}
                  multiline
                  value={field.value}
                  error={Boolean(errors.script?.message)}
                  rows={6}
                  placeholder='<script>...</>'
                  helperText={errors.script?.message as string}
                  InputLabelProps={{
                    shrink: Boolean(field.value)
                  }}
                  sx={{
                    "& .MuiFormHelperText-root": {
                      fontSize: '14px'
                    }
                  }}
                />
              </InputFieldWrapper>
            )}
          />

        </FormControl>
        <Box display="flex" justifyContent="flex-end" mt={2}>
          <WebButton isLoading={loading} variant="contained" color="primary" type="submit" disabled={loading || permissions}>
            Save
          </WebButton>
        </Box>
      </form>
    </div>
  )
}

export default AddEditScript

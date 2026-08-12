import React, { useEffect, useRef, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { TextField, Grid, Box, FormHelperText, FormControl, FormControlLabel, Switch, Typography } from '@mui/material'
import { Label14Medium } from 'src/componets/typography'
import { appErrors, FIELD_REQUIRED } from 'src/AppConstants'
import WebButton from 'src/componets/Button'
import {
  TEMPLATE_FOUR_GET_HIGHLIGHTS,
  TEMPLATE_FOUR_HIGHLIGHTS_EDIT,
  TEMPLATE_FOUR_HIGHLIGHTS_PATCH
} from 'src/services/AdminServices'
import toast from 'react-hot-toast'
import { getWebSetting } from 'src/utils/helper'
import { usePermissions } from 'src/customComponents/IsDisabled'
import { useRouter } from 'next/router'
import Editor from 'src/@core/components/custom-ckeditor'
import TccInput from 'src/customComponents/Form-Elements/inputField'

const ProductHeadingSection = () => {
  const webSetting = getWebSetting()
  const router = useRouter()
  const currentpath = router.pathname
  const { isDisabledAdd, isDisabledEdit } = usePermissions(currentpath)

  const [selectedValue, setSelectedValue] = useState<any>()
  const [id, setId] = useState('')
  const [isLoader, setIsLoader] = useState(false)
  const [isActive, setIsActive] = useState(false)
  const colorInputRef = useRef<HTMLInputElement>(null)
  const handleColorCircleClick = () => {
      if (colorInputRef.current) {
        colorInputRef.current.click()
      }
    }
  const colorSettingData = [
    {
      label: 'Background Text Color',
      value: selectedValue?.background_text_color || '#000',
      setValue: (value: any) =>
        setSelectedValue((prev: any) => ({
          ...prev,
          background_text_color: value
        }))
    },
    {
      label: 'Title Text Color',
      value: selectedValue?.title_text_color || '#000',
      setValue: (value: any) =>
        setSelectedValue((prev: any) => ({
          ...prev,
          title_text_color: value
        }))
    },
    {
      label: 'Description Text Color',
      value: selectedValue?.description_color || '#000',
      setValue: (value: any) =>
        setSelectedValue((prev: any) => ({
          ...prev,
          description_color: value
        }))
    }
    
  ]
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors }
  } = useForm({
    defaultValues: {
      heading: '',
      sub_heading: '',
      background_text_two: '',
      description: ''
    }
  })

  const getAllAttractiveJewels = async (mbPagination: any) => {
    try {
      const data = await TEMPLATE_FOUR_GET_HIGHLIGHTS(mbPagination)
      if (data.code === 200 || data.code === '200') {
        const obj = data.data[0]
        setIsActive(obj?.is_active === '1' ? true : false)
        setValue('heading', obj?.title)
        setValue('sub_heading', obj?.sub_title)
        setValue('background_text_two', obj?.sub_description)
        setValue('description', obj?.description)
        setSelectedValue({
          background_text_color: obj?.sub_title_color,
          title_text_color: obj?.title_color,
          description_color: obj?.description_color
        })
        setId(obj?.id)
      } else {
        toast.error(data?.message)
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  useEffect(() => {
    getAllAttractiveJewels({ no_pagination: 1 })
    // eslint-disable-next-line
  }, [])

  const onSubmit = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    formData.append('title', data?.heading || '')
    formData.append('sub_title', data?.sub_heading)
    formData.append('sub_description', data?.background_text_two || '')
    formData.append('description', data?.description || '')
    formData.append('sub_title_color', selectedValue?.background_text_color || '')
    formData.append('title_color', selectedValue?.title_text_color || '')
    formData.append('description_color', selectedValue?.description_color || '')
    try {
      const res = await TEMPLATE_FOUR_HIGHLIGHTS_EDIT(formData)
      if (res.code === 200 || res.code === '200') {
        getAllAttractiveJewels({ no_pagination: 1 })
        toast.success(res.message)
      } else {
        toast.error(res.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setIsLoader(false)
    }
    return false
  }

  const activeStatusDataApi = async (checked: boolean) => {
    try {
      const data = await TEMPLATE_FOUR_HIGHLIGHTS_PATCH(id)
      if (data.code === 200 || data.code === '200') {
        toast.success('Successfully updated')
        getAllAttractiveJewels({ no_pagination: 1 })
        return true
      } else {
        toast.error(data.message)
      }
    } catch {
      toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  return (
    <Box component='form' onSubmit={handleSubmit(onSubmit)} noValidate sx={{ flexGrow: 1, maxWidth: '100%' }}>
      <Box
        sx={{
          borderRadius: 2,
          padding: 4,
          mt: 4
        }}
      >
        <Typography
          variant='h6'
          sx={{
            fontWeight: 600,
            mb: 4,
            color: '#161616',
            borderBottom: '2px solid #E0E0E0',
            pb: 1
          }}
        >
          Highlights Section
        </Typography>
        <Box sx={{ display: 'flex', justifyContent: 'end', alignItems: 'center' }}>
          <FormControlLabel
            control={
              <Switch
                disabled={isDisabledEdit}
                checked={isActive}
                onChange={(e, check) => {
                  activeStatusDataApi(check)
                  setIsActive(check)
                }}
                size='medium'
                color='primary'
              />
            }
            label='Active / Inactive'
          />
        </Box>
        <Grid container rowSpacing={3} columnSpacing={{ xs: 2, sm: 3, md: 4 }} justifyContent='center'>
          {/* Heading */}
          <Grid item xs={6} mb={2}>
            <Label14Medium sx={{ color: '#161616', mb: 1 }}>
              Section Name<span style={{ color: 'red' }}> *</span>
            </Label14Medium>
            <FormControl fullWidth>
              <Controller
                name='heading'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TextField
                    disabled={isDisabledAdd}
                    fullWidth
                    size='small'
                    error={Boolean(errors.heading)}
                    {...field}
                  />
                )}
              />
              {errors.heading && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
          </Grid>

          {/* Sub Heading 1 */}
          <Grid item xs={6} mb={2}>
            <Label14Medium sx={{ color: '#161616', mb: 1 }}>Background Text One</Label14Medium>
            <FormControl fullWidth>
              <Controller
                name='sub_heading'
                control={control}
                render={({ field }: any) => (
                  <TextField
                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                    fullWidth
                    size='small'
                    {...field}
                  />
                )}
              />
            </FormControl>
          </Grid>

          {/* Sub Heading 2 */}
          <Grid item xs={6} mb={2}>
            <Label14Medium sx={{ color: '#161616', mb: 1 }}>Background Text Two</Label14Medium>
            <FormControl fullWidth>
              <Controller
                name='background_text_two'
                control={control}
                render={({ field }: any) => (
                  <TextField
                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                    fullWidth
                    size='small'
                    {...field}
                  />
                )}
              />
            </FormControl>
          </Grid>

          {/* Sub Heading 3 */}
          <Grid item xs={6} mb={2}>
            <Label14Medium sx={{ color: '#161616', mb: 1 }}>Description</Label14Medium>
            <FormControl fullWidth>
              <Controller
                name='description'
                control={control}
                render={({ field }: any) => (
                  <Editor
                    {...field}
                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                    value={field.value || ''}
                    label='Description'
                    onChange={(value: any) => field.onChange(value)}
                  />
                )}
              />
            </FormControl>
          </Grid>
          {colorSettingData?.map((item: any, idx: number) => (
            <Grid item xs={12} sm={4} md={4} lg={4} mb={2} key={item.label + idx}>
              <Label14Medium sx={{ color: '#161616', mb: 1 }}>{item?.label}</Label14Medium>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                <Box
                  onClick={handleColorCircleClick}
                   sx={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    border: '2px solid #E8E8E8',
                    cursor: 'pointer',
                    backgroundColor: item?.value,
                    position: 'relative',
                    flexShrink: 0
                  }}
                >
                  <input
                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                    id={`colorInput-${item.label.replace(/\s/g, '')}`}
                    type="color"
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      opacity: 0,
                      width: '100%',
                      height: '100%',
                      cursor: 'pointer'
                    }}
                    value={item?.value}
                    onChange={(event: any) => item?.setValue(event.target.value)}
                  />
                </Box>
                <Box sx={{ flexGrow: 1 }}>
                  <TccInput
                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                    fullWidth
                    type="text"
                    sx={{ width: '100%' }}
                    value={item?.value}
                    onChange={(event: any) => item?.setValue(event.target.value)}
                  />
                </Box>
              </Box>
            </Grid>
          ))}
          {/* Submit Button */}
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', justifyContent: 'end', mt: 4 }}>
              <WebButton isLoading={isLoader} disabled={isDisabledAdd} type='submit' variant='contained'>
                <span style={{ marginLeft: '4px', fontSize: '14px !important' }}></span>
                {selectedValue?.id ? 'Save' : 'Submit'}
              </WebButton>
            </Box>
          </Grid>
        </Grid>
      </Box>
    </Box>
  )
}

export default ProductHeadingSection

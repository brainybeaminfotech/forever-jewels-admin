import React, { useEffect, useRef, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import {
  TextField,
  Button,
  Grid,
  Box,
  FormHelperText,
  FormControl,
  FormControlLabel,
  Switch,
  IconButton,
  Typography
} from '@mui/material'
import { Label14Medium } from 'src/componets/typography'
import { appErrors, FIELD_REQUIRED } from 'src/AppConstants'
import WebButton from 'src/componets/Button'
import {
  TEMPLATE_FOUR_CATEGORY_SECTION_EDIT_HEADING,
  TEMPLATE_FOUR_CATEGORY_SECTION_GET_HEADING,
  TEMPLATE_FOUR_GET_HIGHLIGHTS,
  TEMPLATE_FOUR_HIGHLIGHTS_EDIT,
  TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES,
  TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_ADD,
  TEMPLATE_SEVEN_ATTRACTIVE_GET,
  TEMPLATE_SEVEN_ATTRACTIVE_POST
} from 'src/services/AdminServices'
import { ICommonPagination } from 'src/data/interface'
import toast from 'react-hot-toast'
import { Icon } from '@iconify/react'
import SingleImageUpload from 'src/customComponents/Form-Elements/file-upload/single-image-upload'
import { getWebSetting } from 'src/utils/helper'
import DeleteDataModel from 'src/customComponents/delete-model'
import { usePermissions } from 'src/customComponents/IsDisabled'
import { useRouter } from 'next/router'
import Editor from 'src/@core/components/custom-ckeditor'
import TccInput from 'src/customComponents/Form-Elements/inputField'

const CategoriesHeading = () => {
  const webSetting = getWebSetting()
  const router = useRouter()
  const currentpath = router.pathname
  const { isDisabledAdd, isDisabledEdit } = usePermissions(currentpath)

  const [selectedValue, setSelectedValue] = useState<any>()
  
  const [id, setId] = useState('')
  const [isLoader, setIsLoader] = useState(false)
    const colorInputRef = useRef<HTMLInputElement>(null)
    const handleColorCircleClick = () => {
        if (colorInputRef.current) {
          colorInputRef.current.click()
        }
      }
    const colorSettingData = [
        {
          label: 'Title Text Color',
          value: selectedValue?.background_text_color || '#000',
          setValue: (value: any) =>
            setSelectedValue((prev: any) => ({
              ...prev,
              background_text_color: value
            }))
        },
        {
          label: 'Sub Title Text Color',
          value: selectedValue?.title_text_color || '#000',
          setValue: (value: any) =>
            setSelectedValue((prev: any) => ({
              ...prev,
              title_text_color: value
            }))
        },
        
        
      ]
  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues: {
      heading: '',
      sub_heading: '',
      background_text_two: '',
      description: ''
    }
  })
  const {
    control: controlCategories,
    handleSubmit: onSubmitCategories,
    setValue: setValueCategory,
    formState: { errors: CategoriesErrors }
  } = useForm({
    defaultValues: {
      sort_order: '',
      id: '',
      title: '',
      image: ''
    }
  })

  const getAllAttractiveJewels = async (mbPagination: ICommonPagination) => {
    try {
      const data = await TEMPLATE_FOUR_CATEGORY_SECTION_GET_HEADING(mbPagination)
      if (data.code === 200 || data.code === '200') {
        const obj = data.data[0]
        setValue('heading', obj?.title)
        setValue('sub_heading', obj?.description)
        setValue('background_text_two', obj?.sub_description)
        setValue('description', obj?.description)
        setSelectedValue({
          background_text_color: obj?.title_color,
          title_text_color: obj?.description_color,
        })
      } else {
        toast.error(data?.message)
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  useEffect(() => {
    getAllAttractiveJewels({ no_pagination: 1 })
  }, [])
  const onSubmit = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    formData.append('title', data?.heading || '')
    formData.append('description', data?.sub_heading)
    formData.append('description_color', selectedValue?.title_text_color || '#000')
    formData.append('title_color', selectedValue?.background_text_color || '#000')
    try {
      const data = await TEMPLATE_FOUR_CATEGORY_SECTION_EDIT_HEADING(formData)
      if (data.code === 200 || data.code === '200') {
        getAllAttractiveJewels({ no_pagination: 1 })
        toast.success(data.message)
      } else {
        toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setIsLoader(false)
    }

    return false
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
        <Box sx={{ mb: 5 }}>
          <Typography
            variant='h6'
            sx={{
              fontWeight: 600,
              mb: 3,
              color: '#161616',
              borderBottom: '2px solid #E0E0E0',
              pb: 1
            }}
          >
            Heading Section{' '}
          </Typography>
        </Box>
        <Grid container rowSpacing={3} columnSpacing={{ xs: 2, sm: 3, md: 4 }} justifyContent='center'>
          {/* Heading */}
          <Grid item xs={6}>
            <Label14Medium sx={{ color: '#161616', mb: 1 }}>
              Tittle<span style={{ color: 'red' }}> *</span>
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
          <Grid item xs={6}>
            <Label14Medium sx={{ color: '#161616', mb: 1 }}>Sub Tittle</Label14Medium>
            <FormControl fullWidth>
              <Controller
                name='sub_heading'
                control={control}
                render={({ field }: any) => (
                  <TextField
                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                    sx={{ mb: 2 }}
                    fullWidth
                    size='small'
                    {...field}
                  />
                )}
              />
            </FormControl>
          </Grid>
          {colorSettingData?.map((item: any, idx: number) => (
                      <Grid item xs={12} sm={6} md={6} lg={6} mb={2} key={item.label + idx}>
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

export default CategoriesHeading

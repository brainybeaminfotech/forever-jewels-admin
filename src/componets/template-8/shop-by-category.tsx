import { Icon } from '@iconify/react'
import {
  Box,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Grid,
  IconButton,
  Switch,
  TextField,
  Typography
} from '@mui/material'
import { useRouter } from 'next/router'
import React, { useEffect, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { appErrors, FIELD_REQUIRED } from 'src/AppConstants'
import WebButton from 'src/componets/Button'
import { Label14Medium } from 'src/componets/typography'
import DeleteDataModel from 'src/customComponents/delete-model'
import SingleImageUpload from 'src/customComponents/Form-Elements/file-upload/single-image-upload'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import TccSelect from 'src/customComponents/Form-Elements/select'
import { usePermissions } from 'src/customComponents/IsDisabled'
import { imageMsg } from 'src/data/enum'
import { ICommonPagination } from 'src/data/interface'
import {
  ADD_PRODUCT_DROPDOWN_LIST_TEMP_8,
  ADD_PRODUCT_DROPDOWN_LIST_TEMP_6,
  ADD_PRODUCT_DROPDOWN_LIST_TEMP_7,
  TEMPLATE_EIGHT_DEL,
  TEMPLATE_EIGHT_EDIT,
  TEMPLATE_EIGHT_GET,
  TEMPLATE_EIGHT_PATCH,
  TEMPLATE_EIGHT_POST,
  TEMPLATE_FOUR_CATEGORY_SECTION_DEL,
  TEMPLATE_FOUR_CATEGORY_SECTION_EDIT,
  TEMPLATE_FOUR_CATEGORY_SECTION_GET,
  TEMPLATE_FOUR_CATEGORY_SECTION_PATCH,
  TEMPLATE_FOUR_CATEGORY_SECTION_POST,
  TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES,
  TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_ADD,
  TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_DEL,
  TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_EDIT,
  TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_PATCH
} from 'src/services/AdminServices'
import { getWebSetting } from 'src/utils/helper'
const ShopByCategory = () => {
  const webSetting = getWebSetting()

  const [selectedValue, setSelectedValue] = useState<any>()
  const [isLoader, setIsLoader] = useState(false)
  const [isAddOrDeleteMode, setIsAddOrDeleteMode] = useState(false)
  const [bannerSectionValue, setBannerSectionValue] = useState([
    {
      id: '',
      title: '',
      description: '',
      link: '',
      button_name: '',
      button_color: '#000',
      button_text_color: '#000',
      sort_order: '',
      is_button_transparent: '',
      button_hover_color: '#000',
      button_text_hover_color: '#000',
      imageFile: '',
      getImageShow: '',
      removeImage: '0',
      is_active: '0',
      title_color: '#000',
      description_color: '#000',
      label: '',
      short_title: '',
      sub_title: '',
      button_label: ''
    }
  ])
  const [showModel, setShowModel] = useState(false)
  const [id, setId] = useState('')
  const router = useRouter()
  const currentpath = router.pathname
  const { isDisabledAdd, isDisabledEdit, isDisabledDel } = usePermissions(currentpath)
  const [stateValue, setStateValue] = useState({
    styleData: [],
    categoryData: [],
    collectionData: []
  })
  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues: {
      image: '',
      title: '',
      sort_order: '',
      link: '',
      category_id: '',
      sub_title: '',
      button_label: ''
    }
  })

  // dropdown for category
  const dropDownDataApi = async () => {
    try {
      const data = await ADD_PRODUCT_DROPDOWN_LIST_TEMP_8()
      if (data.code === 200 || data.code === '200') {
        setStateValue(prevState => ({
          ...prevState,
          styleData: data.data.setting_type_list,
          categoryData: data.data.categoryList,
          collectionData: data.data.collection
        }))
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }

  useEffect(() => {
    dropDownDataApi()
  }, [])
  const addCategories = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    formData.append('title_image', selectedValue?.imageFile || '')
    formData.append('sort_order', data?.sort_order || '')
    formData.append('link', data?.link || '')
    formData.append('id_categories', data?.category_id)
    formData.append('sub_title', data?.sub_title)
    formData.append('button_name', data?.button_label || '')
    formData.append('button_color', selectedValue?.button_color || '#000')
    formData.append('button_text_color', selectedValue?.button_text_color || '#000')
    formData.append('button_hover_color', selectedValue?.button_hover_color || '#000')
    formData.append('button_text_hover_color', selectedValue?.button_text_hover_color || '#000')
    formData.append('is_button_transparent', selectedValue.is_button_transparent ? '1' : '0')
    formData.append('section_type', 'collection')
    formData.append('title', data?.title)
    formData.append('title_color', selectedValue?.title_color || '#000')
    formData.append('description_color', selectedValue?.description_color || '#000')
    formData.append('product_ids', JSON.stringify({}))
    try {
      const response = await TEMPLATE_EIGHT_POST(formData)
      if (response?.code === 200 || response?.code === '200') {
        getAllCategories({ no_pagination: 1 })
        setIsAddOrDeleteMode(true)
        toast.success(response?.message)
      } else {
        toast.error(response?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setIsLoader(false)
    }
  }
  const getAllCategories = async (mbPagination: ICommonPagination) => {
    try {
      const response = await TEMPLATE_EIGHT_GET()
      if (response.code === 200 || response.code === '200') {
        const data = response.data
        const bannerData = data?.filter((item: any) => item?.section_type === 'collection')
        const finalData: any[] =
          bannerData?.map((item: any) => ({
            id: item?.id,
            title: item?.title,
            link: item?.link,
            button_name: item?.button_name,
            button_color: item?.button_color,
            button_text_color: item?.button_text_color,
            title_color: item?.title_color,
            description_color: item?.description_color,
            sort_order: item?.sort_order,
            is_button_transparent: item?.is_button_transparent,
            button_hover_color: item?.button_hover_color,
            button_text_hover_color: item?.button_text_hover_color,
            imageFile: '',
            getImageShow: item?.title_image_path,
            removeImage: '0',
            is_active: item?.is_active === '1',
            label: item?.button_name,
            short_title: item?.description,
            sub_title: item?.sub_title
          })) || []

        setBannerSectionValue(finalData)

        if (isAddOrDeleteMode) {
          if (finalData.length > 0) {
            // Set to first object if data exists
            const first = finalData[0]
            setSelectedValue({
              id: first.id,
              title: first.title,
              button_label: first.button_name,
              label: first.label,
              getImageShow: first.getImageShow,
              link: first.link,
              is_active: first.is_active,
              button_color: first.button_color,
              button_text_color: first.button_text_color,
              sort_order: first.sort_order,
              is_button_transparent: first.is_button_transparent,
              button_hover_color: first.button_hover_color,
              button_text_hover_color: first.button_text_hover_color,
              title_color: first.title_color,
              description_color: first.description_color,
              short_title: first.short_title
            })
            setValue('title', first.title)
            setValue('sub_title', first.sub_title)
            setValue('button_label', first.button_name)
            setValue('sort_order', first.sort_order)
            setValue('link', first.link)
          } else {
            // Reset all color fields to #000 if no data exists
            setSelectedValue({
              id: '',
              title: '',
              button_label: '',
              label: '',
              getImageShow: '',
              link: '',
              is_active: false,
              button_color: '#000',
              button_text_color: '#000',
              sort_order: '',
              is_button_transparent: '0',
              button_hover_color: '#000',
              button_text_hover_color: '#000',
              title_color: '#000',
              description_color: '#000',
              short_title: ''
            })
            setValue('title', '')
            setValue('sort_order', '')
          }
        }
      } else {
        toast.error(response.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }
  
  useEffect(() => {
    getAllCategories({ no_pagination: 1 })
  }, [])

  const deleteCategoryApi = async () => {
    try {
      const response = await TEMPLATE_EIGHT_DEL(id)
      if (response?.code === 200 || response?.code === '200') {
        toast.success(response?.message)
        setIsAddOrDeleteMode(true)
        setShowModel(!showModel)
        setSelectedValue({})
        getAllCategories({ no_pagination: 1 })
      } else {
        toast.error(response?.error)
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }
  useEffect(() => {
    if (selectedValue?.sort_order === '' || selectedValue === undefined) {
      setValue('title', bannerSectionValue[0]?.title)
      setValue('sort_order', bannerSectionValue[0]?.sort_order)
      setValue('link', bannerSectionValue[0]?.link)
      setValue('sub_title', bannerSectionValue[0]?.sub_title || '')
      setValue('button_label', bannerSectionValue[0]?.button_name || '')
      setId(bannerSectionValue[0]?.id)
      setSelectedValue({
        id: bannerSectionValue[0]?.id,
        title: bannerSectionValue[0]?.title,
        sub_title: bannerSectionValue[0]?.sub_title,
        button_label: bannerSectionValue[0]?.button_label === 'undefined' ? '' : bannerSectionValue[0]?.button_label,
        link: bannerSectionValue[0]?.link === 'undefined' ? '' : bannerSectionValue[0]?.link,
        imageFile: bannerSectionValue[0]?.imageFile,
        getImageShow: bannerSectionValue[0]?.getImageShow,
        removeImage: '0',
        is_active: bannerSectionValue[0]?.is_active,
        button_color:
          bannerSectionValue[0]?.button_color === 'undefined' ? '#000' : bannerSectionValue[0]?.button_color,
        button_text_color:
          bannerSectionValue[0]?.button_text_color === 'undefined' ? '#000' : bannerSectionValue[0]?.button_text_color,
        sort_order: bannerSectionValue[0]?.sort_order,
        is_button_transparent: bannerSectionValue[0]?.is_button_transparent,
        button_hover_color:
          bannerSectionValue[0]?.button_hover_color === 'undefined'
            ? '#000'
            : bannerSectionValue[0]?.button_hover_color,
        button_text_hover_color:
          bannerSectionValue[0]?.button_text_hover_color === 'undefined'
            ? '#000'
            : bannerSectionValue[0]?.button_text_hover_color,
        title_color: bannerSectionValue[0]?.title_color === 'undefined' ? '#000' : bannerSectionValue[0]?.title_color,
        description_color:
          bannerSectionValue[0]?.description_color === 'undefined' ? '#000' : bannerSectionValue[0]?.description_color
      })
    }
  }, [bannerSectionValue, selectedValue])
  const editCategories = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    formData.append('title_image', selectedValue?.imageFile || '')
    formData.append('title', data?.title)
    formData.append('button_name', data?.button_label || '')
    formData.append('sort_order', data?.sort_order || '')
    formData.append('link', data?.link || '')
    formData.append('id_categories', data?.category_id)
    formData.append('sub_title', data?.sub_title)
    formData.append('button_color', selectedValue?.button_color || '#000')
    formData.append('button_text_color', selectedValue?.button_text_color || '#000')
    formData.append('button_hover_color', selectedValue?.button_hover_color || '#000')
    formData.append('button_text_hover_color', selectedValue?.button_text_hover_color || '#000')
    formData.append('is_button_transparent', selectedValue.is_button_transparent)
    formData.append('section_type', 'collection')
    formData.append('title_color', selectedValue?.title_color || '#000')
    formData.append('description_color', selectedValue?.description_color || '#000')
    formData.append('product_ids', JSON.stringify({}))
    try {
      const response = await TEMPLATE_EIGHT_EDIT(selectedValue?.id, formData)
      if (response.code === 200 || response.code === '200') {
        getAllCategories({ no_pagination: 1 })
        toast.success(response?.message)
      } else {
        toast.error(response?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setIsLoader(false)
    }

    return false
  }
  const onSubmit = (data: any) => {
    if (selectedValue?.id) {
      editCategories(data)
    } else {
      addCategories(data)
    }
  }
  const activeStatusDataApi = async (checked: boolean) => {
    const payload = {
      is_active: checked ? '1' : '0'
    }
    try {
      const datas = await TEMPLATE_EIGHT_PATCH(id)
      if (datas.code === 200 || datas.code === '200') {
        toast.success('Successfully updated')
        getAllCategories({ no_pagination: 1 })

        return true
      } else {
      }
    } catch (error) {
      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }
  const colorInputRef = useRef<HTMLInputElement>(null)
  const handleColorCircleClick = () => {
    if (colorInputRef.current) {
      colorInputRef.current.click()
    }
  }

  const colorSettingData = [
    {
      label: 'Button Color',
      value: selectedValue?.button_color || '#000',
      setValue: (value: any) =>
        setSelectedValue((prev: any) => ({
          ...prev,
          button_color: value
        }))
    },
    {
      label: 'Button Text Color',
      value: selectedValue?.button_text_color || '#000',
      setValue: (value: any) =>
        setSelectedValue((prev: any) => ({
          ...prev,
          button_text_color: value
        }))
    },
    {
      label: 'Button Hover Color',
      value: selectedValue?.button_hover_color || '#000',
      setValue: (value: any) =>
        setSelectedValue((prev: any) => ({
          ...prev,
          button_hover_color: value
        }))
    },
    {
      label: 'Button Text Hover Color',
      value: selectedValue?.button_text_hover_color || '#000',
      setValue: (value: any) =>
        setSelectedValue((prev: any) => ({
          ...prev,
          button_text_hover_color: value
        }))
    },
    {
      label: 'Title Color',
      value: selectedValue?.title_color,
      setValue: (value: any) =>
        setSelectedValue((prev: any) => ({
          ...prev,
          title_color: value
        }))
    },
    {
      label: 'Sub Title Color',
      value: selectedValue?.description_color || '#000',
      setValue: (value: any) =>
        setSelectedValue((prev: any) => ({
          ...prev,
          description_color: value
        }))
    }
  ]

  const handleEditorChange = (editor: any) => {
    const data = editor
    setSelectedValue((prev: any) => ({
      ...prev,
      description: data
    }))
  }

  return (
    <>
      {/*  category section */}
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
            mb: 3,
            color: '#161616',
            borderBottom: '2px solid #E0E0E0',
            pb: 1
          }}
        >
          Shop By Collection
        </Typography>
        <form onSubmit={handleSubmit(onSubmit)}>
          {selectedValue?.id && (
            <Box sx={{ display: 'flex', justifyContent: 'end', alignItems: 'center' }}>
              <FormControlLabel
                control={
                  <Switch
                    disabled={isDisabledEdit}
                    checked={selectedValue?.is_active}
                    onChange={(e, check) => {
                      activeStatusDataApi(check)
                      setSelectedValue((prev: any) => ({
                        ...prev,
                        is_active: check
                      }))
                    }}
                    size='medium'
                    color='primary'
                  />
                }
                label='Active / Inactive'
              />
            </Box>
          )}
          <Grid container spacing={4}>
            {/* Left Side: Image Upload and Thumbnails */}
            <Grid item xs={12} md={6}>
              {/* Image Upload */}
              <Box>
                {selectedValue?.imageFile || selectedValue?.getImageShow ? (
                  <Box position='relative'>
                    <img
                      src={
                        selectedValue?.imageFile
                          ? URL.createObjectURL(selectedValue?.imageFile)
                          : `${webSetting?.image_base_url}${selectedValue?.getImageShow}`
                      }
                      style={{
                        width: '100%',
                        height: '400px',
                        objectFit: 'cover',
                        display: 'block'
                      }}
                    />
                    <IconButton
                      disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                      onClick={() =>
                        setSelectedValue((prev: any) => ({
                          ...prev,
                          imageFile: '',
                          getImageShow: ''
                        }))
                      }
                      sx={{
                        position: 'absolute',
                        top: 10,
                        right: 10,
                        backgroundColor: '#fff',
                        border: '1px solid #ddd',
                        borderRadius: '50%',
                        width: 40,
                        height: 40,
                        boxShadow: '0 2px 6px rgba(0,0,0,0.1)'
                      }}
                    >
                      <Icon icon='tabler:trash' fontSize='1rem' color='#B00101' />
                    </IconButton>
                  </Box>
                ) : (
                  <FormControl fullWidth sx={{ mb: 4 }}>
                    <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>
                      Upload Image
                      <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>({`${imageMsg}: 655 x 530`})</span>
                      <span style={{ color: 'red' }}> *</span>
                    </Typography>
                    <Controller
                      name='image'
                      control={control}
                      rules={{ required: true }}
                      render={({ field }: any) => (
                        <SingleImageUpload
                          disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                          onDrop={(file: any) => {
                            setSelectedValue((prev: any) => ({
                              ...prev,
                              imageFile: file
                            }))
                          }}
                          removeimage={!selectedValue?.imageFile ? 1 : 0}
                          error={errors.image && errors.image}
                          required={false}
                        />
                      )}
                    />
                  </FormControl>
                )}
              </Box>

              {/* Thumbnail List */}
              <Box display='flex' gap={2} flexWrap='wrap' mt={4}>
                {bannerSectionValue?.map((t: any) => (
                  <Box
                    key={t.id}
                    sx={{
                      border: t?.id === selectedValue?.id ? '3px solid rgb(194, 194, 194)' : '',
                      position: 'relative',
                      width: '200px',
                      height: '90px'
                    }}
                  >
                    <img
                      src={
                        t?.imageFile
                          ? URL.createObjectURL(t?.imageFile)
                          : `${webSetting?.image_base_url}${t.getImageShow}`
                      }
                      alt='template'
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        cursor: 'pointer'
                      }}
                      onClick={() => {
                        setIsAddOrDeleteMode(false)
                        const findObject = bannerSectionValue.find((item: any) => item?.id === t?.id)
                        if (!findObject) return
                        setValue('title', findObject?.title)
                        setValue('sort_order', findObject?.sort_order || '')
                        setValue('link', findObject?.link)
                        setValue('sub_title', findObject?.sub_title || '')
                        setValue('button_label', findObject?.button_name || '')

                        setSelectedValue({
                          ...findObject,
                          imageFile: findObject?.imageFile,
                          getImageShow: findObject?.getImageShow,
                          removeImage: '0',
                          is_active: findObject?.is_active === undefined ? '' : findObject?.is_active,
                          button_color: findObject?.button_color ?? '#000',
                          button_text_color: findObject?.button_text_color ?? '#000',
                          button_hover_color: findObject?.button_hover_color ?? '#000',
                          button_text_hover_color: findObject?.button_text_hover_color ?? '#000',
                          is_button_transparent: findObject?.is_button_transparent
                        })
                        setId(t?.id)
                      }}
                    />
                    <IconButton
                      disabled={isDisabledDel}
                      onClick={() => {
                        setId(t?.id)
                        setShowModel(!showModel)
                      }}
                      sx={{
                        position: 'absolute',
                        top: '-10px',
                        right: '-5px',
                        backgroundColor: '#fff',
                        border: '1px solid #ddd',
                        borderRadius: '50%',
                        width: '26px',
                        height: '26px',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.1)'
                      }}
                    >
                      <Icon icon='tabler:x' fontSize='2rem' color='#B00101' />
                    </IconButton>
                  </Box>
                ))}
                {bannerSectionValue.length < 4 && (
                  <Box sx={{ background: '#E8E8E8' }}>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        width: '200px',
                        height: '90px',
                        cursor: 'pointer'
                      }}
                      onClick={() => {
                        reset({ title: '', sort_order: '', image: '' })
                        setSelectedValue({
                          button_color: '#000',
                          button_text_color: '#000',
                          button_hover_color: '#000',
                          button_text_hover_color: '#000',
                          title_color: '#000',
                          description_color: '#000'
                        })
                      }}
                    >
                      <Icon icon='tabler:plus' fontSize='1.8rem' color='#BEBEBE' />
                    </Box>
                  </Box>
                )}
              </Box>
            </Grid>

            {/* Right Side: Fields */}
            <Grid item xs={12} md={6}>
              <Grid container spacing={3}>
                {/* Sort Order */}
                <Grid item xs={12} sm={3} mb={2}>
                  <Label14Medium sx={{ color: '#161616' }}>
                    Sort Order<span style={{ color: 'red' }}> *</span>
                  </Label14Medium>
                  <FormControl fullWidth>
                    <Controller
                      name='sort_order'
                      control={control}
                      rules={{ required: true }}
                      render={({ field }: any) => (
                        <TextField
                          type='number'
                          disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                          fullWidth
                          size='small'
                          value={selectedValue?.sort_order || ''}
                          onChange={(event: any) =>
                            setSelectedValue((prev: any) => ({
                              ...prev,
                              sort_order: event.target.value
                            }))
                          }
                          error={Boolean(errors.sort_order)}
                          {...field}
                        />
                      )}
                    />
                    {errors.sort_order && (
                      <FormHelperText sx={{ color: 'error.main' }}>Sort order is required</FormHelperText>
                    )}
                  </FormControl>
                </Grid>

                {/* Title and Sub Title on the same row */}
                <Grid item xs={12} md={9} mb={2}>
                  <Label14Medium sx={{ color: '#161616' }}>
                    Title<span style={{ color: 'red' }}> *</span>
                  </Label14Medium>
                  <FormControl fullWidth>
                    <Controller
                      name='title'
                      control={control}
                      rules={{ required: true }}
                      render={({ field }: any) => (
                        <TextField
                          disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                          fullWidth
                          size='small'
                          value={selectedValue?.title || ''}
                          onChange={(event: any) => {
                            setSelectedValue((prev: any) => ({
                              ...prev,
                              title: event.target.value
                            }))
                            field.onChange(event.target.value)
                          }}
                          error={Boolean(errors.title)}
                          {...field}
                        />
                      )}
                    />
                    {errors.title && <FormHelperText sx={{ color: 'error.main' }}>Title is required</FormHelperText>}
                  </FormControl>
                </Grid>

                <Grid item xs={12} md={4} mb={2}>
                  <Label14Medium sx={{ color: '#161616' }}>Sub Title</Label14Medium>
                  <FormControl fullWidth>
                    <Controller
                      name='sub_title'
                      control={control}
                      rules={{ required: false }}
                      render={({ field }: any) => (
                        <TextField
                          disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                          fullWidth
                          size='small'
                          value={selectedValue?.sub_title || ''}
                          onChange={(event: any) => {
                            setSelectedValue((prev: any) => ({
                              ...prev,
                              sub_title: event.target.value
                            }))
                            field.onChange(event.target.value)
                          }}
                          error={Boolean(errors.sub_title)}
                          {...field}
                        />
                      )}
                    />
                  </FormControl>
                </Grid>

                {/* Button Label */}
                <Grid item xs={12} sm={4} mb={2}>
                  <Label14Medium sx={{ color: '#161616' }}>Button Label</Label14Medium>
                  <FormControl fullWidth>
                    <Controller
                      name='button_label'
                      control={control}
                      rules={{ required: false }}
                      render={({ field }: any) => (
                        <TextField
                          disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                          fullWidth
                          size='small'
                          value={selectedValue?.button_label || ''}
                          onChange={(event: any) =>
                            setSelectedValue((prev: any) => ({
                              ...prev,
                              button_label: event.target.value
                            }))
                          }
                          error={Boolean(errors.button_label)}
                          {...field}
                        />
                      )}
                    />
                  </FormControl>
                </Grid>

                {/* Link */}
                <Grid item xs={12} sm={4} mb={2}>
                  <Label14Medium sx={{ color: '#161616' }}>Link</Label14Medium>
                  <FormControl fullWidth>
                    <Controller
                      name='link'
                      control={control}
                      rules={{ required: false }}
                      render={({ field }: any) => (
                        <TextField
                          fullWidth
                          disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                          size='small'
                          value={selectedValue?.link || ''}
                          onChange={(event: any) =>
                            setSelectedValue((prev: any) => ({
                              ...prev,
                              link: event.target.value
                            }))
                          }
                          error={Boolean(errors.link)}
                          {...field}
                        />
                      )}
                    />
                    {errors.link && <FormHelperText sx={{ color: 'error.main' }}>Link is required</FormHelperText>}
                  </FormControl>
                </Grid>

                {/* Button Transparent */}
                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                        checked={selectedValue?.is_button_transparent === '1' ? true : false}
                        onChange={(e, check) => {
                          setSelectedValue((prevState: any) => ({
                            ...prevState,
                            is_button_transparent: check === true ? '1' : '0'
                          }))
                        }}
                        size='medium'
                        color='primary'
                      />
                    }
                    label='Button Transparent'
                  />
                </Grid>

                {/* Color Settings */}
                {colorSettingData?.map((item: any, idx: number) => (
                  <Grid item xs={12} mb={2} sm={6} key={item.label}>
                    <Label14Medium sx={{ color: '#161616' }}>{item?.label}</Label14Medium>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                      <Box
                        onClick={handleColorCircleClick}
                        style={{
                          width: '40px',
                          height: '40px',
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
                          id='colorInput'
                          type='color'
                          style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            opacity: 0,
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
                          type='text'
                          sx={{ width: '100%' }}
                          value={item?.value}
                          onChange={(event: any) => item?.setValue(event.target.value)}
                        />
                      </Box>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Grid>
          </Grid>
          <Box sx={{ display: ' flex', justifyContent: 'end', mt: 4 }}>
            <WebButton
              isLoading={isLoader}
              disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
              type='submit'
              variant='contained'
            >
              <span style={{ marginLeft: '4px', fontSize: '14px !important' }}></span>
              {selectedValue?.id ? 'Save' : 'Submit'}
            </WebButton>
            <DeleteDataModel
              showModel={showModel}
              toggle={(show: any) => setShowModel(show)}
              onClick={deleteCategoryApi}
            />
          </Box>
        </form>
      </Box>
    </>
  )
}
export default ShopByCategory

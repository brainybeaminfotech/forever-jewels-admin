import { Icon } from '@iconify/react'
import {
  Autocomplete,
  Box,
  Card,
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
import { title } from 'process'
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
  ADD_PRODUCT_DROPDOWN_LIST_TEMP_4,
  ADD_PRODUCT_DROPDOWN_LIST_TEMP_7,
  PRODUCT_SKU_LIST_TEMP_4,
  TEMPLATE_FOUR_LATEST_COLLECTION_DEL,
  TEMPLATE_FOUR_LATEST_COLLECTION_EDIT,
  TEMPLATE_FOUR_LATEST_COLLECTION_GET,
  TEMPLATE_FOUR_LATEST_COLLECTION_PATCH,
  TEMPLATE_FOUR_LATEST_COLLECTION_POST
} from 'src/services/AdminServices'
import { getWebSetting } from 'src/utils/helper'

const LatestCollection = () => {
  const webSetting = getWebSetting()
  const [selectedValue, setSelectedValue] = useState<any>({
    id: '',
    title: '',
    sub_title: '',
    category_id: '',
    id_products: '',
    button_label: '',
    link: '',
    imageFile: '',
    getImageShow: '',
    removeImage: '0',
    is_active: false,
    button_color: '#000',
    button_text_color: '#000',
    sort_order: '',
    is_button_transparent: '0',
    button_hover_color: '#000',
    button_text_hover_color: '#000',
    background_text_color: '#000',
    title_text_color: '#000'

  })
  const [isLoader, setIsLoader] = useState(false)
  const [isAddOrDeleteMode, setIsAddOrDeleteMode] = useState(false)
  const [skuList, setSkuList] = useState<any[]>([])
  const [bannerSectionValue, setBannerSectionValue] = useState<any[]>([])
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
      product: null // Changed to null to match Autocomplete
    }
  })

  // Fetch SKU list for products
  const dropDownApi = async () => {
    try {
      const data = await PRODUCT_SKU_LIST_TEMP_4()
      if (data.code === 200 || data.code === '200') {
        setSkuList(data.data)
      } else {
        toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  useEffect(() => {
    dropDownApi()
  }, [])

  // Fetch dropdown data for categories and styles
  const dropDownDataApi = async () => {
    try {
      const data = await ADD_PRODUCT_DROPDOWN_LIST_TEMP_4()
      if (data.code === 200 || data.code === '200') {
        setStateValue(prevState => ({
          ...prevState,
          styleData: data.data.setting_type_list,
          categoryData: data.data.categoryList,
          collectionData: data.data.collection
        }))
      } else {
        toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  useEffect(() => {
    dropDownDataApi()
  }, [])

  // Fetch all categories
  const getAllCategories = async (mbPagination: ICommonPagination) => {
    try {
      const data = await TEMPLATE_FOUR_LATEST_COLLECTION_GET()
      if (data.code === 200 || data.code === '200') {
        const finalData: any[] = []
        const result = data?.data?.result || []
        result.forEach((item: any) => {
          const productId = item?.id_products?.[0]?.id
          const selectedProduct = skuList.find(sku => sku.id === productId) || null

          const data = {
            id: item?.id,
            title: item?.button_name,
            sub_title: item?.sub_title,
            link: item?.link,
            sub_heading: item?.link,
            button_label: item?.button_name,
            category_id: item?.id_categories,
            id_products: selectedProduct,
            description: item?.description,
            getImageShow: item?.title_image_path,
            sort_order: item?.sort_order,
            is_active: item?.is_active === '1',
            button_color: item?.button_color || '#000',
            button_text_color: item?.button_text_color || '#000',
            is_button_transparent: item?.is_button_transparent,
            button_hover_color: item?.button_hover_color || '#000',
            button_text_hover_color: item?.button_text_hover_color || '#000',
            background_text_color: item?.bg_color || '#000',
            title_text_color: item?.title_color || '#000'
          }
          finalData.push(data)
        })

        setId(result[0]?.id || '')
        if (isAddOrDeleteMode ) {
          const selectedProduct = skuList.find(sku => sku.id === result[0]?.id_products?.[0]?.id) || null
          setSelectedValue({
            id: result[0]?.id,
            title: result[0]?.button_name,
            sub_title: result[0]?.sub_title,
            link: result[0]?.link,
            button_label: result[0]?.button_name,
            getImageShow: result[0]?.title_image_path,
            is_active: result[0]?.is_active === '1',
            button_color: result[0]?.button_color || '#000',
            button_text_color: result[0]?.button_text_color || '#000',
            sort_order: result[0]?.sort_order,
            is_button_transparent: result[0]?.is_button_transparent,
            button_hover_color: result[0]?.button_hover_color || '#000',
            button_text_hover_color: result[0]?.button_text_hover_color || '#000',
            id_products: selectedProduct,
            background_text_color: result[0]?.bg_color || '#000',
            title_text_color: result[0]?.title_color || '#000',
            category_id: result[0]?.id_categories || ''
          })
          setValue('title', result[0]?.button_name || '')
          setValue('sort_order', result[0]?.sort_order || '')
          setValue('category_id', result[0]?.id_categories || '')
          setValue('product', selectedProduct)
          setValue('link', result[0]?.link || '')
        }
        setBannerSectionValue(finalData)
      } else {
        toast.error(data.message)
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  useEffect(() => {
    if (skuList.length > 0) {
      getAllCategories({ no_pagination: 1 })
    }
  }, [skuList])

  // Add category
  const addCategories = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    formData.append('title_image', selectedValue?.imageFile || '')
    formData.append('button_name', data?.title || '')
    formData.append('sort_order', data?.sort_order || '')
    formData.append('link', data?.link || '')
    formData.append('id_products', data?.product?.id || '')
    formData.append('id_categories', data?.category_id || '')
    formData.append('sub_title', selectedValue?.button_label || '')
    formData.append('button_color', selectedValue?.button_color || '#000')
    formData.append('button_text_color', selectedValue?.button_text_color || '#000')
    formData.append('button_hover_color', selectedValue?.button_hover_color || '#000')
    formData.append('button_text_hover_color', selectedValue?.button_text_hover_color || '#000')
    formData.append('is_button_transparent', selectedValue.is_button_transparent ? '1' : '0')
    formData.append('bg_color', selectedValue?.background_text_color || '#000')
    formData.append('title_color', selectedValue?.title_text_color || '#000')
    try {
      const response = await TEMPLATE_FOUR_LATEST_COLLECTION_POST(formData)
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

  // Edit category
  const editCategories = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    formData.append('title_image', selectedValue?.imageFile || '')
    formData.append('button_name', data?.title || '')
    formData.append('sort_order', data?.sort_order || '')
    formData.append('link', data?.link || '')
    formData.append('id_categories', data?.category_id || '')
    formData.append('id_products', data?.product?.id || '')
    formData.append('sub_title', selectedValue?.button_label || '')
    formData.append('button_color', selectedValue?.button_color || '#000')
    formData.append('button_text_color', selectedValue?.button_text_color || '#000')
    formData.append('button_hover_color', selectedValue?.button_hover_color || '#000')
    formData.append('button_text_hover_color', selectedValue?.button_text_hover_color || '#000')
    formData.append('is_button_transparent', selectedValue.is_button_transparent || '0')
    formData.append('bg_color', selectedValue?.background_text_color || '#000')
    formData.append('title_color', selectedValue?.title_text_color || '#000')

    try {
      const response = await TEMPLATE_FOUR_LATEST_COLLECTION_EDIT(formData, selectedValue?.id)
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
  }

  // Delete category
  const deleteCategoryApi = async () => {
    try {
      const response = await TEMPLATE_FOUR_LATEST_COLLECTION_DEL(id)
      if (response?.code === 200 || response?.code === '200') {
        toast.success(response?.message)
        setIsAddOrDeleteMode(true)
        setShowModel(false)
        setIsAddOrDeleteMode(true)
        setSelectedValue({})
        getAllCategories({ no_pagination: 1 })
      } else {
        toast.error(response?.error)
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  // Active status toggle
  const activeStatusDataApi = async (checked: boolean) => {
    const payload = {
      is_active: checked ? '1' : '0'
    }
    try {
      const datas = await TEMPLATE_FOUR_LATEST_COLLECTION_PATCH(id)
      if (datas.code === 200 || datas.code === '200') {
        toast.success('Successfully updated')
        getAllCategories({ no_pagination: 1 })
      }
    } catch (error) {
      toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  // Handle form submission
  const onSubmit = (data: any) => {
    if (selectedValue?.id) {
      editCategories(data)
    } else {
      addCategories(data)
    }
  }

  // Color input ref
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

  // Sync selectedValue with bannerSectionValue
  useEffect(() => {
    if (!selectedValue?.id && bannerSectionValue.length > 0) {
      const firstItem = bannerSectionValue[0]
      setValue('title', firstItem?.title || '')
      setValue('sort_order', firstItem?.sort_order || '')
      setValue('link', firstItem?.link || '')
      setValue('category_id', firstItem?.category_id || '')
      setValue('product', firstItem?.id_products || null)
      setSelectedValue({
        id: firstItem?.id || '',
        title: firstItem?.title || '',
        sub_title: firstItem?.sub_title || '',
        button_label: firstItem?.button_label || '',
        category_id: firstItem?.category_id || '',
        id_products: firstItem?.id_products || null,
        link: firstItem?.link || '',
        imageFile: firstItem?.imageFile || '',
        getImageShow: firstItem?.getImageShow || '',
        removeImage: '0',
        is_active: firstItem?.is_active || false,
        button_color: firstItem?.button_color || '#0000',
        button_text_color: firstItem?.button_text_color || '#000',
        sort_order: firstItem?.sort_order || '',
        is_button_transparent: firstItem?.is_button_transparent || '',
        button_hover_color: firstItem?.button_hover_color || '#000',
        button_text_hover_color: firstItem?.button_text_hover_color || '#000',
        background_text_color: firstItem?.background_text_color || '#000',
        title_text_color: firstItem?.title_text_color || '#000'
      })
    }
  }, [bannerSectionValue, setValue])

  return (
    <>
      <Box sx={{ marginTop: '25px' }}>
        <Card sx={{ padding: '25px' }}>
          <Box sx={{ borderRadius: 2, padding: 4, mt: 4 }}>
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
              Latest Collection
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
                <Grid item xs={12} md={6}>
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
                           <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Product Image
                            <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                            ({`${imageMsg}: 555 x 748`})
                            </span>
                                <span style={{ color: 'red' }}> *</span>
                            </Typography>
                        <Controller
                          name='image'
                          control={control}
                          rules={{ required: true }}
                          render={({ field }) => (
                            <SingleImageUpload
                              disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                              onDrop={(file: any) => {
                                setSelectedValue((prev: any) => ({
                                  ...prev,
                                  imageFile: file
                                }))
                              }}
                              removeimage={!selectedValue?.imageFile ? 1 : 0}
                              error={errors.image}
                              required={false}
                            />
                          )}
                        />
                      </FormControl>
                    )}
                  </Box>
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
                            setValue('title', findObject?.title || '')
                            setValue('sort_order', findObject?.sort_order || '')
                            setValue('link', findObject?.link || '')
                            setValue('category_id', findObject?.category_id || '')
                            setValue('product', findObject?.id_products || null)
                            setSelectedValue({
                              ...findObject,
                              imageFile: findObject?.imageFile,
                              getImageShow: findObject?.getImageShow,
                              removeImage: '0',
                              is_active: findObject?.is_active || false,
                              button_color: findObject?.button_color || '#000',
                              button_text_color: findObject?.button_text_color || '#000',
                              button_hover_color: findObject?.button_hover_color || '#000',
                              button_text_hover_color: findObject?.button_text_hover_color || '#000',
                              background_text_color: findObject?.background_text_color || '#000',
                              title_text_color: findObject?.title_text_color || '#000',
                              is_button_transparent: findObject?.is_button_transparent || ''
                            })
                            setId(t?.id)
                          }}
                        />
                        <IconButton
                          disabled={isDisabledDel}
                          onClick={() => {
                            setId(t?.id)
                            setShowModel(true)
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
                    {bannerSectionValue.length !== 0 && (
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
                            reset({ title: '', sort_order: '', image: '', category_id: '', product: null })
                            setSelectedValue({
                              button_color: '#000',
                              button_text_color: '#000',
                              button_hover_color: '#000',
                              button_text_hover_color: '#000',
                              title_text_color: '#000',
                              background_text_color: '#000',
                            })
                          }}
                        >
                          <Icon icon='tabler:plus' fontSize='1.8rem' color='#BEBEBE' />
                        </Box>
                      </Box>
                    )}
                  </Box>
                </Grid>
                <Grid item xs={12} md={6}>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={3} mb={2}>
                      <Label14Medium sx={{ color: '#161616' }}>
                        Sort Order<span style={{ color: 'red' }}> *</span>
                      </Label14Medium>
                      <FormControl fullWidth>
                        <Controller
                          name='sort_order'
                          control={control}
                          rules={{ required: true }}
                          render={({ field }) => (
                            <TextField
                              type='number'
                              disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                              fullWidth
                              size='small'
                              value={field.value || ''}
                              onChange={event => {
                                const val = event.target.value
                                field.onChange(val)
                                setSelectedValue((prev: any) => ({
                                  ...prev,
                                  sort_order: val
                                }))
                              }}
                              error={Boolean(errors.sort_order)}
                            />
                          )}
                        />

                        {errors.sort_order && (
                          <FormHelperText sx={{ color: 'error.main' }}>Sort order is required</FormHelperText>
                        )}
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={9} mb={2}>
                      <Label14Medium sx={{ color: '#161616' }}>
                        Category<span style={{ color: 'red' }}> *</span>
                      </Label14Medium>
                      <FormControl fullWidth>
                        <Controller
                          name='category_id'
                          control={control}
                          rules={{ required: true }}
                          render={({ field }) => (
                            <TccSelect
                              {...field}
                              error={Boolean(errors.category_id)}
                              disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                              sx={{ mb: 0 }}
                              fullWidth
                              inputLabel='Select Category'
                              value={field.value || ''}
                              id='controlled-select'
                              onChange={(event: any) => {
                                const value = event.target.value
                                field.onChange(value)
                                setSelectedValue((prevState: any) => ({
                                  ...prevState,
                                  category_id: value,
                                  id_products: null // Reset product when category changes
                                }))
                                setValue('product', null) // Reset product in form
                              }}
                              title='category_name'
                              Options={stateValue.categoryData.filter((value: any) => value.parent_id === null)}
                            />
                          )}
                        />
                        {errors.category_id && (
                          <FormHelperText sx={{ color: 'error.main' }}>Category is required</FormHelperText>
                        )}
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} mb={2}>
                      <Label14Medium sx={{ color: '#161616' }}>Select Product <span style={{ color: 'red' }}> *</span></Label14Medium>
                      
                      <Controller
                        name='product'
                        control={control}
                        rules={{ required: 'Product is required' }}
                        render={({ field }) => (
                          <>
                            <Autocomplete
                              multiple={false}
                              sx={{ mb: 0 }}
                              fullWidth
                              options={
                                selectedValue?.category_id
                                  ? skuList.filter(product => product.category?.id === selectedValue?.category_id)
                                  : skuList
                              }
                              value={field.value || null}
                              onChange={(event, newValue) => {
                                field.onChange(newValue)
                                setSelectedValue((prev: any) => ({
                                  ...prev,
                                  id_products: newValue
                                }))
                              }}
                              getOptionLabel={option => option?.sku || ''}
                              size='small'
                              renderInput={params => <TextField {...params} error={Boolean(errors.product)} />}
                              filterSelectedOptions
                              id='autocomplete-single-outlined'
                            />
                            {errors.product && (
                              <FormHelperText sx={{ color: 'error.main' }}>{errors.product.message}</FormHelperText>
                            )}
                          </>
                        )}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} mb={2}>
                      <Label14Medium sx={{ color: '#161616' }}>Button Label</Label14Medium>
                      <FormControl fullWidth>
                        <Controller
                          name='title'
                          control={control}
                          rules={{ required: false }}
                          render={({ field }) => (
                            <TextField
                              disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                              fullWidth
                              size='small'
                              value={field.value || ''}
                              onChange={(event: any) => {
                                const val = event.target.value; 
                                field.onChange(val);
                                setSelectedValue((prev: any) => ({
                                  ...prev,
                                  title: val,
                                }));
                              }}
                              error={Boolean(errors.title)}
                            />
                          )}
                        />
                        {errors.title && (
                          <FormHelperText sx={{ color: 'error.main' }}>
                            {FIELD_REQUIRED}
                          </FormHelperText>
                        )}
                      </FormControl>
                    </Grid>

                    <Grid item xs={12} sm={6} mb={2}>
                      <Label14Medium sx={{ color: '#161616' }}>Link</Label14Medium>
                      <FormControl fullWidth>
                        <Controller
                          name='link'
                          control={control}
                          rules={{ required: false }}
                          render={({ field }) => (
                            <TextField
                              disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                              fullWidth
                              size='small'
                              value={field.value || ''}
                              onChange={event => {
                                const val = event.target.value
                                field.onChange(val)

                                // Sync with selectedValue state
                                setSelectedValue((prev: any) => ({
                                  ...prev,
                                  link: val
                                }))
                              }}
                              error={Boolean(errors.link)}
                            />
                          )}
                        />

                        {errors.link && <FormHelperText sx={{ color: 'error.main' }}>Link is required</FormHelperText>}
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} mb={2}>
                      <FormControlLabel
                        control={
                          <Switch
                            disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                            checked={selectedValue?.is_button_transparent === '1'}
                            onChange={(e, check) => {
                              setSelectedValue((prevState: any) => ({
                                ...prevState,
                                is_button_transparent: check ? '1' : '0'
                              }))
                            }}
                            size='medium'
                            color='primary'
                          />
                        }
                        label='Button Transparent'
                      />
                    </Grid>
                    {colorSettingData?.map((item, idx) => (
                      <Grid item xs={12} sm={6} mb={2} key={item.label}>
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
                              onChange={event => item?.setValue(event.target.value)}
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
              <Box sx={{ display: 'flex', justifyContent: 'end', mt: 4 }}>
                <WebButton
                  isLoading={isLoader}
                  disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                  type='submit'
                  variant='contained'
                >
                  <span style={{ marginLeft: '4px', fontSize: '14px !important' }}>
                    {selectedValue?.id ? 'Save' : 'Submit'}
                  </span>
                </WebButton>
                <DeleteDataModel
                  showModel={showModel}
                  toggle={(show: any) => setShowModel(show)}
                  onClick={deleteCategoryApi}
                />
              </Box>
            </form>
          </Box>
        </Card>
      </Box>
    </>
  )
}

export default LatestCollection

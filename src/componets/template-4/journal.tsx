import {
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
import React, { useEffect, useRef, useState } from 'react'
import { Label20SemiBold } from '../typography'
import { Controller, useForm } from 'react-hook-form'
import SingleImageUpload from 'src/customComponents/Form-Elements/file-upload/single-image-upload'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import WebButton from '../Button'
import Editor from 'src/@core/components/custom-ckeditor'
import DeleteDataModel from 'src/customComponents/delete-model'
import {
  ADD_PRODUCT_DROPDOWN_LIST,
  TEMPLATE_FESTIVE_SALE_GET,
  TEMPLATE_FESTIVE_SALE_POST,
  TEMPLATE_FOUR_JOURNAL_SECTION_DEL,
  TEMPLATE_FOUR_JOURNAL_SECTION_EDIT,
  TEMPLATE_FOUR_JOURNAL_SECTION_GET,
  TEMPLATE_FOUR_JOURNAL_SECTION_PATCH,
  TEMPLATE_FOUR_JOURNAL_SECTION_POST,
  TEMPLATE_SEVEN_SALE_DEL,
  TEMPLATE_SEVEN_SALE_EDIT,
  TEMPLATE_SEVEN_SALE_PATCH,
  TEMPLATE_SIX_SHOP_BY_ADD,
  TEMPLATE_SIX_SHOP_BY_EDIT,
  TEMPLATE_SIX_SHOP_BY_GET_ALL
} from 'src/services/AdminServices'
import { getWebSetting } from 'src/utils/helper'
import { useRouter } from 'next/router'
import { usePermissions } from 'src/customComponents/IsDisabled'
import toast from 'react-hot-toast'
import { appErrors, FIELD_REQUIRED } from 'src/AppConstants'
import { ICommonPagination } from 'src/data/interface'
import AllTypeImageUpload from 'src/customComponents/Form-Elements/file-upload/all-type-image-upload'
import { Icon } from '@iconify/react'
import { imageMsg } from 'src/data/enum'

const JournalSection = () => {
  // ---- Constants ----
  const webSetting = getWebSetting()
  const router = useRouter()
  const [isLoader, setIsLoader] = useState(false)
  const [bannerSectionValue, setBannerSectionValue] = useState([
    {
      id: '',
      title: '',
      description: '',
      button_label: '',
      link: '',
      sub_heading: '',
      product_title: '',
      product_desc: '',
      button_name: '',
      banner_img: '',
      bg_img: '',
      product_img: '',
      product_img_show: '',
      img: '',
      img_show: '',
      button_color: '#000',
      button_text_color: '#000',
      sort_order: '',
      is_button_transparent: '',
      button_hover_color: '#000',
      button_text_hover_color: '#000',
      categoryId: '',
      styleId: '',
      imageFile: '',
      getImageShow: '',
      imageHoverFile: '',
      getImageHoverShow: '',
      removeImage: '1',
      is_active: '0',
      collectionId: ''
    }
  ])

  const defaultValues = {
    title: '',
    sort_order: '',
    image: ''
  }

  const {
    control,
    setValue,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues
  })
  const [showModel, setShowModel] = useState(false)
  const [selectedValue, setSelectedValue] = useState<any>()
  const [isAddOrDeleteMode, setIsAddOrDeleteMode] = useState(false)
  const [newData, setNewData] = useState(false)
  const [ishoverImageDelete, setIsHoverImageDelete] = useState(false)
  const [istitleImageDelete, setIsTittleImageDelete] = useState(false)
  const [stateValue, setStateValue] = useState({
    styleData: [],
    categoryData: [],
    collectionData: []
  })
  const [id, setId] = useState('')

  const currentpath = router.pathname
  const { isDisabledAdd, isDisabledEdit, isDisabledDel } = usePermissions(currentpath)
  useEffect(() => {
    if (selectedValue?.sort_order === '' || selectedValue === undefined) {
      setValue('title', bannerSectionValue[0]?.title)
      setValue('sort_order', bannerSectionValue[0]?.sort_order)
      setSelectedValue({
        id: bannerSectionValue[0]?.id,
        title: bannerSectionValue[0]?.title,
        description: bannerSectionValue[0]?.description,
        sub_heading: bannerSectionValue[0]?.sub_heading,
        button_label: bannerSectionValue[0]?.button_label,
        link: bannerSectionValue[0]?.link,
        button_color: bannerSectionValue[0]?.button_color ?? '#000',
        button_text_color: bannerSectionValue[0]?.button_text_color ?? '#000',
        sort_order: bannerSectionValue[0]?.sort_order,
        is_button_transparent: bannerSectionValue[0]?.is_button_transparent,
        button_hover_color: bannerSectionValue[0]?.button_hover_color ?? '#000',
        button_text_hover_color: bannerSectionValue[0]?.button_text_hover_color ?? '#000',
        imageFile: '',
        getImageShow: bannerSectionValue[0]?.getImageShow,
        imageHoverFile: '',
        getImageHoverShow: bannerSectionValue[0]?.getImageHoverShow,
        removeImage: '0',
        is_active: bannerSectionValue[0]?.is_active
      })
    }
  }, [bannerSectionValue, selectedValue])

  // UseEffect
  // useEffect(() => {
  //     const findObject: any = bannerSectionValue.find((item: any) => item?.id === id)
  //     setValue("title", selectedValue?.title)
  //     setValue("sort_order", selectedValue?.sort_order)
  //     reset()
  //     setSelectedValue(findObject)
  // }, [bannerSectionValue, id])

  // useEffect(() => {
  //     if (selectedValue?.sort_order === '' || selectedValue === undefined) {
  //         setValue("title", bannerSectionValue[0]?.title)
  //         setValue("sort_order", bannerSectionValue[0]?.sort_order)
  //         setSelectedValue({
  //             id: bannerSectionValue[0]?.id,
  //             title: bannerSectionValue[0]?.title,
  //             description: bannerSectionValue[0]?.description,
  //             button_label: bannerSectionValue[0]?.button_label,
  //             link: bannerSectionValue[0]?.link,
  //             button_color: bannerSectionValue[0]?.button_color ?? '#000',
  //             button_text_color: bannerSectionValue[0]?.button_text_color ?? '#000',
  //             sort_order: bannerSectionValue[0]?.sort_order,
  //             is_button_transparent: bannerSectionValue[0]?.is_button_transparent,
  //             button_hover_color: bannerSectionValue[0]?.button_hover_color ?? '#000',
  //             button_text_hover_color: bannerSectionValue[0]?.button_text_hover_color ?? '#000',
  //             imageFile: '',
  //             getImageShow: bannerSectionValue[0]?.getImageShow,
  //             imageHoverFile: '',
  //             getImageHoverShow: bannerSectionValue[0]?.getImageHoverShow,
  //             removeImage: '0',
  //             is_active: bannerSectionValue[0]?.is_active === "1" ? true : false
  //         })
  //     }
  // }, [bannerSectionValue, selectedValue])

  // ** DropDown Api
  const dropDownDataApi = async () => {
    try {
      const data = await ADD_PRODUCT_DROPDOWN_LIST()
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

  // Add Banner Section API
  const addBannerApi = async (data: any) => {
    const formData = new FormData()
    const appendIfExists = (key: string, value: any) => {
      if (value !== undefined && value !== null && value !== '') {
        formData.append(key, value)
      }
    }

    appendIfExists('sort_order', data.sort_order)
    appendIfExists('title', data.title)
    appendIfExists('sub_title', selectedValue?.sub_heading || '')
    appendIfExists('description', selectedValue?.description || '')
    appendIfExists('sub_title_one', selectedValue?.product_title || '')
    appendIfExists('sub_description', selectedValue?.product_desc || '')
    appendIfExists('link', selectedValue?.link || '')
    appendIfExists('button_name', selectedValue?.button_label || '')
    appendIfExists('button_color', selectedValue?.button_color || '#000')
    appendIfExists('button_text_color', selectedValue?.button_text_color || '#000')
    appendIfExists('button_hover_color', selectedValue?.button_hover_color || '#000')
    appendIfExists('button_text_hover_color', selectedValue?.button_text_hover_color || '#000')

    formData.append('is_button_transparent', selectedValue?.is_button_transparent ? '1' : '0')

    appendIfExists('title_image', selectedValue?.imageFile)
    appendIfExists('bg_image', selectedValue?.imageHoverFile)

    setIsLoader(true)
    try {
      const data = await TEMPLATE_FOUR_JOURNAL_SECTION_POST(formData)
      if (data.code === 200 || data.code === '200') {
        setIsAddOrDeleteMode(true)
        getAllSaleSections({ no_pagination: 1 })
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

  // Get Banner section API
  const getAllSaleSections = async (mbPagination: ICommonPagination) => {
    try {
      const data = await TEMPLATE_FOUR_JOURNAL_SECTION_GET()

      if (data.code === 200 || data.code === '200') {
        const finalData: any[] = []
        const result = data?.data?.result || []

        result?.forEach((item: any) => {
          finalData.push({
            id: item?.id,
            title: item?.title,
            sub_title: item?.sub_title,
            link: item?.link,
            sub_heading: item?.sub_title,
            button_label: item?.button_name,
            category_id: item?.id_categories,
            description: item?.description,
            getImageShow: item?.title_image_path,
            getImageHoverShow: item?.bg_image_path,
            sort_order: item?.sort_order,
            is_active: item?.is_active,
            button_color: item?.button_color || '#000000',
            button_text_color: item?.button_text_color || '#000000',
            is_button_transparent: item?.is_button_transparent,
            button_hover_color: item?.button_hover_color || '#000000',
            button_text_hover_color: item?.button_text_hover_color || '#000000'
          })
        })

        setBannerSectionValue(finalData)

        if (result.length > 0) {
          const first = result[0]
          setId(first?.id)

          if (isAddOrDeleteMode) {
            setSelectedValue({
              id: first?.id,
              title: first?.title,
              sub_title: first?.sub_title,
              sub_heading: first?.sub_title,
              link: first?.link,
              button_label: first?.button_name,
              getImageShow: first?.title_image_path,
              getImageHoverShow: first?.bg_image_path,
              is_active: first?.is_active,
              button_color: first?.button_color,
              button_text_color: first?.button_text_color,
              sort_order: first?.sort_order,
              is_button_transparent: first?.is_button_transparent,
              button_hover_color: first?.button_hover_color,
              button_text_hover_color: first?.button_text_hover_color
            })

            setValue('title', first?.title)
            setValue('sort_order', first?.sort_order)
          }
        } else {
          setId('')
          if (isAddOrDeleteMode) {
            setSelectedValue({})
            setValue('title', '')
            setValue('sort_order', '')
          }
        }
      } else {
        toast.error(data.message)
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  useEffect(() => {
    getAllSaleSections({ no_pagination: 1 })
  }, [])

  // Edit Banner section  API
  const editBannerDataApi = async (data: any) => {
    const formData = new FormData()

    const appendIfExists = (key: string, value: any) => {
      if (value !== undefined && value !== null && value !== '') {
        formData.append(key, value)
      }
    }
    formData.append('bg_image_delete', ishoverImageDelete ? '1' : '0')
    formData.append('product_image_delete', istitleImageDelete ? '1' : '0')
    appendIfExists('sort_order', data.sort_order)
    appendIfExists('title', data.title)
    appendIfExists('sub_title', selectedValue?.sub_heading)
    appendIfExists('description', selectedValue?.description)
    appendIfExists('sub_title_one', selectedValue?.product_title)
    appendIfExists('sub_description', selectedValue?.product_desc)
    appendIfExists('link', selectedValue?.link)
    appendIfExists('button_name', selectedValue?.button_label)
    appendIfExists('button_color', selectedValue?.button_color)
    appendIfExists('button_text_color', selectedValue?.button_text_color)
    appendIfExists('button_hover_color', selectedValue?.button_hover_color)
    appendIfExists('button_text_hover_color', selectedValue?.button_text_hover_color)

    // Always append boolean value as string
    formData.append('is_button_transparent', selectedValue?.is_button_transparent)

    appendIfExists('title_image', selectedValue?.imageFile)
    appendIfExists('bg_image', selectedValue?.imageHoverFile)

    setIsLoader(true)
    try {
      const data = await TEMPLATE_FOUR_JOURNAL_SECTION_EDIT(formData, selectedValue?.id)
      if (data.code === 200 || data.code === '200') {
        getAllSaleSections({ no_pagination: 1 })
        setIsHoverImageDelete(false)
        setIsTittleImageDelete(false)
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

  const onSubmit = (data: any) => {
    if (selectedValue?.id) {
      editBannerDataApi(data)
    } else {
      addBannerApi(data)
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
    }
  ]

  const handleEditorChange = (editor: any) => {
    const data = editor
    setSelectedValue((prev: any) => ({
      ...prev,
      description: data
    }))
  }

  const deleteSaleOffer = async () => {
    try {
      const data = await TEMPLATE_FOUR_JOURNAL_SECTION_DEL(selectedValue && selectedValue?.id)
      if (data.code === 200 || data.code === '200') {
        getAllSaleSections({ no_pagination: 1 })
        setIsAddOrDeleteMode(true)
        toast.success(data.message)
        setShowModel(!showModel)
        setSelectedValue({})
        reset()
      } else {
        toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  const activeStatusDataApi = async (checked: boolean) => {
    const payload = {
      is_active: checked ? '1' : '0'
    }
    try {
      const datas = await TEMPLATE_FOUR_JOURNAL_SECTION_PATCH(selectedValue?.id)
      if (datas.code === 200 || datas.code === '200') {
        toast.success('Successfully updated')
        getAllSaleSections({ no_pagination: 1 })

        return true
      } else {
      }
    } catch (error) {
      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  return (
    <>
      <Box sx={{ marginTop: '25px' }}>
        <Card sx={{ padding: '25px' }}>
          <Box>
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
                Journal Section{' '}
              </Typography>
            </Box>
            {selectedValue?.id && (
              <Box sx={{ display: 'flex', justifyContent: 'end', alignItems: 'center' }}>
                <FormControlLabel
                  sx={{ mt: 4 }}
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

            <form onSubmit={handleSubmit(onSubmit)}>
              <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }} justifyContent='center'>
                <Grid item xs={6}>
                  <Grid
                    container
                    rowSpacing={1}
                    columnSpacing={{ xs: 1, sm: 2, md: 3 }}
                    justifyContent='center'
                    alignItems='center'
                  >
                    {selectedValue?.imageFile || selectedValue?.getImageShow ? (
                      <Grid item xs={6}>
                        <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616', my: 2 }}>
                          {' '}
                          Image One
                        </Typography>
                        <Box style={{ position: 'relative', width: '100%' }}>
                          <img
                            src={
                              selectedValue?.imageFile
                                ? URL.createObjectURL(selectedValue?.imageFile as any)
                                : `${webSetting?.image_base_url}${selectedValue.getImageShow}`
                            }
                            style={{
                              width: '100%',
                              height: '300px',
                              display: 'block',
                              objectFit: 'cover'
                            }}
                          />
                          <IconButton
                            disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                            onClick={() => {
                              setSelectedValue((prev: any) => ({
                                ...prev,
                                imageFile: '',
                                getImageShow: ''
                              }))
                            }}
                            sx={{
                              position: 'absolute',
                              top: '10px',
                              right: '10px',
                              backgroundColor: '#fff',
                              border: '1px solid #ddd',
                              borderRadius: '50%',
                              width: '40px',
                              height: '40px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                              transition: 'background-color 0.3s, transform 0.3s'
                            }}
                          >
                            <Icon icon='tabler:trash' fontSize='1rem' color='#B00101' />
                          </IconButton>
                        </Box>
                      </Grid>
                    ) : (
                      <Grid item xs={6}>
                        <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616', my: 2 }}>
                          {' '}
                          Image One
                        <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                            ({`${imageMsg}: 400 x 520`})
                        </span>
                          <span style={{ color: 'red' }}> *</span>
                        </Typography>
                        <FormControl fullWidth>
                          <Controller
                            name='image'
                            control={control}
                            rules={{ required: true }}
                            render={({ field }: any) => (
                              <AllTypeImageUpload
                                disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                onDrop={(file: any) => {
                                  setSelectedValue((prev: any) => ({
                                    ...prev,
                                    imageFile: file
                                  }))
                                }}
                                removeimage={!selectedValue?.imageFile ? 1 : 0}
                                error={errors.image && errors.image}
                                required={true}
                              />
                            )}
                          />
                        </FormControl>
                      </Grid>
                    )}

                    {selectedValue?.imageHoverFile || selectedValue?.getImageHoverShow ? (
                      <Grid item xs={6}>
                        <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616', my: 2 }}>
                          Image Two
                 
                        </Typography>
                        <Box style={{ position: 'relative', width: '100%' }}>
                          <img
                            src={
                              selectedValue?.imageHoverFile
                                ? URL.createObjectURL(selectedValue?.imageHoverFile as any)
                                : `${webSetting?.image_base_url}${selectedValue.getImageHoverShow}`
                            }
                            style={{
                              width: '100%',
                              height: '300px',
                              display: 'block',
                              objectFit: 'cover'
                            }}
                          />
                          <IconButton
                            disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                            onClick={() => {
                              setIsHoverImageDelete(true)
                              setSelectedValue((prev: any) => ({
                                ...prev,
                                imageHoverFile: '',
                                getImageHoverShow: ''
                              }))
                            }}
                            sx={{
                              position: 'absolute',
                              top: '10px',
                              right: '10px',
                              backgroundColor: '#fff',
                              border: '1px solid #ddd',
                              borderRadius: '50%',
                              width: '40px',
                              height: '40px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                              transition: 'background-color 0.3s, transform 0.3s'
                            }}
                          >
                            <Icon icon='tabler:trash' fontSize='1rem' color='#B00101' />
                          </IconButton>
                        </Box>
                      </Grid>
                    ) : (
                      <Grid item xs={6}>
                        <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616', my: 2 }}>
                          {' '}
                          Image Two
                        <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                            ({`${imageMsg}: 385 x 485`})
                        </span>
                        </Typography>
                        <SingleImageUpload
                          disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                          onDrop={(file: any) => {
                            setIsHoverImageDelete(false)
                            setSelectedValue((prev: any) => ({
                              ...prev,
                              imageHoverFile: file
                            }))
                          }}
                        />
                      </Grid>
                    )}

                    {/* {selectedValue?.product_img || selectedValue?.product_img_show ?
                                            <Grid item xs={4}>
                                                <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616', my: 2 }}> Product Image</Typography>
                                                <Box style={{ position: 'relative', width: '100%' }}>
                                                    <img
                                                        src={selectedValue?.product_img ? URL.createObjectURL(selectedValue?.product_img as any) : `${webSetting?.image_base_url}${selectedValue.product_img_show}`}
                                                        style={{
                                                            width: '100%',
                                                            height: '300px',
                                                            display: 'block',
                                                            objectFit: 'cover',
                                                        }}
                                                    />
                                                    <IconButton
                                                        disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                        onClick={() => {
                                                            setIsTittleImageDelete(true)
                                                            setSelectedValue((prev: any) => ({
                                                                ...prev,
                                                                product_img: '',
                                                                product_img_show: ''
                                                            }))
                                                        }}
                                                        sx={{
                                                            position: 'absolute',
                                                            top: '10px',
                                                            right: '10px',
                                                            backgroundColor: '#fff',
                                                            border: '1px solid #ddd',
                                                            borderRadius: '50%',
                                                            width: '40px',
                                                            height: '40px',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            cursor: 'pointer',
                                                            boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                                                            transition: 'background-color 0.3s, transform 0.3s',
                                                        }}
                                                    >
                                                        <Icon icon='tabler:trash' fontSize='1rem' color='#B00101' />
                                                    </IconButton>
                                                </Box>
                                            </Grid> :
                                            <Grid item xs={4}>
                                                <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616', my: 2 }}>Product Image</Typography>
                                                <SingleImageUpload
                                                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                    onDrop={(file: any) => {
                                                        setIsTittleImageDelete(false)
                                                        setSelectedValue((prev: any) => ({
                                                            ...prev,
                                                            product_img: file,
                                                        }))
                                                    }}
                                                />
                                            </Grid>
                                        } */}
                    {/* {selectedValue?.img || selectedValue?.img_show ?
                                            <Grid item xs={6}>
                                                <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616', my: 2 }}> Image</Typography>
                                                <Box style={{ position: 'relative', width: '100%' }}>
                                                    <img
                                                        src={selectedValue?.img ? URL.createObjectURL(selectedValue?.img as any) : `${webSetting?.image_base_url}${selectedValue.img_show}`}
                                                        style={{
                                                            width: '100%',
                                                            height: '300px',
                                                            display: 'block',
                                                            objectFit: 'cover',
                                                        }}
                                                    />
                                                    <IconButton
                                                        disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                        onClick={() => {
                                                            setSelectedValue((prev: any) => ({
                                                                ...prev,
                                                                img: '',
                                                                img_show: ''
                                                            }))
                                                        }}
                                                        sx={{
                                                            position: 'absolute',
                                                            top: '10px',
                                                            right: '10px',
                                                            backgroundColor: '#fff',
                                                            border: '1px solid #ddd',
                                                            borderRadius: '50%',
                                                            width: '40px',
                                                            height: '40px',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            cursor: 'pointer',
                                                            boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                                                            transition: 'background-color 0.3s, transform 0.3s',
                                                        }}
                                                    >
                                                        <Icon icon='tabler:trash' fontSize='1rem' color='#B00101' />
                                                    </IconButton>
                                                </Box>
                                            </Grid> :
                                            <Grid item xs={6}>
                                                <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616', my: 2 }}>Image</Typography>
                                                <SingleImageUpload
                                                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                    onDrop={(file: any) => {
                                                        setSelectedValue((prev: any) => ({
                                                            ...prev,
                                                            img: file,
                                                        }))
                                                    }}
                                                />
                                            </Grid>
                                        } */}
                  </Grid>

                  <Box display='flex' flexWrap='wrap' gap={2} mt={10}>
                    {bannerSectionValue.map(item => (
                      // eslint-disable-next-line react/jsx-key
                      <Box display='block'>
                        <Box
                          key={item.id}
                          position='relative'
                          onClick={() => {
                            setId(item?.id)
                            setNewData(false)
                            setIsAddOrDeleteMode(false)
                          }}
                        >
                          <img
                            src={`${webSetting?.image_base_url}${item.getImageShow}`}
                            alt={item.title}
                            style={{
                              width: 200,
                              height: 90,
                              objectFit: 'cover',
                              cursor: 'pointer',
                              border: `${
                                parseInt(item?.id) === parseInt(selectedValue?.id) ? '3px solid rgb(194, 194, 194)' : ''
                              }`
                            }}
                          />
                          <IconButton
                            disabled={isDisabledDel}
                            onClick={() => {
                              setId(item?.id)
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
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                              transition: 'background-color 0.3s, transform 0.3s'
                            }}
                          >
                            <Icon icon='tabler:x' fontSize='2rem' fontWeight='700' color='#B00101' />
                          </IconButton>
                        </Box>
                        <Typography color='black' sx={{ fontWeight: '600', lineHeight: '16px' }} fontSize='14px'>
                          {item.title}
                        </Typography>
                      </Box>
                    ))}
                    {bannerSectionValue.length < 1 ? (
                      <>
                        <IconButton
                          style={{
                            display: 'flex',
                            borderRadius: '0px',
                            justifyContent: 'center',
                            alignItems: 'center',
                            width: '200px',
                            height: '90px',
                            background: '#E8E8E8'
                          }}
                          onClick={() => {
                            reset()
                            setNewData(true)
                            setSelectedValue({})
                            setIsAddOrDeleteMode(false)
                          }}
                        >
                          <Icon
                            fontSize='1.8rem'
                            icon='tabler:plus'
                            color='#BEBEBE'
                            style={{
                              display: 'block',
                              objectFit: 'cover',
                              cursor: 'pointer'
                            }}
                          />
                        </IconButton>
                      </>
                    ) : (
                      <></>
                    )}
                  </Box>
                </Grid>

                <Grid item xs={6}>
                  <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }} alignItems='center'>
                    <Grid item xs={3} lg={3} md={3}>
                      <Box sx={{ mb: 2 }}>
                        <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>
                          Sort Order
                          <span style={{ color: 'red' }}> *</span>
                        </Typography>
                        <FormControl fullWidth>
                          <Controller
                            name='sort_order'
                            control={control}
                            rules={{ required: true }}
                            render={({ field }: any) => (
                              <TextField
                                disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                fullWidth
                                label=''
                                size='small'
                                type='number'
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
                            <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>
                          )}
                        </FormControl>
                      </Box>
                    </Grid>
                    <Grid item xs={9} lg={9} md={9}>
                      <Box sx={{ mb: 2 }}>
                        <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>
                          Title/Heading
                          <span style={{ color: 'red' }}> *</span>
                        </Typography>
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
                                value={selectedValue?.title}
                                label=''
                                onChange={e =>
                                  setSelectedValue((prevState: any) => ({ ...prevState, title: e.target.value }))
                                }
                                error={Boolean(errors.title)}
                                {...field}
                              />
                            )}
                          />
                          {errors.title && (
                            <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>
                          )}
                        </FormControl>
                      </Box>
                    </Grid>
                    <Grid item xs={12} lg={12} md={12}>
                      <Box sx={{ mb: 2 }}>
                        <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>
                          Sub Tittle
                        </Typography>
                        <TextField
                          disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                          fullWidth
                          size='small'
                          value={selectedValue?.sub_heading || ''}
                          onChange={(event: any) =>
                            setSelectedValue((prev: any) => ({
                              ...prev,
                              sub_heading: event.target.value
                            }))
                          }
                        />
                      </Box>
                    </Grid>

                    {/* <Grid item xs={12}>
                                            <Box sx={{ mb: 2 }}>
                                                <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Description
                                                </Typography>
                                                <Editor
                                                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                    onChange={(value: any) => {
                                                        handleEditorChange(value)
                                                    }}
                                                    value={selectedValue?.description || ""}
                                                    label={"Description"}
                                                />
                                            </Box>
                                        </Grid> */}
                    {/* <Grid item xs={12} lg={6} md={6}>
                                            <Box sx={{ mb: 2 }}>
                                                <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Product Title</Typography>

                                                <TextField
                                                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                    fullWidth
                                                    size='small'
                                                    value={selectedValue?.product_title || ""}
                                                    onChange={(event: any) => setSelectedValue((prev: any) => ({
                                                        ...prev,
                                                        product_title: event.target.value,
                                                    }))}
                                                />
                                            </Box>
                                        </Grid> */}
                    {/* <Grid item xs={12} lg={6} md={6}>
                                            <Box sx={{ mb: 2 }}>
                                                <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Product Description</Typography>

                                                <TextField
                                                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                    fullWidth
                                                    size='small'
                                                    value={selectedValue?.product_desc || ""}
                                                    onChange={(event: any) => setSelectedValue((prev: any) => ({
                                                        ...prev,
                                                        product_desc: event.target.value,
                                                    }))}
                                                />
                                            </Box>
                                        </Grid> */}
                    {/* <Grid item xs={6} lg={6} md={6}>
                                            <Box>
                                                <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Button Label
                                                    <TextField
                                                        disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                        sx={{ mb: 2 }}
                                                        fullWidth
                                                        placeholder="Enter Button Name"
                                                        size='small'
                                                        value={selectedValue?.button_label || ""}
                                                        onChange={(event: any) => setSelectedValue((prev: any) => ({
                                                            ...prev,
                                                            button_label: event.target.value,
                                                        }))}
                                                    />
                                                </Typography>

                                            </Box>
                                        </Grid>
                                        <Grid item xs={6} lg={6} md={6}>
                                            <Box>
                                                <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Link</Typography>
                                                <TextField
                                                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                    sx={{ mb: 2 }}
                                                    fullWidth
                                                    size='small'
                                                    value={selectedValue?.link || ""}
                                                    onChange={(event: any) => setSelectedValue((prev: any) => ({
                                                        ...prev,
                                                        link: event.target.value,
                                                    }))}
                                                />
                                            </Box>
                                        </Grid>
                                        <Grid item xs={12} lg={12} md={12}>
                                            <FormControlLabel sx={{ mb: 2 }} control={<Switch
                                                disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                checked={selectedValue?.is_button_transparent === '1' ? true : false} onChange={(e, check) => {
                                                    setSelectedValue((prevState: any) => ({ ...prevState, is_button_transparent: check === true ? '1' : '0' }))
                                                }} size="medium" color='primary' />} label='Button Transparent' />
                                        </Grid> */}
                    {/* {colorSettingData?.map((item: any) => (
                                            // eslint-disable-next-line react/jsx-key
                                            <Grid item xs={6} mb={2}>
                                                <Box>
                                                    <Typography sx={{ fontSize: '14px !important', fontWeight: '400', lineHeight: '15px', color: 'black' }}>
                                                        {item?.label}
                                                    </Typography>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', pt: '5px', gap: 2, mt: 2 }}>
                                                        <Box
                                                            onClick={handleColorCircleClick}
                                                            style={{
                                                                width: "40px",
                                                                height: "40px",
                                                                borderRadius: "50%",
                                                                border: '2px solid #E8E8E8',
                                                                cursor: "pointer",
                                                                backgroundColor: item?.value,
                                                                position: 'relative',
                                                                flexShrink: 0

                                                            }}
                                                        >
                                                            <input
                                                                disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                                id="colorInput"
                                                                type="color"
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
                                                        <TccInput type="text" value={item?.value} onChange={(event: any) => item?.setValue(event.target.value)} size='small' />
                                                    </Box>
                                                </Box>
                                            </Grid>
                                        ))} */}
                  </Grid>
                </Grid>
              </Grid>
              <Box sx={{ display: ' flex', justifyContent: 'end', mt: 10 }}>
                <WebButton
                  disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                  isLoading={isLoader}
                  type='submit'
                  variant='contained'
                >
                  <span style={{ marginLeft: '4px', fontSize: '14px !important' }}>
                    {selectedValue?.id ? 'Save' : 'Submit'}
                  </span>
                </WebButton>
              </Box>
              <DeleteDataModel
                showModel={showModel}
                toggle={(show: any) => setShowModel(show)}
                onClick={deleteSaleOffer}
              />
            </form>
          </Box>
        </Card>
      </Box>
    </>
  )
}
export default JournalSection

import React, { useRef } from 'react'
import { useState, ReactNode, MouseEvent, useEffect, useContext } from 'react'
import {
  Box,
  Button,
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
import { Icon } from '@iconify/react'
import toast from 'react-hot-toast'
import { appErrors, FIELD_REQUIRED } from 'src/AppConstants'
import SingleImageUpload from 'src/customComponents/Form-Elements/file-upload/single-image-upload'
import { ICommonPagination } from 'src/data/interface'
import {
  TEMPLATE_EIGHT_DEL,
  TEMPLATE_EIGHT_EDIT,
  TEMPLATE_EIGHT_GET,
  TEMPLATE_EIGHT_PATCH,
  TEMPLATE_EIGHT_POST,
  TEMPLATE_FOUR_ANTIQUE_PRODUCT_DEL,
  TEMPLATE_FOUR_ANTIQUE_PRODUCT_EDIT,
  TEMPLATE_FOUR_ANTIQUE_PRODUCT_GET,
  TEMPLATE_FOUR_ANTIQUE_PRODUCT_PATCH,
  TEMPLATE_FOUR_ANTIQUE_PRODUCT_POST,
  TEMPLATE_SEVEN_BANNER_ADD,
  TEMPLATE_SEVEN_DELETE_OFFER_BOTTOM,
  TEMPLATE_SEVEN_GET_ALL_OFFER,
  TEMPLATE_SEVEN_GET_ALL_SLIDER,
  TEMPLATE_SEVEN_GET_OFFER_BOTTOM,
  TEMPLATE_SEVEN_OFFER_BOTTOM_EDIT,
  TEMPLATE_SEVEN_OFFER_BOTTOM_PATCH,
  TEMPLATE_SEVEN_POST_OFFER_BOTTOM,
  TEMPLATE_SEVEN_SLIDER_EDIT,
  TEMPLATE_TWO_BANNER_ADD,
  TEMPLATE_TWO_BANNER_DELETE,
  TEMPLATE_TWO_BANNER_EDIT,
  TEMPLATE_TWO_BANNER_GET_ALL,
  TEMPLATE_TWO_BANNER_STATUS
} from 'src/services/AdminServices'
import DeleteDataModel from 'src/customComponents/delete-model'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import { Controller, useForm } from 'react-hook-form'
import { getWebSetting } from 'src/utils/helper'
import { useRouter } from 'next/router'
import { usePermissions } from 'src/customComponents/IsDisabled'
import { Label14Medium } from 'src/componets/typography'
import WebButton from 'src/componets/Button'
import Editor from 'src/@core/components/custom-ckeditor'
import { imageMsg } from 'src/data/enum'
const FeaturedProduct = () => {
  const webSetting = getWebSetting()
  const router = useRouter()
  const currentpath = router.pathname
  const { isDisabledAdd, isDisabledEdit, isDisabledDel } = usePermissions(currentpath)
  const [bannerSectionValue, setBannerSectionValue] = useState([
    {
      id: '',
      title: '',
      sub_title: '',
      button_name: '',
      description: '',
      link: '',
      imageFile: '',
      getImageShow: '',
      removeImage: '0',
      is_active: false,
      button_color: '#000',
      button_text_color: '#000',
      sort_order: '',
      is_button_transparent: '',
      button_hover_color: '#000',
      button_text_hover_color: '#000',
      background_text_color: '#000',
      title_text_color: '#000',
      short_title: '',

    }
  ])

  const [id, setId] = useState('')
  const [selectedValue, setSelectedValue] = useState<any>()
  const [showModel, setShowModel] = useState(false)
  const [isLoader, setIsLoader] = useState(false)
  const [isAddOrDeleteMode, setIsAddOrDeleteMode] = useState(false)

  const defaultValues = {
    image: '',
    title: '',
    sort_order: '',
    sub_title: '',
    link: '',
    description: ''
  }

  const {
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues
  })
  
  // Add Banner Section API
  const addBannerApi = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    const appendIfExists = (key: string, value: any) => {
      if (value !== undefined && value !== null && value !== '') {
        formData.append(key, value)
      }
    }
    appendIfExists('title_image', selectedValue?.imageFile || '')
    appendIfExists('title', data?.title || '')
    appendIfExists('sub_title', data?.sub_title || '')
    appendIfExists('link', selectedValue?.link || '')
    appendIfExists('button_name', selectedValue?.button_label || '')
    appendIfExists('sort_order', data?.sort_order || '')
    appendIfExists('button_color', selectedValue?.button_color || '#000')
    appendIfExists('button_text_color', selectedValue?.button_text_color || '#000')
    appendIfExists('button_hover_color', selectedValue?.button_hover_color || '#000')
    appendIfExists('button_text_hover_color', selectedValue?.button_text_hover_color || '#000')
    appendIfExists('title_color',selectedValue?.background_text_color || '#000')
    appendIfExists('sub_title_color', selectedValue?.title_text_color || '#000')
    appendIfExists('is_button_transparent', selectedValue?.is_button_transparent)
    appendIfExists('description', data?.description || '')
    appendIfExists('sub_description', selectedValue?.short_title || '')
    formData.append('product_ids', JSON.stringify({}))
    formData.append('section_type', 'new_arrival')


    try {
      const data = await TEMPLATE_EIGHT_POST(formData)
      if (data.code === 200 || data.code === '200') {
        getAllBannerDataApi({ no_pagination: 1 })
        setIsAddOrDeleteMode(true)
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
const getAllBannerDataApi = async (bPagination: ICommonPagination) => {
  try {
    const response = await TEMPLATE_EIGHT_GET();

    if (response.code === 200 || response.code === '200') {
      const data = response.data || [];
      const bannerData = data.filter((item: any) => item?.section_type === 'new_arrival');

      if (bannerData.length > 0) {
        const finalData = bannerData.map((item: any) => ({
          id: item?.id,
          title: item?.title,
          link: item?.link,
          button_name: item?.button_name,
          button_color: item?.button_color,
          button_text_color: item?.button_text_color,
          title_color: item?.title_color,
          description_color: item?.sub_title_color,
          sort_order: item?.sort_order,
          is_button_transparent: item?.is_button_transparent,
          button_hover_color: item?.button_hover_color,
          button_text_hover_color: item?.button_text_hover_color,
          imageFile: '',
          getImageShow: item?.title_image_path,
          removeImage: '0',
          is_active: item?.is_active === '1',
          label: item?.button_name,
          short_title: item?.sub_description || '',
          sub_title: item?.sub_title || '',
          description: item?.description || ''
        }));

        setBannerSectionValue(finalData);

        const first = bannerData[0];
        setValue('sub_title', first.sub_title || '');
        setValue('description', first.description || '');
        setValue('title', first.title || '');
        setValue('sort_order', first.sort_order || '');
        setValue('link', first.link || '');
        setId(first.id || '');
        setSelectedValue({
          id: first.id,
          title: first.title || '',
          description: first.description || '',
          subtitle: first.sub_title || '',
          button_label: first.button_name || '',
          label: first.label || '',
          getImageShow: first.title_image_path || '',
          link: first.link || '',
          is_active: first.is_active === '1',
          button_color: first.button_color || '',
          button_text_color: first.button_text_color || '',
          sort_order: first.sort_order || '',
          is_button_transparent: first.is_button_transparent || false,
          button_hover_color: first.button_hover_color || '',
          button_text_hover_color: first.button_text_hover_color || '',
          title_color: first.title_color || '',
          description_color: first.description_color || '',
          short_title: first.sub_description || '',
          background_text_color: first.title_color || '#000',
          title_text_color: first.sub_title_color || '#000'
        });
      } else {
        // No data case — clear UI values if needed
        setBannerSectionValue([]);
setSelectedValue({
      title: '',
      sub_heading: '',
      button_label: '',
      button_color: '#000',
      button_text_color: '#000',
      is_button_transparent: false,
      button_hover_color: '#000',
      button_text_hover_color: '#000',
      title_text_color: '#000',
      sub_title_text_color: '#000',
      description: '',
    })      }
    } else {
      toast.error(response.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  } catch (e: any) {
    toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
  }
};


  useEffect(() => {
    getAllBannerDataApi({ no_pagination: 1 })
  }, [])

  // useEffect(() => {
  //   if (selectedValue?.sort_order === '' || selectedValue === undefined) {
  //     setValue('title', bannerSectionValue[0]?.title)
  //     setValue('sort_order', bannerSectionValue[0]?.sort_order)
  //     setValue('sub_title', bannerSectionValue[0]?.sub_title)
  //     setSelectedValue({
  //       id: bannerSectionValue[0]?.id,
  //       title: bannerSectionValue[0]?.title,
  //       sub_title: bannerSectionValue[0]?.sub_title,
  //       short_title: bannerSectionValue[0]?.short_title || '',
  //       link: bannerSectionValue[0]?.link,
  //       button_label: bannerSectionValue[0]?.button_name,
  //       description: bannerSectionValue[0]?.description || '',
  //       imageFile: bannerSectionValue[0]?.imageFile,
  //       getImageShow: bannerSectionValue[0]?.getImageShow,
  //       removeImage: '0',
  //       is_active: bannerSectionValue[0]?.is_active,
  //       button_color:
  //         bannerSectionValue[0]?.button_color === 'undefined' ? '#000' : bannerSectionValue[0]?.button_color,
  //       button_text_color:
  //         bannerSectionValue[0]?.button_text_color === 'undefined' ? '#000' : bannerSectionValue[0]?.button_text_color,
  //       sort_order: bannerSectionValue[0]?.sort_order,
  //       is_button_transparent: bannerSectionValue[0]?.is_button_transparent,
  //       button_hover_color:
  //         bannerSectionValue[0]?.button_hover_color === 'undefined'
  //           ? '#000'
  //           : bannerSectionValue[0]?.button_hover_color,
  //       button_text_hover_color:
  //         bannerSectionValue[0]?.button_text_hover_color === 'undefined'
  //           ? '#000'
  //           : bannerSectionValue[0]?.button_text_hover_color,
  //       title_text_color: bannerSectionValue[0]?.title_text_color || '#000',
  //       background_text_color:
  //         bannerSectionValue[0]?.background_text_color||'#000'
  //     })
  //   }
  // }, [bannerSectionValue, selectedValue])

  // Edit Banner section  API
  const editBannerDataApi = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    const id = selectedValue?.id
    const appendIfExists = (key: string, value: any) => {
      if (value !== undefined && value !== null) {
        formData.append(key, value)
      }
    }
    appendIfExists('id', selectedValue?.id)
    appendIfExists('title_image', selectedValue?.imageFile || '')
    appendIfExists('sub_title', data?.sub_title)
    appendIfExists('link', selectedValue?.link)
    appendIfExists('button_name', selectedValue?.button_label)
    appendIfExists('title', data?.title)
    appendIfExists('sort_order', data?.sort_order)
    appendIfExists('button_color', selectedValue?.button_color)
    appendIfExists('button_text_color', selectedValue?.button_text_color)
    appendIfExists('button_hover_color', selectedValue?.button_hover_color)
    appendIfExists('button_text_hover_color', selectedValue?.button_text_hover_color)
    appendIfExists('title_color', selectedValue?.background_text_color || '#000')
    appendIfExists('sub_title_color', selectedValue?.title_text_color || '#000')
    appendIfExists('is_button_transparent', selectedValue?.is_button_transparent)
    appendIfExists('description',  data?.description || '')
    appendIfExists('sub_description',  selectedValue?.short_title || '')
    formData.append('product_ids', JSON.stringify({}))      
    formData.append('section_type', 'new_arrival')
    try {
      const data = await TEMPLATE_EIGHT_EDIT( id, formData)
      if (data.code === 200 || data.code === '200') {
        getAllBannerDataApi({ no_pagination: 1 })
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

  // Banner section status API
  const activeStatusDataApi = async (checked: boolean) => {
    const payload = {
      is_active: checked ? '1' : '0'
    }
    try {
      const datas = await TEMPLATE_EIGHT_PATCH(id)
      if (datas.code === 200 || datas.code === '200') {
        toast.success('Successfully updated')
        getAllBannerDataApi({ no_pagination: 1 })

        return true
      } else {
      }
    } catch (error) {
      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  // Banner section Delete API
  const deleteBannerDataApi = async () => {
    const payload = {
      id: id
    }
    try {
      const data = await TEMPLATE_EIGHT_DEL(id)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        setShowModel(!showModel)
        setSelectedValue({})
        reset({
          title: '',
          sort_order: '',
          sub_title: ''
        })
        setIsAddOrDeleteMode(true)
        getAllBannerDataApi({ no_pagination: 1 })
      } else {
        toast.error(data.message)
      }
    } catch (error) {}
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
          label: 'Title Text Color',
          value: selectedValue?.background_text_color ||'#000',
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

  const handleEditorChange = (editor: any) => {
    const data = editor
    setSelectedValue((prev: any) => ({
      ...prev,
      description: data
    }))
  }

  const onSubmit = (data: any) => {
    if (selectedValue?.id) {
      editBannerDataApi(data)
    } else {
      addBannerApi(data)
    }
  }

  return (
    <>
      {' '}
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
                Featured Product
              </Typography>
            </Box>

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
              <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }} justifyContent='center'>
                <Grid item xs={12} sm={12} md={12} xl={4}>
                  <Box>
                    {selectedValue?.imageFile || selectedValue?.getImageShow ? (
                      <Box style={{ position: 'relative' }}>
                        <img
                          src={
                            selectedValue?.imageFile
                              ? URL.createObjectURL(selectedValue?.imageFile as any)
                              : `${webSetting?.image_base_url}${selectedValue?.getImageShow}`
                          }
                          style={{
                            width: '100%',
                            height: '400px',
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
                    ) : (
                      <FormControl fullWidth sx={{ mb: 4 }}>
                           <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Upload Image
                            <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                              {`${imageMsg}: 450 x 600`}

                            </span>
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
                              required={true}
                            />
                          )}
                        />
                      </FormControl>
                    )}
                  </Box>
                  <Box display='flex' gap={2} flexWrap='wrap' mt={10} ml={3} mr={3}>
                    {bannerSectionValue?.map((t: any, index: any) => (
                      // eslint-disable-next-line react/jsx-key
                      <Box
                        sx={{
                          border: t?.id === selectedValue?.id ? '3px solid rgb(194, 194, 194)' : '',
                          position: 'relative'
                        }}
                      >
                        <img
                          src={
                            t?.imageFile
                              ? URL.createObjectURL(t?.imageFile as any)
                              : `${webSetting?.image_base_url}${t.getImageShow}`
                          }
                          alt='template'
                          style={{
                            width: '200px',
                            height: '90px',
                            display: 'block',
                            objectFit: 'cover',
                            cursor: 'pointer'

                            // borderRadius: "1px",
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
                    ))}
                    {bannerSectionValue.length < 1 && (
                      <Box sx={{ background: '#E8E8E8' }}>
                        <Box
                          style={{
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                            width: '200px',
                            height: '90px'
                          }}
                          onClick={() => {
                            reset({
                              title: '',
                              sort_order: '',
                              sub_title: ''
                            })

                            setSelectedValue({})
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
                        </Box>
                      </Box>
                    )}
                  </Box>
                </Grid>
                <Grid item xs={12} sm={12} md={12} xl={8} mt={4}>
                  <Grid container spacing={2}>
                    <Grid item xs={3} mb={2}>
                      <Label14Medium sx={{ color: '#161616' }}>
                        Sort Order
                        <span style={{ color: 'red' }}> *</span>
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
                              error={Boolean(errors.sort_order && errors.sort_order)}
                              {...field}
                            />
                          )}
                        />
                        {errors.sort_order && errors.sort_order && (
                          <FormHelperText sx={{ color: 'error.main' }}>Sort order is required</FormHelperText>
                        )}
                      </FormControl>
                    </Grid>
                    <Grid item xs={9} mb={2}>
                      <Label14Medium sx={{ color: '#161616' }}>
                        Title
                        <span style={{ color: 'red' }}> *</span>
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
                              onChange={(event: any) =>
                                setSelectedValue((prev: any) => ({
                                  ...prev,
                                  title: event.target.value
                                }))
                              }
                              error={Boolean(errors.title)}
                              {...field}
                            />
                          )}
                        />
                        {errors.title && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6} mb={2}>
                      <Label14Medium sx={{ color: '#161616' }}>
                        Sub Title
                        <span style={{ color: 'red' }}> *</span>
                      </Label14Medium>
                      <FormControl fullWidth>
                        <Controller
                          name='sub_title'
                          control={control}
                          rules={{ required: true }}
                          render={({ field }: any) => (
                            <TextField
                              disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                              fullWidth
                              size='small'
                              value={selectedValue?.sub_title || ''}
                              onChange={(event: any) =>
                                setSelectedValue((prev: any) => ({
                                  ...prev,
                                  sub_title: event.target.value
                                }))
                              }
                              error={Boolean(errors.sub_title)}
                              {...field}
                            />
                          )}
                        />
                        {errors.sub_title && (
                          <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>
                        )}
                      </FormControl>
                    </Grid>
<Grid item xs={12} sm={6} mb={2}>
                      <Label14Medium sx={{ color: '#161616' }}>Short Title</Label14Medium>
                      <TextField
                        disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                        fullWidth
                        size='small'
                        value={selectedValue?.short_title || ''}
                        onChange={(event: any) =>
                          setSelectedValue((prev: any) => ({
                            ...prev,
                            short_title: event.target.value
                          }))
                        }
                      />
                    </Grid>
                    <Grid item xs={6} mb={2}>
                      <Label14Medium sx={{ color: '#161616' }}>Button Label</Label14Medium>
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
                      />
                    </Grid>
                    <Grid item xs={6} mb={2}>
                      <Label14Medium sx={{ color: '#161616' }}>Link</Label14Medium>
                      <TextField
                        disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                        fullWidth
                        size='small'
                        value={selectedValue?.link || ''}
                        onChange={(event: any) =>
                          setSelectedValue((prev: any) => ({
                            ...prev,
                            link: event.target.value
                          }))
                        }
                      />
                    </Grid>
                    <Grid item xs={12} mb={2}>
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
                    <Grid item xs={12} lg={12} md={12} sx={{ mb: 2 }}>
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

                    {colorSettingData?.map((item: any) => (
                      // eslint-disable-next-line react/jsx-key
                      <Grid item xs={6} mb={2}>
                        <Box>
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
                        </Box>
                      </Grid>
                    ))}
                    {/* <Grid item xs={12} lg={6} md={6}>
                        <Box sx={{ mt: 2 }}>
                        <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Description</Typography>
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
              </Box>
              <DeleteDataModel
                showModel={showModel}
                toggle={(show: any) => setShowModel(show)}
                onClick={deleteBannerDataApi}
              />
            </form>
            <Card />
          </Box>
        </Card>
      </Box>
    </>
  )
}
export default FeaturedProduct

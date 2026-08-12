import { Icon } from '@iconify/react'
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
import AllTypeImageUpload from 'src/customComponents/Form-Elements/file-upload/all-type-image-upload'

import {
  ADD_PRODUCT_DROPDOWN_LIST_TEMP_8,
  TEMPLATE_EIGHT_DEL,
  TEMPLATE_EIGHT_EDIT,
  TEMPLATE_EIGHT_GET,
  TEMPLATE_EIGHT_PATCH,
  TEMPLATE_EIGHT_POST,
} from 'src/services/AdminServices'
import { getWebSetting } from 'src/utils/helper'
const Companies = () => {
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
          label:'',
          short_title:'',
          sub_title:'',
          button_label:''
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
      sub_title:'',
      button_label:''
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
    formData.append('section_type', 'company_image')
    formData.append('title',data?.title)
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
    const response = await TEMPLATE_EIGHT_GET();
    if (response.code === 200 || response.code === '200') {
      const data = response.data;
      const bannerData = data?.filter((item: any) => item?.section_type === 'company_image');
      const finalData: any[] = bannerData?.map((item: any) => ({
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
        sub_title: item?.sub_title,
      })) || [];
      
      setBannerSectionValue(finalData);
      
      if (isAddOrDeleteMode) {
        if (finalData.length > 0) {
          // Set to first object if data exists
          const first = finalData[0];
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
          });
          setValue('title', first.title);
          setValue('sub_title', first.sub_title);
          setValue('button_label', first.button_name);
          setValue('sort_order', first.sort_order);
          setValue('link', first.link);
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
          });
          setValue('title', '');
          setValue('sort_order', '');
        }
      }
    } else {
      toast.error(response.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  } catch (e: any) {
    toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
  }
  }
  useEffect(() => {
    getAllCategories({ no_pagination: 1 })
  }, [])
  
  useEffect(() => {
    if (selectedValue?.sort_order === '' || selectedValue === undefined) {
      setValue('title', bannerSectionValue[0]?.title)
      setId(bannerSectionValue[0]?.id)
      setValue('sort_order', bannerSectionValue[0]?.sort_order)
      setValue('link', bannerSectionValue[0]?.link)
      setValue('sub_title', bannerSectionValue[0]?.sub_title || '')
      setValue('button_label', bannerSectionValue[0]?.button_name || '')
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
          bannerSectionValue[0]?.button_text_color === 'undefined'
            ? '#000'
            : bannerSectionValue[0]?.button_text_color,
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
        title_color:
          bannerSectionValue[0]?.title_color === 'undefined' ? '#000' : bannerSectionValue[0]?.title_color,
        description_color:
          bannerSectionValue[0]?.description_color === 'undefined' ? '#000' : bannerSectionValue[0]?.description_color,
      
      })
    }
  }, [bannerSectionValue, selectedValue])
  const editCategories = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    formData.append('title_image', selectedValue?.imageFile || '')
    formData.append('title',data?.title)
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
    formData.append('section_type', 'company_image')
 formData.append('title_color', selectedValue?.title_color || '#000')
    formData.append('description_color', selectedValue?.description_color || '#000')
      formData.append('product_ids', JSON.stringify({}))   
    try {
      const response = await TEMPLATE_EIGHT_EDIT(selectedValue?.id,formData,)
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
   const deleteBannerDataApi = async (): Promise<void> => {
        try {
          const data = await TEMPLATE_EIGHT_DEL(id)
          if (data.code === 200 || data.code === '200') {
            toast.success(data.message)
            setShowModel(!showModel)
            setIsAddOrDeleteMode(true)
            reset()
            setSelectedValue({})
            getAllCategories({ no_pagination: 1 })
          } else {
            toast.error(data.message)
          }
        } catch (error) {
          toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }
      }
  const activeStatusDataApi = async (checked: boolean) => {
 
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
  

  return (
    <>
      {/*  category section */}
       <div>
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
              Companies Section{' '}
            </Typography>
          </Box>

          {selectedValue?.id && (
            <Box sx={{ display: 'flex', justifyContent: 'end', alignItems: 'center' }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={selectedValue?.is_active}
                    disabled={isDisabledEdit}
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
            <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }} alignItems='flex-start'>
              <Grid item xs={12} sm={12} md={12} lg={6} sx={{ height: '100%' }}>
                <Box sx={{ height: '100%' }}>
                  {selectedValue?.imageFile || selectedValue?.getImageShow ? (
                    <Box style={{ position: 'relative' }}>
                      {selectedValue?.imageFile?.type === 'video/mp4' ||
                      selectedValue?.getImageShow?.endsWith('.mp4') ? (
                        <video
                          src={
                            selectedValue?.imageFile
                              ? URL.createObjectURL(selectedValue?.imageFile as any)
                              : `${webSetting?.image_base_url}${selectedValue?.getImageShow}`
                          }
                          style={{
                            width: '100%',
                            height: '500px',
                            display: 'block',
                            objectFit: 'cover'
                          }}
                          controls={true}
                          autoPlay={true}
                          muted={true}
                          loop={true}
                        />
                      ) : (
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
                      )}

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
                            ({`${imageMsg}: 1920 x 1080`})
                        </span>
                          <span style={{ color: 'red' }}> *</span>
                      </Typography>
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
                  )}
                </Box>
                <Box display='flex' gap={2} flexWrap='wrap' mt={10} ml={3} mr={3}>
                  {bannerSectionValue?.map((t: any, index: any) => (
                    <Box
                      key={index}
                      sx={{
                        border: t?.id === selectedValue?.id ? '3px solid rgb(194, 194, 194)' : '',
                        position: 'relative'
                      }}
                    >
                      <div
                        onClick={() => {
                          reset()
                          setIsAddOrDeleteMode(false)
                          const findObject: any = bannerSectionValue.find((item: any) => item?.id === t?.id)
                          setValue('title', findObject?.title)
                          setValue('sort_order', findObject?.sort_order)
                          setSelectedValue({
                            short_title: findObject?.short_title,
                            id: findObject?.id,
                            title: findObject?.title,
                            button_label: findObject?.button_name === 'null' ? '' : findObject?.button_name,
                            link: findObject?.link === 'null' ? '' : findObject?.link,
                            imageFile: findObject?.imageFile,
                            getImageShow: findObject?.getImageShow,
                            removeImage: '0',
                            is_active: findObject?.is_active === 'undefined' ? '' : findObject?.is_active,
                            button_color: findObject?.button_color === 'null' ? '#000' : findObject?.button_color,
                            title_color: findObject?.title_color === 'null' ? '#000' : findObject?.title_color,
                            description_color:
                              findObject?.description_color === 'null' ? '#000' : findObject?.description_color,
                            button_text_color:
                              findObject?.button_text_color === 'null' ? '#000' : findObject?.button_text_color,
                            sort_order: findObject?.sort_order,
                            is_button_transparent: findObject?.is_button_transparent,
                            button_hover_color:
                              findObject?.button_hover_color === 'null' ? '#000' : findObject?.button_hover_color,
                            button_text_hover_color:
                              findObject?.button_text_hover_color === 'null'
                                ? '#000'
                                : findObject?.button_text_hover_color,
                            label: findObject?.label
                          })
                          setId(t?.id)
                        }}
                      >
                        {t?.imageFile?.type === 'video/mp4' || t?.getImageShow?.endsWith('.mp4') ? (
                          <video
                            src={
                              t?.imageFile
                                ? URL.createObjectURL(t?.imageFile as any)
                                : `${webSetting?.image_base_url}${t?.getImageShow}`
                            }
                            style={{
                              width: '200px',
                              height: '150px',
                              display: 'block',
                              objectFit: 'cover',
                              cursor: 'pointer'
                            }}
                            autoPlay={true}
                            muted={true}
                            loop={true}
                          />
                        ) : (
                          <img
                            src={
                              t?.imageFile
                                ? URL.createObjectURL(t?.imageFile as any)
                                : `${webSetting?.image_base_url}${t.getImageShow}`
                            }
                            alt='template'
                            style={{
                              width: '200px',
                              height: '150px',
                              display: 'block',
                              objectFit: 'cover',
                              cursor: 'pointer'
                            }}
                          />
                        )}
                      </div>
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
                  {bannerSectionValue.length !== 0 && (
                    <WebButton
                      style={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        width: '200px',
                        height: '150px',
                        background: '#E8E8E8'
                      }}
                      onClick={() => {
                        reset()
                        setSelectedValue({
                          button_color: '#000',
                          button_text_color: '#000',
                          button_hover_color: '#000',
                          button_text_hover_color: '#000',
                          title_color: '#000',
                          description_color: '#000',
                        })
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
                    </WebButton>
                  )}
                </Box>
              </Grid>
              <Grid item xs={12} sm={12} md={12} lg={6} sx={{ height: '100%' }}>
                <Grid container spacing={2}>
                  <Grid item xs={3} lg={3} md={3} mb={2}>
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
                            value={selectedValue?.sort_order}
                            onChange={(e: any) =>
                              setSelectedValue((prevState: any) => ({ ...prevState, sort_order: e.target.value }))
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
                  </Grid>
                  <Grid item xs={9} lg={9} md={9} mb={2}>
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
                            onChange={e =>
                              setSelectedValue((prevState: any) => ({ ...prevState, title: e.target.value }))
                            }
                            error={Boolean(errors.title)}
                            {...field}
                          />
                        )}
                      />
                      {errors.title && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
                    </FormControl>
                  </Grid>
                  
                  
                 
                                    
                  
                 
                </Grid>
             
              </Grid>
            </Grid>
            <Box sx={{ display: ' flex', justifyContent: 'end', mt: 4 }}>
              <WebButton
                disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd || isLoader}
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
              onClick={deleteBannerDataApi}
            />
          </form>
        </Box>
      </Card>
    </Box>
    </div>
    </>
  )
}
export default Companies

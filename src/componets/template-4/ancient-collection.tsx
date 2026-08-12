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
import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon } from '@iconify/react'
import toast from 'react-hot-toast'
import { appErrors, FIELD_REQUIRED } from 'src/AppConstants'
import SingleImageUpload from 'src/customComponents/Form-Elements/file-upload/single-image-upload'
import { ICommonTempThree } from 'src/data/interface'
import {
  ADD_PRODUCT_DROPDOWN_LIST,
  ADD_PRODUCT_DROPDOWN_LIST_TEMP_6,
  TEMPLATE_FOUR_ANCIENT_COLLECTION_DEL,
  TEMPLATE_FOUR_ANCIENT_COLLECTION_EDIT,
  TEMPLATE_FOUR_ANCIENT_COLLECTION_GET,
  TEMPLATE_FOUR_ANCIENT_COLLECTION_PATCH,
  TEMPLATE_FOUR_ANCIENT_COLLECTION_POST,
  TEMPLATE_SIX_SHOP_BY_ADD,
  TEMPLATE_SIX_SHOP_BY_DELETE,
  TEMPLATE_SIX_SHOP_BY_EDIT,
  TEMPLATE_SIX_SHOP_BY_GET_ALL,
  TEMPLATE_SIX_SHOP_BY_STATUS
} from 'src/services/AdminServices'
import DeleteDataModel from 'src/customComponents/delete-model'
import { Controller, useForm } from 'react-hook-form'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import TccSelect from 'src/customComponents/Form-Elements/select'
import { imageMsg, TemplateSixSectionType } from 'src/data/enum'
import Editor from 'src/@core/components/custom-ckeditor'
import AllTypeImageUpload from 'src/customComponents/Form-Elements/file-upload/all-type-image-upload'
import WebButton from '../Button'
import { getWebSetting } from 'src/utils/helper'
import { usePermissions } from 'src/customComponents/IsDisabled'
import { useRouter } from 'next/router'
import { Label14Medium } from '../typography'

const AncientCollection = () => {
  // ---- Constants ----
  const webSetting = getWebSetting()
  const router = useRouter()
  const [bannerSectionValue, setBannerSectionValue] = useState([
    {
      id: '',
      title: '',
      description: '',
      button_label: '',
      sub_heading: '',
      link: '',
      button_name: '',
      button_color: '#000',
      button_text_color: '#000',
      sort_order: '',
      is_button_transparent: '',
      button_hover_color: '#000',
      button_text_hover_color: '#000',
      background_text_color: '#000',
      title_text_color: '#000',
      categoryId: '',
      styleId: '',
      imageFile: '',
      getImageShow: '',
      imageHoverFile: '',
      getImageHoverShow: '',
      removeImage: '1',
      is_active: '0',
      collectionId: false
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
  const [stateValue, setStateValue] = useState({
    styleData: [],
    categoryData: [],
    collectionData: []
  })
  const [id, setId] = useState('')
  const currentpath = router.pathname
  const { isDisabledAdd, isDisabledEdit, isDisabledDel } = usePermissions(currentpath)
  const [isAddOrDeleteMode, setIsAddOrDeleteMode] = useState(false)
  const [ishoverImageDelete, setIsHoverImageDelete] = useState(false)

  const [isLoader, setIsLoader] = useState(false)
  useEffect(() => {
    if (selectedValue?.sort_order === '' || selectedValue === undefined) {
      setValue('title', bannerSectionValue[0]?.title)
      setValue('sort_order', bannerSectionValue[0]?.sort_order)
      setSelectedValue({
        id: bannerSectionValue[0]?.id,
        title: bannerSectionValue[0]?.title,
        description: bannerSectionValue[0]?.description,
        button_label: bannerSectionValue[0]?.button_label,
        sub_heading: bannerSectionValue[0]?.sub_heading,
        link: bannerSectionValue[0]?.link,
        button_color: bannerSectionValue[0]?.button_color ?? '#000',
        button_text_color: bannerSectionValue[0]?.button_text_color ?? '#000',
        sort_order: bannerSectionValue[0]?.sort_order,
        is_button_transparent: bannerSectionValue[0]?.is_button_transparent,
        button_hover_color: bannerSectionValue[0]?.button_hover_color ?? '#000',
        button_text_hover_color: bannerSectionValue[0]?.button_text_hover_color ?? '#000',
        background_text_color: bannerSectionValue[0]?.background_text_color || '#000',
        title_text_color: bannerSectionValue[0]?.title_text_color || '#000',
        imageFile: '',
        getImageShow: bannerSectionValue[0]?.getImageShow,
        imageHoverFile: '',
        getImageHoverShow: bannerSectionValue[0]?.getImageHoverShow,
        removeImage: '0',
        is_active: bannerSectionValue[0]?.is_active
      })
    }
  }, [bannerSectionValue, selectedValue])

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
    appendIfExists('title_color', selectedValue?.background_text_color || '#000')
    appendIfExists('sub_title_color', selectedValue?.title_text_color || '#000')
    formData.append('is_button_transparent', selectedValue?.is_button_transparent ? '1' : '0')

    appendIfExists('title_image', selectedValue?.imageFile)
    appendIfExists('bg_image', selectedValue?.imageHoverFile)

    setIsLoader(true)
    try {
      const data = await TEMPLATE_FOUR_ANCIENT_COLLECTION_POST(formData)
      if (data.code === 200 || data.code === '200') {
        setIsAddOrDeleteMode(true)
        getAllBannerDataApi()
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
  const getAllBannerDataApi = async () => {
    try {
      const data = await TEMPLATE_FOUR_ANCIENT_COLLECTION_GET()
      if (data.code === 200 || data.code === '200') {
        const finalData: any[] = []
        const result = data?.data?.result || []
        result.map((item: any, index: any) => {
          const data = {
            id: item?.id,
            title: item?.title,
            sub_title: item?.sub_title,
            sub_heading: item?.sub_title,
            link: item?.link,
            button_label: item?.button_name,
            category_id: item?.id_categories,
            description: item?.description,
            getImageShow: item?.title_image_path,
            getImageHoverShow: item?.bg_image_path,
            sort_order: item?.sort_order,
            is_active: item?.is_active === '1' ? true : false,
            button_color: item?.button_color ? item?.button_color : '#000',
            button_text_color: item?.button_text_color ? item?.button_text_color : '#000',
            is_button_transparent: item?.is_button_transparent,
            button_hover_color: item?.button_hover_color ? item?.button_hover_color : '#000',
            button_text_hover_color: item?.button_text_hover_color ? item?.button_text_hover_color : '#000',
            background_text_color: item?.title_color ? item?.title_color : '#000',
            title_text_color: item?.sub_title_color ? item?.sub_title_color : '#000'
          }
          finalData.push(data)
        })
        if (isAddOrDeleteMode) {
          setId(result[0]?.id)
          setSelectedValue({
            id: result[0]?.id,
            title: result[0]?.title,
            sub_title: result[0]?.sub_title,
            sub_heading: result[0]?.sub_title || '',
            link: result[0]?.link,
            button_label: result[0]?.button_name,
            getImageShow: result[0]?.title_image_path,
            getImageHoverShow: result[0]?.bg_image_path,
            is_active: result[0]?.is_active === '1' ? true : false,
            button_color: result[0]?.button_color || '#000',
            button_text_color: result[0]?.button_text_color || '#000',
            sort_order: result[0]?.sort_order,
            is_button_transparent: result[0]?.is_button_transparent,
            button_hover_color: result[0]?.button_hover_color || '#000',
            button_text_hover_color: result[0]?.button_text_hover_color || '#000',
            background_text_color: result[0]?.title_color || '#000',
            title_text_color: result[0]?.sub_title_color || '#000'
          })
          setValue('title', result[0]?.title || '')
          setValue('sort_order', result[0]?.sort_order || '')
        }
        setBannerSectionValue(finalData)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  useEffect(() => {
    getAllBannerDataApi()
  }, [])

  // Edit Banner section  API
  const editBannerDataApi = async (data: any) => {
    const formData = new FormData()

    const appendIfExists = (key: string, value: any) => {
      if (value !== undefined && value !== null) {
        formData.append(key, value)
      }
    }
    formData.append('bg_image_delete', ishoverImageDelete ? '1' : '0')

    // formData.append('product_image_delete', istitleImageDelete ? '1' : '0');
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
    appendIfExists('title_color', selectedValue?.background_text_color)
    appendIfExists('sub_title_color', selectedValue?.title_text_color)

    // Always append boolean value as string
    formData.append('is_button_transparent', selectedValue?.is_button_transparent)

    appendIfExists('title_image', selectedValue?.imageFile)
    appendIfExists('bg_image', selectedValue?.imageHoverFile)

    setIsLoader(true)
    try {
      const data = await TEMPLATE_FOUR_ANCIENT_COLLECTION_EDIT(formData, selectedValue?.id)
      if (data.code === 200 || data.code === '200') {
        getAllBannerDataApi()
        setIsHoverImageDelete(false)

        // setIsTittleImageDelete(false)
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
    try {
      const datas = await TEMPLATE_FOUR_ANCIENT_COLLECTION_PATCH(selectedValue?.id)
      if (datas.code === 200 || datas.code === '200') {
        toast.success('Successfully updated')
        getAllBannerDataApi()

        return true
      } else {
      }
    } catch (error) {
      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  // Banner section Delete API
  const deleteBannerDataApi = async () => {
    try {
      const data = await TEMPLATE_FOUR_ANCIENT_COLLECTION_DEL(selectedValue && selectedValue?.id)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        setShowModel(!showModel)
        setSelectedValue({})
        reset()
        setIsAddOrDeleteMode(true)
        getAllBannerDataApi()
      } else {
        toast.error(data.message)
      }
    } catch (error) {}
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
  const handleEditorChange = (editor: any) => {
    const data = editor
    setSelectedValue((prev: any) => ({
      ...prev,
      description: data
    }))
  }

  const videoSrc = useMemo(() => {
    if (selectedValue?.imageHoverFile) {
      return URL.createObjectURL(selectedValue?.imageHoverFile as any)
    } else {
      return `${webSetting?.image_base_url}${selectedValue?.getImageHoverShow}`
    }
  }, [selectedValue?.imageHoverFile, selectedValue?.getImageHoverShow, webSetting?.image_base_url])

  return (
    <Box sx={{ marginTop: '25px' }}>
      <Card sx={{ padding: '25px' }}>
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
            Featured Product{' '}
          </Typography>
        </Box>
        <Box>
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
                        Product Image One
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
                        Product Image One
                        <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                            ({`${imageMsg}: 600 x 350`})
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
                        {' '}
                        Product Image Two
                      </Typography>
                      <Box style={{ position: 'relative', width: '100%' }}>
                        {selectedValue?.imageHoverFile?.type === 'video/mp4' ||
                        selectedValue?.getImageHoverShow?.endsWith('.mp4') ? (
                          <video
                            src={videoSrc}
                            style={{
                              width: '100%',
                              height: '300px',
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
                              selectedValue?.imageHoverFile
                                ? URL.createObjectURL(selectedValue?.imageHoverFile as any)
                                : `${webSetting?.image_base_url}${selectedValue?.getImageHoverShow}`
                            }
                            style={{
                              width: '100%',
                              height: '300px',
                              display: 'block',
                              objectFit: 'cover'
                            }}
                          />
                        )}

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
                        Product Image Two
                          <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                            ({`${imageMsg}: 450 x 600`})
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
                </Grid>
                <Box display='flex' flexWrap='wrap' gap={2} mt={10}>
                  {bannerSectionValue.map(item => (
                    <Box display='block'>
                      <Box
                        key={item.id}
                        position='relative'
                        onClick={() => {
                          reset()
                          setIsHoverImageDelete(false)
                          setIsAddOrDeleteMode(false)
                          const findObject: any = bannerSectionValue.find((item1: any) => item1?.id === item?.id)
                          setValue('title', findObject?.title)
                          setValue('sort_order', findObject?.sort_order)
                          setSelectedValue({
                            id: findObject?.id,
                            title: findObject?.title,
                            description: findObject?.description,
                            button_label: findObject?.button_label,
                            link: findObject?.link,
                            button_color: findObject?.button_color === null ? '#000' : findObject?.button_color,
                            button_text_color:
                              findObject?.button_text_color === null ? '#000' : findObject?.button_text_color,
                            sort_order: findObject?.sort_order,
                            is_button_transparent: findObject?.is_button_transparent,
                            button_hover_color:
                              findObject?.button_hover_color === null ? '#000' : findObject?.button_hover_color,
                            button_text_hover_color:
                              findObject?.button_text_hover_color === null
                                ? '#000'
                                : findObject?.button_text_hover_color,
                            background_text_color: findObject?.background_text_color === null ? '#000' : findObject?.background_text_color,
                            title_text_color: findObject?.title_text_color === null ? '#000' : findObject?.title_text_color,
                            sub_heading: findObject?.sub_heading,
                            imageFile: '',
                            getImageShow: findObject?.getImageShow,
                            imageHoverFile: '',
                            getImageHoverShow: findObject?.getImageHoverShow,
                            removeImage: '0',
                            is_active: findObject?.is_active
                          })
                          setId(item?.id)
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
                      <Typography
                        width='110px'
                        color='black'
                        sx={{
                          fontWeight: '600',
                          lineHeight: '16px',
                          whiteSpace: 'normal',
                          overflowWrap: 'break-word'
                        }}
                        fontSize='14px'
                      >
                        {item.title}
                      </Typography>
                    </Box>
                  ))}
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
                        {errors.title && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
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
                  <Grid item xs={6} lg={6} md={6}>
                    <Box>
                      <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>
                        Button Label
                        <TextField
                          disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                          sx={{ mb: 2 }}
                          fullWidth
                          placeholder='Enter Button Name'
                          size='small'
                          value={selectedValue?.button_label || ''}
                          onChange={(event: any) =>
                            setSelectedValue((prev: any) => ({
                              ...prev,
                              button_label: event.target.value
                            }))
                          }
                        />
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={6} lg={6} md={6} mb={2}>
                    <Box>
                      <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>
                        Link
                      </Typography>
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
                    </Box>
                  </Grid>
                  <Grid item xs={12} lg={12} md={12}>
                    <FormControlLabel
                      sx={{ mb: 2 }}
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
                        <Box sx={{ display: 'flex', alignItems: 'center', pt: '5px', gap: 2 }}>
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
                          <TccInput
                            type='text'
                            value={item?.value}
                            onChange={(event: any) => item?.setValue(event.target.value)}
                            size='small'
                          />
                        </Box>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </Grid>
            </Grid>
            <Box sx={{ display: ' flex', justifyContent: 'end', mt: 10 }}>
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
  )
}
export default AncientCollection

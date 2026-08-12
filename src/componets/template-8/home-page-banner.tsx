import { Icon } from "@iconify/react";
import { Box, Card, FormControl, FormControlLabel, FormHelperText, Grid, IconButton, Switch, TextField, Typography } from "@mui/material";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { appErrors, FIELD_REQUIRED } from "src/AppConstants";
import { usePermissions } from "src/customComponents/IsDisabled";
import { imageMsg } from "src/data/enum";
import { ICommonPagination } from "src/data/interface";
import { TEMPLATE_EIGHT_DEL, TEMPLATE_EIGHT_EDIT, TEMPLATE_EIGHT_GET, TEMPLATE_EIGHT_PATCH, TEMPLATE_EIGHT_POST, TEMPLATE_FOUR_GET_ALL_SLIDER, TEMPLATE_FOUR_POST_SLIDER, TEMPLATE_FOUR_SLIDER_DELETE, TEMPLATE_FOUR_SLIDER_EDIT, TEMPLATE_FOUR_SLIDER_PATCH } from "src/services/AdminServices";
import { getWebSetting } from "src/utils/helper";
import WebButton from "../Button";
import { Label14Medium } from "../typography";
import TccInput from "src/customComponents/Form-Elements/inputField";
import DeleteDataModel from "src/customComponents/delete-model";
import AllTypeImageUpload from 'src/customComponents/Form-Elements/file-upload/all-type-image-upload'

const HomePageBannerSection = () => {
   // ---- Constants ----
    const webSetting = getWebSetting()
    const router = useRouter()
  
    // ** The state variable to store the banner data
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
        short_title:''
      }
    ])
    const defaultValues = {
      image: '',
      title: '',
      sort_order: ''
    }
  
    // ** The react-hook-form controller for the form.
  
    const {
      control,
      setValue,
      handleSubmit,
      reset,
      formState: { errors }
    } = useForm({
      defaultValues
    })
  
    // ** The state variable to store the show model state.
    const [showModel, setShowModel] = useState(false)
    const [selectedValue, setSelectedValue] = useState<any>()
    const [id, setId] = useState('')
    const currentpath = router.pathname
    const { isDisabledAdd, isDisabledEdit, isDisabledDel } = usePermissions(currentpath)
    const [loader, setLoader] = useState(false)
    const [isAddOrDeleteMode, setIsAddOrDeleteMode] = useState(false)
  
    useEffect(() => {
      if (selectedValue?.sort_order === '' || selectedValue === undefined) {
        setValue('title', bannerSectionValue[0]?.title)
        setValue('sort_order', bannerSectionValue[0]?.sort_order)
        setSelectedValue({
          id: bannerSectionValue[0]?.id,
          short_title:bannerSectionValue[0]?.short_title,
          title: bannerSectionValue[0]?.title,
          button_label: bannerSectionValue[0]?.button_name === 'null' ? '' : bannerSectionValue[0]?.button_name,
          description: bannerSectionValue[0]?.description === 'null' ? '' : bannerSectionValue[0]?.description,
          imageFile: bannerSectionValue[0]?.imageFile,
          getImageShow: bannerSectionValue[0]?.getImageShow,
          removeImage: '0',
          link: bannerSectionValue[0]?.link === 'null' ? '' : bannerSectionValue[0]?.link,
          is_active: bannerSectionValue[0]?.is_active,
          button_color: bannerSectionValue[0]?.button_color === 'null' ? '#000' : bannerSectionValue[0]?.button_color,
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
            bannerSectionValue[0]?.title_color === 'undefined'
              ? '#000'
              : bannerSectionValue[0]?.title_color,
            description_color:
            bannerSectionValue[0]?.description_color === 'undefined'
              ? '#000'
              : bannerSectionValue[0]?.description_color,
          label: bannerSectionValue[0]?.label || ''
        })
      }
    }, [bannerSectionValue, selectedValue])

    // ** The function to add a banner.
  
    const addBanner = async (data: any) => {
      const formData = new FormData()
  
      // Helper to append only if value exists
      const appendIfExists = (key: string, value: any) => {
        if (value !== undefined && value !== null && value !== '') {
          formData.append(key, value)
        }
      }
  
      appendIfExists('title', data.title)
      appendIfExists('link', selectedValue?.link)
      appendIfExists('sort_order', data.sort_order)
      appendIfExists('sub_title', selectedValue?.button_label)
      appendIfExists('button_color', selectedValue?.button_color || '#000')
      appendIfExists('description', selectedValue?.short_title || '')
      appendIfExists('title_color', selectedValue?.title_color || '#000')
      appendIfExists('sub_title_color', selectedValue?.description_color || '#000')
      appendIfExists('button_text_color', selectedValue?.button_text_color || '#000')
      appendIfExists('button_hover_color', selectedValue?.button_hover_color || '#000')
      appendIfExists('button_text_hover_color', selectedValue?.button_text_hover_color || '#000')
      formData.append('is_button_transparent', selectedValue.is_button_transparent ? '1' : '0')
      appendIfExists('button_name', selectedValue?.label || '')
      formData.append('section_type', 'banner')
      formData.append('product_ids', JSON.stringify({}))      
      if (selectedValue?.imageFile) {
        formData.append('title_image', selectedValue.imageFile)
      }
  
      setLoader(true)
      try {
        const response = await TEMPLATE_EIGHT_POST(formData)
  
        if (response.code === 200) {
          getAllBannerDataApi({ no_pagination: 1 })
          setIsAddOrDeleteMode(true)
          toast.success(response.message)
        } else {
          toast.error(response.message)
        }
      } catch (error: any) {
        toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      } finally {
        setLoader(false)
      }
    }
  
    // ** The function to get all banner data.

 const getAllBannerDataApi = async (bPagination: ICommonPagination) => {
  try {
    const response = await TEMPLATE_EIGHT_GET();
    if (response.code === 200 || response.code === '200') {
      const data = response.data;
      const bannerData = data?.filter((item: any) => item?.section_type === 'banner');
      const finalData: any[] = bannerData?.map((item: any) => ({
        id: item?.id,
        title: item?.title,
        link: item?.link,
        button_name: item?.sub_title,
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
        short_title: item?.description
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
          setValue('sort_order', first.sort_order);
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
      getAllBannerDataApi({ no_pagination: 1 })
    }, [])
  
    // ** The function to edit a banner.
  
    const editBannerDataApi = async (data: any): Promise<boolean> => {
      const formData = new FormData()
  
      // Helper function to conditionally append
      const appendIfExists = (key: string, value: any) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value)
        }
      }
  
      appendIfExists('title', data.title)
      appendIfExists('link', selectedValue?.link)
      appendIfExists('sort_order', data.sort_order)
      appendIfExists('sub_title', selectedValue?.button_label)
      appendIfExists('button_color', selectedValue?.button_color || '#000')
      appendIfExists('title_color', selectedValue?.title_color || '#000')
      appendIfExists('sub_title_color', selectedValue?.description_color || '#000')
      appendIfExists('button_text_color', selectedValue?.button_text_color || '#000')
      appendIfExists('button_hover_color', selectedValue?.button_hover_color || '#000')
      appendIfExists('button_text_hover_color', selectedValue?.button_text_hover_color || '#000')
      appendIfExists('description', selectedValue?.short_title || '')
      formData.append('is_button_transparent', selectedValue.is_button_transparent)
      appendIfExists('button_name', selectedValue?.label || '')
      formData.append('section_type', 'banner')
      formData.append('product_ids', JSON.stringify({}))      
  
      if (selectedValue?.imageFile) {
        formData.append('title_image', selectedValue.imageFile)
      }
  
      setLoader(true)
      try {
      const response = await TEMPLATE_EIGHT_EDIT(selectedValue?.id, formData)
  
        if (response.code === 200 || response.code === '200') {
          getAllBannerDataApi({ no_pagination: 1 })
          toast.success(response.message)
  
          return true
        } else {
          toast.error(response.message)
        }
      } catch (e: any) {
        toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      } finally {
        setLoader(false)
      }
  
      return false
    }
  
    // ** The function to active/inactive a banner.
  
    const activeStatusDataApi = async (checked: boolean) => {
      try {
        const data = await TEMPLATE_EIGHT_PATCH(selectedValue.id)
        if (data.code === 200 || data.code === '200') {
          toast.success('Successfully updated')
          getAllBannerDataApi({ no_pagination: 1 })
  
          return true
        } else {
          toast.error(data.message)
        }
      } catch (error) {
        return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    }
  
    // ** The function to delete a banner.
    const deleteBannerDataApi = async (): Promise<void> => {
      try {
        const data = await TEMPLATE_EIGHT_DEL(id)
        if (data.code === 200 || data.code === '200') {
          toast.success(data.message)
          setShowModel(!showModel)
          setIsAddOrDeleteMode(true)
          reset()
          setSelectedValue({})
          getAllBannerDataApi({ no_pagination: 1 })
        } else {
          toast.error(data.message)
        }
      } catch (error) {
        toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    }
  
    // ** The function to handle the form submission.
    const onSubmit = (data: any) => {
      if (selectedValue?.id) {
        editBannerDataApi(data)
      } else {
        addBanner(data)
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
        value: selectedValue?.title_color || '#000',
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
              Banner Section{' '}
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
                      <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Upload Image or video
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
                  <Grid item xs={12} lg={3} md={3} mb={2}>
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
                  <Grid item xs={12} lg={4.5} md={4.5} mb={2}>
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
                  <Grid item xs={12} lg={4.5} md={4.5}>
                    <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>
                      Sub Title
                    </Typography>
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
                  
                  <Grid item xs={6} lg={6} md={6}>
                                        <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Link</Typography>
                                        <TextField
                                            disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                            sx={{ mb: 4 }}
                                            fullWidth
                                            size='small'
                                            value={selectedValue?.link || ""}
                                            onChange={(event: any) => setSelectedValue((prev: any) => ({
                                                ...prev,
                                                link: event.target.value,
                                            }))}
                                        />
                                    </Grid>
                                    <Grid item xs={6} lg={6} md={6}>
                                        <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Button Label</Typography>
                                        <TextField
                                            disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                            sx={{ mb: 4 }}
                                            fullWidth
                                            size='small'
                                            value={selectedValue?.label || ""}
                                            onChange={(event: any) => setSelectedValue((prev: any) => ({
                                                ...prev,
                                                label: event.target.value,
                                            }))}
                                        />
                                    </Grid>
                  <Grid item xs={12} lg={12} md={12} sx={{ mb: 4 }}>
                                        <FormControlLabel control={<Switch disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                            checked={selectedValue?.is_button_transparent === '1' ? true : false} onChange={(e, check) => {
                                                setSelectedValue((prevState: any) => ({ ...prevState, is_button_transparent: check === true ? '1' : '0' }))
                                            }} size="medium" color='primary' />} label='Button Transparent' />
                                    </Grid>
                  {colorSettingData?.map((item: any) => (
                                        <Grid item xs={6} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>
                                                {item?.label}
                                            </Label14Medium>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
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
                </Grid>
                {/* <Grid item xs={12} lg={12} md={12}>
                                    <Box sx={{ my: 4 }}>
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
            <Box sx={{ display: ' flex', justifyContent: 'end', mt: 4 }}>
              <WebButton
                disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd || loader}
                isLoading={loader}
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
  );
};

export default HomePageBannerSection;

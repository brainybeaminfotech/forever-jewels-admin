import { Box, Button, Card, FormControl, Grid, IconButton, Stack, Switch, TextField, Typography } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import { Icon } from '@iconify/react'
import toast from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { ICommonPagination, ICommonTempThree } from 'src/data/interface'
import {
  TEMPLATE_SIX_SHAPE_MARQUE_ADD,
  TEMPLATE_SIX_SHAPE_MARQUE_DELETE,
  TEMPLATE_SIX_SHAPE_MARQUE_EDIT,
  TEMPLATE_SIX_SHAPE_MARQUE_GET_ALL,
  TEMPLATE_SIX_SHAPE_MARQUE_STATUS
} from 'src/services/AdminServices'
import DeleteDataModel from 'src/customComponents/delete-model'
import { Controller, useForm } from 'react-hook-form'
import { TemplateThreeSectionType } from 'src/data/enum'
import WebButton from '../Button'
import { getWebSetting } from 'src/utils/helper'
import { usePermissions } from 'src/customComponents/IsDisabled'
import { useRouter } from 'next/router'
import { Label14SemiBold } from '../typography'
import { Check, CloudUpload } from '@mui/icons-material'

const ShapeStripSection = () => {
  // ---- Constants ----
  const webSetting = getWebSetting()
  const router = useRouter()
  const [getAllData, setGetAllData] = useState([
    {
      id: '',
      title: '',
      sort_order: '',
      getOutlineImageShow: '',
      outLineImageFile: '',
      getFillImageShow: '',
      fillImageFile: '',
      is_active: false
    }
  ])

  const [id, setId] = useState('')
  const [showModel, setShowModel] = useState(false)
  const fileInputRef: any = useRef(null)
  const [updatedIndex, setUpdatedIndex] = useState(null)

  const {
    control,
    setValue,
    clearErrors,
    reset,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues: {
      items: [{ sort_order: '', title: '' }]
    }
  })

  const currentpath = router.pathname
  const { isDisabledAdd, isDisabledEdit, isDisabledDel } = usePermissions(currentpath)

  const handleChange = (index: any, field: any, value: any, is_file: any) => {
    if (is_file) {
      const file = value.target.files[0]
      if (file) {
        const previewUrl = URL.createObjectURL(file)
        setGetAllData(prev => {
          const updatedItems = [...prev]
          updatedItems[index] = {
            ...updatedItems[index],
            ...(field === 'fillImageFile'
              ? { fillImageFile: previewUrl, getFillImageShow: '', uploadedFillImageFile: file }
              : {}),
            ...(field === 'outLineImageFile'
              ? { outLineImageFile: previewUrl, getOutlineImageShow: '', uploadedOutlineImageFile: file }
              : {})
          }
          return updatedItems
        })
        setUpdatedIndex(index)
        if (fileInputRef.current) {
          fileInputRef.current.value = ''
        }
      }
    } else {
      setGetAllData(prev => {
        const updatedItems = [...prev]
        updatedItems[index] = {
          ...updatedItems[index],
          [field]: value
        }
        return updatedItems
      })
      setUpdatedIndex(index)
    }
  }

  // Add API
  const addBannerApi = async (rowData: any, index: number) => {
    const item: any = getAllData[index]
    const formData = new FormData()
    formData.append('title', rowData.title)
    formData.append('sort_order', rowData.sort_order)
    formData.append('text_color', '')
    formData.append('outline_image', item.uploadedOutlineImageFile || '')
    formData.append('fill_image', item.uploadedFillImageFile || '')
    try {
      const data = await TEMPLATE_SIX_SHAPE_MARQUE_ADD(formData)
      if (data.code === 200) {
        toast.success(data.message)
        getAllBannerDataApi({ section_type: TemplateThreeSectionType.StyleSection, no_pagination: 1 })
      } else {
        toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  // Edit API
  const editBannerDataApi = async (rowData: any, index: any) => {
    const item: any = getAllData[index]
    const formData = new FormData()
    formData.append('title', rowData.title)
    formData.append('sort_order', rowData.sort_order)
    formData.append('text_color', '')
    formData.append('outline_image', item.uploadedOutlineImageFile || '')
    formData.append('fill_image', item.uploadedFillImageFile || '')
    try {
      const data = await TEMPLATE_SIX_SHAPE_MARQUE_EDIT(item.id, formData)
      if (data.code === 200) {
        getAllBannerDataApi({ section_type: TemplateThreeSectionType.StyleSection, no_pagination: 1 })
        toast.success(data.message)
      } else {
        toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  // Get All API
  const getAllBannerDataApi = async (bPagination: any) => {
    try {
      const data = await TEMPLATE_SIX_SHAPE_MARQUE_GET_ALL(bPagination)
      if (data.code === 200) {
        const finalData = data?.data.map((item: any, index: number) => {
          setValue(`items.${index}.title`, item?.title || '')
          setValue(`items.${index}.sort_order`, item?.sort_order || '')
          return {
            id: item?.id,
            title: item?.title,
            sort_order: item?.sort_order,
            getOutlineImageShow: item?.outline_image_path,
            getFillImageShow: item?.fill_image_path,
            is_active: item?.is_active === '1'
          }
        })
        setGetAllData(finalData)
      } else {
        toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  useEffect(() => {
    getAllBannerDataApi({ section_type: TemplateThreeSectionType.StyleSection, no_pagination: 1 })
  }, [])

  // Status API
  const activeStatusDataApi = async (checked: any, id: any) => {
    try {
      const datas = await TEMPLATE_SIX_SHAPE_MARQUE_STATUS(id)
      if (datas.code === 200) {
        toast.success('Successfully updated')
        getAllBannerDataApi({ section_type: TemplateThreeSectionType.StyleSection, no_pagination: 1 })
        return true
      }
    } catch (error) {
      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  // Delete API
  const deleteBannerDataApi = async () => {
    try {
      const data = await TEMPLATE_SIX_SHAPE_MARQUE_DELETE(id)
      if (data.code === 200) {
        toast.success(data.message)
        setShowModel(!showModel)
        getAllBannerDataApi({ section_type: TemplateThreeSectionType.StyleSection, no_pagination: 1 })
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  const handleAddRow = () => {
    setGetAllData(prev => [
      ...prev,
      {
        id: '',
        title: '',
        sub_heading: '',
        button_label: '',
        link: '',
        description: '',
        sort_order: '',
        getOutlineImageShow: '',
        outLineImageFile: '',
        getFillImageShow: '',
        fillImageFile: '',
        is_active: false
      }
    ])
  }

  const handleDeleteRow = (index: number) => {
    setValue(`items.${index}.title`, '')
    setValue(`items.${index}.sort_order`, '')
    const updated = [...getAllData]
    updated.splice(index, 1)
    setGetAllData(updated)
  }

  const onSubmit = (data: any, index: number) => {
    const rowData = data.items[index]
    if (!getAllData[index].id) {
      addBannerApi(rowData, index)
    } else {
      editBannerDataApi(rowData, index)
    }
  }

  return (
    <Box sx={{ marginTop: '25px' }}>
      <Card sx={{ padding: '25px' }}>
        <Box sx={{ marginBottom: '10px' }}>
          <Typography
            sx={{
              fontSize: '20px !important',
              fontWeight: '600',
              lineHeight: '15px',
              color: 'black',
              mb: '20px',
              mt: '25px'
            }}
          >
            Shapes Strip Section
          </Typography>
        </Box>
        {getAllData.map((item, index) => (
          <form onSubmit={handleSubmit(data => onSubmit(data, index))} key={item.id || `new-${index}`}>
            <Box sx={{ p: 2 }}>
              <Stack direction='row' spacing={8} alignItems='flex-start'>
                <Box>
                  <Label14SemiBold sx={{ color: '#161616', my: 2 }}>Outline Image</Label14SemiBold>
                  <Box
                    width={50}
                    height={50}
                    sx={{
                      borderRadius: '50%',
                      padding: 'auto',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      border: '2px solid #E8E8E8'
                    }}
                  >
                    {item?.outLineImageFile || item?.getOutlineImageShow ? (
                      <IconButton color='primary' component='label' disabled={item.id ? isDisabledEdit : isDisabledAdd}>
                        <img
                          src={
                            item?.outLineImageFile
                              ? item?.outLineImageFile
                              : `${webSetting?.image_base_url}${item?.getOutlineImageShow}`
                          }
                          style={{
                            width: '50px',
                            height: '50px',
                            borderRadius: '50%',
                            border: '2px solid #E8E8E8',
                            cursor: 'pointer'
                          }}
                        />
                        <input
                          hidden
                          type='file'
                          accept='image/*'
                          onChange={e => handleChange(index, 'outLineImageFile', e, true)}
                        />
                      </IconButton>
                    ) : (
                      <IconButton color='primary' component='label' disabled={item.id ? isDisabledEdit : isDisabledAdd}>
                        <CloudUpload />
                        <input
                          hidden
                          type='file'
                          accept='image/*'
                          onChange={e => handleChange(index, 'outLineImageFile', e, true)}
                        />
                      </IconButton>
                    )}
                  </Box>
                </Box>
                <Box>
                  <Label14SemiBold sx={{ color: '#161616', my: 2 }}>Fill Image</Label14SemiBold>
                  <Box
                    width={50}
                    height={50}
                    sx={{
                      borderRadius: '50%',
                      padding: 'auto',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      border: '2px solid #E8E8E8'
                    }}
                  >
                    {item?.fillImageFile || item?.getFillImageShow ? (
                      <IconButton color='primary' component='label' disabled={item.id ? isDisabledEdit : isDisabledAdd}>
                        <img
                          src={
                            item?.fillImageFile
                              ? item?.fillImageFile
                              : `${webSetting?.image_base_url}${item?.getFillImageShow}`
                          }
                          style={{
                            width: '50px',
                            height: '50px',
                            borderRadius: '50%',
                            border: '2px solid #E8E8E8',
                            cursor: 'pointer'
                          }}
                        />
                        <input
                          hidden
                          type='file'
                          accept='image/*'
                          onChange={e => handleChange(index, 'fillImageFile', e, true)}
                        />
                      </IconButton>
                    ) : (
                      <IconButton color='primary' component='label' disabled={item.id ? isDisabledEdit : isDisabledAdd}>
                        <CloudUpload />
                        <input
                          hidden
                          type='file'
                          accept='image/*'
                          onChange={e => handleChange(index, 'fillImageFile', e, true)}
                        />
                      </IconButton>
                    )}
                  </Box>
                </Box>
                <Box>
                  <Label14SemiBold sx={{ color: '#161616', my: 2 }}>Sort Order</Label14SemiBold>
                  <FormControl fullWidth error={!!errors?.items?.[index]?.sort_order}>
                    <Controller
                      control={control}
                      name={`items.${index}.sort_order`}
                      rules={{ required: 'Sort order is required' }}
                      render={({ field }) => (
                        <TextField
                          disabled={item.id ? isDisabledEdit : isDisabledAdd}
                          {...field}
                          sx={{ width: '100px' }}
                          variant='outlined'
                          type='number'
                          size='small'
                          onChange={e => {
                            field.onChange(e.target.value)
                            clearErrors(`items.${index}.sort_order`)
                          }}
                          error={!!errors?.items?.[index]?.sort_order}
                          helperText={errors?.items?.[index]?.sort_order?.message}
                        />
                      )}
                    />
                  </FormControl>
                </Box>
                <Box sx={{ flexGrow: 1 }}>
                  <Label14SemiBold sx={{ color: '#161616', my: 2 }}>Title</Label14SemiBold>
                  <FormControl fullWidth error={!!errors?.items?.[index]?.title}>
                    <Controller
                      control={control}
                      name={`items.${index}.title`}
                      rules={{ required: 'Title is required' }}
                      render={({ field }) => (
                        <TextField
                          disabled={item.id ? isDisabledEdit : isDisabledAdd}
                          size='small'
                          {...field}
                          fullWidth
                          variant='outlined'
                          onChange={e => {
                            field.onChange(e.target.value)
                            clearErrors(`items.${index}.title`)
                          }}
                          error={!!errors?.items?.[index]?.title}
                          helperText={errors?.items?.[index]?.title?.message}
                        />
                      )}
                    />
                  </FormControl>
                </Box>
                <Box>
                  <Label14SemiBold sx={{ color: '#161616', my: 2 }}>Status</Label14SemiBold>
                  <Switch
                    checked={item.is_active}
                    disabled={!item.id || isDisabledEdit}
                    onChange={(e, check) => {
                      handleChange(index, 'is_active', check, false)
                      activeStatusDataApi(check, item.id)
                    }}
                  />
                </Box>
                <Box>
                  <Label14SemiBold sx={{ color: '#161616', my: 2 }}>Action</Label14SemiBold>
                  <Box display={'flex'}>
                    <Box>
                      <IconButton
                        color='error'
                        disabled={item.id ? isDisabledDel : false}
                        onClick={() => {
                          if (item?.id) {
                            setId(item?.id)
                            setShowModel(!showModel)
                          } else {
                            handleDeleteRow(index)
                          }
                        }}
                      >
                        <Icon icon='tabler:trash' fontSize='1.3rem' color='#B00101' />
                      </IconButton>
                    </Box>
                    <WebButton disabled={item.id ? isDisabledEdit : isDisabledAdd} type='submit'>
                      <Check sx={{ color: 'gray' }} />
                    </WebButton>
                  </Box>
                </Box>
              </Stack>
            </Box>
          </form>
        ))}
        <WebButton sx={{ cursor: 'pointer' }} disabled={isDisabledAdd} onClick={handleAddRow}>
          <span style={{ borderBottom: '1px solid black', color: 'black' }} color='black'>
            {' '}
            + Add Another
          </span>
        </WebButton>
        <DeleteDataModel
          showModel={showModel}
          toggle={(show: any) => setShowModel(show)}
          onClick={deleteBannerDataApi}
        />
      </Card>
    </Box>
  )
}

export default ShapeStripSection

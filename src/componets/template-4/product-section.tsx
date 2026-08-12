import React, { useRef } from 'react'
import { useState, ReactNode, MouseEvent, useEffect, useContext } from 'react'
import {
  Autocomplete,
  Avatar,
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
  PRODUCT_SKU_LIST,
  PRODUCT_SKU_LIST_TEMP_4,
  TEMPLATE_FOUR_PRODUCT_SECTION_EDIT,
  TEMPLATE_FOUR_PRODUCT_SECTION_GET,
  TEMPLATE_SEVEN_BANNER_ADD,
  TEMPLATE_SEVEN_GET_ALL_OFFER,
  TEMPLATE_SEVEN_LUMINOUS_DEL,
  TEMPLATE_SEVEN_LUMINOUS_EDIT,
  TEMPLATE_SEVEN_LUMINOUS_GET,
  TEMPLATE_SEVEN_LUMINOUS_POST,
  TEMPLATE_SEVEN_PRODUCT_GET,
  TEMPLATE_SEVEN_PRODUCT_SECTION_DEL,
  TEMPLATE_SEVEN_PRODUCT_SECTION_POST,
  TEMPLATE_SEVEN_STUNNING_DESIGN,
  TEMPLATE_SEVEN_STUNNING_DESIGN_POST,
  TEMPLATE_SEVEN_TOPOFFER_DELETE,
  TEMPLATE_SEVEN_TOPOFFER_EDIT,
  TEMPLATE_SEVEN_TOPOFFER_PATCH,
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
import Router, { useRouter } from 'next/router'
import { usePermissions } from 'src/customComponents/IsDisabled'
import { Label14Medium } from 'src/componets/typography'
import WebButton from 'src/componets/Button'
import { CURRENCY_VALUE } from 'src/AppConfig'
import AllTypeImageUpload from 'src/customComponents/Form-Elements/file-upload/all-type-image-upload'
import { title } from 'process'

const DisplayProductSection = () => {
  const webSetting = getWebSetting()
  const router = useRouter()
  const currentpath = router.pathname
  const { isDisabledAdd, isDisabledEdit } = usePermissions(currentpath)
  const [productId, setProductId] = useState(0)
  const [skuList, setSkuList] = useState<any>([])
  const [keyword, setKeyword] = useState<any>([])
  const [productList, setProductList] = useState<any>([])
  const [bannerSectionValue, setBannerSectionValue] = useState([
    {
      id: '',
      title: '',
      sub_title: '',
      sub_heading: '',
      button_label: '',
      description: '',
      imageFile: '',
      getImageShow: '',
      link:'',
      removeImage: '0',
      is_active: false,
      button_color: '#000',
      button_text_color: '#000',
      sort_order: '',
      is_button_transparent: '',
      button_hover_color: '#000',
      button_text_hover_color: '#000',
      title_text_color: '#000',
      sub_title_text_color: '#000',

    }
  ])

  const [id, setId] = useState('')
  const [selectedValue, setSelectedValue] = useState<any>()
  const [showModel, setShowModel] = useState(false)
  const [isLoader, setIsLoader] = useState(false)
  const section_type = 'new_collection'
  const defaultValues = {
    image: '',
    title: '',
    sort_order: '',
    sub_title: '',
    link: '',
    button_label: ''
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

  const dropDownApi = async () => {
    try {
      const data = await PRODUCT_SKU_LIST_TEMP_4()
      if (data?.code === 200 || data?.code === '200') {
        setSkuList(data?.data)
      } else {
        return toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }

  useEffect(() => {
    dropDownApi()
  }, [])

  // Add Banner Section API
  const addBannerApi = async (data: any) => {
    setIsLoader(true)

    const formData = new FormData()
    formData.append('title', data?.title || '')
    formData.append('sub_title', data?.sub_title || '')
    formData.append('button_name', data?.button_label || '')
    formData.append('link', data?.link || '')
    formData.append('button_color', selectedValue?.button_color || '#000')
    formData.append('button_text_color', selectedValue?.button_text_color || '#000')
    formData.append('button_hover_color', selectedValue?.button_hover_color || '#000')
    formData.append('button_text_hover_color', selectedValue?.button_text_hover_color || '#000')
    formData.append('is_button_transparent', selectedValue?.is_button_transparent)
    formData.append('title_color', selectedValue?.title_text_color || '#000')
    formData.append('sub_title_color', selectedValue?.sub_title_text_color || '#000')
    formData.append('description', selectedValue?.description || '')
    keyword?.forEach((t: any, index: number) => {
      const value = productList?.find((item: any) => item?.product?.sku === t.sku)
      formData.append(`products[${index}][sort_order]`, value?.sort_order || '')
      formData.append(`products[${index}][id]`, t.id)
    })

    try {
      const res = await TEMPLATE_FOUR_PRODUCT_SECTION_EDIT(formData)
      if (res?.code === 200 || res?.code === '200') {
        getAllBannerDataApi({ no_pagination: 1 })
        toast.success(res?.message)
      } else {
        toast.error(res?.message)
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
      const data = await TEMPLATE_FOUR_PRODUCT_SECTION_GET(bPagination, section_type)
      if (data.code === 200 || data.code === '200') {
        const finalData: any[] = []
        const sectionData = data?.data?.section || []
        setProductList(data?.data?.products)
        const products = data?.data?.products.map((product: any) => product?.product)
        setKeyword(products)

        // data?.data?.section?.map((item: any, index: any) => {
        //     const data = {
        //         id: item?.id,
        //         title: item?.title,
        //         sub_title: item?.sub_title,
        //         link: item?.link,
        //         sub_heading: item?.link,
        //         button_label: item?.button_name,
        //         description: item?.description,
        //         getImageShow: item?.title_image_path,
        //         sort_order: item?.sort_order,
        //         is_active: item?.is_active === "1" ? true : false,
        //         button_color: item?.button_color ? item?.button_color : '#000',
        //         button_text_color: item?.button_text_color ? item?.button_text_color : '#000',
        //         is_button_transparent: item?.is_button_transparent === "1" ? true : false,
        //         button_hover_color: item?.button_hover_color ? item?.button_hover_color : '#000',
        //         button_text_hover_color: item?.button_hover_text_color ? item?.button_hover_text_color : '#000',
        //     }
        //     finalData?.push(data)
        // })
        setValue('title', sectionData?.title)
        setValue('sub_title', sectionData?.sub_title)
        setValue('button_label', sectionData?.button_name)
        setValue('link', sectionData?.link)
        setId(data?.data[0]?.id)
        setSelectedValue({
          title: sectionData?.title,
          sub_heading: sectionData?.sub_title,
          button_label: sectionData?.button_name,
          button_color: sectionData?.button_color,
          button_text_color: sectionData?.button_text_color,
          is_button_transparent: sectionData?.is_button_transparent,
          button_hover_color: sectionData?.button_hover_color,
          button_text_hover_color: sectionData?.button_text_hover_color,
          title_text_color: sectionData?.title_color,
          sub_title_text_color: sectionData?.sub_title_color,
        })
        setBannerSectionValue(finalData)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  useEffect(() => {
    getAllBannerDataApi({ no_pagination: 1 })
  }, [])

  // Edit Banner section  API
  // const editBannerDataApi = async (data: any) => {
  //     setIsLoader(true)
  //     const formData = new FormData()
  //     const id = selectedValue?.id
  //     formData.append("id", selectedValue?.id)
  //     formData.append("bg_image", selectedValue?.imageFile || "")
  //     formData.append("title", data?.title)
  //     formData.append("sub_title", data?.sub_title)
  //     formData.append("button_name", selectedValue?.button_label)
  //     formData.append("sort_order", data?.sort_order)
  //     formData.append("button_color", selectedValue?.button_color)
  //     formData.append("button_text_color", selectedValue?.button_text_color)
  //     formData.append("button_hover_color", selectedValue?.button_hover_color)
  //     formData.append("button_hover_text_color", selectedValue?.button_text_hover_color)
  //     formData.append("is_button_transparent", selectedValue?.is_button_transparent === true ? '1' : '0')
  //     try {
  //         const data = await TEMPLATE_SEVEN_LUMINOUS_EDIT(formData, id)
  //         if (data.code === 200 || data.code === "200") {
  //             getAllBannerDataApi({ no_pagination: 1 })
  //             getProductsApi({ no_pagination: 1 })

  //             toast.success(data.message)
  //         } else {
  //             toast.error(data.message)
  //         }
  //     } catch (e: any) {
  //         toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
  //     } finally {
  //         setIsLoader(false)
  //     }

  //     return false
  // }

  // Banner section status API
  const activeStatusDataApi = async (checked: boolean) => {
    const payload = {
      is_active: checked ? '1' : '0'
    }
    try {
      const datas = await TEMPLATE_SEVEN_TOPOFFER_PATCH(id, payload)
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
  const handleDeleteProduct = (productId: string) => {
    if (productId) {
      // Filter out the product from the list
      const filteredProductList = productList.filter((item: any) => item.product.id !== productId)
      setProductList(filteredProductList)

      // Filter out the product from the keyword list
      const filteredKeywordList = filteredProductList.map((item: any) => ({
        id: item.product.id,
        sku: item.product.sku
      }))
      setKeyword(filteredKeywordList)
    }
  }

  // Banner section Delete API
  const deleteBannerDataApi = async () => {
    const payload = {
      id: id
    }

    try {
      const data = await TEMPLATE_SEVEN_PRODUCT_SECTION_DEL(productId)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        setShowModel(!showModel)
        setSelectedValue({})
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
      value: selectedValue?.title_text_color || '#000',
      setValue: (value: any) =>
        setSelectedValue((prev: any) => ({
          ...prev,
          title_text_color: value
        }))
    },
    {
      label: 'Sub Title Text Color',
      value: selectedValue?.sub_title_text_color || '#000',
      setValue: (value: any) =>
        setSelectedValue((prev: any) => ({
          ...prev,
          sub_title_text_color: value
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

  const onSubmit = (data: any) => {
    addBannerApi(data)

    // editBannerDataApi(data)
  }
  const AllProductRow = ({ product, index, status, id, onSortOrderChange, sort_order }: any) => {

    const [localSortOrder, setLocalSortOrder] = useState(sort_order || '')

    useEffect(() => {
      setLocalSortOrder(sort_order || '')
    }, [sort_order])

    const handleSortOrderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setLocalSortOrder(e.target.value)
    }

    const handleBlur = () => {
      onSortOrderChange(index, localSortOrder)
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        (e.target as HTMLInputElement).blur();
      }
    }

    return (
      <Grid
        container
        mt={4}
        rowSpacing={1}
        columnSpacing={{ xs: 1, sm: 2, md: 3 }}
        alignItems='center'
        onMouseDown={e => e.stopPropagation()}
      >
        <Grid item xs={1}>
          <TextField
            disabled={isDisabledAdd}
            type='number'
            value={localSortOrder}
            onChange={handleSortOrderChange}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            variant='outlined'
            size='small'
            sx={{
              width: '100px',
              height: '50px',
              borderRadius: 2,
              backgroundColor: '#fff',
              '& .MuiOutlinedInput-root': {
                height: '100%',
                fontWeight: 'bold'
              }
            }}
          />
        </Grid>
        <Grid item xs={11}>
          <Box
            sx={{
              borderRadius: 4,
              backgroundColor: '#f5f9ff',
              py: 2,
              px: 9,
              mb: 4,
              mx: 5,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <Grid item xs={4}>
              <Box display='flex' alignItems='center' gap={1}>
                <Avatar
                  src={product?.product_images && product?.product_images[0]?.image_path}
                  sx={{ width: 32, height: 32, backgroundColor: '#f5f5f5' }}
                />
                <Label14Medium>{product?.name}</Label14Medium>
              </Box>
            </Grid>
            <Grid item xs={2}>
              <Label14Medium>
                {CURRENCY_VALUE} {product?.pmo && product?.pmo[0]?.Price ? Number(product.pmo[0].Price).toFixed(2) : ''}
              </Label14Medium>{' '}
            </Grid>
            <Grid item xs={3}>
              <Label14Medium
                sx={{ textDecoration: 'underline', cursor: 'pointer' }}
                onClick={() => {
                  if (product.product_type === 1) {
                    Router.push({ pathname: '/product/all-products/add-products/', query: { id: product.id } })
                  } else if (product.product_type === 2) {
                    Router.push({ pathname: '/product/all-products/add-product-variant/', query: { id: product.id } })
                  }
                  else
                  {
                    Router.push({ pathname: '/product/all-products/add-products/', query: { id: product.id } })

                  }
                }}
              >
                Show Details
              </Label14Medium>
            </Grid>
            <Grid item xs={1}>
              <IconButton color='error' onClick={() => handleDeleteProduct(product?.id)}>
                <Icon icon='tabler:trash' fontSize='1.3rem' color='#B00101' />
              </IconButton>
            </Grid>
          </Box>
        </Grid>
      </Grid>
    )
  }

  return (
    <>
      <Box sx={{ marginTop: '25px' }}>
        <Card sx={{ padding: '25px' }}>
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
              Products Section
            </Typography>

            <form onSubmit={handleSubmit(onSubmit)}>
              {selectedValue?.id && (
                <Box sx={{ display: 'flex', justifyContent: 'end', alignItems: 'center' }}>
                  {/* <FormControlLabel sx={{ mt: 4 }} control={<Switch disabled={isDisabledAdd || isDisabledEdit}
                                    checked={selectedValue?.is_active} onChange={(e, check) => {
                                        activeStatusDataApi(check)
                                        setSelectedValue((prev: any) => ({
                                            ...prev,
                                            is_active: check
                                        }))
                                    }} size="medium" color='primary' />} label='Active / Inactive' /> */}
                </Box>
              )}
              <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }} justifyContent='center'>
                <Grid item xs={12} mt={2}>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={3} mb={2}>
                      <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>
                        Title/Heading <span style={{ color: 'red' }}> *</span>
                      </Typography>
                      <FormControl fullWidth>
                        <Controller
                          name='title'
                          control={control}
                          rules={{ required: true }}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                              fullWidth
                              size='small'
                              error={Boolean(errors.title)}
                            />
                          )}
                        />
                        {errors.title && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} mb={2} sm={3}>
                      <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>
                        Sub Title
                      </Typography>
                      <FormControl fullWidth>
                        <Controller
                          name='sub_title'
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                              fullWidth
                              size='small'
                            />
                          )}
                        />
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} mb={2} sm={3}>
                      <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>
                        Button Label
                      </Typography>
                      <FormControl fullWidth>
                        <Controller
                          name='button_label'
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                              fullWidth
                              size='small'
                            />
                          )}
                        />
                      </FormControl>
                    </Grid>
                     <Grid item xs={12} mb={2} sm={3}>
                      <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>
                       Link
                      </Typography>
                      <FormControl fullWidth>
                        <Controller
                          name='link'
                          control={control}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                              fullWidth
                              size='small'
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
                      <Grid item xs={6} mb={2} key={item.label}>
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
                    <Grid item xs={12} mt={2} mb={2}>
                      <Label14Medium sx={{ color: '#161616' }}>Select product</Label14Medium>
                      <Autocomplete
                        multiple
                        fullWidth
                        disabled={isDisabledAdd}
                        options={skuList.filter(
                          (option: any) => !keyword?.some((selected: any) => selected?.id === option?.id)
                        )}
                        value={keyword}
                        onChange={(event: any, newValue: any) => setKeyword(newValue)}
                        getOptionLabel={(option: any) => option?.sku}
                        size='small'
                        renderInput={params => <TextField {...params} label='' />}
                        filterSelectedOptions
                        id='autocomplete-multiple-outlined'
                      />
                    </Grid>
                    {productList.length !== 0 && (
                      <Grid container mt={4} rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }} alignItems='center'>
                        <Grid item xs={1}>
                          <Label14Medium sx={{ color: '#161616' }}>Sort order</Label14Medium>
                        </Grid>
                        <Grid item xs={11}>
                          <Box
                            sx={{
                              px: 9,
                              mx: 5,
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center'
                            }}
                          >
                            <Grid item xs={4}>
                              <Label14Medium sx={{ color: '#161616' }}>Title</Label14Medium>
                            </Grid>
                            <Grid item xs={2}>
                              <Label14Medium sx={{ color: '#161616' }}>Price</Label14Medium>
                            </Grid>
                            <Grid item xs={3}>
                              <Label14Medium sx={{ color: '#161616' }}>Link</Label14Medium>
                            </Grid>
                            <Grid item xs={1}>
                              <Label14Medium sx={{ color: '#161616' }}>Action</Label14Medium>
                            </Grid>
                          </Box>
                        </Grid>
                      </Grid>
                    )}
                    {productList.map((item: any, index: any) => (
                      <AllProductRow
                        key={item.id}
                        {...item}
                        index={index}
                        onSortOrderChange={(index: any, value: any) => {
                          const updated = [...productList]
                          updated[index].sort_order = value
                          setProductList(updated)
                        }}
                      />
                    ))}
                  </Grid>
                </Grid>
              </Grid>
              <Box sx={{ display: ' flex', justifyContent: 'end', mt: 4 }}>
                <WebButton isLoading={isLoader} disabled={isDisabledAdd} type='submit' variant='contained'>
                  <span style={{ marginLeft: '4px', fontSize: '14px !important' }}></span>
                  {productList?.length >= 1 ? 'Save' : 'Submit'}
                </WebButton>
              </Box>
              <DeleteDataModel
                showModel={showModel}
                toggle={(show: any) => setShowModel(show)}
                onClick={handleDeleteProduct}
              />
            </form>
          </Box>
        </Card>
      </Box>
    </>
  )
}
export default DisplayProductSection

import {
  Box,
  Button,
  Card,
  CardHeader,
  Divider,
  Drawer,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Grid,
  Switch,
  TextField,
  Typography
} from '@mui/material'
import React, { FC, useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { appErrors, FIELD_REQUIRED, SEARCH_DELAY_TIME } from 'src/AppConstants'
import TccColorPicker from 'src/customComponents/color-picker'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import DeleteDataModel from 'src/customComponents/delete-model'
import SingleImageUpload from 'src/customComponents/Form-Elements/file-upload/single-image-upload'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import { ABOUT_US_SECTION_TYPE } from 'src/data/enum'
import { ICommonTempThree } from 'src/data/interface'
import {
  ABOUT_US_ADD,
  ABOUT_US_DELETE,
  ABOUT_US_EDIT,
  ABOUT_US_GET_ALL,
  ABOUT_US_STATUS,
  ADD_PRODUCT_DROPDOWN_LIST,
} from 'src/services/AdminServices'
import { createTempThreePagination } from 'src/utils/sharedFunction'
import WebButton from '../Button'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
interface PropType {
  typeKey: any;
  sectionTitle: string,
  drawerTitle: string,
}
const AboutUsManageSection: React.FC<PropType> = (props: any) => {

  const { typeKey, sectionTitle, drawerTitle } = props
  const deafultColor: any = process.env.NEXT_PUBLIC_BLACK_COLOR
  // ** State
  const [stateValue, setStateValue] = useState({
    id: '',
    title: '',
    sub_title: '',
    link: '',
    button_name: '',
    button_color: '',
    button_text_color: '',
    sort_order: '',
    is_button_transparent: false,
    button_hover_color: '',
    button_text_hover_color: '',
    getData: [],
    styleId: '',
    categoryId: '',
    collectionId: '',
    description: '',
  })
  const [searchFilter, setSearchFilter] = useState('')
  const [drawerAction, setDrawerAction] = useState(false)
  const [showModel, setShowModel] = useState(false)
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [pagination, setPagination] = useState({ ...createTempThreePagination(), search_text: '' })
  const [imageShow, setImageShow] = useState(null)
  const [removeimage, setRemoveImage] = useState('0')
  const [imageFile, setImageFile] = useState<string>()
  const [hoverimageShow, setHoverImageShow] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isLoader, setIsLoader] = useState(false)

  // ** Const
  let timer: any


  const toggleAddDrawer = () => {
    if (drawerAction == false) {
      setRemoveImage('1')
    } else {
      clearFormData()
      setRemoveImage('0')
    }
    setDrawerAction(!drawerAction)
  }

  const defaultValues = {
    image: '',
    title: '',
    sort_order: ''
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

  const clearFormData = () => {
    reset()
    setImageFile('')
    setStateValue(prevState => ({
      ...prevState,
      title: '',
      link: '',
      button_name: '',
      description: '',
      button_color: '',
      button_text_color: '',
      sort_order: '',
      is_button_transparent: false,
      button_hover_color: '',
      button_text_hover_color: '',
      styleId: '',
      sub_title: ''
    }))
  }

  const editOnClickHandler = (data: any) => {
    setValue('image', data.image_path)
    setValue("title", data.title)
    setValue("sort_order", data.sort_order)
    setImageShow(data.image_path)
    setHoverImageShow(data.hover_image_path)
    setStateValue(prevState => ({
      ...prevState,
      id: data.id,
      link: data.link,
      button_name: data.button_name,
      button_color: data.button_color,
      button_text_color: data.button_text_color,
      is_button_transparent: data.is_button_transparent === "0" ? false : true,
      button_hover_color: data.button_hover_color,
      button_text_hover_color: data.button_text_hover_color,
      styleId: data.id_style,
      categoryId: data.id_category,
      collectionId: data.id_collection,
      description: data.content
    }))
    setDialogTitle('Edit')
    toggleAddDrawer()
  }
  const deleteOnclickHandler = (data: any) => {
    setStateValue(prevState => ({
      ...prevState,
      id: data.id
    }))
    setShowModel(!showModel)
  }

  // ** dropDown API
  const dropDownApi = async () => {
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
    dropDownApi()
  }, [])

  // ** List Api
  const getApi = async (bPagination: ICommonTempThree) => {

    try {
      const data = await ABOUT_US_GET_ALL(bPagination)
      if (data.code === 200 || data.code === '200') {
        setPagination(data.data.pagination)
        setStateValue(prevState => ({ ...prevState, getData: data.data.result }))
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
    finally {
      setIsLoading(false)
    }
  }

  // ** Add Api
  const addApi = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    formData.append('title', data.title)
    { typeKey === ABOUT_US_SECTION_TYPE.FeaturesSection && formData.append('link', stateValue.link) }
    { typeKey === ABOUT_US_SECTION_TYPE.FeaturesSection && formData.append('sub_title', stateValue.sub_title) }
    formData.append('content', stateValue.description)
    { typeKey === ABOUT_US_SECTION_TYPE.FeaturesSection || typeKey === ABOUT_US_SECTION_TYPE.MarketingSection && formData.append('sort_order', data.sort_order) }
    { typeKey === ABOUT_US_SECTION_TYPE.FeaturesSection && formData.append('button_name', stateValue.button_name) }
    { typeKey === ABOUT_US_SECTION_TYPE.FeaturesSection && formData.append('button_color', stateValue.button_color) }
    { typeKey === ABOUT_US_SECTION_TYPE.FeaturesSection && formData.append('button_text_color', stateValue.button_text_color) }
    { typeKey === ABOUT_US_SECTION_TYPE.FeaturesSection && formData.append('button_hover_color', stateValue.button_hover_color) }
    { typeKey === ABOUT_US_SECTION_TYPE.FeaturesSection && formData.append('button_text_hover_color', stateValue.button_text_hover_color) }
    { typeKey === ABOUT_US_SECTION_TYPE.FeaturesSection && formData.append('is_button_transparent', stateValue.is_button_transparent === true ? '1' : '0') }
    formData.append('section_type', typeKey)
    formData.append('image', data.image)
    try {
      const data = await ABOUT_US_ADD(formData)
      if (data.code === 200 || data.code === '200') {
        toggleAddDrawer()
        toast.success(data.message)
        getApi({ ...pagination, section_type: typeKey })
        clearFormData()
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

  // ** Edit Api
  const editApi = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    formData.append('title', data.title)
    { typeKey === ABOUT_US_SECTION_TYPE.FeaturesSection && formData.append('link', stateValue.link) }
    { typeKey === ABOUT_US_SECTION_TYPE.FeaturesSection && formData.append('sub_title', stateValue.sub_title) }
    formData.append('content', stateValue.description)
    { typeKey === ABOUT_US_SECTION_TYPE.FeaturesSection || typeKey === ABOUT_US_SECTION_TYPE.MarketingSection && formData.append('sort_order', data.sort_order) }
    { typeKey === ABOUT_US_SECTION_TYPE.FeaturesSection && formData.append('button_name', stateValue.button_name) }
    { typeKey === ABOUT_US_SECTION_TYPE.FeaturesSection && formData.append('button_color', stateValue.button_color) }
    { typeKey === ABOUT_US_SECTION_TYPE.FeaturesSection && formData.append('button_text_color', stateValue.button_text_color) }
    { typeKey === ABOUT_US_SECTION_TYPE.FeaturesSection && formData.append('button_hover_color', stateValue.button_hover_color) }
    { typeKey === ABOUT_US_SECTION_TYPE.FeaturesSection && formData.append('button_text_hover_color', stateValue.button_text_hover_color) }
    { typeKey === ABOUT_US_SECTION_TYPE.FeaturesSection && formData.append('is_button_transparent', stateValue.is_button_transparent === true ? '1' : '0') }
    formData.append('section_type', typeKey)
    formData.append('image', data.image)
    try {
      const data = await ABOUT_US_EDIT(stateValue.id, formData)
      if (data.code === 200 || data.code === '200') {
        getApi({ ...pagination, section_type: typeKey })
        toggleAddDrawer()
        clearFormData()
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

  // ** Delete Api
  const deleteApi = async () => {
    try {
      const data = await ABOUT_US_DELETE(stateValue.id)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        setShowModel(!showModel)
        getApi({ ...pagination, section_type: typeKey })
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  // ** Active Status Api
  const activeStatusApi = async (checked: boolean, row: any) => {
    try {
      const data = await ABOUT_US_STATUS(row.id)
      if (data.code === 200 || data.code === '200') {
        toast.success('Successfully updated')
        getApi({ ...pagination, section_type: typeKey })
        return true
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  const handleChangePerPageRows = (perPageRows: any) => {
    getApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1, section_type: typeKey })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getApi({
      ...pagination,
      sort_by: orderSort == undefined ? 'id' : orderSort.map((t: any) => t.field), section_type: typeKey,
      order_by: orderSort == undefined ? 'DESC' : orderSort.map((t: any) => t.sort)
    })
  }

  const searchBusinessUser = async () => {
    if (timer) {
      clearTimeout(timer)
    }
    timer = setTimeout(() => {
      getApi({
        ...pagination,
        section_type: typeKey,
        current_page: 1,
        search_text: searchFilter
      })
    }, SEARCH_DELAY_TIME)
  }

  useEffect(() => {
    searchBusinessUser()
  }, [searchFilter])

  const column = [
    {
      width: 150,
      headerName: 'Action',
      field: 'action',
      edit: 'edit',
      deleted: 'deleted',
      editOnClick: editOnClickHandler,
      deletedOnClick: deleteOnclickHandler
    },
    {
      width: 100,
      value: 'image_path',
      headerName: 'image',
      field: 'image_path',
      avatars: 'avatars'
    },
    {
      width: 150,
      value: 'title',
      headerName: 'title',
      field: 'title',
      text: 'text'
    },
    {
      width: 250,
      value: 'link',
      headerName: 'Link',
      field: 'link',
      text: 'text'
    },
    {
      width: 150,
      value: 'button_name',
      headerName: 'Button Name',
      field: 'button_name',
      text: 'text'
    },


  ]

  const baner_marketing_column = [
    {
      width: 100,
      headerName: 'Action',
      field: 'action',
      edit: 'edit',
      deleted: 'deleted',
      editOnClick: editOnClickHandler,
      deletedOnClick: deleteOnclickHandler
    },
    {
      width: 100,

      value: 'image_path',
      headerName: 'image',
      field: 'image_path',
      avatars: 'avatars'
    },
    {
      width: 150,

      value: 'title',
      headerName: 'title',
      field: 'title',
      text: 'text'
    },
    {
      width: 100,


      value: 'content',
      headerName: 'Content',
      field: 'content',
      text: 'text'
    },
    {
      width: 100,


      headerName: 'status',
      field: 'is_active',
      switch: 'switch',
      value: 'is_active',
      SwitchonChange: activeStatusApi
    },

  ]
  const onSubmit = (data: any) => {
    if (dialogTitle === 'Add') {
      addApi(data)
    } else {
      editApi(data)
    }
  }

  useEffect(() => {
    if (!drawerAction) {
      setImageShow(null)
      setHoverImageShow(null)
    }
  }, [drawerAction])

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title={sectionTitle}></CardHeader>
          <Divider />
          <Box>
            <TCCTableHeader
              isButton
              value={searchFilter}
              onChange={(e: any) => setSearchFilter(e.target.value)}
              toggle={(e: any) => {
                e.preventDefault()
                setDialogTitle('Add')
                toggleAddDrawer()
                clearFormData()
              }}
              ButtonName={`${dialogTitle} ${drawerTitle}`}
            />
          </Box>
          <Box sx={{ width: '100%' }}>
            <TccDataTable
              isLoading={isLoading}
              column={typeKey === ABOUT_US_SECTION_TYPE.FeaturesSection ? column : baner_marketing_column}
              rows={stateValue.getData}
              handleSortChanges={handleChangeSortBy}
              pageSize={parseInt(pagination.per_page_rows.toString())}
              rowCount={pagination.total_items}
              page={pagination.current_page - 1}
              onPageChange={handleChangePerPageRows}
              iconTitle={drawerTitle}
            />
          </Box>
        </Card>
      </Grid>
      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={toggleAddDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: '60%' } } }}
      >
        <DrawerHeader
          title={`${dialogTitle} ${drawerTitle}`}
          onClick={() => {
            clearFormData()
            toggleAddDrawer()
          }}
          tabBar
        />
        <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FormControl fullWidth>
              <Controller
                name='title'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <InputFieldWrapper label='Title'>
                    <TextField

                      fullWidth
                      autoFocus
                      size='small'
                      value={stateValue.title}

                      onChange={(e) => setStateValue(prevState => ({ ...prevState, title: e.target.value }))}
                      error={Boolean(errors.title)}
                      {...field}
                    />
                  </InputFieldWrapper>

                )}
              />
              {errors.title && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            {typeKey === ABOUT_US_SECTION_TYPE?.FeaturesSection &&
              <InputFieldWrapper label='Sub Title'>
                <TextField
                  sx={{ mb: 4 }}
                  fullWidth
                  autoFocus
                  size='small'
                  value={stateValue.sub_title}

                  multiline
                  onChange={e => setStateValue(prevState => ({ ...prevState, sub_title: e.target.value }))}
                />
              </InputFieldWrapper>
            }
            <InputFieldWrapper label='Content'>
              <TextField
                sx={{ mb: 4 }}
                fullWidth
                autoFocus
                size='small'
                value={stateValue.description}
                label='Content'
                rows={4}
                multiline
                onChange={e => setStateValue(prevState => ({ ...prevState, description: e.target.value }))}
              />
            </InputFieldWrapper>

            {typeKey === ABOUT_US_SECTION_TYPE?.FeaturesSection &&
              <InputFieldWrapper label='Link'>
                <TextField
                  sx={{ mb: 4 }}
                  fullWidth
                  autoFocus
                  size='small'
                  value={stateValue.link}

                  onChange={e => setStateValue(prevState => ({ ...prevState, link: e.target.value }))}
                />
              </InputFieldWrapper>
            }
            {typeKey === ABOUT_US_SECTION_TYPE?.FeaturesSection || typeKey === ABOUT_US_SECTION_TYPE?.MarketingSection && <FormControl fullWidth>
              <Controller
                name='sort_order'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    sx={{ m: 4 }}
                    label='Sort Order'
                    size='small'
                    type="number"
                    value={stateValue.sort_order}
                    onChange={(e: any) => setStateValue(prevState => ({ ...prevState, sort_order: e.target.value }))}
                    error={Boolean(errors.sort_order)}
                    {...field}
                  />
                )}
              />
              {errors.sort_order && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>}
            {typeKey === ABOUT_US_SECTION_TYPE?.FeaturesSection &&
              <>
                <InputFieldWrapper label='Button Name'>
                  <TextField
                    sx={{ mb: 4 }}
                    fullWidth
                    autoFocus
                    size='small'
                    value={stateValue.button_name}
                    label='Button Name'
                    onChange={e => setStateValue(prevState => ({ ...prevState, button_name: e.target.value }))}
                  />
                </InputFieldWrapper>

                <FormControlLabel
                  sx={{ mb: 4 }}
                  control={
                    <Switch
                      checked={stateValue.is_button_transparent}
                      onChange={(e, check) => {
                        setStateValue(prevState => ({ ...prevState, is_button_transparent: check }))
                      }}
                      size='medium'
                      color='primary'
                    />
                  }
                  label='Button Transparent'
                />
                <Typography variant='body2'>Button Color</Typography>
                <TccColorPicker
                  sx={{ mb: 4, width: '100' }}
                  value={stateValue.button_color || deafultColor}
                  onChange={(e: any) => setStateValue(prevState => ({ ...prevState, button_color: e.target.value }))}
                />
                <Typography variant='body2'>Button Text Color</Typography>
                <TccColorPicker
                  sx={{ mb: 4 }}
                  value={stateValue.button_text_color || deafultColor}
                  onChange={(e: any) => setStateValue(prevState => ({ ...prevState, button_text_color: e.target.value }))}
                />

                <Typography variant='body2'>Button Hover Color</Typography>
                <TccColorPicker
                  sx={{ mb: 4 }}
                  value={stateValue.button_hover_color || deafultColor}
                  onChange={(e: any) => setStateValue(prevState => ({ ...prevState, button_hover_color: e.target.value }))}
                />

                <Typography variant='body2'>Button Text Hover Color</Typography>
                <TccColorPicker
                  sx={{ mb: 4 }}
                  value={stateValue.button_text_hover_color || deafultColor}
                  onChange={(e: any) =>
                    setStateValue(prevState => ({ ...prevState, button_text_hover_color: e.target.value }))
                  }
                />
              </>
            }
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='image'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <SingleImageUpload
                    onDrop={(file: any) => {
                      field.onChange(file)
                    }}
                    isLoading={isLoading}
                    setImageShow={setImageShow}
                    imageFile={imageShow}
                    error={errors.image}
                    required={true}
                    removeimage={removeimage}
                  />
                )}
              />
            </FormControl>
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
              <WebButton isLoading={isLoader} variant='contained' sx={{ mr: 3 }} type='submit'>

                {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

              </WebButton>
              <WebButton
                fontColor='black'
                variant='outlined'
                color='secondary'
                onClick={() => {
                  toggleAddDrawer()
                  clearFormData()
                }}
              >
                Cancel
              </WebButton>
            </Box>
          </form>
        </Box>
      </Drawer>
      <DeleteDataModel showModel={showModel} toggle={(show: any) => setShowModel(show)} onClick={deleteApi} />
    </Grid>
  )
}
export default AboutUsManageSection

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
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { appErrors, FIELD_REQUIRED, SEARCH_DELAY_TIME } from 'src/AppConstants'
import TccColorPicker from 'src/customComponents/color-picker'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import DeleteDataModel from 'src/customComponents/delete-model'
import AllTypeImageUpload from 'src/customComponents/Form-Elements/file-upload/all-type-image-upload'
import SingleImageUpload from 'src/customComponents/Form-Elements/file-upload/single-image-upload'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import TccSelect from 'src/customComponents/Form-Elements/select'
import { TemplateThreeSectionType } from 'src/data/enum'
import { ICommonPagination, ICommonTempThree } from 'src/data/interface'
import {
  ADD_PRODUCT_DROPDOWN_LIST,
  ADD_PRODUCT_DROPDOWN_LIST_TEMP_3,
  TEMPLATE_THREE_SHOP_BY_ADD,
  TEMPLATE_THREE_SHOP_BY_DELETE,
  TEMPLATE_THREE_SHOP_BY_EDIT,
  TEMPLATE_THREE_SHOP_BY_GET_ALL,
  TEMPLATE_THREE_SHOP_BY_STATUS
} from 'src/services/AdminServices'
import { createTempThreePagination } from 'src/utils/sharedFunction'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import WebButton from '../Button'
const ShopByCollectionSection = () => {
  // ** State
  const [stateValue, setStateValue] = useState({
    id: '',
    title: '',
    link: '',
    button_name: '',
    button_color: '',
    button_text_color: '',
    sort_order: '',
    is_button_transparent: false,
    button_hover_color: '',
    button_text_hover_color: '',
    getData: [],
    collectionData: [],
    collectionId: ''
  })
  const [searchFilter, setSearchFilter] = useState('')
  const [drawerAction, setDrawerAction] = useState(false)
  const [showModel, setShowModel] = useState(false)
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [pagination, setPagination] = useState({ ...createTempThreePagination(), search_text: '' })
  const [imageShow, setImageShow] = useState(null)
  const [removeimage, setRemoveImage] = useState('0')
  const [imageFile, setImageFile] = useState<string>()
  const [hoverImageFile, setHoverImageFile] = useState<string>()
  const [hoverimageShow, setHoverImageShow] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isHoverImageLoading, setIsHoverImageLoading] = useState(false)
  const [isDeletedImage, setIsDeletedImage] = useState("0")
  const [isLoader, setIsLoader] = useState(false)
  const [isloadingNew, setIsLoadingNew] = useState(true)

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
    sort_order: '',
    title: ''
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
    setImageShow(null)
    setHoverImageShow(null)
    setImageFile('')
    setHoverImageFile('')
    setStateValue(prevState => ({
      ...prevState,
      title: '',
      link: '',
      button_name: '',
      button_color: '',
      button_text_color: '',
      sort_order: '',
      is_button_transparent: false,
      button_hover_color: '',
      button_text_hover_color: '',
      collectionId: ''
    }))
  }

  const editOnClickHandler = (data: any) => {
    setValue('image', data.image_path)
    setValue("title", data.title)
    setValue("sort_order", data.sort_order)
    setIsLoading(true)
    if (data.hover_image_path === null) {
      setIsHoverImageLoading(false)
    } else {
      setIsHoverImageLoading(true)
    }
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
      collectionId: data.id_collection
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

  useEffect(() => {
    if (hoverImageFile?.length !== 0) {
      setIsDeletedImage("0")
    }
  }, [hoverImageFile])

  // ** dropDown API
  const dropDownApi = async () => {
    try {
      const data = await ADD_PRODUCT_DROPDOWN_LIST_TEMP_3()
      if (data.code === 200 || data.code === '200') {
        setStateValue(prevState => ({
          ...prevState,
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
      const data = await TEMPLATE_THREE_SHOP_BY_GET_ALL(bPagination)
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
      setIsLoadingNew(false)
    }
  }

  // ** Add Api
  const addApi = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    formData.append('title', data.title || '')
    formData.append('link', stateValue.link || '')
    formData.append('sort_order', data.sort_order || '')
    formData.append('button_name', stateValue.button_name || '')
    formData.append('button_color', stateValue.button_color || '')
    formData.append('button_text_color', stateValue.button_text_color || '')
    formData.append('button_hover_color', stateValue.button_hover_color || '')
    formData.append('button_text_hover_color', stateValue.button_text_hover_color || '')
    formData.append('is_button_transparent', stateValue.is_button_transparent === true ? '1' : '0')
    formData.append('id_collection', stateValue.collectionId || '')
    formData.append('section_type', TemplateThreeSectionType.EventSection)
    formData.append('image', data.image)
    formData.append('hover_image', hoverImageFile || '')
    try {
      const data = await TEMPLATE_THREE_SHOP_BY_ADD(formData)
      if (data.code === 200 || data.code === '200') {
        toggleAddDrawer()
        toast.success(data.message)
        getApi({ ...pagination, section_type: TemplateThreeSectionType.EventSection })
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
    formData.append('title', data.title || '')
    formData.append('link', stateValue.link || '')
    formData.append('sort_order', data.sort_order || '')
    formData.append('button_name', stateValue.button_name || '')
    formData.append('button_color', stateValue.button_color || '')
    formData.append('button_text_color', stateValue.button_text_color || '')
    formData.append('button_hover_color', stateValue.button_hover_color || '')
    formData.append('button_text_hover_color', stateValue.button_text_hover_color || '')
    formData.append('is_button_transparent', stateValue.is_button_transparent === true ? '1' : '0')
    formData.append('id_collection', stateValue.collectionId || '')
    formData.append('section_type', TemplateThreeSectionType.EventSection)
    formData.append('image', data.image)
    formData.append('hover_image', hoverImageFile || '')
    formData.append('hover_image_delete', isDeletedImage)
    try {
      const data = await TEMPLATE_THREE_SHOP_BY_EDIT(stateValue.id, formData)
      if (data.code === 200 || data.code === '200') {
        getApi({ ...pagination, section_type: TemplateThreeSectionType.EventSection })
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
      const data = await TEMPLATE_THREE_SHOP_BY_DELETE(stateValue.id)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        setShowModel(!showModel)
        getApi({ ...pagination, section_type: TemplateThreeSectionType.EventSection })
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
      const data = await TEMPLATE_THREE_SHOP_BY_STATUS(row.id)
      if (data.code === 200 || data.code === '200') {
        toast.success('Successfully updated')
        getApi({ ...pagination, section_type: TemplateThreeSectionType.EventSection })

        return true
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  // useEffect(() => {
  //     getApi({ ...pagination, section_type: TemplateThreeSectionType.EventSection });
  // }, []);

  const handleChangePerPageRows = (perPageRows: any) => {
    getApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getApi({
      ...pagination,
      sort_by: orderSort == undefined ? 'id' : orderSort.map((t: any) => t.field),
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
        section_type: TemplateThreeSectionType.EventSection,
        current_page: 1,
        search_text: searchFilter
      })
    }, SEARCH_DELAY_TIME)
  }

  useEffect(() => {
    searchBusinessUser()
  }, [searchFilter])
  const router = useRouter()
  const currentpath = router.pathname

  const permissions = GetPermissions(currentpath)
  const column = [
    {
      width: 100,

      headerName: 'Action',
      field: 'action',
      edit: 'edit',
      deleted: 'deleted',
      editOnClick: editOnClickHandler,
      nameAction: permissions,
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
      width: 150,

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
    {
      width: 150,

      headerName: 'status',
      field: 'active',
      status: 'status',
      value: 'is_active',
    },
    {
      width: 100,

      headerName: 'status',
      field: 'is_active',
      switch: 'switch',
      value: 'is_active',
      nameAction: permissions,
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
    if (hoverimageShow === null || hoverimageShow === '') {
      setIsHoverImageLoading(false)
    }
  }, [hoverimageShow])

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
          <CardHeader title='Shop By Event Section'></CardHeader>
          <Divider />
          <Box>
            <TCCTableHeader
              isButton
              value={searchFilter}
              permissions={permissions}
              onChange={(e: any) => setSearchFilter(e.target.value)}
              toggle={(e: any) => {
                e.preventDefault()
                setDialogTitle('Add')
                setIsLoading(false)
                setIsHoverImageLoading(false)
                toggleAddDrawer()
                clearFormData()
              }}
              ButtonName='Add Shop By Event'
            />
          </Box>
          <Box sx={{ width: '100%' }}>
            <TccDataTable
              isLoading={isloadingNew}
              column={column}
              rows={stateValue.getData}
              handleSortChanges={handleChangeSortBy}
              pageSize={parseInt(pagination.per_page_rows.toString())}
              rowCount={pagination.total_items}
              page={pagination.current_page - 1}
              onPageChange={handleChangePerPageRows}
              iconTitle='Shop By Event'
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
          title={`${dialogTitle} Shop By Event`}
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
                  <TextField
                    fullWidth
                    autoFocus
                    size='small'
                    value={stateValue.title}
                    label='Title'
                    onChange={(e) => setStateValue(prevState => ({ ...prevState, title: e.target.value }))}
                    error={Boolean(errors.title)}
                    {...field}
                  />
                )}
              />
              {errors.title && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            <TextField
              sx={{ mt: 4 }}
              fullWidth
              autoFocus
              size='small'
              value={stateValue.link}
              label='Link'
              onChange={e => setStateValue(prevState => ({ ...prevState, link: e.target.value }))}
            />
            <TccSelect
              sx={{ mt: 4 }}
              fullWidth
              inputLabel='Select Collection'
              label='Select Collection'
              value={stateValue.collectionId}
              id='controlled-select'
              onChange={(event: any) =>
                setStateValue(prevState => ({ ...prevState, collectionId: event.target.value }))
              }
              title='name'
              Options={stateValue.collectionData}
            />
            <FormControl fullWidth>
              <Controller
                name='sort_order'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    sx={{ mt: 4 }}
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
            </FormControl>
            <TextField
              sx={{ mt: 4, mb: 4 }}
              fullWidth
              autoFocus
              size='small'
              value={stateValue.button_name}
              label='Button Name'
              onChange={e => setStateValue(prevState => ({ ...prevState, button_name: e.target.value }))}
            />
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
            {stateValue.is_button_transparent === false && (
              <>
                <Typography variant='body2'>Button Color</Typography>
                <TccColorPicker
                  sx={{ mb: 4, width: '100' }}
                  value={stateValue.button_color}
                  onChange={(e: any) => setStateValue(prevState => ({ ...prevState, button_color: e.target.value }))}
                />
              </>)}
            <Typography variant='body2'>Button Text Color</Typography>
            <TccColorPicker
              sx={{ mb: 4 }}
              value={stateValue.button_text_color}
              onChange={(e: any) => setStateValue(prevState => ({ ...prevState, button_text_color: e.target.value }))}
            />

            <Typography variant='body2'>Button Hover Color</Typography>
            <TccColorPicker
              sx={{ mb: 4 }}
              value={stateValue.button_hover_color}
              onChange={(e: any) => setStateValue(prevState => ({ ...prevState, button_hover_color: e.target.value }))}
            />

            <Typography variant='body2'>Button Text Hover Color</Typography>
            <TccColorPicker
              sx={{ mb: 4 }}
              value={stateValue.button_text_hover_color}
              onChange={(e: any) =>
                setStateValue(prevState => ({ ...prevState, button_text_hover_color: e.target.value }))
              }
            />

            <Typography variant='body2'>Image</Typography>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='image'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <SingleImageUpload
                    onDrop={(file: any) => {
                      setImageFile(file)
                      field.onChange(file)
                    }}
                    setImageShow={setImageShow}
                    isLoading={isLoading}
                    imageFile={imageShow}
                    error={errors.image}
                    required={true}
                    removeimage={removeimage}
                  />
                )}
              />
            </FormControl>

            <Typography variant='body2'>Hover Image / Video</Typography>
            <AllTypeImageUpload
              onDrop={(file: any) => {
                setHoverImageFile(file)
              }}
              setIsDeletedImage={setIsDeletedImage}
              setImageShow={setHoverImageShow}
              isLoading={isHoverImageLoading}
              imageFile={hoverimageShow}
              error={undefined}
              required={false}
              removeimage={removeimage}
            />
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
              <WebButton isLoading={isLoader} variant='contained' sx={{ mr: 3 }} type='submit'>

                {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

              </WebButton>
              <WebButton
                variant='outlined'
                fontColor='black'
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
export default ShopByCollectionSection

import { Box, Button, Card, CardHeader, Divider, Drawer, FormControl, FormHelperText, Grid, TextField, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { appErrors, FIELD_REQUIRED, SEARCH_DELAY_TIME } from 'src/AppConstants'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import DeleteDataModel from 'src/customComponents/delete-model'
import AllTypeImageUpload from 'src/customComponents/Form-Elements/file-upload/all-type-image-upload'
import SingleImageUpload from 'src/customComponents/Form-Elements/file-upload/single-image-upload'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import MultiInput from 'src/customComponents/Form-Elements/multi-inputs'
import TccSelect from 'src/customComponents/Form-Elements/select'
import { TemplateThreeDiamondShapeSectionType } from 'src/data/enum'
import { ICommonPagination } from 'src/data/interface'
import {
  ADD_PRODUCT_DROPDOWN_LIST,
  ADD_PRODUCT_DROPDOWN_LIST_TEMP_6,
  TEMPLATE_SIX_DIAMOND_SHAPE_ADD,
  TEMPLATE_SIX_DIAMOND_SHAPE_DELETE,
  TEMPLATE_SIX_DIAMOND_SHAPE_EDIT,
  TEMPLATE_SIX_DIAMOND_SHAPE_GET_ALL,
  TEMPLATE_SIX_DIAMOND_SHAPE_STATUS,
} from 'src/services/AdminServices'
import { createPagination } from 'src/utils/sharedFunction'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import WebButton from '../Button'
const ShopByDiamondShapeSection = () => {
  // ** Diamond Shape Type
  const shapeTypeData = [
    {
      id: TemplateThreeDiamondShapeSectionType.BasicShape,
      name: 'Basic Shape'
    },
    {
      id: TemplateThreeDiamondShapeSectionType.specialShape,
      name: 'Special Shape'
    }
  ]

  // ** State
  const [stateValue, setStateValue] = useState({
    id: '',
    title: '',
    description: '',
    hash_tag: [],
    link: '',
    sort_order: '',
    diamond_shape_type: '',
    getData: [],
    shapeData: [],
    shapeId: '',
    typeId: ''
  })
  const [searchFilter, setSearchFilter] = useState('')
  const [drawerAction, setDrawerAction] = useState(false)
  const [showModel, setShowModel] = useState(false)
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: '' })
  const [imageShow, setImageShow] = useState(null)
  const [removeimage, setRemoveImage] = useState('0')
  const [titleImageShow, setTitleImageShow] = useState(null)
  const [titleRemoveimage, setTitleRemoveImage] = useState('0')
  const [imageFile, setImageFile] = useState<string>()
  const [hoverimageShow, setHoverImageShow] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isHoverImageLoading, setIsHoverImageLoading] = useState(false)
  const [isDeletedImage, setIsDeletedImage] = useState("0")
  const [isLoader, setIsLoader] = useState(false)
  const [isLoadingNew, setIsLoadingNew] = useState(true)

  // ** Const
  let timer: any

  const toggleAddDrawer = () => {
    if (drawerAction == false) {
      setRemoveImage('1')
      setTitleRemoveImage('1')
    } else {
      clearFormData()
      setRemoveImage('0')
      setTitleRemoveImage('0')
    }
    setDrawerAction(!drawerAction)
  }

  const defaultValues = {
    image: '',
    title_image: '',
    title: '',
    sort_order: '',
    shapeValue: stateValue.shapeId,
    shapeType: stateValue.typeId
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

      // id: '',
      title: '',
      link: '',
      description: '',
      sort_order: '',
      diamond_shape_type: '',
      shapeId: '',
      typeId: '',
      hash_tag: []
    }))
  }

  useEffect(() => {
    if (imageFile?.length !== 0) {
      setIsDeletedImage("0")
    }
  }, [imageFile])

  const editOnClickHandler = (data: any) => {
    setValue('image', data.image_path)
    setValue('title_image', data.title_image_path)
    if (data.hover_image_path !== null) {
      setIsHoverImageLoading(true)
    } else {
      setIsHoverImageLoading(false)
    }
    setValue("title", data.title)
    setValue("sort_order", data.sort_order)
    setValue("shapeValue", data.id_diamond_shape)
    setValue("shapeType", data.diamond_shape_type)
    setImageShow(data.image_path)
    setTitleImageShow(data.title_image_path)
    setHoverImageShow(data.hover_image_path)
    setStateValue(prevState => ({
      ...prevState,
      id: data.id,
      description: data.description,
      link: data.link,
      hash_tag: data.hash_tag
    }))
    setDialogTitle('Edit')
    toggleAddDrawer()
    setIsLoading(true)
  }
  const deleteOnclickHandler = (data: any) => {
    setStateValue(prevState => ({
      ...prevState,
      id: data.id
    }))
    setShowModel(!showModel)
  }

  // ** DropDown Api
  const dropDownDataApi = async () => {
    try {
      const data = await ADD_PRODUCT_DROPDOWN_LIST_TEMP_6()
      if (data.code === 200 || data.code === '200') {
        setStateValue(prevState => ({ ...prevState, shapeData: data.data.stone_shape }))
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

  // ** List Api
  const getApi = async (bPagination: ICommonPagination) => {
    try {
      const data = await TEMPLATE_SIX_DIAMOND_SHAPE_GET_ALL(bPagination)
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
    formData.append('description', stateValue.description || '')
    formData.append('link', stateValue.link || '')
    formData.append('sort_order', data.sort_order || '')
    formData.append('id_diamond_shape', data.shapeValue || '')
    formData.append('diamond_shape_type', data.shapeType || '')
    stateValue?.hash_tag.map((value: any, index: any) => formData.append(`hash_tag[${index}]`, value || ''))
    formData.append('image', data.image || '')
    formData.append('title_image', data.title_image || '')
    formData.append('hover_image', imageFile || '')
    try {
      const data = await TEMPLATE_SIX_DIAMOND_SHAPE_ADD(formData)
      if (data.code === 200 || data.code === '200') {
        toggleAddDrawer()
        toast.success(data.message)
        getApi(pagination)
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
    formData.append('id', stateValue.id)
    formData.append('title', data.title || '')
    formData.append('description', stateValue.description ? stateValue.description : "")
    formData.append('link', stateValue.link || '')
    formData.append('sort_order', data.sort_order || '')
    formData.append('id_diamond_shape', data.shapeValue || '')
    formData.append('diamond_shape_type', data.shapeType || '')
    formData.append('image', data.image || '')
    stateValue?.hash_tag.map((value: any, index: any) => formData.append(`hash_tag[${index}]`, value || ''))
    formData.append('hover_image', imageFile || '')
    formData.append('title_image', data.title_image || '')
    formData.append('hover_image_delete', isDeletedImage)

    try {
      const data = await TEMPLATE_SIX_DIAMOND_SHAPE_EDIT(stateValue.id, formData)
      if (data.code === 200 || data.code === '200') {
        getApi(pagination)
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
      const data = await TEMPLATE_SIX_DIAMOND_SHAPE_DELETE(stateValue.id)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        setShowModel(!showModel)
        getApi(pagination)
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
      const data = await TEMPLATE_SIX_DIAMOND_SHAPE_STATUS(row.id)
      if (data.code === 200 || data.code === '200') {
        toast.success('Successfully updated')
        getApi(pagination)

        return true
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  useEffect(() => {
    getApi(pagination);
  }, []);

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
      getApi({ ...pagination, current_page: 1, search_text: searchFilter })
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

  const handleKeyWordChange = (event: any, value: any) => {
    setStateValue(prevState => ({ ...prevState, hash_tag: value }))
  }

  useEffect(() => {
    if (hoverimageShow === null || hoverimageShow === '') {
      setIsHoverImageLoading(false)
    }
  }, [hoverimageShow])

  useEffect(() => {
    if (!drawerAction) {
      setImageShow(null)
      setTitleImageShow(null)
      setHoverImageShow(null)
    }
  }, [drawerAction])

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='Shop By Diamond Shape Section'></CardHeader>
          <Divider />
          <Box>
            <TCCTableHeader
              isButton
              value={searchFilter}
              onChange={(e: any) => setSearchFilter(e.target.value)}
              toggle={(e: any) => {
                e.preventDefault()
                setDialogTitle('Add')
                setIsLoading(false)
                setIsHoverImageLoading(false)
                toggleAddDrawer()
                clearFormData()
              }}
              permissions={permissions}
              ButtonName='Add Diamond Shape'
            />
          </Box>
          <Box sx={{ width: '100%' }}>
            <TccDataTable
              isLoading={isLoadingNew}
              column={column}
              rows={stateValue.getData}
              handleSortChanges={handleChangeSortBy}
              pageSize={parseInt(pagination.per_page_rows.toString())}
              rowCount={pagination.total_items}
              page={pagination.current_page - 1}
              onPageChange={handleChangePerPageRows}
              iconTitle='Diamond Shape'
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
          title={`${dialogTitle}  Diamond Shape`}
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
                    sx={{ mt: 4 }}
                    fullWidth
                    autoFocus
                    size='small'
                    value={stateValue.title}
                    label='Title'
                    onChange={e => setStateValue(prevState => ({ ...prevState, title: e.target.value }))}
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
            <TextField
              sx={{ mt: 4 }}
              fullWidth
              autoFocus
              size='small'
              value={stateValue.description}
              label='Description'
              rows={4}
              multiline
              onChange={e => setStateValue(prevState => ({ ...prevState, description: e.target.value }))}
            />
            <Typography sx={{ mt: 4 }} variant='body2'>Enter Hashtag</Typography>
            <MultiInput
              value={stateValue.hash_tag}
              placeholder="#Round Diamonds"
              onChange={handleKeyWordChange}
              error={undefined}
              id="outlined-controlled"
            />
            <FormControl fullWidth>
              <Controller
                name='sort_order'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TextField
                    fullWidth
                    sx={{ mt: 4 }}
                    label='Sort Order'
                    size='small'
                    type='number'
                    value={stateValue.sort_order}
                    onChange={(e: any) => setStateValue(prevState => ({ ...prevState, sort_order: e.target.value }))}
                    error={Boolean(errors.sort_order)}
                    {...field}
                  />
                )}
              />
              {errors.sort_order && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            <FormControl fullWidth>
              <Controller
                name='shapeValue'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccSelect
                    sx={{ mt: 4 }}
                    fullWidth
                    inputLabel='Select Diamond Shape'
                    label='Select Diamond Shape'
                    value={stateValue.shapeId}
                    id='controlled-select'
                    onChange={(event: any) => setStateValue(prevState => ({ ...prevState, shapeId: event.target.value }))}
                    title='name'
                    Options={stateValue.shapeData} error={Boolean(errors.shapeValue)}
                    {...field}
                  />
                )}
              />
              {errors.shapeValue && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            <FormControl fullWidth>
              <Controller
                name='shapeType'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccSelect
                    sx={{ mt: 4 }}
                    fullWidth
                    inputLabel='Select Shape Type'
                    label='Select Shape Type'
                    value={stateValue.typeId}
                    id='controlled-select'
                    onChange={(event: any) => setStateValue(prevState => ({ ...prevState, typeId: event.target.value }))}
                    title='name'
                    Options={shapeTypeData}
                    error={Boolean(errors.shapeType)}
                    {...field}
                  />
                )}
              />
              {errors.shapeType && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            <Typography sx={{ mt: 4 }} variant='body2'>Image</Typography>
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
                    setImageShow={setImageShow}
                    imageFile={imageShow}
                    error={errors.image}
                    required={true}
                    isLoading={isLoading}
                    removeimage={removeimage}
                  />
                )}
              />
            </FormControl>
            <Typography sx={{ mt: 4 }} variant='body2'>Title Image</Typography>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='title_image'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <SingleImageUpload
                    onDrop={(file: any) => {
                      field.onChange(file)
                    }}
                    setImageShow={setTitleImageShow}
                    imageFile={titleImageShow}
                    error={errors.title_image}
                    required={true}
                    isLoading={isLoading}
                    removeimage={titleRemoveimage}
                  />
                )}
              />
            </FormControl>
            <Typography sx={{ mt: 4 }} variant='body2'>Hover Image / Video</Typography>
            <AllTypeImageUpload
              onDrop={(file: any) => {
                setImageFile(file)
              }}
              setIsDeletedImage={setIsDeletedImage}
              setImageShow={setHoverImageShow}
              imageFile={hoverimageShow}
              isLoading={isHoverImageLoading}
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
export default ShopByDiamondShapeSection

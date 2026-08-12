import { Box, Button, Card, CardHeader, Divider, Drawer, FormControl, Grid, TextField, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import Editor from 'src/@core/components/custom-ckeditor'
import { appErrors, SEARCH_DELAY_TIME } from 'src/AppConstants'
import TccColorPicker from 'src/customComponents/color-picker'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import DeleteDataModel from 'src/customComponents/delete-model'
import AllTypeImageUpload from 'src/customComponents/Form-Elements/file-upload/all-type-image-upload'
import SingleImageUpload from 'src/customComponents/Form-Elements/file-upload/single-image-upload'
import TccSelect from 'src/customComponents/Form-Elements/select'
import { TemplateThreeSectionType } from 'src/data/enum'
import { ICommonTempThree } from 'src/data/interface'
import {
  ADD_PRODUCT_DROPDOWN_LIST,
  TEMPLATE_THREE_SHOP_BY_ADD,
  TEMPLATE_THREE_SHOP_BY_DELETE,
  TEMPLATE_THREE_SHOP_BY_EDIT,
  TEMPLATE_THREE_SHOP_BY_GET_ALL,
  TEMPLATE_THREE_SHOP_BY_STATUS
} from 'src/services/AdminServices'
import { createTempThreePagination } from 'src/utils/sharedFunction'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import { usePermissions } from 'src/customComponents/IsDisabled'
import WebButton from '../Button'
const ProductPageBannerSection = () => {
  // ** State
  const [stateValue, setStateValue] = useState({
    id: '',
    title: '',
    description: '',
    link: '',
    button_name: '',
    button_color: '',
    button_text_color: '',
    sort_order: '',
    is_button_transparent: '',
    button_hover_color: '',
    button_text_hover_color: '',
    getData: []
  })
  const [searchFilter, setSearchFilter] = useState('')
  const [drawerAction, setDrawerAction] = useState(false)
  const [showModel, setShowModel] = useState(false)
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [pagination, setPagination] = useState({ ...createTempThreePagination(), search_text: '' })
  const [imageShow, setImageShow] = useState('')
  const [removeimage, setRemoveImage] = useState('0')
  const [imageFile, setImageFile] = useState<string>()
  const [hoverimageShow, setHoverImageShow] = useState('')
  const [editorData, setEditorData] = useState('')
  const [edit, setEdit] = useState<any>('<p></p>')
  const [isLoader, setIsLoader] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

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
    image: ''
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
    setEdit('<p></p>')
    setStateValue(prevState => ({
      ...prevState,
      title: '',
      link: '',
      description: '',
      button_name: '',
      button_color: '',
      button_text_color: '',
      sort_order: '',
      is_button_transparent: '',
      button_hover_color: '',
      button_text_hover_color: ''
    }))
  }

  const editOnClickHandler = (data: any) => {
    setValue('image', data.image_path)
    setEdit(data.data ? data?.data.description : '')
    setImageShow(data.image_path)
    setHoverImageShow(data.hover_image_path)
    setStateValue(prevState => ({
      ...prevState,
      id: data.id,
      title: data.title,
      link: data.link,
      description: data.description,
      button_name: data.button_name,
      button_color: data.button_color,
      button_text_color: data.button_text_color,
      sort_order: data.sort_order,
      is_button_transparent: data.is_button_transparent,
      button_hover_color: data.button_hover_color,
      button_text_hover_color: data.button_text_hover_color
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
      setIsLoading(false)
    }
  }

  // ** Add Api
  const addApi = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    formData.append('title', stateValue.title || '')
    formData.append('link', stateValue.link || '')
    formData.append('description', editorData || '')
    formData.append('sort_order', stateValue.sort_order || '')
    formData.append('button_name', stateValue.button_name || '')
    formData.append('button_color', stateValue.button_color || '')
    formData.append('button_text_color', stateValue.button_text_color || '')
    formData.append('button_hover_color', stateValue.button_hover_color || '')
    formData.append('button_text_hover_color', stateValue.button_text_hover_color || '')
    formData.append('is_button_transparent', stateValue.is_button_transparent || '')
    formData.append('section_type', TemplateThreeSectionType.ProductPageBanner)
    formData.append('image', data.image)
    formData.append('hover_image', imageFile || '')
    try {
      const data = await TEMPLATE_THREE_SHOP_BY_ADD(formData)
      if (data.code === 200 || data.code === '200') {
        toggleAddDrawer()
        toast.success(data.message)
        getApi({ ...pagination, section_type: TemplateThreeSectionType.ProductPageBanner })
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
    formData.append('title', stateValue.title || '')
    formData.append('link', stateValue.link || '')
    formData.append('description', editorData || '')
    formData.append('sort_order', stateValue.sort_order || '')
    formData.append('button_name', stateValue.button_name || '')
    formData.append('button_color', stateValue.button_color || '')
    formData.append('button_text_color', stateValue.button_text_color || '')
    formData.append('button_hover_color', stateValue.button_hover_color || '')
    formData.append('button_text_hover_color', stateValue.button_text_hover_color || '')
    formData.append('is_button_transparent', stateValue.is_button_transparent || '')
    formData.append('section_type', TemplateThreeSectionType.ProductPageBanner || '')
    formData.append('image', data.image)
    formData.append('hover_image', imageFile || '')
    try {
      const data = await TEMPLATE_THREE_SHOP_BY_EDIT(stateValue.id, formData)
      if (data.code === 200 || data.code === '200') {
        getApi({ ...pagination, section_type: TemplateThreeSectionType.ProductPageBanner })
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
        getApi({ ...pagination, section_type: TemplateThreeSectionType.ProductPageBanner })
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
        getApi({ ...pagination, section_type: TemplateThreeSectionType.ProductPageBanner })
        return true
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  // useEffect(() => {
  //     getApi({ ...pagination, section_type: TemplateThreeSectionType.ProductPageBanner });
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
        section_type: TemplateThreeSectionType.ProductPageBanner,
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
      width: 100,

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

  const handleEditorChange = (editor: any) => {
    const data = editor
    setEditorData(data)
  }
  const { isDisabledAdd, isDisabledEdit, isDisabledView } = usePermissions(currentpath);

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='Product Page Banner Section'></CardHeader>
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
              ButtonName='Add Banner Data'
              permissions={permissions}
            />
          </Box>
          <Box sx={{ width: '100%' }}>
            <TccDataTable
              isLoading={isLoading}
              column={column}
              rows={stateValue.getData}
              handleSortChanges={handleChangeSortBy}
              pageSize={parseInt(pagination.per_page_rows.toString())}
              rowCount={pagination.total_items}
              page={pagination.current_page - 1}
              onPageChange={handleChangePerPageRows}
              iconTitle='Banner Data'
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
          title={`${dialogTitle} Banner Data`}
          onClick={() => {
            clearFormData()
            toggleAddDrawer()
          }}
          tabBar
        />
        <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <TextField
              sx={{ mb: 4 }}
              fullWidth
              autoFocus
              size='small'
              value={stateValue.title}
              label='Title'
              onChange={e => setStateValue(prevState => ({ ...prevState, title: e.target.value }))}
            />
            <TextField
              sx={{ mb: 4 }}
              fullWidth
              autoFocus
              size='small'
              value={stateValue.link}
              label='Link'
              onChange={e => setStateValue(prevState => ({ ...prevState, link: e.target.value }))}
            />
            <Box sx={{ mb: 4 }}>
              <Editor
                disabled={isDisabledEdit}

                onChange={(value: any) => {
                  handleEditorChange(value)
                }}
                value={editorData}
                label={"Descrption"}
              />
            </Box>
            {/* <TextField
                            sx={{ mb: 4 }}
                            fullWidth
                            autoFocus
                            size='small'
                            value={stateValue.description}
                            label='Description'
                            rows={4}
                            multiline
                            onChange={(e) => setStateValue(prevState => ({ ...prevState, description: e.target.value }))}
                        /> */}
            <TextField
              fullWidth
              sx={{ mb: 4 }}
              label='Sort Order'
              size='small'
              type='number'
              value={stateValue.sort_order}
              onChange={e => setStateValue(prevState => ({ ...prevState, sort_order: e.target.value }))}
            />
            <TextField
              sx={{ mb: 4 }}
              fullWidth
              autoFocus
              size='small'
              value={stateValue.button_name}
              label='Button Name'
              onChange={e => setStateValue(prevState => ({ ...prevState, button_name: e.target.value }))}
            />
            <TextField
              fullWidth
              sx={{ mb: 4 }}
              label='Button Transparent'
              size='small'
              type='number'
              value={stateValue.is_button_transparent}
              onChange={e => setStateValue(prevState => ({ ...prevState, is_button_transparent: e.target.value }))}
            />
            <Typography variant='body2'>Button Color</Typography>
            <TccColorPicker
              sx={{ mb: 4, width: '100' }}
              value={stateValue.button_color}
              onChange={(e: any) => setStateValue(prevState => ({ ...prevState, button_color: e.target.value }))}
            />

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

            <Typography variant='body2'>Title Image</Typography>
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
                    removeimage={removeimage}
                  />
                )}
              />
            </FormControl>

            <Typography variant='body2'>Banner Image</Typography>
            <AllTypeImageUpload
              onDrop={(file: any) => {
                setImageFile(file)
              }}
              setImageShow={setHoverImageShow}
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
export default ProductPageBannerSection

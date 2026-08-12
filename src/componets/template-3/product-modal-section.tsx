// ** MUI Imports
import { Divider, CardHeader, Grid, Card, Drawer, Button, FormControl, TextField, FormHelperText } from '@mui/material'
import { useEffect, useState } from 'react'
import TCCTableHeader from '../../customComponents/data-table/header'
import TccDataTable from '../../customComponents/data-table/table'
import Box from '@mui/material/Box'
import TccSingleFileUpload from '../../customComponents/Form-Elements/file-upload/singleFile-upload'
import DrawerHeader from '../../customComponents/components/drawer-header'
import {
  ADD_PRODUCT_DROPDOWN_LIST,
  ADD_PRODUCT_DROPDOWN_LIST_TEMP_3,
  TEMPLATE_THREE_PRODUCT_MODEL_SECTION_ADD,
  TEMPLATE_THREE_PRODUCT_MODEL_SECTION_DELETE,
  TEMPLATE_THREE_PRODUCT_MODEL_SECTION_EDIT,
  TEMPLATE_THREE_PRODUCT_MODEL_SECTION_GET_ALL,
  TEMPLATE_THREE_PRODUCT_MODEL_SECTION_STATUS,
  TEMPLATE_THREE_SHOP_BY_ADD,
  TEMPLATE_THREE_SHOP_BY_DELETE,
  TEMPLATE_THREE_SHOP_BY_EDIT,
  TEMPLATE_THREE_SHOP_BY_GET_ALL,
  TEMPLATE_THREE_SHOP_BY_STATUS
} from '../../services/AdminServices'
import { toast } from 'react-hot-toast'
import {
  appErrors,
  FIELD_REQUIRED,
  IMAGE_FIELD_REQUIRED,
  ONLY_POSITIVE_NUMBER_REGEX,
  SEARCH_DELAY_TIME
} from '../../AppConstants'
import DeleteDataModel from '../../customComponents/delete-model'
import { createPagination, createTempThreePagination } from '../../utils/sharedFunction'
import { ICommonPagination, ICommonTempThree } from '../../data/interface'
import { Controller, useForm } from 'react-hook-form'
import React from 'react'
import TccSelect from 'src/customComponents/Form-Elements/select'
import * as yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'
import SingleImageUpload from 'src/customComponents/Form-Elements/file-upload/single-image-upload'
import { TemplateThreeSectionType } from 'src/data/enum'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import WebButton from '../Button'
const schema = yup.object().shape({
  sortOrder: yup.string().matches(ONLY_POSITIVE_NUMBER_REGEX, 'Enter Valid Sort Code').required(`${FIELD_REQUIRED}`)
})
const ProductModelSection = () => {
  let timer: any
  const [searchFilter, setSearchFilter] = useState('')
  const [drawerAction, setDrawerAction] = useState(false)
  const [bannerLink, setBannerLink] = useState('')
  const [bannerName, setBannerName] = useState('')
  const [sortOrder, setSortOrder] = useState('')
  const [bannerId, setBannerId] = useState('')
  const [showModel, setShowModel] = useState(false)
  const [getBannerData, setBannerData] = useState([])
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [imageFile, setImageFile] = useState<string>()
  const [imageShow, setImageShow] = useState('')
  const [removeimage, setRemoveImage] = useState('0')
  const [pagination, setPagination] = useState({ ...createTempThreePagination(), search_text: '' })
  const [categoryData, setCategoryData] = useState<any>([])
  const [categoryId, setCategoryId] = useState('')
  const [collectionData, setCollectionData] = useState<any>([])
  const [collectionId, setCollectionId] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isLoader, setIsLoader] = useState(false)
  const [isloadingNew, setIsLoadingNew] = useState(true)


  const toggleAddBannerDrawer = () => {
    if (drawerAction == false) {
      setRemoveImage('1')
    } else {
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
    setBannerLink('')
    setBannerName('')
    setImageShow('')
    setSortOrder('')
    setCategoryId('')
    setCollectionId('')
  }

  const editOnClickHandler = (data: any) => {
    setIsLoading(true)
    setImageShow(data.image_path)
    setBannerName(data.title)
    setSortOrder(data.sort_order)
    setBannerLink(data.link)
    setBannerId(data.id)
    setCollectionId(data.id_collection)
    setCategoryId(data.id_category)
    setDialogTitle('Edit')
    toggleAddBannerDrawer()
  }
  const deleteOnclickHandler = (data: any) => {
    setBannerId(data.id)
    setShowModel(!showModel)
  }
  const dropDownDatApi = async () => {
    try {
      const data = await ADD_PRODUCT_DROPDOWN_LIST_TEMP_3()
      if (data.code === 200 || data.code === '200') {
        setCategoryData(data.data.categoryList)
        setCollectionData(data.data.collection)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }

  useEffect(() => {
    dropDownDatApi()
  }, [])
  const getApi = async (bPagination: ICommonTempThree) => {
    try {
      const data = await TEMPLATE_THREE_SHOP_BY_GET_ALL(bPagination)
      if (data.code === 200 || data.code === '200') {
        setBannerData(data.data.result)
        setPagination(data.data.pagination)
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

  // ---- Add API ----
  const addBannerApi = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    formData.append('image', data.image || '')
    formData.append('title', bannerName)
    formData.append('link', bannerLink)
    formData.append('sort_order', sortOrder)
    categoryId && formData.append('id_category', categoryId)
    collectionId && formData.append('id_collection', collectionId)
    formData.append('section_type', TemplateThreeSectionType.ProductModel)
    try {
      const data = await TEMPLATE_THREE_SHOP_BY_ADD(formData)
      if (data.code === 200 || data.code === '200') {
        toggleAddBannerDrawer()
        toast.success(data.message)
        getApi({ ...pagination, section_type: TemplateThreeSectionType.ProductModel })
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

  const editBannerDataApi = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    formData.append('id', bannerId)
    formData.append('image', data.image || '')
    formData.append('title', bannerName)
    formData.append('link', bannerLink)
    formData.append('sort_order', sortOrder)
    categoryId && formData.append('id_category', categoryId)
    collectionId && formData.append('id_collection', collectionId)
    formData.append('section_type', TemplateThreeSectionType.ProductModel)
    try {
      const data = await TEMPLATE_THREE_SHOP_BY_EDIT(bannerId, formData)
      if (data.code === 200 || data.code === '200') {
        getApi({ ...pagination, section_type: TemplateThreeSectionType.ProductModel })
        toggleAddBannerDrawer()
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
  const deleteBannerDataApi = async () => {
    try {
      const data = await TEMPLATE_THREE_SHOP_BY_DELETE(bannerId)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        setShowModel(!showModel)
        getApi({ ...pagination, section_type: TemplateThreeSectionType.ProductModel })
      } else {
        toast.error(data.message)
      }
    } catch (error) { }
  }

  const activeStatusDataApi = async (checked: boolean, row: any) => {
    try {
      const datas = await TEMPLATE_THREE_SHOP_BY_STATUS(row.id)

      if (datas.code === 200 || datas.code === '200') {
        toast.success('Successfully updated')
        getApi({ ...pagination, section_type: TemplateThreeSectionType.ProductModel })

        return true
      } else {
      }
    } catch (error) {
      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  // useEffect(() => {
  //     getApi({ ...pagination, section_type: TemplateThreeSectionType.ProductModel });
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
        section_type: TemplateThreeSectionType.ProductModel,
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
      SwitchonChange: activeStatusDataApi
    },

  ]

  const onSubmit = (data: any) => {
    if (dialogTitle === 'Add') {
      addBannerApi(data)
    } else {
      editBannerDataApi(data)
    }
  }

  return (
    <Grid container spacing={6} sx={{ mt: 4 }}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='Product Model Section'></CardHeader>
          <Divider />
          <Box>
            <TCCTableHeader
              isButton
              value={searchFilter}
              onChange={(e: any) => setSearchFilter(e.target.value)}
              toggle={(e: any) => {
                setDialogTitle('Add')
                setIsLoading(false)
                toggleAddBannerDrawer()
                clearFormData()
              }}
              ButtonName='Add Product Model Section'
              permissions={permissions}
            />
          </Box>
          <Box sx={{ width: '100%' }}>
            <TccDataTable
              isLoading={isloadingNew}
              column={column}
              rows={getBannerData}
              handleSortChanges={handleChangeSortBy}
              pageSize={parseInt(pagination.per_page_rows.toString())}
              rowCount={pagination.total_items}
              page={pagination.current_page - 1}
              onPageChange={handleChangePerPageRows}
              iconTitle='Product Model Section'
            />
          </Box>
        </Card>
      </Grid>
      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={() => {
          clearFormData()
          toggleAddBannerDrawer()
        }}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: '60%' } } }}
      >
        <DrawerHeader
          title={`${dialogTitle} Product Model Section`}
          onClick={() => {
            clearFormData()
            toggleAddBannerDrawer()
          }}
          tabBar
        />
        <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <TextField
              fullWidth
              sx={{ mb: 4 }}
              autoFocus
              size='small'
              value={bannerName}
              label='Title'
              onChange={e => setBannerName(e.target.value)}
            />
            <TextField
              fullWidth
              sx={{ mb: 4 }}
              autoFocus
              size='small'
              label='Link'
              value={bannerLink}
              onChange={e => setBannerLink(e.target.value)}
            />
            <TccInput
              fullWidth
              sx={{ mb: 4 }}
              label='Sort Order'
              size='small'
              type='number'
              value={sortOrder}
              onChange={(e: any) => setSortOrder(e.target.value)}
            />
            <TccSelect
              sx={{ mb: 4 }}
              fullWidth
              inputLabel='Select Category'
              label='Select Category'
              value={categoryId}
              id='controlled-select'
              onChange={(event: any) => setCategoryId(event.target.value)}
              title='category_name'
              Options={categoryData.filter((value: any) => value.parent_id === null)}
            />
            <TccSelect
              sx={{ mb: 4 }}
              fullWidth
              inputLabel='Select Collection'
              label='Select Collection'
              value={collectionId}
              id='controlled-select'
              onChange={(event: any) => setCollectionId(event.target.value)}
              title='name'
              Options={collectionData}
            />
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='image'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <SingleImageUpload
                    label="Upload Image"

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
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
              <WebButton isLoading={isLoader} variant='contained' sx={{ mr: 3 }} type='submit'>

                {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

              </WebButton>
              <WebButton
                variant='outlined'
                fontColor='black'
                color='secondary'
                onClick={() => {
                  toggleAddBannerDrawer()
                  clearFormData()
                }}
              >
                Cancel
              </WebButton>
            </Box>
          </form>
        </Box>
      </Drawer>
      <DeleteDataModel showModel={showModel} toggle={(show: any) => setShowModel(show)} onClick={deleteBannerDataApi} />
    </Grid>
  )
}

export default ProductModelSection

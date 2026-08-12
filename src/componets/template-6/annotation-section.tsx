import { Box, Button, Card, CardHeader, Divider, Drawer, FormControl, FormControlLabel, FormHelperText, Grid, Switch, TextField, Typography } from "@mui/material"
import { useEffect, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import toast from "react-hot-toast"
import { appErrors, FIELD_REQUIRED, SEARCH_DELAY_TIME } from "src/AppConstants"
import TccColorPicker from "src/customComponents/color-picker"
import DrawerHeader from "src/customComponents/components/drawer-header"
import TCCTableHeader from "src/customComponents/data-table/header"
import TccDataTable from "src/customComponents/data-table/table"
import DeleteDataModel from "src/customComponents/delete-model"
import AllTypeImageUpload from "src/customComponents/Form-Elements/file-upload/all-type-image-upload"
import TccInput from "src/customComponents/Form-Elements/inputField"
import TccSelect from "src/customComponents/Form-Elements/select"
import { ICommonPagination } from "src/data/interface"
import { PRODUCT_SKU_LIST, PRODUCT_SKU_LIST_TEMP_6, TEMPLATE_SIX_SPARKLE_SECTION_ADD, TEMPLATE_SIX_SPARKLE_SECTION_DELETE, TEMPLATE_SIX_SPARKLE_SECTION_EDIT, TEMPLATE_SIX_SPARKLE_SECTION_GET_ALL, TEMPLATE_SIX_SPARKLE_SECTION_STATUS } from "src/services/AdminServices"
import { createPagination } from "src/utils/sharedFunction"
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import WebButton from "../Button"
const SparkleSection = () => {
  // ** State
  const [stateValue, setStateValue] = useState({
    id: '',
    skuList: [],
    productId: '',
    link: '',
    sort_order: '',
    getData: []
  })
  const [searchFilter, setSearchFilter] = useState('');
  const [drawerAction, setDrawerAction] = useState(false)
  const [showModel, setShowModel] = useState(false)
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add');
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" });
  const [isLoader, setIsLoader] = useState(false)
  const [isLoadingNew, setIsLoadingNew] = useState(true)

  // ** Const
  let timer: any;

  const toggleAddDrawer = () => {
    if (drawerAction === true) {
      clearFormData()
    }
    setDrawerAction(!drawerAction)
  }

  const defaultValues = {
    product_sku: '',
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
    setStateValue(prevState => ({
      ...prevState,

      // id: '',
      link: '',
      sort_order: '',
      productId: '',
    }))
  }

  const editOnClickHandler = (data: any) => {
    setValue("sort_order", data.sort_order)
    setValue("product_sku", data.id_product)
    setStateValue(prevState => ({
      ...prevState,
      id: data.id,
      link: data.link,
      sort_order: data.sort_order,
      productId: data.id_product
    }))
    setDialogTitle('Edit')
    toggleAddDrawer();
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
      const data = await PRODUCT_SKU_LIST_TEMP_6()
      if (data.code === 200 || data.code === '200') {
        setStateValue(prevState => ({
          ...prevState,
          skuList: data.data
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
  const getApi = async (bPagination: ICommonPagination) => {
    try {
      const data = await TEMPLATE_SIX_SPARKLE_SECTION_GET_ALL(bPagination);
      if (data.code === 200 || data.code === "200") {
        setPagination(data.data.pagination)
        setStateValue(prevState => ({ ...prevState, getData: data.data.result }))
      } else {
        return toast.error(data.message);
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
    const payload = {
      "link": stateValue.link,
      "sort_order": data.sort_order,
      'id_product': data.product_sku || ''
    }
    try {
      const data = await TEMPLATE_SIX_SPARKLE_SECTION_ADD(payload)
      if (data.code === 200 || data.code === "200") {
        toggleAddDrawer();
        toast.success(data.message)
        getApi(pagination)
        clearFormData();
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
    const payload = {
      "link": stateValue.link,
      "sort_order": data.sort_order,
      'id_product': data.product_sku || ''
    }
    try {
      const data = await TEMPLATE_SIX_SPARKLE_SECTION_EDIT(stateValue.id, payload)
      if (data.code === 200 || data.code === "200") {
        getApi(pagination)
        toggleAddDrawer();
        clearFormData();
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
      const data = await TEMPLATE_SIX_SPARKLE_SECTION_DELETE(stateValue.id);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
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
      const data = await TEMPLATE_SIX_SPARKLE_SECTION_STATUS(row.id)
      if (data.code === 200 || data.code === "200") {
        toast.success("Successfully updated")
        getApi(pagination)

        return true
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  const handleChangePerPageRows = (perPageRows: any) => {
    getApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getApi({ ...pagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })
  }

  const searchBusinessUser = async () => {
    if (timer) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => {
      getApi({ ...pagination, current_page: 1, search_text: searchFilter });
    }, SEARCH_DELAY_TIME);
  }

  useEffect(() => {
    searchBusinessUser();
  }, [searchFilter]);
  const router = useRouter()
  const currentpath = router.pathname

  const permissions = GetPermissions(currentpath)
  const column = [
    {
      width: 100,
      headerName: 'Action',
      field: 'action',
      edit: "edit",
      deleted: 'deleted',
      editOnClick: editOnClickHandler,
      nameAction: permissions,
      deletedOnClick: deleteOnclickHandler

    },
    {
      width: 150,
      value: "product_name",
      headerName: "Product Name",
      field: "product_name",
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

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='Annotation Section'></CardHeader>
          <Divider />
          <Box>
            <TCCTableHeader isButton value={searchFilter}
              onChange={(e: any) => setSearchFilter(e.target.value)}
              toggle={(e: any) => {
                e.preventDefault()
                setDialogTitle('Add')
                toggleAddDrawer()
                clearFormData()
              }}
              permissions={permissions}
              ButtonName='Add Annotation'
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
              iconTitle='Annotation Section'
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
          title={`${dialogTitle} Annotation Section`}
          onClick={() => {
            clearFormData()
            toggleAddDrawer()
          }}
          tabBar
        />
        <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <TextField
              sx={{ mt: 4 }}
              fullWidth
              autoFocus
              size='small'
              value={stateValue.link}
              label='Link'
              onChange={(e) => setStateValue(prevState => ({ ...prevState, link: e.target.value }))}
            />
            <FormControl fullWidth>
              <Controller
                name='product_sku'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccSelect
                    sx={{ mt: 4 }}
                    fullWidth
                    inputLabel='Select Product'
                    label='Select Product'
                    value={stateValue.productId}
                    id='controlled-select'
                    onChange={(event: any) =>
                      setStateValue(prevState => ({ ...prevState, productId: event.target.value }))
                    }
                    title='sku'
                    Options={stateValue.skuList}
                    error={Boolean(errors.product_sku)}
                    {...field}
                  />
                )}
              />
              {errors.product_sku && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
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
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
              <WebButton isLoading={isLoader} variant='contained' sx={{ mr: 3 }} type="submit" >

                {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

              </WebButton>
              <WebButton variant='outlined' fontColor='black' color='secondary' onClick={() => {
                toggleAddDrawer()
                clearFormData()
              }}>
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
export default SparkleSection

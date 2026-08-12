// ** MUI Imports
import { Divider, CardHeader, Grid, Card, Drawer, Button, FormControl, TextField, FormHelperText } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import Box from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import {
  ITEM_SIZE_ADD,
  ITEM_SIZE_DELETE,
  ITEM_SIZE_EDIT,
  ITEM_SIZE_GET_ALL,
  ITEM_SIZE_STATUS
} from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { appErrors, FIELD_REQUIRED, SEARCH_DELAY_TIME } from 'src/AppConstants'
import { ICommonPagination } from 'src/data/interface'
import { createPagination } from 'src/utils/sharedFunction'
import { Controller, useForm } from 'react-hook-form'
import DeleteDataModel from 'src/customComponents/delete-model'
import InfoSection from 'src/@core/components/common/info-drawer/info-drawer'
import { Info_Key } from 'src/data/enum'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import { usePermissions } from 'src/customComponents/IsDisabled'
import WebButton from 'src/componets/Button'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import HelpButton from 'src/componets/HelpButton'
const Item_Size_Master = () => {
  let timer: any
  const [searchFilter, setSearchFilter] = useState()
  const [drawerAction, setDrawerAction] = useState(false)
  const [itemSizeValue, setItemSizeValue] = useState('')
  const [id, setId] = useState()
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: '' })
  const [result, setResult] = useState([])
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [showModel, setShowModel] = useState(false)
  const [editorDrawerAction, setEditorDrawerAction] = useState(false)
  const [isLoader, setIsLoader] = useState(false)
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const toggleAddItemSizeDrawer = () => {
    if (drawerAction === true) {
      clearFormDataHandler()
    }
    setDrawerAction(!drawerAction)
  }

  const toggleEditorDrawer = () => setEditorDrawerAction(!editorDrawerAction)
  const defaultValues = {
    itemSizeValue: itemSizeValue,
    sortOrder: ''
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

  const editOnClickHandler = async (data: any) => {
    setValue('itemSizeValue', data?.size)
    setValue('sortOrder', data?.sort_order)
    setDialogTitle('Edit')
    toggleAddItemSizeDrawer()
    setId(data?.id)
  }

  const deleteOnClickHandler = async (data: any) => {
    setId(data?.id)
    setShowModel(!showModel)
  }

  const clearFormDataHandler = () => {
    reset()
  }

  /////////////////////// ADD API ///////////////////////

  const addApi = async (data: any) => {
    setIsLoader(true)
    const payload = {
      value: data?.itemSizeValue,
      sort_order: data?.sortOrder || null
    }
    try {
      const data = await ITEM_SIZE_ADD(payload)
      if (data?.code === 200 || data?.code === '200') {
        toggleAddItemSizeDrawer()
        toast.success(data?.message)
        getAllApi(pagination)
        clearFormDataHandler()
      } else {
        return toast.error(data?.data?.message)
      }
    } catch (e: any) {
      console.log(e)
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
        position: 'top-right'
      })
    } finally {
      setIsLoader(false)
    }

    return false
  }

  /////////////////////// GET API ///////////////////////
  const getAllApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await ITEM_SIZE_GET_ALL(mbPagination)
      if (data?.code === 200 || data?.code === '200') {
        setPagination(data?.data?.pagination)
        setResult(data?.data?.result)
      } else {
        return toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
    finally {
      setIsLoadingNew(false)
    }

    return false
  }

  const handleChangePerPageRows = (perPageRows: any) => {
    getAllApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getAllApi({
      ...pagination,
      sort_by: orderSort == undefined ? 'id' : orderSort.map((t: any) => t.field),
      order_by: orderSort == undefined ? 'DESC' : orderSort.map((t: any) => t.sort)
    })
  }

  const searchBusinessUser = async () => {
    getAllApi({
      ...pagination,
      current_page: 1,
      search_text: searchFilter,
    });
  };

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    if (searchFilter) {
      timerRef.current = setTimeout(() => {
        searchBusinessUser();
      }, SEARCH_DELAY_TIME);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [searchFilter]);

  /////////////////////// EDIT API ///////////////////////

  const editApi = async (data: any) => {
    setIsLoader(true)
    const payload = {
      value: data?.itemSizeValue,
      sort_order: data?.sortOrder || null
    }
    try {
      const data = await ITEM_SIZE_EDIT(id, payload)
      if (data?.code === 200 || data?.code === '200') {
        toast.success(data?.message)
        toggleAddItemSizeDrawer()
        clearFormDataHandler()
        getAllApi(pagination)
      } else {
         return toast.error(data?.data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
        position: 'top-right'
      })
    } finally {
      setIsLoader(false)
    }

    return false
  }

  /////////////////////// DELETE  API ///////////////////////

  const toggleModel = (showdata: any) => {
    setShowModel(showdata)
  }

  const deleteApi = async () => {
    try {
      const data = await ITEM_SIZE_DELETE(id)
      if (data?.code === 200 || data?.code === '200') {
        toast.success(data?.message)
        setShowModel(!showModel)
        getAllApi(pagination)
      } else {
        setShowModel(!showModel);

        return toast.error(data?.message)
      }
    } catch (e: any) {
      setShowModel(!showModel);
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }

  //////////////////// STATUS API ///////////////////////

  const statusApi = async (checked: boolean, row: any) => {
    try {
      const data = await ITEM_SIZE_STATUS(row.id)
      if (data?.code === 200 || data?.code === '200') {
        toast.success(data?.message)
        getAllApi(pagination)
      } else {
        return toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }
  const router = useRouter()
  const currentpath = router.pathname
  const permissions = GetPermissions(currentpath)


  const column = [
    {
      width: 100,
      headerName: 'Action',
      field: 'action',
      edit: 'edit',
      editOnClick: editOnClickHandler,
      deletedOnClick: deleteOnClickHandler,
      nameAction: permissions,
      deleted: 'deleted'
    },
    {
      width: 150,
      value: 'size',
      headerName: 'Item Value',
      field: 'size',
      text: 'text'
    },
    {
      width: 100,
      value: 'slug',
      headerName: 'Slug',
      field: 'slug',
      text: 'text'
    },
     {
       width: 200,
      value: "sort_order",
      headerName: "Sort Order",
      field: "sort_order",
      text: "text",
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
      SwitchonChange: statusApi,
      nameAction: permissions,
      value: 'is_active'
    },

  ]

  const onSubmit = (data: any) => {
    if (dialogTitle === 'Add') {
      addApi(data)
    } else {
      editApi(data)
    }
  }

  const onInfoSubmit = (data: any) => {
    toggleEditorDrawer()
  }
  const { isDisabledAdd, isDisabledEdit, isDisabledView } = usePermissions(currentpath);


  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='Item Size' action={
                        <HelpButton href="https://tcc-web-document.vercel.app/docs/product-managment/masters/item-size-master" />
          }></CardHeader>
          <Divider />
          <Box>
            <TCCTableHeader
              isButton
              value={searchFilter}
              onChange={(e: any) => {
                setSearchFilter(e.target.value)
                if (e.target.value === "") {
                  getAllApi({
                    ...pagination,
                    current_page: 1,
                    search_text: e.target.value,
                  });
                }
              }}
              toggle={() => {
                setDialogTitle('Add')
                toggleAddItemSizeDrawer()
                clearFormDataHandler()
              }}
              permissions={permissions}
              ButtonName='Add Item Size'
              infoButton
              infotoggle={() => {
                toggleEditorDrawer()
              }}
            />
          </Box>
          <TccDataTable
            isLoading={isLoadingNew}
            column={column}
            rows={result}
            handleSortChanges={handleChangeSortBy}
            pageSize={parseInt(pagination.per_page_rows.toString())}
            rowCount={pagination.total_items}
            page={pagination.current_page - 1}
            onPageChange={handleChangePerPageRows}
            iconTitle='Item Size'
          />
        </Card>
      </Grid>
      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={toggleAddItemSizeDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: '60%' } } }}
      >
        <DrawerHeader
          title={`${dialogTitle} Item Size`}
          onClick={() => {
            clearFormDataHandler()
            toggleAddItemSizeDrawer()
          }}
          tabBar
        />

        <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name="sortOrder"
                control={control}
                rules={{ required: false }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    size="small"
                    value={field.value}
                    label="Sort Order"
                    type="number"
                    onChange={(e: any) => {
                      field.onChange(e);
                    }}
                    error={Boolean(errors.sortOrder)}
                    {...field}
                  />
                )}
              />
              {errors.sortOrder && (
                <FormHelperText sx={{ color: "error.main" }}>
                  {errors?.sortOrder?.message}
                </FormHelperText>
              )}
            </FormControl>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='itemSizeValue'
                control={control}
                rules={{ required: 'Item Size is required' }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    disabled={isDisabledEdit}
                    autoFocus
                    size='small'
                    value={itemSizeValue}
                    label='Item Value'
                    onChange={(e: any) => setItemSizeValue(e.target.value)}
                    error={Boolean(errors.itemSizeValue)}
                    {...field}
                  />
                )}
              />
              {errors.itemSizeValue && <FormHelperText sx={{ color: 'error.main' }}>{errors.itemSizeValue.message}</FormHelperText>}
            </FormControl>

            <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
              <WebButton variant='contained' sx={{ mr: 3 }} type='submit' disabled={isDisabledEdit || isLoader}>
                {isLoader ? <span className='loader-style'></span> :
                  <>
                    {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}
                  </>}
              </WebButton>
              <WebButton fontColor='black' variant='outlined' color='secondary' onClick={toggleAddItemSizeDrawer}>
                Cancel
              </WebButton>
            </Box>
          </form>
        </Box>
      </Drawer>
      <InfoSection
        onsubmit={onInfoSubmit}
        info_key={Info_Key.Item_Size}
        drawerTitle='Item Size Info'
        drawerToggle={() => toggleEditorDrawer()}
        drawerACtion={editorDrawerAction}
      />
      <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={deleteApi} />
    </Grid>
  )
}

export default Item_Size_Master

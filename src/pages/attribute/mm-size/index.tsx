// ** MUI Imports
import { Divider, CardHeader, Grid, Card, Drawer, Button, FormControl, TextField, FormHelperText } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import Box from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { appErrors, FIELD_REQUIRED, NON_NEGATIVE_VALUE, SEARCH_DELAY_TIME } from 'src/AppConstants'
import { toast } from 'react-hot-toast'
import DeleteDataModel from 'src/customComponents/delete-model'
import { createPagination } from 'src/utils/sharedFunction'
import { ICommonPagination } from 'src/data/interface'
import { Controller, useForm } from 'react-hook-form'
import {
  ADD_MM_SIZE,
  DELETE_MM_SIZE,
  EDIT_MM_SIZE,
  GET_MM_SIZE,
  STATUS_UPDATE_MM_SIZE
} from 'src/services/AdminServices'
import * as yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'
import InfoSection from 'src/@core/components/common/info-drawer/info-drawer'
import { Info_Key } from 'src/data/enum'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import { usePermissions } from 'src/customComponents/IsDisabled'
import WebButton from 'src/componets/Button'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import HelpButton from 'src/componets/HelpButton'
const schema = yup.object().shape({
  mmSizeValue: yup.string().matches(NON_NEGATIVE_VALUE, 'Enter Valid MM size').required(`${FIELD_REQUIRED}`)
})
const MMSize = () => {
  let timer: any
  const [searchFilter, setSearchFilter] = useState()
  const [drawerAction, setDrawerAction] = useState(false)
  const [editorDrawerAction, setEditorDrawerAction] = useState(false)
  const [mmSizeValue, setMmSizeValue] = useState('')
  const [caratId, setCaratid] = useState()
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: '' })
  const [result, setResult] = useState([])
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [showModel, setShowModel] = useState(false)
  const [editerData, setEditerData] = useState('')
  const [edit, setEdit] = useState<string>('<p></p>')
  const [called, setCalled] = useState(true)
  const [isLoader, setIsLoader] = useState(false)
  const toggleAddmMSizeDrawer = () => setDrawerAction(!drawerAction)
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const timerRef = useRef<NodeJS.Timeout | null>(null);


  const defaultValues = {
    mmSizeValue: mmSizeValue
  }
  const {
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: yupResolver(schema)
  })

  const toggleEditorDrawer = () => setEditorDrawerAction(!editorDrawerAction)

  const editOnClickHandler = async (data: any) => {
    setValue('mmSizeValue', data.value)
    setDialogTitle('Edit')
    toggleAddmMSizeDrawer()
    setCaratid(data.id)
  }

  const deleteOnClickHandler = async (data: any) => {
    setCaratid(data.id)
    setShowModel(!showModel)
  }

  const clearFormDataHandler = () => {
    reset()
  }

  /////////////////////// ADD API ///////////////////////

  const addApi = async (data: any) => {
    setIsLoader(true)
    const payload = {
      value: data.mmSizeValue
    }
    try {
      const data = await ADD_MM_SIZE(payload)
      if (data.code === 200 || data.code === '200') {
        toggleAddmMSizeDrawer()
        toast.success(data.message)
        clearFormDataHandler()
        getAllApi(pagination)
      } else {
        return toast.error(data?.data?.message || data.message)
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

  /////////////////////// GET API ///////////////////////

  const getAllApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await GET_MM_SIZE(mbPagination)
      if (data.code === 200 || data.code === '200') {
        setPagination(data.data.pagination)
        setResult(data.data.result)
      } else {
        return toast.error(data.message)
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
      value: data.mmSizeValue
    }
    try {
      const data = await EDIT_MM_SIZE(caratId, payload)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        toggleAddmMSizeDrawer()
        clearFormDataHandler()
        getAllApi(pagination)
      } else {
        return toast.error(data.message)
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
      const data = await DELETE_MM_SIZE(caratId)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        setShowModel(!showModel)
        getAllApi(pagination)
      } else {
        setShowModel(!showModel);

        return toast.error(data.message)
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
      const data = await STATUS_UPDATE_MM_SIZE(row.id)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        getAllApi(pagination)
      } else {
        return toast.error(data.message)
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
      nameAction: permissions,
      deletedOnClick: deleteOnClickHandler,
      deleted: 'deleted'
    },
    {
      width: 150,
      value: 'value',
      headerName: 'Value',
      field: 'value',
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
      SwitchonChange: statusApi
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
          <CardHeader title='MM Size' action={
                        <HelpButton href="https://tcc-web-document.vercel.app/docs/product-managment/masters/mm-size" />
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
              permissions={permissions}

              toggle={() => {
                setDialogTitle('Add')
                toggleAddmMSizeDrawer()
                clearFormDataHandler()
              }}
              ButtonName='Add MM Size'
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
            iconTitle='MM Size'
          />
        </Card>
      </Grid>
      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={() => {
          toggleAddmMSizeDrawer()
          clearFormDataHandler()
        }}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: '60%' } } }}
      >
        <DrawerHeader
          title={`${dialogTitle} MM Size`}
          onClick={() => {
            clearFormDataHandler()
            toggleAddmMSizeDrawer()
          }}
          tabBar
        />

        <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='mmSizeValue'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    disabled={isDisabledEdit}
                    autoFocus
                    size='small'
                    value={mmSizeValue}
                    label='Value'
                    onChange={(e: any) => setMmSizeValue(e.target.value)}
                    error={Boolean(errors.mmSizeValue)}
                    {...field}
                  />
                )}
              />
              {errors.mmSizeValue && (
                <FormHelperText sx={{ color: 'error.main' }}>
                  {errors.mmSizeValue.message ? errors.mmSizeValue.message : FIELD_REQUIRED}
                </FormHelperText>
              )}
            </FormControl>

            <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
              <WebButton isLoading={isLoader} variant='contained' sx={{ mr: 3 }} type='submit' disabled={isDisabledEdit}>

                {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

              </WebButton>
              <WebButton
                variant='outlined'
                color='secondary'
                fontColor='black'
                onClick={() => {
                  toggleAddmMSizeDrawer()
                  clearFormDataHandler()
                }}
              >
                Cancel
              </WebButton>
            </Box>
          </form>
        </Box>
      </Drawer>

      <InfoSection
        onsubmit={onInfoSubmit}
        info_key={Info_Key.MM_Size}
        drawerTitle='MM Size Info'
        drawerToggle={() => toggleEditorDrawer()}
        drawerACtion={editorDrawerAction}
      />
      <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={deleteApi} />
    </Grid>
  )
}

export default MMSize

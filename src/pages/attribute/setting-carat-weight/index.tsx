// ** MUI Imports
import { Divider, CardHeader, Grid, Card, Drawer, Button, FormControl, TextField, FormHelperText } from '@mui/material'
import { useEffect, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import Box from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import {
  SETTING_WEIGHT_ADD,
  SETTING_WEIGHT_DELETE,
  SETTING_WEIGHT_EDIT,
  SETTING_WEIGHT_GET_ALL,
  SETTING_WEIGHT_STATUS
} from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { appErrors, FIELD_REQUIRED, SEARCH_DELAY_TIME } from 'src/AppConstants'
import DeleteDataModel from 'src/customComponents/delete-model'
import { createPagination } from 'src/utils/sharedFunction'
import { ICommonPagination } from 'src/data/interface'
import { Controller, useForm } from 'react-hook-form'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import { usePermissions } from 'src/customComponents/IsDisabled'
import WebButton from 'src/componets/Button'
import TccInput from 'src/customComponents/Form-Elements/inputField'
const SettingCaratWeight = () => {
  let timer: any
  const [searchFilter, setSearchFilter] = useState('')
  const [drawerAction, setDrawerAction] = useState(false)
  const [editorDrawerAction, setEditorDrawerAction] = useState(false)
  const [settingCaratWeightValue, setSettingCaratWeightValue] = useState('')
  const [settingCaratWeightId, setSettingCaratWeightId] = useState('')
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: '' })
  const [result, setResult] = useState([])
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [showModel, setShowModel] = useState(false)
  const [editerData, setEditerData] = useState('')
  const [edit, setEdit] = useState<string>('<p></p>')
  const [called, setCalled] = useState(true)
  const [isLoader, setIsLoader] = useState(false)
  const [isLoadingNew, setIsLoadingNew] = useState(true)

  const toggleAddsettingCaratWeightDrawer = () => setDrawerAction(!drawerAction)

  const toggleEditorDrawer = () => setEditorDrawerAction(!editorDrawerAction)

  const defaultValues = {
    settingCaratWeightValue: settingCaratWeightValue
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
    setDialogTitle('Edit')
    setValue('settingCaratWeightValue', data.value)
    toggleAddsettingCaratWeightDrawer()
    setSettingCaratWeightId(data.id)
  }

  const deleteOnClickHandler = async (data: any) => {
    setSettingCaratWeightId(data.id)
    setShowModel(!showModel)
  }

  const clearFormDataHandler = () => {
    reset()
  }

  /////////////////////// ADD API ///////////////////////

  const addApi = async (data: any) => {
    setIsLoader(true)
    const payload = {
      value: data.settingCaratWeightValue
    }
    try {
      const data = await SETTING_WEIGHT_ADD(payload)

      if (data.code === 200 || data.code === '200') {
        toggleAddsettingCaratWeightDrawer()
        toast.success(data.message)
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

  /////////////////////// GET API ///////////////////////

  const getAllApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await SETTING_WEIGHT_GET_ALL(mbPagination)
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
  useEffect(() => {
    getAllApi(pagination)
  }, [])

  const handleChangePerPageRows = (perPageRows: number) => {
    getAllApi({ ...pagination, per_page_rows: perPageRows })
  }

  const handleOnPageChange = (page: number) => {
    getAllApi({ ...pagination, current_page: page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getAllApi({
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
      getAllApi({ ...pagination, current_page: 1, search_text: searchFilter })
    }, SEARCH_DELAY_TIME)
  }

  useEffect(() => {
    searchBusinessUser()
  }, [searchFilter])

  /////////////////////// EDIT API ///////////////////////

  const editApi = async (data: any) => {
    setIsLoader(true)
    const payload = {
      value: data.settingCaratWeightValue
    }
    try {
      const data = await SETTING_WEIGHT_EDIT(settingCaratWeightId, payload)

      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        toggleAddsettingCaratWeightDrawer()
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
      const data = await SETTING_WEIGHT_DELETE(settingCaratWeightId)

      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        setShowModel(!showModel)
        getAllApi(pagination)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }

  //////////////////// STATUS API ///////////////////////

  const statusApi = async (checked: boolean, row: any) => {
    try {
      const data = await SETTING_WEIGHT_STATUS(row.id)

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
      deleted: 'deleted',
      nameAction: permissions,
      deletedOnClick: deleteOnClickHandler
    },
    {
      width: 150,
      value: 'value',
      headerName: 'carat weight',
      field: 'value',
      text: 'text'
    },

    {
      width: 150,
      value: 'slug',
      headerName: 'slug',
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

  const onsubmit = (data: any) => {
    if (dialogTitle === 'Add') {
      addApi(data)
    } else {
      editApi(data)
    }
  }
  const { isDisabledAdd, isDisabledEdit, isDisabledView } = usePermissions(currentpath);

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='setting Carat Weight'></CardHeader>
          <Divider />
          <Box>
            <TCCTableHeader
              isButton
              value={searchFilter}
              onChange={(e: any) => setSearchFilter(e.target.value)}
              toggle={() => {
                setDialogTitle('Add')
                clearFormDataHandler()
                toggleAddsettingCaratWeightDrawer()
              }}
              ButtonName='Add setting Carat Weight'
              infoButton
              infotoggle={toggleEditorDrawer}
            />
          </Box>
          <TccDataTable
            isLoading={isLoadingNew}
            column={column}
            rows={result}
            handleSortChanges={handleChangeSortBy}
            pageSize={parseInt(pagination.per_page_rows.toString())}
            onChangepage={handleChangePerPageRows}
            rowCount={pagination.total_items}
            page={pagination.current_page - 1}
            onPageChange={handleOnPageChange}
            iconTitle='setting Carat Weight'
          />
        </Card>
      </Grid>
      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={toggleAddsettingCaratWeightDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: '60%' } } }}
      >
        <DrawerHeader
          title={`${dialogTitle} Setting Carat Weight`}
          onClick={() => {
            clearFormDataHandler()
            toggleAddsettingCaratWeightDrawer()
          }}
          tabBar
        />

        <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
          <form onSubmit={handleSubmit(onsubmit)}>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='settingCaratWeightValue'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    disabled={isDisabledEdit}
                    autoFocus
                    size='small'
                    value={settingCaratWeightValue}
                    label='setting Carat Weight value'
                    onChange={(e: any) => setSettingCaratWeightValue(e.target.value)}
                    error={Boolean(errors.settingCaratWeightValue)}
                    {...field}
                  />
                )}
              />
              {errors.settingCaratWeightValue && (
                <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>
              )}
            </FormControl>

            <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
              <WebButton isLoading={isLoader} variant='contained' sx={{ mr: 3 }} type='submit' disabled={isDisabledEdit}>

                {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

              </WebButton>
              <WebButton fontColor='black' variant='outlined' color='secondary' onClick={toggleAddsettingCaratWeightDrawer}>
                Cancel
              </WebButton>
            </Box>
          </form>
        </Box>
      </Drawer>
      <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={deleteApi} />
    </Grid>
  )
}

export default SettingCaratWeight

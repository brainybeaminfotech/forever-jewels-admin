import { useEffect, useRef, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'react-hot-toast'

// ** MUI Imports
import { Divider, CardHeader, Grid, Card, Drawer, Button, FormControl, TextField, FormHelperText } from '@mui/material'
import Box from '@mui/material/Box'

// ** ALL Imports
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { appErrors, SEARCH_DELAY_TIME, FIELD_REQUIRED } from 'src/AppConstants'
import { createPagination } from 'src/utils/sharedFunction'
import { ICommonPagination } from 'src/data/interface'
import { ADD_SHIPPING_CHARGE, DELETE_SHIPPING_CHARGE, EDIT_SHIPPING_CHARGE, GET_SHIPPING_CHARGE, STATUS_SHIPPING_CHARGE } from 'src/services/AdminServices'
import DeleteDataModel from 'src/customComponents/delete-model'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import WebButton from 'src/componets/Button'
import HelpButton from 'src/componets/HelpButton'
const ShippingModule = () => {

  // ** State's

  let timer: any;
  const [searchFilter, setSearchFilter] = useState('')
  const [showModel, setShowModel] = useState(false)
  const [drawerAction, setDrawerAction] = useState(false);
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [isLoadingNew, setIsLoadingNew] = useState(true)

  const [id, setId] = useState("")
  const [amount, setAmount] = useState("");
  const [minAmount, setMinAmount] = useState("");
  const [maxAmount, setMaxAmount] = useState("");
  const [minAmountError, setMinAmountError] = useState("");
  const [maxAmountError, setMaxAmountError] = useState("");
  const [getData, setGetData] = useState([]);
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" });
  const [isLoader, setIsLoader] = useState(false)
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // ** Drawer Action
  const toggleAddDrawer = () => {
    if (drawerAction) {
      clearFormData()
    }
    setDrawerAction(!drawerAction)
  }

  const defaultValues = {
    amount: '',
    max_amount: ''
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

  // ** Get API
  const getAllDataApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await GET_SHIPPING_CHARGE(mbPagination);
      if (data.code === 200 || data.code === "200") {
        setGetData(data.data.result);
        setPagination(data.data.pagination)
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

  const handleChangePerPageRows = (perPageRows: any) => {
    getAllDataApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleOnPageChange = (page: number) => {
    getAllDataApi({ ...pagination, current_page: page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getAllDataApi({ ...pagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })
  }
  const searchData = async () => {
    getAllDataApi({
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
        searchData();
      }, SEARCH_DELAY_TIME);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [searchFilter]);

  // ** Add API
  const addApi = async (data: any) => {
    setIsLoader(true)
    const payload = {
      "amount": parseInt(data.amount),
      "min_amount": parseInt(minAmount) || null,
      "max_amount": parseInt(maxAmount) || null,
    }
    try {
      const data = await ADD_SHIPPING_CHARGE(payload)
      if (data.code === 200 || data.code === "200") {
        toggleAddDrawer();
        clearFormData();
        toast.success(data.message)
        getAllDataApi(pagination)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
        position: "top-right"
      })
    } finally {
      setIsLoader(false)
    }

    return false
  }

  // ** Edit API
  const editApi = async (data: any) => {
    setIsLoader(true)
    const payload = {
      "amount": parseInt(data.amount),
      "min_amount": parseInt(minAmount) || null,
      "max_amount": parseInt(maxAmount) || null,
    }
    try {
      const data = await EDIT_SHIPPING_CHARGE(id, payload)
      if (data.code === 200 || data.code === "200") {
        toggleAddDrawer();
        clearFormData();
        toast.success(data.message)
        getAllDataApi(pagination)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
        position: "top-right"
      })
    } finally {
      setIsLoader(false)
    }

    return false
  }

  // ** Delete API
  const deleteApi = async () => {
    try {
      const data = await DELETE_SHIPPING_CHARGE(id);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setShowModel(!showModel)
        getAllDataApi(pagination)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
        position: "top-left"
      })
    }
  }

  // ** status API
  const statusApi = async (checked: boolean, row: any) => {
    try {
      const datas = await STATUS_SHIPPING_CHARGE(row.id)
      if (datas.code === 200 || datas.code === "200") {
        toast.success("Successfully updated")
        getAllDataApi(pagination)

        return true
      } else {
        return toast.error(datas.message)
      }
    } catch (error) {

      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  // ** Onsubmit handler
  const onSubmit = (data: any) => {
    if (dialogTitle === 'Add') {
      if (minAmount === "" && maxAmount === "") {
        setMinAmountError('Min Amount & Max amount Please fill at least one field.')
        setMaxAmountError('Min Amount & Max amount Please fill at least one field.')
      } else {
        if (!maxAmountError && !minAmountError) {
          addApi(data)
        }
      }
    } else {
      if (minAmount === "" && maxAmount === "") {
        setMinAmountError('Min Amount & Max amount Please fill at least one field.')
        setMaxAmountError('Min Amount & Max amount Please fill at least one field.')
      } else {
        if (!maxAmountError && !minAmountError) {
          editApi(data)
        }
      }
    }
  }

  const onHandleError = () => {
    if (minAmount === "" && maxAmount === "") {
      setMinAmountError('Min Amount & Max amount Please fill at least one field.')
      setMaxAmountError('Min Amount & Max amount Please fill at least one field.')
    }
  }

  // ** OnClick Handler
  const clearFormData = () => {
    reset()
    setMinAmount('')
    setMaxAmount('')
    setMaxAmountError('')
    setMinAmountError('')
  }
  const editOnClickHandler = (data: any) => {
    setValue("amount", data.amount)
    setMaxAmount(data.max_amount)
    setMinAmount(data.min_amount)
    setId(data.id)
    setDialogTitle('Edit')
    toggleAddDrawer()
  }
  const deleteOnclickHandler = (data: any) => {
    setId(data.id)
    setShowModel(!showModel)
  }
  const router = useRouter()
  const currentpath = router.pathname

  const permissions = GetPermissions(currentpath)

  // ** Table column render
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

      value: 'amount',
      headerName: 'amount',
      field: 'amount',
      text: 'text'
    },
    {
      width: 150,

      value: 'min_amount',
      headerName: 'min amount',
      field: 'min_amount',
      text: 'text'
    },
    {
      width: 150,

      value: 'max_amount',
      headerName: 'max amount',
      field: 'max_amount',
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

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='Shipping Charge'  action={<HelpButton href="https://tcc-web-document.vercel.app/docs/settings/shipping-charge" />}></CardHeader>
          <Divider />
          <Box>
            <TCCTableHeader isButton value={searchFilter}
              onChange={(e: any) => {
                setSearchFilter(e.target.value)
                if (e.target.value === "") {
                  getAllDataApi({
                    ...pagination,
                    current_page: 1,
                    search_text: e.target.value,
                  });
                }
              }}
              toggle={() => {
                setDialogTitle('Add')
                toggleAddDrawer()
                clearFormData()
              }}
              ButtonName='Add Shipping Charge'
              permissions={permissions}
            />
          </Box>
          <TccDataTable
            isLoading={isLoadingNew}
            column={column}
            rows={getData}
            handleSortChanges={handleChangeSortBy}
            pageSize={parseInt(pagination.per_page_rows.toString())}
            onChangepage={handleOnPageChange}
            rowCount={pagination.total_items}
            page={pagination.current_page - 1}
            onPageChange={handleChangePerPageRows}
            iconTitle='Shipping Charge'
          />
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
          title={`${dialogTitle} Shipping Charge`}
          onClick={() => {
            toggleAddDrawer()
            clearFormData()
          }}
          tabBar
        />
        <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='amount'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    autoFocus
                    size='small'
                    value={amount}
                    type='number'
                    label='Amount'
                    onChange={(e: any) => setAmount(e.target.value)}
                    error={Boolean(errors.amount)}
                    {...field}
                  />
                )}
              />
              {!amount && errors.amount && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            <TccInput
              sx={{ mb: 4 }}
              fullWidth
              autoFocus
              size='small'
              value={minAmount}
              type='number'
              label='Min Amount'
              onChange={(e: any) => {
                setMinAmount(e.target.value)
                if (maxAmount === '' && e.target.value !== '') {
                  setMaxAmountError('')
                  setMinAmountError('')
                } else if (maxAmount !== '' && e.target.value !== '') {
                  if (Number(e.target.value) >= Number(maxAmount)) {
                    if (maxAmount) {
                      setMaxAmountError('')
                      setMinAmountError('Min amount must be less than Max amount.')
                    }
                  } else {
                    setMaxAmountError('')
                    setMinAmountError('')
                  }
                } else if (maxAmount !== '' && e.target.value === '') {
                  setMaxAmountError('')
                  setMinAmountError('')
                } else {
                  setMaxAmountError("Min Amount & Max amount Please fill at least one field.")
                  setMinAmountError("Min Amount & Max amount Please fill at least one field.")
                }
              }}
              error={minAmountError ? true : false}
            />
            {minAmountError && <FormHelperText sx={{ color: 'error.main', mt: '-10px', mb: '10px' }}>{minAmountError}</FormHelperText>}
            <TccInput
              fullWidth
              autoFocus
              size='small'
              value={maxAmount}
              type='number'
              label='Max Amount'
              onChange={(e: any) => {
                setMaxAmount(e.target.value)
                if (minAmount === '' && e.target.value !== '') {
                  setMaxAmountError('')
                  setMinAmountError('')
                } else if (minAmount !== '' && e.target.value !== '') {
                  if (Number(minAmount) >= Number(e.target.value)) {
                    setMaxAmountError('')
                    setMinAmountError('Min amount must be less than Max amount.')
                  } else {
                    setMaxAmountError('')
                    setMinAmountError('')
                  }
                } else if (minAmount !== '' && e.target.value === '') {
                  setMaxAmountError('')
                  setMinAmountError('')
                }
                else {
                  setMaxAmountError("Min Amount & Max amount Please fill at least one field.")
                  setMinAmountError("Min Amount & Max amount Please fill at least one field.")
                }
              }}
              error={maxAmountError ? true : false}
            />
            {maxAmountError && <FormHelperText sx={{ color: 'error.main', mt: '10px' }}>{maxAmountError}</FormHelperText>}
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
              <WebButton isLoading={isLoader} variant='contained' sx={{ mr: 3 }} type="submit" onClick={onHandleError}>

                {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

              </WebButton>
              <WebButton fontColor='black' variant='outlined' color='secondary' onClick={() => {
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


export default ShippingModule

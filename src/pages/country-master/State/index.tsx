// ** MUI Imports
import { CardContent, Divider, CardHeader, Grid, Card, Drawer, Typography, IconButton, Button, SelectChangeEvent, FormControl, TextField, FormHelperText } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import Box, { BoxProps } from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import TccSelect from 'src/customComponents/Form-Elements/select'
import { Controller, useForm } from 'react-hook-form'
import { createPagination } from 'src/utils/sharedFunction'
import { STATE_DROPDOWN_LIST, STATE_ADD, STATE_DELETE, STATE_EDIT, STATE_GET_ALL, STATE_STATUS } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { appErrors, FIELD_REQUIRED, SEARCH_DELAY_TIME } from 'src/AppConstants'
import { ICommonPagination } from 'src/data/interface'
import DeleteDataModel from 'src/customComponents/delete-model'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import WebButton from 'src/componets/Button'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import CountryIcon from 'src/componets/Icons/Country'
import HelpButton from 'src/componets/HelpButton'
const State = () => {

  let timer: any;
  const [searchFilter, setSearchFilter] = useState()
  const [drawerAction, setDrawerAction] = useState(false)
  const [stateName, setStateName] = useState('')
  const [stateCode, setStateCode] = useState('')
  const [stateId, setStateId] = useState('')
  const [countryValue, setCountryValue] = useState<string>('')
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" })
  const [countryResult, setCountryResult] = useState([])
  const [result, setResult] = useState([])
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [showModel, setShowModel] = useState(false);
  const [isLoader, setIsLoader] = useState(false)
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // constant
  const defaultValues = {
    stateName: stateName,
    stateCode: stateCode,
    countryValue: countryValue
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

  // use effect
  useEffect(() => {
    countryGetAllApi();
  }, []);

  // function
  const toggleAddStateDrawer = () => setDrawerAction(!drawerAction)

  const handleChange = (event: SelectChangeEvent) => {
    setCountryValue(event.target.value as string)
  }

  const editOnClickHandler = async (data: any) => {
    setStateId(data.id);
    setValue("stateName", data.state_name)
    setValue("stateCode", data.state_code)
    setValue("countryValue", data.id_country)
    setDialogTitle('Edit');
    toggleAddStateDrawer();

  }

  const deleteOnClickHandler = async (data: any) => {
    setStateId(data.id)
    setShowModel(!showModel)
  }

  const clearFormDataHandler = () => {
    reset()
    setCountryValue('')
  }

  ////////////// COUNTRY DROPDOWN ////////////////
  const countryGetAllApi = async () => {
    try {
      const data = await STATE_DROPDOWN_LIST();
      if (data.code === 200 || data.code === "200") {
        setCountryResult(data.data)
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
    finally {
      setIsLoadingNew(false)
    }

    return false;
  }

  /////////////////////// ADD API ///////////////////////
  const addApi = async (data: any) => {
    setIsLoader(true)
    const payload = {
      "name": data.stateName,
      "code": data.stateCode,
      "country_id": data.countryValue,
    };
    try {
      const data = await STATE_ADD(payload);
      if (data.code === 200 || data.code === "200") {
        toggleAddStateDrawer();
        toast.success(data.message);
        clearFormDataHandler();
        getAllStateApi(pagination);
      } else {
        return toast.error(data.message, {
          position: "top-right"
        });
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
        position: "top-right"
      });
    } finally {
      setIsLoader(false)
    }

    return false;
  }

  const getAllStateApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await STATE_GET_ALL(mbPagination);
      if (data.code === 200 || data.code === "200") {
        setPagination(data.data.pagination)
        setResult(data.data.result)
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
    finally {
      setIsLoadingNew(false)
    }

    return false;
  }

  const handleChangePerPageRows = (perPageRows: any) => {
    getAllStateApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getAllStateApi({ ...pagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })
  }


  const searchBusinessUser = async () => {
    getAllStateApi({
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
      "name": data.stateName,
      "code": data.stateCode,
      "country_id": data.countryValue,
    };

    try {
      const data = await STATE_EDIT(stateId, payload);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        toggleAddStateDrawer();
        clearFormDataHandler();
        getAllStateApi(pagination);
      } else {
        return toast.error(data.message, {
          position: "top-right"
        });
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
        position: "top-right"
      });
    } finally {
      setIsLoader(false)
    }

    return false;
  }
  const toggleModel = (showdata: any) => {
    setShowModel(showdata)
  }

  /////////////////////// DELETE  API ///////////////////////
  const deleteApi = async () => {
    try {
      const data = await STATE_DELETE(stateId);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setShowModel(!showModel);
        getAllStateApi(pagination);
      } else {
        setShowModel(!showModel);

        return toast.error(data.message);
      }
    } catch (e: any) {
      setShowModel(!showModel);
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
  }

  //////////////////// STATUS API ///////////////////////
  const statusApi = async (checked: boolean, row: any) => {
    try {
      const data = await STATE_STATUS(row.id);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        getAllStateApi(pagination);

      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
  }
  const onSubmit = (data: any) => {
    if (dialogTitle === 'Add') {
      addApi(data)
    } else {
      editApi(data)
    }
  }
  const router = useRouter()
  const currentpath = router.pathname

  const permissions = GetPermissions(currentpath)
  const column = [
    {
      width: 100,
      headerName: 'Action',
      field: 'action',
      edit: "edit",
      editOnClick: editOnClickHandler,
      deleted: 'deleted',
      nameAction: permissions,
      deletedOnClick: deleteOnClickHandler,
    },
    {
      width: 150,
      value: 'state_name',
      headerName: 'state name',
      field: 'state_name',
      text: 'text'
    },
    {
      width: 150,
      value: 'state_code',
      headerName: 'state code',
      field: 'state_code',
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
      SwitchonChange: statusApi,
    },

  ]

  return (
    <Grid container spacing={0}>
      <Grid item xs={12}>
      <CardHeader
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <CountryIcon />
            <span>State Master</span>
          </Box>
        }
        action={<HelpButton href="https://tcc-web-document.vercel.app/docs/location-master/location-state" />}
      />
        <Card>
          <CardHeader title='State'></CardHeader>
          <Divider />
          <Box>
            <TCCTableHeader isButton value={searchFilter}
              onChange={(e: any) => {
                setSearchFilter(e.target.value)
                if (e?.target?.value === "") {
                  getAllStateApi({
                    ...pagination,
                    current_page: 1,
                    search_text: e.target.value,
                  });
                }
              }}
              toggle={() => {
                setDialogTitle('Add')
                clearFormDataHandler()
                toggleAddStateDrawer()
              }}
              permissions={permissions}

              ButtonName='Add State'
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
            iconTitle='State'
          />
        </Card>
      </Grid>
      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={() => {
          clearFormDataHandler()
          toggleAddStateDrawer()
        }}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: '60%' } } }}
      >
        <DrawerHeader
          title={`${dialogTitle} State`}
          onClick={() => {
            clearFormDataHandler()
            toggleAddStateDrawer()
          }}
          tabBar
        />

        <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>

          <form onSubmit={handleSubmit(onSubmit)}>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='stateName'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    autoFocus
                    size='small'
                    value={stateName}
                    label='State Name'
                    onChange={(e: any) => setStateName(e.target.value)}
                    error={Boolean(errors.stateName)}
                    {...field}
                  />
                )}
              />
              {errors.stateName && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='stateCode'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    autoFocus
                    size='small'
                    value={stateCode}
                    label='State Code'
                    onChange={(e: any) => setStateCode(e.target.value)}
                    error={Boolean(errors.stateCode)}
                    {...field}
                  />
                )}
              />
              {errors.stateCode && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='countryValue'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccSelect
                    fullWidth
                    inputLabel="Select Country"
                    label='Select Country'
                    value={countryValue}
                    id='controlled-select'
                    onChange={handleChange}
                    title='country_name'
                    Options={countryResult}
                    error={Boolean(errors.countryValue)}
                    {...field}
                  />
                )}
              />
              {errors.countryValue && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
              <WebButton isLoading={isLoader} variant='contained' sx={{ mr: 3 }} type='submit'>


                {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

              </WebButton>
              <WebButton fontColor='black' variant='outlined' color='secondary' onClick={toggleAddStateDrawer}>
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

export default State

// ** MUI Imports
import { CardContent, Divider, CardHeader, Grid, Card, Drawer, Typography, IconButton, Button, FormControl, TextField, FormHelperText } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import Box, { BoxProps } from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { COUNTRY_ADD, COUNTRY_DELETE, COUNTRY_EDIT, COUNTRY_GET_ALL, COUNTRY_STATUS } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { appErrors, FIELD_REQUIRED, SEARCH_DELAY_TIME } from 'src/AppConstants'
import { ICommonPagination } from 'src/data/interface'
import { createPagination } from 'src/utils/sharedFunction'
import { Controller, useForm } from 'react-hook-form'
import DeleteDataModel from 'src/customComponents/delete-model'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import WebButton from 'src/componets/Button'
import CountryIcon from 'src/componets/Icons/Country'
import HelpButton from 'src/componets/HelpButton'

const Country = () => {

  let timer: any;
  const [searchFilter, setSearchFilter] = useState()
  const [drawerAction, setDrawerAction] = useState(false)
  const [countryName, setCountryName] = useState("")
  const [countryCode, setCountryCode] = useState("")
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" })
  const [result, setResult] = useState([])
  const [countryId, setCountryId] = useState("")
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [showModel, setShowModel] = useState(false);
  const [isLoader, setIsLoader] = useState(false)
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const toggleAddCountryDrawer = () => setDrawerAction(!drawerAction)

  const defaultValues = {
    countryName: "",
    countryCode: "",
    isoCountryCode: ""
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
    setValue("countryName", data.country_name)
    setValue("countryCode", data.country_code)
    setValue("isoCountryCode", data.iso_country_code || "")
    setDialogTitle('Edit');
    toggleAddCountryDrawer();
    setCountryId(data.id);
  }

  const deleteOnClickHandler = async (data: any) => {
    setCountryId(data.id)
    setShowModel(!showModel)
  }

  const clearFormDataHandler = () => {
    reset({
      countryName: "",
      countryCode: "",
      isoCountryCode: ""
    })
  }

  /////////////////////// ADD API ///////////////////////

  const addApi = async (data: any) => {
    setIsLoader(true)

    const payload = {
      "name": data.countryName,
      "code": data.countryCode,
      "iso_country_code": data.isoCountryCode,
    };
    try {
      const data = await COUNTRY_ADD(payload);
      if (data.code === 200 || data.code === "200") {
        toggleAddCountryDrawer();
        toast.success(data.message);
        clearFormDataHandler();
        getAllApi(pagination);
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

  /////////////////////// GET ALL API ///////////////////////

  const getAllApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await COUNTRY_GET_ALL(mbPagination);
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
    getAllApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getAllApi({ ...pagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })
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
      "name": data.countryName,
      "code": data.countryCode,
      "iso_country_code": data.isoCountryCode,
    };
    try {
      const data = await COUNTRY_EDIT(countryId, payload);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        toggleAddCountryDrawer();
        clearFormDataHandler();
        getAllApi(pagination);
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

  /////////////////////// DELETE  API ///////////////////////

  const toggleModel = (showdata: any) => {
    setShowModel(showdata)
  }

  const deleteApi = async () => {
    try {
      const data = await COUNTRY_DELETE(countryId);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setShowModel(!showModel);
        getAllApi(pagination);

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
      const data = await COUNTRY_STATUS(row.id);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        getAllApi(pagination);

      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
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
      value: 'country_name',
      headerName: 'country name',
      field: 'country_name',
      text: 'text'
    },
    {
      width: 150,
      value: 'country_code',
      headerName: 'country code',
      field: 'country_code',
      text: 'text'
    },
    {
      width: 150,
      value: 'iso_country_code',
      headerName: 'Country iso code',
      field: 'iso_country_code',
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

  const onSubmit = (data: any) => {
    if (dialogTitle === 'Add') {
      addApi(data)
    } else {
      editApi(data)
    }
  }

  return (
    <Grid container spacing={0}>
    
      <Grid item xs={12}>
      <CardHeader
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <CountryIcon />
            <span>Country Master</span>
          </Box>
        }
        action={<HelpButton href="https://tcc-web-document.vercel.app/docs/location-master/location-country" />}
      />
        <Card>
          <CardHeader title='Country'></CardHeader>
          <Divider />
          <Box>
            <TCCTableHeader isButton value={searchFilter}
              onChange={(e: any) => {
                setSearchFilter(e.target.value)
                if (e?.target?.value === "") {
                  getAllApi({
                    ...pagination,
                    current_page: 1,
                    search_text: e.target.value,
                  });
                }
              }}
              toggle={() => {
                setDialogTitle('Add')
                clearFormDataHandler()
                toggleAddCountryDrawer()
              }}
              permissions={permissions}

              ButtonName='Add Country'
            />

          </Box>
          <Box sx={{ width: '100%' }}>
            <TccDataTable
              isLoading={isLoadingNew}
              column={column}
              rows={result}
              handleSortChanges={handleChangeSortBy}
              pageSize={parseInt(pagination.per_page_rows.toString())}
              rowCount={pagination.total_items}
              page={pagination.current_page - 1}
              onPageChange={handleChangePerPageRows}
              iconTitle='Country'
            />
          </Box>
        </Card>
      </Grid>
      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={() => {
          clearFormDataHandler()
          toggleAddCountryDrawer()
          clearFormDataHandler()
        }}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: '60%' } } }}
      >
        <DrawerHeader
          title={`${dialogTitle} Country`}
          onClick={() => {
            clearFormDataHandler()
            toggleAddCountryDrawer()
            clearFormDataHandler()
          }}
          tabBar
        />

        <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='countryName'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    autoFocus
                    size='small'
                    value={countryName}
                    label='Country Name'
                    onChange={(e: any) => setCountryName(e.target.value)}
                    error={Boolean(errors.countryName)}
                    {...field}
                  />
                )}
              />
              {errors.countryName && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='countryCode'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    autoFocus
                    size='small'
                    label='Country Code'
                    value={countryCode}
                    onChange={(e: any) => setCountryCode(e.target.value)}
                    error={Boolean(errors.countryCode)}
                    {...field}
                  />
                )}
              />
              {errors.countryCode && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='isoCountryCode'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    size='small'
                    label='Country ISO Code'
                    error={Boolean(errors.isoCountryCode)}
                    {...field}
                  />
                )}
              />
              {errors.isoCountryCode && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>

            <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
              <WebButton isLoading={isLoader} variant='contained' sx={{ mr: 3 }} type="submit">

                {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

              </WebButton>
              <WebButton fontColor='black' variant='outlined' color='secondary' onClick={() => {
                clearFormDataHandler()
                toggleAddCountryDrawer()
              }}>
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

export default Country

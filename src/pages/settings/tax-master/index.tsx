import { Divider, CardHeader, Grid, Card, Drawer, Button, FormControl, TextField, FormHelperText } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import Box, { BoxProps } from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { Controller, useForm } from 'react-hook-form'
import { appErrors, FIELD_REQUIRED, SEARCH_DELAY_TIME } from 'src/AppConstants'
import { createPagination } from 'src/utils/sharedFunction'
import { TAX_ADD, TAX_DELETE, TAX_EDIT, TAX_GET_ALL, TAX_STATUS } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { ICommonPagination } from 'src/data/interface'
import DeleteDataModel from 'src/customComponents/delete-model'
import * as yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import WebButton from 'src/componets/Button'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import TaxMaster from 'src/componets/Icons/TaxMaster'
import HelpButton from 'src/componets/HelpButton'

const schema = yup.object().shape({
  name: yup.string().required("This Field is required"),
  rate: yup.number()
    .min(0, "Tax rate must be at least 0%")
    .max(100, "Tax rate cannot exceed 100%")
    .required("Tax rate is required")
    .typeError("Tax rate must be a valid number")
})

const Taxs = () => {

  let timer: any;
  const [searchFilter, setSearchFilter] = useState()
  const [drawerAction, setDrawerAction] = useState(false)
  const [name, setName] = useState('')
  const [rate, setRate] = useState('')
  const [id, setId] = useState('');
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" })
  const [result, setResult] = useState([])
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [showModel, setShowModel] = useState(false);
  const [isLoader, setIsLoader] = useState(false)
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const toggleAddTaxDrawer = () => setDrawerAction(!drawerAction)

  const defaultValues = {
    name: name,
    rate: rate,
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

  const editOnClickHandler = async (data: any) => {
    setValue("name", data.name)
    setValue("rate", data.rate)
    setDialogTitle('Edit');
    toggleAddTaxDrawer();
    setId(data.id);
  }

  const deleteOnClickHandler = async (data: any) => {
    setId(data.id)
    setShowModel(!showModel)
  }

  const clearFormDataHandler = () => {
    reset()
  }

  /////////////////////// ADD API ///////////////////////

  const taxAddApi = async (data: any) => {
    setIsLoader(true)
    const payload = {
      "name": data.name,
      "rate": data.rate,
    };

    try {
      const data = await TAX_ADD(payload);
      if (data.code === 200 || data.code === "200") {
        toggleAddTaxDrawer();
        toast.success(data.message);
        clearFormDataHandler();
        taxGetallApi(pagination);
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    } finally {
      setIsLoader(false)
    }

    return false;
  }

  /////////////////////// GET API ///////////////////////

  const taxGetallApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await TAX_GET_ALL(mbPagination);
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
    taxGetallApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    taxGetallApi({ ...pagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })
  }
  const searchBusinessUser = async () => {
    taxGetallApi({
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

  const taxEditApi = async (data: any) => {
    setIsLoader(true)
    const payload = {
      "name": data.name,
      "rate": data.rate,
    };

    try {
      const data = await TAX_EDIT(id, payload);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        toggleAddTaxDrawer();
        clearFormDataHandler();
        taxGetallApi(pagination);
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    } finally {
      setIsLoader(false)
    }

    return false;
  }

  /////////////////////// DELETE  API ///////////////////////

  const toggleModel = (showdata: any) => {
    setShowModel(showdata)
  }

  const taxDeleteApi = async () => {

    try {
      const data = await TAX_DELETE(id);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setShowModel(!showModel);
        taxGetallApi(pagination);
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
  }

  //////////////////// STATUS API ///////////////////////

  const taxStatusApi = async (checked: boolean, row: any) => {
    try {
      const data = await TAX_STATUS(row.id);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        taxGetallApi(pagination);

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
      width: 180,

      value: 'name',
      headerName: 'name',
      field: 'name',
      text: 'text'
    },
    {
      width: 180,
      value: 'rate',
      headerName: 'rate (%)',
      field: 'rate',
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
      SwitchonChange: taxStatusApi

    },

  ]

  const onSubmit = (data: any) => {
    if (dialogTitle === 'Add') {
      taxAddApi(data)
    } else {
      taxEditApi(data)
    }
  }

  return (
    <Grid container spacing={0}>
      <Grid item xs={12}>
      <CardHeader
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <TaxMaster />
            <span>Tax Master</span>
          </Box>
        }
        action={<HelpButton href="https://tcc-web-document.vercel.app/docs/settings/tax-master" />}
      />
        <Card>
          <Box>
            <TCCTableHeader isButton value={searchFilter}
              onChange={(e: any) => {
                setSearchFilter(e.target.value)
                if (e.target.value === "") {
                  taxGetallApi({
                    ...pagination,
                    current_page: 1,
                    search_text: e.target.value,
                  });
                }
              }}
              toggle={() => {
                setDialogTitle('Add')
                toggleAddTaxDrawer()
                clearFormDataHandler();
              }}
              ButtonName='Add Tax'
              permissions={permissions}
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
              iconTitle='Tax'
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
          toggleAddTaxDrawer()
        }}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: '60%' } } }}
      >
        <DrawerHeader
          title={`${dialogTitle} Tax`}
          onClick={() => {
            clearFormDataHandler()
            toggleAddTaxDrawer()
          }}
          tabBar
        />

        <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='name'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    autoFocus
                    size='small'
                    value={name}
                    label='Tax name'
                    onChange={(e: any) => setName(e.target.value)}
                    error={Boolean(errors.name)}
                    {...field}
                  />
                )}
              />
              {errors.name && <FormHelperText sx={{ color: 'error.main' }}>{errors?.name?.message}</FormHelperText>}
            </FormControl>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='rate'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    autoFocus
                    size='small'
                    value={rate}
                    label='Rate (%)'
                    onChange={(e: any) => setRate(e.target.value)}
                    error={Boolean(errors.rate)}
                    {...field}
                  />
                )}
              />
              {errors.rate && <FormHelperText sx={{ color: 'error.main' }}>{errors?.rate?.message}</FormHelperText>}
            </FormControl>
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
              <WebButton isLoading={isLoader} variant='contained' sx={{ mr: 3 }} type="submit">

                {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

              </WebButton>
              <WebButton fontColor='black' variant='outlined' color='secondary' onClick={toggleAddTaxDrawer}>
                Cancel
              </WebButton>
            </Box>
          </form>
        </Box>
      </Drawer>
      <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={taxDeleteApi} />
    </Grid>
  )
}

export default Taxs

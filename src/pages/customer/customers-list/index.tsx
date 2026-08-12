// ** MUI Imports
import { CardHeader, Grid, Card, Drawer, FormControl, TextField, FormHelperText } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import Box from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import Router from 'next/router'
import { Controller, useForm } from 'react-hook-form'
import { appErrors, FIELD_REQUIRED, SEARCH_DELAY_TIME } from 'src/AppConstants'
import { COUNTRY_GET_ALL, CUSTOMER_ADD, CUSTOMER_DELETE, CUSTOMER_EDIT, CUSTOMER_GET_ALL, CUSTOMER_STATUS, GET_ALL_CUSTOMER_COUNTRY } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { ICommonPagination } from 'src/data/interface'
import { createPagination } from 'src/utils/sharedFunction'
import DeleteDataModel from 'src/customComponents/delete-model'
import countryCodes from "country-codes-list";
import SingleImageUpload from 'src/customComponents/Form-Elements/file-upload/single-image-upload'
import * as yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import WebButton from 'src/componets/Button'
import CustomersIcon from 'src/componets/Icons/Customers'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import TCCAutoComplete from 'src/customComponents/Form-Elements/auto-complete'
import { Label12SemiBold } from 'src/componets/typography'
import { imageMsg } from 'src/data/enum'
import HelpButton from 'src/componets/HelpButton'
const Customers = () => {

  let timer: any;
  const [searchFilter, setSearchFilter] = useState()
  const [drawerAction, setDrawerAction] = useState(false)
  const [customersName, setCustomersName] = useState('')
  const [customersId, setCustomersId] = useState('')
  const [customersEmail, setCustomersEmail] = useState('')
  const [customersPhone, setCustomersPhone] = useState('')
  const [customersPassword, setCustomersPassword] = useState('')
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" })
  const [result, setResult] = useState([])
  const [imageFile, setImageFile] = useState<string>()
  const [countryValue, setCountryValue] = useState<string>('')
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [removeimage, setRemoveImage] = useState("0")
  const [showModel, setShowModel] = useState(false);
  const [imageShow, setImageShow] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isDeletedImage, setIsDeletedImage] = useState("0")
  const [isLoader, setIsLoader] = useState(false)
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const [countryResult, setCountryResult] = useState([])
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const country = countryCodes
    .all()
    .map((e) => `${e.countryNameEn} (+${e.countryCallingCode})`)
    .sort();

  const getCountryList = async () => {
    try {
      const data = await GET_ALL_CUSTOMER_COUNTRY({ no_pagination: 1 });
      if (data.code === 200 || data.code === "200") {
        const countryList = data.data?.map((item: any) => ({
          id: item.id,
          name: `${item.country_name} (${item.country_code})`
        })) || [];
        setCountryResult(countryList)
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
  useEffect(() => {
    getCountryList();
  }, []);

  const toggleAddCustomersDrawer = () => {
    if (drawerAction == false) {
      setRemoveImage("1")
    } else {
      clearFormDataHandler()
      setRemoveImage("0")
    }
    setDrawerAction(!drawerAction)
  }
  const viewUserDetails = (data: any) => {
    Router.push({ pathname: "/customer/customers-details", query: { id: data.id } })
  }

  // const editUserDetails = () => {
  //   setDialogTitle('Edit')
  //   toggleAddCustomersDrawer()
  // }

  const schema = yup.object().shape({
    customersEmail: yup.string().email('Must be a valid email').required('Email is required'),
    customersPassword: yup.string()
      .min(8, 'Password must be at least 8 characters')
      .matches(/[a-z]/, 'Password must contain at least one lowercase letter')
      .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .matches(/[0-9]/, 'Password must contain at least one number')
      .matches(/[\W_]/, 'Password must contain at least one special character')
      .required('Password is required'),
    customersName: yup.string().required(`${FIELD_REQUIRED}`),
    countryValue: yup.string().required(`${FIELD_REQUIRED}`),
    customersPhone: yup.string().matches(/^\d*$/, 'Phone number can only contain digits').min(10, 'Please Enter 10 Digit Number')
      .required('Phone number is required'),
  });

  const editSchema = yup.object().shape({
    customersEmail: yup.string().email('Must be a valid email').required('Email is required'),
    customersName: yup.string().required(`${FIELD_REQUIRED}`),
    countryValue: yup.string().required(`${FIELD_REQUIRED}`),
    customersPhone: yup.string().matches(/^\d*$/, 'Phone number can only contain digits').min(10, 'Please Enter 10 Digit Number')
      .required('Phone number is required'),
  });

  const defaultValues = {
    customersName: '',
    customersEmail: '',
    customersPhone: '',
    customersPassword: '',
    countryValue: {},
  }

  const {
    control,
    watch,
    setValue,
    reset,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: yupResolver(dialogTitle === 'Add' ? schema : editSchema)
  })

  const handleChange = (event: any) => {
    setCountryValue(event as string)
  }
  const editOnClickHandler = async (data: any) => {
    if (data.image_path !== null) {
      setIsLoading(true)
    } else {
      setIsLoading(false)
    }
    setValue("customersName", data.full_name)
    setValue("customersEmail", data.email)
    setValue("customersPhone", data.mobile)
    setImageShow(data.image_path);
    setValue("countryValue", data.country_id)
    setDialogTitle('Edit');
    toggleAddCustomersDrawer();
    setCustomersId(data.id);
  }
  const deleteOnClickHandler = async (data: any) => {

    setCustomersId(data.id)
    setShowModel(!showModel)
  }
  const clearFormDataHandler = () => {
    reset()
    setImageShow("")
    setCountryValue('')
  }

  useEffect(() => {
    if (imageShow === null || imageShow === "") {
      setIsLoading(false)
    }
  }, [imageShow])

  useEffect(() => {
    if (imageFile?.length !== 0) {
      setIsDeletedImage("0")
    }
  }, [imageFile])

  /////////////////// ADD API //////////////////////

  const addApi = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    formData.append("image", imageFile || "")
    formData.append("full_name", data.customersName)
    formData.append("email", data.customersEmail)
    formData.append("password", data.customersPassword)
    formData.append("mobile", data.customersPhone)
    formData.append("country_id", data.countryValue)
    try {
      const data = await CUSTOMER_ADD(formData);
      if (data.code === 200 || data.code === "200") {
        toggleAddCustomersDrawer();
        toast.success(data.message);
        getAllApi(pagination);
        clearFormDataHandler();
      } else {
        return toast.error(data.data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    } finally {
      setIsLoader(false)
    }

    return false;
  }

  //////////////////////// GET API ////////////////////////

  const getAllApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await CUSTOMER_GET_ALL(mbPagination);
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

  ////////////////////////// EDIT API ////////////////////////////

  const editApi = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    { imageFile?.length !== 0 && imageShow !== "" && formData.append("image", imageFile || "") }
    formData.append("full_name", data.customersName)
    formData.append("email", data.customersEmail)
    formData.append("mobile", data.customersPhone)
    formData.append("id", customersId)
    formData.append("country_id", data.countryValue)
    formData.append("image_delete", isDeletedImage)
    try {
      const data = await CUSTOMER_EDIT(formData);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        toggleAddCustomersDrawer();
        clearFormDataHandler();
        getAllApi(pagination);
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

  ///////////////////// DELETE API //////////////////

  const toggleModel = (showdata: any) => {
    setShowModel(showdata)
  }

  const deleteApi = async () => {
    const payload = {
      "id": customersId,
    };
    try {
      const data = await CUSTOMER_DELETE(payload);

      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setShowModel(!showModel);
        getAllApi(pagination);
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
  }

  //////////////////// STATUS API //////////////////

  const statusApi = async (checked: boolean, row: any) => {
    const payload = {
      "id": row.id,
      "is_active": checked ? '1' : '0',
    };
    try {
      const data = await CUSTOMER_STATUS(payload);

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
      flex: 0.9,
      value: 'action',
      headerName: 'action',
      field: 'action',
      edit: 'edit',
      view: 'view',
      deleted: 'delete',
      viewOnClick: viewUserDetails,
      nameAction: permissions,
      editOnClick: editOnClickHandler,
      deletedOnClick: deleteOnClickHandler
    },
    {
      flex: 0.7,
      value: 'image_path',
      headerName: 'image',
      field: 'image_path',
      avatars: 'avatars'
    },
    {
      flex: 2,
      value: 'full_name',
      headerName: 'name',
      field: 'full_name',
      text: 'text'
    },
    {
      flex: 2,
      value: 'email',
      headerName: 'email',
      field: 'email',
      email: 'text'
    },
    {
      flex: 1,
      value: 'mobile',
      headerName: 'Phone No.',
      field: 'mobile',
      text: 'text'
    },
    {
      flex: 1,
      headerName: 'status',
      field: 'active',
      status: 'status',
      value: 'is_active',
    },
    {
      flex: 0.8,
      value: 'is_active',
      headerName: 'Status',
      field: 'is_active',
      switch: 'switch',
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

  return (
    <><CardHeader
      title={
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <CustomersIcon />
          <span>Customers List</span>
        </Box>
      }
      action={
        <HelpButton href="https://tcc-web-document.vercel.app/docs/customer-management/customer" />
      }
    />
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <Card>
            <TCCTableHeader isButton value={searchFilter}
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
                toggleAddCustomersDrawer()
                setDialogTitle('Add')
                setIsLoading(false)
                clearFormDataHandler()
              }}
              permissions={permissions}
              ButtonName='Add New Customers'
            />
            <Box sx={{ width: '100%' }}>
              <TccDataTable
                isLoading={isLoadingNew}
                column={column}
                rows={result}
                handleSortChanges={handleChangeSortBy}
                pageSize={parseInt(pagination?.per_page_rows?.toString())}
                rowCount={pagination?.total_items}
                page={pagination?.current_page - 1}
                onPageChange={handleChangePerPageRows}
                iconTitle={'Customers'}
              />
            </Box>
          </Card>
        </Grid>
        <Drawer
          open={drawerAction}
          anchor='right'
          variant='temporary'
          onClose={toggleAddCustomersDrawer}
          ModalProps={{ keepMounted: true }}
          sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: '60%' } } }}
        >
          <DrawerHeader
            title={`${dialogTitle} Customer`}
            onClick={() => {
              clearFormDataHandler()
              toggleAddCustomersDrawer()
            }}
            tabBar
          />
          <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
            <form onSubmit={handleSubmit(onSubmit)}>
              <FormControl fullWidth sx={{ mb: 4 }}>
                <Controller
                  name='customersName'
                  control={control}
                  rules={{ required: true }}
                  render={({ field }: any) => (
                    <TccInput
                      fullWidth
                      autoFocus
                      size='small'
                      value={customersName}
                      label='Name'
                      onChange={(e: any) => setCustomersName(e.target.value)}
                      error={Boolean(errors.customersName)}
                      {...field}
                    />
                  )}
                />
                {errors.customersName && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
              </FormControl>
              <FormControl fullWidth sx={{ mb: 4 }}>
                <Controller
                  name='customersEmail'
                  control={control}
                  rules={{ required: true }}
                  render={({ field }: any) => (
                    <TccInput
                      fullWidth
                      autoFocus
                      size='small'
                      value={customersEmail}
                      label='Email'
                      disabled={dialogTitle === "Edit" ? true : false}
                      onChange={(e: any) => setCustomersEmail(e.target.value)}
                      error={Boolean(errors.customersEmail)}
                      {...field}
                    />
                  )}
                />
                {errors.customersEmail && <FormHelperText sx={{ color: 'error.main' }}>{errors.customersEmail.message}</FormHelperText>}
              </FormControl>
              <FormControl fullWidth sx={{ mb: 4 }}>
                <Controller
                  name='customersPhone'
                  control={control}
                  rules={{ required: true }}
                  render={({ field }: any) => (
                    <TccInput
                      fullWidth
                      type='tel'
                      size='small'
                      value={customersPhone || ""}
                      inputProps={{ maxLength: 10 }}
                      label='Mobile No.'
                      onChange={(e: any) => setCustomersPhone(e.target.value)}
                      error={Boolean(errors.customersPhone)}
                      {...field}
                    />
                  )}
                />
                {errors.customersPhone && <FormHelperText sx={{ color: 'error.main' }}>{errors.customersPhone.message}</FormHelperText>}
              </FormControl>
              {dialogTitle === "Add" &&
                <FormControl fullWidth sx={{ mb: 4 }}>
                  <Controller
                    name='customersPassword'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }: any) => (
                      <TccInput
                        fullWidth
                        autoFocus
                        size='small'
                        value={customersPassword}
                        label='Password'
                        onChange={(e: any) => setCustomersPassword(e.target.value)}
                        error={Boolean(errors.customersPassword)}
                        {...field}
                      />
                    )}
                  />
                  {errors.customersPassword && <FormHelperText sx={{ color: 'error.main' }}>{errors.customersPassword.message}</FormHelperText>}
                </FormControl>
              }
              <FormControl fullWidth sx={{ mb: 4 }}>
                <InputFieldWrapper label="Select Country">
                  <Controller
                    name='countryValue'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }: any) => (
                      <TCCAutoComplete
                        fullWidth
                        error={Boolean(errors.countryValue)}
                        title='country_name'
                        value={
                          countryResult?.find((option: any) => parseInt(option.id) === parseInt(field.value)) || null
                        }
                        onChange={(_: any, newValue: any) => {
                          field.onChange(newValue ? newValue.id : '');
                        }}
                        getOptionLabel={(option: any) => option?.name || ''}
                        id="controllable-states-demo"
                        size='small'
                        options={countryResult}
                        renderInput={(params: any) => <TextField {...params} />}
                      />
                    )
                    }
                  />
                </InputFieldWrapper>
                {errors.countryValue && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
              </FormControl>
              <Label12SemiBold>
                Upload Image <span style={{ color: 'red' }}> *</span>
                <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                  ({`${imageMsg}: 500 x 500`})
                </span>
              </Label12SemiBold>
              <SingleImageUpload

                onDrop={(file: any) => {
                  setImageFile(file)
                }}

                setIsDeletedImage={setIsDeletedImage}
                setImageShow={setImageShow}
                imageFile={imageShow}
                error={undefined}
                required={false}
                isLoading={isLoading}
                removeimage={removeimage}
              />
              <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
                <WebButton isLoading={isLoader} variant='contained' sx={{ mr: 3 }} type="submit">

                  {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

                </WebButton>
                <WebButton fontColor='black' variant='outlined' color='secondary' onClick={toggleAddCustomersDrawer}>
                  Cancel
                </WebButton>
              </Box>
            </form>
          </Box>
        </Drawer>
        <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={deleteApi} />
      </Grid >
    </>
  )
}

export default Customers

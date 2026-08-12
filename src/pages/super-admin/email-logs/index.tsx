// ** MUI Imports
import { Divider, CardHeader, Grid, Card, Drawer, Button, FormControl, TextField, FormHelperText, SelectChangeEvent, Autocomplete, Switch, FormControlLabel, Modal, MenuItem, Avatar, Stack, Typography, RadioGroup, Radio, InputAdornment, IconButton, CardContent } from '@mui/material'
import { useContext, useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import Box from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { CONFIG_DROPDOWN_DATA, DIAMOND_SHAPE_ADD, DIAMOND_SHAPE_DELETE, DIAMOND_SHAPE_EDIT, DIAMOND_SHAPE_GET_ALL, DIAMOND_SHAPE_STATUS, GET_CLIENT_MANAGEMENT, GET_EMAIL_LOGS, PATCH_STATUS_CLIENT_MANAGEMENT, POST_CLIENT_MANAGE, POST_EDIT_CLIENT_MANAGE } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { appErrors, FIELD_REQUIRED, IMAGE_FIELD_REQUIRED, SEARCH_DELAY_TIME } from 'src/AppConstants'
import DeleteDataModel from 'src/customComponents/delete-model'
import { createPagination } from 'src/utils/sharedFunction'
import { ICommonAuditlogPagination, ICommonPagination } from 'src/data/interface'
import { Controller, useForm } from 'react-hook-form'
import TccSelect from 'src/customComponents/Form-Elements/select'
import { Info_Key } from 'src/data/enum'
import InfoSection from 'src/@core/components/common/info-drawer/info-drawer'
import SingleImageUpload from 'src/customComponents/Form-Elements/file-upload/single-image-upload'
import GetPermissions from 'src/services/GetPermissions'
import Router, { useRouter } from 'next/router'
import { usePermissions } from 'src/customComponents/IsDisabled'
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import TccInput from 'src/customComponents/Form-Elements/inputField'
import { H6 } from 'src/componets/typography'
import { GridCloseIcon } from '@mui/x-data-grid'
import { CompanyInfoContext } from 'src/context/company_info'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import { REQUIRED_ERROR } from 'src/utils/constant'
import { getWebSetting, replaceErrorString } from 'src/utils/helper'
import EyeOpen from 'src/componets/Icons/EyeOpen'
import EyeClose from 'src/componets/Icons/EyeClose'
import WebButton from 'src/componets/Button'
import { COLORS } from 'src/componets/consts'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { subMonths } from 'date-fns'
import moment from 'moment'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns'
import EmailPreviewModal from 'src/customComponents/email-model'
import { vi } from 'date-fns/locale'
import CustomDatePickerSingle from 'src/customComponents/Form-Elements/single-date-picker'
const DiamondShap = () => {
  const schema = yup.object().shape({
    companyName: yup.string().required(replaceErrorString('Company Name', REQUIRED_ERROR)),
    compnayKey: yup.string().required(replaceErrorString('Company Key', REQUIRED_ERROR)),
    dataBaseName: yup.string().required(replaceErrorString('Database Name', REQUIRED_ERROR)),
    dataBaseHost: yup.string().required(replaceErrorString('Database Host', REQUIRED_ERROR)),
    databasePort: yup.number()
      .typeError("Port number must be a number")
      .integer("Port number must be an integer")
      .min(1000, "Port number must be 4 Digit")
      .max(9999, "Port number must be 4 Digit"),
    dataBaseUserName: yup.string().required(replaceErrorString('Database Username', REQUIRED_ERROR)),
    dataBasePassword: yup.string().required(replaceErrorString('Database Password', REQUIRED_ERROR)),
    db_ssl_unauthorized: yup.boolean().required(replaceErrorString('SSL Unauthorized', REQUIRED_ERROR)),
    dataBaseType: yup.string().required(replaceErrorString('Database Type', REQUIRED_ERROR)),
  });

  // ---- Hook ----
  const { companyInfo } = useContext(CompanyInfoContext)
  const webSetting = getWebSetting();
  const [startDate, setStartDate] = useState<any>(subMonths(new Date(), 0).setDate(new Date().getDate() - 2))
  const [endDate, setEndDate] = useState<any>(new Date())


  let timer: any;
  const [isDataBaseUser, setIsDataBaseUser] = useState(true);
  const [searchFilter, setSearchFilter] = useState('')
  const [drawerAction, setDrawerAction] = useState(false)
  const [editorDrawerAction, setEditorDrawerAction] = useState(false)
  const [diamondName, setDiamondName] = useState('')
  const [diamondId, setDiamondId] = useState('')
  const [sortCode, setSortCode] = useState('')
  const [imageShow, setImageShow] = useState(null)
  const [removeimage, setRemoveImage] = useState("0")
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" })
  const [result, setResult] = useState([])
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [showModel, setShowModel] = useState(false);
  const [isLoading, setIsLoading] = useState(false)
  const [isLoader, setIsLoader] = useState(false)
  const [passwordShow, setPasswordShow] = useState(false)
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const [viewEmail, setViewEmail] = useState(false)
  const [openPicker, setOpenPicker] = useState<'start' | 'end' | null>(null);
  const [emailHtml, setEmailHtml] = useState("")
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const defaultValues = {
    companyName: "",
    compnayKey: "",
    dataBaseName: "",
    dataBaseHost: "",
    databasePort: "",
    dataBaseUserName: "",
    dataBasePassword: "",
    dataBaseType: "",
    db_ssl_unauthorized: false
  }

  const {
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues
  })

  const [companyKey, setCompanyKey] = useState("")
  const toggleAddDiamondDrawer = () => {
    if (drawerAction == false) {
      setRemoveImage("1")
    } else {
      clearFormDataHandler()
      setRemoveImage("0")
    }
    setDrawerAction(!drawerAction)
  }

  useEffect(() => {
    if (!drawerAction) {
      setImageShow(null)
    }
  }, [drawerAction])

  const toggleEditorDrawer = () => setEditorDrawerAction(!editorDrawerAction)

  const editOnClickHandler = async (data: any) => {
    setDialogTitle('Edit');
    setIsLoading(true)
    toggleAddDiamondDrawer();
    setDiamondId(data.id);
    setCompanyKey(data.company_key)
    setValue('companyName', data.company_name)
    setValue('compnayKey', data.company_key)
    setValue('dataBaseHost', data.db_host)
    setValue('dataBaseName', data.db_name)
    setValue('dataBasePassword', data.db_password)
    setValue('dataBaseUserName', data.db_user_name)
    setValue('dataBaseType', data.db_dialect)
    setValue('databasePort', data.db_port)
    setValue('db_ssl_unauthorized', data.db_ssl_unauthorized)
    setImageShow(data.image_path);
  }

  const deleteOnClickHandler = async (data: any) => {
    setDiamondId(data.id)
    setShowModel(!showModel)
  }
  const clearFormDataHandler = () => {
    reset()
  }

  /////////////////// ADD API //////////////////////
  const addApi = async (data: any) => {

    const payload = {
      company_name: data.companyName,
      company_key: data.compnayKey,
      db_name: data.dataBaseName,
      db_host: data.dataBaseHost,
      db_port: data.databasePort,
      db_user_name: data.dataBaseUserName,
      db_password: data.dataBasePassword,
      db_dialect: data.dataBaseType,
      db_ssl_unauthorized: data.db_ssl_unauthorized
    }

    setIsLoader(true)

    try {
      const response = await POST_CLIENT_MANAGE(payload);
      const data = response.data


      if (response.code === 200 || response.code === "200") {
        toggleAddDiamondDrawer();
        toast.success(response.message);
        getEmailLogs(pagination)
        clearFormDataHandler();
      }
      else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
        position: "top-right"
      });

    } finally {
      setIsLoader(false)
      setDrawerAction(false)
    }

    return false;
  }

  //////////////////////// GET API ////////////////////////


  const handleChangePerPageRows = (perPageRows: any) => {
    getEmailLogs({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1, start_date: (moment(startDate).format('ddd MMM DD YYYY')), end_date: (moment(endDate).format('ddd MMM DD YYYY')) })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getEmailLogs({ ...pagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort), start_date: (moment(startDate).format('ddd MMM DD YYYY')), end_date: (moment(endDate).format('ddd MMM DD YYYY')) })
  }

  const searchBusinessUser = async () => {
    getEmailLogs({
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

    formData.append("company_name", data.companyName)
    formData.append("company_key", data.compnayKey)
    formData.append("db_name", data.dataBaseName)
    formData.append("db_port", data.databasePort)
    formData.append("db_user_name", data.dataBaseUserName)
    formData.append("db_password", data.dataBasePassword)
    formData.append("db_dialect", data.dataBaseType)
    formData.append("db_host", data.dataBaseHost)
    formData.append("db_ssl_unauthorized", data.db_ssl_unauthorized)


    const payload = formData
    try {
      const data = await POST_EDIT_CLIENT_MANAGE(payload, companyKey);

      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        toggleAddDiamondDrawer();
        clearFormDataHandler();
        getEmailLogs(pagination)
      } else {

        return toast.error(data.message);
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

  ///////////////////// DELETE API //////////////////
  const toggleModel = (showdata: any) => {
    setShowModel(showdata)
  }

  const deleteApi = async () => {
    try {
      const data = await DIAMOND_SHAPE_DELETE(diamondId);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setShowModel(!showModel);
        getEmailLogs(pagination);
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

    try {
      const response = await PATCH_STATUS_CLIENT_MANAGEMENT(row.company_key);
      if (response.code === 200 || response === "200") {
        toast.success(response.message)
        getEmailLogs(pagination)

      }
      else {

        return toast.error(response.message)
      }

    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
  };

  const router = useRouter()
  const currentpath = router.pathname
  const permissions = GetPermissions(currentpath)
  const viewOnClickHandler = (data: any) => {
    setViewEmail(true)
    setEmailHtml(data.actual_body)
  }
  const column = [
    {
      width: 100,
      headerName: 'Action',
      field: 'action',
      view: "view",
      viewOnClick: viewOnClickHandler,


    },

    {
      width: 250,
      value: 'actual_subject',
      headerName: 'Email Subject',
      field: 'company_name',
      text: 'text'
    },
    {
      width: 250,
      value: 'to',
      headerName: 'Recipient',
      field: 'database_host',
      text: 'text',
      sortable: false

    },
    {
      width: 250,
      value: 'from',
      headerName: 'Sender',
      field: 'company_key',
      text: 'text'
    },
    {
      width: 250,
      value: 'updated_at',
      headerName: 'Date & Time',
      field: 'database_name',
      date: 'date',
      sortable: false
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

  const [open, setOpen] = useState(true);
  const getEmailLogs = async (mbPagination: ICommonAuditlogPagination) => {
    try {
      const response = await GET_EMAIL_LOGS(mbPagination);
      if (response.code === 200 || response.code === "200") {
        const data = response.data.result
        setPagination(response.data.pagination)

        setResult(data)

      }


    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
    finally {
      setIsLoadingNew(false)
    }
  }

  const searchEmailLogs = () => {
    getEmailLogs({ ...pagination, start_date: (moment(startDate).format('ddd MMM DD YYYY')), end_date: (moment(endDate).format('ddd MMM DD YYYY')), search_text: searchFilter });
  }
  const ClearDates = () => {
    setStartDate(null)
    setEndDate(null)
    getEmailLogs(pagination)
  }


  return (
    <Grid container spacing={6}>
      <LocalizationProvider dateAdapter={AdapterDateFns}>

        <Grid item sm={12}>
          <CardHeader title='Email Logs'></CardHeader>

          <Card>

            <Box
              sx={{
                mt: 4,
                display: 'flex',
                alignItems: 'center',
              }}
            >      <TCCTableHeader

                value={searchFilter}
                onChange={(e: any) => {
                  setSearchFilter(e.target.value)
                  if (e.target.value === "") {
                    getEmailLogs({
                      ...pagination,
                      current_page: 1,
                      search_text: e.target.value,
                    });
                  }
                }}
                toggle={() => {
                  setDialogTitle('Add')
                  setIsLoading(false)
                  toggleAddDiamondDrawer()
                  clearFormDataHandler()
                }}

                // permissions={permissions}
                ButtonName='Add New Client'
                infotoggle={() => {
                  toggleEditorDrawer()
                }}
              />
              <Box sx={{
                mb: 3, display: 'flex', alignItems: 'center', gap: 4,

              }} >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, mb: 3 }}>
                  <InputFieldWrapper label="Start Date">
                    <CustomDatePickerSingle
                      value={startDate}
                      onChange={setStartDate}
                      open={openPicker === 'start'}
                      onOpen={() => setOpenPicker('start')}
                      onClose={() => setOpenPicker(null)}
                    />
                  </InputFieldWrapper>

                  <InputFieldWrapper label="End Date">
                    <CustomDatePickerSingle
                      value={endDate}
                      onChange={setEndDate}
                      open={openPicker === 'end'}
                      onOpen={() => setOpenPicker('end')}
                      onClose={() => setOpenPicker(null)}
                    />
                  </InputFieldWrapper>
                </Box>

                <WebButton fontColor='black' variant="outlined" sx={{ height: 36, mt: 2 }} onClick={searchEmailLogs}>
                  Search
                </WebButton>
                <WebButton fontColor='black' variant="outlined" sx={{ height: 36, mt: 2 }} onClick={ClearDates}>
                  Clear Dates
                </WebButton>
              </Box>

            </Box>
            <TccDataTable
              isLoading={isLoadingNew}
              column={column}
              rows={result}
              pageSize={parseInt(pagination.per_page_rows.toString())}
              rowCount={pagination.total_items}
              page={pagination.current_page - 1}
              onPageChange={handleChangePerPageRows}
              iconTitle='Client Management'
            />
          </Card>
        </Grid>
        <Modal open={drawerAction} onClose={toggleAddDiamondDrawer}>
          <Box
            sx={{
              position: "absolute",
              top: "50%",
              left: "50%",
              transform: "translate(-50%, -50%)",
              bgcolor: "background.paper",
              borderRadius: 3,
              boxShadow: 24,
              overflow: "hidden",
            }}
          >
            {/* Header with avatars */}
            <Box
              sx={{
                background: "linear-gradient(to right,rgb(255, 255, 255),rgb(210, 247, 248),rgb(149, 238, 246))",
                textAlign: "center",
                py: 3,
                position: "relative",
              }}
            >
              <Box my="3">
                <img
                  height={60}
                  width={140}
                  src={`${webSetting?.image_base_url}${companyInfo?.dark_image_path}`}
                  alt='company_logo'
                />
              </Box>
              <GridCloseIcon
                onClick={toggleAddDiamondDrawer}
                sx={{
                  position: "absolute",
                  top: 10,
                  right: 10,
                  cursor: "pointer",
                  color: "black",
                }}
              />
            </Box>

            <Box sx={{ display: "flex", height: "100%" }}>
              {/* Sidebar Navigation */}
              {/* <Box sx={{ width: '30%', bgcolor: "#f5f5f5" }}>
              <Button fullWidth sx={{ textTransform: "none", color: isDataBaseUser ? "black" : "gray" }} onClick={() => setIsDataBaseUser(true)}>
                Same DataBase User
              </Button>
              <Button fullWidth sx={{ textTransform: "none", color: !isDataBaseUser ? "black" : "gray" }} onClick={() => setIsDataBaseUser(false)}>
                Different DataBase User
              </Button>
            </Box> */}

              <Divider orientation="vertical" flexItem />


              <Box sx={{ width: '70%', flexGrow: 1, p: 3 }}>


                <form onSubmit={handleSubmit(onSubmit)}>
                  <Grid container spacing={3}>
                    <Grid item sm={12} md={6}>
                      <FormControl fullWidth sx={{ mb: 2 }}>
                        <Controller
                          name="companyName"
                          control={control}
                          render={({ field }) => (
                            <InputFieldWrapper label='Company Name'>
                              <TextField
                                {...field}
                                fullWidth
                                disabled={dialogTitle === 'Edit'}
                                name="companyName"
                                size="small"
                                helperText={errors.companyName?.message}
                                error={!!errors.companyName}
                              />
                            </InputFieldWrapper>

                          )}
                        />
                      </FormControl>
                    </Grid>
                    <Grid item sm={12} md={6}>
                      <FormControl fullWidth sx={{ mb: 2 }}>
                        <Controller
                          name='compnayKey'
                          control={control}
                          rules={{ required: true }}
                          render={({ field }: any) => (
                            <InputFieldWrapper label='Company Key'>
                              <TextField
                                fullWidth
                                size='small'
                                disabled={dialogTitle === 'Edit'}
                                name='compnayKey'
                                value={diamondName}
                                onChange={(e: any) => setDiamondName(e.target.value)}
                                error={!!errors.compnayKey}
                                helperText={errors.compnayKey?.message}
                                {...field}
                              />
                            </InputFieldWrapper>
                          )}
                        />
                      </FormControl>
                    </Grid>
                    <Grid item sm={12} md={6}>
                      <FormControl fullWidth sx={{ mb: 2 }}>
                        <Controller
                          name='dataBaseName'
                          control={control}
                          rules={{ required: true }}
                          render={({ field }: any) => (
                            <InputFieldWrapper label='Database Name'>
                              <TextField
                                fullWidth
                                size='small'
                                name='dataBaseName'
                                value={diamondName}
                                onChange={(e: any) => setDiamondName(e.target.value)}
                                error={!!errors.dataBaseName}
                                helperText={errors.dataBaseName?.message}
                                {...field}
                              />
                            </InputFieldWrapper>
                          )}
                        />
                      </FormControl>
                    </Grid>
                    <Grid item sm={12} md={6}>
                      <FormControl fullWidth sx={{ mb: 2 }}>
                        <Controller
                          name='dataBaseHost'
                          control={control}
                          rules={{ required: true }}
                          render={({ field }: any) => (
                            <InputFieldWrapper label='Database Host'>
                              <TextField
                                fullWidth
                                size='small'
                                name='dataBaseHost'
                                value={diamondName}
                                onChange={(e: any) => setDiamondName(e.target.value)}
                                error={!!errors.dataBaseHost}
                                helperText={errors.dataBaseHost?.message}

                                {...field}
                              />
                            </InputFieldWrapper>
                          )}
                        />
                      </FormControl>
                    </Grid>
                    <Grid item sm={12} md={6}>
                      <FormControl fullWidth sx={{ mb: 2 }}>
                        <Controller
                          name='databasePort'
                          control={control}
                          rules={{ required: true }}
                          render={({ field }: any) => (
                            <InputFieldWrapper label='Database Port'>
                              <TextField
                                fullWidth
                                size='small'
                                type='number'
                                name='databasePort'
                                value={diamondName}
                                onChange={(e: any) => setDiamondName(e.target.value)}
                                error={!!errors.databasePort}
                                helperText={errors.databasePort?.message}
                                {...field}
                              />
                            </InputFieldWrapper>
                          )}
                        />
                      </FormControl>
                    </Grid>

                    <Grid item sm={12} md={6}>
                      <FormControl fullWidth sx={{ mb: 2 }}>
                        <Controller
                          name='dataBaseUserName'
                          control={control}
                          rules={{ required: true }}
                          render={({ field }: any) => (
                            <InputFieldWrapper label='Database Username'>
                              <TextField

                                fullWidth
                                size='small'
                                name='dataBaseUserName'
                                value={diamondName}
                                helperText={errors.dataBaseUserName?.message}
                                onChange={(e: any) => setDiamondName(e.target.value)}
                                error={!!errors.dataBaseHost}
                                {...field}
                              />
                            </InputFieldWrapper>
                          )}
                        />
                      </FormControl>

                    </Grid>
                    <Grid item sm={12} md={6}>
                      <FormControl fullWidth sx={{ mb: 2 }}>
                        <Controller
                          name='dataBasePassword'
                          control={control}
                          rules={{ required: true }}
                          render={({ field }: any) => (
                            <InputFieldWrapper label='Database Password'>
                              <TextField
                                fullWidth
                                size='small'
                                type={passwordShow ? 'text' : 'password'}
                                helperText={errors.dataBasePassword?.message}
                                name='dataBaseHostName'
                                value={diamondName}
                                onChange={(e: any) => setDiamondName(e.target.value)}
                                error={!!errors.dataBasePassword}
                                {...field}
                                InputProps={{
                                  endAdornment: (
                                    <InputAdornment position="end">
                                      <IconButton
                                        onClick={() => setPasswordShow(prev => !prev)}
                                        edge="end"
                                      >
                                        {passwordShow ? <EyeClose /> : <EyeOpen />}
                                      </IconButton>
                                    </InputAdornment>
                                  ),
                                }}
                              />
                            </InputFieldWrapper>
                          )}
                        />
                      </FormControl>
                    </Grid>
                    <Grid item sm={12} md={6}>
                      <FormControl fullWidth sx={{ mb: 2 }}>
                        <Controller
                          name='dataBaseType'
                          control={control}
                          rules={{ required: true }}
                          render={({ field }: any) => (
                            <InputFieldWrapper label='Database Type'>
                              <TextField
                                fullWidth
                                size='small'
                                name='dataBaseType'
                                value={diamondName}
                                helperText={errors.dataBaseType?.message}
                                onChange={(e: any) => setDiamondName(e.target.value)}
                                error={!!errors.dataBaseType}
                                {...field}


                              />
                            </InputFieldWrapper>
                          )}
                        />
                      </FormControl>
                    </Grid>
                    <Grid item sm={12} md={6}>
                      <FormControl fullWidth sx={{ mb: 2 }}>
                        <InputFieldWrapper label='Do you want database ssl unauthorized'>
                          <Controller
                            name='db_ssl_unauthorized'
                            control={control}
                            render={({ field }) => (
                              <RadioGroup {...field} row>
                                <FormControlLabel value={true} control={<Radio />} label="Yes" />
                                <FormControlLabel value={false} control={<Radio />} label="No" />
                              </RadioGroup>
                            )}
                          />
                        </InputFieldWrapper>
                      </FormControl>
                    </Grid>

                  </Grid>
                  <Stack direction="row" justifyContent="flex-end" mt={2}>
                    <WebButton
                      variant="contained"
                      type='submit'
                      fontColor={COLORS.white}
                    >
                      Save
                    </WebButton>
                  </Stack>
                </form>

              </Box>
            </Box>
          </Box>
        </Modal>
        <InfoSection
          onsubmit={onInfoSubmit}
          info_key={Info_Key.Shape_master}
          drawerTitle="Diamond Shape Info"
          drawerToggle={() => toggleEditorDrawer()}
          drawerACtion={editorDrawerAction} />
        <EmailPreviewModal
          open={viewEmail}
          onClose={() => setViewEmail(false)}
          htmlContent={emailHtml}
        />
      </LocalizationProvider>

    </Grid >
  )
}


export default DiamondShap

// ** MUI Imports
import { Divider, CardHeader, Grid, Card, Drawer, Button, FormControl, TextField, FormHelperText, SelectChangeEvent, Autocomplete, Switch, FormControlLabel, Modal, MenuItem, Avatar, Stack, Typography, RadioGroup, Radio, InputAdornment, IconButton } from '@mui/material'
import { useContext, useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import Box from '@mui/material/Box'
import { DIAMOND_SHAPE_DELETE, DIAMOND_SHAPE_EDIT, DIAMOND_SHAPE_GET_ALL, DIAMOND_SHAPE_STATUS, GET_CLIENT_MANAGEMENT, PATCH_STATUS_CLIENT_MANAGEMENT, POST_CLIENT_MANAGE, POST_EDIT_CLIENT_MANAGE, SUBSCRIPTION_PLAN_GET_ALL } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { appErrors, encryptResponesData, FIELD_REQUIRED, IMAGE_FIELD_REQUIRED, SEARCH_DELAY_TIME } from 'src/AppConstants'
import DeleteDataModel from 'src/customComponents/delete-model'
import { createPagination } from 'src/utils/sharedFunction'
import { ICommonPagination } from 'src/data/interface'
import { Controller, useForm } from 'react-hook-form'
import { CONFIGURATOR_MODULE_OPTIONS, Info_Key, SubscriptionModules, WEBSITE_TEMPLATE_OPTIONS } from 'src/data/enum'
import TCCAutoComplete from 'src/customComponents/Form-Elements/auto-complete'
import InfoSection from 'src/@core/components/common/info-drawer/info-drawer'
import GetPermissions from 'src/services/GetPermissions'
import Router, { useRouter } from 'next/router'
import { usePermissions } from 'src/customComponents/IsDisabled'
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { GridCloseIcon } from '@mui/x-data-grid'
import { CompanyInfoContext } from 'src/context/company_info'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import { REQUIRED_ERROR } from 'src/utils/constant'
import { encryptCompanyKey, getWebSetting, replaceErrorString } from 'src/utils/helper'
import EyeOpen from 'src/componets/Icons/EyeOpen'
import EyeClose from 'src/componets/Icons/EyeClose'
import WebButton from 'src/componets/Button'
import { COLORS } from 'src/componets/consts'
import InitializeDataSection, { IInitializeDataErrors, IInitializeDataValue, INITIALIZE_DATA_DEFAULT, validateInitializeData } from 'src/customComponents/initialize-data'

// ** Maps a Plan's affected_modules (SubscriptionModules enum) to the
// Configurator modules chip values used by InitializeDataSection.
const PLAN_MODULE_TO_CONFIGURATOR_VALUE: Record<number, string> = {
  [SubscriptionModules.ConfigRingProduct]: 'ring-configurator',
  [SubscriptionModules.ThreeStoneConfigProduct]: 'three-stone',
  [SubscriptionModules.EternityProduct]: 'eternity-band',
  [SubscriptionModules.BraceletConfigurator]: 'bracelete',
  [SubscriptionModules.StudConfigurator]: 'stud-configurator',
  [SubscriptionModules.PendantConfigurator]: 'pendant-configurator'
}

const DiamondShap = () => {
  const schema = yup.object().shape({
    companyName: yup.string().required(replaceErrorString('Company Name', REQUIRED_ERROR)),
    compnayKey: yup.string().required(replaceErrorString('Company Key', REQUIRED_ERROR)),
    clientEmail: yup
      .string()
      .email('Please enter a valid email address')
      .required(replaceErrorString('Email', REQUIRED_ERROR)),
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
  const [plans, setPlans] = useState<any[]>([])
  const [selectedPlans, setSelectedPlans] = useState<any[]>([])
  const [planError, setPlanError] = useState('')
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const defaultValues = {
    companyName: "",
    compnayKey: "",
    clientEmail: "",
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
    defaultValues,
    mode: 'onChange'
  })

  const [companyKey, setCompanyKey] = useState("")
  const [initializeData, setInitializeData] = useState<IInitializeDataValue>(INITIALIZE_DATA_DEFAULT)
  const [initializeErrors, setInitializeErrors] = useState<IInitializeDataErrors>({})

  const handleInitializeDataChange = (newValue: IInitializeDataValue) => {
    setInitializeData(newValue)

    // Re-validate only the fields that already show an error, so messages
    // clear as the user fixes them but never appear before a submit attempt
    setInitializeErrors(prev => {
      const next = validateInitializeData(newValue)

      return {
        selection: prev.selection ? next.selection : undefined,
        websiteTemplate: prev.websiteTemplate ? next.websiteTemplate : undefined,
        configuratorModules: prev.configuratorModules ? next.configuratorModules : undefined,
      }
    })
  }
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

  const getPlansApi = async () => {
    try {
      const response = await SUBSCRIPTION_PLAN_GET_ALL({ no_pagination: 1 } as any)
      if (response.code === 200 || response.code === '200') {
        setPlans((response.data?.result || response.data || []).filter((plan: any) => plan.is_active === '1'))
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  useEffect(() => {
    getPlansApi()
  }, [])

  // affected_modules can come back as a real array, a JSON-encoded array string,
  // or a comma-separated string depending on the API — normalize all 3 shapes.
  const normalizeAffectedModules = (affectedModules: any): number[] => {
    if (Array.isArray(affectedModules)) return affectedModules.map(Number).filter(id => !Number.isNaN(id))

    if (typeof affectedModules === 'string' && affectedModules.length) {
      try {
        const parsed = JSON.parse(affectedModules)
        if (Array.isArray(parsed)) return parsed.map(Number).filter(id => !Number.isNaN(id))
      } catch (e) {
        // not JSON — fall through to comma-split
         console.error('error', e)
      }

      return affectedModules
        .split(',')
        .map(id => Number(id.trim()))
        .filter(id => !Number.isNaN(id))
    }

    return []
  }

  
  const handlePlanSelectionChange = (newPlans: any[]) => {
    setSelectedPlans(newPlans)
    setPlanError(newPlans.length ? '' : replaceErrorString('Subscription Plan', REQUIRED_ERROR))

    if (!newPlans.length) {
      setInitializeData(INITIALIZE_DATA_DEFAULT)
      setInitializeErrors({})

      return
    }

    const affectedModuleIds = new Set<number>()
    newPlans.forEach(plan => normalizeAffectedModules(plan?.affected_modules).forEach(moduleId => affectedModuleIds.add(moduleId)))

    const website = affectedModuleIds.has(SubscriptionModules.WholeSite)
    const configuratorModules = Array.from(affectedModuleIds)
      .map(moduleId => PLAN_MODULE_TO_CONFIGURATOR_VALUE[moduleId])
      .filter(Boolean)

    setInitializeData(prev => ({
      ...prev,
      website,
      configurator: configuratorModules.length > 0,
      configuratorModules
    }))
    setInitializeErrors({})
  }

  const toggleEditorDrawer = () => setEditorDrawerAction(!editorDrawerAction)

  const editOnClickHandler = async (data: any) => {
    setDialogTitle('Edit');
    setIsLoading(true)
    toggleAddDiamondDrawer();
    setDiamondId(data.id);
    setCompanyKey(data.company_key)
    setValue('companyName', data.company_name)
    setValue('compnayKey', data.company_key)
    setValue(
      'clientEmail',
      data?.subscription_info?.subscription_email || data.send_subscription_email || data.email || ''
    )
    setValue('dataBaseHost', data.db_host)
    setValue('dataBaseName', data.db_name)
    setValue('dataBasePassword', data.db_password)
    setValue('dataBaseUserName', data.db_user_name)
    setValue('dataBaseType', data.db_dialect)
    setValue('databasePort', data.db_port)
    setValue('db_ssl_unauthorized', data.db_ssl_unauthorized)
    setImageShow(data.image_path);

    const clientPlanIds = normalizeAffectedModules(data?.subscription_info?.plan_ids || data?.plan_ids)
    const restoredPlans = plans.filter((plan: any) => clientPlanIds.includes(plan.id))

    if (restoredPlans.length) {
      handlePlanSelectionChange(restoredPlans)
      setInitializeData(prev => ({ ...prev, websiteTemplate: data?.selected_template || '' }))
    } else {
      // No matching plan restored (e.g. plans hadn't loaded yet) — fall back
      // to whatever was directly saved on the client record.
      setSelectedPlans([])
      setInitializeData({
        website: !!data?.is_web_site,
        websiteTemplate: data?.selected_template || '',
        configurator: !!data?.is_configurator,
        configuratorModules: data?.selected_configurator
          ? data?.selected_configurator?.split(",")?.map((item: any) => item?.trim())
          : [],
      })
    }
  }

  const deleteOnClickHandler = async (data: any) => {
    setDiamondId(data.id)
    setShowModel(!showModel)
  }
  const clearFormDataHandler = () => {
    reset()
    setInitializeData(INITIALIZE_DATA_DEFAULT)
    setInitializeErrors({})
    setSelectedPlans([])
    setPlanError('')
  }

  /////////////////// ADD API //////////////////////
  const addApi = async (data: any) => {

    setIsLoader(true)

    const payload = {
      company_name: data.companyName,
      company_key: data.compnayKey,
      send_subscription_email: data.clientEmail,
      db_name: data.dataBaseName,
      db_port: data.databasePort,
      db_user_name: data.dataBaseUserName,
      db_password: data.dataBasePassword,
      db_dialect: data.dataBaseType,
      db_host: data.dataBaseHost,
      db_ssl_unauthorized: data.db_ssl_unauthorized,
      is_web_site: initializeData?.website,
      selected_template: initializeData?.websiteTemplate,
      is_configurator: initializeData?.configurator,
      selected_configurator: initializeData?.configuratorModules,
      plan_ids: selectedPlans.map(plan => plan.id),
    }

    try {
      const response = await POST_CLIENT_MANAGE(payload);
      const data = response.data

      if (response.code === 200 || response.code === "200") {
        toggleAddDiamondDrawer();
        toast.success(response.message);
        getClientManagementApi(pagination)
        clearFormDataHandler();
      }
      else {
        toast.error(response?.message || data?.message || data?.data?.[0]?.msg || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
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

  //////////////////////// GET API ////////////////////////


  const handleChangePerPageRows = (perPageRows: any) => {
    getClientManagementApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getClientManagementApi({ ...pagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })
  }

  const searchBusinessUser = async () => {
    getClientManagementApi({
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

    const payload = {
      company_name: data.companyName,
      company_key: data.compnayKey,
      send_subscription_email: data.clientEmail,
      db_name: data.dataBaseName,
      db_port: data.databasePort,
      db_user_name: data.dataBaseUserName,
      db_password: data.dataBasePassword,
      db_dialect: data.dataBaseType,
      db_host: data.dataBaseHost,
      db_ssl_unauthorized: data.db_ssl_unauthorized,
    }


    const encryptedCompanyKey = encryptResponesData(companyKey)
    try {
      const data = await POST_EDIT_CLIENT_MANAGE(payload, encryptedCompanyKey);

      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        toggleAddDiamondDrawer();
        clearFormDataHandler();
        getClientManagementApi(pagination)
      } else {

        toast.error(data?.message || data?.data?.message || data?.data?.data?.[0]?.msg || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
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
        getClientManagementApi(pagination);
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
    const encryptedCompanyKey = encryptResponesData(row?.company_key)

    try {
      const response = await PATCH_STATUS_CLIENT_MANAGEMENT(encryptedCompanyKey);
      if (response.code === 200 || response === "200") {
        toast.success(response.message)
        getClientManagementApi(pagination)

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

  const column = [
    {
      width: 100,
      headerName: 'Action',
      field: 'action',
      edit: "edit",
      editOnClick: editOnClickHandler,
      nameAction: permissions
    },
    {
      width: 180,
      value: 'company_name',
      headerName: 'Company Name',
      field: 'company_name',
      text: 'text'
    }, {
      width: 180,
      value: 'company_key',
      headerName: 'Company Key',
      field: 'company_key',
      text: 'text'
    },
    {
      width: 180,
      value: 'db_name',
      headerName: 'Database Name',
      field: 'database_name',
      text: 'text',
      sortable: false
    },
    {
      width: 180,
      value: 'db_host',
      headerName: 'DataBase Host',
      field: 'database_host',
      text: 'text',
      sortable: false

    },
    {
      width: 180,
      value: 'db_user_name',
      headerName: 'DataBase Username',
      field: 'database_username',
      text: 'text',
      sortable: false

    },
    {
      width: 180,
      value: 'db_port',
      headerName: 'DataBase Port',
      field: 'database_port',
      text: 'text',
      sortable: false

    },
    {
      width: 180,
      value: 'db_dialect',
      headerName: 'DataBase Type',
      field: 'DataBase Type',
      text: 'text',
      sortable: false

    },
    {
      width: 150,
      headerName: 'status',
      field: 'active',
      status: 'status',
      value: 'is_active',
      sortable: false
    },
    {
      width: 100,
      headerName: 'status',
      field: 'is_active',
      switch: 'switch',
      value: 'is_active',
      sortable: false,
      nameAction: permissions,
      SwitchonChange: statusApi
    },




  ]

  const onSubmit = (data: any) => {
    // Initialize Data and plan selection are only editable in Add mode
    if (dialogTitle === 'Add') {
      const initErrors = validateInitializeData(initializeData)
      setInitializeErrors(initErrors)

      const planErr = selectedPlans.length ? '' : replaceErrorString('Subscription Plan', REQUIRED_ERROR)
      setPlanError(planErr)

      if (Object.keys(initErrors).length > 0 || planErr) {
        return
      }

      addApi(data)
    } else {
      editApi(data)
    }
  }

  // Surface initialize-data / plan errors even when the yup-validated fields fail
  const onFormInvalid = () => {
    if (dialogTitle === 'Add') {
      setInitializeErrors(validateInitializeData(initializeData))
      setPlanError(selectedPlans.length ? '' : replaceErrorString('Subscription Plan', REQUIRED_ERROR))
    }
  }

  const onInfoSubmit = (data: any) => {
    toggleEditorDrawer()
  }
  const { isDisabledAdd, isDisabledEdit, isDisabledView } = usePermissions(currentpath);

  const [open, setOpen] = useState(true);
  const getClientManagementApi = async (mbPagination: ICommonPagination) => {
    try {
      const response = await GET_CLIENT_MANAGEMENT(mbPagination);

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

  return (
    <Grid container spacing={6}>
      <Grid item sm={12}>
        <CardHeader title='Client Management'></CardHeader>
        <Card>
          <Box>
            <TCCTableHeader
              isButton
              value={searchFilter}
              onChange={(e: any) => {
                setSearchFilter(e.target.value)
                if (e?.target?.value === "") {
                  getClientManagementApi({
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
              permissions={permissions}
              ButtonName='Add New Client'
              infotoggle={() => {
                toggleEditorDrawer()
              }}
            />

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
            width: "95vw",
            maxWidth: 1000,
            maxHeight: "90vh",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          {/* Fixed header */}
          <Box
            sx={{
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              px: { xs: 4, sm: 6 },
              py: 4,
              borderBottom: "1px solid #E4E4E7",
            }}
          >
            <Typography variant="h6" component="h2">
              {dialogTitle === "Edit" ? "Edit Client" : "Add Client"}
            </Typography>
            <IconButton onClick={toggleAddDiamondDrawer} size="small" sx={{ color: "black" }}>
              <GridCloseIcon />
            </IconButton>
          </Box>

          <form
            onSubmit={handleSubmit(onSubmit, onFormInvalid)}
            style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}
          >
            {/* Scrollable content */}
            <Box
              sx={{
                flex: 1,
                minHeight: 0,
                overflowY: "auto",
                px: { xs: 4, sm: 6 },
                py: 4,
                scrollbarWidth: "none",
                "&::-webkit-scrollbar": { display: "none" },
              }}
            >
              <Grid container spacing={3}>
                <Grid item xs={6}>
                  <FormControl fullWidth sx={{ mb: 0.5 }}>
                    <Controller
                      name="companyName"
                      control={control}
                      render={({ field }) => (
                        <InputFieldWrapper label="Company Name">
                          <TextField
                            {...field}
                            fullWidth
                            size="small"
                            error={!!errors.companyName}
                            helperText={errors.companyName?.message || " "}
                          />
                        </InputFieldWrapper>
                      )}
                    />
                  </FormControl>
                </Grid>

                <Grid item xs={6}>
                  <FormControl fullWidth sx={{ mb: 1 }}>
                    <Controller
                      name="compnayKey"
                      control={control}
                      rules={{ required: true }}
                      render={({ field }) => (
                        <InputFieldWrapper label="Company Key">
                          <TextField
                            {...field}
                            fullWidth
                            size="small"
                            disabled={dialogTitle === 'Edit'}
                            error={!!errors.compnayKey}
                            helperText={errors.compnayKey?.message || " "}
                          />
                        </InputFieldWrapper>
                      )}
                    />
                  </FormControl>
                </Grid>


                <Grid item xs={6}>
                  <FormControl fullWidth sx={{ mb: 1 }}>
                    <Controller
                      name="dataBaseName"
                      control={control}
                      rules={{ required: true }}
                      render={({ field }) => (
                        <InputFieldWrapper label="Database Name">
                          <TextField
                            {...field}
                            fullWidth
                            disabled={dialogTitle === 'Edit'}
                            size="small"
                            error={!!errors.dataBaseName}
                            helperText={errors.dataBaseName?.message || " "}
                          />
                        </InputFieldWrapper>
                      )}
                    />
                  </FormControl>
                </Grid>

                <Grid item xs={6}>
                  <FormControl fullWidth sx={{ mb: 1 }}>
                    <Controller
                      name="dataBaseHost"
                      control={control}
                      rules={{ required: true }}
                      render={({ field }) => (
                        <InputFieldWrapper label="Database Host">
                          <TextField
                            {...field}
                            fullWidth
                            disabled={dialogTitle === 'Edit'}
                            size="small"
                            error={!!errors.dataBaseHost}
                            helperText={errors.dataBaseHost?.message || " "}
                          />
                        </InputFieldWrapper>
                      )}
                    />
                  </FormControl>
                </Grid>

                <Grid item xs={6}>
                  <FormControl fullWidth sx={{ mb: 1 }}>
                    <Controller
                      name="databasePort"
                      control={control}
                      rules={{ required: true }}
                      render={({ field }) => (
                        <InputFieldWrapper label="Database Port">
                          <TextField
                            {...field}
                            fullWidth
                            disabled={dialogTitle === 'Edit'}
                            size="small"
                            type="number"
                            error={!!errors.databasePort}
                            helperText={errors.databasePort?.message || " "}
                          />
                        </InputFieldWrapper>
                      )}
                    />
                  </FormControl>
                </Grid>

                <Grid item xs={6}>
                  <FormControl fullWidth sx={{ mb: 1 }}>
                    <Controller
                      name="dataBaseUserName"
                      control={control}
                      rules={{ required: true }}
                      render={({ field }) => (
                        <InputFieldWrapper label="Database Username">
                          <TextField
                            {...field}
                            fullWidth
                            disabled={dialogTitle === 'Edit'}
                            size="small"
                            error={!!errors.dataBaseUserName}
                            helperText={errors.dataBaseUserName?.message || " "}
                          />
                        </InputFieldWrapper>
                      )}
                    />
                  </FormControl>
                </Grid>

                <Grid item xs={6}>
                  <FormControl fullWidth sx={{ mb: 1 }}>
                    <Controller
                      name="dataBasePassword"
                      control={control}
                      rules={{ required: true }}
                      render={({ field }) => (
                        <InputFieldWrapper label="Database Password">
                          <TextField
                            {...field}
                            fullWidth
                            size="small"
                            disabled={dialogTitle === 'Edit'}
                            type={passwordShow ? 'text' : 'password'}
                            error={!!errors.dataBasePassword}
                            helperText={errors.dataBasePassword?.message || " "}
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

                <Grid item xs={6}>
                  <FormControl fullWidth sx={{ mb: 1 }}>
                    <Controller
                      name="dataBaseType"
                      control={control}
                      rules={{ required: true }}
                      render={({ field }) => (
                        <InputFieldWrapper label="Database Type">
                          <TextField
                            {...field}
                            fullWidth
                            disabled={dialogTitle === 'Edit'}
                            size="small"
                            error={!!errors.dataBaseType}
                            helperText={errors.dataBaseType?.message || " "}
                          />
                        </InputFieldWrapper>
                      )}
                    />
                  </FormControl>
                </Grid>
                
                <Grid item xs={6}>
                  <FormControl fullWidth sx={{ mb: 1 }}>
                    <Controller
                      name="clientEmail"
                      control={control}
                      rules={{ required: true }}
                      render={({ field }) => (
                        <InputFieldWrapper label="Email">
                          <TextField
                            {...field}
                            fullWidth
                            size="small"
                            type="email"
                            error={!!errors.clientEmail}
                            helperText={errors.clientEmail?.message || " "}
                          />
                        </InputFieldWrapper>
                      )}
                    />
                  </FormControl>
                </Grid>

                <Grid item xs={6}>
                  <FormControl fullWidth sx={{ mb: 1 }}>
                    <InputFieldWrapper label="Subscription Plans">
                      <TCCAutoComplete
                        multiple
                        fullWidth
                        filterSelectedOptions
                        disabled={dialogTitle === 'Edit'}
                        options={plans}
                        getOptionLabel={(option: any) => option?.plan_name || ''}
                        isOptionEqualToValue={(option: any, val: any) => option.id === val.id}
                        value={selectedPlans}
                        onChange={(event: any, newValue: any) => handlePlanSelectionChange(newValue || [])}
                        error={!!planError}
                        helperText={planError || ' '}
                      />
                    </InputFieldWrapper>
                  </FormControl>
                </Grid>

                <Grid item xs={6}>
                  <FormControl fullWidth sx={{ mb: 1 }}>
                    <InputFieldWrapper label="Do you want database ssl unauthorized">
                      <Controller
                        name="db_ssl_unauthorized"
                        control={control}
                        render={({ field }) => (
                          <RadioGroup {...field} row >
                            <FormControlLabel value={true} control={<Radio disabled={dialogTitle === 'Edit'}
                            />} label="Yes" />
                            <FormControlLabel value={false} control={<Radio disabled={dialogTitle === 'Edit'}
                            />} label="No" />
                          </RadioGroup>
                        )}
                      />
                    </InputFieldWrapper>
                  </FormControl>
                </Grid>

                <Grid item xs={12}>
                  <InitializeDataSection
                    value={initializeData}
                    onChange={handleInitializeDataChange}
                    templateOptions={WEBSITE_TEMPLATE_OPTIONS}
                    moduleOptions={CONFIGURATOR_MODULE_OPTIONS}
                    errors={initializeErrors}
                    disabled={dialogTitle === 'Edit'}
                    planLocked
                  />
                </Grid>
              </Grid>
            </Box>

            {/* Fixed footer */}
            <Box
              sx={{
                flexShrink: 0,
                px: { xs: 4, sm: 6 },
                py: 3,
                borderTop: "1px solid #E4E4E7",
                bgcolor: "background.paper",
              }}
            >
              <Stack direction="row" justifyContent="flex-end">
                <WebButton
                  isLoading={isLoader}
                  variant="contained"
                  type="submit"
                  fontColor={COLORS.white}
                >
                  Save
                </WebButton>
              </Stack>
            </Box>
          </form>
        </Box>
      </Modal>

      <InfoSection
        onsubmit={onInfoSubmit}
        info_key={Info_Key.Shape_master}
        drawerTitle="Diamond Shape Info"
        drawerToggle={() => toggleEditorDrawer()}
        drawerACtion={editorDrawerAction} />
      <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={deleteApi} />
    </Grid >
  )
}


export default DiamondShap
import { Drawer, FormControl, FormHelperText, Grid, Box, Typography, Divider, IconButton } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import { Icon } from '@iconify/react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import { appErrors, SEARCH_DELAY_TIME } from 'src/AppConstants'
import { createPagination } from 'src/utils/sharedFunction'
import {
  SUBSCRIPTION_PLAN_ADD,
  SUBSCRIPTION_PLAN_DELETE,
  SUBSCRIPTION_PLAN_GET_ALL,
  SUBSCRIPTION_PLAN_GET_BY_ID,
  SUBSCRIPTION_PLAN_STATUS
} from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { ICommonPagination } from 'src/data/interface'
import DeleteDataModel from 'src/customComponents/delete-model'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import WebButton from 'src/componets/Button'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import TccSelect from 'src/customComponents/Form-Elements/select'
import TCCAutoComplete from 'src/customComponents/Form-Elements/auto-complete'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import { REQUIRED_ERROR } from 'src/utils/constant'
import { replaceErrorString } from 'src/utils/helper'
import CustomAvatar from 'src/@core/components/mui/avatar'
import CustomChip from 'src/@core/components/mui/chip'
import { hexToRGBA } from 'src/@core/utils/hex-to-rgba'
import {
  MODULE_OPTIONS,
  MODULE_COLOR_MAP,
  RoleColor,
  getRoleMain,
  ModuleIcon,
  formatCurrencyAmount
} from 'src/customComponents/subscription/moduleDisplay'

const CURRENCY_OPTIONS = [
  { id: 'usd', currency: 'USD - US Dollar' },
  { id: 'inr', currency: 'INR - Indian Rupee' }
]

const INTERVAL_TYPE_OPTIONS = [
  { id: 'month', title: 'Month' },
  { id: 'year', title: 'Year' }
]

const GATEWAY_OPTIONS = [
  { id: 'stripe', name: 'Stripe' },
  { id: 'cashfree', name: 'Cashfree' }
]

const schema = yup.object().shape({
  planName: yup.string().required(replaceErrorString('Plan Name', REQUIRED_ERROR)),
  planNote: yup.string().required(replaceErrorString('Description', REQUIRED_ERROR)),
  planAmount: yup
    .number()
    .typeError('Price must be a number')
    .min(0, 'Price must be a positive number')
    .max(9999, 'Price must not be greater than 9999')
    .required(replaceErrorString('Price', REQUIRED_ERROR)),
  planCurrency: yup.string().required(replaceErrorString('Currency', REQUIRED_ERROR)),
  planIntervals: yup
    .number()
    .typeError('Billing Interval Count must be a number')
    .min(1, 'Billing Interval Count must be at least 1')
    .required(replaceErrorString('Billing Interval Count', REQUIRED_ERROR)),
  planIntervalType: yup.string().required(replaceErrorString('Billing Interval Type', REQUIRED_ERROR)),
  gatewaySupport: yup.string().required(replaceErrorString('Gateway Support', REQUIRED_ERROR)),
  affectedModules: yup.array().min(1, 'Select at least one module').required()
})

const normalizeGatewayList = (subscriptionAppType: any): string[] => {
  if (Array.isArray(subscriptionAppType)) return subscriptionAppType
  if (typeof subscriptionAppType === 'string' && subscriptionAppType.length) {
    return subscriptionAppType.split(',').map((gateway: string) => gateway.trim())
  }

  return []
}

const PlanList = () => {
  const [searchFilter, setSearchFilter] = useState('')
  const [drawerAction, setDrawerAction] = useState(false)
  const [planId, setPlanId] = useState('')
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: '' })
  const [result, setResult] = useState([])
  const [showModel, setShowModel] = useState(false)
  const [isLoader, setIsLoader] = useState(false)
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const [viewDrawerAction, setViewDrawerAction] = useState(false)
  const [viewData, setViewData] = useState<any>(null)
  const [isViewLoading, setIsViewLoading] = useState(false)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const defaultValues = {
    planName: '',
    planNote: '',
    planAmount: '',
    planCurrency: 'usd',
    planIntervals: 1,
    planIntervalType: 'month',
    gatewaySupport: '',
    affectedModules: [] as any[]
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

  const clearFormDataHandler = () => reset(defaultValues)

  const toggleAddPlanDrawer = () => {
    if (drawerAction === true) {
      clearFormDataHandler()
    }
    setDrawerAction(!drawerAction)
  }

  const deleteOnClickHandler = async (data: any) => {
    setPlanId(data.id)
    setShowModel(!showModel)
  }

  const toggleViewDrawer = () => setViewDrawerAction(!viewDrawerAction)

  const viewOnClickHandler = async (data: any) => {
    setViewData(null)
    toggleViewDrawer()
    setIsViewLoading(true)
    try {
      const response = await SUBSCRIPTION_PLAN_GET_BY_ID(data.id)
      if (response.code === 200 || response.code === '200') {
        setViewData(response.data)
      } else {
        toast.error(response?.message || response?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setIsViewLoading(false)
    }
  }

  const handleCopyPlanId = async (planIdValue: string) => {
    try {
      await navigator.clipboard.writeText(planIdValue)
      toast.success('Gateway Plan ID copied to clipboard')
    } catch (e) {
      toast.error('Unable to copy Gateway Plan ID')
    }
  }

  /////////////////////// GET API ///////////////////////

  const getPlanListApi = async (mbPagination: ICommonPagination) => {
    try {
      const response = await SUBSCRIPTION_PLAN_GET_ALL(mbPagination)
      if (response.code === 200 || response.code === '200') {
        const mappedResult = response.data.result.map((item: any) => ({
          ...item,
          price_display: formatCurrencyAmount(item.plan_amount, item.plan_currency),
          currency_display: item.plan_currency?.toUpperCase() || '-',
          billing_interval_display: `Every ${item.plan_intervals} ${item.plan_interval_type}${
            item.plan_intervals > 1 ? 's' : ''
          }`,
          gateway_list: normalizeGatewayList(item.subscription_app_type)
        }))
        setPagination(response.data.pagination)
        setResult(mappedResult)
      } else {
        return toast.error(response?.message || response?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setIsLoadingNew(false)
    }

    return false
  }

  const handleChangePerPageRows = (perPageRows: any) => {
    getPlanListApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getPlanListApi({
      ...pagination,
      sort_by: orderSort == undefined ? 'id' : orderSort.map((t: any) => t.field),
      order_by: orderSort == undefined ? 'DESC' : orderSort.map((t: any) => t.sort)
    })
  }

  const searchPlan = async () => {
    getPlanListApi({
      ...pagination,
      current_page: 1,
      search_text: searchFilter
    })
  }

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
    }

    if (searchFilter) {
      timerRef.current = setTimeout(() => {
        searchPlan()
      }, SEARCH_DELAY_TIME)
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchFilter])

  /////////////////////// ADD / EDIT API ///////////////////////

  const buildPayload = (data: any) => ({
    plan_name: data.planName,
    plan_description: data.planNote,
    amount: data.planAmount,
    currency: data.planCurrency,
    interval: data.planIntervalType,
    interval_count: data.planIntervals,
    affected_modules: (data.affectedModules || []).map((module: any) => module.id),
    subscription_app_type: data.gatewaySupport,
    trial_period_days: 0
  })

  const addApi = async (data: any) => {
    setIsLoader(true)
    try {
      const response = await SUBSCRIPTION_PLAN_ADD(buildPayload(data))
      if (response.code === 200 || response.code === '200') {
        toast.success(response.message || 'Plan added successfully')
        toggleAddPlanDrawer()
        clearFormDataHandler()
        getPlanListApi(pagination)
      } else {
        return toast.error(response?.message || response?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setIsLoader(false)
    }

    return false
  }

  ///////////////////// DELETE API //////////////////

  const toggleModel = (showdata: any) => setShowModel(showdata)

  const deleteApi = async () => {
    try {
      const response = await SUBSCRIPTION_PLAN_DELETE(planId)
      if (response.code === 200 || response.code === '200') {
        toast.success(response.message)
        setShowModel(!showModel)
        getPlanListApi(pagination)
      } else {
        setShowModel(!showModel)

        return toast.error(response?.message || response?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    } catch (e: any) {
      setShowModel(!showModel)
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }

  //////////////////// STATUS API //////////////////

  const statusApi = async (checked: boolean, row: any) => {
    try {
      const response = await SUBSCRIPTION_PLAN_STATUS(row.id)
      if (response.code === 200 || response.code === '200') {
        toast.success(response.message)
        getPlanListApi(pagination)
      } else {
        return toast.error(response?.message || response?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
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
      width: 130,
      headerName: 'Action',
      field: 'action',
      view: 'view',
      viewOnClick: viewOnClickHandler,
      deleted: 'deleted',
      deletedOnClick: deleteOnClickHandler,
      nameAction: permissions
    },
    {
      width: 200,
      value: 'plan_name',
      headerName: 'Plan Name',
      field: 'plan_name',
      text: 'text'
    },
    {
      width: 120,
      value: 'price_display',
      headerName: 'Price',
      field: 'price_display',
      text: 'text',
      sortable: false
    },
    {
      width: 120,
      value: 'currency_display',
      headerName: 'Currency',
      field: 'currency_display',
      text: 'text',
      sortable: false
    },
    {
      width: 180,
      value: 'billing_interval_display',
      headerName: 'Billing Interval',
      field: 'billing_interval_display',
      text: 'text',
      sortable: false
    },
    {
      width: 220,
      value: 'gateway_list',
      headerName: 'Gateway Support',
      field: 'gateway_list',
      gatewayChips: true,
      sortable: false
    },
    {
      width: 130,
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
      nameAction: permissions,
      SwitchonChange: statusApi,
      sortable: false
    }
  ]

  const onSubmit = (data: any) => {
    addApi(data)
  }

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Box>
          <TCCTableHeader
            isButton
            value={searchFilter}
            onChange={(e: any) => {
              setSearchFilter(e.target.value)
              if (e.target.value === '') {
                getPlanListApi({
                  ...pagination,
                  current_page: 1,
                  search_text: e.target.value
                })
              }
            }}
            permissions={permissions}
            toggle={() => {
              toggleAddPlanDrawer()
              clearFormDataHandler()
            }}
            ButtonName='Add New Plan'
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
          iconTitle='Plan'
        />
      </Grid>
      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={toggleAddPlanDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: '45%' } } }}
      >
        <DrawerHeader
          title='Add Plan'
          onClick={() => {
            clearFormDataHandler()
            toggleAddPlanDrawer()
          }}
        />

        <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='planName'
                control={control}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    isRequired
                    size='small'
                    label='Plan Name'
                    error={Boolean(errors.planName)}
                    {...field}
                  />
                )}
              />
              {errors.planName && (
                <FormHelperText sx={{ color: 'error.main' }}>{errors.planName.message as string}</FormHelperText>
              )}
            </FormControl>

            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='planNote'
                control={control}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    isRequired
                    multiline
                    rows={3}
                    size='small'
                    label='Description'
                    error={Boolean(errors.planNote)}
                    {...field}
                  />
                )}
              />
              {errors.planNote && (
                <FormHelperText sx={{ color: 'error.main' }}>{errors.planNote.message as string}</FormHelperText>
              )}
            </FormControl>

            <Grid container spacing={3}>
              <Grid item xs={6}>
                <FormControl fullWidth sx={{ mb: 4 }}>
                  <Controller
                    name='planAmount'
                    control={control}
                    render={({ field }: any) => (
                      <TccInput
                        fullWidth
                        isRequired
                        type='number'
                        size='small'
                        label='Price'
                        error={Boolean(errors.planAmount)}
                        {...field}
                      />
                    )}
                  />
                  {errors.planAmount && (
                    <FormHelperText sx={{ color: 'error.main' }}>{errors.planAmount.message as string}</FormHelperText>
                  )}
                </FormControl>
              </Grid>

              <Grid item xs={6}>
                <FormControl fullWidth sx={{ mb: 4 }}>
                  <Controller
                    name='planCurrency'
                    control={control}
                    render={({ field }) => (
                      <TccSelect
                        fullWidth
                        isRequired
                        label='Currency'
                        title='currency'
                        Options={CURRENCY_OPTIONS}
                        error={Boolean(errors.planCurrency)}
                        {...field}
                        onChange={(event: any) => field.onChange(event.target.value)}
                      />
                    )}
                  />
                  {errors.planCurrency && (
                    <FormHelperText sx={{ color: 'error.main' }}>
                      {errors.planCurrency.message as string}
                    </FormHelperText>
                  )}
                </FormControl>
              </Grid>

              <Grid item xs={6}>
                <FormControl fullWidth sx={{ mb: 4 }}>
                  <Controller
                    name='planIntervals'
                    control={control}
                    render={({ field }: any) => (
                      <TccInput
                        fullWidth
                        isRequired
                        type='number'
                        size='small'
                        label='Billing Interval Count'
                        error={Boolean(errors.planIntervals)}
                        {...field}
                      />
                    )}
                  />
                  {errors.planIntervals && (
                    <FormHelperText sx={{ color: 'error.main' }}>
                      {errors.planIntervals.message as string}
                    </FormHelperText>
                  )}
                </FormControl>
              </Grid>

              <Grid item xs={6}>
                <FormControl fullWidth sx={{ mb: 4 }}>
                  <Controller
                    name='planIntervalType'
                    control={control}
                    render={({ field }) => (
                      <TccSelect
                        fullWidth
                        isRequired
                        label='Billing Interval Type'
                        title='title'
                        Options={INTERVAL_TYPE_OPTIONS}
                        error={Boolean(errors.planIntervalType)}
                        {...field}
                        onChange={(event: any) => field.onChange(event.target.value)}
                      />
                    )}
                  />
                  {errors.planIntervalType && (
                    <FormHelperText sx={{ color: 'error.main' }}>
                      {errors.planIntervalType.message as string}
                    </FormHelperText>
                  )}
                </FormControl>
              </Grid>
            </Grid>

            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='gatewaySupport'
                control={control}
                render={({ field }) => (
                  <TccSelect
                    fullWidth
                    isRequired
                    label='Gateway Support'
                    title='name'
                    Options={GATEWAY_OPTIONS}
                    error={Boolean(errors.gatewaySupport)}
                    {...field}
                    onChange={(event: any) => field.onChange(event.target.value)}
                  />
                )}
              />
              {errors.gatewaySupport && (
                <FormHelperText sx={{ color: 'error.main' }}>
                  {errors.gatewaySupport.message as string}
                </FormHelperText>
              )}
            </FormControl>

            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='affectedModules'
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label='Affected Modules' required>
                    <TCCAutoComplete
                      multiple
                      fullWidth
                      filterSelectedOptions
                      options={MODULE_OPTIONS}
                      getOptionLabel={(option: any) => option.name || ''}
                      isOptionEqualToValue={(option: any, val: any) => option.id === val.id}
                      value={field.value || []}
                      onChange={(event: any, newValue: any) => field.onChange(newValue)}
                      error={Boolean(errors.affectedModules)}
                    />
                  </InputFieldWrapper>
                )}
              />
              {errors.affectedModules && (
                <FormHelperText sx={{ color: 'error.main' }}>
                  {errors.affectedModules.message as string}
                </FormHelperText>
              )}
            </FormControl>

            <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
              <WebButton isLoading={isLoader} variant='contained' sx={{ mr: 3 }} type='submit'>
                SUBMIT
              </WebButton>
              <WebButton fontColor='black' variant='outlined' color='secondary' onClick={toggleAddPlanDrawer}>
                Cancel
              </WebButton>
            </Box>
          </form>
        </Box>
      </Drawer>
      <Drawer
        open={viewDrawerAction}
        anchor='right'
        variant='temporary'
        onClose={toggleViewDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 320, sm: 660 } } }}
      >
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          <DrawerHeader title='Plan Details' onClick={toggleViewDrawer} />
          <Box sx={{ flex: 1, overflowY: 'auto', px: 6, pb: 6 }}>
            {isViewLoading || !viewData ? (
              <Box sx={{ p: 6, textAlign: 'center' }}>
                <Typography sx={{ color: 'text.secondary' }}>Loading...</Typography>
              </Box>
            ) : (
              <>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 3,
                    p: 4,
                    mb: 5,
                    borderRadius: 3,
                    bgcolor: theme =>
                      hexToRGBA(getRoleMain(theme, viewData?.is_active === '1' ? 'success' : 'error'), 0.06),
                    borderLeft: theme =>
                      `4px solid ${getRoleMain(theme, viewData?.is_active === '1' ? 'success' : 'error')}`
                  }}
                >
                  <CustomAvatar
                    skin='light'
                    color={viewData?.is_active === '1' ? 'success' : 'error'}
                    variant='rounded'
                    sx={{ width: 46, height: 46 }}
                  >
                    <Icon icon='tabler:package' fontSize='1.375rem' />
                  </CustomAvatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
                      <Typography variant='h6' sx={{ fontWeight: 600, lineHeight: 1.3 }}>
                        {viewData?.plan_name || '-'}
                      </Typography>
                      <CustomChip
                        rounded
                        skin='light'
                        size='small'
                        icon={
                          <Icon
                            icon={viewData?.is_active === '1' ? 'tabler:check' : 'tabler:x'}
                            fontSize='0.8rem'
                          />
                        }
                        label={viewData?.is_active === '1' ? 'Active' : 'Inactive'}
                        color={viewData?.is_active === '1' ? 'success' : 'error'}
                        sx={{ flexShrink: 0 }}
                      />
                    </Box>
                    {viewData?.plan_note && (
                      <Typography variant='body2' sx={{ color: 'text.secondary', mt: 1 }}>
                        {viewData.plan_note}
                      </Typography>
                    )}
                    <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mt: 3 }}>
                      <Typography variant='h4' sx={{ fontWeight: 700, color: 'text.primary', lineHeight: 1 }}>
                        {viewData?.plan_amount || '0.00'}
                      </Typography>
                      <Typography sx={{ color: 'text.secondary', fontWeight: 500 }}>
                        {viewData?.plan_currency?.toUpperCase() || ''}
                        {viewData?.plan_intervals
                          ? ` / ${viewData.plan_intervals > 1 ? `${viewData.plan_intervals} ` : ''}${
                              viewData.plan_interval_type
                            }${viewData.plan_intervals > 1 ? 's' : ''}`
                          : ''}
                      </Typography>
                    </Box>
                  </Box>
                </Box>

                <Box
                  sx={{
                    border: theme => `1px solid ${theme.palette.divider}`,
                    borderRadius: 3,
                    overflow: 'hidden',
                    mb: 5
                  }}
                >
                  <Grid container>
                    {[
                      {
                        icon: 'tabler:category-2',
                        label: 'Plan Type',
                        value: viewData?.plan_type,
                        capitalize: true,
                        color: 'secondary' as RoleColor
                      },
                      {
                        icon: 'tabler:credit-card',
                        label: 'Gateway',
                        value: viewData?.subscription_app_type,
                        capitalize: true,
                        color: 'info' as RoleColor
                      },
                      {
                        icon: 'tabler:calendar-repeat',
                        label: 'Billing Interval',
                        value: viewData?.plan_intervals
                          ? `Every ${viewData.plan_intervals} ${viewData.plan_interval_type}${
                              viewData.plan_intervals > 1 ? 's' : ''
                            }`
                          : '-',
                        color: 'warning' as RoleColor
                      },
                      {
                        icon: 'tabler:calendar-plus',
                        label: 'Created Date',
                        value: (() => {
                          const created = viewData?.created || viewData?.json_response?.price?.created

                          return created ? new Date(created).toLocaleDateString() : '-'
                        })(),
                        color: 'primary' as RoleColor
                      }
                    ].map((item, index) => (
                      <Grid
                        item
                        xs={6}
                        key={item.label}
                        sx={{
                          p: 4,
                          borderTop: theme => (index > 1 ? `1px solid ${theme.palette.divider}` : 'none'),
                          borderLeft: theme => (index % 2 === 1 ? `1px solid ${theme.palette.divider}` : 'none')
                        }}
                      >
                        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                          <Box
                            sx={{
                              width: 32,
                              height: 32,
                              flexShrink: 0,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              borderRadius: 1.5,
                              color: theme => getRoleMain(theme, item.color),
                              bgcolor: theme => hexToRGBA(getRoleMain(theme, item.color), 0.12)
                            }}
                          >
                            <Icon icon={item.icon} fontSize='1.05rem' />
                          </Box>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography
                              variant='caption'
                              sx={{ color: 'text.disabled', textTransform: 'uppercase', letterSpacing: 0.4 }}
                            >
                              {item.label}
                            </Typography>
                            <Typography
                              sx={{ fontWeight: 500, textTransform: item.capitalize ? 'capitalize' : 'none' }}
                              noWrap
                            >
                              {item.value || '-'}
                            </Typography>
                          </Box>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>
                </Box>

                <Box sx={{ mb: 5 }}>
                  <Typography
                    variant='caption'
                    sx={{ color: 'text.disabled', textTransform: 'uppercase', letterSpacing: 0.4 }}
                  >
                    Gateway Plan ID
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 1.5 }}>
                    <Typography
                      sx={{
                        fontFamily: 'monospace',
                        fontSize: 13,
                        wordBreak: 'break-all',
                        color: theme => getRoleMain(theme, 'info'),
                        bgcolor: theme => hexToRGBA(getRoleMain(theme, 'info'), 0.08),
                        px: 3,
                        py: 2,
                        borderRadius: 1.5,
                        flex: 1
                      }}
                    >
                      {viewData?.plan_id || '-'}
                    </Typography>
                    {viewData?.plan_id && (
                      <IconButton
                        size='small'
                        onClick={() => handleCopyPlanId(viewData.plan_id)}
                        sx={{
                          color: theme => getRoleMain(theme, 'info'),
                          bgcolor: theme => hexToRGBA(getRoleMain(theme, 'info'), 0.08)
                        }}
                      >
                        <Icon icon='tabler:copy' fontSize='1.05rem' />
                      </IconButton>
                    )}
                  </Box>
                </Box>

                <Box>
                  <Typography
                    variant='caption'
                    sx={{ color: 'text.disabled', textTransform: 'uppercase', letterSpacing: 0.4 }}
                  >
                    Affected Modules
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 2 }}>
                    {(viewData?.affected_modules || []).length ? (
                      Array.from(new Set<number>(viewData.affected_modules)).map((moduleId: number) => {
                        const moduleOption = MODULE_OPTIONS.find(option => option.id === moduleId)
                        if (!moduleOption) return null

                        const moduleColor = MODULE_COLOR_MAP[moduleId] || 'primary'

                        return (
                          <Box
                            key={moduleId}
                            sx={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 2,
                              pl: 1.5,
                              pr: 3,
                              py: 1.5,
                              borderRadius: 5,
                              bgcolor: 'background.paper',
                              border: theme => `1px solid ${theme.palette.divider}`
                            }}
                          >
                            <Box
                              sx={{
                                width: 24,
                                height: 24,
                                flexShrink: 0,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                borderRadius: '50%',
                                color: theme => getRoleMain(theme, moduleColor),
                                bgcolor: theme => hexToRGBA(getRoleMain(theme, moduleColor), 0.12)
                              }}
                            >
                              <ModuleIcon moduleId={moduleOption.id} size={13} />
                            </Box>
                            <Typography variant='body2' sx={{ color: 'text.primary', fontWeight: 500 }}>
                              {moduleOption.name}
                            </Typography>
                          </Box>
                        )
                      })
                    ) : (
                      <Typography sx={{ color: 'text.secondary' }}>-</Typography>
                    )}
                  </Box>
                </Box>
              </>
            )}
          </Box>
          <Box
            sx={{
              px: 6,
              py: 4,
              borderTop: theme => `1px solid ${theme.palette.divider}`,
              display: 'flex',
              justifyContent: 'flex-end'
            }}
          >
            <WebButton fontColor='black' variant='outlined' color='secondary' onClick={toggleViewDrawer}>
              Close
            </WebButton>
          </Box>
        </Box>
      </Drawer>
      <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={deleteApi} />
    </Grid>
  )
}

export default PlanList

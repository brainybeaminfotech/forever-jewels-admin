import {
  Grid,
  Box,
  Drawer,
  Typography,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions
} from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import { Icon } from '@iconify/react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { appErrors, SEARCH_DELAY_TIME } from 'src/AppConstants'
import { createPagination } from 'src/utils/sharedFunction'
import { SUBSCRIPTION_CANCEL, SUBSCRIPTION_GET_ALL, SUBSCRIPTION_GET_BY_ID } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { ICommonPagination } from 'src/data/interface'
import CustomAvatar from 'src/@core/components/mui/avatar'
import CustomChip from 'src/@core/components/mui/chip'
import { hexToRGBA } from 'src/@core/utils/hex-to-rgba'
import WebButton from 'src/componets/Button'
import SubscriptionManagementModal from './SubscriptionManagementModal'
import SubscriptionUpdateDrawer from './SubscriptionUpdateDrawer'
import { CHECKOUT_SESSION_STATUS } from 'src/data/enum'
import TccSelect from 'src/customComponents/Form-Elements/select'
import {
  MODULE_OPTIONS,
  MODULE_COLOR_MAP,
  RoleColor,
  getRoleMain,
  ModuleIcon,
  formatCurrencyAmount
} from 'src/customComponents/subscription/moduleDisplay'

const CANCEL_TIMING_OPTIONS = [
  { id: 'immediate', label: 'End Immediately' },
  { id: 'next_cycle', label: 'End at Next Billing Cycle' }
]

const STATUS_FILTER_OPTIONS = [
  { value: '', label: 'All Status' },
  ...Object.entries(CHECKOUT_SESSION_STATUS).map(([key, value]) => ({
    value,
    label: key.replace(/([a-z])([A-Z])/g, '$1 $2')
  }))
]

const STATUS_COLOR_MAP: Record<string, RoleColor> = {
  [CHECKOUT_SESSION_STATUS.Pending]: 'warning',
  [CHECKOUT_SESSION_STATUS.Incomplete]: 'warning',
  [CHECKOUT_SESSION_STATUS.Expired]: 'error',
  [CHECKOUT_SESSION_STATUS.Active]: 'success',
  [CHECKOUT_SESSION_STATUS.PastDue]: 'warning',
  [CHECKOUT_SESSION_STATUS.Cancelled]: 'secondary'
}
const STATUS_BADGE_STYLE_MAP: Record<string, { bgColor: string; textColor: string }> = {
  [CHECKOUT_SESSION_STATUS.Pending]: { bgColor: '#FFF4E5', textColor: '#DD7615' },
  [CHECKOUT_SESSION_STATUS.Incomplete]: { bgColor: '#FFF4E5', textColor: '#DD7615' },
  [CHECKOUT_SESSION_STATUS.Expired]: { bgColor: '#FFE0E0', textColor: '#B00101' },
  [CHECKOUT_SESSION_STATUS.Active]: { bgColor: '#28C76F29', textColor: '#28C76F' },
  [CHECKOUT_SESSION_STATUS.PastDue]: { bgColor: '#FFF4E5', textColor: '#DD7615' },
  [CHECKOUT_SESSION_STATUS.Cancelled]: { bgColor: '#F1F0F2', textColor: '#6E6B7B' }
}

const getPaymentStatus = (subscription: any): { label: string; color: RoleColor } => {
  const status: string | undefined = subscription?.status || subscription?.customer_subscription?.status
  if (status && STATUS_COLOR_MAP[status]) {
    return {
      label: status.replace(/_/g, ' ').replace(/\b\w/g, (char: string) => char.toUpperCase()),
      color: STATUS_COLOR_MAP[status]
    }
  }

  const paymentStatus = subscription?.json_response?.payment_status
  const sessionStatus = subscription?.json_response?.status

  if (paymentStatus === 'paid') return { label: 'Paid', color: 'success' }
  if (sessionStatus === 'expired') return { label: 'Overdue', color: 'error' }
  if (sessionStatus === 'complete' && paymentStatus !== 'paid') return { label: 'Failed', color: 'error' }
  if (subscription?.is_link_active === false && sessionStatus !== 'complete') {
    return { label: 'Cancelled', color: 'secondary' }
  }

  return { label: 'Pending', color: 'warning' }
}

const CANCEL_TOOLTIP_MAP: Record<string, string> = {
  [CHECKOUT_SESSION_STATUS.Active]: 'Cancel Subscription',
  [CHECKOUT_SESSION_STATUS.Pending]: 'Payment is still pending',
  [CHECKOUT_SESSION_STATUS.Incomplete]: 'Payment is incomplete',
  [CHECKOUT_SESSION_STATUS.PastDue]: 'Subscription is past due',
  [CHECKOUT_SESSION_STATUS.Cancelled]: 'Subscription is already cancelled',
  [CHECKOUT_SESSION_STATUS.Expired]: 'Subscription has expired'
}

const getCancelSubscriptionState = (subscription: any): { cancellable: boolean; tooltip: string } => {
  const status: string | undefined = subscription?.status || subscription?.customer_subscription?.status

  return {
    cancellable: status === CHECKOUT_SESSION_STATUS.Active,
    tooltip: (status && CANCEL_TOOLTIP_MAP[status]) || 'Subscription is not eligible for cancellation'
  }
}

const formatDate = (value: any) => (value ? new Date(value).toLocaleString() : '-')

const SubscriptionsList = () => {
  const [searchFilter, setSearchFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: '' })
  const [result, setResult] = useState([])
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const [viewDrawerAction, setViewDrawerAction] = useState(false)
  const [viewData, setViewData] = useState<any>(null)
  const [isViewLoading, setIsViewLoading] = useState(false)
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false)
  const [cancelTarget, setCancelTarget] = useState<any>(null)
  const [cancelTiming, setCancelTiming] = useState('immediate')
  const [isCancelling, setIsCancelling] = useState(false)
  const [isFetchingCancelTarget, setIsFetchingCancelTarget] = useState(false)
  const [managementModalOpen, setManagementModalOpen] = useState(false)
  const [updateDrawerOpen, setUpdateDrawerOpen] = useState(false)
  const [updateTarget, setUpdateTarget] = useState<any>(null)
  const [isFetchingUpdateTarget, setIsFetchingUpdateTarget] = useState(false)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  const getSubscriptionListApi = async (mbPagination: ICommonPagination) => {
    try {
      const response = await SUBSCRIPTION_GET_ALL(mbPagination)
      if (response.code === 200 || response.code === '200') {
        const mappedResult = response.data.result.map((item: any) => {
          const cancelState = getCancelSubscriptionState(item)

          return {
            ...item,
            link_status_display: item.is_link_active ? '1' : '0',
            cancellable_display: cancelState.cancellable ? '1' : '0',
            cancel_tooltip: cancelState.tooltip,
            status_display: item.status
              ? item.status.replace(/_/g, ' ').replace(/\b\w/g, (char: string) => char.toUpperCase())
              : '-',
            amount_display:
              item.amount_total !== null
                ? formatCurrencyAmount(item.amount_total, item.currency || item.json_response?.currency)
                : '-'
          }
        })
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
    getSubscriptionListApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getSubscriptionListApi({
      ...pagination,
      sort_by: orderSort == undefined ? 'id' : orderSort.map((t: any) => t.field),
      order_by: orderSort == undefined ? 'DESC' : orderSort.map((t: any) => t.sort)
    })
  }

  const searchSubscriptions = async () => {
    getSubscriptionListApi({
      ...pagination,
      current_page: 1,
      search_text: searchFilter,
      status: (statusFilter || undefined) as any
    })
  }

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
    }

    if (searchFilter) {
      timerRef.current = setTimeout(() => {
        searchSubscriptions()
      }, SEARCH_DELAY_TIME)
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current)
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchFilter])

  const handleStatusFilterChange = (event: any) => {
    const value = event.target.value
    setStatusFilter(value)
    getSubscriptionListApi({
      ...pagination,
      current_page: 1,
      search_text: searchFilter,
      status: (value || undefined) as any
    })
  }

  const toggleViewDrawer = () => setViewDrawerAction(!viewDrawerAction)

  const viewOnClickHandler = async (row: any) => {
    setViewData(null)
    toggleViewDrawer()
    setIsViewLoading(true)
    try {
      const response = await SUBSCRIPTION_GET_BY_ID(row.id)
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

  const openCancelConfirm = (subscriptionDetail: any) => {
    setCancelTarget(subscriptionDetail)
    setCancelTiming('immediate')
    setCancelConfirmOpen(true)
  }

  const toggleCancelConfirm = () => {
    setCancelConfirmOpen(!cancelConfirmOpen)
    if (cancelConfirmOpen) {
      setCancelTarget(null)
      setCancelTiming('immediate')
    }
  }

  const cancelOnClickHandler = async (row: any) => {
    if (isFetchingCancelTarget) return
    setIsFetchingCancelTarget(true)
    try {
      const response = await SUBSCRIPTION_GET_BY_ID(row.id)
      if (response.code === 200 || response.code === '200') {
        const cancelState = getCancelSubscriptionState(response.data)
        if (!cancelState.cancellable) {
          return toast.error(cancelState.tooltip)
        }
        openCancelConfirm(response.data)
      } else {
        toast.error(response?.message || response?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setIsFetchingCancelTarget(false)
    }
  }

  const confirmCancelSubscription = async () => {
    if (!cancelTarget) return
    setIsCancelling(true)
    try {
      const payload = {
        subscription_id:
          cancelTarget?.customer_subscription?.subscription_id || cancelTarget?.json_response?.subscription || '',
        id_customer_subscription_plan: String(cancelTarget?.id ?? ''),
        cancel_at_period_end: cancelTiming === 'next_cycle'
      }
      const response = await SUBSCRIPTION_CANCEL(payload)
      if (response.code === 200 || response.code === '200') {
        toast.success(response.message || 'Subscription cancelled successfully')
        setCancelConfirmOpen(false)
        setCancelTarget(null)
        if (viewData?.id === cancelTarget.id) {
          setViewData((prev: any) => (prev ? { ...prev, is_link_active: false } : prev))
        }
        getSubscriptionListApi(pagination)
      } else {
        toast.error(response?.message || response?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setIsCancelling(false)
    }
  }

  const updateSubscriptionOnClickHandler = async (row: any) => {
    if (isFetchingUpdateTarget) return
    setIsFetchingUpdateTarget(true)
    try {
      const response = await SUBSCRIPTION_GET_BY_ID(row.id)
      if (response.code === 200 || response.code === '200') {
        setUpdateTarget(response.data)
        setUpdateDrawerOpen(true)
      } else {
        toast.error(response?.message || response?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setIsFetchingUpdateTarget(false)
    }
  }

  const column = [
    {
      width: 160,
      headerName: 'Action',
      field: 'action',
      updateSubscription: true,
      updateSubscriptionOnClick: updateSubscriptionOnClickHandler,
      view: 'view',
      viewOnClick: viewOnClickHandler,
      cancelSubscription: true,
      cancelSubscriptionOnClick: cancelOnClickHandler,
      cancelTooltipField: 'cancel_tooltip',
      value: 'cancellable_display'
    },
    {
      width: 200,
      value: 'company_name',
      headerName: 'Client',
      field: 'company_name',
      text: 'text'
    },
    {
      width: 120,
      value: 'amount_display',
      headerName: 'Amount',
      field: 'amount_total',
      text: 'text',
      sortable: false
    },
    {
      width: 220,
      value: 'email',
      headerName: 'Email',
      field: 'email',
      text: 'text',
      sortable: false
    },
    {
      width: 260,
      value: 'session_url',
      headerName: 'Payment Link',
      field: 'session_url',
      link: true,
      sortable: false
    },
    {
      width: 160,
      value: 'created_date',
      headerName: 'Created Date',
      field: 'created_date',
      date: true,
      sortable: false
    },
    {
      width: 150,
      headerName: 'Status',
      field: 'status',
      value: 'status_display',
      colorValue: 'status',
      statusChip: true,
      statusColorMap: STATUS_BADGE_STYLE_MAP,
      sortable: false
    }
  ]

  const paymentStatus = getPaymentStatus(viewData)
 
  const isLinkExpired =
    viewData?.link_status === 'expired' || viewData?.json_response?.status === 'expired'

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Box sx={{ display: 'flex', alignItems: 'center'}}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <TCCTableHeader
              value={searchFilter}
              searchPlaceholder='Search by client or email'
              onChange={(e: any) => {
                setSearchFilter(e.target.value)
                if (e.target.value === '') {
                  getSubscriptionListApi({
                    ...pagination,
                    current_page: 1,
                    search_text: e.target.value,
                    status: (statusFilter || undefined) as any
                  })
                }
              }}
              dropdown1Options={STATUS_FILTER_OPTIONS}
              dropdown1Value={statusFilter}
              onDropdown1Change={handleStatusFilterChange}
            />
          </Box>
          <WebButton
            variant='contained'
            fontColor='white'
            sx={{ mr: 2, flexShrink: 0 }}
            startIcon={<Icon icon='tabler:settings-dollar' />}
            onClick={() => setManagementModalOpen(true)}
          >
            Add New Subscription
          </WebButton>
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
          iconTitle='Subscription'
        />
      </Grid>

      <Drawer
        open={viewDrawerAction}
        anchor='right'
        variant='temporary'
        onClose={toggleViewDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 320, sm: 660 } } }}
      >
        <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
          <DrawerHeader title='Subscription Details' onClick={toggleViewDrawer} />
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
                    bgcolor: theme => hexToRGBA(getRoleMain(theme, paymentStatus.color), 0.06),
                    borderLeft: theme => `4px solid ${getRoleMain(theme, paymentStatus.color)}`
                  }}
                >
                  <CustomAvatar skin='light' color={paymentStatus.color} variant='rounded' sx={{ width: 46, height: 46 }}>
                    <Icon icon='tabler:building' fontSize='1.375rem' />
                  </CustomAvatar>
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
                      <Typography variant='h6' sx={{ fontWeight: 600, lineHeight: 1.3 }}>
                        {viewData?.company_name || '-'}
                      </Typography>
                      <CustomChip
                        rounded
                        skin='light'
                        size='small'
                        label={paymentStatus.label}
                        color={paymentStatus.color}
                        sx={{ flexShrink: 0 }}
                      />
                    </Box>
                    {viewData?.email && (
                      <Typography variant='body2' sx={{ color: 'text.secondary', mt: 1 }}>
                        {viewData.email}
                      </Typography>
                    )}
                    <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mt: 3 }}>
                      <Typography variant='h4' sx={{ fontWeight: 700, color: 'text.primary', lineHeight: 1 }}>
                        {viewData?.json_response?.amount_total !== undefined && viewData?.json_response?.amount_total !== null
                          ? formatCurrencyAmount(
                              Number(viewData.json_response.amount_total).toFixed(2),
                              viewData?.json_response?.currency
                            )
                          : '-'}
                      </Typography>
                      {(viewData?.json_response?.currency || viewData?.customer_subscription?.billing_cycle) && (
                        <Typography sx={{ color: 'text.secondary', fontSize: 13 }}>
                          {[
                            viewData?.json_response?.currency?.toUpperCase(),
                            viewData?.customer_subscription?.billing_cycle
                          ]
                            .filter(Boolean)
                            .join(' / ')}
                        </Typography>
                      )}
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
                        icon: 'tabler:credit-card',
                        label: 'Gateway',
                        value: 'Stripe',
                        color: 'info' as RoleColor,
                        fullWidth: false
                      },
                      {
                        icon: 'tabler:link',
                        label: 'Link Status',
                        value: viewData?.link_status || (viewData?.is_link_active ? 'Active' : 'Inactive'),
                        color: (viewData?.is_link_active ? 'success' : 'error') as RoleColor,
                        capitalize: true,
                        fullWidth: false
                      },
                      {
                        icon: 'tabler:calendar',
                        label: 'Created Date',
                        value: formatDate(
                          viewData?.start_date ||
                            viewData?.customer_subscription?.start_date ||
                            viewData?.customer_subscription?.subscription_plans?.[0]?.start_date
                        ),
                        color: 'secondary' as RoleColor,
                        fullWidth: false
                      },
                      {
                        icon: 'tabler:key',
                        label: 'Company Key',
                        value: viewData?.json_response?.metadata?.company_key,
                        color: 'primary' as RoleColor,
                        fullWidth: false
                      },
                      {
                        icon: 'tabler:calendar-due',
                        label: isLinkExpired ? 'Link Expire Date' : 'Next Billing Date',
                        value: isLinkExpired
                          ? formatDate(viewData?.json_response?.expires_at)
                          : formatDate(
                              viewData?.next_billing_date ||
                                viewData?.customer_subscription?.next_billing_date ||
                                viewData?.customer_subscription?.subscription_plans?.[0]?.next_billing_date
                            ),
                        color: 'info' as RoleColor,
                        fullWidth: false
                      },
                      {
                        icon: 'tabler:repeat',
                        label: 'Billing Cycle',
                        value: viewData?.customer_subscription?.billing_cycle,
                        color: 'secondary' as RoleColor,
                        capitalize: true,
                        fullWidth: false
                      }
                    ].map((item, index) => (
                      <Grid
                        item
                        xs={item.fullWidth ? 12 : 6}
                        key={item.label}
                        sx={{
                          p: 4,
                          borderTop: theme => (index >= 2 ? `1px solid ${theme.palette.divider}` : 'none'),
                          borderLeft: theme =>
                            !item.fullWidth && index % 2 === 1 ? `1px solid ${theme.palette.divider}` : 'none'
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

                {!!(viewData?.plan_details || viewData?.customer_subscription?.subscription_plans)?.length && (
                  <Box sx={{ mb: 5 }}>
                    <Typography
                      variant='caption'
                      sx={{ color: 'text.disabled', textTransform: 'uppercase', letterSpacing: 0.4 }}
                    >
                      Plan Details
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
                      {(viewData?.plan_details || viewData?.customer_subscription?.subscription_plans || []).map(
                        (planItem: any) => (
                          <Box
                            key={planItem.id || planItem.plan_id}
                            sx={{
                              display: 'flex',
                              alignItems: 'flex-start',
                              gap: 2,
                              p: 3,
                              borderRadius: 2,
                              bgcolor: 'background.paper',
                              border: theme => `1px solid ${theme.palette.divider}`
                            }}
                          >
                            <Box
                              sx={{
                                width: 28,
                                height: 28,
                                flexShrink: 0,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                borderRadius: '50%',
                                color: 'success.main',
                                bgcolor: theme => hexToRGBA(theme.palette.success.main, 0.12)
                              }}
                            >
                              <Icon icon='tabler:box' fontSize='0.95rem' />
                            </Box>
                            <Box sx={{ minWidth: 0 }}>
                              <Typography sx={{ fontWeight: 600, fontSize: 14 }}>
                                {planItem?.plan_name ||
                                  planItem?.plan_details?.plan_name ||
                                  `Plan #${planItem?.plan_id || planItem?.id}`}
                              </Typography>
                              {(planItem?.plan_note || planItem?.plan_details?.plan_note) && (
                                <Typography sx={{ color: 'text.secondary', fontSize: 12.5, mt: 0.5 }}>
                                  {planItem?.plan_note || planItem?.plan_details?.plan_note}
                                </Typography>
                              )}
                              {planItem?.plan_amount && (
                                <Typography sx={{ color: 'text.disabled', fontSize: 12, mt: 0.5 }}>
                                  {planItem.plan_amount} {planItem.plan_currency?.toUpperCase() || ''}
                                </Typography>
                              )}
                              {!!planItem?.affected_modules?.length && (
                                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 3 }}>
                                  {Array.from(new Set<number>(planItem.affected_modules)).map((moduleId: number) => {
                                    const moduleOption = MODULE_OPTIONS.find(option => option.id === moduleId)
                                    if (!moduleOption) return null
                                    const moduleColor: RoleColor = MODULE_COLOR_MAP[moduleId] || 'primary'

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
                                  })}
                                </Box>
                              )}
                            </Box>
                          </Box>
                        )
                      )}
                    </Box>
                  </Box>
                )}
 
              </>
            )}
          </Box>
        </Box>
      </Drawer>

      <Dialog open={cancelConfirmOpen} onClose={toggleCancelConfirm} aria-labelledby='cancel-subscription-title'>
        <DialogTitle id='cancel-subscription-title'>Cancel this subscription?</DialogTitle>
        <DialogContent sx={{ minWidth: 340 }}>
          <DialogContentText>
            {cancelTarget?.company_name ? `This will cancel the subscription for "${cancelTarget.company_name}". ` : ''}
            This action is permanent — once cancelled, this payment link cannot be reactivated.
          </DialogContentText>
          <Box sx={{ mt: 4 }}>
            <TccSelect
              fullWidth
              label='When should it end?'
              title='label'
              Options={CANCEL_TIMING_OPTIONS}
              value={cancelTiming}
              onChange={(event: any) => setCancelTiming(event.target.value)}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <WebButton
            isLoading={isCancelling}
            fontColor='red'
            id='delete-button'
            onClick={confirmCancelSubscription}
          >
            Yes, Cancel
          </WebButton>
          <WebButton fontColor='black' isLoading={false} disabled={isCancelling} onClick={toggleCancelConfirm}>
            No, Keep It
          </WebButton>
        </DialogActions>
      </Dialog>

      <SubscriptionManagementModal
        open={managementModalOpen}
        onClose={() => setManagementModalOpen(false)}
        onSuccess={() => getSubscriptionListApi(pagination)}
      />

      <SubscriptionUpdateDrawer
        open={updateDrawerOpen}
        subscription={updateTarget}
        onClose={() => {
          setUpdateDrawerOpen(false)
          setUpdateTarget(null)
        }}
        onSuccess={() => getSubscriptionListApi(pagination)}
      />
    </Grid>
  )
}

export default SubscriptionsList

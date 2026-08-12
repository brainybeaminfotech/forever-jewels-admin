// ** MUI Imports
import { Drawer, Box, Typography, FormHelperText } from '@mui/material'
import { useEffect, useState } from 'react'
import { Icon } from '@iconify/react'
import { toast } from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { SUBSCRIPTION_DOWNGRADE, SUBSCRIPTION_PLAN_GET_ALL, SUBSCRIPTION_UPGRADE } from 'src/services/AdminServices'
import WebButton from 'src/componets/Button'
import TccSelect from 'src/customComponents/Form-Elements/select'
import TCCAutoComplete from 'src/customComponents/Form-Elements/auto-complete'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { hexToRGBA } from 'src/@core/utils/hex-to-rgba'
import { UPDATABLE_SUBSCRIPTION_STATUSES } from 'src/data/enum'
import { formatCurrencyAmount } from 'src/customComponents/subscription/moduleDisplay'

const ACTION_TYPE_OPTIONS = [
  { id: 'upgrade', label: 'Upgrade' },
  { id: 'downgrade', label: 'Downgrade' }
]

const INTERVAL_ABBREVIATION: Record<string, string> = { month: 'mo', year: 'yr' }

const ACTION_COPY: Record<string, { title: string; subtitle: string }> = {
  '': {
    title: 'Update Subscription',
    subtitle: "Choose whether to upgrade or downgrade this client's plan."
  },
  upgrade: {
    title: 'Upgrade Subscription',
    subtitle: 'Move this client to a higher-tier plan — takes effect immediately with prorated billing.'
  },
  downgrade: {
    title: 'Downgrade Subscription',
    subtitle: 'Move this client to a lower-tier plan — takes effect at the next billing cycle, no proration.'
  }
}

interface ISubscriptionUpdateDrawerProps {
  open: boolean
  onClose: () => void
  subscription: any
  onSuccess?: () => void
}

const FormControlBlock = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <Box>
    <InputFieldWrapper label={label}>{children}</InputFieldWrapper>
  </Box>
)

const SubscriptionUpdateDrawer = ({ open, onClose, subscription, onSuccess }: ISubscriptionUpdateDrawerProps) => {
  const [plans, setPlans] = useState<any[]>([])
  const [actionType, setActionType] = useState('')
  const [selectedPlans, setSelectedPlans] = useState<any[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Proration Behavior is derived from Action Type, not user-selectable:
  // Upgrade always creates prorations, Downgrade never does.
  const prorationBehavior = actionType === 'downgrade' ? 'none' : actionType === 'upgrade' ? 'create_prorations' : ''

  useEffect(() => {
    if (!open) return

    const getPlansApi = async () => {
      try {
        const response = await SUBSCRIPTION_PLAN_GET_ALL({ no_pagination: 1 } as any)
        if (response.code === 200 || response.code === '200') {
          setPlans((response.data || []).filter((plan: any) => plan.is_active === '1'))
        }
      } catch (e: any) {
        toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    }
    getPlansApi()
  }, [open])

  const resetState = () => {
    setActionType('')
    setSelectedPlans([])
    setErrors({})
  }

  const handleClose = () => {
    resetState()
    onClose()
  }


  const currentPlans =
    subscription?.plan_details || subscription?.customer_subscription?.subscription_plans || []

  const toPlanOption = (plan: any) => ({
    id: plan.id || plan.plan_id,
    planLabel: `${plan.plan_name || plan.plan_details?.plan_name} — ${formatCurrencyAmount(
      plan.plan_amount || plan.plan_details?.plan_amount,
      plan.plan_currency || plan.plan_details?.plan_currency
    )}/${INTERVAL_ABBREVIATION[plan.plan_interval_type || plan.plan_details?.plan_interval_type] || plan.plan_interval_type || plan.plan_details?.plan_interval_type}`,
    plan_note: plan.plan_note || plan.plan_details?.plan_note
  })

  const currentPlanIds = currentPlans.map((plan: any) => plan.id || plan.plan_id)
  const planOptions =
    actionType === 'downgrade'
      ? currentPlans.map(toPlanOption)
      : plans.filter(plan => !currentPlanIds.includes(plan.id)).map(toPlanOption)

  const copy = ACTION_COPY[actionType] || ACTION_COPY['']
  const subscriptionStatus: string | undefined = subscription?.status || subscription?.customer_subscription?.status
  const isSubscriptionActive = UPDATABLE_SUBSCRIPTION_STATUSES.includes(subscriptionStatus as any)

  const handleUpdateSubscription = async () => {
    if (!isSubscriptionActive) {
      return toast.error('This subscription is not eligible for an upgrade or downgrade yet')
    }

    const nextErrors: Record<string, string> = {}
    if (!actionType) nextErrors.actionType = 'This field is required'
    if (!selectedPlans.length) nextErrors.selectedPlans = 'This field is required'

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      return toast.error('All fields are required')
    }

    const subscriptionId = subscription?.customer_subscription?.subscription_id
    const customerId = subscription?.customer_subscription?.customer_id
    const companyInfoId = subscription?.company_info_id

    if (!subscriptionId || !customerId || !companyInfoId) {
      return toast.error('This record is missing subscription/customer details required to update it')
    }

    const payload: any = {
      subscription_id: subscriptionId,
      customer_id: customerId,
      company_info_id: String(companyInfoId),
      proration_behavior: prorationBehavior
    }

    if (actionType === 'downgrade') {
      payload.remove_plan_ids = selectedPlans.map(plan => plan.id)
    } else {
      payload.add_plan_ids = selectedPlans.map(plan => plan.id)
    }

    setIsSubmitting(true)
    try {
      const response =
        actionType === 'downgrade' ? await SUBSCRIPTION_DOWNGRADE(payload) : await SUBSCRIPTION_UPGRADE(payload)

      const isSuccess =
        response.code === 200 || response.code === '200' || response.status === 'success' || response.success === true
      const responseMessage = response?.message || response?.msg || response?.data?.message

      if (isSuccess) {
        toast.success(responseMessage || `Subscription ${actionType}d successfully`)
        onSuccess?.()
        handleClose()
      } else {
        toast.error(responseMessage || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Drawer
      open={open}
      anchor='right'
      variant='temporary'
      onClose={handleClose}
      ModalProps={{ keepMounted: true }}
      sx={{ '& .MuiDrawer-paper': { width: { xs: 320, sm: 660 } } }}
    >
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <DrawerHeader title={copy.title} onClick={handleClose} />

        <Box sx={{ px: 6, pb: 4, mt: -3 }}>
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            {copy.subtitle}
          </Typography>
        </Box>

        <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', px: 6, py: 5 }}>
          {!isSubscriptionActive && (
            <Box
              sx={{
                display: 'flex',
                gap: 2,
                mb: 5,
                p: 3,
                borderRadius: 2,
                bgcolor: theme => hexToRGBA(theme.palette.warning.main, 0.08)
              }}
            >
              <Icon
                icon='tabler:alert-triangle'
                style={{ flexShrink: 0, marginTop: 2, color: 'inherit' }}
                fontSize='1rem'
              />
              <Typography sx={{ fontSize: 12.5, color: 'text.secondary' }}>
                This subscription is {' '}
                <Box component='span' sx={{ fontWeight: 600, color: 'text.primary', textTransform: 'capitalize' }}>
                  {subscriptionStatus || 'pending'}
                </Box>
                . You'll be able to upgrade or downgrade once the payment is completed and the subscription is live.
              </Typography>
            </Box>
          )}

          {!!currentPlans.length && (
            <Box sx={{ mb: 5 }}>
              <Typography
                variant='caption'
                sx={{ color: 'text.disabled', textTransform: 'uppercase', letterSpacing: 0.4 }}
              >
                Current Plans
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 2 }}>
                {currentPlans.map((planItem: any) => (
                  <Box
                    key={planItem.id || planItem.plan_id}
                    sx={{
                      px: 3,
                      py: 1.5,
                      borderRadius: 5,
                      fontSize: 13,
                      fontWeight: 500,
                      color: 'text.secondary',
                      bgcolor: 'action.hover'
                    }}
                  >
                    {planItem?.plan_name || planItem?.plan_details?.plan_name || `Plan #${planItem?.plan_id || planItem?.id}`}
                  </Box>
                ))}
              </Box>
            </Box>
          )}

          <FormControlBlock label='Action Type'>
            <TccSelect
              fullWidth
              label=''
              title='label'
              disabled={!isSubscriptionActive}
              error={!!errors.actionType}
              Options={ACTION_TYPE_OPTIONS}
              value={actionType}
              onChange={(event: any) => {
                setActionType(event.target.value)
                setSelectedPlans([])
                setErrors(prev => ({ ...prev, actionType: '' }))
              }}
            />
            {errors.actionType && <FormHelperText sx={{ color: 'error.main' }}>{errors.actionType}</FormHelperText>}
          </FormControlBlock>

          <Box sx={{ mt: 4 }}>
            <FormControlBlock label={actionType === 'downgrade' ? 'Select Plans to Remove' : 'Select New Plans'}>
              <TCCAutoComplete
                multiple
                fullWidth
                filterSelectedOptions
                disabled={!isSubscriptionActive}
                error={!!errors.selectedPlans}
                options={planOptions}
                getOptionLabel={(option: any) => option?.planLabel || ''}
                isOptionEqualToValue={(option: any, val: any) => option.id === val.id}
                value={selectedPlans}
                onChange={(event: any, newValue: any) => {
                  setSelectedPlans(newValue || [])
                  setErrors(prev => ({ ...prev, selectedPlans: '' }))
                }}
              />
              {errors.selectedPlans && (
                <FormHelperText sx={{ color: 'error.main' }}>{errors.selectedPlans}</FormHelperText>
              )}
            </FormControlBlock>
          </Box>

          <Typography sx={{ mt: 4, fontSize: 12, color: 'text.disabled' }}>
            Changes apply to the next billing cycle by default.
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mt: 5 }}>
            <WebButton
              isLoading={isSubmitting}
              disabled={!isSubscriptionActive}
              variant='contained'
              fontColor='white'
              onClick={handleUpdateSubscription}
            >
              {copy.title}
            </WebButton>
            <WebButton fontColor='black' variant='outlined' color='secondary' onClick={handleClose}>
              Cancel
            </WebButton>
          </Box>
        </Box>
      </Box>
    </Drawer>
  )
}

export default SubscriptionUpdateDrawer

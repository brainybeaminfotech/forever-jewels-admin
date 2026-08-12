// ** MUI Imports
import { Drawer, Box, Typography, FormHelperText } from '@mui/material'
import { useEffect, useState } from 'react'
import { Icon } from '@iconify/react'
import { toast } from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { COMPANY_LIST_GET_ALL, SUBSCRIPTION_GENERATE_LINK, SUBSCRIPTION_PLAN_GET_ALL } from 'src/services/AdminServices'
import WebButton from 'src/componets/Button'
import TccSelect from 'src/customComponents/Form-Elements/select'
import TCCAutoComplete from 'src/customComponents/Form-Elements/auto-complete'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { hexToRGBA } from 'src/@core/utils/hex-to-rgba'
import {
  formatCurrencyAmount,
  normalizeIdList,
  MODULE_OPTIONS,
  MODULE_COLOR_MAP,
  ModuleIcon,
  getRoleMain
} from 'src/customComponents/subscription/moduleDisplay'

const INTERVAL_ABBREVIATION: Record<string, string> = { month: 'mo', year: 'yr' }

interface ISubscriptionManagementModalProps {
  open: boolean
  onClose: () => void
  onSuccess?: () => void
}

const FormControlBlock = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <Box>
    <InputFieldWrapper label={label}>{children}</InputFieldWrapper>
  </Box>
)

const SubscriptionManagementModal = ({ open, onClose, onSuccess }: ISubscriptionManagementModalProps) => {
  const [plans, setPlans] = useState<any[]>([])
  const [linkPlans, setLinkPlans] = useState<any[]>([])
  const [companies, setCompanies] = useState<any[]>([])
  const [selectedCompanyId, setSelectedCompanyId] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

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

    const getCompaniesApi = async () => {
      try {
        const response = await COMPANY_LIST_GET_ALL()
        if (response.code === 200 || response.code === '200') {
          setCompanies(response.data || [])
        }
      } catch (e: any) {
        toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    }

    getPlansApi()
    getCompaniesApi()
  }, [open])

  const resetState = () => {
    setLinkPlans([])
    setSelectedCompanyId('')
    setErrors({})
  }

  const handleClose = () => {
    resetState()
    onClose()
  }

  const planOptions = plans.map(plan => ({
    id: plan.id,
    planLabel: `${plan.plan_name} — ${formatCurrencyAmount(plan.plan_amount, plan.plan_currency)}/${
      INTERVAL_ABBREVIATION[plan.plan_interval_type] || plan.plan_interval_type
    }`,
    plan_name: plan.plan_name,
    plan_note: plan.plan_note,
    plan_amount: plan.plan_amount,
    plan_currency: plan.plan_currency,
    affected_modules: normalizeIdList(plan.affected_modules)
  }))

  const handleCompanyChange = (event: any) => {
    const companyId = event.target.value
    setSelectedCompanyId(companyId)
    setErrors(prev => ({ ...prev, selectedCompanyId: '' }))

    const company = companies.find((c: any) => c.id === companyId)
    const companyPlanIds = normalizeIdList(
      company?.last_generated_link?.plan_ids ||
        (company?.last_generated_link?.plan_details || []).map((plan: any) => plan.id)
    )

    setLinkPlans(planOptions.filter(option => companyPlanIds.includes(option.id)))
  }

  const handleGeneratePaymentLink = async () => {
    const nextErrors: Record<string, string> = {}
    if (!linkPlans.length) nextErrors.linkPlans = 'This field is required'
    if (!selectedCompanyId) nextErrors.selectedCompanyId = 'This field is required'

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      return toast.error('All fields are required')
    }

    const selectedCompany = companies.find(company => company.id === selectedCompanyId)

    const payload = {
      plan_ids: linkPlans.map(plan => plan.id),
      email: selectedCompany?.company_email,
      company_id: selectedCompany?.id
    }

    setIsSubmitting(true)
    try {
      const response = await SUBSCRIPTION_GENERATE_LINK(payload)

      // On a 400, the wrapper returns the raw axios error response instead of
      // flattening it, so the actual API body lives under `response.data`.
      const apiCode = response?.code ?? response?.data?.code
      const apiMessage = response?.message ?? response?.data?.message
      const isSuccess = apiCode === 200 || apiCode === '200' || response?.status === 'success'

      if (isSuccess) {
        toast.success(apiMessage || 'Payment link generated successfully')
        onSuccess?.()
        handleClose()
      } else {
        toast.error(apiMessage || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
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
      sx={{ '& .MuiDrawer-paper': { width: { xs: 320, sm: 760 } } }}
    >
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <DrawerHeader title='Generate Payment Link' onClick={handleClose} />

        <Box sx={{ px: 6, pb: 4, mt: -3 }}>
          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
            Generate a payment invitation link for enterprise clients.
          </Typography>
        </Box>

        <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', px: 6, py: 5 }}>
          <FormControlBlock label='Select Company'>
            <TccSelect
              fullWidth
              label=''
              title='company_name'
              error={!!errors.selectedCompanyId}
              Options={companies}
              value={selectedCompanyId}
              onChange={handleCompanyChange}
            />
            {errors.selectedCompanyId && (
              <FormHelperText sx={{ color: 'error.main' }}>{errors.selectedCompanyId}</FormHelperText>
            )}
          </FormControlBlock>

          <Box sx={{ mt: 4 }}>
            <FormControlBlock label='Select Plans'>
              <TCCAutoComplete
                multiple
                fullWidth
                filterSelectedOptions
                error={!!errors.linkPlans}
                options={planOptions}
                getOptionLabel={(option: any) => option?.planLabel || ''}
                isOptionEqualToValue={(option: any, val: any) => option.id === val.id}
                value={linkPlans}
                onChange={(event: any, newValue: any) => {
                  setLinkPlans(newValue || [])
                  setErrors(prev => ({ ...prev, linkPlans: '' }))
                }}
              />
              {errors.linkPlans && <FormHelperText sx={{ color: 'error.main' }}>{errors.linkPlans}</FormHelperText>}
            </FormControlBlock>
          </Box>

          {!!linkPlans.length && (
            <Box sx={{ mt: 5 }}>
              <Typography
                variant='caption'
                sx={{ color: 'text.disabled', textTransform: 'uppercase', letterSpacing: 0.4 }}
              >
                Plan Details
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', mt: 2 }}>
                {linkPlans.map((plan: any, index: number) => (
                  <Box
                    key={plan.id}
                    sx={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 3,
                      py: 4,
                      borderTop: index > 0 ? theme => `1px solid ${theme.palette.divider}` : 'none'
                    }}
                  >
                    <Box
                      sx={{
                        width: 32,
                        height: 32,
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '50%',
                        color: 'success.main',
                        bgcolor: theme => hexToRGBA(theme.palette.success.main, 0.12)
                      }}
                    >
                      <Icon icon='tabler:package' fontSize='1rem' />
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography sx={{ fontWeight: 600 }}>{plan.plan_name}</Typography>
                      {plan.plan_note && (
                        <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                          {plan.plan_note}
                        </Typography>
                      )}
                      <Typography variant='body2' sx={{ color: 'text.disabled', mt: 1 }}>
                        {formatCurrencyAmount(plan.plan_amount, plan.plan_currency)}{' '}
                        {plan.plan_currency?.toUpperCase() || ''}
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 2 }}>
                        {(plan.affected_modules || []).length ? (
                          Array.from(new Set<number>(plan.affected_modules)).map((moduleId: number) => {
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
                          <Typography variant='body2' sx={{ color: 'text.secondary' }}>
                            -
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          )}

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mt: 5 }}>
            <WebButton isLoading={isSubmitting} variant='contained' fontColor='white' onClick={handleGeneratePaymentLink}>
              Generate Payment Link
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

export default SubscriptionManagementModal

import { useEffect, useState } from 'react'
import { Box, Dialog, Typography } from '@mui/material'
import { Icon } from '@iconify/react'
import WebButton from 'src/componets/Button'
import { hexToRGBA } from 'src/@core/utils/hex-to-rgba'
import { localStorageUtils } from 'src/utils/localStorageUtils'
import {
  getNotificationFlags,
  getOverdueSubscriptionDetail,
  subscribeToNotificationFlags,
  INotificationFlags,
  IOverdueSubscriptionDetail
} from 'src/utils/notificationStore'
import toast from 'react-hot-toast'
import { OVERDUE_SUBSCRIPTION_DIALOG } from 'src/utils/constant'

const DetailTile = ({ label, value, color }: { label: string; value: any; color?: string }) => (
  <Box>
    <Typography sx={{ fontSize: 12, color: 'text.secondary', mb: 0.5 }}>{label}</Typography>
    <Typography sx={{ fontSize: 14, fontWeight: 600, color: color || 'text.primary' }}>{value}</Typography>
  </Box>
)

const OverdueSubscriptionDialog = () => {
  const [flags, setFlags] = useState<INotificationFlags>(getNotificationFlags())
  const [detail, setDetail] = useState<IOverdueSubscriptionDetail>(getOverdueSubscriptionDetail())

  useEffect(() => {
    return subscribeToNotificationFlags(nextFlags => {
      setFlags(nextFlags)
      setDetail(getOverdueSubscriptionDetail())
    })
  }, [])

  const isSuperAdmin = !!localStorageUtils.getUserInfo()?.is_super_admin
  const open = flags.is_subscription_status && !isSuperAdmin

  return (
    <Dialog
      open={open}
      disableEscapeKeyDown
      maxWidth='md'
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 4,
          position: 'relative',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          '&::-webkit-scrollbar': { display: 'none' }
        }
      }}
    >
      <Box
        sx={{
          px: 8,
          pt: 4,
          pb: 4,
          textAlign: 'center',
          fontFamily: 'Montserrat',
          '& .MuiTypography-root, & .MuiButton-root': { fontFamily: 'Montserrat' }
        }}
      >
        <Box sx={{ position: 'relative', width: 140, height: 80, mx: 'auto'}}>
          {[
            { top: 6, left: 10, size: 6 },
            { top: 2, left: 32, size: 4 },
            { top: 22, left: 0, size: 4 },
            { top: 8, right: 6, size: 6 },
            { top: 30, right: 22, size: 4 },
            { top: 0, right: 34, size: 4 },
            { bottom: 10, left: 6, size: 5 },
            { bottom: 26, left: 22, size: 4 },
            { bottom: 4, right: 14, size: 5 },
            { bottom: 24, right: 0, size: 4 }
          ].map((dot, index) => (
            <Box
              key={index}
              sx={{
                position: 'absolute',
                top: dot.top,
                left: dot.left,
                right: dot.right,
                bottom: dot.bottom,
                width: dot.size,
                height: dot.size,
                borderRadius: '50%',
                bgcolor: theme => hexToRGBA(theme.palette.warning.main, 0.35)
              }}
            />
          ))}

          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: 64,
              height: 64,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '50%',
              color: 'warning.main',
              bgcolor: theme => hexToRGBA(theme.palette.warning.main, 0.12)
            }}
          >
            <Icon icon='tabler:alert-triangle' fontSize='2rem' />
          </Box>
        </Box>

        <Typography variant='h6' sx={{ fontWeight: 700, mb: 2 }}>
          {OVERDUE_SUBSCRIPTION_DIALOG.TITLE}
        </Typography>
        <Typography sx={{ color: 'text.secondary', fontSize: 14, mb: 6 }}>
          {OVERDUE_SUBSCRIPTION_DIALOG.EXPIRED_LINE_1}
          <br />
          {OVERDUE_SUBSCRIPTION_DIALOG.EXPIRED_LINE_2}
        </Typography>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 3,
            p: 4,
            mb: 4,
            borderRadius: 2,
            textAlign: 'left',
            bgcolor: '#EDF4FE'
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
              color: 'common.white',
              bgcolor: '#217ffd'
            }}
          >
            <Icon icon='tabler:info-circle' fontSize='0.9rem' style={{ marginLeft: '2px' }} />
          </Box>
          <Typography sx={{ fontSize: 14, fontWeight: 700, color: '#344b84' }}>
            {OVERDUE_SUBSCRIPTION_DIALOG.ATTENTION_REQUIRED}
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: 4,
            p: 4,
            mb: 6,
            borderRadius: 2,
            textAlign: 'left',
            bgcolor: theme => hexToRGBA(theme.palette.warning.main, 0.08),
            border: theme => `1px solid ${hexToRGBA(theme.palette.warning.main, 0.24)}`
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, flex: '1 1 220px', minWidth: 0 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '50%',
                color: 'warning.main',
                bgcolor: theme => hexToRGBA(theme.palette.warning.main, 0.16)
              }}
            >
              <Icon icon='tabler:building' fontSize='1.25rem' />
            </Box>

            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ fontWeight: 600, fontSize: 14 }}>
                {detail.clientName || OVERDUE_SUBSCRIPTION_DIALOG.CLIENT_FALLBACK}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', flexShrink: 0, gap: 5 }}>
            {detail.amountDue !== undefined && (
              <DetailTile
                label={OVERDUE_SUBSCRIPTION_DIALOG.AMOUNT_DUE_LABEL}
                value={`$${detail.amountDue}`}
                color='warning.main'
              />
            )}
            {detail.dueDate && (
              <DetailTile label={OVERDUE_SUBSCRIPTION_DIALOG.ORIGINAL_DUE_DATE_LABEL} value={detail.dueDate} />
            )}
            {detail.extendDays !== undefined && (
              <DetailTile label={OVERDUE_SUBSCRIPTION_DIALOG.DAYS_OVERDUE_LABEL} value={`${detail.extendDays} days`} />
            )}
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <WebButton
            variant='contained'
            fontColor='white'
            endIcon={<Icon icon='tabler:arrow-right' />}
            onClick={() => {
              if (detail.renewalUrl) {
                window.location.href = detail.renewalUrl
              } else {
                toast.error(OVERDUE_SUBSCRIPTION_DIALOG.PAYMENT_LINK_ERROR);
              }
            }}
            sx={{ bgcolor: '#132D5B', px: 5, '&:hover': { bgcolor: '#0D2245' } }}
          >
            {OVERDUE_SUBSCRIPTION_DIALOG.PAY_NOW}
          </WebButton>
        </Box>
      </Box>
    </Dialog>
  )
}

export default OverdueSubscriptionDialog

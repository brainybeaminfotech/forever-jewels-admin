import { useEffect, useRef, useState } from 'react'
import { Box, Typography } from '@mui/material'
import { Icon } from '@iconify/react'
import {
  getNotificationFlags,
  getOverdueSubscriptionDetail,
  subscribeToNotificationFlags,
  setNotificationBannerHeight,
  INotificationFlags,
  IOverdueSubscriptionDetail
} from 'src/utils/notificationStore'

const NotificationBanner = () => {
  const [flags, setFlags] = useState<INotificationFlags>(getNotificationFlags())
  const [detail, setDetail] = useState<IOverdueSubscriptionDetail>(getOverdueSubscriptionDetail())
  const bannerRef = useRef<HTMLDivElement | null>(null)

  const formatDate = (d: Date) =>
    d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
  const subscriptionExtendDayNum = Number(detail.subscriptionExtendDay) || 0
  let expiryDate = detail.dueDate
  let bannerMessage = detail.billingMessage
  if (detail.endDate && subscriptionExtendDayNum > 0) {
    const base = new Date(detail.endDate)
    if (!Number.isNaN(base.getTime())) {
      base.setDate(base.getDate() + subscriptionExtendDayNum)
      expiryDate = formatDate(base)
      if (bannerMessage && detail.dueDate) {
        bannerMessage = bannerMessage.split(detail.dueDate).join(expiryDate)
      }
    }
  }

  useEffect(() => {
    return subscribeToNotificationFlags(nextFlags => {
      setFlags(nextFlags)
      setDetail(getOverdueSubscriptionDetail())
    })
  }, [])
  useEffect(() => {
    const node = bannerRef.current
    if (!node) {
      setNotificationBannerHeight(0)

      return
    }

    const updateHeight = () => setNotificationBannerHeight(node.offsetHeight)
    updateHeight()

    const observer = new ResizeObserver(updateHeight)
    observer.observe(node)

    return () => {
      observer.disconnect()
      setNotificationBannerHeight(0)
    }
  }, [flags.is_notification_warning])

  if (!flags.is_notification_warning) return null

  return (
    <Box
      ref={bannerRef}
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
        flexWrap: 'wrap',
        px: 4,
        py: 2.5,
        background: 'linear-gradient(90deg, #C7580D 0%, #A5460A 100%)',
        color: 'common.white',
        position: 'sticky',
        top: 0,
        zIndex: theme => theme.zIndex.drawer + 1,
        fontFamily: 'Montserrat',
        '& .MuiTypography-root': { fontFamily: 'Montserrat' }
      }}
    >
      <Icon icon='tabler:alert-triangle-filled' fontSize='1.1rem' />
      <Typography sx={{ color: 'inherit', fontSize: 14, fontWeight: 500 }}>
        {bannerMessage || 'Please renew to avoid service interruption.'}
      </Typography>
      {expiryDate && (
        <Box
          sx={{
            flexShrink: 0,
            px: 3,
            py: 1,
            borderRadius: 5,
            fontSize: 12,
            fontWeight: 600,
            whiteSpace: 'nowrap',
            border: '1px solid rgba(255,255,255,0.4)'
          }}
        >
          EXPIRES ON: {expiryDate}
        </Box>
      )}
    </Box>
  )
}

export default NotificationBanner

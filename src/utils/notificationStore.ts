 
export interface INotificationFlags {
  is_notification_warning: boolean
  is_subscription_status: boolean
}

type Listener = (flags: INotificationFlags) => void

export interface IOverdueSubscriptionDetail {
  clientName?: string
  planNames?: string[]
  amountDue?: string | number
  dueDate?: string
  extendDays?: string | number
  subscriptionExtendDay?: string | number
  renewalUrl?: string
  billingMessage?: string
  endDate?: string
}

let flags: INotificationFlags = { is_notification_warning: false, is_subscription_status: false }
let overdueDetail: IOverdueSubscriptionDetail = {}
const listeners = new Set<Listener>()

const formatDate = (value?: string) => {
  if (!value) return undefined
  const date = new Date(value)

  return Number.isNaN(date.getTime())
    ? undefined
    : date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

export const setNotificationFlags = (body: any) => {
  if (!body || typeof body !== 'object') return
  if (!('is_notification_warning' in body) && !('is_subscription_status' in body)) return

  flags = {
    is_notification_warning: !!body.is_notification_warning,
    is_subscription_status: !!body.is_subscription_status
  }
  listeners.forEach(listener => listener(flags))
}

export const getNotificationFlags = () => flags

export const setSubscriptionDetail = (body: any) => {
  if (!body || typeof body !== 'object') return

  const companyInfo = body.data?.companyInfo || body.companyInfo
  const subscriptionInfo = body.data?.subscription_info || body.subscription_info
  const webSetting = body.data?.web_setting || body.web_setting

  const plans: any[] = subscriptionInfo?.plans || []
  const planNames = plans.map(plan => plan.plan_name).filter(Boolean)

  overdueDetail = {
    clientName: companyInfo?.company_name || overdueDetail.clientName,
    planNames: planNames.length ? planNames : overdueDetail.planNames,
    amountDue: subscriptionInfo?.total_amount ?? overdueDetail.amountDue,
    dueDate: formatDate(subscriptionInfo?.end_date) || overdueDetail.dueDate,
    extendDays: subscriptionInfo?.overdue_days ??  webSetting?.overdue_days,
    subscriptionExtendDay: webSetting?.subscription_extend_day ?? overdueDetail.subscriptionExtendDay,
    renewalUrl: subscriptionInfo?.renewal_url || overdueDetail.renewalUrl,
    billingMessage: subscriptionInfo?.billing_message || overdueDetail.billingMessage,
    endDate: subscriptionInfo?.end_date || overdueDetail.endDate
  }
}

export const getOverdueSubscriptionDetail = () => overdueDetail

export const subscribeToNotificationFlags = (listener: Listener) => {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

type HeightListener = (height: number) => void

let bannerHeight = 0
const heightListeners = new Set<HeightListener>()

export const setNotificationBannerHeight = (height: number) => {
  if (height === bannerHeight) return
  bannerHeight = height
  heightListeners.forEach(listener => listener(height))
 
  if (typeof document !== 'undefined') {
    document.documentElement.style.setProperty('--notification-banner-height', `${height}px`)
  }
}

export const getNotificationBannerHeight = () => bannerHeight

export const subscribeToNotificationBannerHeight = (listener: HeightListener) => {
  heightListeners.add(listener)

  return () => {
    heightListeners.delete(listener)
  }
}

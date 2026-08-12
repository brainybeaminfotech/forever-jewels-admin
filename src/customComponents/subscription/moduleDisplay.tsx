// ** Icon Imports
import { Icon } from '@iconify/react'

// ** Data Imports
import { SubscriptionModules } from 'src/data/enum'

export const MODULE_OPTIONS = Object.keys(SubscriptionModules)
  .filter(key => Number.isNaN(Number(key)))
  .map(key => ({
    id: SubscriptionModules[key as keyof typeof SubscriptionModules] as unknown as number,
    name: key.replace(/([a-z])([A-Z])/g, '$1 $2')
  }))

export type RoleColor = 'primary' | 'secondary' | 'success' | 'error' | 'warning' | 'info'

export const MODULE_COLOR_MAP: Record<number, RoleColor> = {
  [SubscriptionModules.WholeSite]: 'primary',
  [SubscriptionModules.TreasureCollection]: 'warning',
  [SubscriptionModules.ConfigRingProduct]: 'success',
  [SubscriptionModules.BirthStoneProduct]: 'error',
  [SubscriptionModules.ThreeStoneConfigProduct]: 'secondary',
  [SubscriptionModules.EternityProduct]: 'info',
  [SubscriptionModules.BraceletConfigurator]: 'warning',
  [SubscriptionModules.StudConfigurator]: 'error',
  [SubscriptionModules.PendantConfigurator]: 'primary'
}

export const getRoleMain = (theme: any, role: RoleColor) => theme.palette[role]?.main || theme.palette.primary.main

export const formatCurrencyAmount = (amount: string | number | undefined | null, currency?: string | null) => {
  const value = amount ?? ''
  const isRupee = currency?.toLowerCase() === 'inr'

  return isRupee ? `₹${value}` : `$${value}`
}
export const normalizeIdList = (value: any): number[] => {
  if (Array.isArray(value)) return value.map(Number).filter(id => !Number.isNaN(id))

  if (typeof value === 'string' && value.length) {
    try {
      const parsed = JSON.parse(value)
      if (Array.isArray(parsed)) return parsed.map(Number).filter(id => !Number.isNaN(id))
    } catch (e) {
      console.error('error', e)
    }

    return value
      .split(',')
      .map((id: string) => Number(id.trim()))
      .filter((id: number) => !Number.isNaN(id))
  }

  return []
}

export const ModuleIcon = ({ moduleId, size = 18 }: { moduleId: number; size?: number }) => {
  if (moduleId === SubscriptionModules.WholeSite) {
    return <Icon icon='tabler:world' fontSize={size} />
  }
  if (moduleId === SubscriptionModules.EternityProduct) {
    return <Icon icon='tabler:infinity' fontSize={size} />
  }

  const svgProps = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const
  }

  switch (moduleId) {
    // config ring: solitaire ring silhouette
    case SubscriptionModules.ConfigRingProduct:
      return (
        <svg {...svgProps}>
          <circle cx='12' cy='15.5' r='6' />
          <path d='M9 9.5 L12 4 L15 9.5 L12 12 Z' />
        </svg>
      )

    // three stone: band + three small gems
    case SubscriptionModules.ThreeStoneConfigProduct:
      return (
        <svg {...svgProps}>
          <circle cx='12' cy='16' r='5.5' />
          <path d='M7.4 10.6 L9.1 7 L10.8 10.6 Z' />
          <path d='M10.3 9.5 L12 5.8 L13.7 9.5 Z' />
          <path d='M13.2 10.6 L14.9 7 L16.6 10.6 Z' />
        </svg>
      )

    // birthstone: faceted gem
    case SubscriptionModules.BirthStoneProduct:
      return (
        <svg {...svgProps}>
          <path d='M6.5 9 L12 4 L17.5 9 L12 19 Z' />
          <path d='M6.5 9 H17.5' />
          <path d='M9.5 9 L12 4 M14.5 9 L12 4 M9.5 9 L12 19 M14.5 9 L12 19' />
        </svg>
      )

    // treasure collection: gem cluster
    case SubscriptionModules.TreasureCollection:
      return (
        <svg {...svgProps}>
          <path d='M4 10 L7 5.5 L10 10 L7 16 Z' />
          <path d='M13 9 L15.5 5.5 L18 9 L15.5 14 Z' />
        </svg>
      )

    // bracelet: oval band
    case SubscriptionModules.BraceletConfigurator:
      return (
        <svg {...svgProps}>
          <ellipse cx='12' cy='12' rx='8.5' ry='5' />
          <path d='M3.6 12h2M18.4 12h2' />
        </svg>
      )

    // stud: gem + post
    case SubscriptionModules.StudConfigurator:
      return (
        <svg {...svgProps}>
          <circle cx='12' cy='7' r='3.2' />
          <path d='M12 10.2V16' />
          <circle cx='12' cy='18' r='1.4' />
        </svg>
      )

    // pendant: bail loop + chain + teardrop gem
    case SubscriptionModules.PendantConfigurator:
      return (
        <svg {...svgProps}>
          <circle cx='12' cy='5.2' r='2' />
          <path d='M12 7.2V11' />
          <path d='M8.5 11h7l-2 8a1.8 1.8 0 0 1-3 0Z' />
        </svg>
      )

    default:
      return <Icon icon='tabler:apps' fontSize={size} />
  }
}

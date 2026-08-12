// ** Next Import
import Link from 'next/link'

// ** MUI Imports
import IconButton from '@mui/material/IconButton'
import Box, { BoxProps } from '@mui/material/Box'
import { styled, useTheme } from '@mui/material/styles'
import Typography, { TypographyProps } from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import { useEffect, useState } from 'react'

// ** Type Import
import { LayoutProps } from 'src/@core/layouts/types'

// ** Custom Icon Import
import Icon from 'src/@core/components/icon'

// ** Configs
import { MENU_APP_NAME_COLOR, NAV_HEADER_LOGO_HEIGHT, NAV_HEADER_LOGO_WIDTH } from 'src/AppConfig'
import Cookies from 'js-cookie'
import { useContext } from 'react'
import { CompanyInfoContext } from 'src/context/company_info'
import { useMenu } from 'src/context/MenuContext'
import { Divider } from '@mui/material'
import { getWebSetting } from 'src/utils/helper'
import { getNotificationFlags, subscribeToNotificationFlags } from 'src/utils/notificationStore'

interface Props {
  navHover: boolean
  collapsedNavWidth: number
  hidden: LayoutProps['hidden']
  navigationBorderWidth: number
  toggleNavVisibility: () => void
  settings: LayoutProps['settings']
  saveSettings: LayoutProps['saveSettings']
  navMenuBranding?: LayoutProps['verticalLayoutProps']['navMenu']['branding']
  menuLockedIcon?: LayoutProps['verticalLayoutProps']['navMenu']['lockedIcon']
  menuUnlockedIcon?: LayoutProps['verticalLayoutProps']['navMenu']['unlockedIcon']
}

// ** Styled Components
const MenuHeaderWrapper = styled(Box)<BoxProps>(({ theme }) => ({

  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingRight: theme.spacing(4.5),
  transition: 'padding .25s ease-in-out',
  minHeight: theme.mixins.toolbar.minHeight
}))

const HeaderTitle = styled(Typography)<TypographyProps>(({ theme }) => ({
  fontWeight: 600,
  lineHeight: '24px',
  fontSize: '18px !important',
  color: theme.palette.text.primary,
  transition: 'opacity .25s ease-in-out, margin .25s ease-in-out'
}))

const LinkStyled = styled(Link)({
  display: 'flex',
  alignItems: 'center',
  textDecoration: 'none'
})

const VerticalNavHeader = (props: Props) => {
  // ** Props
  const {
    hidden,
    navHover,
    settings,
    saveSettings,
    collapsedNavWidth,
    toggleNavVisibility,
    navigationBorderWidth,
    menuLockedIcon: userMenuLockedIcon,
    navMenuBranding: userNavMenuBranding,
    menuUnlockedIcon: userMenuUnlockedIcon
  } = props

  // ** Hooks & Vars
  const theme = useTheme()
  const { mode, navCollapsed } = settings
  const webSetting = getWebSetting();

  const [defaultNavPath, setDefaultNavPath] = useState<string | null>(null)
  const [isNotificationWarning, setIsNotificationWarning] = useState(
    getNotificationFlags().is_notification_warning
  )

  useEffect(() => {
    return subscribeToNotificationFlags(flags => setIsNotificationWarning(flags.is_notification_warning))
  }, [])

  const menuCollapsedStyles = navCollapsed && !navHover ? { opacity: 0 } : { opacity: 1 }
  const { companyInfo } = useContext(CompanyInfoContext)
  const { menuItems, searchText, setSearchText } = useMenu() as any

  const menuHeaderPaddingLeft = () => {
    if (navCollapsed && !navHover) {
      if (userNavMenuBranding) {
        return 0
      } else {
        return (collapsedNavWidth - navigationBorderWidth - 32) / 8
      }
    } else {
      return 4.5
    }
  }

  const conditionalColors = () => {
    if (mode === 'semi-dark') {
      return {
        '& .MuiTypography-root, & .MuiIconButton-root': {
          color: `rgba(${theme.palette.customColors.dark}, 0.87)`
        }
      }
    } else {
      return {
        '& .MuiTypography-root, & .MuiIconButton-root': {
          color: `rgba(${MENU_APP_NAME_COLOR})`
        }
      }
    }
  }

  useEffect(() => {
    const resolveDefaultNavPath = () => {
      try {
        if (!menuItems || !Array.isArray(menuItems)) {
          setDefaultNavPath(null)

          return
        }

        const paths: string[] = menuItems?.map((item: any) =>
          item?.nav_path?.replace(/\/+$/, '').toLowerCase()
        )

        const dashboardPath = '/dashboard'

        if (paths.includes(dashboardPath)) {
          setDefaultNavPath('/')
        } else {
          setDefaultNavPath(null)
        }
      } catch (error) {
        setDefaultNavPath(null)
      }
    }

    resolveDefaultNavPath()
  }, [menuItems])


  const MenuLockedIcon = () => userMenuLockedIcon || <Icon icon='tabler:circle-dot' />
  const MenuUnlockedIcon = () => userMenuUnlockedIcon || <Icon icon='tabler:circle' />

  return (
    <>
      <MenuHeaderWrapper
        className='nav-header'
        sx={{
          position: 'relative',
          px: 4.5,
          marginTop: isNotificationWarning ? '40px' : 0,
          ...conditionalColors()
        }}
      >
        {/* Centered Logo + Company Name */}
        <Box
          sx={{
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            alignItems: 'center',
            pointerEvents: 'none', // Prevent it from blocking the button
          }}
        >
          {defaultNavPath ? (
            <LinkStyled
              href={defaultNavPath}
              sx={{ display: 'flex', alignItems: 'center', textDecoration: 'none', pointerEvents: 'auto' }}
            >
              <img
                width={navCollapsed && !navHover ? 30 : NAV_HEADER_LOGO_WIDTH}
                height={navCollapsed && !navHover ? 30 : NAV_HEADER_LOGO_HEIGHT}
                style={{ minWidth: 35, minHeight: 35, maxWidth: 35, maxHeight: 35 }}
                src={`${webSetting?.image_base_url}${companyInfo?.favicon_image_path}`}
                alt='company_logo'
              />
              {!navCollapsed || navHover ? (
                <HeaderTitle sx={{ ...menuCollapsedStyles, ml: 2.5 }}>
                  {companyInfo?.company_name}
                </HeaderTitle>
              ) : null}
            </LinkStyled>
          ) : (
            <Box sx={{ display: 'flex', alignItems: 'center', pointerEvents: 'auto' }}>
              <img
                width={navCollapsed && !navHover ? 30 : NAV_HEADER_LOGO_WIDTH}
                height={navCollapsed && !navHover ? 30 : NAV_HEADER_LOGO_HEIGHT}
                src={`${webSetting?.image_base_url}${companyInfo?.favicon_image_path}`}
                alt='company_logo'
              />
              {!navCollapsed || navHover ? (
                <HeaderTitle sx={{ ...menuCollapsedStyles, ml: 2.5 }}>
                  {companyInfo?.company_name}
                </HeaderTitle>
              ) : null}
            </Box>
          )}
        </Box>

        {/* Right-aligned toggle button (remains in normal flex flow) */}
        {hidden ? (
          <IconButton
            disableRipple
            disableFocusRipple
            onClick={toggleNavVisibility}
            sx={{
              p: 0,
              ml: 'auto',
              backgroundColor: 'transparent !important',
              color:
                mode === 'semi-dark'
                  ? `rgba(${theme.palette.customColors.dark}, 0.6) !important`
                  : `${theme.palette.text.secondary} !important`
            }}
          >
            <Icon icon='tabler:x' fontSize='1.25rem' />
          </IconButton>
        ) : userMenuLockedIcon === null && userMenuUnlockedIcon === null ? null : (
          <IconButton
            disableRipple
            disableFocusRipple
            onClick={() => saveSettings({ ...settings, navCollapsed: !navCollapsed })}
            sx={{
              p: 0,
              ml: 'auto',
              backgroundColor: 'transparent !important',
              '& svg': {
                fontSize: '1.25rem',
                ...menuCollapsedStyles,
                transition: 'opacity .25s ease-in-out'
              }
            }}
          >
            {navCollapsed ? MenuUnlockedIcon() : MenuLockedIcon()}
          </IconButton>
        )}
      </MenuHeaderWrapper>

      {!navCollapsed || navHover ? (
        <Box sx={{ px: 4.5, pb: 3 }}>
          <TextField
            fullWidth
            size='small'
            value={searchText}
            onChange={e => setSearchText?.(e.target.value)}
            placeholder='Search menu...'
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <Icon icon='tabler:search' fontSize='1.125rem' />
                </InputAdornment>
              )
            }}
          />
        </Box>
      ) : null}

    </>

  )
}

export default VerticalNavHeader

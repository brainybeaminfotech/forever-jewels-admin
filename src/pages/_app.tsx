// ** React Imports
import { ReactNode, useEffect, useState } from 'react'

// ** Next Imports
import Head from 'next/head'
import type { NextPage } from 'next'
import type { AppProps } from 'next/app'

// ** Loader Import
import NProgress from 'nprogress'

// ** Emotion Imports
import { CacheProvider } from '@emotion/react'
import type { EmotionCache } from '@emotion/cache'

// ** Config Imports

import { defaultACLObj } from 'src/configs/acl'
import themeConfig from 'src/configs/themeConfig'

// ** Third Party Import
import toast, { Toaster } from 'react-hot-toast'

// ** Component Imports
import UserLayout from 'src/layouts/UserLayout'
import AclGuard from 'src/@core/components/auth/AclGuard'
import ThemeComponent from 'src/@core/theme/ThemeComponent'
import AuthGuard from 'src/@core/components/auth/AuthGuard'
import GuestGuard from 'src/@core/components/auth/GuestGuard'
import WindowWrapper from 'src/@core/components/window-wrapper'

// ** Spinner Import
import Spinner from 'src/@core/components/spinner'

// ** Contexts
import { AuthProvider } from 'src/context/AuthContext'
import { SettingsConsumer, SettingsProvider } from 'src/@core/context/settingsContext'

// ** Styled Components
import ReactHotToast from 'src/@core/styles/libs/react-hot-toast'

// ** Utils Imports
import { createEmotionCache } from 'src/@core/utils/create-emotion-cache'

// ** Prismjs Styles
import 'prismjs'
import 'prismjs/themes/prism-tomorrow.css'
import 'prismjs/components/prism-jsx'
import 'prismjs/components/prism-tsx'

// ** React Perfect Scrollbar Style
import 'react-perfect-scrollbar/dist/css/styles.css'

import 'src/iconify-bundle/icons-bundle-react'

// ** Global css styles
import '../../styles/globals.css'
import { localStorageUtils } from 'src/utils/localStorageUtils'
import Router, { useRouter } from 'next/router'
import Cookies from 'js-cookie'
import { GET_COMPANY_INFO } from 'src/services/AdminServices'
import { defaultImage, THEME_CONFLIG_TEMPLATENAME } from 'src/AppConfig'
import { appErrors } from 'src/AppConstants'
import CompanyInfoProvider from 'src/context/company_info'
import UserDataProvider from 'src/context/user_data'
import { decodeData } from 'src/utils/helper'
import path from 'path'
import { MenuProvider } from 'src/context/MenuContext'

// ** Extend App Props with Emotion
type ExtendedAppProps = AppProps & {
  Component: NextPage
  emotionCache: EmotionCache
}

type GuardProps = {
  authGuard: boolean
  guestGuard: boolean
  children: ReactNode
}

const routerData = [
  { path: '/product/threestone-cofigurator-details/threestone-details-print' },
  { path: '/product/cofigurator-detail/cofigurator-detail-print' },
  { path: '/product/eternity-band-cofigurator-detail/print' },
  { path: '/product/bracelet-configurator/print' },
  { path: '/product/stud-configurator/print' },
  { path: '/product/pendant-configurator/print' },
]

const clientSideEmotionCache = createEmotionCache()

// ** Hooks

// ** Pace Loader
if (themeConfig.routingLoader) {
  Router.events.on('routeChangeStart', () => {
    NProgress.start()
  })
  Router.events.on('routeChangeError', () => {
    NProgress.done()
  })
  Router.events.on('routeChangeComplete', () => {
    NProgress.done()
  })
}

const Guard = ({ children, authGuard, guestGuard }: GuardProps) => {
  if (guestGuard) {
    const currentPath = Router.pathname;
    const match = routerData.some((route:any) => route.path === currentPath);

    if (!match) {
      localStorageUtils.removeAcessToken();
    }
    
return <GuestGuard> {children}</GuestGuard >
  } else if (!guestGuard && !authGuard) {
    return <>{children}</>
  } else {
    return <AuthGuard fallback={<Spinner />}>{children}</AuthGuard>
  }
}

// ** Configure JSS & ClassName
const App = (props: ExtendedAppProps) => {

  const { Component, emotionCache = clientSideEmotionCache, pageProps } = props

  const [imageSrc, setImageSrc] = useState<string>(defaultImage);

  // Variables
  const contentHeightFixed = Component.contentHeightFixed ?? false

  const getLayout = Component.getLayout ?? (page => <UserLayout contentHeightFixed={contentHeightFixed}>{page}</UserLayout>)

  const setConfig = Component.setConfig ?? undefined

  const authGuard = Component.authGuard ?? true

  const guestGuard = Component.guestGuard ?? false

  const aclAbilities = Component.acl ?? defaultACLObj

  const companyCookie = Cookies.get('Comapany_info');
  const imageData = companyCookie ? decodeData(companyCookie) : {};
  const finalKeyData = imageData;

  useEffect(() => {
    const handler = (event: Event) => {
      const target = event.target as HTMLImageElement;
      if (target.tagName.toLowerCase() === 'img') {
        target.onerror = null;
        target.width = 150;
        target.height = 150;
        const imageUrl = finalKeyData?.default_image_path
          ? finalKeyData?.img_url + finalKeyData?.default_image_path
          : defaultImage;

        const img = new Image();
        img.src = imageUrl;

        img.onload = () => {
          setImageSrc(imageUrl);
        };

        img.onerror = () => {
          setImageSrc(defaultImage);
        };

        target.src = imageSrc;
      }
    };

    document.addEventListener('error', handler, true);

    return () => {
      document.removeEventListener('error', handler, true);
    };
  }, []);


  return (

    <CacheProvider value={emotionCache}>
      <Head>
        <title>{`${finalKeyData?.company_name ? finalKeyData?.company_name : `${THEME_CONFLIG_TEMPLATENAME}`} - Ecommerce PWA Backend Panel`}</title>
        <meta
          name='description'
          content={`${themeConfig.templateName} – Best Jewellery Ecommerce portal By TCC Technologies.`}
        />
        <meta name='keywords' content='Best Jewellery Ecommerce portal By TCC Technologies.' />
        <meta name='viewport' content='initial-scale=1, width=device-width' />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" />
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:ital,wght@0,100..800;1,100..800&family=Nunito+Sans:ital,opsz,wght@0,6..12,200..1000;1,6..12,200..1000&display=swap" rel="stylesheet" />
      </Head>
      <CompanyInfoProvider>
        <UserDataProvider>
          <MenuProvider>
          <AuthProvider>
            <SettingsProvider {...(setConfig ? { pageSettings: setConfig() } : {})}>
              <SettingsConsumer>
                {({ settings }) => {
                  return (
                    <ThemeComponent settings={settings}>
                      <WindowWrapper>
                        <Guard authGuard={authGuard} guestGuard={guestGuard}>
                          <AclGuard aclAbilities={aclAbilities} guestGuard={guestGuard}>
                            {getLayout(<Component {...pageProps} />)}
                          </AclGuard>
                        </Guard>
                      </WindowWrapper>
                      <ReactHotToast>
                        <Toaster position={settings.toastPosition} toastOptions={{ className: 'react-hot-toast' }} />
                      </ReactHotToast>
                    </ThemeComponent>
                  )
                }}
              </SettingsConsumer>
            </SettingsProvider>
          </AuthProvider>
          </MenuProvider>
        </UserDataProvider>
      </CompanyInfoProvider>
    </CacheProvider>

  )
}

export default App

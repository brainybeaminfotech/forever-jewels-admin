// ** React Imports
import { ReactNode, ReactElement, useEffect, useContext } from 'react'

// ** Next Import
import { useRouter } from 'next/router'

// ** Hooks Import
import { useAuth } from 'src/hooks/useAuth'
import Cookies from 'js-cookie'
import { PUBLIC_AUTHORIZATION_TOKEN, SECURE_COMMUNICATION } from 'src/AppConfig'
import axios from 'axios'
import { decryptRequestData } from 'src/AppConstants'
import { CompanyInfoContext } from 'src/context/company_info'
import { getCompanyKey, getWebSetting } from 'src/utils/helper'
import { localStorageUtils } from 'src/utils/localStorageUtils'
import { setNotificationFlags, setSubscriptionDetail } from 'src/utils/notificationStore'
interface AuthGuardProps {
  children: ReactNode
  fallback: ReactElement | null
}

const AuthGuard = (props: AuthGuardProps) => {
  const { children, fallback } = props
  const auth = useAuth()
  const router = useRouter()
  const webSetting = getWebSetting();


  const { companyInfo, updateCompanyInfo } = useContext(CompanyInfoContext)

  // ** Company info api call
  const fetchData = async () => {
    try {
      const token = await localStorageUtils.getAccessToken();
      let data

      if (token) {
        data = await axios(
          `${process.env.NEXT_PUBLIC_API_ENDPOINT}admin/companyinfo`,
          {
            headers: {
              Authorization: `${token}`
            }
          }
        )
          .then((value: any) => {
            return value.data
          })
          .catch(error => {
            return error
          })
      }

      if (SECURE_COMMUNICATION === 'true') {
        if (decryptRequestData(data).code === 200 || decryptRequestData(data).code === '200') {
          setSubscriptionDetail(decryptRequestData(data))
          setNotificationFlags(decryptRequestData(data))
          const companyInfo = decryptRequestData(data).data
          const finalData = {
            img_url: `${companyInfo?.web_setting?.image_base_url}`,
            dark_image_path: `${companyInfo?.images?.darakImage}`,
            light_image_path: `${companyInfo?.images?.lightImage}`,
            favicon_image_path: `${companyInfo?.images?.faviconImage}`,
            default_image_path: `${companyInfo?.images?.defaultImage}`,
            company_name: `${companyInfo?.companyInfo?.company_name}`,
            company_email: `${companyInfo?.companyInfo?.company_email}`,
            copy_right: `${companyInfo?.companyInfo?.copy_right}`,
            company_address: `${companyInfo?.companyInfo?.company_address}`,
            company_phone: `${companyInfo?.companyInfo?.company_phone}`,
            web_link: `${companyInfo?.companyInfo?.web_link}`,
            gst_number: `${companyInfo?.companyInfo?.gst_number}`,
            web_setting: companyInfo?.web_setting,
            is_theme_update: companyInfo?.companyInfo?.is_theme_update ?? false,
            default_currency: companyInfo?.default_currency,
            company_key: companyInfo?.companyInfo?.key ?? "",
          }
          updateCompanyInfo(finalData)
          if (window !== undefined) {
            Cookies.set('Comapany_info', (window as any).btoa(JSON.stringify(finalData)))
          }

        }
      } else {
        if (data.code === 200 || data.code === '200') {
          setSubscriptionDetail(data)
          setNotificationFlags(data)
          const companyInfo = data.data
          const finalData = {
            img_url: `${companyInfo?.web_setting?.image_base_url}`,
            dark_image_path: `${companyInfo?.images?.darakImage}`,
            favicon_image_path: `${companyInfo?.images?.faviconImage}`,
            company_name: `${companyInfo?.companyInfo?.company_name}`,
            default_image_path: `${companyInfo?.images?.defaultImage}`,
            light_image_path: `${companyInfo?.images?.lightImage}`,
            company_email: `${companyInfo?.companyInfo?.company_email}`,
            copy_right: `${companyInfo?.companyInfo?.copy_right}`,
            company_address: `${companyInfo?.companyInfo?.company_address}`,
            company_phone: `${companyInfo?.companyInfo?.company_phone}`,
            web_link: `${companyInfo?.companyInfo?.web_link}`,
            gst_number: `${companyInfo?.companyInfo?.gst_number}`,
            web_setting: companyInfo?.web_setting,
            is_theme_update: companyInfo?.companyInfo?.is_theme_update ?? false,
            default_currency: companyInfo?.default_currency,
            company_key: companyInfo?.companyInfo?.key ?? "",
          }
          updateCompanyInfo(finalData)
          if (window !== undefined) {
            Cookies.set('Comapany_info', window.btoa(JSON.stringify(finalData)))
          }


        }
      }
    } catch (error) { }
  }

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    if (document) {
      let link: any = document.querySelector("link[rel~='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = `${webSetting?.image_base_url}${companyInfo?.favicon_image_path}`;
    }
  }, [companyInfo])


  useEffect(() => {
    if (window !== undefined) {
      if (!router.isReady) {
        return
      }

      if (auth.user === null && !window.localStorage.getItem('userData')) {
        if (router.asPath !== '/') {
          router.replace({
            pathname: '/login',
            query: { returnUrl: router.asPath }
          })
        } else {
          router.replace('/login')
        }
      }
    }

  },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [router.route, window, auth]
  )

  if (auth.loading || auth.user === null) {
    return fallback
  }

  return <>{children}</>
}

export default AuthGuard

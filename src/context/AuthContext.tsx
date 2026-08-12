// ** React Imports
import { createContext, useEffect, useState, ReactNode } from 'react'

// ** Next Import
import { useRouter } from 'next/router'

// ** Axios
import axios from 'axios'

// ** Config
import authConfig from 'src/configs/auth'

// ** Types
import { AuthValuesType, RegisterParams, LoginParams, ErrCallbackType, UserDataType } from './types'
import { localStorageUtils } from 'src/utils/localStorageUtils'
import GetPermissions from 'src/services/GetPermissions'
import { GET_ACCESS_MENU_ITEMS } from 'src/services/AdminServices'
// ** Defaults
const defaultProvider: AuthValuesType = {
  user: null,
  loading: true,
  setUser: () => null,
  setLoading: () => Boolean,
  login: () => Promise.resolve(),
  logout: () => Promise.resolve(),
  register: () => Promise.resolve()
}

const AuthContext = createContext(defaultProvider)

type Props = {
  children: ReactNode
}

const AuthProvider = ({ children }: Props) => {
  // ** States
  const [user, setUser] = useState<UserDataType | null>(defaultProvider.user)
  const [loading, setLoading] = useState<boolean>(defaultProvider.loading)

  // ** Hooks
  const router = useRouter()

  useEffect(() => {
    const initAuth = async (): Promise<void> => {
      const storedToken = window.localStorage.getItem(authConfig.storageTokenKeyName)!

      if (storedToken) {
        setLoading(true)
        setLoading(false)

        const userInfo = localStorageUtils.getUserInfo()
        setUser({
          id: userInfo?.id,
          role: 'admin',
          password: userInfo?.pass_hash,
          fullName: userInfo?.username,
          username: userInfo?.username,
          email: userInfo?.username
        })
      } else {
        setLoading(false)
      }
    }

    initAuth()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleLogin = async (params: LoginParams, errorCallback?: ErrCallbackType) => {
    const userInfo = localStorageUtils.getUserInfo()

    setUser({
      id: userInfo?.id,
      role: 'admin',
      password: userInfo?.pass_hash,
      fullName: userInfo?.username,
      username: userInfo?.username,
      email: userInfo?.username
    })

    try {
      const response = await GET_ACCESS_MENU_ITEMS()

      const permissions: string[] = Array.isArray(response?.data)
        ? response.data
          .map((item: any) => item?.nav_path?.replace(/\/+$/, ''))
          .filter(Boolean)
        : []

      const DashboardPath = '/dashboard'
      const returnUrl = router.query.returnUrl

      if (returnUrl) {
        router.replace(returnUrl as string)
      } else if (permissions.includes(DashboardPath)) {
        router.replace('/')
      } else if (permissions.length > 0 && permissions[0]) {
        router.replace(permissions[0])
      } else {
        router.replace('/no-access')
      }
    } catch (error) {
      router.replace('/login')
    }

  }


  const handleLogout = () => {
    setUser(null)

    localStorageUtils.removeAcessToken()
    localStorageUtils.removeUserInfo()
    router.push('/login')
  }

  const handleRegister = (params: RegisterParams, errorCallback?: ErrCallbackType) => {
    axios
      .post(authConfig.registerEndpoint, params)
      .then(res => {
        if (res.data.error) {
          if (errorCallback) errorCallback(res.data.error)
        } else {
          handleLogin({ email: params.email, password: params.password })
        }
      })
      .catch((err: { [key: string]: string }) => (errorCallback ? errorCallback(err) : null))
  }

  const values = {
    user,
    loading,
    setUser,
    setLoading,
    login: handleLogin,
    logout: handleLogout,
    register: handleRegister
  }

  return <AuthContext.Provider value={values}>{children}</AuthContext.Provider>
}

export { AuthContext, AuthProvider }

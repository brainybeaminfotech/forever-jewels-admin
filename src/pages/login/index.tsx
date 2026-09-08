// ** React Imports
import { useState, ReactNode, useEffect, useContext, useMemo } from 'react'

// ** Next Imports
import Link from 'next/link'

// ** MUI Components
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import InputBase from '@mui/material/InputBase'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import FormHelperText from '@mui/material/FormHelperText'
import CircularProgress from '@mui/material/CircularProgress'
import { styled } from '@mui/material/styles'

// ** Icon Imports
import Icon from 'src/@core/components/icon'

// ** Third Party Imports
import * as yup from 'yup'
import toast from 'react-hot-toast'
import OTPInput from 'react-otp-input'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'

// ** Hooks
import { useAuth } from 'src/hooks/useAuth'

// ** Layout Import
import BlankLayout from 'src/@core/layouts/BlankLayout'

// ** Services / Config / Utils
import { LOGIN } from 'src/services/AuthServices'
import { RESEND_OTP, SUPER_ADMIN_OTP } from 'src/services/AdminServices'
import { DEFAULT_STATUS_CODE_SUCCESS, UNAUTHORIZED_ACCESS_CODE_SUCCESS } from 'src/AppConstants'
import { COMPANY_KEY, IS_SUPER_ADMIN } from 'src/AppConfig'
import { localStorageUtils } from 'src/utils/localStorageUtils'
import { encryptCompanyKey, getWebSetting } from 'src/utils/helper'
import { UserDataContext } from 'src/context/user_data'
import { CompanyInfoContext } from 'src/context/company_info'
import { FOREVER } from 'src/componets/consts'

// Storefront hero art for the left panel. Swap for the brand photograph when available.
const LOGIN_VISUAL = '/images/Circle%20of%20Life.jpg'

// ** Styled Components

/** Underlined field, matching the storefront's `border-b` inputs. */
const UnderlineInput = styled(InputBase, {
  shouldForwardProp: prop => prop !== 'hasError'
})<{ hasError?: boolean }>(({ hasError }) => ({
  width: '100%',
  borderBottom: `1px solid ${hasError ? FOREVER.error : FOREVER.warm300}`,
  transition: 'border-color 300ms ease',
  '&.Mui-focused': {
    borderBottom: `1px solid ${hasError ? FOREVER.error : FOREVER.gold500}`
  },
  '& .MuiInputBase-input': {
    padding: '12px 0',
    fontFamily: FOREVER.fontBody,
    fontSize: 14,
    lineHeight: 1.5,
    color: FOREVER.ink,
    '&::placeholder': {
      color: FOREVER.warm400,
      opacity: 1
    },

    // Keep Chrome's autofill from painting over the warm ground.
    '&:-webkit-autofill': {
      WebkitBoxShadow: '0 0 0 1000px #fff inset',
      WebkitTextFillColor: FOREVER.ink
    }
  }
}))

/** Small uppercase field caption. */
const FieldLabel = styled('label')({
  display: 'block',
  fontFamily: FOREVER.fontBody,
  fontSize: 12,
  fontWeight: 500,
  textTransform: 'uppercase',
  letterSpacing: '0.15em',
  color: FOREVER.warm600,
  marginBottom: 8
})

/** Navy primary action that warms to gold on hover. */
const PrimaryButton = styled(Button)({
  width: '100%',
  borderRadius: 0,
  boxShadow: 'none',
  padding: '16px 40px',
  fontFamily: FOREVER.fontBody,
  fontSize: 14,
  fontWeight: 500,
  lineHeight: 1.2,
  letterSpacing: '0.15em',
  textTransform: 'uppercase',
  color: FOREVER.white,
  backgroundColor: FOREVER.navy,
  transition: 'background-color 300ms ease, color 300ms ease',
  '&:hover': {
    boxShadow: 'none',
    color: FOREVER.ink,
    backgroundColor: FOREVER.gold600
  },
  '&.Mui-disabled': {
    color: 'rgba(255, 255, 255, 0.7)',
    backgroundColor: FOREVER.warm400
  }
})

const GoldLink = styled(Link)({
  fontFamily: FOREVER.fontBody,
  fontSize: 14,
  color: FOREVER.warm600,
  textDecoration: 'none',
  transition: 'color 300ms ease',
  '&:hover': {
    color: FOREVER.gold600
  }
})

const schema = yup.object().shape({
  comapny_code: yup.string().trim().required('Company code is required'),
  email: yup.string().email('Enter a valid email address').required('Email is required'),
  password: yup.string().min(5, 'Password must be at least 5 characters').required('Password is required')
})

const defaultValues = {
  password: '',
  email: '',
  comapny_code: ''
}

interface FormData {
  email: string
  password: string
  comapny_code: string
}

const LoginPage = () => {
  // ** Hooks
  const auth = useAuth()
  const { companyInfo } = useContext(CompanyInfoContext)
  const { updateUserInfo } = useContext(UserDataContext)
  const webSetting = getWebSetting()

  // ---- States ----
  const [timer, setTimer] = useState(30)
  const [userInfo, setUserInfo] = useState<any>([])
  const [isTimerActive, setIsTimerActive] = useState(false)
  const [companyKey, setCompanyKey] = useState<string>('')
  const [rememberMe, setRememberMe] = useState<boolean>(true)
  const [showPassword, setShowPassword] = useState<boolean>(false)
  const [isSuperAdmin, setIsSuperAdmin] = useState<boolean>(false)

  // Encoded session keys — resolved lazily so the page can still render on the server.
  const encodedKey = useMemo(() => (typeof window === 'undefined' ? '' : window.btoa(COMPANY_KEY)), [])
  const encodeSuperAdminKey = useMemo(() => (typeof window === 'undefined' ? '' : window.btoa(IS_SUPER_ADMIN)), [])
  const encryptedCompanyKey: any = encryptCompanyKey(companyKey)

  const brandLogo = companyInfo?.dark_image_path
    ? `${webSetting?.image_base_url}${companyInfo.dark_image_path}`
    : ''
  const brandLogoLight = companyInfo?.light_image_path
    ? `${webSetting?.image_base_url}${companyInfo.light_image_path}`
    : ''
  const brandName = companyInfo?.company_name || 'Forever Jewels'

  const {
    control,
    setError,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues,
    mode: 'onBlur',
    resolver: yupResolver(schema)
  })

  const {
    control: OtpControl,
    handleSubmit: handleOtpSubmit,
    formState: { isSubmitting: isOtpSubmitting }
  } = useForm({
    defaultValues: {
      OTP: ''
    }
  })

  const onSubmit = async (data: FormData) => {
    const { email, password, comapny_code } = data
    try {
      const data = await LOGIN({ username: email, password, company_key: comapny_code })
      if (data && data?.code === DEFAULT_STATUS_CODE_SUCCESS) {
        // Store Token if not super admin
        if (!data?.data?.user_detail?.is_super_admin) {
          localStorageUtils.setAccessToken(data?.data?.tokens?.token, data?.data?.tokens?.refreshToken)
          auth.login({ email, password, rememberMe }, () => {
            setError('email', {
              type: 'manual',
              message: 'Email or Password is invalid'
            })
          })
        }
        setCompanyKey(comapny_code)
        setIsSuperAdmin(data?.data?.user_detail?.is_super_admin)
        setUserInfo(data?.data?.user_detail)
        updateUserInfo(data?.data?.user_detail)
        localStorageUtils.setUserInfo(data?.data?.user_detail)
        window.sessionStorage.setItem(encodedKey, window.btoa(comapny_code))
        window.sessionStorage.setItem(
          encodeSuperAdminKey,
          window.btoa(JSON.stringify(data?.data?.user_detail?.is_super_admin))
        )
      } else {
        toast.error(data?.data?.message)
      }
    } catch (e: any) {
      console.log(e)
      toast.error(e?.data?.message)

      if (e?.data?.code === UNAUTHORIZED_ACCESS_CODE_SUCCESS) {
        localStorageUtils.removeAcessToken()
      }
    }
  }

  const handleOtp = async (data: any) => {
    const id = userInfo.id
    const Payload = {
      OTP: data.OTP
    }

    const company_key = encryptedCompanyKey
    try {
      const response = await SUPER_ADMIN_OTP(Payload, id, company_key)
      if (response?.code === DEFAULT_STATUS_CODE_SUCCESS) {
        localStorageUtils.setAccessToken(response.data.tokens.token, response.data.tokens.refreshToken)
        localStorageUtils.setUserInfo(response.data.user_detail)
        localStorage.setItem('timer_start_time', Date.now().toString())
        updateUserInfo(response.data.user_detail)
        const email = response.data.user_detail.username
        auth.login({ email }, () => {
          setError('email', {
            type: 'manual',
            message: 'Email or Password is invalid'
          })
        })
      } else {
        toast.error(response?.data?.message)
      }
    } catch (e: any) {
      if (e?.data?.code === UNAUTHORIZED_ACCESS_CODE_SUCCESS) {
        localStorageUtils.removeAcessToken()
      }
      toast.error(e?.data?.message)
    }
  }

  const resendOtp = async () => {
    const payload = {
      id: userInfo.id
    }
    try {
      const response = await RESEND_OTP(payload, encryptedCompanyKey)
      if (response.code === 200 || response.code === '200') {
        setTimer(30)
        setIsTimerActive(true)
        toast.success('OTP sent to your mail')
      }
    } catch (error: any) {
      toast.error(error?.data?.message)
    }
  }

  useEffect(() => {
    let interval: any
    if (isTimerActive && timer > 0) {
      interval = setInterval(() => {
        setTimer(prev => prev - 1)
      }, 1000)
    } else if (timer === 0) {
      setIsTimerActive(false)
    }

    return () => clearInterval(interval)
  }, [isTimerActive, timer])

  useEffect(() => {
    if (document) {
      let link: any = document.querySelector("link[rel~='icon']")
      if (!link) {
        link = document.createElement('link')
        link.rel = 'icon'
        document.head.appendChild(link)
      }
      link.href = `${webSetting?.image_base_url}${companyInfo?.favicon_image_path}`
    }
  }, [companyInfo])

  const eyebrowSx = {
    display: 'block',
    fontFamily: FOREVER.fontBody,
    fontSize: 12,
    fontWeight: 500,
    textTransform: 'uppercase',
    letterSpacing: '0.35em',
    color: FOREVER.gold600
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: FOREVER.warm50,
        fontFamily: FOREVER.fontBody,
        px: { xs: 2.5, sm: 4, lg: 6 },
        py: { xs: 5, sm: 8, lg: 10 }
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 1200,
          overflow: 'hidden',
          backgroundColor: FOREVER.white,
          boxShadow: FOREVER.shadowLuxury,
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' }
        }}
      >
        {/* ── Visual panel ─────────────────────────────────────────── */}
        <Box
          sx={{
            position: 'relative',
            display: { xs: 'none', lg: 'block' },
            minHeight: 640,
            backgroundColor: FOREVER.navy,
            backgroundImage: `url(${LOGIN_VISUAL})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(to top, rgba(7, 36, 61, 0.95) 0%, rgba(7, 36, 61, 0.55) 50%, rgba(7, 36, 61, 0.25) 100%)'
            }}
          />

          {/* Logo, top-left over the art */}
          <Box sx={{ position: 'absolute', top: 40, left: { lg: 48, xl: 64 }, zIndex: 1 }}>
            {brandLogoLight ? (
              <Box component='img' src={brandLogoLight} alt={brandName} sx={{ height: 36, width: 'auto' }} />
            ) : (
              <Typography
                sx={{
                  fontFamily: FOREVER.fontDisplay,
                  fontSize: 24,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: FOREVER.white
                }}
              >
                {brandName}
              </Typography>
            )}
          </Box>

          {/* Copy, bottom-left */}
          <Box
            sx={{
              position: 'relative',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              px: { lg: 6, xl: 8 },
              py: { lg: 6, xl: 8 }
            }}
          >
            <Typography component='span' sx={{ ...eyebrowSx, color: FOREVER.gold300, letterSpacing: '0.4em' }}>
              Welcome Back
            </Typography>
            <Typography
              variant='h2'
              sx={{
                mt: 2,
                maxWidth: 420,
                fontFamily: FOREVER.fontDisplay,
                fontSize: { lg: 32, xl: 36 },
                fontWeight: 400,
                lineHeight: 1.25,
                color: FOREVER.white
              }}
            >
              Your story with {brandName} continues here.
            </Typography>
            <Box sx={{ mt: 3, height: '1px', width: 56, backgroundColor: FOREVER.gold400 }} />
            <Typography
              sx={{
                mt: 3,
                maxWidth: 400,
                fontFamily: FOREVER.fontBody,
                fontSize: 14,
                lineHeight: 1.7,
                color: 'rgba(255, 255, 255, 0.7)'
              }}
            >
              Every piece we craft carries a promise — sign in to manage the catalogue, orders, and clients behind it.
            </Typography>
          </Box>
        </Box>

        {/* ── Form panel ───────────────────────────────────────────── */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            px: { xs: 3, sm: 5, lg: 8, xl: 10 },
            py: { xs: 6, sm: 8, lg: 10 }
          }}
        >
          <Box sx={{ width: '100%', maxWidth: 448, mx: 'auto' }}>
            {/* Logo on narrow screens, where the visual panel is hidden */}
            <Box sx={{ display: { xs: 'flex', lg: 'none' }, justifyContent: 'center', mb: 5 }}>
              {brandLogo ? (
                <Box component='img' src={brandLogo} alt={brandName} sx={{ height: 36, width: 'auto' }} />
              ) : (
                <Typography
                  sx={{
                    fontFamily: FOREVER.fontDisplay,
                    fontSize: 22,
                    letterSpacing: '0.18em',
                    textTransform: 'uppercase',
                    color: FOREVER.ink
                  }}
                >
                  {brandName}
                </Typography>
              )}
            </Box>

            {!isSuperAdmin ? (
              <>
                <Typography component='span' sx={eyebrowSx}>
                  Welcome Back
                </Typography>
                <Typography
                  variant='h1'
                  sx={{
                    mt: 1.5,
                    fontFamily: FOREVER.fontDisplay,
                    fontSize: { xs: 28, sm: 36 },
                    fontWeight: 400,
                    lineHeight: 1.2,
                    letterSpacing: '0.3px',
                    color: FOREVER.ink
                  }}
                >
                  Sign In to Your Account
                </Typography>
                <Typography
                  sx={{
                    mt: 1.5,
                    fontFamily: FOREVER.fontBody,
                    fontSize: 14,
                    lineHeight: 1.7,
                    color: FOREVER.warm600
                  }}
                >
                  Access the catalogue, orders, and client records for your store.
                </Typography>

                <Box
                  component='form'
                  noValidate
                  autoComplete='off'
                  onSubmit={handleSubmit(onSubmit)}
                  sx={{ mt: 5, display: 'flex', flexDirection: 'column', gap: 3 }}
                >
                  {/* Company code */}
                  <Box>
                    <FieldLabel htmlFor='login-company-code'>
                      Company Code
                    </FieldLabel>
                    <Controller
                      name='comapny_code'
                      control={control}
                      render={({ field: { value, onChange, onBlur } }) => (
                        <UnderlineInput
                          id='login-company-code'
                          value={value}
                          onBlur={onBlur}
                          onChange={onChange}
                          placeholder='FOREVER'
                          hasError={Boolean(errors.comapny_code)}
                          inputProps={{ 'aria-label': 'Company code', autoCapitalize: 'characters' }}
                        />
                      )}
                    />
                    {errors.comapny_code && (
                      <FormHelperText sx={{ mx: 0, color: FOREVER.error }}>
                        {errors.comapny_code.message}
                      </FormHelperText>
                    )}
                  </Box>

                  {/* Email */}
                  <Box>
                    <FieldLabel htmlFor='login-email'>
                      Email Address
                    </FieldLabel>
                    <Controller
                      name='email'
                      control={control}
                      render={({ field: { value, onChange, onBlur } }) => (
                        <UnderlineInput
                          id='login-email'
                          type='email'
                          value={value}
                          onBlur={onBlur}
                          onChange={onChange}
                          placeholder='you@example.com'
                          hasError={Boolean(errors.email)}
                          inputProps={{ 'aria-label': 'Email address', autoComplete: 'email' }}
                        />
                      )}
                    />
                    {errors.email && (
                      <FormHelperText sx={{ mx: 0, color: FOREVER.error }}>{errors.email.message}</FormHelperText>
                    )}
                  </Box>

                  {/* Password */}
                  <Box>
                    <FieldLabel htmlFor='login-password'>
                      Password
                    </FieldLabel>
                    <Controller
                      name='password'
                      control={control}
                      render={({ field: { value, onChange, onBlur } }) => (
                        <UnderlineInput
                          id='login-password'
                          value={value}
                          onBlur={onBlur}
                          onChange={onChange}
                          placeholder='••••••••'
                          hasError={Boolean(errors.password)}
                          type={showPassword ? 'text' : 'password'}
                          inputProps={{ 'aria-label': 'Password', autoComplete: 'current-password' }}
                          endAdornment={
                            <IconButton
                              edge='end'
                              disableRipple
                              aria-label={showPassword ? 'Hide password' : 'Show password'}
                              onMouseDown={e => e.preventDefault()}
                              onClick={() => setShowPassword(!showPassword)}
                              sx={{
                                p: 0.5,
                                color: FOREVER.warm400,
                                '&:hover': { backgroundColor: 'transparent', color: FOREVER.ink }
                              }}
                            >
                              <Icon icon={showPassword ? 'tabler:eye' : 'tabler:eye-off'} fontSize={18} />
                            </IconButton>
                          }
                        />
                      )}
                    />
                    {errors.password && (
                      <FormHelperText sx={{ mx: 0, color: FOREVER.error }}>{errors.password.message}</FormHelperText>
                    )}
                  </Box>

                  {/* Remember me + forgot password */}
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
                    <Box
                      component='label'
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        cursor: 'pointer',
                        fontFamily: FOREVER.fontBody,
                        fontSize: 14,
                        color: FOREVER.warm600
                      }}
                    >
                      <Checkbox
                        disableRipple
                        checked={rememberMe}
                        onChange={e => setRememberMe(e.target.checked)}

                        // The app theme ships its own checkbox SVGs with hard-coded fills,
                        // so recolour the paths directly rather than via `color`.
                        sx={{
                          p: 0,
                          '& svg': { width: 16, height: 16 },
                          '&:not(.Mui-checked) svg': { stroke: FOREVER.warm300 },
                          '&.Mui-checked svg': { filter: 'none' },
                          '&.Mui-checked svg path:first-of-type': { fill: FOREVER.gold500 },
                          '&.Mui-checked svg path:last-of-type': {
                            fill: FOREVER.white,
                            stroke: FOREVER.white
                          }
                        }}
                      />
                      Remember me
                    </Box>
                    <GoldLink href='/forgot-password'>Forgot password?</GoldLink>
                  </Box>

                  <PrimaryButton type='submit' disabled={isSubmitting}>
                    {isSubmitting ? <CircularProgress size={18} sx={{ color: 'inherit' }} /> : 'Sign In'}
                  </PrimaryButton>
                </Box>
              </>
            ) : (

              /* ── OTP step (super admin) ─────────────────────────── */
              <>
                <Typography component='span' sx={eyebrowSx}>
                  Verify It&apos;s You
                </Typography>
                <Typography
                  variant='h1'
                  sx={{
                    mt: 1.5,
                    fontFamily: FOREVER.fontDisplay,
                    fontSize: { xs: 28, sm: 36 },
                    fontWeight: 400,
                    lineHeight: 1.2,
                    letterSpacing: '0.3px',
                    color: FOREVER.ink
                  }}
                >
                  Enter OTP to continue
                </Typography>
                <Typography
                  sx={{
                    mt: 1.5,
                    fontFamily: FOREVER.fontBody,
                    fontSize: 14,
                    lineHeight: 1.7,
                    color: FOREVER.warm600
                  }}
                >
                  We have sent a six-digit verification code to your registered email address.
                </Typography>

                <Box
                  component='form'
                  onSubmit={handleOtpSubmit(handleOtp)}
                  sx={{ mt: 5, display: 'flex', flexDirection: 'column', gap: 3 }}
                >
                  <Controller
                    name='OTP'
                    control={OtpControl}
                    rules={{
                      required: 'OTP is required',
                      validate: val => val.length === 6 || 'OTP must be 6 digits'
                    }}
                    render={({ field: { value, onChange }, fieldState: { error } }) => (
                      <Box>
                        <OTPInput
                          value={value}
                          onChange={onChange}
                          numInputs={6}
                          shouldAutoFocus
                          renderSeparator={<span style={{ width: 10 }} />}
                          renderInput={props => (
                            <input
                              {...props}
                              style={{
                                width: 44,
                                height: 52,
                                fontSize: 18,
                                fontFamily: FOREVER.fontBody,
                                color: FOREVER.ink,
                                textAlign: 'center',
                                background: 'transparent',
                                outline: 'none',
                                borderRadius: 0,
                                border: 'none',
                                borderBottom: `1px solid ${error ? FOREVER.error : FOREVER.warm300}`
                              }}
                              onFocus={e => {
                                e.currentTarget.style.borderBottomColor = FOREVER.gold500
                              }}
                              onBlur={e => {
                                e.currentTarget.style.borderBottomColor = error ? FOREVER.error : FOREVER.warm300
                              }}
                            />
                          )}
                        />
                        {error && (
                          <FormHelperText sx={{ mx: 0, mt: 1, color: FOREVER.error }}>{error.message}</FormHelperText>
                        )}

                        <Box sx={{ mt: 2 }}>
                          {isTimerActive ? (
                            <Typography sx={{ fontFamily: FOREVER.fontBody, fontSize: 14, color: FOREVER.warm400 }}>
                              Resend OTP in {timer} seconds
                            </Typography>
                          ) : (
                            <Typography
                              onClick={resendOtp}
                              sx={{
                                display: 'inline-block',
                                cursor: 'pointer',
                                fontFamily: FOREVER.fontBody,
                                fontSize: 14,
                                color: FOREVER.warm600,
                                transition: 'color 300ms ease',
                                '&:hover': { color: FOREVER.gold600 }
                              }}
                            >
                              Resend OTP
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    )}
                  />

                  <PrimaryButton type='submit' disabled={isOtpSubmitting}>
                    {isOtpSubmitting ? <CircularProgress size={18} sx={{ color: 'inherit' }} /> : 'Submit OTP'}
                  </PrimaryButton>
                </Box>
              </>
            )}
          </Box>
        </Box>
      </Box>
    </Box>
  )
}

LoginPage.getLayout = (page: ReactNode) => <BlankLayout>{page}</BlankLayout>

LoginPage.guestGuard = true

export default LoginPage

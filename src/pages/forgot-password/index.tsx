// ** React Imports
import { ReactNode, useState } from 'react'

// ** Next Import
import Link from 'next/link'

// ** MUI Components
import Box, { BoxProps } from '@mui/material/Box'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import CardContent from '@mui/material/CardContent'
import { styled, useTheme } from '@mui/material/styles'
import MuiCard, { CardProps } from '@mui/material/Card'
import FormControl from '@mui/material/FormControl'
import FormHelperText from '@mui/material/FormHelperText'
import { useMediaQuery } from '@mui/material'

// ** Icon Imports
import Icon from 'src/@core/components/icon'

// ** Configs
import themeConfig from 'src/configs/themeConfig'

// ** Layout Import
import BlankLayout from 'src/@core/layouts/BlankLayout'

// ** Demo Imports
import AuthIllustrationV1Wrapper from 'src/views/pages/auth/AuthIllustrationV1Wrapper'
import { FORGOT_PASSWORD } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { COLORS } from 'src/componets/consts'

// ** Custom Components
import WebButton from 'src/componets/Button'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import { decodeData, encryptCompanyKey, getWebSetting } from 'src/utils/helper'
import { H4, Label12Regular } from 'src/componets/typography'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import { Controller, useForm } from 'react-hook-form'

// ** Cookies
import Cookies from 'js-cookie'
import { useRouter } from 'next/router'

// ** Styled Components
const Card = styled(MuiCard)<CardProps>(({ theme }) => ({
  [theme.breakpoints.up('sm')]: { width: '25rem' }
}))
// right side responsiveness logic
const RightWrapper = styled(Box)<BoxProps>(({ theme }) => ({
  width: '100%',
  [theme.breakpoints.up('md')]: {
    maxWidth: 400
  },
  [theme.breakpoints.up('lg')]: {
    maxWidth: 500
  },
  [theme.breakpoints.up('xl')]: {
    maxWidth: 700
  }
}))

const LinkStyled = styled(Link)(({ theme }) => ({
  display: 'flex',
  fontSize: '1rem',
  alignItems: 'center',
  textDecoration: 'none',
  justifyContent: 'center',
  color: theme.palette.primary.main
}))

// Reserve space for error messages
const FormControlWrapper = styled(FormControl)(({ theme }) => ({
  '& .MuiFormHelperText-root': {
    minHeight: '1.5rem', // Reserve space for error messages
    marginTop: theme.spacing(1)
  }
}))

interface FormData {
  company_code: string
  email: string
}

const ForgotPassword = () => {
  // useForm hook for validation
  const {
    handleSubmit,
    control,
    formState: { errors }
  } = useForm<FormData>({
    defaultValues: {
      company_code: '',
      email: ''
    },
    mode: 'onBlur'
  })
// HOOKS
  const [isHovered, setIsHovered] = useState(false)

  const theme = useTheme()
  const router = useRouter()
  const webSetting = getWebSetting()
  const hidden = useMediaQuery(theme.breakpoints.down('md'))
  const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm'))
  const imageData = decodeData(Cookies.get('Company_info') || '')

// Functions 
  const forgotPasswordApi = async (data: FormData) => {
    const payload = {
      username: data.email,
    }
    const encryptedCompanyKey: any = encryptCompanyKey(data?.company_code)
    
    // added encreypted company key
    try {
      const response = await FORGOT_PASSWORD(payload,encryptedCompanyKey)
      if (response?.code === 200 || response?.code === '200') {
        router.push('/login')

        toast.success(response?.message)
      } else {
        toast.error(response?.data?.data[0]?.msg || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }
// handle submit
  const onSubmit = (data: FormData) => {
    forgotPasswordApi(data)
  }

  return (
    // ui changes for reset password like login page
    <Box
      className="content-right"
      sx={{
        backgroundColor: 'background.paper',
        display: 'flex',
        flexDirection: hidden ? 'column' : 'row',
        height: '100vh'
      }}
    >
      {!hidden && (
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          <Box sx={{ position: 'absolute', top: '20px', left: '20px', zIndex: 10 }}>
            <img
              src="/images/tech core creation_white logo.png"
              alt="Logo"
              style={{ width: isSmallScreen ? '80px' : '120px', height: 'auto' }}
            />
          </Box>
          <Box
            sx={{
              position: 'absolute',
              left: '4%',
              zIndex: 10,
              textAlign: 'left',
              color: '#fff',
              width: isSmallScreen ? '90%' : '40%'
            }}
          >
            <H4 sx={{ my: 4, color: 'white', fontWeight: 600, fontSize: isSmallScreen ? '18px' : '22px' }}>
              AI based 3D Jewelry Portal
            </H4>
            <Label12Regular sx={{ my: 4, color: 'white', fontWeight: 400 }}>
              AI-powered 3D jewelry portal offering virtual try-ons, custom designs, and real-time visualization for a personalized shopping experience.
            </Label12Regular>
            <WebButton
              variant="outlined"
              sx={{
                '&:hover': { borderColor: '#F5F3FF' },
                color: 'white',
                borderColor: 'white',
                my: 2
              }}
            >
              <Label12Regular sx={{ color: 'white' }}>Explore &gt;</Label12Regular>
            </WebButton>
          </Box>
          <img
            src="/images/pages/tech-core-login-banner.png"
            alt="Background"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </Box>
      )}

      <RightWrapper sx={{ flex: 1, p: [4, 6, 12], display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Box sx={{ width: '100%', maxWidth: 400 }}>
          {hidden && (
            <Box sx={{ textAlign: 'center', mb: 6 }}>
              <img
                src="/images/tech core creation_dark logo.png"
                alt="Logo"
                style={{ width: isSmallScreen ? '80px' : '120px', height: 'auto' }}
              />
              <H4 sx={{ my: 4, color: COLORS.Tech_Core_Primary, fontWeight: 600, fontSize: isSmallScreen ? '18px' : '22px' }}>
                AI based 3D Jewelry Portal
              </H4>
              <Label12Regular sx={{ mt: 4, color: COLORS.Tech_Core_Primary, fontWeight: 400 }}>
                AI-powered 3D jewelry portal offering virtual try-ons, custom designs, and real-time visualization for a personalized shopping experience.
              </Label12Regular>
              <WebButton
                variant="outlined"
                sx={{
                  '&:hover': { borderColor: '#F5F3FF' },
                  color: 'white',
                  borderColor: 'white',
                  my: 2
                }}
              >
                <Label12Regular sx={{ color: 'white' }}>Explore &gt;</Label12Regular>
              </WebButton>
            </Box>
          )}

          <Box sx={{ mb: 6 }}>
            <Typography variant="h6" sx={{ mb: 1.5 }}>
              Forgot Password?
            </Typography>
            <Typography sx={{ color: 'text.secondary' }}>
              Enter your email and company code to receive password reset instructions
            </Typography>
          </Box>

          <form noValidate autoComplete="off" onSubmit={handleSubmit(onSubmit)}>
            {/* company code added   */}
            <InputFieldWrapper label="Company Code">
              <FormControlWrapper fullWidth>
                <Controller
                  name="company_code"
                  control={control}
                  rules={{
                    required: 'Company code is required',
                   
                  }}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <TccInput
                      fullWidth
                      size="small"
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={Boolean(errors.company_code)}
                      placeholder="Enter Your Company Code"
                    />
                  )}
                />
                <FormHelperText sx={{ color: 'error.main' }}>
                  {errors.company_code ? errors.company_code.message : ' '}
                </FormHelperText>
              </FormControlWrapper>
            </InputFieldWrapper>

            <InputFieldWrapper label="Email">
              <FormControlWrapper fullWidth>
                <Controller
                  name="email"
                  control={control}
                  rules={{
                    required: 'Email is required',
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: 'Invalid email format'
                    }
                  }}
                  render={({ field: { value, onChange, onBlur } }) => (
                    <TccInput
                      fullWidth
                      size="small"
                      value={value}
                      onBlur={onBlur}
                      onChange={onChange}
                      error={Boolean(errors.email)}
                      placeholder="Enter Your Email"
                    />
                  )}
                />
                <FormHelperText sx={{ color: 'error.main' }}>
                  {errors.email ? errors.email.message : ' '}
                </FormHelperText>
              </FormControlWrapper>
            </InputFieldWrapper>

            <WebButton
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
              fontColor={!isHovered ? 'white' : COLORS.Tech_Core_Primary}
              fullWidth
              type="submit"
              variant="contained"
              sx={{
                '&:hover': {
                  backgroundColor: COLORS.white,
                  color: COLORS.Tech_Core_Primary,
                  borderColor: COLORS.Tech_Core_Primary
                },
                mb: 4,
                mt: 2,
                borderColor: COLORS.Tech_Core_Primary,
                border: '1px solid',
                backgroundColor: COLORS.Tech_Core_Primary
              }}
            >
              Send reset link
            </WebButton>

            <Typography sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', '& svg': { mr: 1 } }}>
              <LinkStyled href="/login">
                <Icon fontSize="1.25rem" icon="tabler:chevron-left" />
                <span>Back to login</span>
              </LinkStyled>
            </Typography>
          </form>
        </Box>
      </RightWrapper>
    </Box>
  )
}

ForgotPassword.getLayout = (page: ReactNode) => <BlankLayout>{page}</BlankLayout>
ForgotPassword.guestGuard = true

export default ForgotPassword
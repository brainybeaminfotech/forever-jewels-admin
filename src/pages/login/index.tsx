// ** React Imports
import { useState, ReactNode, MouseEvent, useEffect, useContext } from 'react'

// ** Next Imports
import Link from 'next/link'

// ** MUI Components
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Divider from '@mui/material/Divider'
import Checkbox from '@mui/material/Checkbox'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import Box, { BoxProps } from '@mui/material/Box'
import useMediaQuery from '@mui/material/useMediaQuery'
import { styled, useTheme } from '@mui/material/styles'
import InputAdornment from '@mui/material/InputAdornment'
import MuiFormControlLabel, { FormControlLabelProps } from '@mui/material/FormControlLabel'

// ** Custom Component Import
import CustomTextField from 'src/@core/components/mui/text-field'

// ** Icon Imports
import Icon from 'src/@core/components/icon'

// ** Third Party Imports
import * as yup from 'yup'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'

// ** Hooks
import { useAuth } from 'src/hooks/useAuth'
import useBgColor from 'src/@core/hooks/useBgColor'
import { useSettings } from 'src/@core/hooks/useSettings'

// ** Configs
import themeConfig from 'src/configs/themeConfig'

// ** Layout Import
import BlankLayout from 'src/@core/layouts/BlankLayout'

// ** Demo Imports
import FooterIllustrationsV2 from 'src/views/pages/auth/FooterIllustrationsV2'
import { FormControl, FormHelperText, InputLabel, OutlinedInput, TextField } from '@mui/material'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import { Label14Medium, H4, Label12Regular } from 'src/componets/typography'
import { RESEND_OTP, SUPER_ADMIN_OTP } from 'src/services/AdminServices'
import { decryptRequestData, DEFAULT_STATUS_CODE_SUCCESS, encryptResponesData, UNAUTHORIZED_ACCESS_CODE_SUCCESS } from 'src/AppConstants'
import { localStorageUtils } from 'src/utils/localStorageUtils'
import toast from 'react-hot-toast'
import { LOGIN } from 'src/services/AuthServices'
import { COMPANY_KEY, IS_SUPER_ADMIN, PUBLIC_AUTHORIZATION_TOKEN, SECURE_COMMUNICATION } from 'src/AppConfig'
import Cookies from 'js-cookie'
import { UserDataContext } from 'src/context/user_data'
import axios from 'axios'
import { CompanyInfoContext } from 'src/context/company_info'
import OTPInput from 'react-otp-input'
import { COLORS } from 'src/componets/consts'
import WebButton from 'src/componets/Button'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import { encryptCompanyKey, getWebSetting } from 'src/utils/helper'

// ** Styled Components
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
    textDecoration: 'none',
    color: `${theme.palette.primary.main} !important`
}))

const FormControlLabel = styled(MuiFormControlLabel)<FormControlLabelProps>(({ theme }) => ({
    '& .MuiFormControlLabel-label': {
        color: theme.palette.text.secondary
    }
}))

const schema = yup.object().shape({
    email: yup.string().email().required(),
    password: yup.string().min(5).required()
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

    // ---- Constants ----
    const encodedKey = window.btoa(COMPANY_KEY);
    const encodeSuperAdminKey = window.btoa(IS_SUPER_ADMIN);

    // ** Hooks
    const auth = useAuth()
    const theme = useTheme()
    const bgColors = useBgColor()
    const { settings } = useSettings()
    const { companyInfo, updateCompanyInfo } = useContext(CompanyInfoContext)
    const hidden = useMediaQuery(theme.breakpoints.down('md')) // Adjust for smaller screens
    const isSmallScreen = useMediaQuery(theme.breakpoints.down('sm')) // For very small screens
    const webSetting = getWebSetting();

    // ---- States ----
    const [otp, setOtp] = useState('');
    const [timer, setTimer] = useState(30);
    const [userInfo, setUserInfo] = useState<any>([])
    const [isTimerActive, setIsTimerActive] = useState(false);
    const [companyKey, setCompanyKey] = useState<string>('')
    const [isHovered, setIsHovered] = useState(false)
    const [isHoveredOtp, setIsHoveredOtp] = useState(false)

    const [rememberMe, setRememberMe] = useState<boolean>(true)
    const [showPassword, setShowPassword] = useState<boolean>(false)
    const [isSuperAdmin, setIsSuperAdmin] = useState<boolean>(false)
    const encryptedCompanyKey: any = encryptCompanyKey(companyKey)
    const {
        control,
        setError,
        handleSubmit,
        formState: { errors }
    } = useForm({
        defaultValues,
        mode: 'onBlur',
        resolver: yupResolver(schema)
    })
    const {
        control: OtpControl,
        setError: OtpError,
        handleSubmit: handleOtpSubmit,
        formState: { errors: OtpErrors }
    } = useForm({
        defaultValues: {
            OTP: ''
        }
    })
    const { updateUserInfo } = useContext(UserDataContext)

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
                window.sessionStorage.setItem(encodeSuperAdminKey, window.btoa(JSON.stringify(data?.data?.user_detail?.is_super_admin)))
            } else {
                toast.error(data?.data?.message)
            }
        }
        catch (e: any) {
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
            }
            else {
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
        let interval: any;
        if (isTimerActive && timer > 0) {
            interval = setInterval(() => {
                setTimer(prev => prev - 1);
            }, 1000);
        } else if (timer === 0) {
            setIsTimerActive(false);
        }

        return () => clearInterval(interval);
    }, [isTimerActive, timer]);

    // useEffect(() => {
    //     fetchData()
    // }, [])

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

    return (
        <Box
            className='content-right'
            sx={{
                backgroundColor: 'background.paper',
                display: 'flex',
                flexDirection: hidden ? 'column' : 'row', // Adjust layout for smaller screens
                height: '100vh',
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
                        overflow: 'hidden',
                    }}
                >
                    {/* Logo */}
                    <Box
                        sx={{
                            position: 'absolute',
                            top: '20px',
                            left: '20px',
                            zIndex: 10,
                        }}
                    >
                        <img
                            src="/images/tech core creation_white logo.png"
                            alt="Logo"
                            style={{
                                width: isSmallScreen ? '80px' : '120px', // Adjust logo size for small screens
                                height: 'auto',
                            }}
                        />
                    </Box>

                    {/* Text and Button */}
                    <Box
                        sx={{
                            position: 'absolute',
                            left: '4%',
                            zIndex: 10,
                            textAlign: 'left',
                            color: '#fff',
                            width: isSmallScreen ? '90%' : '40%', // Adjust width for small screens
                        }}
                    >
                        <H4 sx={{ my: 4, color: 'white', fontWeight: 600, fontSize: isSmallScreen ? '18px' : '22px' }}>
                            AI based 3D Jewelry Portal
                        </H4>
                        <Label12Regular
                            sx={{
                                my: 4,
                                color: 'white',
                                fontWeight: 400,
                            }}
                        >
                            AI-powered 3D jewelry portal offering virtual try-ons, custom designs, and real-time visualization for a personalized shopping experience.
                        </Label12Regular>
                        <WebButton
                            variant="outlined"
                            sx={{
                                '&:hover': { borderColor: '#F5F3FF' },
                                color: 'white',
                                borderColor: 'white',
                                my: 2,

                            }}
                        >
                            <Label12Regular sx={{ color: "white" }}>{"Explore >"}</Label12Regular>
                        </WebButton>
                    </Box>

                    {/* Background Image */}
                    <img
                        src="/images/pages/tech-core-login-banner.png"
                        style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                        }}
                    />
                </Box>
            )}

            {/* Right Wrapper */}
            <RightWrapper
                sx={{
                    flex: 1,
                    p: [4, 6, 12],
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '100%',
                }}
            >
                <Box sx={{ width: '100%', maxWidth: 400 }}>
                    {hidden && <Box
                        sx={{
                            textAlign: 'center',
                            color: '#fff',
                        }}
                    >
                        <img
                            src="/images/tech core creation_dark logo.png"
                            alt="Logo"
                            style={{
                                width: isSmallScreen ? '80px' : '120px', // Adjust logo size for small screens
                                height: 'auto',
                            }}
                        />
                        <H4 sx={{ my: 4, color: COLORS.Tech_Core_Primary, fontWeight: 600, fontSize: isSmallScreen ? '18px' : '22px' }}>
                            AI based 3D Jewelry Portal
                        </H4>
                        <Label12Regular
                            sx={{
                                mt: 4,
                                color: COLORS.Tech_Core_Primary,
                                fontWeight: 400,
                            }}
                        >
                            AI-powered 3D jewelry portal offering virtual try-ons, custom designs, and real-time visualization for a personalized shopping experience.
                        </Label12Regular>
                        <WebButton
                            variant="outlined"
                            sx={{
                                '&:hover': { borderColor: '#F5F3FF' },
                                color: 'white',
                                borderColor: 'white',
                                my: 2,

                            }}
                        >
                            <Label12Regular sx={{ color: "white" }}>{"Explore >"}</Label12Regular>
                        </WebButton>
                    </Box>}
                    {!isSuperAdmin ? (
                        <form noValidate autoComplete="off" onSubmit={handleSubmit(onSubmit)}>

                            <Box>
                                <InputFieldWrapper label="Company Code">
                                    <FormControl fullWidth sx={{ mb: 4 }}>
                                        <Controller
                                            name="comapny_code"
                                            control={control}
                                            rules={{ required: true }}
                                            render={({ field: { value, onChange, onBlur } }) => (
                                                <TccInput
                                                    fullWidth
                                                    size="small"
                                                    value={value}
                                                    onBlur={onBlur}
                                                    onChange={onChange}
                                                    error={Boolean(errors.comapny_code)}
                                                    placeholder="Enter Your Company Code"
                                                />
                                            )}
                                        />
                                        {errors.comapny_code && (
                                            <FormHelperText sx={{ color: 'error.main' }}>
                                                {errors.comapny_code.message}
                                            </FormHelperText>
                                        )}
                                    </FormControl>
                                </InputFieldWrapper>
                            </Box>
                            <Box>
                                <InputFieldWrapper label="Email">
                                    <FormControl fullWidth sx={{ mb: 4 }}>
                                        <Controller
                                            name="email"
                                            control={control}
                                            rules={{ required: true }}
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
                                        {errors.email && (
                                            <FormHelperText sx={{ color: 'error.main' }}>
                                                {errors.email.message}
                                            </FormHelperText>
                                        )}
                                    </FormControl>
                                </InputFieldWrapper>
                            </Box>
                            <Box sx={{ mb: 1.5 }}>
                                <InputFieldWrapper label="Password">
                                    <FormControl fullWidth sx={{ mb: 1.5 }} size="small">
                                        <Controller
                                            name="password"
                                            control={control}
                                            rules={{ required: true }}
                                            render={({ field: { value, onChange, onBlur } }) => (
                                                <OutlinedInput
                                                    value={value}
                                                    onBlur={onBlur}
                                                    onChange={onChange}
                                                    id="auth-login-v2-password"
                                                    error={Boolean(errors.password)}
                                                    type={showPassword ? 'text' : 'password'}
                                                    placeholder="Enter Your Password"
                                                    endAdornment={
                                                        <InputAdornment position="end">
                                                            <IconButton
                                                                edge="end"
                                                                onMouseDown={(e) => e.preventDefault()}
                                                                onClick={() => setShowPassword(!showPassword)}
                                                            >
                                                                <Icon
                                                                    icon={showPassword ? 'tabler:eye' : 'tabler:eye-off'}
                                                                    fontSize={20}
                                                                />
                                                            </IconButton>
                                                        </InputAdornment>
                                                    }
                                                />
                                            )}
                                        />
                                        {errors.password && (
                                            <FormHelperText sx={{ color: 'error.main' }}>
                                                {errors.password.message}
                                            </FormHelperText>
                                        )}
                                    </FormControl>
                                </InputFieldWrapper>
                            </Box>
                            <Box
                                sx={{
                                    mb: 1.75,
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                }}
                            >
                                <FormControlLabel label="" control={<></>} />
                                <Label14Medium component={LinkStyled} href="/forgot-password">
                                    Forgot Password?
                                </Label14Medium>
                            </Box>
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
                                        borderColor: COLORS.Tech_Core_Primary,
                                    },
                                    mb: 4,
                                    borderColor: COLORS.Tech_Core_Primary,
                                    border: '1px solid',
                                    backgroundColor: COLORS.Tech_Core_Primary,
                                }}
                            >
                                Login
                            </WebButton>
                        </form>
                    ) : (

                        // OTP Form
                        <form onSubmit={handleOtpSubmit(handleOtp)}>
                            <Controller
                                name='OTP'
                                control={OtpControl}
                                rules={{
                                    required: 'OTP is required',
                                    validate: (val) => val.length === 6 || 'OTP must be 6 digits'
                                }}
                                render={({ field: { value, onChange }, fieldState: { error } }) => (
                                    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', mb: 4 }}>
                                        <Typography sx={{ mb: 2, fontSize: '22px', textAlign: 'left' }}>
                                            Enter OTP to continue
                                        </Typography>
                                        <OTPInput
                                            value={value}
                                            onChange={onChange}
                                            numInputs={6}
                                            shouldAutoFocus
                                            renderSeparator={<span style={{ margin: '0 8px' }}>-</span>}
                                            renderInput={(props) => (
                                                <input
                                                    {...props}
                                                    style={{
                                                        width: '40px',
                                                        height: '40px',
                                                        fontSize: '20px',
                                                        textAlign: 'center',
                                                        borderRadius: '8px',
                                                        border: error ? '1px solid red' : '1px solid #ccc',
                                                        margin: '0 0px'
                                                    }}
                                                />
                                            )}
                                        />
                                        {error && (
                                            <FormHelperText sx={{ color: 'error.main', textAlign: 'left', mt: 2 }}>
                                                {error.message}
                                            </FormHelperText>
                                        )}
                                        <Box sx={{ mt: 2, width: '100%', maxWidth: '300px', textAlign: 'left', cursor: 'pointer' }}>
                                            {
                                                isTimerActive ?
                                                    <Typography sx={{ fontSize: '14px', color: 'gray' }}>
                                                        Resend OTP in {timer} seconds
                                                    </Typography> : <Typography onClick={resendOtp} >Resend OTP</Typography>

                                            }
                                        </Box>
                                    </Box>
                                )}
                            />
                            <WebButton fullWidth
                                onMouseEnter={() => setIsHoveredOtp(true)}
                                onMouseLeave={() => setIsHoveredOtp(false)}
                                fontColor={!isHoveredOtp ? 'white' : COLORS.Tech_Core_Primary}
                                type="submit"
                                variant="contained"
                                sx={{
                                    '&:hover': {
                                        backgroundColor: COLORS.white,
                                        color: COLORS.Tech_Core_Primary,
                                        borderColor: COLORS.Tech_Core_Primary,
                                    },
                                    mb: 4,
                                    borderColor: COLORS.Tech_Core_Primary,
                                    border: '1px solid',
                                    backgroundColor: COLORS.Tech_Core_Primary,
                                }}>
                                Submit OTP
                            </WebButton>
                        </form>
                    )}
                </Box>
            </RightWrapper>
        </Box>
    )
}

LoginPage.getLayout = (page: ReactNode) => <BlankLayout>{page}</BlankLayout>

LoginPage.guestGuard = true

export default LoginPage

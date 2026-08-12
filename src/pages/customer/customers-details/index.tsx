import { Icon } from "@iconify/react"
import TabContext from "@mui/lab/TabContext"
import { Avatar, Box, Button, Card, CardActions, CardContent, CircularProgress, Divider, Grid, IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from "@mui/material"
import CustomAvatar from 'src/@core/components/mui/avatar'
import CustomChip from 'src/@core/components/mui/chip'
import { ThemeColor } from 'src/@core/layouts/types'
import { getInitials } from "src/@core/utils/get-initials"
import TabPanel from '@mui/lab/TabPanel'
import { SyntheticEvent, useState, useEffect } from 'react'
import { styled } from '@mui/material/styles'
import MuiTabList, { TabListProps } from '@mui/lab/TabList'
import MuiTab, { TabProps } from '@mui/material/Tab'
import { useRouter } from "next/router"
import { CUSTOMER_GET_BY_ID, GET_RECENT_SEARCH_DATA } from "src/services/AdminServices"
import { toast } from "react-hot-toast"
import { appErrors, SEARCH_DELAY_TIME } from "src/AppConstants"
import WebButton from "src/componets/Button"
import { getWebSetting } from "src/utils/helper"
import { backButtonStyle } from "src/componets/consts"




interface ColorsType {
    [key: string]: ThemeColor
}

const Tab = styled(MuiTab)<TabProps>(({ theme }) => ({
    flexDirection: 'row',
    '& svg': {
        marginBottom: '0 !important',
        marginRight: theme.spacing(1.5)
    }
}))

const TabList = styled(MuiTabList)<TabListProps>(({ theme }) => ({
    borderBottom: '0 !important',
    '& .MuiTabs-indicator': {
        display: 'none'
    },
    '& .Mui-selected': {
        backgroundColor: theme.palette.primary.main,
        color: `${theme.palette.common.white} !important`
    },
    '& .MuiTab-root': {
        lineHeight: 1,
        borderRadius: theme.shape.borderRadius
    }
}))

const data = {
    id: 1,
    role: 'admin',
    status: 'active',
    username: 'gslixby0',
    avatarColor: 'primary',
    country: 'El Salvador',
    company: 'Yotz PVT LTD',
    billing: 'Manual - Cash',
    contact: '(479) 232-9151',
    currentPlan: 'enterprise',
    fullName: 'Daisy Patterson',
    email: 'gslixby0@abc.net.au',
    avatar: 'https://bit.ly/dan-abramov'
}
const roleColors: ColorsType = {
    admin: 'error',
    editor: 'info',
    author: 'warning',
    maintainer: 'success',
    subscriber: 'primary'
}


const statusColors: ColorsType = {
    active: 'success',
    pending: 'warning',
    inactive: 'error'
}

type Details = {
    full_name: string,
    email: string,
    mobile: any,
    image_path: string,
    is_active: string,
    recent_search: any
}
const CustomersDetails = () => {

    // ---- Constants ----
    const webSetting = getWebSetting();

    const [activeTab, setActiveTab] = useState<string>('account')
    const [customerDetailId, setCustomerDetailId] = useState(0)
    const [customerDetail, setCustomerDetail] = useState<Partial<Details>>({})

    const router = useRouter();
    const { id } = router.query;

    const handleChange = (event: SyntheticEvent, newValue: string) => {
        setActiveTab(newValue)
    };

    ///////////////////// CUSTOMER-DETAIL API ///////////////////////

    const customerDetailsData = async (customerId: number) => {
        try {
            const data = await CUSTOMER_GET_BY_ID(customerId);
            if (data.code === 200 || data.code === "200") {
                setCustomerDetail(data.data)
            } else {
                return toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
        return false;
    }

    useEffect(() => {
        const customerId: string = id as string
        if (customerId) {
            setCustomerDetailId(parseInt(customerId))
            customerDetailsData(parseInt(customerId));
        }
    }, [router.isReady])

    return (
        <div>
            <Grid container spacing={6}>
                <Grid item xs={12} md={12} lg={12}>
                    <Grid item xs={12}>
                        <Box sx={{ mb: 2 }}>
                            <WebButton
                                sx={backButtonStyle}
                                fontColor='black'
                                startIcon={<Icon icon='material-symbols:arrow-back-rounded' />
                                } variant='contained' onClick={() => router.back()}>
                                Back
                            </WebButton>
                        </Box>
                        <Card>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <CardContent sx={{ display: 'flex', alignItems: 'center', flexDirection: 'column' }}>
                                    <CustomAvatar
                                        src={`${webSetting?.image_base_url}${customerDetail.image_path}`}
                                        variant='rounded'
                                        alt={customerDetail.full_name}
                                        sx={{ width: 100, height: 100, mb: 4 }}
                                    />
                                    <Typography variant='h5' sx={{ mb: 3 }}>
                                        {customerDetail.full_name}
                                    </Typography>
                                </CardContent>
                                <Divider sx={{ my: '0 !important', mx: 6 }} />
                                <CardContent sx={{}}>
                                    <Typography variant='body2' sx={{ color: 'text.disabled', textTransform: 'uppercase' }}>
                                        Details
                                    </Typography>
                                    <Box sx={{ pt: 4 }}>
                                        <Box sx={{ display: 'flex', mb: 3 }}>
                                            <Typography sx={{ mr: 2, fontWeight: 500 }}>Username:</Typography>
                                            <Typography sx={{ color: 'text.secondary' }}>{customerDetail.full_name}</Typography>
                                        </Box>
                                        <Box sx={{ display: 'flex', mb: 3 }}>
                                            <Typography sx={{ mr: 2, fontWeight: 500 }}>Email:</Typography>
                                            <Typography sx={{ color: 'text.secondary' }}>{customerDetail.email}</Typography>
                                        </Box>
                                        <Box sx={{ display: 'flex', mb: 3 }}>
                                            <Typography sx={{ mr: 2, fontWeight: 500 }}>Status:</Typography>
                                            <CustomChip
                                                rounded
                                                skin='light'
                                                size='small'
                                                label={customerDetail.is_active === "1" ? 'Active' : 'Inactive'}
                                                color={customerDetail.is_active === "1" ? statusColors.active : statusColors.inactive}
                                                sx={{
                                                    textTransform: 'capitalize'
                                                }}
                                            />
                                        </Box>
                                        <Box sx={{ display: 'flex', mb: 3 }}>
                                            <Typography sx={{ mr: 2, fontWeight: 500 }}>Contact:</Typography>
                                            <Typography sx={{ color: 'text.secondary' }}>+91 {customerDetail.mobile}</Typography>
                                        </Box>
                                    </Box>
                                </CardContent>
                            </Box>
                            {customerDetail?.recent_search?.length !== 0 && <Box>
                                <CardContent sx={{ display: 'flex', alignItems: 'center' }}>
                                    <Icon icon='tabler:history' fontSize='23px' />
                                    <Typography sx={{ ml: 2 }}><b>Recent Search Data</b></Typography>
                                </CardContent>
                                <TableContainer component={Paper} sx={{ maxHeight: 350 }}>
                                    <Table stickyHeader aria-label='sticky table'>
                                        <TableHead>
                                            <TableRow>
                                                <TableCell align='left'>Search Value</TableCell>
                                            </TableRow>
                                        </TableHead>
                                        <TableBody>
                                            {customerDetail?.recent_search?.map((value: any, index: any) => {
                                                return (
                                                    <TableRow>
                                                        <TableCell align='left'>
                                                            <Typography>{index + 1}.{" "}{value?.value}</Typography>
                                                        </TableCell>
                                                    </TableRow>
                                                )
                                            })}
                                        </TableBody>
                                    </Table>
                                </TableContainer>
                            </Box>}
                        </Card>
                    </Grid>
                </Grid>
            </Grid>
        </div>
    )
}

export default CustomersDetails
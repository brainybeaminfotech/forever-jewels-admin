/* eslint-disable react/jsx-key */
import { Icon } from '@iconify/react'
import { Box, Button, Dialog, Tab, Tabs, Typography } from '@mui/material'
import { useRouter } from 'next/router'
import React, { useState } from 'react'
import WebButton from 'src/componets/Button'
import { COLORS } from 'src/componets/consts'
import AddSection from 'src/componets/super-admin-settings/AddSection'
import ButtonSection from 'src/componets/super-admin-settings/ButtonSection'
import CartSection from 'src/componets/super-admin-settings/CartSection'
import CheckoutSection from 'src/componets/super-admin-settings/CheckoutSection'
import ConfiguratorSection from 'src/componets/super-admin-settings/Configurator'
import ConfiguratorButtonsSection from 'src/componets/super-admin-settings/ConfiguratorButtons'
import CreateYourOwnSection from 'src/componets/super-admin-settings/CreateYourOwn'
import FilterSection from 'src/componets/super-admin-settings/FilterSection'
import FooterSection from 'src/componets/super-admin-settings/FooterSection'
import GeneralSetting from 'src/componets/super-admin-settings/GeneralSetting'
import HeaderSection from 'src/componets/super-admin-settings/HeaderSection'
import HomeSection from 'src/componets/super-admin-settings/HomePageSection'
import LoginSection from 'src/componets/super-admin-settings/LoginSection'
import CardSection from 'src/componets/super-admin-settings/ProductCardSection'
import ProductDetailSection from 'src/componets/super-admin-settings/ProductDetailSection'
import ProfileSection from 'src/componets/super-admin-settings/ProfileSection'
import SignupSection from 'src/componets/super-admin-settings/SignupSection'
import ToastSection from 'src/componets/super-admin-settings/ToastSection'
import VerifyWithOtp from 'src/componets/super-admin-settings/VerifyWithOtp'
import { usePermissions } from 'src/customComponents/IsDisabled'
import { getSuperAdmin } from 'src/utils/helper'
interface TabPanelProps {
  children?: React.ReactNode
  index: number
  value: number
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props

  return (
    <div
      role='tabpanel'
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box >{children}</Box>}
    </div>
  )
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`
  }
}

const TabList = [
  {
    label: 'General Setting',
    value: 0
  },
  {
    label: 'Header Setting',
    value: 1
  },
  {
    label: 'Footer Setting',
    value: 2
  },
  {
    label: 'Home Page Setting',
    value: 3
  },
  {
    label: 'Product Card Setting',
    value: 4
  },
  {
    label: 'Login Setting',
    value: 5
  },
  {
    label: 'Sign-Up Setting',
    value: 6
  },
  {
    label: 'Product Filter',
    value: 7
  },
  {
    label: 'Product Detail',
    value: 8
  },
  {
    label: 'Create Your Own',
    value: 9
  },
  {
    label: 'Toast',
    value: 10
  },
  {
    label: 'Button',
    value: 11
  },
  {
    label: 'Cart',
    value: 12
  },
  {
    label: 'Checkout',
    value: 13
  },
  {
    label: 'profile',
    value: 14
  },
  {
    label: 'verify with otp',
    value: 15
  },
  {
    label: 'Configurator Design',
    value: 16
  },
  {
    label: 'Configurator Buttons',
    value: 17
  }
]

const SuperAdminSetting = () => {
  // ---- state ----
  const [value, setValue] = useState(0)
  const [open, setOpen] = useState(false);
  const [apiCall, setApiCall] = useState(Math.random());
  const router = useRouter()
  const currentPath = router.pathname
  const { isDisabledAdd, isDisabledEdit } = usePermissions(currentPath)

  // ---- function ----
  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue)
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
        <Typography variant='h1' className='MuiCardHeader-title' sx={{ mt: '1rem' }}>
          Front-End Setting
        </Typography>
        <WebButton
          disabled={isDisabledAdd}
          variant="contained"
          startIcon={<Icon icon="tabler:plus" />}
          fontColor={COLORS.white}
          onClick={() => { setOpen(true) }}>
          Add Section
        </WebButton>
      </Box>
      <Box sx={{ borderBottom: 1, borderColor: 'divider', my: '2.5rem', }}>
        <Tabs
          value={value}
          onChange={handleChange}
          sx={{
            '& .MuiTabs-flexContainer': { gap: '2rem' }, maxWidth: {
              xs: '90dvw',
              md: '100%',
              lg: '70dvw',
              xl: '100%'
            }
          }}
          aria-label='basic tabs example'
          variant="scrollable"
          scrollButtons="auto"
        >
          {TabList.map(tab => (
            <Tab sx={{ padding: 0 }} label={tab.label} {...a11yProps(tab.value)} />
          ))}
        </Tabs>
      </Box>
      {[
        <GeneralSetting permissions={isDisabledEdit} />,
        <HeaderSection apiCall={apiCall} permissions={isDisabledEdit} />,
        <FooterSection apiCall={apiCall} permissions={isDisabledEdit} />,
        <HomeSection apiCall={apiCall} permissions={isDisabledEdit} />,
        <CardSection apiCall={apiCall} permissions={isDisabledEdit} />,
        <LoginSection apiCall={apiCall} permissions={isDisabledEdit} />,
        <SignupSection apiCall={apiCall} permissions={isDisabledEdit} />,
        <FilterSection apiCall={apiCall} permissions={isDisabledEdit} />,
        <ProductDetailSection apiCall={apiCall} permissions={isDisabledEdit} />,
        <CreateYourOwnSection apiCall={apiCall} permissions={isDisabledEdit} />,
        <ToastSection apiCall={apiCall} permissions={isDisabledEdit} />,
        <ButtonSection apiCall={apiCall} permissions={isDisabledEdit} />,
        <CartSection apiCall={apiCall} permissions={isDisabledEdit} />,
        <CheckoutSection apiCall={apiCall} permissions={isDisabledEdit} />,
        <ProfileSection apiCall={apiCall} permissions={isDisabledEdit} />,
        <VerifyWithOtp apiCall={apiCall} permissions={isDisabledEdit} />,
        <ConfiguratorSection apiCall={apiCall} permissions={isDisabledEdit} />,
        <ConfiguratorButtonsSection apiCall={apiCall} permissions={isDisabledEdit} />,
      ]
        .map((item, index) =>
          <CustomTabPanel value={value} index={index}>
            {item}
          </CustomTabPanel>
        )}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth={true}
        maxWidth='md'
      >
        <AddSection handleClose={(section: any) => {
          TabList.find(tab => tab.label === section) && setValue(TabList.find(tab => tab.label === section)!.value)
          setOpen(false);
          setApiCall(Math.random());
        }} activeSection={TabList[value].label} add={true} />
      </Dialog>
    </Box>
  )
}

export default SuperAdminSetting

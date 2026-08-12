

import { yupResolver } from '@hookform/resolvers/yup'
import { Box, Button, Card, Grid, Tab, Tabs } from '@mui/material'
import React, { useEffect, useState } from 'react'
import CompanyInfo from './CompanyInfo'
import GeneralImage from './GeneralImage'
import AddEditScript from './AddEditScript'
import AddEditColor from './AddEditColor'
import FontFamily from './FontFamily'
import SmtpSettings from './SmtpSettings'
import Instagram from './Instagram'
import OrderInvoice from './OrderInvoice'
import WebSetting from './WebSetting'
import Checkout from './Checkout'
import BucketSettings from './BucketSettings'
import LooseDiamondSettings from './LooseDiamondSettings'
import ShopifySettings from './ShopifySetting'
import SalesforceSettings from './SalesforceSetting'
interface TabPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function a11yProps(index: number) {
  return {
    id: `vertical-tab-${index}`,
    'aria-controls': `vertical-tabpanel-${index}`,
  };
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`vertical-tabpanel-${index}`}
      aria-labelledby={`vertical-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

const tabsData = [{
  id: 0,
  name: 'Company info'
}, {
  id: 1,
  name: 'Logo'
}, {
  id: 2,
  name: 'Script'
}, {
  id: 3,
  name: 'Color'
}, {
  id: 4,
  name: 'Font Family'
},
{
  id: 5,
  name: 'Smtp Settings'
},
{
  id: 6,
  name: 'instagram'
},
{
  id: 7,
  name: 'Web Settings'
},
{
  id: 8,
  name: 'Loose Diamond Settings'
},
{
  id: 9,
  name: 'CheckOut'
},
{
  id: 10,
  name: 'Bucket Settings'
},
{
  id: 11,
  name: 'Order & Invoice Settings'
},
{
  id: 12,
  name: 'Shopify Settings'
},
{
  id: 13,
  name: 'SalesForce Settings'
}
]

interface GeneralSettingProps {
  permissions: boolean;
}

const GeneralSetting: React.FC<GeneralSettingProps> = ({ permissions }) => {

  // ---- state ----
  const [value, setValue] = useState(0);

  // ---- function ----
  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };


  return (
    <Box>
      <Card sx={{ minHeight: 520, position: 'relative' }}>
        <Grid container sx={{ minHeight: 520 }}>
          <Grid item xs={12} lg={2} sx={{ borderRight: 1, borderColor: 'divider' }}>
            <Tabs
              orientation="vertical"
              variant="scrollable"
              value={value}
              onChange={handleChange}
              aria-label="Vertical tabs example"
              sx={{
                marginRight: 0, border: 0,
                "& .MuiButtonBase-root": {
                  textAlign: 'left',
                  alignItems: 'start'
                },
                "& .MuiTabs-flexContainer": {
                  p: 5
                }
              }}
            >
              {
                tabsData.map(tab => (
                  <Tab
                    key={tab.id}
                    label={tab.name}
                    {...a11yProps(tab.id)}
                  />
                ))
              }

            </Tabs>
          </Grid>
          <Grid item xs={12} lg={10} >
            <TabPanel value={value} index={0}>
              <CompanyInfo permissions={permissions} />
            </TabPanel>
            <TabPanel value={value} index={1}>
              <GeneralImage permissions={permissions} />
            </TabPanel>
            <TabPanel value={value} index={2}>
              <AddEditScript permissions={permissions} />
            </TabPanel>
            <TabPanel value={value} index={3}>
              <AddEditColor permissions={permissions} />
            </TabPanel>
            <TabPanel value={value} index={4} style={{ height: '80%' }}>
              <FontFamily permissions={permissions} />
            </TabPanel>
            <TabPanel value={value} index={5}>
              <SmtpSettings permissions={permissions} />
            </TabPanel>
            <TabPanel value={value} index={6}>
              <Instagram permissons={permissions} />
            </TabPanel>
            <TabPanel value={value} index={7}>
              <WebSetting permissions={permissions} />
            </TabPanel>
             <TabPanel value={value} index={8}>
              <LooseDiamondSettings permissions={permissions} />
            </TabPanel>
            <TabPanel value={value} index={9}>
              <Checkout permissions={permissions} />
            </TabPanel>
            <TabPanel value={value} index={10}>
              <BucketSettings permissions={permissions} />
            </TabPanel>
            <TabPanel value={value} index={11}>
              <OrderInvoice permissions={permissions} />
            </TabPanel>
            <TabPanel value={value} index={12}>
              <ShopifySettings permissions={permissions} />
            </TabPanel>
            <TabPanel value={value} index={13}>
              <SalesforceSettings permissions={permissions} />
            </TabPanel>
          </Grid>
        </Grid>
      </Card>
    </Box >
  )
}

export default GeneralSetting

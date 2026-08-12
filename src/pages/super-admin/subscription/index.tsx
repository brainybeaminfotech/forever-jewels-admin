// ** MUI Imports
import { CardHeader, Card, Divider, Box } from '@mui/material'
import { Icon } from '@iconify/react'
import TabContext from '@mui/lab/TabContext'
import TabPanel from '@mui/lab/TabPanel'
import MuiTabList, { TabListProps } from '@mui/lab/TabList'
import MuiTab, { TabProps } from '@mui/material/Tab'
import { styled } from '@mui/material/styles'
import { SyntheticEvent, useState } from 'react'
import PlanList from './PlanList'
import SubscriptionsList from './SubscriptionsList'

const Tab = styled(MuiTab)<TabProps>(({ theme }) => ({
  flexDirection: 'row',
  '& svg': { marginBottom: '0 !important', marginRight: theme.spacing(1.5) }
}))

const TabList = styled(MuiTabList)<TabListProps>(({ theme }) => ({
  borderBottom: '0 !important',
  '& .MuiTabs-indicator': { display: 'none' },
  '& .Mui-selected': {
    backgroundColor: theme.palette.primary.main,
    color: `${theme.palette.common.white} !important`
  },
  '& .MuiTab-root': { lineHeight: 1, borderRadius: theme.shape.borderRadius }
}))

const Subscription = () => {
  const [activeTab, setActiveTab] = useState<string>('plan')

  const handleChange = (event: SyntheticEvent, newValue: string) => setActiveTab(newValue)

  return (
    <Card>
      <CardHeader title='Subscription' />
      <Divider />
      <Box sx={{ px: 6, pt: 4 }}>
        <TabContext value={activeTab}>
          <TabList onChange={handleChange} aria-label='subscription tabs'>
            <Tab value='plan' label='Plan' icon={<Icon icon='tabler:list-details' />} />
            <Tab value='subscription' label='Subscription' icon={<Icon icon='tabler:receipt' />} />
          </TabList>
          <TabPanel value='plan' sx={{ p: 0, pt: 4 }}>
            <PlanList />
          </TabPanel>
          <TabPanel value='subscription' sx={{ p: 0, pt: 4 }}>
            <SubscriptionsList />
          </TabPanel>
        </TabContext>
      </Box>
    </Card>
  )
}

export default Subscription

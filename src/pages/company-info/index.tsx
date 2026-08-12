

import { yupResolver } from '@hookform/resolvers/yup'
import { Box, Button, Card, CardHeader, Divider, Grid, Tab, Tabs } from '@mui/material'
import React, { useEffect, useState } from 'react'
import AddEditColor from 'src/componets/super-admin-settings/GeneralSetting/AddEditColor';
import AddEditScript from 'src/componets/super-admin-settings/GeneralSetting/AddEditScript';
import CompanyInfo from 'src/componets/super-admin-settings/GeneralSetting/CompanyInfo';
import GeneralImage from 'src/componets/super-admin-settings/GeneralSetting/GeneralImage';
import HelpButton from 'src/componets/HelpButton';
import Icon from 'src/@core/components/icon';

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
},
]

interface GeneralSettingProps {
    permissions: boolean;
}

const GeneralSetting: React.FC<GeneralSettingProps> = ({ permissions }) => {

    // ---- state ----
    const [value, setValue] = useState(0);

    // ---- function --z--
    const handleChange = (event: React.SyntheticEvent, newValue: number) => {
        setValue(newValue);
    };


    return (
        <>
            <CardHeader
                title={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Icon icon='tabler:building' fontSize='1.5rem' />
                      <span>Company Info</span>
                    </Box>
                  }
                action={<HelpButton href="https://tcc-web-document.vercel.app/docs/settings/company-info" />}
            />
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
                    </Grid>
                </Grid>
            </Card>
            </Box >
        </>
    )
}

export default GeneralSetting

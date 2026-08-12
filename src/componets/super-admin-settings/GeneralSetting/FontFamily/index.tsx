import TabContext from '@mui/lab/TabContext'
import TabList from '@mui/lab/TabList'
import TabPanel from '@mui/lab/TabPanel'
import { Typography, Tab } from '@mui/material'
import React, { useEffect, useState } from 'react'
import { apiEndPoints, appErrors } from 'src/AppConstants'
import Secondary from './Secondary'
import Primary from './Primary'
import toast from 'react-hot-toast'
import { GET_GENERAL_SETTINGS } from 'src/services/AdminServices'

const FontFamily = ({ permissions }: { permissions: boolean }) => {

  const [fontType, setFontType] = useState({
    fontType: "0",
    uploadType: "0"
  });
  const [googleFonts, setGoogleFonts] = useState<any>([])
  const [GoogleFontkey, setGoogleFontKey] = useState('')


  const GoogleFontApi = `https://www.googleapis.com/webfonts/v1/webfonts?key=${GoogleFontkey}`
  useEffect(() => {
    if (GoogleFontkey && GoogleFontkey?.length > 0) {
      fetch(GoogleFontApi, {
        method: 'GET',
      }).then((response) => {
        return response.json();
      }).then((data) => {
        setGoogleFonts(data?.items)
      }).catch((error) => {
        console.error(error);
      });
    }
  }, [GoogleFontkey])


  const GetGeneralSetting = async () => {
    try {
      const response = await GET_GENERAL_SETTINGS();
      if (response.code === 200 || response.code === "200") {

        const data = response.data;
        setGoogleFontKey(data?.google_font_key)


      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  };

  useEffect(() => {
    GetGeneralSetting()
  }, [])

  return (

    <div style={{ padding: 20, height: '100%' }}>
      <Typography sx={{ fontWeight: 600, pb: 3, pt: 0 }}>Font Family</Typography>
      <TabContext value={fontType.fontType} >
        <TabList onChange={(e, value) => setFontType({ ...fontType, fontType: value })} sx={{
          "& .MuiTabs-flexContainer": {
            justifyContent: "space-around",

          }
        }} aria-label="Font Family type">
          <Tab label="Primary font" value={"0"} />

          <Tab label="Secondary font" value={"1"} />
        </TabList>

        <TabPanel value={"0"} >

          <Primary permissions={permissions} googleFonts={googleFonts} />

        </TabPanel>

        <TabPanel value={"1"}>
          <Secondary permissions={permissions} googleFonts={googleFonts} />
        </TabPanel>
      </TabContext>
    </div >
  )
}

export default FontFamily

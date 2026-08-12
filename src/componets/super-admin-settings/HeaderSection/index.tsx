import React, { useContext, useEffect, useState } from 'react'
import { Box, Typography, Paper, Grid, Divider, Dialog } from '@mui/material'
import toast from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { GET_SECTION, SELECT_THEME } from 'src/services/AdminServices'
import { SECTION_NAME } from 'src/data/enum'
import AddSection from '../AddSection'
import WebButton from 'src/componets/Button'
import { getWebSetting } from 'src/utils/helper'
import { CompanyInfoContext } from 'src/context/company_info'
import { useRouter } from 'next/router'
import { usePermissions } from 'src/customComponents/IsDisabled'

function HeaderSection(apiCall: any) {
  // ---- constants ----Save
  const webSetting = getWebSetting();
  const { companyInfo } = useContext(CompanyInfoContext)
  const router = useRouter()
  const currentpath = router.pathname
  const { isDisabledAdd, isDisabledEdit } = usePermissions(currentpath)

  // ---- state ----
  const [selectedHeader, setSelectedHeader] = useState<any>()
  const [headers, setHeaders] = useState<any[]>([])
  const [open, setOpen] = useState(false);
  const [editData, setEditData] = useState<any>();

  // ---- api ----
  const getHeaderSection = async (section_type: string) => {
    try {
      const data = await GET_SECTION(section_type, { no_pagination: 1 });
      if (data.code === 200 || data.code === "200") {
        setHeaders(data?.data?.result)
        const selected = data?.data?.result?.find((t: any) => t.selected_value === true)
        setSelectedHeader(selected)
      } else {
        return toast.error(data.message);
      }
    } catch (error: any) {
      return toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }

  const selectHeader = async (id_header: number) => {
    try {
      const data = await SELECT_THEME(id_header);
      if (data.code === 200 || data.code === "200") {
        toast.success(data?.message)
        getHeaderSection(SECTION_NAME.HEADER)
      } else {
        return toast.error(data.message);
      }
    } catch (error: any) {
      return toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }

  // ---- useEffect ----
  useEffect(() => {
    getHeaderSection(SECTION_NAME.HEADER)
  }, [apiCall])

  return (
    <><Box sx={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {headers && headers?.map((t, index) => (
        <>
          <Grid
            container
            spacing={1}
            sx={{ p: 2, minHeight: '170px', display: 'flex', borderRadius: 1 }}
          >
            <Grid item xs={0.3}>
              <input
                type='radio'
                name='header'
                value={t.key}
                checked={selectedHeader?.key === t.key}
                onChange={e => setSelectedHeader(t)} />
            </Grid>
            <Grid item xs={3.7}>
              <Box>
                <Typography
                  variant='subtitle1'
                  sx={{ mb: 1, fontWeight: 900, fontSize: '15px', cursor: 'pointer', width: 'fit-content' }}
                  onClick={() => setSelectedHeader(t)}
                >
                  {t.name}
                </Typography>
                <Typography variant='body2' color='textSecondary'>
                  {t.description}
                </Typography>
              </Box>
              {companyInfo?.is_theme_update ? <WebButton disabled={isDisabledEdit} variant='contained' size='small' sx={{ mt: 5 }} onClick={() => {
                setEditData(t)
                setOpen(true);
              }}>Edit</WebButton> : selectedHeader?.key === t.key && <WebButton disabled={isDisabledEdit} variant='contained' size='small' sx={{ mt: 5 }} onClick={() => {
                setEditData(t)
                setOpen(true);
              }}>Edit</WebButton>}
            </Grid>

            <Grid item xs={8}>
              <Paper
                variant='outlined'
                sx={{
                  textAlign: 'center',
                  border: '1px dashed gray',
                  bgcolor: "white",
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  padding: 1,
                  justifyContent: 'center'
                }}
              >
                <Box sx={{ position: 'relative', display: 'inline-block' }}>
                  <img src={webSetting?.image_base_url + t.image_path} alt='Logo' style={{ maxWidth: '100%', maxHeight: '100%' }} />
                </Box>
              </Paper>
            </Grid>
          </Grid>
          {index !== headers?.length - 1 && <Divider />}
        </>
      ))}
    </Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', position: "sticky", bottom: 25, right: 25, padding: "1rems" }}>
        <WebButton disabled={isDisabledEdit} sx={{ backgroundColor: "black" }} variant='contained' onClick={() => selectHeader(selectedHeader?.id)}>
          Save
        </WebButton>
      </Box><Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth={true}
        maxWidth='md'
      >
        <AddSection handleClose={() => {
          getHeaderSection(SECTION_NAME.HEADER)
          setOpen(false)
        }} editData={editData} />
      </Dialog></>
  )
}

export default HeaderSection

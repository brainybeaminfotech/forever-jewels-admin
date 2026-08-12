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

interface Props {
  apiCall: any
  permissions: boolean
}

function ButtonSection({ apiCall, permissions }: Props) {

  // ---- constants ----
  const webSetting = getWebSetting();
  const { companyInfo } = useContext(CompanyInfoContext)

  // ---- state ----
  const [selectedButton, setSelectedButton] = useState<any>()
  const [buttons, setButtons] = useState<any[]>([])
  const [open, setOpen] = useState(false);
  const [editData, setEditData] = useState<any>();

  // ---- api ----
  const getButtonSection = async (section_type: string) => {
    try {
      const data = await GET_SECTION(section_type, { no_pagination: 1 });
      if (data.code === 200 || data.code === "200") {
        setButtons(data?.data?.result)
        const selected = data?.data?.result?.find((t: any) => t.selected_value === true)
        setSelectedButton(selected)
      } else {
        return toast.error(data.message);
      }
    } catch (error: any) {
      return toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }

  const selectButton = async (id_button: number) => {
    try {
      const data = await SELECT_THEME(id_button);
      if (data.code === 200 || data.code === "200") {
        toast.success(data?.message)
        getButtonSection(SECTION_NAME.BUTTON)
      } else {
        return toast.error(data.message);
      }
    } catch (error: any) {
      return toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }

  // ---- useEffect ----
  useEffect(() => {
    getButtonSection(SECTION_NAME.BUTTON)
  }, [apiCall])

  return (
    <><Box sx={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {buttons && buttons?.map((t, index) => (
        <>
          <Grid
            container
            spacing={1}
            sx={{ p: 2, minHeight: '170px', display: 'flex', borderRadius: 1 }}
          >
            <Grid item xs={0.3}>
              <input
                type='radio'
                name='button'
                value={t.key}
                checked={selectedButton?.key === t.key}
                onChange={e => setSelectedButton(t)} />
            </Grid>
            <Grid item xs={3.7}>
              <Box>
                <Typography
                  variant='subtitle1'
                  sx={{ mb: 1, fontWeight: 900, fontSize: '15px', cursor: 'pointer', width: 'fit-content' }}
                  onClick={() => setSelectedButton(t)}
                >
                  {t.name}
                </Typography>
                <Typography variant='body2' color='textSecondary'>
                  {t.description}
                </Typography>
              </Box>
              {companyInfo?.is_theme_update ? <WebButton disabled={permissions} variant='contained' size='small' sx={{ mt: 5 }} onClick={() => {
                setEditData(t)
                setOpen(true);
              }}>Edit</WebButton> : selectedButton?.key === t.key && <WebButton disabled={permissions} variant='contained' size='small' sx={{ mt: 5 }} onClick={() => {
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
          {index !== buttons?.length - 1 && <Divider />}
        </>
      ))}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', position: "sticky", bottom: 25, right: 25, padding: "1rems" }}>
        <WebButton disabled={permissions} sx={{ backgroundColor: "black" }} variant='contained' onClick={() => selectButton(selectedButton?.id)}>
          Save
        </WebButton>
      </Box>
    </Box><Dialog
      open={open}
      onClose={() => setOpen(false)}
      fullWidth={true}
      maxWidth='md'
    >
        <AddSection handleClose={() => {
          getButtonSection(SECTION_NAME.BUTTON)
          setOpen(false)
        }} editData={editData} />
      </Dialog></>
  )
}

export default ButtonSection

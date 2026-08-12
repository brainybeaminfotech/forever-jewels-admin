import React, { useContext, useEffect, useState } from 'react'
import { Box, Typography, Paper, Grid, Dialog, IconButton, Slide } from '@mui/material'
import { Icon } from '@iconify/react'
import toast from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { GET_SECTION, SELECT_THEME } from 'src/services/AdminServices'
import { SECTION_NAME } from 'src/data/enum'
import AddSection from '../AddSection'
import { TransitionProps } from '@mui/material/transitions'
import WebButton from 'src/componets/Button'
import { getWebSetting } from 'src/utils/helper'
import { CompanyInfoContext } from 'src/context/company_info'

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<unknown>
  },
  ref: React.Ref<unknown>
) {
  return <Slide direction='up' ref={ref} {...props} />
})

interface Props {
  apiCall: any
  permissions: boolean
}


function CreateYourOwnSection({ apiCall, permissions }: Props) {

  // ---- constants ----
  const webSetting = getWebSetting();
  const { companyInfo } = useContext(CompanyInfoContext)

  // ---- state ----
  const [selectedCreateYourOwn, setSelectedCreateYourOwn] = useState<any>()
  const [createYourOwns, setCreateYourOwns] = useState<any[]>([])
  const [open, setOpen] = useState(false);
  const [editData, setEditData] = useState<any>();
  const [createYourOwnImage, setCreateYourOwnImage] = useState<string>()
  const [preview, setPreview] = useState<boolean>(false)

  // ---- api ----
  const getCreateYourOwnSection = async (section_type: string) => {
    try {
      const data = await GET_SECTION(section_type, { no_pagination: 1 });
      if (data.code === 200 || data.code === "200") {
        setCreateYourOwns(data?.data?.result)
        const selected = data?.data?.result?.find((t: any) => t.selected_value === true)
        setSelectedCreateYourOwn(selected)
      } else {
        return toast.error(data.message);
      }
    } catch (error: any) {
      return toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }

  const selectCreateYourOwn = async (id_createYourOwn: number) => {
    try {
      const data = await SELECT_THEME(id_createYourOwn);
      if (data.code === 200 || data.code === "200") {
        toast.success(data?.message)
        getCreateYourOwnSection(SECTION_NAME.CREATE_YOUR_OWN)
      } else {
        return toast.error(data.message);
      }
    } catch (error: any) {
      return toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }

  // ---- useEffect ----
  useEffect(() => {
    getCreateYourOwnSection(SECTION_NAME.CREATE_YOUR_OWN)
  }, [apiCall])

  // ---- function ----
  const handleClickOpen = () => {
    setPreview(true)
  }

  const handleClose = () => {
    setPreview(false)
  }

  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <Grid container spacing={2}>
          {createYourOwns && createYourOwns?.map((t, index) => (
            <Grid item xs={6} key={index}>
              <Grid
                container
                spacing={1}
                sx={{ minHeight: '170px', display: 'flex', borderRadius: 1 }}
              >

                <Grid item xs={12}
                  onClick={() => {
                    handleClickOpen()
                    setCreateYourOwnImage(webSetting?.image_base_url + t.image_path)
                  }}
                >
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
                    <Box sx={{ position: 'relative', display: 'inline-block', maxHeight: 320, overflow: "auto" }}>
                      <img src={webSetting?.image_base_url + t.image_path} alt='Logo' style={{ width: '100%', height: '100%', objectFit: "contain" }} />
                    </Box>
                  </Paper>
                </Grid>
                <Grid item xs={0.5}>
                  <input
                    type='radio'
                    name='createYourOwn'
                    value={t.key}
                    checked={selectedCreateYourOwn?.key === t.key}
                    onChange={() => {
                      setSelectedCreateYourOwn(t)
                    }} />
                </Grid>
                <Grid item xs={11.5}>
                  <Box>
                    <Typography
                      variant='subtitle1'
                      sx={{ mb: 1, fontWeight: 900, fontSize: '15px', cursor: 'pointer', width: 'fit-content' }}
                      onClick={() => setSelectedCreateYourOwn(t)}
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
                  }}>Edit</WebButton> : selectedCreateYourOwn?.key === t.key && <WebButton disabled={permissions} variant='contained' size='small' sx={{ mt: 5 }} onClick={() => {
                    setEditData(t)
                    setOpen(true);
                  }}>Edit</WebButton>}
                </Grid>
              </Grid>
            </Grid>
          ))}
        </Grid>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', position: "sticky", bottom: 25, right: 25, padding: "1rems" }}>
          <WebButton disabled={permissions} sx={{ backgroundColor: "black" }} variant='contained' onClick={() => selectCreateYourOwn(selectedCreateYourOwn?.id)}>
            Save
          </WebButton>
        </Box>
      </Box>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        fullWidth={true}
        maxWidth='md'
      >
        <AddSection handleClose={() => {
          getCreateYourOwnSection(SECTION_NAME.CREATE_YOUR_OWN)
          setOpen(false)
        }} editData={editData} />
      </Dialog>
      <Dialog fullScreen open={preview} onClose={handleClose} TransitionComponent={Transition}>
        <IconButton edge='start' color='inherit' onClick={handleClose} aria-label='close'>
          <Icon icon='mingcute:close-line' />
        </IconButton>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <img src={createYourOwnImage} alt='' />
        </Box>
      </Dialog>
    </>
  )
}

export default CreateYourOwnSection

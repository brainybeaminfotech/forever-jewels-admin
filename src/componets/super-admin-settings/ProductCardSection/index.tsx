import React, { useContext, useEffect, useState } from 'react'
import { Box, Typography, Paper, Grid, Dialog } from '@mui/material'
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

function CardSection({ apiCall, permissions }: Props) {
  // ---- constants ----
  const webSetting = getWebSetting();
  const { companyInfo } = useContext(CompanyInfoContext)

  // ---- state ----
  const [selectedCard, setSelectedCard] = useState<any>()
  const [cards, setCards] = useState<any[]>([])
  const [open, setOpen] = useState(false);
  const [editData, setEditData] = useState<any>();

  // ---- api ----
  const getCardSection = async (section_type: string) => {
    try {
      const data = await GET_SECTION(section_type, { no_pagination: 1 });
      if (data.code === 200 || data.code === "200") {
        setCards(data?.data?.result)
        const selected = data?.data?.result?.find((t: any) => t.selected_value === true)
        setSelectedCard(selected)
      } else {
        return toast.error(data.message);
      }
    } catch (error: any) {
      return toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }

  const selectCard = async (id_card: number) => {
    try {
      const data = await SELECT_THEME(id_card);
      if (data.code === 200 || data.code === "200") {
        toast.success(data?.message)
        getCardSection(SECTION_NAME.PRODUCT_CARD)
      } else {
        return toast.error(data.message);
      }
    } catch (error: any) {
      return toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }

  // ---- useEffect ----
  useEffect(() => {
    getCardSection(SECTION_NAME.PRODUCT_CARD)
  }, [apiCall])

  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <Grid container spacing={10}>
          {cards && cards?.map((t, index) => (
            <Grid item xs={4} key={index}>
              <Grid
                container
                spacing={1}
                sx={{ minHeight: '170px', display: 'flex', borderRadius: 1 }}
              >

                <Grid item xs={12}
                  onClick={() => setSelectedCard(t)}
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
                    <Box sx={{ position: 'relative', display: 'inline-block', height: 450 }}>
                      <img src={webSetting?.image_base_url + t.image_path} alt='Logo' style={{ width: '100%', height: '100%', objectFit: "cover" }} />
                    </Box>
                  </Paper>
                </Grid>
                <Grid item xs={1}>
                  <input
                    type='radio'
                    name='card'
                    value={t.key}
                    checked={selectedCard?.key === t.key}
                    onChange={() => setSelectedCard(t)} />
                </Grid>
                <Grid item xs={11}>
                  <Box>
                    <Typography
                      variant='subtitle1'
                      sx={{ mb: 1, fontWeight: 900, fontSize: '15px', cursor: 'pointer', width: 'fit-content' }}
                      onClick={() => setSelectedCard(t)}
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
                  }}>Edit</WebButton> : selectedCard?.key === t.key && <WebButton disabled={permissions} variant='contained' size='small' sx={{ mt: 5 }} onClick={() => {
                    setEditData(t)
                    setOpen(true);
                  }}>Edit</WebButton>}
                </Grid>
              </Grid>
            </Grid>
          ))}
        </Grid>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', position: "sticky", bottom: 25, right: 25, padding: "1rems" }}>
          <WebButton disabled={permissions} sx={{ backgroundColor: "black" }} variant='contained' onClick={() => selectCard(selectedCard?.id)}>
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
          getCardSection(SECTION_NAME.PRODUCT_CARD)
          setOpen(false)
        }} editData={editData} />
      </Dialog></>
  )
}

export default CardSection

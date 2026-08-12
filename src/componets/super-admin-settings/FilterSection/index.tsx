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

function FilterSection({ apiCall, permissions }: Props) {
  // ---- constants ----
  const webSetting = getWebSetting();
  const { companyInfo } = useContext(CompanyInfoContext)

  // ---- state ----
  const [selectedFilter, setSelectedFilter] = useState<any>()
  const [filters, setFilters] = useState<any[]>([])
  const [open, setOpen] = useState(false);
  const [editData, setEditData] = useState<any>();

  // ---- api ----
  const getFilterSection = async (section_type: string) => {
    try {
      const data = await GET_SECTION(section_type, { no_pagination: 1 });
      if (data.code === 200 || data.code === "200") {
        setFilters(data?.data?.result)
        const selected = data?.data?.result?.find((t: any) => t.selected_value === true)
        setSelectedFilter(selected)
      } else {
        return toast.error(data.message);
      }
    } catch (error: any) {
      return toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }

  const selectFilter = async (id_filter: number) => {
    try {
      const data = await SELECT_THEME(id_filter);
      if (data.code === 200 || data.code === "200") {
        toast.success(data?.message)
        getFilterSection(SECTION_NAME.PRODUCT_FILTER)
      } else {
        return toast.error(data.message);
      }
    } catch (error: any) {
      return toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }

  // ---- useEffect ----
  useEffect(() => {
    getFilterSection(SECTION_NAME.PRODUCT_FILTER)
  }, [apiCall])

  return (
    <><Box sx={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {filters && filters?.map((t, index) => (
        <>
          <Grid
            container
            spacing={1}
            sx={{ p: 2, minHeight: '170px', display: 'flex', borderRadius: 1 }}
          >
            <Grid item xs={0.3}>
              <input
                type='radio'
                name='filter'
                value={t.key}
                checked={selectedFilter?.key === t.key}
                onChange={e => setSelectedFilter(t)} />
            </Grid>
            <Grid item xs={3.7}>
              <Box>
                <Typography
                  variant='subtitle1'
                  sx={{ mb: 1, fontWeight: 900, fontSize: '15px', cursor: 'pointer', width: 'fit-content' }}
                  onClick={() => setSelectedFilter(t)}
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
              }}>Edit</WebButton> : selectedFilter?.key === t.key && <WebButton disabled={permissions} variant='contained' size='small' sx={{ mt: 5 }} onClick={() => {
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
          {index !== filters?.length - 1 && <Divider />}
        </>
      ))}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', position: "sticky", bottom: 25, right: 25, padding: "1rems" }}>
        <WebButton disabled={permissions} sx={{ backgroundColor: "black" }} variant='contained' onClick={() => selectFilter(selectedFilter?.id)}>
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
          getFilterSection(SECTION_NAME.PRODUCT_FILTER)
          setOpen(false)
        }} editData={editData} />
      </Dialog></>
  )
}

export default FilterSection

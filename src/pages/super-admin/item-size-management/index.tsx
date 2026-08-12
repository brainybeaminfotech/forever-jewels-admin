import { Box, Card, CardContent,IconButton, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from "@mui/material"
import { useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { GET_ITEM_SIZE_BASED_ON_COUNTRY, UPDATE_ITEM_SIZE_BASED_ON_COUNTRY } from "src/services/AdminServices";
import { appErrors } from "src/AppConstants";
import toast from "react-hot-toast";
import { ITEM_SIZE_COUNTRY_KEY } from "src/data/enum";
import { ItemSizeCountryList } from "src/utils/constant";
import { useTheme, alpha } from '@mui/material/styles'

const ItemSizeManagementPage = () => {
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const [result, setResult] = useState([])
  const [selectedCountry, setSelectedCountry] = useState<any>(ItemSizeCountryList[0]);
  const theme = useTheme()
  // Get All item size list
  const getAllApi = async () => {
    try {
      const data = await GET_ITEM_SIZE_BASED_ON_COUNTRY();
      if (data.code === 200 || data.code === "200") {
        const findSelectedCountry = ItemSizeCountryList.find((country: any) => country.id === data?.data?.selected_country_key)
        setSelectedCountry(findSelectedCountry)
        setResult(data?.data?.result)
      } else {
        return toast.error(data?.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
    finally {
      setIsLoadingNew(false)
    }

    return false;
  }
  useEffect(() => {
    getAllApi()
  }, [selectedCountry])

  const updateCountrySelectionApi = async (SelectedValue: any) => {
    try {
      const data = await UPDATE_ITEM_SIZE_BASED_ON_COUNTRY(SelectedValue?.id);
      if (data.code === 200 || data.code === "200") {
        getAllApi()
        return toast.success(data?.message);
      } else {
        return toast.error(data?.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }
    

  return (
    <Box>
      <Card sx={{ borderRadius: 3, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
        <CardContent sx={{ p: { xs: 3, md: 5 } }}>
          <Typography sx={{ mb: 5, fontWeight: 600, fontSize: '23px', fontFamily: 'Montserrat' }}>Item Size Management</Typography>

          {/* Step 01: Select Metal */}
          <Box sx={{ mb: 5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
              {/* <Icon icon="mdi:crown" style={{ color: '#000', fontSize: '18px' }} /> */}
              <Typography
                variant='subtitle2'
                sx={{ fontWeight: 600, textTransform: 'uppercase', fontSize: '11px', letterSpacing: 1, fontFamily: 'Montserrat' }}
              >
                Select Country
              </Typography>
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(3, 1fr)' }, gap: 2 }}>
              {ItemSizeCountryList?.map((country: any) => {
                const isSelected = selectedCountry?.id === country?.id;

                return (
                  <Box
                    key={country?.id}
                    onClick={() =>  updateCountrySelectionApi(country)}
                    sx={{
                      border: isSelected ? `1px solid ${theme.palette.primary.main}` : '1px solid #E4E7EB',
                      borderRadius: '8px',
                      p: 2,
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 2,
                      cursor: 'pointer',
                      backgroundColor: isSelected ? alpha(theme.palette.primary.main, 0.07) : '#FAFAFA',
                      position: 'relative',
                      minHeight: 80,
                      transition: 'all 0.2s ease-in-out',
                      '&:hover': {
                        borderColor: isSelected ? theme.palette.primary.main : '#d1d5db',
                      }
                    }}
                  >
                    <Box sx={{ pt: 0.5, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {isSelected ? (
                        <Icon icon="carbon:radio-button-checked" color={theme.palette.primary.main} fontSize={22} />
                      ) : (
                        <Icon icon="carbon:radio-button" color="#BDBDBD" fontSize={22} />
                      )}
                    </Box>
                    <Box sx={{ flex: 1 }}>
                      <Typography sx={{ fontWeight: 600, fontSize: '14px', color: '#161616', mb: 3, fontFamily: 'Montserrat' }}>
                        {country?.name}
                      </Typography>
                      <Typography sx={{ fontSize: '12px', color: '#6b7280', fontFamily: 'Montserrat' }}>
                        {country?.description}
                      </Typography>
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </Box>
          <Box sx={{ width: '100%', overflowX: { xs: 'auto', md: 'unset' } }}>
            <TableContainer component={Paper}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
              {/* <Icon icon="mdi:crown" style={{ color: '#000', fontSize: '18px' }} /> */}
              <Typography
                variant='subtitle2'
                sx={{ fontWeight: 600, textTransform: 'uppercase', fontSize: '11px', letterSpacing: 1, fontFamily: 'Montserrat' }}
              >
                Ring Size Chart
              </Typography>
            </Box>
          <Box sx={{ width: '100%' }}>
            <TableContainer component={Paper} sx={{ width: '100%' }}>
              <Table sx={{ width: '100%' }}>
              <TableHead sx={{ backgroundColor: '#F5FAFF', whiteSpace: 'normal' }}>
                <TableRow sx={{ height: 50 }} >
                  <TableCell align="center" sx={{ fontSize: '13px', fontWeight: 600, color: '#161616', border: '1px solid #ddd', whiteSpace: 'normal' }} > US, Canada,<br /> Mexico</TableCell>
                  <TableCell align="center" sx={{ fontSize: '13px', fontWeight: 600, color: '#161616', border: '1px solid #ddd', whiteSpace: 'normal' }}>France</TableCell>
                  <TableCell align="center" sx={{ fontSize: '13px', fontWeight: 600, color: '#161616', border: '1px solid #ddd', whiteSpace: 'normal' }}>Germany, Russia,<br /> Ukraine, Asia</TableCell>
                  <TableCell align="center" sx={{ fontSize: '13px', fontWeight: 600, color: '#161616', border: '1px solid #ddd', whiteSpace: 'normal'}}>India, China,<br /> Japan, South America,<br /> Turkey, Israel</TableCell>
                  <TableCell align="center" sx={{ fontSize: '13px', fontWeight: 600, color: '#161616', border: '1px solid #ddd', whiteSpace: 'normal' }}>Italy, Spain,<br /> Netherlands,<br /> Switzerland</TableCell>
                  <TableCell align="center" sx={{ fontSize: '13px', fontWeight: 600, color: '#161616', border: '1px solid #ddd', whiteSpace: 'normal' }}>UK, Australia,<br /> Ireland, New Zealand, <br />South Africa</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {result?.length === 0 ?
                  <TableRow sx={{ height: 50 }}>
                    <TableCell style={{ borderBottom: 'none' }} colSpan={9} align="center">Data Not Available</TableCell>
                  </TableRow> :
                  result?.map((value: any, index: number) => (
                    <TableRow key={index} sx={{ height: 50 }}>
                      <TableCell align="center" sx={{ fontSize: '12px !important', fontWeight: 500, color: '#161616 !important', border: '1px solid #ddd',borderLeft: '1px solid #ddd', whiteSpace: 'normal' }}>{value?.us_canada_mexico}</TableCell>
                      <TableCell align="center" sx={{ fontSize: '13px', fontWeight: 500, color: '#161616 !important', border: '1px solid #ddd', whiteSpace: 'normal' }}>{value?.france}</TableCell>
                      <TableCell align="center" sx={{ fontSize: '13px', fontWeight: 500, color: '#161616 !important', border: '1px solid #ddd', whiteSpace: 'normal' }}>{value?.germany_russia_ukraine_asia}</TableCell>
                      <TableCell align="center" sx={{ fontSize: '13px', fontWeight: 500, color: '#161616 !important', border: '1px solid #ddd', whiteSpace: 'normal' }}>{value?.india_china_japan_southamerica_turkey_israel}</TableCell>
                      <TableCell align="center" sx={{ fontSize: '13px', fontWeight: 500, color: '#161616 !important', border: '1px solid #ddd', whiteSpace: 'normal' }}>{value?.italy_spain_netherlands_switzerland}</TableCell>
                      <TableCell align="center" sx={{ fontSize: '13px', fontWeight: 500, color: '#161616 !important', border: '1px solid #ddd', whiteSpace: 'normal' }}>{value?.uk_australia_ireland_newzealand_southafrica}</TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
          </Box>
        </TableContainer>
          </Box>
        </CardContent>
      </Card>
    </Box>
  )
}

export default ItemSizeManagementPage;

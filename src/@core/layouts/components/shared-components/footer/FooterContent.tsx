// ** MUI Imports
import Box from '@mui/material/Box'
import MuiLink from '@mui/material/Link'
import { Theme } from '@mui/material/styles'
import Typography from '@mui/material/Typography'
import useMediaQuery from '@mui/material/useMediaQuery'
import { useContext } from 'react'
import { CompanyInfoContext } from 'src/context/company_info'

const FooterContent = () => {
  // ** Var
  const hidden = useMediaQuery((theme: Theme) => theme.breakpoints.down('md'))
  const { companyInfo }: any = useContext(CompanyInfoContext)
  const currentYear = new Date().getFullYear();
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
      <Typography sx={{ mr: 2 }}>
        <MuiLink target='_blank' href={companyInfo?.web_link}>
          {`© COPYRIGHT 2015 - ${currentYear} , TECH CORE. ALL RIGHTS RESERVED.`}
        </MuiLink>
      </Typography>
    </Box>
  )
}

export default FooterContent

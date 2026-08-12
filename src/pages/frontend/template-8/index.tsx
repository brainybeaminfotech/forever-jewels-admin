import React from "react";
import Image from "next/image"
import { useRouter } from "next/router"
import { useState } from "react"
import { Box, Card, Grid, TextField, Typography } from "@mui/material"
import { usePermissions } from "src/customComponents/IsDisabled";
import HomePageBannerSection from "src/componets/template-8/home-page-banner";
import ProductCategories from "src/componets/template-8/offered-service";
import FeaturedProducts from "src/componets/template-8/stunning-design";
import SaleSection from "src/componets/template-8/sale-section";
import ShopByCategory from "src/componets/template-8/shop-by-category";
import FeaturedProduct from "src/componets/template-8/featured-product";
import DealSection from "src/componets/template-8/collection-highlights";
import Companies from "src/componets/template-8/testimonials";
import OfferedServices from "src/componets/template-8/offered-service";
import HelpButton from "src/componets/HelpButton";


const FrontendManagementTemplate8 = () => {
  const [selectedTemplate, setSelectedTemplate] = useState('Template 8');

  const router = useRouter()
  const currentpath = router.pathname
  const { isDisabledAdd, isDisabledEdit } = usePermissions(currentpath)

  return (
    <>
      <Grid container spacing={6}>
        <Grid item xs={12}>
        <Box
         sx={{
             display: 'flex',
             justifyContent: 'space-between',
             alignItems: 'center',
             width: '100%',
             marginBottom: '25px',
         }}
         >
         <Box sx={{ display: 'flex', alignItems: 'center' }}>
             <Image
             src="/images/template.webp"
             alt="template"
             width={22}
             height={22}
             />

             <Typography
             sx={{
                 fontSize: '18px !important',
                 fontWeight: "600",
                 color: 'black',
                 marginLeft: '10px',
                 marginRight: "10px",
             }}
             >
             Front-End Management
             </Typography>
          </Box>
           <HelpButton href="https://tcc-web-document.vercel.app/docs/frontend-management/template-8" />
         </Box>
          <Card sx={{ padding: '25px' }}>
            <form>
              <Typography variant="h6" sx={{ fontSize: '14px !important', color: '#161616' }}>
                Selected Template/Theme
              </Typography>
              {/* Input field to select and change the template */}
              <TextField
                disabled={isDisabledAdd || isDisabledEdit}
                size="small"
                sx={{ marginTop: '10px', marginBottom: '10px' }}
                fullWidth
                value={selectedTemplate}
                onChange={(event) => setSelectedTemplate(event.target.value)}
              />
            </form>
          </Card>
          <HomePageBannerSection />
          <OfferedServices />
          <ShopByCategory />
          <FeaturedProducts />
          <Companies />
          <FeaturedProduct />
          <DealSection />
        </Grid>

      </Grid>

    </>
  )
}

export default FrontendManagementTemplate8;

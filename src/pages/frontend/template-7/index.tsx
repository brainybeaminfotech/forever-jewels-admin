import React from "react";
import Image from "next/image"
import { useRouter } from "next/router"
import { useState } from "react"
import { Box, Card, Grid, TextField, Typography } from "@mui/material"
import { usePermissions } from "src/customComponents/IsDisabled";
import HomePageBannerSection from "src/componets/template-7/home-page-banner";
import ProductCategories from "src/componets/template-7/product-categories";
import CollectionHighlights from "src/componets/template-7/collection-highlights";
import StunningDesign from "src/componets/template-7/stunning-design";
import SaleSection from "src/componets/template-7/sale-section";
import FeaturedProduct from "src/componets/template-7/featured-product";
import Testimonials from "src/componets/template-7/testimonials";
import ShopByCategory from "src/componets/template-7/shop-by-category";
import HelpButton from "src/componets/HelpButton";

const FrontendManagementTemplate7 = () => {
  const [selectedTemplate, setSelectedTemplate] = useState('Template 7');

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
           <HelpButton href="https://tcc-web-document.vercel.app/docs/frontend-management/template-7" />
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
          <ProductCategories />
          <StunningDesign />
          <SaleSection />
          <ShopByCategory />
          <FeaturedProduct />
          <CollectionHighlights />
          <Testimonials />
        </Grid>

      </Grid>

    </>
  )
}

export default FrontendManagementTemplate7;

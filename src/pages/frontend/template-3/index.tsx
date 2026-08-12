import { Box, Card, Grid, TextField, Typography } from "@mui/material"
import { TemplateSixSectionType, TemplateThreeSectionType } from "src/data/enum"
import Image from "next/image"
import HomePageBannerSection from "src/componets/template-3/home-page-banner"
import ShopByShapeSection from "src/componets/template-3/home-page-shop-by-shape-section"
import ShopBySection from "src/componets/template-3/new-shop-by-section"
import InstagramSection from "src/componets/template-3/instagram-section"
import ModelSection from "src/componets/template-3/new-product-model-section"
import { useRouter } from "next/router"
import { usePermissions } from "src/customComponents/IsDisabled"

const FrontentManagementTempleteThree = () => {
    const router = useRouter()
    const currentpath = router.pathname
    const { isDisabledAdd, isDisabledEdit } = usePermissions(currentpath)

    return (
        <>
            <Grid container spacing={6}>
                <Grid item xs={12}>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Image
                            src="/images/template.webp"
                            alt='template'
                            width={22}
                            height={22}
                        />
                        <Typography sx={{ fontSize: '16px !important', fontWeight: '500', color: 'black', marginLeft: '10px', marginRight: '10px' }}>Front-End Management</Typography>
                    </Box>
                    <Box sx={{ marginTop: '25px' }}>
                        <Card sx={{ padding: '25px' }}>
                            <Box>
                                <form>
                                    <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Selected Template/Theme
                                    </Typography>
                                    <TextField
                                        disabled={isDisabledAdd || isDisabledEdit}
                                        size="small"
                                        sx={{ mt: 4, mb: 4 }}
                                        fullWidth
                                        value={"Template 3"}
                                    />
                                </form>
                            </Box>
                        </Card>
                    </Box>
                    <HomePageBannerSection />
                    <ShopByShapeSection />
                    <ShopBySection typeKey={TemplateSixSectionType.CategorySection} sectionTitle="Shop By Category Section" />
                    <ShopBySection typeKey={TemplateThreeSectionType.EventSection} sectionTitle="Shop By Event Section" />
                    <ShopBySection typeKey={TemplateSixSectionType.StyleSection} sectionTitle="Shop By Style Section" />
                    <ModelSection />
                    {/* <InstagramSection /> */}
                </Grid >
            </Grid >
        </>
    )
}

export default FrontentManagementTempleteThree
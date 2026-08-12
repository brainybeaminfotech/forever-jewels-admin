import { Box, Card, Grid, TextField, Typography } from "@mui/material"
import { TemplateSixSectionType } from "src/data/enum"
import Image from "next/image"
import { useState } from "react"
import HomePageBannerSection from "src/componets/template-6/home-page-banner"
import ShopBySection from "src/componets/template-6/new-shop-by-section"
import ShopByShapeSection from "src/componets/template-6/home-page-shop-by-shape-section"
import ShapeStripSection from "src/componets/template-6/shape-strip-section"
import InstagramSection from "src/componets/template-6/instagram-section"
import { useRouter } from "next/router"
import { usePermissions } from "src/customComponents/IsDisabled"
import HelpButton from "src/componets/HelpButton"

const FrontentManagementTemplatSix = () => {
    const [selectTempValue, setSelectTempValue] = useState<string>('Template 6')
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
                    <HelpButton href="https://tcc-web-document.vercel.app/docs/frontend-management/template-6" />
                </Box>
                    <Box sx={{ marginTop: '25px' }}>
                        <Card sx={{ padding: '25px' }}>
                            <Box>
                                <form>
                                    <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Selected Template/Theme
                                        <span style={{ color: 'red' }}> *</span>
                                    </Typography>
                                    <TextField
                                        disabled={isDisabledAdd || isDisabledEdit}
                                        size="small"
                                        sx={{ mt: 4, mb: 4 }}
                                        fullWidth
                                        value={selectTempValue}
                                        onChange={(event: any) => setSelectTempValue(event.target.value)}
                                    />
                                </form>
                            </Box>
                        </Card>
                    </Box>
                    <HomePageBannerSection />
                    <ShopByShapeSection />
                    <ShopBySection typeKey={TemplateSixSectionType.CategorySection} sectionTitle="Shop By Category Section" />
                    <ShopBySection typeKey={TemplateSixSectionType.EventSection} sectionTitle="Shop By Event Section" />
                    <ShopBySection typeKey={TemplateSixSectionType.StyleSection} sectionTitle="Shop By Style Section" />
                    <ShapeStripSection />
                    <InstagramSection />
                </Grid >
            </Grid >
        </>
    )
}

export default FrontentManagementTemplatSix
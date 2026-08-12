import { Box, Card, Grid, TextField, Typography } from "@mui/material"
import Image from "next/image"
import { useRouter } from "next/router"
import { useState } from "react"
import HelpButton from "src/componets/HelpButton"
import AboutUsBannerSection from "src/componets/template-2/about-us-banner"
import AboutUsOurExpertiseSection from "src/componets/template-2/about-us-our-expertise-section"
import AboutUsOurMissionSection from "src/componets/template-2/about-us-our-mission-section"
import BestSellerProductSection from "src/componets/template-2/best-seller-product-section"
import HomePageBannerSection from "src/componets/template-2/home-page-banner"
import NewCollectionProductSection from "src/componets/template-2/new-collection-section"
import OurMissionSection from "src/componets/template-2/our-mission-section"
import TraditionsSection from "src/componets/template-2/value-and-traditions-section"
import TccInput from "src/customComponents/Form-Elements/inputField"
import { usePermissions } from "src/customComponents/IsDisabled"

/**
 * FrontendManagementTemplate2 component renders the main structure for the front-end management page.
 * It includes sections like Home Page Banner, Our Mission, Traditions, and more, allowing users to manage
 * different aspects of the template.
 **/

const FrontendManagementTemplate2 = () => {
    // State to manage the currently selected template
    const [selectedTemplate, setSelectedTemplate] = useState('Template 2');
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
                        marginBottom: '25px',
                        width: '100%',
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
                        }}
                        >
                        Front-End Management
                        </Typography>
                    </Box>

                    <HelpButton href="https://tcc-web-document.vercel.app/docs/frontend-management/template-2" />
                 </Box>
                    <Card sx={{ padding: '25px' }}>
                        <form>

                            {/* Input field to select and change the template */}
                            <TccInput
                                label='Selected Template/Theme'
                                disabled={isDisabledAdd || isDisabledEdit}
                                size="small"

                                // sx={{ marginTop: '10px', marginBottom: '10px' }}
                                fullWidth
                                value={selectedTemplate}
                                onChange={(event: any) => setSelectedTemplate(event.target.value)}
                            />
                        </form>
                    </Card>
                    {/* Render various sections of the page */}
                    <HomePageBannerSection />
                    <NewCollectionProductSection />
                    <BestSellerProductSection />
                    <OurMissionSection />
                    <TraditionsSection />
                    <AboutUsBannerSection />
                    <AboutUsOurMissionSection />
                    <AboutUsOurExpertiseSection />

                </Grid>
            </Grid>
        </>
    );
};

export default FrontendManagementTemplate2
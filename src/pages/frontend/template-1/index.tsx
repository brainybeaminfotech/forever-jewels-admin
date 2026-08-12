// ** MUI Imports
import { Box, Card, Grid, Typography } from "@mui/material"
import Image from "next/image"
import { useRouter } from "next/router"
import { useState } from "react"
import HomePageBannerSection from "src/componets/template-1/banner"
import HomeAboutSection from "src/componets/template-1/home-about-section"
import MarketingBanner from "src/componets/template-1/marketing-banner"
import TccInput from "src/customComponents/Form-Elements/inputField"
import { usePermissions } from "src/customComponents/IsDisabled"
import FeatureSection from "src/componets/template-1/feature-section"
import NewCollectionProductSection from "src/componets/template-1/product-section"
import NewArivalsSection from "src/componets/template-1/new-collection"
import HelpButton from "src/componets/HelpButton"

/**
 * FrontendManagementTemplate1 component renders the main structure for the front-end management page.
 * It includes sections like Home Page Banner, Marketing Banner Section, Feature Section, and more, allowing users to manage
 * different aspects of the template.
 **/

const FrontentManagementTemplate1 = () => {
    // State to manage the currently selected template
    const [selectedTemplate, setSelectedTemplate] = useState('Template 1');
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

                    <HelpButton href="https://tcc-web-document.vercel.app/docs/frontend-management/template-1" />
                    </Box>
                    <Card sx={{ padding: '25px' }}>
                        <form>

                            {/* Input field to select and change the template */}
                            <TccInput
                                label='Selected Template/Theme'
                                disabled={isDisabledAdd || isDisabledEdit}
                                size="small"
                                fullWidth
                                value={selectedTemplate}
                                onChange={(event: any) => setSelectedTemplate(event.target.value)}
                            />
                        </form>
                    </Card>
                    {/* Render various sections of the page */}
                    <HomePageBannerSection />
                    <MarketingBanner />
                    <NewCollectionProductSection/>
                    <FeatureSection />
                    <NewArivalsSection/>
                   <HomeAboutSection />
                </Grid>
            </Grid>
        </>
    );
};

export default FrontentManagementTemplate1

import { Box } from "@mui/material"
import AboutUsManageSection from "src/componets/about-section/about-section"
import { ABOUT_US_SECTION_TYPE } from "src/data/enum"

const FrontentManagementAboutSection = () => {
    return (
        <>
            <Box sx={{ mt: 10 }}>
                <AboutUsManageSection typeKey={ABOUT_US_SECTION_TYPE?.banner} sectionTitle="Banner Section" drawerTitle="Banner" />
            </Box>
            <Box sx={{ mt: 10 }}>
                <AboutUsManageSection typeKey={ABOUT_US_SECTION_TYPE?.FeaturesSection} sectionTitle="Our Mission Section" drawerTitle="Our mission" />
            </Box>
            <Box sx={{ mt: 10 }}>
                <AboutUsManageSection typeKey={ABOUT_US_SECTION_TYPE?.MarketingSection} sectionTitle="Certification Section" drawerTitle="Certification" />
            </Box>
        </>
    )
}

export default FrontentManagementAboutSection
import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/router";
import { Box, Card, Grid, TextField, Typography } from "@mui/material";
import { usePermissions } from "src/customComponents/IsDisabled";
import HomePageBannerSection from "src/componets/template-4/home-page-banner";
import ProductCategories from "src/componets/template-4/product-highlights";
import DisplayProductSection from "src/componets/template-4/product-section";
import LatestCollection from "src/componets/template-4/latest-collection";
import AntiqueCollection from "src/componets/template-4/antique-collection";
import JournalSection from "src/componets/template-4/journal";
import AncientCollection from "src/componets/template-4/ancient-collection";
import HelpButton from "src/componets/HelpButton";

const Templatefour = () => {
    const [selectedTemplate, setSelectedTemplate] = useState("Template 4");

    const router = useRouter();
    const currentpath = router.pathname;
    const { isDisabledAdd, isDisabledEdit } = usePermissions(currentpath);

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
                    <HelpButton href="https://tcc-web-document.vercel.app/docs/frontend-management/template-4" />
                </Box>
                    <Card sx={{ padding: "25px" }}>
                        <form>
                            <Typography
                                variant="h6"
                                sx={{ fontSize: "14px !important", color: "#161616" }}
                            >
                                Selected Template/Theme
                            </Typography>
                            {/* Input field to select and change the template */}
                            <TextField
                                disabled={isDisabledAdd || isDisabledEdit}
                                size="small"
                                sx={{ marginTop: "10px", marginBottom: "10px" }}
                                fullWidth
                                value={selectedTemplate}
                                onChange={(event) => setSelectedTemplate(event.target.value)}
                            />
                        </form>
                    </Card>
                    <HomePageBannerSection />
                    <ProductCategories />
                    <DisplayProductSection />
                    <LatestCollection />
                    <AntiqueCollection />
                    <AncientCollection />
                    <JournalSection />
                </Grid>
            </Grid>
        </>
    );
};

export default Templatefour;

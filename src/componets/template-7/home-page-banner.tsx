import { Box, Button, Card, FormControl, FormControlLabel, FormHelperText, Grid, IconButton, Switch, TextField, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react"
import { Icon } from "@iconify/react"
import { Label20SemiBold } from "../typography";
import BannerSlider from "./Banner-section/banner-slider";
import FeaturedCardTop from "./Banner-section/featuredCardTop";
import FeaturedCardBottom from "./Banner-section/featuredCardBottom";

const HomePageBannerSection = () => {
    // ---- Constants ----

    return (
        <Box sx={{ marginTop: '25px' }}>
            <Card sx={{ padding: '25px' }}>
                <Box sx={{ marginBottom: '10px' }}>
                    <Label20SemiBold sx={{ color: 'black', mb: '20px', mt: '25px' }}>Banner Section</Label20SemiBold>
                </Box>
                <BannerSlider />
                <FeaturedCardTop />
                <FeaturedCardBottom />


            </Card>
        </Box>
    )
}
export default HomePageBannerSection

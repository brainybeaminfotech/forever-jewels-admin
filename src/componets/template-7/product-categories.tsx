import React from "react";
import HeadingTitle from "./Product-Categories/heading-title";
import { Box, Card } from "@mui/material";
import { Label20SemiBold } from "../typography";
import CategorySection from "./Product-Categories/category-section";
const ProductCategories = () => {
    return (
        <>
            <Box sx={{ marginTop: '25px' }}>
                <Card sx={{ padding: '25px' }}>
                    <Box sx={{ marginBottom: '10px' }}>
                        <Label20SemiBold sx={{ color: 'black', mb: '20px', mt: '25px' }}>Jewellery Highlights

                        </Label20SemiBold>
                    </Box>
                    <HeadingTitle />
                    <CategorySection />
                </Card>
            </Box>
        </>
    )
}
export default ProductCategories
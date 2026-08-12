import { Box, Card } from "@mui/material";
import React from "react";
import { Label20SemiBold } from "../typography";
import CollectionCard from "./Collection-Highlights/collection-card";
import ProductHeading from "./Stunning-Design/heading";
import DisplayProducts from "./Stunning-Design/display-products";
const StunningDesign = () => {
    return (
        <>
            <Box sx={{ marginTop: '25px' }}>
                <Card sx={{ padding: '25px' }}>
                    <Box sx={{ marginBottom: '10px' }}>
                        <Label20SemiBold sx={{ color: 'black', mb: '20px', mt: '25px' }}>Products  Gallery

                        </Label20SemiBold>
                    </Box>
                    <ProductHeading />
                    <DisplayProducts />
                </Card>
            </Box>
        </>
    )
}
export default StunningDesign
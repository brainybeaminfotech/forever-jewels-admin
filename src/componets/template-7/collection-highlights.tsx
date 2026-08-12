import { Box, Card } from "@mui/material";
import React from "react";
import { Label20SemiBold } from "../typography";
import CollectionCard from "./Collection-Highlights/collection-card";
const CollectionHighlights = () => {
    return (
        <>
            <Box sx={{ marginTop: '25px' }}>
                <Card sx={{ padding: '25px' }}>
                    <Box sx={{ marginBottom: '10px' }}>
                        <Label20SemiBold sx={{ color: 'black', mb: '20px', mt: '25px' }}>Collection Highlights

                        </Label20SemiBold>
                    </Box>
                    <CollectionCard />
                </Card>
            </Box>
        </>
    )
}
export default CollectionHighlights
import { Box, Card } from "@mui/material";
import React from "react";
import { Label20SemiBold } from "../typography";
import CollectionCard from "./Collection-Highlights/collection-card";
import CategoryHeading from './Shop-by-category/heading'
import CategoryProducts from './Shop-by-category/shop-by-category'
const ShopByCategory = () => {
  return (
    <>
      <Box sx={{ marginTop: '25px' }}>
        <Card sx={{ padding: '25px' }}>
          <Box sx={{ marginBottom: '10px' }}>
            <Label20SemiBold sx={{ color: 'black', mb: '20px', mt: '25px' }}>Shop by Category

            </Label20SemiBold>
          </Box>
          <CategoryHeading />
          <CategoryProducts />
        </Card>
      </Box>
    </>
  )
}
export default ShopByCategory;

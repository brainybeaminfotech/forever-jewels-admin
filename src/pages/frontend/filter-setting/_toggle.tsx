import React from "react";
import { Box, ToggleButton, ToggleButtonGroup } from "@mui/material";
import DiamondIcon from "@mui/icons-material/Diamond";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import { FilterItemScope } from "src/data/enum";
import HelpButton from "src/componets/HelpButton";

const ProductDiamondSwitch = ({
    value,
    onChange,
}: {
    value: FilterItemScope.Product | FilterItemScope.Diamond;
    onChange: (val: FilterItemScope.Product | FilterItemScope.Diamond) => void;
}) => {
    const handleChange = (
        _: React.MouseEvent<HTMLElement>,
        newValue: FilterItemScope.Product | FilterItemScope.Diamond | null
    ) => {
        if (newValue !== null) {
            onChange(newValue);
        }
    };

    return (
        <ToggleButtonGroup
            value={value}
            exclusive
            onChange={handleChange}
            size="small"
            color="primary"
            aria-label="Product vs Diamond Switch"
            sx={{ marginBottom: 2 }}
        >
            <Box sx={{ mr: '18px', height: 18, mt: '3px' }}>
              <HelpButton href="https://tcc-web-document.vercel.app/docs/frontend-management/filter-setting" />
            </Box>
            <ToggleButton value={FilterItemScope.Product} aria-label={FilterItemScope.Product}>
                <ShoppingBagIcon sx={{ mr: 1, fontSize: 15 }} />
                Product
            </ToggleButton>
            <ToggleButton value={FilterItemScope.Diamond} aria-label={FilterItemScope.Diamond}>
                <DiamondIcon sx={{ mr: 1, fontSize: 15 }} />
                Diamond
            </ToggleButton>
        </ToggleButtonGroup >
    );
};

export default ProductDiamondSwitch;

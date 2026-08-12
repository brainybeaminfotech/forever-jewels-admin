import { Button } from "@mui/material";
import { useRouter } from "next/router";
import { Icon } from "@iconify/react";
import { Label12Regular } from "src/componets/typography";
import WebButton from "src/componets/Button";
const BackButton = ({ sx = {}, ...props }) => {
    const router = useRouter();

    return (
        <WebButton startIcon={<Icon icon="material-symbols:arrow-back-rounded" />}
            variant="outlined"
            fontColor="black"
            sx={{

                ...sx,
            }}
            {...props}
        >

            Back </WebButton>
    );
};

export default BackButton;
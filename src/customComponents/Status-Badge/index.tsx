import { Box, Typography } from "@mui/material";

const StatusBadge = ({ status, bgColor, textColor }: any) => {
  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: bgColor,
        color: textColor,
        borderRadius: "8px",

        fontWeight: 600,
        minWidth: '90px',
        minHeight: '28px',
        cursor: 'pointer'
      }}
    >
      <Typography variant="body2" fontSize={12} fontWeight={400} sx={{ color: textColor }}>{status}</Typography>
    </Box>
  );
};

export default StatusBadge;

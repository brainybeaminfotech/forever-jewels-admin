import { Box, TextFieldProps as TextFieldMuiProps, Typography } from "@mui/material";
import React, { FunctionComponent } from "react";
import { Label12SemiBold } from "src/componets/typography";



export const InputFieldWrapper: FunctionComponent<
  any & {
    label: TextFieldMuiProps["label"];
    message?: string;
    color?: any;
    required?: boolean
  }
> = ({ label, message, color, children, required = false }) => (
  <Box
    sx={{
      width: "100%",
    }}
  >
    {label && <Label12SemiBold sx={{ mb: "4px" }}>{label} {required && <Typography component="span" color="error">*</Typography>}</Label12SemiBold>}
    {children}
    {message && (
      <Label12SemiBold sx={{ mt: "4px" }} color={color}>
        {message}
      </Label12SemiBold>
    )}
  </Box>
);

import { Typography, RadioGroup, FormControlLabel, Radio, Box } from "@mui/material";
import React, { useEffect, useState } from "react";
import { Grid, FormControl, TextField, Button } from "@mui/material";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Controller, useForm } from "react-hook-form";
import { REQUIRED_ERROR } from "src/utils/constant";
import { EDIT_GENERAL_SETTINGS, GET_GENERAL_SETTINGS } from "src/services/AdminServices";
import toast from "react-hot-toast";
import { appErrors } from "src/AppConstants";
import { CircularProgress } from "@mui/material";
import { InputFieldWrapper } from "src/customComponents/Form-Elements/inputField/input-field-wrapper";
import WebButton from "src/componets/Button";

const validationSchema = yup.object().shape({
  otp_generate_digit_count: yup
    .number()
    .transform((value, originalValue) => (originalValue === "" ? undefined : value))
    .typeError("OTP Generate Digit must be a number")
    .max(8, "OTP must be between 4 to 8")
    .min(4, "OTP must be between 4 to 8")
    .required(REQUIRED_ERROR),

  invoice_number_generate_digit_count: yup
    .number()
    .transform((value, originalValue) => (originalValue === "" ? undefined : value))
    .typeError("Invoice Number Digit must be a number")
    .max(8, "Invoice number must be between 6 to 8")
    .min(6, "Invoice number must be between 6 to 8")
    .required(REQUIRED_ERROR),

  order_invoice_number_identity: yup
    .string()
    .transform((value, originalValue) => (originalValue === "" ? undefined : value))
    .max(6, "Order invoice number identity must be between 2 to 6")
    .min(2, "Order invoice number identity must be between 2 to 6")
    .required(REQUIRED_ERROR),
  allow_out_of_stock_product_order: yup
    .number()
    .oneOf([0, 1], "Must be Yes (1) or No (0)")
    .required(REQUIRED_ERROR),
});
const OrderInvoice = ({ permissions }: { permissions: boolean }) => {
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      allow_out_of_stock_product_order: 0,
      otp_generate_digit_count: "",
      invoice_number_generate_digit_count: "",
      order_invoice_number_identity: "",
    },
  });
  const [loading, setLoading] = useState(false)

  const GetGeneralSetting = async () => {
    try {
      const response = await GET_GENERAL_SETTINGS();
      if (response.code === 200) {
        const data = response.data;
        setValue("otp_generate_digit_count", data?.otp_generate_digit_count || "");
        setValue("invoice_number_generate_digit_count", data?.invoice_number_generate_digit_count || "");
        setValue("order_invoice_number_identity", data?.order_invoice_number_identity || "");
        setValue("allow_out_of_stock_product_order", Number(data?.allow_out_of_stock_product_order) || 0);
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  };

  const OrderInvoiceSetting = async (data: any) => {
    setLoading(true)
    try {
      const response = await EDIT_GENERAL_SETTINGS(data);
      if (response.code === 200) {
        toast.success(response.message);
      }
      else {
       return toast.error(response?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
    finally {
      setLoading(false)
    }
  };

  useEffect(() => {
    GetGeneralSetting();
  }, []);

  return (
    <div style={{ padding: 20, height: "100%" }}>
      <Typography sx={{ fontWeight: 600, pb: 3, pt: 0 }}>Order & Invoice Settings</Typography>
      <form onSubmit={handleSubmit(OrderInvoiceSetting)}>
        <Grid container spacing={3}>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="otp_generate_digit_count"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="OTP Generate Digit">
                    <TextField
                      {...field}
                      size="small"
                      disabled={permissions}
                      type="number"
                      fullWidth
                      error={!!errors.otp_generate_digit_count}
                      helperText={errors.otp_generate_digit_count?.message}
                      InputLabelProps={{ shrink: !!field.value }}
                    />
                  </InputFieldWrapper>
                )}
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="invoice_number_generate_digit_count"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="Invoice Number Digit"
                  >
                    <TextField
                      fullWidth
                      size="small"
                      disabled={permissions}
                      {...field}
                      type="number"
                      error={!!errors.invoice_number_generate_digit_count}
                      helperText={errors.invoice_number_generate_digit_count?.message}
                      InputLabelProps={{ shrink: !!field.value }}
                    />
                  </InputFieldWrapper>
                )}
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="order_invoice_number_identity"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="Order Invoice Number Identity"
                  >
                    <TextField
                      fullWidth
                      disabled={permissions}
                      size="small"
                      {...field}
                      error={!!errors.order_invoice_number_identity}
                      helperText={errors.order_invoice_number_identity?.message}
                      InputLabelProps={{ shrink: !!field.value }}
                    />
                  </InputFieldWrapper>
                )}
              />
            </FormControl>
          </Grid>
          <Grid item xs={6}>
            <Typography>Allow out of stock product orders?</Typography>
            <Controller
              name="allow_out_of_stock_product_order"
              control={control}
              render={({ field }) => (
                <RadioGroup
                  {...field}

                  row
                  onChange={(e) => field.onChange(Number(e.target.value))}
                >
                  <FormControlLabel disabled={permissions}
                    value={1} control={<Radio />} label="Yes" />
                  <FormControlLabel disabled={permissions}
                    value={0} control={<Radio />} label="No" />
                </RadioGroup>
              )}
            />
          </Grid>
        </Grid>
        <Box display="flex" justifyContent="flex-end" mt={2}>
          <WebButton isLoading={loading} variant="contained" color="primary" type="submit" disabled={loading || permissions}>
            Save
          </WebButton>
        </Box>
      </form>
    </div>
  );
};

export default OrderInvoice;

import { Typography, Box, InputAdornment, IconButton } from "@mui/material";
import React, { useCallback, useEffect, useState } from "react";
import { Grid, FormControl, TextField } from "@mui/material";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Controller, useForm } from "react-hook-form";
import { EDIT_GENERAL_SETTINGS, GET_GENERAL_SETTINGS } from "src/services/AdminServices";
import toast from "react-hot-toast";
import { appErrors } from "src/AppConstants";
import { InputFieldWrapper } from "src/customComponents/Form-Elements/inputField/input-field-wrapper";
import WebButton from "src/componets/Button";
import { Visibility, VisibilityOff } from "@mui/icons-material";

type SalesforceFieldName =
  | "sales_force_client_id"
  | "sales_force_client_user_name"
  | "sales_force_client_secret"
  | "sales_force_short_code"
  | "sales_force_organization_id"
  | "sales_force_catalog_id"
  | "sales_force_catalog_category_id"
  | "sales_force_instance_url"
  | "sales_force_data_version"
  | "sales_force_price_book_id"
  | "sales_force_product_price_job_id"
  | "sales_force_product_image_job_id"
  | "sales_force_web_redirection_url"
  | "sales_force_inventory_id"
  | "sales_force_commerce_api_scope"
  | "sales_force_allocation_amount";

const validationSchema = yup.object().shape({
  sales_force_client_id: yup.string(),
  sales_force_client_user_name: yup.string(),
  sales_force_client_secret: yup.string(),
  sales_force_short_code: yup.string(),
  sales_force_organization_id: yup.string(),
  sales_force_catalog_id: yup.string(),
  sales_force_catalog_category_id: yup.string(),
  sales_force_instance_url: yup.string(),
  sales_force_data_version: yup.string(),
  sales_force_price_book_id: yup.string(),
  sales_force_product_price_job_id: yup.string(),
  sales_force_product_image_job_id: yup.string(),
  sales_force_web_redirection_url: yup.string(),
  sales_force_inventory_id: yup.string(),
  sales_force_commerce_api_scope: yup.string(),
  sales_force_allocation_amount: yup.string(),
});

const SalesforceSettings = ({ permissions }: { permissions: boolean }) => {
  const [loading, setLoading] = useState(false);
  const [showFields, setShowFields] = useState<{ [key: string]: boolean }>({});

  const autoCompleteProps = {
    autoComplete: "new-password",
    spellCheck: false,
  };

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      sales_force_client_id: "",
      sales_force_client_user_name: "",
      sales_force_client_secret: "",
      sales_force_short_code: "",
      sales_force_organization_id: "",
      sales_force_catalog_id: "",
      sales_force_catalog_category_id: "",
      sales_force_instance_url: "",
      sales_force_data_version: "",
      sales_force_price_book_id: "",
      sales_force_product_price_job_id: "",
      sales_force_product_image_job_id: "",
      sales_force_web_redirection_url: "",
      sales_force_inventory_id: "",
      sales_force_commerce_api_scope: "",
      sales_force_allocation_amount: "",
    },
  });

  const GetGeneralSetting = useCallback(async () => {
    try {
      const response = await GET_GENERAL_SETTINGS();
      if (response.code === 200) {
        const data = response.data;
        setValue("sales_force_client_id", data?.sales_force_client_id || "");
        setValue("sales_force_client_user_name", data?.sales_force_client_user_name || "");
        setValue("sales_force_client_secret", data?.sales_force_client_secret || "");
        setValue("sales_force_short_code", data?.sales_force_short_code || "");
        setValue("sales_force_organization_id", data?.sales_force_organization_id || "");
        setValue("sales_force_catalog_id", data?.sales_force_catalog_id || "");
        setValue("sales_force_catalog_category_id", data?.sales_force_catalog_category_id || "");
        setValue("sales_force_instance_url", data?.sales_force_instance_url || "");
        setValue("sales_force_data_version", data?.sales_force_data_version || "");
        setValue("sales_force_price_book_id", data?.sales_force_price_book_id || "");
        setValue("sales_force_product_price_job_id", data?.sales_force_product_price_job_id || "");
        setValue("sales_force_product_image_job_id", data?.sales_force_product_image_job_id || "");
        setValue("sales_force_web_redirection_url", data?.sales_force_web_redirection_url || "");
        setValue("sales_force_inventory_id", data?.sales_force_inventory_id || "");
        setValue("sales_force_commerce_api_scope", data?.sales_force_commerce_api_scope || "");
        setValue("sales_force_allocation_amount", data?.sales_force_allocation_amount || "");
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }, [setValue]);

  const saveSalesforceSettings = async (data: any) => {
    setLoading(true);
    try {
      const response = await EDIT_GENERAL_SETTINGS(data);
      if (response.code === 200) {
        toast.success(response.message);
      } else {
        toast.error(response?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    } finally {
      setLoading(false);
    }
  };

  const toggleVisibility = (fieldName: string) => {
    setShowFields((prev) => ({
      ...prev,
      [fieldName]: !prev[fieldName],
    }));
  };

  const formFields: Array<{ name: SalesforceFieldName; label: string; secret?: boolean }> = [
    { name: "sales_force_client_id", label: "SalesForce Client ID", secret: true },
    { name: "sales_force_client_user_name", label: "SalesForce Client User Name", secret: true },
    { name: "sales_force_client_secret", label: "SalesForce Client Secret", secret: true },
    { name: "sales_force_short_code", label: "SalesForce Short Code" },
    { name: "sales_force_organization_id", label: "SalesForce Organization ID" },
    { name: "sales_force_catalog_id", label: "SalesForce Catalog ID" },
    { name: "sales_force_catalog_category_id", label: "SalesForce Catalog Category ID" },
    { name: "sales_force_instance_url", label: "SalesForce Instance URL" },
    { name: "sales_force_data_version", label: "SalesForce Data Version" },
    { name: "sales_force_price_book_id", label: "SalesForce Price Book ID" },
    { name: "sales_force_product_price_job_id", label: "SalesForce Product Price Job ID" },
    { name: "sales_force_product_image_job_id", label: "SalesForce Product Image Job ID" },
    { name: "sales_force_web_redirection_url", label: "SalesForce Web Redirection URL" },
    { name: "sales_force_inventory_id", label: "SalesForce Inventory ID" },
    { name: "sales_force_commerce_api_scope", label: "SalesForce Commerce API Scope" },
    { name: "sales_force_allocation_amount", label: "SalesForce Allocation Amount" },
  ];

  useEffect(() => {
    GetGeneralSetting();
  }, [GetGeneralSetting]);

  return (
    <div style={{ padding: 20, height: "100%" }}>
      <Typography sx={{ fontWeight: 600, pb: 3, pt: 0 }}>SalesForce Settings</Typography>
      <form autoComplete="off" onSubmit={handleSubmit(saveSalesforceSettings)}>
        <Grid container spacing={3}>
          {formFields.map(({ name, label, secret }) => (
            <Grid item xs={6} key={name}>
              <FormControl fullWidth>
                <Controller
                  name={name}
                  control={control}
                  render={({ field }) => {
                    const fieldError = (errors as any)[name];

                    return (
                      <InputFieldWrapper label={label}>
                        <TextField
                          {...field}
                          size="small"
                          fullWidth
                          disabled={permissions}
                          error={!!fieldError}
                          helperText={fieldError?.message}
                          InputLabelProps={{ shrink: !!field.value }}
                          type={secret ? (showFields[name] ? "text" : "password") : "text"}
                          autoComplete="new-password"
                          inputProps={autoCompleteProps}
                          InputProps={
                            secret
                              ? {
                                  endAdornment: (
                                    <InputAdornment position="end">
                                      <IconButton onClick={() => toggleVisibility(name)} edge="end">
                                        {showFields[name] ? <VisibilityOff /> : <Visibility />}
                                      </IconButton>
                                    </InputAdornment>
                                  ),
                                }
                              : undefined
                          }
                        />
                      </InputFieldWrapper>
                    );
                  }}
                />
              </FormControl>
            </Grid>
          ))}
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

export default SalesforceSettings;

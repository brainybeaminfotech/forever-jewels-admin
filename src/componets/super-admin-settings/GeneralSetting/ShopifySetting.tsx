import { Typography, Box, InputAdornment, IconButton } from "@mui/material";
import React, { useEffect, useState } from "react";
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

const validationSchema = yup.object().shape({
  shopify_store_front_access_token: yup.string(),
  shopify_shop: yup.string(),
  shopify_pass: yup.string(),
  shopify_api_key: yup.string(),
  shopify_collection: yup.string(),
  shopify_collection_id: yup.string(),
  shopify_publishable_id: yup.string(),
});

const ShopifySettings = ({ permissions }: { permissions: boolean }) => {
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
      shopify_store_front_access_token: "",
      shopify_shop: "",
      shopify_pass: "",
      shopify_api_key: "",
      shopify_collection: "",
      shopify_collection_id: "",
      shopify_publishable_id: "",
    },
  });

  const GetGeneralSetting = async () => {
    try {
      const response = await GET_GENERAL_SETTINGS();
      if (response.code === 200) {
        const data = response.data;
        setValue("shopify_store_front_access_token", data?.shopify_store_front_access_token || "");
        setValue("shopify_shop", data?.shopify_shop || "");
        setValue("shopify_pass", data?.shopify_pass || "");
        setValue("shopify_api_key", data?.shopify_api_key || "");
        setValue("shopify_collection", data?.shopify_collection || "");
        setValue("shopify_collection_id", data?.shopify_collection_id || "");
        setValue("shopify_publishable_id", data?.shopify_publishable_id || "");
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  };

  const saveShopifySettings = async (data: any) => {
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

  useEffect(() => {
    GetGeneralSetting();
  }, []);

  return (
    <div style={{ padding: 20, height: "100%" }}>
      <Typography sx={{ fontWeight: 600, pb: 3, pt: 0 }}>Shopify Settings</Typography>
      <form autoComplete="off" onSubmit={handleSubmit(saveShopifySettings)}>
        <Grid container spacing={3}>
          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="shopify_store_front_access_token"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="Storefront Access Token">
                    <TextField
                      {...field}
                      size="small"
                      fullWidth
                      disabled={permissions}
                      error={!!errors.shopify_store_front_access_token}
                      helperText={errors.shopify_store_front_access_token?.message}
                      InputLabelProps={{ shrink: !!field.value }}
                      type={showFields['shopify_store_front_access_token'] ? 'text' : 'password'}
                      autoComplete="new-password"
                      inputProps={autoCompleteProps}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => toggleVisibility('shopify_store_front_access_token')} edge="end">
                              {showFields['shopify_store_front_access_token'] ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </InputFieldWrapper>
                )}
              />
            </FormControl>
          </Grid>

          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="shopify_shop"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="Shopify Shop">
                    <TextField
                      {...field}
                      size="small"
                      fullWidth
                      disabled={permissions}
                      error={!!errors.shopify_shop}
                      helperText={errors.shopify_shop?.message}
                      InputLabelProps={{ shrink: !!field.value }}
                      type={showFields['shopify_shop'] ? 'text' : 'password'}
                      autoComplete="new-password"
                      inputProps={autoCompleteProps}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => toggleVisibility('shopify_shop')} edge="end">
                              {showFields['shopify_shop'] ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </InputFieldWrapper>
                )}
              />
            </FormControl>
          </Grid>

          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="shopify_pass"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="Shopify Password">
                    <TextField
                      {...field}
                      size="small"
                      fullWidth
                      disabled={permissions}
                      error={!!errors.shopify_pass}
                      helperText={errors.shopify_pass?.message}
                      InputLabelProps={{ shrink: !!field.value }}
                      type={showFields['shopify_pass'] ? 'text' : 'password'}
                      autoComplete="new-password"
                      inputProps={autoCompleteProps}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => toggleVisibility('shopify_pass')} edge="end">
                              {showFields['shopify_pass'] ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </InputFieldWrapper>
                )}
              />
            </FormControl>
          </Grid>

          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="shopify_api_key"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="Shopify API Key">
                    <TextField
                      {...field}
                      size="small"
                      fullWidth
                      disabled={permissions}
                      error={!!errors.shopify_api_key}
                      helperText={errors.shopify_api_key?.message}
                      InputLabelProps={{ shrink: !!field.value }}
                      type={showFields['shopify_api_key'] ? 'text' : 'password'}
                      autoComplete="new-password"
                      inputProps={autoCompleteProps}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => toggleVisibility('shopify_api_key')} edge="end">
                              {showFields['shopify_api_key'] ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </InputFieldWrapper>
                )}
              />
            </FormControl>
          </Grid>

          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="shopify_collection"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="Shopify Collection">
                    <TextField
                      {...field}
                      size="small"
                      fullWidth
                      disabled={permissions}
                      error={!!errors.shopify_collection}
                      helperText={errors.shopify_collection?.message}
                      InputLabelProps={{ shrink: !!field.value }}
                      type={showFields['shopify_collection'] ? 'text' : 'password'}
                      autoComplete="new-password"
                      inputProps={autoCompleteProps}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => toggleVisibility('shopify_collection')} edge="end">
                              {showFields['shopify_collection'] ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </InputFieldWrapper>
                )}
              />
            </FormControl>
          </Grid>

          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="shopify_collection_id"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="Shopify Collection ID">
                    <TextField
                      {...field}
                      size="small"
                      fullWidth
                      disabled={permissions}
                      error={!!errors.shopify_collection_id}
                      helperText={errors.shopify_collection_id?.message}
                      InputLabelProps={{ shrink: !!field.value }}
                      type={showFields['shopify_collection_id'] ? 'text' : 'password'}
                      autoComplete="new-password"
                      inputProps={autoCompleteProps}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => toggleVisibility('shopify_collection_id')} edge="end">
                              {showFields['shopify_collection_id'] ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </InputFieldWrapper>
                )}
              />
            </FormControl>
          </Grid>

          <Grid item xs={6}>
            <FormControl fullWidth>
              <Controller
                name="shopify_publishable_id"
                control={control}
                render={({ field }) => (
                  <InputFieldWrapper label="Shopify Publishable ID">
                    <TextField
                      {...field}
                      size="small"
                      fullWidth
                      disabled={permissions}
                      error={!!errors.shopify_publishable_id}
                      helperText={errors.shopify_publishable_id?.message}
                      InputLabelProps={{ shrink: !!field.value }}
                      type={showFields['shopify_publishable_id'] ? 'text' : 'password'}
                      autoComplete="new-password"
                      inputProps={autoCompleteProps}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <IconButton onClick={() => toggleVisibility('shopify_publishable_id')} edge="end">
                              {showFields['shopify_publishable_id'] ? <VisibilityOff /> : <Visibility />}
                            </IconButton>
                          </InputAdornment>
                        ),
                      }}
                    />
                  </InputFieldWrapper>
                )}
              />
            </FormControl>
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

export default ShopifySettings;

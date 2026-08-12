import React, { useEffect, useState } from 'react';
import { Controller, useForm } from "react-hook-form";
import { Grid, Switch, Typography, FormControl, FormControlLabel, CardContent, Card, CircularProgress, Box, Button } from '@mui/material';
import { EDIT_GENERAL_SETTINGS, GET_GENERAL_SETTINGS } from 'src/services/AdminServices';
import { appErrors } from 'src/AppConstants';
import toast from 'react-hot-toast';
import WebButton from 'src/componets/Button';

const Checkout = ({ permissions }: { permissions: boolean }) => {

  const [loading, setLoading] = useState(false)

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data: any) => {
    setLoading(true)

    const FinalPayload = {
      'pickup_from_store': data.pickup_store,
      'gust_user_allowed': data.guest_checkout,
      'promo_code_allowed': data.promocode,
      'move_to_wishlist': data.Move_Wishlist,
      'shop_now': data.ShopNow,
      'is_login': data.LoginRequired,
      'is_config_login': data.ConfigLoginRequired,
      'is_sign_up': data?.IsSignupRequired,
      'is_config_enquiry': data?.IsConfigRequired,
      'is_config_choose_setting':data?.Is_Config_Choose_Setting,
      'is_product_enquiry': data?.IsProductEnquiry,
      'is_single_config_choose_setting': data?.Is_Single_Config_Choose_Setting || false,
      'is_single_config_inquiry': data?.Is_Single_Config_Enquiry || false,
    }

    try {
      const response = await EDIT_GENERAL_SETTINGS(FinalPayload);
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
  }
  const GetGeneralSetting = async () => {
    try {
      const response = await GET_GENERAL_SETTINGS();
      if (response.code === 200 || response.code === "200") {
        const data = response.data;

        setValue('pickup_store', data?.pickup_from_store)
        setValue('guest_checkout', data?.gust_user_allowed)
        setValue('promocode', data?.promo_code_allowed)
        setValue('Move_Wishlist', data?.move_to_wishlist)
        setValue('ShopNow', data?.shop_now)
        setValue('LoginRequired', data?.is_login)
        setValue('ConfigLoginRequired', data?.is_config_login)
        setValue('IsSignupRequired', data?.is_sign_up)
        setValue('IsConfigRequired', data?.is_config_enquiry)
        setValue('IsProductEnquiry', data?.is_product_enquiry)
        setValue('Is_Config_Choose_Setting', data?.is_config_choose_setting)
        setValue('Is_Single_Config_Choose_Setting', data?.is_single_config_choose_setting)
        setValue('Is_Single_Config_Enquiry', data?.is_single_config_inquiry)
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  };

  useEffect(() => {
    GetGeneralSetting()
  }, [])

  return (
    <div style={{ padding: 20, height: '100%' }}>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Typography sx={{ fontWeight: 600 }}>CheckOut</Typography>
        </Grid>

        <Grid item xs={12}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={2}>
              <Grid item xs={5}>
                <FormControl component="fieldset" fullWidth>
                  <Grid container direction="column" spacing={2}>
                    <Grid item container alignItems="center">
                      <Grid item xs>
                        <Typography>Pickup from store</Typography>
                      </Grid>
                      <Grid item>
                        <Controller
                          name="pickup_store"
                          control={control}
                          defaultValue={false}
                          render={({ field }) => <Switch disabled={permissions} {...field} checked={field.value} />}
                        />
                      </Grid>
                    </Grid>
                    {/* Guest Checkout */}
                    <Grid item container alignItems="center">
                      <Grid item xs>
                        <Typography>Guest Checkout</Typography>
                      </Grid>
                      <Grid item>
                        <Controller
                          name="guest_checkout"
                          control={control}
                          defaultValue={false}
                          render={({ field }) => <Switch disabled={permissions} {...field} checked={field.value} />}
                        />
                      </Grid>
                    </Grid>

                    {/* Promo code */}
                    <Grid item container alignItems="center">
                      <Grid item xs>
                        <Typography>Promo code</Typography>
                      </Grid>
                      <Grid item>
                        <Controller
                          name="promocode"
                          control={control}
                          defaultValue={false}
                          render={({ field }) => <Switch disabled={permissions} {...field} checked={field.value} />}
                        />
                      </Grid>
                    </Grid>

                    {/* Move to wishlist */}
                    <Grid item container alignItems="center">
                      <Grid item xs>
                        <Typography>Move to wishlist</Typography>
                      </Grid>
                      <Grid item>
                        <Controller
                          name="Move_Wishlist"
                          control={control}
                          defaultValue={false}
                          render={({ field }) => <Switch disabled={permissions} {...field} checked={field.value} />}
                        />
                      </Grid>
                    </Grid>

                    {/* Shop now */}
                    <Grid item container alignItems="center">
                      <Grid item xs>
                        <Typography>Shop now</Typography>
                      </Grid>
                      <Grid item>
                        <Controller
                          name="ShopNow"
                          control={control}
                          defaultValue={false}
                          render={({ field }) => <Switch disabled={permissions} {...field} checked={field.value} />}
                        />
                      </Grid>
                    </Grid>

                    {/* Login Required */}
                    <Grid item container alignItems="center">
                      <Grid item xs>
                        <Typography>Is Login Required</Typography>
                      </Grid>
                      <Grid item>
                        <Controller
                          name="LoginRequired"
                          control={control}
                          defaultValue={false}
                          render={({ field }) => <Switch disabled={permissions} {...field} checked={field.value} />}
                        />
                      </Grid>
                    </Grid>

                    {/* Config Login Required */}
                    <Grid item container alignItems="center">
                      <Grid item xs>
                        <Typography>Is Config Login Required</Typography>
                      </Grid>
                      <Grid item>
                        <Controller
                          name="ConfigLoginRequired"
                          control={control}
                          defaultValue={false}
                          render={({ field }) => <Switch disabled={permissions} {...field} checked={field.value} />}
                        />
                      </Grid>
                    </Grid>
                    <Grid item container alignItems="center">
                      <Grid item xs>
                        <Typography>Is Signup Required</Typography>
                      </Grid>
                      <Grid item>
                        <Controller
                          name="IsSignupRequired"
                          control={control}
                          defaultValue={false}
                          render={({ field }) => <Switch disabled={permissions} {...field} checked={field.value} />}
                        />
                      </Grid>
                    </Grid>
                    <Grid item container alignItems="center">
                      <Grid item xs>
                        <Typography>Is Config Enquiry</Typography>
                      </Grid>
                      <Grid item>
                        <Controller
                          name="IsConfigRequired"
                          control={control}
                          defaultValue={false}
                          render={({ field }) => <Switch disabled={permissions} {...field} checked={field.value} />}
                        />
                      </Grid>
                    </Grid>
                    <Grid item container alignItems="center">
                      <Grid item xs>
                        <Typography>Is Config Choose Setting</Typography>
                      </Grid>
                      <Grid item>
                        <Controller
                          name="Is_Config_Choose_Setting"
                          control={control}
                          defaultValue={false}
                          render={({ field }) => <Switch disabled={permissions} {...field} checked={field.value} />}
                        />
                      </Grid>
                    </Grid>
                    <Grid item container alignItems="center">
                      <Grid item xs>
                        <Typography>Is Product Enquiry</Typography>
                      </Grid>
                      <Grid item>
                        <Controller
                          name="IsProductEnquiry"
                          control={control}
                          defaultValue={false}
                          render={({ field }) => <Switch disabled={permissions} {...field} checked={field.value} />}
                        />
                      </Grid>
                    </Grid>

                    {/* Single config choose setting */}

                    <Grid item container alignItems="center">
                      <Grid item xs>
                        <Typography>Is Single Config Choose Setting</Typography>
                      </Grid>
                      <Grid item>
                        <Controller
                          name="Is_Single_Config_Choose_Setting"
                          control={control}
                          defaultValue={false}
                          render={({ field }) => <Switch disabled={permissions} {...field} checked={field.value} />}
                        />
                      </Grid>
                    </Grid>

                    {/* Single config enquiry */}

                    <Grid item container alignItems="center">
                      <Grid item xs>
                        <Typography>Is Single Config Enquiry</Typography>
                      </Grid>
                      <Grid item>
                        <Controller
                          name="Is_Single_Config_Enquiry"
                          control={control}
                          defaultValue={false}
                          render={({ field }) => <Switch disabled={permissions} {...field} checked={field.value} />}
                        />
                      </Grid>
                    </Grid>
                  </Grid>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <Box display="flex" justifyContent="flex-end">
                  <WebButton
                    isLoading={loading}
                    variant="contained"
                    color="primary"
                    type="submit"
                    disabled={loading || permissions}
                  >
                    Save
                  </WebButton>
                </Box>
              </Grid>
            </Grid>
          </form>
        </Grid>
      </Grid>
    </div>


  );
};

export default Checkout;

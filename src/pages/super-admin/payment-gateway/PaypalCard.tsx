import React from 'react';
import {
    Box, Button, Card, CardContent, CircularProgress, FormControl, FormLabel,
    Grid, Switch, TextField, Typography
} from '@mui/material';
import { Controller } from 'react-hook-form';
import PaypalIcon from 'src/componets/Icons/Paypal';
import WebButton from 'src/componets/Button';
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper';
import ConfirmationDialog from './confirmation-dialog';
const PaypalCard = ({
    paypalStatus,
    setPaypalStatus,
    handlePaypalSubmit,
    onSubmit,
    PaypalControl,
    disabled,
    paypalerrors,
    loading
}: any) => {
    const [open, setOpen] = React.useState(false);

    return (
        <Grid item xs={12} sm={12} md={6} lg={6}>
            <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
                <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '24px' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                            <PaypalIcon />
                            <Typography sx={{ fontSize: '16px', fontWeight: 500, lineHeight: '28px', color: '#161616' }}>
                                paypal
                            </Typography>
                        </Box>
                        <Switch disabled={disabled} checked={paypalStatus} onChange={() => {
                            if (paypalStatus) {
                                setOpen(true)
                            } else {
                                setPaypalStatus(!paypalStatus)
                            }
                        }} />
                    </Box>

                    <form onSubmit={handlePaypalSubmit((data: any) => onSubmit("paypal", data))}>
                        <FormControl fullWidth sx={{ display: "flex", flexDirection: "column" }}>
                            <InputFieldWrapper label="Paypal public key" required={true}>
                                <Controller name='paypal_public_key' control={PaypalControl} render={({ field }) => (
                                    <TextField {...field} disabled={disabled} fullWidth error={!!paypalerrors.paypal_public_key} variant="outlined" size="small" sx={{ mb: 2 }} helperText={paypalerrors?.paypal_public_key?.message ?? ""} />
                                )} />
                            </InputFieldWrapper>
                            <InputFieldWrapper label="Paypal secret key" required={true}>
                                <Controller name='paypal_secret_key' control={PaypalControl} render={({ field }) => (
                                    <TextField {...field} disabled={disabled} fullWidth error={!!paypalerrors.paypal_secret_key} variant="outlined" size="small" sx={{ mb: 2 }} helperText={paypalerrors?.paypal_secret_key?.message ?? ""} />
                                )} />
                            </InputFieldWrapper>
                            <InputFieldWrapper label="Payment Gateway Title" required={true}>
                                <Controller name='PaymentGatewayTitle' control={PaypalControl} render={({ field }) => (
                                    <TextField {...field} disabled={disabled} fullWidth error={!!paypalerrors.PaymentGatewayTitle} variant="outlined" size="small" sx={{ mb: 2 }} helperText={paypalerrors?.PaymentGatewayTitle?.message ?? ""} />
                                )} />
                            </InputFieldWrapper>
                            <InputFieldWrapper label="Script" required={true}>
                                <Controller name='paypal_script' control={PaypalControl} render={({ field }) => (
                                    <TextField {...field} disabled={disabled} fullWidth error={!!paypalerrors.paypal_script} variant="outlined" size="small" sx={{ mb: 2 }} helperText={paypalerrors?.paypal_script?.message ?? ""} />
                                )} />
                            </InputFieldWrapper>
                            <WebButton isLoading={loading.paypal} type="submit" variant='contained' disabled={loading.paypal || disabled} sx={{
                                alignSelf: 'flex-end',
                                fontSize: '13px',
                                fontWeight: 500,
                            }}>
                                Save
                            </WebButton>

                        </FormControl>
                    </form>
                </CardContent>
            </Card>
            <ConfirmationDialog open={open} handleClose={() => setOpen(false)} handleSave={() => {
                setPaypalStatus(!paypalStatus)
                setOpen(false)
            }} />
        </Grid>
    );
};
export default PaypalCard;
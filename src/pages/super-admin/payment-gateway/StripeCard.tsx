import React from 'react';
import {
    Box, Button, Card, CardContent, CircularProgress, FormControl, FormLabel,
    Grid, Switch, TextField, Typography
} from '@mui/material';
import { Controller } from 'react-hook-form';
import StripIcon from 'src/componets/Icons/StripIcon';
import WebButton from 'src/componets/Button';
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper';
import ConfirmationDialog from './confirmation-dialog';

const StripeConfigCard = ({
    stripeStatus,
    setStripstatus,
    handleStripeSubmit,
    onSubmit,
    StripeControl,
    stripeError,
    disabled,
    loading
}: any) => {
    const [open, setOpen] = React.useState(false);

    return (
        <Grid item xs={12} sm={12} md={6} lg={6}>
            <Card sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
                <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: '24px' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                            <StripIcon />
                            <Typography sx={{ fontSize: '16px', fontWeight: 500, lineHeight: '28px', color: '#161616' }}>
                                Stripe
                            </Typography>
                        </Box>
                        <Switch disabled={disabled} checked={stripeStatus} onChange={() => {
                            if (stripeStatus) {
                                setOpen(true)
                            } else {
                                setStripstatus(!stripeStatus)
                            }
                        }} />
                    </Box>

                    <form onSubmit={handleStripeSubmit((data: any) => onSubmit("stripe", data))}>
                        <FormControl fullWidth sx={{ display: "flex", flexDirection: "column" }}>
                            <InputFieldWrapper label="Stripe public key" required={true}>
                                <Controller name='stripe_public_key' control={StripeControl} render={({ field }) => (
                                    <TextField  {...field} disabled={disabled} fullWidth error={!!stripeError.stripe_public_key} variant="outlined" size="small" sx={{ mb: 2 }} helperText={stripeError?.stripe_public_key?.message ?? ""} />
                                )} />
                            </InputFieldWrapper>
                            <InputFieldWrapper label="Stripe secret key" required={true}>
                                <Controller name="stripe_secret_key" control={StripeControl} render={({ field }) => (
                                    <TextField {...field} disabled={disabled} fullWidth error={!!stripeError.stripe_secret_key} size="small" variant="outlined" sx={{ mb: 2 }} helperText={stripeError?.stripe_secret_key?.message ?? ""} />
                                )} />
                            </InputFieldWrapper>
                            <InputFieldWrapper label="Payment Gateway Title" required={true}>
                                <Controller name='PaymentGatewayTitle' control={StripeControl} render={({ field }) => (
                                    <TextField {...field} disabled={disabled} fullWidth error={!!stripeError.PaymentGatewayTitle} variant="outlined" size="small" sx={{ mb: 2 }} helperText={stripeError?.PaymentGatewayTitle?.message ?? ""} />
                                )} />
                            </InputFieldWrapper>
                            <InputFieldWrapper label="Script" required={true}>
                                <Controller name='stripe_script' control={StripeControl} render={({ field }) => (
                                    <TextField {...field} disabled={disabled} fullWidth error={!!stripeError.stripe_script} variant="outlined" size="small" sx={{ mb: 2 }} helperText={stripeError?.stripe_script?.message ?? ""} />
                                )} />
                            </InputFieldWrapper>
                            <WebButton isLoading={loading.stripe} type="submit" variant='contained' disabled={loading.stripe || disabled} sx={{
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
                setStripstatus(!stripeStatus)
                setOpen(false)
            }} />
        </Grid >
    );
};

export default StripeConfigCard;

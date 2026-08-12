import React from 'react';
import {
    Box, Button, Card, CardContent, CircularProgress, FormControl, FormLabel,
    Grid, Switch, TextField, Typography
} from '@mui/material';
import { Controller } from 'react-hook-form';
import RazorPay from 'src/componets/Icons/RazorPay';
import WebButton from 'src/componets/Button';
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper';
import ConfirmationDialog from './confirmation-dialog';
const RazorPayCard = ({
    razorPayStatus,
    setRazorpayStatus,
    handleRazorPaySubmit,
    onSubmit,
    RazorPayControl,
    RazorPayerrors,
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
                            <RazorPay />
                            <Typography sx={{ fontSize: '16px', fontWeight: 500, lineHeight: '28px', color: '#161616' }}>
                                Razorpay
                            </Typography>
                        </Box>
                        <Switch disabled={disabled} checked={razorPayStatus} onChange={() => {
                            if (razorPayStatus) {
                                setOpen(true)
                            } else {
                                setRazorpayStatus(!razorPayStatus)
                            }
                        }} />
                    </Box>

                    <form onSubmit={handleRazorPaySubmit((data: any) => onSubmit("razorpay", data))}>
                        <FormControl fullWidth sx={{ display: "flex", flexDirection: "column" }}>
                            <InputFieldWrapper label="Razor Pay public key" required={true}>
                                <Controller name='razorpay_public_key' control={RazorPayControl} render={({ field }) => (
                                    <TextField {...field} disabled={disabled} fullWidth error={!!RazorPayerrors.razorpay_public_key} variant="outlined" size="small" sx={{ mb: 2 }} helperText={RazorPayerrors?.razorpay_public_key?.message ?? ""} />
                                )} />
                            </InputFieldWrapper>
                            <InputFieldWrapper label="Razor Pay secret key" required={true}>
                                <Controller name='razorpay_secret_key' control={RazorPayControl} render={({ field }) => (
                                    <TextField {...field} disabled={disabled} fullWidth error={!!RazorPayerrors.razorpay_secret_key} variant="outlined" size="small" sx={{ mb: 2 }} helperText={RazorPayerrors?.razorpay_secret_key?.message ?? ""} />
                                )} />
                            </InputFieldWrapper>
                            <InputFieldWrapper label="Payment Gateway Title" required={true}>
                                <Controller name='PaymentGatewayTitle' control={RazorPayControl} render={({ field }) => (
                                    <TextField {...field} disabled={disabled} fullWidth error={!!RazorPayerrors.PaymentGatewayTitle} variant="outlined" size="small" sx={{ mb: 2 }} helperText={RazorPayerrors?.PaymentGatewayTitle?.message ?? ""} />
                                )} />
                            </InputFieldWrapper>
                            <InputFieldWrapper label="Script" required={true}>
                                <Controller name='razorpay_script' control={RazorPayControl} render={({ field }) => (
                                    <TextField {...field} disabled={disabled} fullWidth error={!!RazorPayerrors.razorpay_script} variant="outlined" size="small" sx={{ mb: 2 }} helperText={RazorPayerrors?.razorpay_script?.message ?? ""} />
                                )} />
                            </InputFieldWrapper>
                            <WebButton isLoading={loading.razorpay} type="submit" variant='contained' disabled={loading.razorpay || disabled} sx={{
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
                setRazorpayStatus(!razorPayStatus)
                setOpen(false)
            }} />
        </Grid>
    );
};
export default RazorPayCard;
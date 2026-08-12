import React from 'react';
import {
    Box, Button, Card, CardContent, CircularProgress, FormControl, FormLabel,
    Grid, Switch, TextField, Typography
} from '@mui/material';
import { Controller } from 'react-hook-form';
import AffirmLogoicon from 'src/componets/Icons/AffirmLogoicon';
import WebButton from 'src/componets/Button';
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper';
import ConfirmationDialog from './confirmation-dialog';
const AffirmPayCard = ({
    affirmStatus,
    setAffrimStatus,
    AffirmonSubmit,
    onSubmit,
    AffirmControl,
    Affirmerrors,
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
                            <AffirmLogoicon />
                            <Typography sx={{ fontSize: '16px', fontWeight: 500, lineHeight: '28px', color: '#161616' }}>
                                affirm
                            </Typography>
                        </Box>
                        <Switch disabled={disabled} checked={affirmStatus} onChange={() => {
                            if (affirmStatus) {
                                setOpen(true)
                            } else {
                                setAffrimStatus(!affirmStatus)
                            }
                        }} />
                    </Box>

                    <form onSubmit={AffirmonSubmit((data: any) => onSubmit("affirm", data))}>
                        <FormControl fullWidth sx={{ display: "flex", flexDirection: "column" }}>
                            <InputFieldWrapper label="Affirm public key" required={true}>
                                <Controller name='affirm_public_key' control={AffirmControl} render={({ field }) => (
                                    <TextField disabled={disabled} {...field} fullWidth error={!!Affirmerrors.affirm_public_key} variant="outlined" size="small" sx={{ mb: 2 }} helperText={Affirmerrors?.affirm_public_key?.message ?? ""} />
                                )} />
                            </InputFieldWrapper>
                            <InputFieldWrapper label="Affirm secret key" required={true}>
                                <Controller name='affirm_secret_key' control={AffirmControl} render={({ field }) => (
                                    <TextField disabled={disabled} {...field} fullWidth error={!!Affirmerrors.affirm_secret_key} variant="outlined" size="small" sx={{ mb: 2 }} helperText={Affirmerrors?.affirm_secret_key?.message ?? ""} />
                                )} />
                            </InputFieldWrapper>
                            <InputFieldWrapper label="Payment Gateway Title" required={true}>
                                <Controller name='PaymentGatewayTitle' control={AffirmControl} render={({ field }) => (
                                    <TextField disabled={disabled} {...field} fullWidth error={!!Affirmerrors.PaymentGatewayTitle} variant="outlined" size="small" sx={{ mb: 2 }} helperText={Affirmerrors?.PaymentGatewayTitle?.message ?? ""} />
                                )} />
                            </InputFieldWrapper>
                            <InputFieldWrapper label="Script" required={true}>
                                <Controller name='affirm_script' control={AffirmControl} render={({ field }) => (
                                    <TextField disabled={disabled} {...field} fullWidth error={!!Affirmerrors.affirm_script} variant="outlined" size="small" sx={{ mb: 2 }} helperText={Affirmerrors?.affirm_script?.message ?? ""} />
                                )} />
                            </InputFieldWrapper>
                            <WebButton isLoading={loading.affirm} type="submit" disabled={loading.affirm || disabled} variant='contained' sx={{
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
                setAffrimStatus(!affirmStatus)
                setOpen(false)
            }} />
        </Grid>
    );
};
export default AffirmPayCard;
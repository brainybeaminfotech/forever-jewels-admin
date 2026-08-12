import React from 'react';
import {
    Box, Button, Card, CardContent, CircularProgress, FormControl, FormLabel,
    Grid, Switch, TextField, Typography
} from '@mui/material';
import { Controller } from 'react-hook-form';
import YocoIcon from 'src/componets/Icons/Yocoicon';
import WebButton from 'src/componets/Button';
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper';
import ConfirmationDialog from './confirmation-dialog';
const YocoCard = ({
    yocoStatus,
    setYocoStatus,
    handleYocoSubmit,
    onSubmit,
    YocoControl,
    Yocoerrors,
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
                            <YocoIcon />
                            <Typography sx={{ fontSize: '16px', fontWeight: 500, lineHeight: '28px', color: '#161616' }}>
                                yoco
                            </Typography>
                        </Box>
                        <Switch disabled={disabled} checked={yocoStatus} onChange={() => {
                            if (yocoStatus) {
                                setOpen(true)
                            } else {
                                setYocoStatus(!yocoStatus)
                            }
                        }} />
                    </Box>

                    <form onSubmit={handleYocoSubmit((data: any) => onSubmit("yoco", data))}>
                        <FormControl fullWidth sx={{ display: "flex", flexDirection: "column" }}>
                            <InputFieldWrapper label="YOCO public key" required={true}>
                                <Controller name='yoco_public_key' control={YocoControl} render={({ field }) => (
                                    <TextField disabled={disabled} {...field} fullWidth error={!!Yocoerrors.yoco_public_key} variant="outlined" size="small" sx={{ mb: 2 }} helperText={Yocoerrors?.yoco_public_key?.message ?? ""} />
                                )} />
                            </InputFieldWrapper>
                            <InputFieldWrapper label="YOCO secret key" required={true}>
                                <Controller name='yoco_secret_key' control={YocoControl} render={({ field }) => (
                                    <TextField disabled={disabled} {...field} fullWidth error={!!Yocoerrors.yoco_secret_key} variant="outlined" size="small" sx={{ mb: 2 }} helperText={Yocoerrors?.yoco_secret_key?.message ?? ""} />
                                )} />
                            </InputFieldWrapper>
                            <InputFieldWrapper label="Payment Gateway Title" required={true}>
                                <Controller name='PaymentGatewayTitle' control={YocoControl} render={({ field }) => (
                                    <TextField disabled={disabled} {...field} fullWidth error={!!Yocoerrors.PaymentGatewayTitle} variant="outlined" size="small" sx={{ mb: 2 }} helperText={Yocoerrors?.PaymentGatewayTitle?.message ?? ""} />
                                )} />
                            </InputFieldWrapper>
                            <InputFieldWrapper label="Script" required={true}>
                                <Controller name='yoco_script' control={YocoControl} render={({ field }) => (
                                    <TextField disabled={disabled} {...field} fullWidth error={!!Yocoerrors.yoco_script} variant="outlined" size="small" sx={{ mb: 2 }} helperText={Yocoerrors?.yoco_script?.message ?? ""} />
                                )} />
                            </InputFieldWrapper>
                            <WebButton isLoading={loading.yoco} type="submit" variant='contained' disabled={loading.yoco || disabled} sx={{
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
                setYocoStatus(!yocoStatus)
                setOpen(false)
            }} />
        </Grid>
    );
};
export default YocoCard;
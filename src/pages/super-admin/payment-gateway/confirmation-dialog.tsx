import { Box, DialogActions } from '@mui/material'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import React from 'react'
import WebButton from 'src/componets/Button'
import { H6 } from 'src/componets/typography'

const ConfirmationDialog = ({ open, handleClose, handleSave }: { open: boolean, handleClose: () => void, handleSave: () => void }) => {
    return (
        <Dialog
            open={open}
            onClose={handleClose}
            aria-labelledby="confirmation-dialog-title"
            aria-describedby="confirmation-dialog-description"
        >
            <DialogContent>
                <Box display={"flex"} gap={2} alignItems={"flex-start"}>
                    <Box>
                        <H6 id="confirmation-dialog-description" sx={{ textAlign: "center" }}>
                            Are You sure you want disable this Payment Gateway?
                        </H6>
                    </Box>
                </Box>
            </DialogContent>
            <DialogActions>
                <WebButton sx={{ border: '1px solid red' }} onClick={handleClose} fontColor='red' autoFocus>No</WebButton>
                <WebButton sx={{ background: 'black', ":hover": { background: 'lightgrey' } }} onClick={() => handleSave()}>
                    Yes
                </WebButton>
            </DialogActions>
        </Dialog>
    )
}

export default ConfirmationDialog
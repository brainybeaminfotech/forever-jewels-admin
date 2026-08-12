import React from 'react';
import { Dialog, DialogTitle, DialogContent, Box } from '@mui/material';

const EmailPreviewModal = ({ open, onClose, htmlContent }: any) => {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
        >
            <DialogTitle>Email Preview</DialogTitle>
                <DialogContent dividers sx={{ p: 2, display: 'flex', justifyContent: 'center', maxHeight: '80vh', overflowY: 'auto' }}>
                <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center',  p: 3, borderRadius: 1 }}>
                    <Box
                        sx={{
                            width: '100%',
                            maxWidth: '100%',
                            p: { xs: 1, sm: 2 },
                            boxShadow: 2,
                            borderRadius: 1,
                                overflowY: 'auto',
                                maxHeight: '75vh'
                        }}
                    >
                        <div
                            dangerouslySetInnerHTML={{ __html: `<div class="email-preview-inner">${htmlContent}</div><style>.email-preview-inner img{display:block;margin:0 auto!important} .email-preview-inner{margin:0 auto;text-align:left!important} .email-preview-inner table{max-width:100%!important;width:100%!important} </style>` }}
                        />
                    </Box>
                </Box>
            </DialogContent>
        </Dialog>
    );
};

export default EmailPreviewModal;

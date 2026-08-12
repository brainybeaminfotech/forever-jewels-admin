// ConfigUploadDialog.tsx
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Box, TextField
} from '@mui/material';
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper';
import React from 'react';
import SingleFileUpload from '../Form-Elements/file-upload/singlefileupload';
import WebButton from 'src/componets/Button';

const ConfigUploadDialog = ({
    onChange,
    open,
    onClose,
    onSubmit,
    configKey,
    setConfigKey,
    selectedFile,
    editFile,
    showErrors,
    loading
}: any) => {
    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>Enter Config File Details</DialogTitle>
            <form onSubmit={onSubmit}>
                <DialogContent>
                    <Box mt={2} display="flex" flexDirection="column" gap={2}>
                        <InputFieldWrapper label="Enter Configurator Key">
                            <TextField
                                size="small"
                                fullWidth
                                value={configKey}
                                onChange={(e) => setConfigKey(e.target.value)}
                                error={showErrors && !configKey}
                                helperText={showErrors && !configKey ? "Config key is required" : ""}
                            />
                        </InputFieldWrapper>
                        <InputFieldWrapper label="Upload Config File">
                            <SingleFileUpload
                                onDrop={onChange}
                                setImageShow={onChange}
                                imageFile={editFile}
                                imageShow={selectedFile}
                                required={true}
                                errorLabel={"File"}
                                error={showErrors ? "File is required" : undefined}
                                removeimage={"1"} />
                        </InputFieldWrapper>
                    </Box>
                </DialogContent>

                <DialogActions>
                    <WebButton
                        onClick={onClose}
                        variant="outlined"
                        color="secondary"
                        fontColor='black'
                        sx={{ textTransform: 'capitalize', px: 2, borderRadius: '4px' }}
                    >
                        Cancel
                    </WebButton>
                    <WebButton
                        type="submit"
                        variant="contained"
                        color="primary"
                        isLoading={loading}
                        disabled={loading}
                        sx={{ textTransform: 'capitalize', px: 2, borderRadius: '4px' }}
                    >
                        Save
                    </WebButton>
                </DialogActions>
            </form>
        </Dialog>
    );
};

export default ConfigUploadDialog;

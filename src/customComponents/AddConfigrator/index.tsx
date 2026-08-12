import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    TextField,
} from '@mui/material';
import React, { useEffect } from 'react';
import SingleImageUpload from 'src/customComponents/Form-Elements/file-upload/single-image-ulpoad-2.0';
import { InputFieldWrapper } from '../Form-Elements/inputField/input-field-wrapper';
import { useForm, Controller, FormProvider } from 'react-hook-form';
import WebButton from 'src/componets/Button';
import { COLORS } from 'src/componets/consts';
import { Label12SemiBold } from 'src/componets/typography';
import { imageMsg } from 'src/data/enum';

const AddConfigurator = ({ open, onClose, onSave, isLoading, initialData = {}, disabled, isAdd }: any) => {
    const methods = useForm();

    const {
        control,
        handleSubmit,
        reset,
        setValue,
        formState: { errors },
    } = methods;

    useEffect(() => {
        if (initialData && Object.keys(initialData).length > 0) {
            reset({
                name: initialData.name,
                key: initialData.key,
                image: initialData.image_path,
                description: initialData.description,
                link: initialData.link
            })
        }
    }, [initialData])

    const handleClose = () => {
        reset({
            name: "",
            key: "",
            image: "",
            description: "",
            link: "",
        });
        onClose();
    };

    useEffect(() =>{
    if(!open){
        reset({
            name: "",
            key: "",
            image: "",
            description: "",
            link: "",
        });
        }
      
    },[open])

    const handleFormSubmit = (data: any) => {
        onSave(data);
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
            <DialogTitle>Enter Details</DialogTitle>
            <FormProvider {...methods}>
                <form onSubmit={handleSubmit(handleFormSubmit)}>
                    <DialogContent>
                        <Box mt={2} display="flex" flexDirection="column" gap={2}>

                            <InputFieldWrapper label="Key">
                                <Controller
                                    name="key"
                                    control={control}
                                    rules={{ required: 'Key is required' }}
                                    render={({ field }) => (
                                        <TextField
                                            disabled={disabled}
                                            {...field}
                                            size="small"
                                            variant="outlined"
                                            fullWidth
                                            error={!!errors.key}
                                            helperText={errors.key ? String(errors.key.message) : ''}
                                        />
                                    )}
                                />
                            </InputFieldWrapper>

                            <Box display={"flex"} gap={2}>
                                <InputFieldWrapper label="Name">
                                    <Controller
                                        name="name"
                                        control={control}
                                        rules={{ required: 'Name is required' }}
                                        render={({ field }) => (
                                            <TextField
                                                disabled={disabled}
                                                {...field}
                                                size="small"
                                                variant="outlined"
                                                fullWidth
                                                error={!!errors.name}
                                                helperText={errors.name ? String(errors.name.message) : ''}
                                            />
                                        )}
                                    />
                                </InputFieldWrapper>
                                <InputFieldWrapper label="Link">
                                    <Controller
                                        name="link"
                                        control={control}
                                        rules={{ required: 'Link is required' }}
                                        render={({ field }) => (
                                            <TextField
                                                disabled={disabled}
                                                {...field}
                                                size="small"
                                                variant="outlined"
                                                fullWidth
                                                error={!!errors.link}
                                                helperText={errors.link ? String(errors.link.message) : ''}
                                            />
                                        )}
                                    />
                                </InputFieldWrapper>
                            </Box>

                            <InputFieldWrapper label="Description">
                                <Controller
                                    name="description"
                                    control={control}
                                    render={({ field }) => (
                                        <TextField
                                            {...field}
                                            disabled={disabled}
                                            size="small"
                                            variant="outlined"
                                            fullWidth
                                            multiline
                                            rows={4}
                                            error={!!errors.description}
                                            helperText={errors.description ? String(errors.description.message) : ''}
                                        />
                                    )}
                                />
                            </InputFieldWrapper>

                            <InputFieldWrapper label="">
                             <Label12SemiBold sx={{mb:1}}>
                                             Image <span style={{ color: 'red' }}> *</span>
                                            <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                                            ({`${imageMsg}: 400 x 400`})
                                            </span>
                            </Label12SemiBold>
                                <Controller
                                    name="image"
                                    control={control}
                                    rules={{ required: 'Please Upload Image' }}
                                    render={({ field }) => (
                                        <SingleImageUpload
                                            isDisabled={disabled}
                                            {...field}
                                            onChange={(file: File) => setValue('image', file)}
                                            onDrop={(file: any) => field.onChange(file)}
                                            setImageShow={(e: any) => field.onChange(e)}
                                            imageFile={typeof field.value === "string" ? field.value : null}
                                            imageShow={field.value}
                                            error={errors.image?.message}
                                            required={true}
                                            removeimage={"1"}
                                        />
                                    )}
                                />
                            </InputFieldWrapper>
                        </Box>
                    </DialogContent>

                    <DialogActions>
                        <WebButton
                            fontColor={COLORS.red}
                            onClick={handleClose}>
                            Cancel
                        </WebButton>
                        <WebButton
                            variant="contained"
                            fontColor={COLORS.white}
                            type="submit"
                            isLoading={isLoading}
                            disabled={isLoading || disabled}
                        >
                            Save
                        </WebButton>
                    </DialogActions>
                </form>
            </FormProvider>
        </Dialog>
    );
};

export default AddConfigurator;

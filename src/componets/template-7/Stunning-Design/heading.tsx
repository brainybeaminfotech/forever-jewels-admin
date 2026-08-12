import React, { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import {
    TextField,
    Button,
    Grid,
    Box,
    FormHelperText,
    FormControl,
    FormControlLabel,
    Switch,
    IconButton,
    Typography,
} from "@mui/material";
import { Label14Medium } from "src/componets/typography";
import { appErrors, FIELD_REQUIRED } from "src/AppConstants";
import WebButton from "src/componets/Button";
import { TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES, TEMPLATE_SEVEN_ATTRACTIVE_GET, TEMPLATE_SEVEN_STUNNING_HEADING_GET, TEMPLATE_SEVEN_STUNNING_HEADING_POST } from "src/services/AdminServices";
import { ICommonPagination } from "src/data/interface";
import toast from "react-hot-toast";
import { Icon } from "@iconify/react";
import SingleImageUpload from "src/customComponents/Form-Elements/file-upload/single-image-upload";
import { getWebSetting } from "src/utils/helper";
import DeleteDataModel from "src/customComponents/delete-model";
import Editor from "src/@core/components/custom-ckeditor";
import { useRouter } from "next/router";
import { usePermissions } from "src/customComponents/IsDisabled";
const ProductHeading = () => {
    const webSetting = getWebSetting();

    const [selectedValue, setSelectedValue] = useState<any>();
    const [isLoader, setIsLoader] = useState(false)
    const [showModel, setShowModel] = useState(false)
    const [id, setId] = useState('')
    const [description, setDescription] = useState('');
    const router = useRouter()
    const currentpath = router.pathname
    const { isDisabledAdd, isDisabledEdit, isDisabledDel } = usePermissions(currentpath)
    const {
        control,
        handleSubmit,
        setValue,
        reset,
        formState: { errors },
    } = useForm({
        defaultValues: {
            heading: "",
            sub_heading: "",
            description: ''
        },
    });
    const { control: controlCategories, handleSubmit: onSubmitCategories, setValue: setValueCategory, formState: { errors: CategoriesErrors } } = useForm({
        defaultValues: {
            sort_order: "",
            id: '',
            title: '',
            image: ''

        },

    })
    const getStunningHeading = async (mbPagination: ICommonPagination) => {
        try {
            const data = await TEMPLATE_SEVEN_STUNNING_HEADING_GET(mbPagination);
            if (data.code === 200 || data.code === '200') {
                const obj = data.data[0]
                setValue('heading', obj?.title)
                setValue('sub_heading', obj?.sub_title)
                setDescription(obj?.description)
            } else {
                toast.error(data?.message);
            }
        } catch (error: any) {
            toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    };

    useEffect(() => {
        getStunningHeading({ no_pagination: 1 })
    }, [])
    const onSubmit = async (data: { heading: string; sub_heading: string }) => {
        setIsLoader(true)
       
        const payload: any = {
            title: data?.heading || "",
            sub_title: data?.sub_heading,
            description: description
        }
        try {
            const data = await TEMPLATE_SEVEN_STUNNING_HEADING_POST(payload)
            if (data.code === 200 || data.code === "200") {
                getStunningHeading({ no_pagination: 1 })
                toast.success(data.message)
            } else {
                toast.error(data.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        } finally {
            setIsLoader(false)
        }

        return false
    };

    const handleEditorChange = (value: any) => {
        setDescription(value);
    };

    return (
        <Box
            component="form"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            sx={{ flexGrow: 1, maxWidth: '100%' }}
        >
            {selectedValue?.id && (
                <Box sx={{ display: 'flex', justifyContent: 'end', alignItems: 'center' }}>
                    <FormControlLabel
                        sx={{ mt: 4 }}
                        control={
                            <Switch
                                checked={selectedValue?.is_active}
                                onChange={(e, check) => {
                                    setSelectedValue((prev: any) => ({
                                        ...prev,
                                        is_active: check,
                                    }));
                                }}
                                size="medium"
                                color="primary"
                            />
                        }
                        label="Active / Inactive"
                    />
                </Box>
            )}
            <Box
                sx={{
                    borderRadius: 2,
                    padding: 4,
                    mt: 4,
                }}
            >
                <Typography
                    variant="h6"
                    sx={{
                        fontWeight: 600,
                        mb: 3,
                        color: "#161616",
                        borderBottom: "2px solid #E0E0E0",
                        pb: 1
                    }}
                >
                    Heading Section
                </Typography>

                <Grid
                    container
                    rowSpacing={3}
                    columnSpacing={{ xs: 2, sm: 3, md: 4 }}
                    justifyContent="center"
                >
                    {/* Heading */}
                    <Grid item xs={12} sm={6}>
                        <Label14Medium sx={{ color: "#161616", mb: 1 }}>
                            Heading<span style={{ color: "red" }}> *</span>
                        </Label14Medium>
                        <FormControl fullWidth>
                            <Controller
                                name="heading"
                                control={control}
                                rules={{ required: true }}
                                render={({ field }: any) => (
                                    <TextField
                                        disabled={isDisabledAdd}
                                        fullWidth
                                        size="small"
                                        error={Boolean(errors.heading)}
                                        {...field}
                                    />
                                )}
                            />
                            {errors.heading && (
                                <FormHelperText sx={{ color: "error.main" }}>
                                    {FIELD_REQUIRED}
                                </FormHelperText>
                            )}
                        </FormControl>
                    </Grid>

                    {/* Sub Heading */}
                    <Grid item xs={12} sm={6}>
                        <Label14Medium sx={{ color: "#161616", mb: 1 }}>
                            Sub Heading<span style={{ color: "red" }}> *</span>
                        </Label14Medium>
                        <FormControl fullWidth>
                            <Controller
                                name="sub_heading"
                                control={control}
                                rules={{ required: true }}
                                render={({ field }: any) => (
                                    <TextField
                                        fullWidth
                                        disabled={isDisabledAdd}
                                        size="small"
                                        error={Boolean(errors.sub_heading)}
                                        {...field}
                                    />
                                )}
                            />
                            {errors.sub_heading && (
                                <FormHelperText sx={{ color: "error.main" }}>
                                    {FIELD_REQUIRED}
                                </FormHelperText>
                            )}
                        </FormControl>
                    </Grid>
                    <Grid item xs={12} mt={4}>
                        <Box sx={{ mb: 2 }}>
                            <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Description
                                <span style={{ color: 'red' }}> *</span>
                            </Typography>
                            <Editor

                                disabled={isDisabledAdd}
                                onChange={(value: any) => {
                                    handleEditorChange(value)
                                }}
                                value={description || ""}
                                label={"Description"}
                            />
                        </Box>
                    </Grid>

                    {/* Submit Button */}
                    <Grid item xs={12}>
                        <Box display="flex" justifyContent="flex-end" mt={2}>
                            <WebButton isLoading={isLoader}

                                disabled={isDisabledAdd}
                                type='submit' variant='contained'
                            >
                                <span style={{ marginLeft: '4px', fontSize: '14px !important' }}></span>
                                {selectedValue?.id ? 'Save' : 'Submit'}
                            </WebButton>
                        </Box>
                    </Grid>
                </Grid>
            </Box>


        </Box>

    );
};

export default ProductHeading;

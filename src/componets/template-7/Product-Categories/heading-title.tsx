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
import { TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES, TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_ADD, TEMPLATE_SEVEN_ATTRACTIVE_GET, TEMPLATE_SEVEN_ATTRACTIVE_POST } from "src/services/AdminServices";
import { ICommonPagination } from "src/data/interface";
import toast from "react-hot-toast";
import { Icon } from "@iconify/react";
import SingleImageUpload from "src/customComponents/Form-Elements/file-upload/single-image-upload";
import { getWebSetting } from "src/utils/helper";
import DeleteDataModel from "src/customComponents/delete-model";
import { usePermissions } from "src/customComponents/IsDisabled";
import { useRouter } from "next/router";

const HeadingTitle = () => {
    const webSetting = getWebSetting();
    const router = useRouter()
    const currentpath = router.pathname
    const { isDisabledAdd, isDisabledEdit, isDisabledDel } = usePermissions(currentpath)

    const [selectedValue, setSelectedValue] = useState<any>();
    const [bannerSectionValue, setBannerSectionValue] = useState([
        {
            id: '',
            title: '',
            sub_title: '',
            button_label: '',
            link: '',
            imageFile: '',
            getImageShow: '',
            removeImage: '0',
            is_active: false,
            button_color: '#000000',
            button_text_color: '#000000',
            sort_order: '',
            is_button_transparent: false,
            button_hover_color: '#000000',
            button_text_hover_color: '#000000',
        }
    ])
    const [showModel, setShowModel] = useState(false)
    const [id, setId] = useState('')
    const [isLoader, setIsLoader] = useState(false)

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

    const getAllAttractiveJewels = async (mbPagination: ICommonPagination) => {
        try {
            const data = await TEMPLATE_SEVEN_ATTRACTIVE_GET(mbPagination);
            if (data.code === 200 || data.code === '200') {
                const obj = data.data[0]
                setValue('heading', obj?.title)
                setValue('sub_heading', obj?.sub_title)
            } else {
                toast.error(data?.message);
            }
        } catch (error: any) {
            toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    };
    const getAllCategories = async (mbPagination: ICommonPagination) => {

        try {

            const data = await TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES(mbPagination)
            if (data.code === 200 || data.code === "200") {
                const finalData: any[] = []

                data?.data.map((item: any, index: any) => {
                    const data = {
                        id: item?.id,
                        title: item?.title,
                        sub_title: item?.sub_title,
                        link: item?.link,
                        sub_heading: item?.link,
                        button_label: item?.button_name,
                        description: item?.content,
                        getImageShow: item?.image_path,
                        sort_order: item?.sort_order,
                        is_active: item?.is_active === "1" ? true : false,
                        button_color: item?.button_color ? item?.button_color : '#000000',
                        button_text_color: item?.button_text_color ? item?.button_text_color : '#000000',
                        is_button_transparent: item?.is_button_transparent === "1" ? true : false,
                        button_hover_color: item?.button_hover_color ? item?.button_hover_color : '#000000',
                        button_text_hover_color: item?.button_hover_text_color ? item?.button_hover_text_color : '#000000',
                    }
                    finalData?.push(data)
                })

                setId(data?.data[0]?.id)
                setSelectedValue({
                    id: data?.data[0]?.id,
                    title: data?.data[0]?.title,
                    sub_title: data?.data[0]?.sub_title,
                    link: data?.data[0]?.link,
                    button_label: data?.data[0]?.button_name === "undefined" ? '' : data?.data[0]?.button_name,
                    getImageShow: data?.data[0]?.bg_image_path,
                    is_active: data?.data[0]?.is_active === "1" ? true : false,
                    button_color: data?.data[0]?.button_color === "undefined" ? '#000' : data?.data[0]?.button_color,
                    button_text_color: data?.data[0]?.button_text_color === "undefined" ? '#000' : data?.data[0]?.button_text_color,
                    sort_order: data?.data[0]?.sort_order ? data?.data[0]?.sort_order : '',
                    is_button_transparent: data?.data[0]?.is_button_transparent === "1" ? true : false,
                    button_hover_color: data?.data[0]?.button_hover_color === "undefined" ? '#000' : data?.data[0]?.button_hover_color,
                    button_text_hover_color: data?.data[0]?.button_hover_text_color === "undefined" ? '#000' : data?.data[0]?.button_hover_text_color,
                })
                setBannerSectionValue(finalData)
            } else {
                return toast.error(data.message);
            }
        } catch (error: any) {

        }
    }

    useEffect(() => {
        getAllCategories({ no_pagination: 1 })
    }, [])
    useEffect(() => {
        getAllAttractiveJewels({ no_pagination: 1 })
    }, [])
    const onSubmit = async (data: { heading: string; sub_heading: string }) => {
        setIsLoader(true)
        const payload = {
            title: data?.heading || "",
            sub_title: data?.sub_heading
        }
        try {
            const data = await TEMPLATE_SEVEN_ATTRACTIVE_POST(payload)
            if (data.code === 200 || data.code === "200") {
                getAllAttractiveJewels({ no_pagination: 1 })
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


    return (
        <Box
            component="form"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            sx={{ flexGrow: 1, maxWidth: '100%' }}
        >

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
                                        disabled={isDisabledAdd}
                                        fullWidth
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

                    {/* Submit Button */}
                    <Grid item xs={12}>
                        <Box sx={{ display: ' flex', justifyContent: 'end', mt: 4 }}>
                            <WebButton isLoading={isLoader} disabled={isDisabledAdd}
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

export default HeadingTitle;

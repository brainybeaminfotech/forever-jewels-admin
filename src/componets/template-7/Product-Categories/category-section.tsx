import { Icon } from "@iconify/react";
import { Box, FormControl, FormControlLabel, FormHelperText, Grid, IconButton, Switch, TextField, Typography } from "@mui/material";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { appErrors, FIELD_REQUIRED } from "src/AppConstants";
import WebButton from "src/componets/Button";
import { Label14Medium } from "src/componets/typography";
import DeleteDataModel from "src/customComponents/delete-model";
import SingleImageUpload from "src/customComponents/Form-Elements/file-upload/single-image-upload";
import TccSelect from "src/customComponents/Form-Elements/select";
import { usePermissions } from "src/customComponents/IsDisabled";
import { imageMsg } from "src/data/enum";
import { ICommonPagination } from "src/data/interface";
import { ADD_PRODUCT_DROPDOWN_LIST_TEMP_6, ADD_PRODUCT_DROPDOWN_LIST_TEMP_7, TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES, TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_ADD, TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_DEL, TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_EDIT, TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_PATCH } from "src/services/AdminServices";
import { getWebSetting } from "src/utils/helper";
const CategorySection = () => {
    const webSetting = getWebSetting();

    const [selectedValue, setSelectedValue] = useState<any>();
    const [isLoader, setIsLoader] = useState(false)
    const [isAddOrDeleteMode, setIsAddOrDeleteMode] = useState(false)
    const [bannerSectionValue, setBannerSectionValue] = useState([
        {
            id: '',
            title: '',
            sub_title: '',
            category_id: '',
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
            id_categories: ''
        }
    ])
    const [showModel, setShowModel] = useState(false)
    const [id, setId] = useState('')
    const router = useRouter()
    const currentpath = router.pathname
    const { isDisabledAdd, isDisabledEdit, isDisabledDel } = usePermissions(currentpath)
    const [stateValue, setStateValue] = useState({
        styleData: [],
        categoryData: [],
        collectionData: []
    })
    const {
        control,
        handleSubmit,
        setValue,
        reset,
        formState: { errors },
    } = useForm({
        defaultValues: {
            image: "",
            title: "",
            sort_order: '',
            link: '',
            category_id: ''
        },
    });

    // dropdown for category
    const dropDownDataApi = async () => {
        try {
            const data = await ADD_PRODUCT_DROPDOWN_LIST_TEMP_7()
            if (data.code === 200 || data.code === '200') {
                setStateValue(prevState => ({
                    ...prevState,
                    styleData: data.data.setting_type_list,
                    categoryData: data.data.categoryList,
                    collectionData: data.data.collection
                }))
            } else {
                return toast.error(data.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)

        }

        return false
    }

    useEffect(() => {
        dropDownDataApi()
    }, [])
    const addCategories = async (data: any) => {
        setIsLoader(true)
        const formData = new FormData()
        formData.append('title_image', selectedValue?.imageFile || "")
        formData.append("title", data?.title || '')
        formData.append("sort_order", data?.sort_order || '')
        formData.append("link", data?.link || '')
        formData.append('id_categories', data?.category_id)
        try {

            const response = await TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_ADD(formData)
            if (response?.code === 200 || response?.code === '200') {
                getAllCategories({ no_pagination: 1 })
                setIsAddOrDeleteMode(true)
                toast.success(response?.message)
            }
            else {
                toast.error(response?.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }
        finally {
            setIsLoader(false)
        }

    }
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
                        category_id: item?.id_categories,
                        description: item?.description,
                        getImageShow: item?.title_image_path,
                        sort_order: item?.sort_order,
                        is_active: item?.is_active === "1" ? true : false,
                        button_color: item?.button_color ? item?.button_color : '#000000',
                        button_text_color: item?.button_text_color ? item?.button_text_color : '#000000',
                        is_button_transparent: item?.is_button_transparent === "1" ? true : false,
                        button_hover_color: item?.button_hover_color ? item?.button_hover_color : '#000000',
                        button_text_hover_color: item?.button_text_hover_color ? item?.button_text_hover_color : '#000000',
                    }
                    finalData?.push(data)
                })

                setId(data?.data[0]?.id)

                if (isAddOrDeleteMode) {
                    setSelectedValue({
                        id: data?.data[0]?.id,
                        title: data?.data[0]?.title,
                        sub_title: data?.data[0]?.sub_title,
                        link: data?.data[0]?.link === "undefined" ? '' : data?.data[0]?.link,
                        button_label: data?.data[0]?.button_name === "undefined" ? '' : data?.data[0]?.button_name,
                        getImageShow: data?.data[0]?.title_image_path,
                        is_active: data?.data[0]?.is_active === "1" ? true : false,
                        button_color: data?.data[0]?.button_color === "undefined" ? '#000' : data?.data[0]?.button_color,
                        button_text_color: data?.data[0]?.button_text_color === "undefined" ? '#000' : data?.data[0]?.button_text_color,
                        sort_order: data?.data[0]?.sort_order ? data?.data[0]?.sort_order : '',
                        is_button_transparent: data?.data[0]?.is_button_transparent === "1" ? true : false,
                        button_hover_color: data?.data[0]?.button_hover_color === "undefined" ? '#000' : data?.data[0]?.button_hover_color,
                        button_text_hover_color: data?.data[0]?.button_text_hover_color === "undefined" ? '#000' : data?.data[0]?.button_text_hover_color,
                    })
                    setValue("title", data?.data[0]?.title)
                    setValue('sort_order', data?.data[0]?.sort_order)
                    setValue('category_id', data?.data[0]?.id_categories)
                    setValue('link', data?.data[0]?.link)
                }
                setBannerSectionValue(finalData)
            } else {
                return toast.error(data.message);
            }
        } catch (error: any) {
            toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }
    }
    useEffect(() => {
        getAllCategories({ no_pagination: 1 })
    }, [])
    const deleteCategoryApi = async () => {

        try {
            const response = await TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_DEL(id)
            if (response?.code === 200 || response?.code === '200') {
                toast.success(response?.message)
                setIsAddOrDeleteMode(true)
                setShowModel(!showModel)
                setSelectedValue({})
                getAllCategories({ no_pagination: 1 })

            }
            else {
                toast.error(response?.error)
            }
        } catch (error: any) {
            toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }
    }
    useEffect(() => {
        if (selectedValue?.sort_order === '' || selectedValue === undefined) {
            setValue("title", bannerSectionValue[0]?.title)
            setValue("sort_order", bannerSectionValue[0]?.sort_order)
            setValue("link", bannerSectionValue[0]?.link)
            setValue('category_id', bannerSectionValue[0]?.category_id)
            setSelectedValue({
                id: bannerSectionValue[0]?.id,
                title: bannerSectionValue[0]?.title,
                sub_title: bannerSectionValue[0]?.sub_title,
                button_label: bannerSectionValue[0]?.button_label === "undefined" ? '' : bannerSectionValue[0]?.button_label,
                category_id: bannerSectionValue[0]?.category_id,
                link: bannerSectionValue[0]?.link === "undefined" ? '' : bannerSectionValue[0]?.link,
                imageFile: bannerSectionValue[0]?.imageFile,
                getImageShow: bannerSectionValue[0]?.getImageShow,
                removeImage: '0',
                is_active: bannerSectionValue[0]?.is_active,
                button_color: bannerSectionValue[0]?.button_color === "undefined" ? '#000000' : bannerSectionValue[0]?.button_color,
                button_text_color: bannerSectionValue[0]?.button_text_color === "undefined" ? '#000000' : bannerSectionValue[0]?.button_text_color,
                sort_order: bannerSectionValue[0]?.sort_order,
                is_button_transparent: false,
                button_hover_color: bannerSectionValue[0]?.button_hover_color === "undefined" ? '#000000' : bannerSectionValue[0]?.button_hover_color,
                button_text_hover_color: bannerSectionValue[0]?.button_text_hover_color === "undefined" ? '#000000' : bannerSectionValue[0]?.button_text_hover_color,
            })
        }
    }, [bannerSectionValue, selectedValue])
    const editCategories = async (data: any) => {
        setIsLoader(true)
        const formData = new FormData()
        formData.append('title_image', selectedValue?.imageFile || "")
        formData.append("title", data?.title)
        formData.append("sort_order", data?.sort_order)
        formData.append("link", data?.link)
        formData.append('id_categories', data?.category_id)
        try {
            const response = await TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_EDIT(formData, id)
            if (response.code === 200 || response.code === '200') {
                getAllCategories({ no_pagination: 1 })
                toast.success(response?.message)

            }
            else {
                toast.error(response?.message)
            }

        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        } finally {
            setIsLoader(false)
        }

        return false

    }
    const onSubmit = (data: any) => {
        if (selectedValue?.id) {
            editCategories(data)
        } else {
            addCategories(data)
        }
    }
    const activeStatusDataApi = async (checked: boolean) => {
        const payload = {
            "is_active": checked ? '1' : '0',
        }
        try {
            const datas = await TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_PATCH(payload, id)
            if (datas.code === 200 || datas.code === "200") {
                toast.success("Successfully updated")
                getAllCategories({ no_pagination: 1 })

                return true
            } else {
            }
        } catch (error) {
            return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }
    }

    return (
        <>
            {/*  category section */}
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
                    Category Section
                </Typography>
                <form onSubmit={handleSubmit(onSubmit)}>
                    {selectedValue?.id &&
                        <Box sx={{ display: 'flex', justifyContent: 'end', alignItems: 'center' }}>
                            <FormControlLabel sx={{ mt: 4 }} control={<Switch

                                disabled={isDisabledEdit}
                                checked={selectedValue?.is_active} onChange={(e, check) => {
                                    activeStatusDataApi(check)
                                    setSelectedValue((prev: any) => ({
                                        ...prev,
                                        is_active: check
                                    }))
                                }} size="medium" color='primary' />} label='Active / Inactive' />
                        </Box>
                    }
                    <Grid container spacing={4}>
                        {/* Left Side: Image Upload and Thumbnails */}
                        <Grid item xs={12} md={6}>
                            {/* Image Upload */}
                            <Box>
                                {selectedValue?.imageFile || selectedValue?.getImageShow ? (
                                    <Box position="relative">
                                        <img
                                            src={
                                                selectedValue?.imageFile
                                                    ? URL.createObjectURL(selectedValue?.imageFile)
                                                    : `${webSetting?.image_base_url}${selectedValue?.getImageShow}`
                                            }
                                            style={{
                                                width: "100%",
                                                height: "400px",
                                                objectFit: "cover",
                                                display: "block",
                                            }}
                                        />
                                        <IconButton
                                            disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                            onClick={() =>
                                                setSelectedValue((prev: any) => ({
                                                    ...prev,
                                                    imageFile: "",
                                                    getImageShow: "",
                                                }))
                                            }
                                            sx={{
                                                position: "absolute",
                                                top: 10,
                                                right: 10,
                                                backgroundColor: "#fff",
                                                border: "1px solid #ddd",
                                                borderRadius: "50%",
                                                width: 40,
                                                height: 40,
                                                boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                                            }}
                                        >
                                            <Icon icon="tabler:trash" fontSize="1rem" color="#B00101" />
                                        </IconButton>
                                    </Box>
                                ) : (
                                    <FormControl fullWidth sx={{ mb: 4 }}>
                                        <Label14Medium sx={{ color: '#161616' }}>Upload Image
                                               <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                                                    ({`${imageMsg}: 400 x 400`})
                                                </span>
                                            <span style={{ color: 'red' }}> *</span>
                                        </Label14Medium>
                                        <Controller
                                            name='image'
                                            control={control}
                                            rules={{ required: true }}
                                            render={({ field }: any) => (
                                                <SingleImageUpload
                                                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}

                                                    onDrop={(file: any) => {
                                                        setSelectedValue((prev: any) => ({
                                                            ...prev,
                                                            imageFile: file,
                                                        }))
                                                    }}
                                                    removeimage={!selectedValue?.imageFile ? 1 : 0}
                                                    error={errors.image && errors.image}
                                                    required={false}
                                                />
                                            )}
                                        />
                                    </FormControl>

                                )}
                            </Box>

                            {/* Thumbnail List */}
                            <Box display="flex" gap={2} flexWrap="wrap" mt={4}>
                                {bannerSectionValue?.map((t: any) => (
                                    <Box
                                        key={t.id}
                                        sx={{
                                            border: t?.id === selectedValue?.id ? "3px solid rgb(194, 194, 194)" : "",
                                            position: "relative",
                                            width: '200px',
                                            height: '90px',
                                        }}
                                    >
                                        <img
                                            src={
                                                t?.imageFile
                                                    ? URL.createObjectURL(t?.imageFile)
                                                    : `${webSetting?.image_base_url}${t.getImageShow}`
                                            }
                                            alt="template"
                                            style={{
                                                width: "100%",
                                                height: "100%",
                                                objectFit: "cover",
                                                cursor: "pointer",
                                            }}
                                            onClick={() => {
                                                setIsAddOrDeleteMode(false)
                                                const findObject = bannerSectionValue.find((item: any) => item?.id === t?.id);
                                                if (!findObject) return;
                                                setValue("title", findObject?.title);
                                                setValue("sort_order", findObject?.sort_order || "");
                                                setValue("link", findObject?.link);
                                                setValue('category_id', findObject?.category_id || "")
                                                setSelectedValue({
                                                    ...findObject,
                                                    imageFile: findObject?.imageFile,
                                                    getImageShow: findObject?.getImageShow,
                                                    removeImage: "0",
                                                    is_active: findObject?.is_active === undefined ? '' : findObject?.is_active,
                                                    button_color: findObject?.button_color ?? "#000000",
                                                    button_text_color: findObject?.button_text_color ?? "#000000",
                                                    button_hover_color: findObject?.button_hover_color ?? "#000000",
                                                    button_text_hover_color: findObject?.button_text_hover_color ?? "#000000",

                                                });
                                                setId(t?.id);
                                            }}
                                        />
                                        <IconButton
                                            disabled={isDisabledDel}
                                            onClick={() => {
                                                setId(t?.id);
                                                setShowModel(!showModel);
                                            }}
                                            sx={{
                                                position: "absolute",
                                                top: "-10px",
                                                right: "-5px",
                                                backgroundColor: "#fff",
                                                border: "1px solid #ddd",
                                                borderRadius: "50%",
                                                width: "26px",
                                                height: "26px",
                                                boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                                            }}
                                        >
                                            <Icon icon="tabler:x" fontSize="2rem" color="#B00101" />
                                        </IconButton>
                                    </Box>
                                ))}
                                {bannerSectionValue.length !== 0 && (
                                    <Box sx={{ background: "#E8E8E8" }}>
                                        <Box
                                            sx={{
                                                display: "flex",
                                                justifyContent: "center",
                                                alignItems: "center",
                                                width: "200px",
                                                height: "90px",
                                                cursor: "pointer",
                                            }}
                                            onClick={() => {
                                                reset({ title: "", sort_order: "", image: "" });
                                                setSelectedValue({});
                                            }}
                                        >
                                            <Icon icon="tabler:plus" fontSize="1.8rem" color="#BEBEBE" />
                                        </Box>
                                    </Box>
                                )}
                            </Box>
                        </Grid>

                        {/* Right Side: Fields */}
                        <Grid item xs={12} md={6}>
                            <Grid container spacing={3}>
                                {/* Sort Order */}
                                <Grid item xs={12} sm={4}>
                                    <Label14Medium sx={{ color: "#161616" }}>
                                        Sort Order<span style={{ color: "red" }}> *</span>
                                    </Label14Medium>
                                    <FormControl fullWidth>
                                        <Controller
                                            name="sort_order"
                                            control={control}
                                            rules={{ required: true }}
                                            render={({ field }: any) => (
                                                <TextField
                                                    type="number"
                                                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                    fullWidth
                                                    size="small"
                                                    value={selectedValue?.sort_order || ""}
                                                    onChange={(event: any) =>
                                                        setSelectedValue((prev: any) => ({
                                                            ...prev,
                                                            sort_order: event.target.value,
                                                        }))
                                                    }
                                                    error={Boolean(errors.sort_order)}
                                                    {...field}
                                                />
                                            )}
                                        />
                                        {errors.sort_order && (
                                            <FormHelperText sx={{ color: "error.main" }}>
                                                Sort order is required
                                            </FormHelperText>
                                        )}
                                    </FormControl>
                                </Grid>

                                {/* Title */}
                                <Grid item xs={12} sm={8}>
                                    <Label14Medium sx={{ color: "#161616" }}>
                                        Title<span style={{ color: "red" }}> *</span>
                                    </Label14Medium>
                                    <FormControl fullWidth>
                                        <Controller
                                            name="title"
                                            control={control}
                                            rules={{ required: true }}
                                            render={({ field }: any) => (
                                                <TextField
                                                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                    fullWidth
                                                    size="small"
                                                    value={selectedValue?.title || ""}
                                                    onChange={(event: any) =>
                                                        setSelectedValue((prev: any) => ({
                                                            ...prev,
                                                            title: event.target.value,
                                                        }))
                                                    }
                                                    error={Boolean(errors.title)}
                                                    {...field}
                                                />
                                            )}
                                        />
                                        {errors.title && (
                                            <FormHelperText sx={{ color: "error.main" }}>
                                                {FIELD_REQUIRED}
                                            </FormHelperText>
                                        )}
                                    </FormControl>
                                </Grid>
                                <Grid item xs={12} >
                                    <Label14Medium sx={{ color: "#161616" }}>
                                        Category<span style={{ color: "red" }}> *</span>
                                    </Label14Medium>
                                    <FormControl fullWidth>
                                        <Controller
                                            name="category_id"
                                            control={control}
                                            rules={{ required: true }}
                                            render={({ field }: any) => (
                                                <TccSelect
                                                    {...field}
                                                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                    sx={{ mb: 2 }}
                                                    fullWidth
                                                    inputLabel='Select Category'
                                                    value={field.value || ""}
                                                    id='controlled-select'
                                                    onChange={(event: any) => {
                                                        const value = event.target.value
                                                        field.onChange(value)
                                                        setSelectedValue((prevState: any) => ({
                                                            ...prevState,
                                                            categoryId: value
                                                        }))
                                                    }}
                                                    title='category_name'
                                                    Options={stateValue.categoryData.filter((value: any) => value.parent_id === null)}
                                                />
                                            )}
                                        />

                                        {errors.category_id && (
                                            <FormHelperText sx={{ color: "error.main" }}>
                                                id is required
                                            </FormHelperText>
                                        )}
                                    </FormControl>
                                </Grid>
                                {/* <Grid item xs={12} sm={8}>
                                    <Label14Medium sx={{ color: "#161616" }}>
                                        Link
                                    </Label14Medium>
                                    <FormControl fullWidth>
                                        <Controller
                                            name="link"
                                            control={control}
                                            rules={{ required: false }}
                                            render={({ field }: any) => (
                                                <TextField
                                                    fullWidth
                                                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                    size="small"
                                                    value={selectedValue?.link || ""}
                                                    onChange={(event: any) =>
                                                        setSelectedValue((prev: any) => ({
                                                            ...prev,
                                                            link: event.target.value,
                                                        }))
                                                    }
                                                    error={Boolean(errors.link)}
                                                    {...field}
                                                />
                                            )}
                                        />
                                        {errors.link && (
                                            <FormHelperText sx={{ color: "error.main" }}>
                                                Link is required
                                            </FormHelperText>
                                        )}
                                    </FormControl>
                                </Grid> */}
                            </Grid>
                        </Grid>

                    </Grid>
                    <Box sx={{ display: ' flex', justifyContent: 'end', mt: 4 }}>
                        <WebButton
                            isLoading={isLoader}
                            disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                            type='submit' variant='contained'
                        >
                            <span style={{ marginLeft: '4px', fontSize: '14px !important' }}></span>
                            {selectedValue?.id ? 'Save' : 'Submit'}
                        </WebButton>
                        <DeleteDataModel showModel={showModel} toggle={(show: any) => setShowModel(show)} onClick={deleteCategoryApi} />

                    </Box>
                </form>
            </Box>
        </>
    )
}
export default CategorySection
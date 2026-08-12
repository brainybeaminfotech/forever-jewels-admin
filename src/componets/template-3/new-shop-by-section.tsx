import { Box, Card, FormControl, FormControlLabel, FormHelperText, Grid, IconButton, Switch, TextField, Typography } from "@mui/material";
import { useEffect, useMemo, useRef, useState } from "react"
import { Icon } from "@iconify/react"
import toast from "react-hot-toast";
import { appErrors, FIELD_REQUIRED } from "src/AppConstants";
import SingleImageUpload from "src/customComponents/Form-Elements/file-upload/single-image-upload";
import { ICommonTempThree } from "src/data/interface";
import { ADD_PRODUCT_DROPDOWN_LIST, ADD_PRODUCT_DROPDOWN_LIST_TEMP_3, TEMPLATE_THREE_SHOP_BY_ADD, TEMPLATE_THREE_SHOP_BY_DELETE, TEMPLATE_THREE_SHOP_BY_EDIT, TEMPLATE_THREE_SHOP_BY_GET_ALL, TEMPLATE_THREE_SHOP_BY_STATUS } from "src/services/AdminServices";
import DeleteDataModel from "src/customComponents/delete-model";
import { Controller, useForm } from "react-hook-form";
import TccInput from "src/customComponents/Form-Elements/inputField";
import TccSelect from "src/customComponents/Form-Elements/select";
import { TemplateSixSectionType } from "src/data/enum";
import Editor from "src/@core/components/custom-ckeditor";
import AllTypeImageUpload from "src/customComponents/Form-Elements/file-upload/all-type-image-upload";
import WebButton from "../Button";
import { getWebSetting } from "src/utils/helper";
import { Label14Medium } from "../typography";
import { useRouter } from "next/router";
import { usePermissions } from "src/customComponents/IsDisabled";

interface PropType {
    typeKey: any;
    sectionTitle: string,
}
const ShopBySection: React.FC<PropType> = (props: any) => {
    const { typeKey, sectionTitle } = props

    // ---- Constants ----
    const webSetting = getWebSetting();
    const router = useRouter()
    const [bannerSectionValue, setBannerSectionValue] = useState([{
        id: '',
        title: '',
        description: '',
        button_label: '',
        link: '',
        button_name: '',
        button_color: '#000000',
        button_text_color: '#000000',
        sort_order: '',
        is_button_transparent: '',
        button_hover_color: '#000000',
        button_text_hover_color: '#000000',
        categoryId: '',
        styleId: '',
        imageFile: '',
        getImageShow: '',
        imageHoverFile: '',
        getImageHoverShow: '',
        removeImage: '1',
        is_active: false,
        collectionId: '',
    }])
    const [isAddOrDeleteMode, setIsAddOrDeleteMode] = useState(false)

    const defaultValues = {
        title: '',
        sort_order: '',
        image: ''
    }

    const {
        control,
        setValue,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm({
        defaultValues
    })
    const [showModel, setShowModel] = useState(false)
    const [selectedValue, setSelectedValue] = useState<any>();
    const [stateValue, setStateValue] = useState({
        styleData: [],
        categoryData: [],
        collectionData: []
    })
    const [isLoading, setIsLoading] = useState(false)
    const [id, setId] = useState('')
    const [hoverImageDelete, setHoverImageDelete] = useState(false)
    const currentpath = router.pathname
    const { isDisabledAdd, isDisabledEdit, isDisabledDel } = usePermissions(currentpath)
    useEffect(() => {
        if (selectedValue?.sort_order === '' || selectedValue === undefined) {
            setValue("title", bannerSectionValue[0]?.title)
            setValue("sort_order", bannerSectionValue[0]?.sort_order)
            setSelectedValue({
                id: bannerSectionValue[0]?.id,
                title: bannerSectionValue[0]?.title,
                description: bannerSectionValue[0]?.description,
                button_label: bannerSectionValue[0]?.button_label,
                link: bannerSectionValue[0]?.link,
                button_color: bannerSectionValue[0]?.button_color === null ? '#000' : bannerSectionValue[0]?.button_color,
                button_text_color: bannerSectionValue[0]?.button_text_color === null ? '#000' : bannerSectionValue[0]?.button_text_color,
                sort_order: bannerSectionValue[0]?.sort_order,
                is_button_transparent: bannerSectionValue[0]?.is_button_transparent,
                button_hover_color: bannerSectionValue[0]?.button_hover_color === null ? '#000' : bannerSectionValue[0]?.button_hover_color,
                button_text_hover_color: bannerSectionValue[0]?.button_text_hover_color === null ? '#000' : bannerSectionValue[0]?.button_text_hover_color,
                categoryId: typeKey === TemplateSixSectionType.CategorySection && bannerSectionValue[0]?.categoryId,
                styleId: typeKey === TemplateSixSectionType.StyleSection && bannerSectionValue[0]?.styleId,
                collectionId: typeKey === TemplateSixSectionType.EventSection && bannerSectionValue[0]?.collectionId,
                imageFile: '',
                getImageShow: bannerSectionValue[0]?.getImageShow,
                imageHoverFile: '',
                getImageHoverShow: bannerSectionValue[0]?.getImageHoverShow,
                removeImage: '0',
                is_active: bannerSectionValue[0]?.is_active
            })
        }
    }, [bannerSectionValue, selectedValue])

    // ** DropDown Api
    const dropDownDataApi = async () => {
        try {
            const data = await ADD_PRODUCT_DROPDOWN_LIST_TEMP_3()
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

    // Add Banner Section API
    const addBannerApi = async (data: any) => {
        const formData = new FormData();

        const appendIfExists = (key: string, value: any) => {
            if (value !== undefined && value !== null && value !== '') {
                formData.append(key, value);
            }
        };

        appendIfExists('title', data.title);
        appendIfExists('link', selectedValue?.link);

        if (typeKey === TemplateSixSectionType.StyleSection) {
            appendIfExists('description', selectedValue?.description);
            appendIfExists('id_style', selectedValue?.styleId);
        }

        if (typeKey === TemplateSixSectionType.CategorySection) {
            appendIfExists('id_category', selectedValue?.categoryId);
        }

        if (typeKey === TemplateSixSectionType.EventSection) {
            appendIfExists('id_collection', selectedValue?.collectionId);
        }

        appendIfExists('sort_order', data.sort_order);
        appendIfExists('button_name', selectedValue?.button_label);
        appendIfExists('button_color', selectedValue?.button_color || '#000');
        appendIfExists('button_text_color', selectedValue?.button_text_color || '#000');
        appendIfExists('button_hover_color', selectedValue?.button_hover_color || '#000');
        appendIfExists('button_text_hover_color', selectedValue?.button_text_hover_color || '#000');
        formData.append('is_button_transparent', selectedValue?.is_button_transparent ? '1' : '0');
        appendIfExists('section_type', typeKey);

        if (selectedValue?.imageFile) {
            formData.append('image', selectedValue.imageFile);
        }

        if (selectedValue?.imageHoverFile) {
            formData.append('hover_image', selectedValue.imageHoverFile);
        }

        setIsLoading(true);
        try {
            const response = await TEMPLATE_THREE_SHOP_BY_ADD(formData);
            if (response?.code === 200 || response?.code === '200') {
                setIsAddOrDeleteMode(true)
                getAllBannerDataApi({
                    no_pagination: 1,
                    section_type: typeKey,
                });
                toast.success(response?.message);
            } else {
                toast.error(response?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors?.UNKNOWN_ERROR_TRY_AGAIN);
        } finally {
            setIsLoading(false);
        }

        return false;
    };


    // Get Banner section API
    const getAllBannerDataApi = async (bPagination: ICommonTempThree) => {
        try {
            const data = await TEMPLATE_THREE_SHOP_BY_GET_ALL(bPagination);
            if (data.code === 200 || data.code === "200") {
                const finalData: any[] = []
                data?.data.map((item: any, index: any) => {
                    const data = {
                        id: item?.id,
                        title: item?.title,
                        description: item?.description,
                        button_label: item?.button_name,
                        link: item?.link,
                        button_color: item?.button_color ? item?.button_color : "#000",
                        button_text_color: item?.button_text_color ? item?.button_text_color : "#000",
                        sort_order: item?.sort_order,
                        is_button_transparent: item?.is_button_transparent,
                        button_hover_color: item?.button_hover_color ? item?.button_hover_color : "#000",
                        button_text_hover_color: item?.button_text_hover_color ? item?.button_text_hover_color : "#000",
                        categoryId: typeKey === TemplateSixSectionType.CategorySection && item?.id_category,
                        styleId: typeKey === TemplateSixSectionType.StyleSection && item?.id_style,
                        collectionId: typeKey === TemplateSixSectionType.EventSection && item?.id_collection,
                        imageFile: '',
                        getImageShow: item?.image_path,
                        imageHoverFile: '',
                        getImageHoverShow: item?.hover_image_path,
                        removeImage: '0',
                        is_active: item?.is_active === "1" ? true : false
                    }

                    finalData?.push(data)
                })
                if (isAddOrDeleteMode) {
                    setSelectedValue({
                        id: data?.data[0]?.id,
                        title: data?.data[0]?.title,
                        description: data?.data[0]?.description,
                        button_label: data?.data[0]?.button_name,
                        link: data?.data[0]?.link,
                        button_color: data?.data[0]?.button_color === null ? '#000' : data?.data[0]?.button_color,
                        button_text_color: data?.data[0]?.button_text_color === null ? '#000' : data?.data[0]?.button_text_color,
                        sort_order: data?.data[0]?.sort_order,
                        is_button_transparent: data?.data[0]?.is_button_transparent,
                        button_hover_color: data?.data[0]?.button_hover_color === null ? '#000' : data?.data[0]?.button_hover_color,
                        button_text_hover_color: data?.data[0]?.button_text_hover_color === null ? '#000' : data?.data[0]?.button_text_hover_color,
                        categoryId: typeKey === TemplateSixSectionType.CategorySection && data?.data[0]?.id_category,
                        styleId: typeKey === TemplateSixSectionType.StyleSection && data?.data[0]?.id_style,
                        collectionId: typeKey === TemplateSixSectionType.EventSection && data?.data[0]?.id_collection,
                        imageFile: '',
                        getImageShow: data?.data[0]?.image_path,
                        imageHoverFile: '',
                        getImageHoverShow: data?.data[0]?.hover_image_path,
                        removeImage: '0',
                        is_active: data?.data[0]?.is_active === "1" ? true : false
                    })
                    setValue("title", typeKey === TemplateSixSectionType.CategorySection ?
                        data?.data[0]?.title
                        : typeKey === TemplateSixSectionType.EventSection ? data?.data[0]?.title
                            : typeKey === TemplateSixSectionType.StyleSection && data?.data[0]?.title)
                    setValue("sort_order", data?.data[0]?.sort_order)

                    // setValue("title", data?.data[0]?.title)
                    // setValue("sort_order", data?.data[0]?.sort_order)
                }

                setBannerSectionValue(finalData)
            } else {
                return toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)

        }
    }

    useEffect(() => {
        if (typeKey){
            getAllBannerDataApi({
                no_pagination: 1,
                section_type: typeKey
            })
        }
    }, [typeKey])

    // Edit Banner section  API
    const editBannerDataApi = async (data: any) => {
        const formData = new FormData();

        const appendIfExists = (key: string, value: any) => {
            if (value !== undefined && value !== null) {
                formData.append(key, value);
            }
        };

        appendIfExists('title', data.title);
        appendIfExists('link', selectedValue?.link);

        if (typeKey === TemplateSixSectionType.StyleSection) {
            appendIfExists('description', selectedValue?.description);
            appendIfExists('id_style', selectedValue?.styleId);
        }

        if (typeKey === TemplateSixSectionType.CategorySection) {
            appendIfExists('id_category', selectedValue?.categoryId);
        }

        if (typeKey === TemplateSixSectionType.EventSection) {
            appendIfExists('id_collection', selectedValue?.collectionId);
        }
        formData.append('hover_image_delete', hoverImageDelete ? '1' : '0');
        appendIfExists('sort_order', data.sort_order);
        appendIfExists('button_name', selectedValue?.button_label);
        appendIfExists('button_color', selectedValue?.button_color || '#000');
        appendIfExists('button_text_color', selectedValue?.button_text_color || '#000');
        appendIfExists('button_hover_color', selectedValue?.button_hover_color || '#000');
        appendIfExists('button_text_hover_color', selectedValue?.button_text_hover_color || '#000');
        appendIfExists('is_button_transparent', selectedValue?.is_button_transparent);
        appendIfExists('section_type', typeKey);

        if (selectedValue?.imageFile) {
            formData.append('image', selectedValue.imageFile);
        }

        if (selectedValue?.imageHoverFile) {
            formData.append("hover_image", selectedValue.imageHoverFile);
        }


        setIsLoading(true);
        try {
            const response = await TEMPLATE_THREE_SHOP_BY_EDIT(selectedValue?.id, formData);
            if (response?.code === 200 || response?.code === '200') {
                setHoverImageDelete(false)
                getAllBannerDataApi({
                    no_pagination: 1,
                    section_type: typeKey,
                });
                toast.success(response?.message);
            } else {
                toast.error(response?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors?.UNKNOWN_ERROR_TRY_AGAIN);
        } finally {
            setIsLoading(false);
        }

        return false;
    };

    // Banner section status API 
    const activeStatusDataApi = async (checked: boolean) => {

        try {
            const datas = await TEMPLATE_THREE_SHOP_BY_STATUS(selectedValue?.id)
            if (datas.code === 200 || datas.code === "200") {
                toast.success("Successfully updated")
                getAllBannerDataApi({
                    no_pagination: 1,
                    section_type: typeKey
                })

                return true

            } else {
            }
        } catch (error) {
            return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }
    }

    // Banner section Delete API
    const deleteBannerDataApi = async () => {
        try {
            const data = await TEMPLATE_THREE_SHOP_BY_DELETE(id);
            if (data.code === 200 || data.code === "200") {
                toast.success(data.message);
                setIsAddOrDeleteMode(true)
                setShowModel(!showModel)
                setSelectedValue({})
                reset()
                getAllBannerDataApi({
                    no_pagination: 1,
                    section_type: typeKey
                })
            } else {
                toast.error(data.message)
            }
        } catch (error) {
        }
    }

    const onSubmit = (data: any) => {
        if (selectedValue?.id) {
            editBannerDataApi(data)
        } else {
            addBannerApi(data)
        }
    }

    const colorInputRef = useRef<HTMLInputElement>(null);
    const handleColorCircleClick = () => {
        if (colorInputRef.current) {
            colorInputRef.current.click();
        }
    };

    const colorSettingData = [
        {
            label: 'Button Color',
            value: selectedValue?.button_color,
            setValue: (value: any) => setSelectedValue((prev: any) => ({
                ...prev,
                button_color: value
            }))
        },
        {
            label: 'Button Text Color',
            value: selectedValue?.button_text_color,
            setValue: (value: any) => setSelectedValue((prev: any) => ({
                ...prev,
                button_text_color: value
            }))
        },
        {
            label: 'Button Hover Color',
            value: selectedValue?.button_hover_color,
            setValue: (value: any) => setSelectedValue((prev: any) => ({
                ...prev,
                button_hover_color: value
            }))
        },
        {
            label: 'Button Text Hover Color',
            value: selectedValue?.button_text_hover_color,
            setValue: (value: any) => setSelectedValue((prev: any) => ({
                ...prev,
                button_text_hover_color: value
            }))
        },
    ];
    const handleEditorChange = (editor: any) => {
        const data = editor
        setSelectedValue((prev: any) => ({
            ...prev,
            description: data,
        }))
    }

    const videoSrc = useMemo(() => {
        if (selectedValue?.imageHoverFile) {
            return URL.createObjectURL(selectedValue?.imageHoverFile as any);
        } else {
            return `${webSetting?.image_base_url}${selectedValue?.getImageHoverShow}`;
        }
    }, [selectedValue?.imageHoverFile, selectedValue?.getImageHoverShow, webSetting?.image_base_url]);

    return (
        <Box sx={{ marginTop: '25px' }}>
            <Card sx={{ padding: '25px' }}>
                <Box sx={{ marginBottom: '10px' }}>
                    <Typography sx={{ fontSize: '20px !important', fontWeight: '600', lineHeight: '15px', color: 'black', mb: '20px', mt: '25px' }}>{sectionTitle}</Typography>
                </Box>
                <Box>
                    {selectedValue?.id &&
                        <Box sx={{ display: 'flex', justifyContent: 'end', alignItems: 'center' }}>
                            <FormControlLabel sx={{ mt: 4 }} control={<Switch disabled={isDisabledEdit} checked={selectedValue?.is_active} onChange={(e, check) => {
                                activeStatusDataApi(check)
                                setSelectedValue((prev: any) => ({
                                    ...prev,
                                    is_active: check
                                }))
                            }} size="medium" color='primary' />} label='Active / Inactive' />
                        </Box>
                    }

                    <form onSubmit={handleSubmit(onSubmit)}>
                        <Grid
                            container
                            rowSpacing={1}
                            columnSpacing={{ xs: 1, sm: 2, md: 3 }}
                            justifyContent="center"
                        >
                            <Grid item xs={6} sx={{ height: '100%' }}>
                                <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }} justifyContent="center" alignItems='center'>
                                    {selectedValue?.imageFile || selectedValue?.getImageShow ?
                                        <Grid item xs={6}>
                                            <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616', my: 2 }}>Image</Typography>
                                            <Box style={{ position: 'relative', width: '100%' }}>
                                                <img
                                                    src={selectedValue?.imageFile ? URL.createObjectURL(selectedValue?.imageFile as any) : `${webSetting?.image_base_url}${selectedValue.getImageShow}`}
                                                    style={{
                                                        width: '100%',
                                                        height: '300px',
                                                        display: 'block',
                                                        objectFit: 'cover'
                                                    }}
                                                />
                                                <IconButton
                                                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                    onClick={() => {
                                                        setSelectedValue((prev: any) => ({
                                                            ...prev,
                                                            imageFile: '',
                                                            getImageShow: ''
                                                        }))
                                                    }}
                                                    sx={{
                                                        position: 'absolute',
                                                        top: '10px',
                                                        right: '10px',
                                                        backgroundColor: '#fff',
                                                        border: '1px solid #ddd',
                                                        borderRadius: '50%',
                                                        width: '40px',
                                                        height: '40px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        cursor: 'pointer',
                                                        boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                                                        transition: 'background-color 0.3s, transform 0.3s',
                                                    }}
                                                >
                                                    <Icon icon='tabler:trash' fontSize='1rem' color='#B00101' />
                                                </IconButton>
                                            </Box>

                                        </Grid> :
                                        <Grid item xs={6} >
                                            <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616', my: 2 }}>Image</Typography>
                                            <FormControl fullWidth >
                                                <Controller
                                                    name='image'
                                                    control={control}
                                                    rules={{ required: true }}
                                                    render={({ field }: any) => (
                                                        <AllTypeImageUpload
                                                            disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                            onDrop={(file: any) => {
                                                                setSelectedValue((prev: any) => ({
                                                                    ...prev,
                                                                    imageFile: file,
                                                                }))
                                                            }}
                                                            removeimage={!selectedValue?.imageFile ? 1 : 0}
                                                            error={errors.image && errors.image}
                                                            required={true}
                                                        />
                                                    )}
                                                />
                                            </FormControl>
                                        </Grid>
                                    }
                                    {selectedValue?.imageHoverFile || selectedValue?.getImageHoverShow ? (
                                        <Grid item xs={6}>
                                            <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616', my: 2 }}>
                                                {typeKey === TemplateSixSectionType.StyleSection ? "Title Image" : "Hover Image / Video"}
                                            </Typography>

                                            <Box style={{ position: 'relative', width: '100%' }}>
                                                {selectedValue?.imageHoverFile?.type === "video/mp4" || selectedValue?.getImageHoverShow?.endsWith('.mp4') ? (
                                                    <video
                                                        src={videoSrc}
                                                        style={{
                                                            width: '100%',
                                                            height: '300px',
                                                            display: 'block',
                                                            objectFit: 'cover',
                                                        }}
                                                        controls={true}
                                                        autoPlay={true}
                                                        muted={true}
                                                        loop={true}
                                                    />
                                                ) : (
                                                    <img
                                                        src={selectedValue?.imageHoverFile
                                                            ? URL.createObjectURL(selectedValue?.imageHoverFile as any)
                                                            : `${webSetting?.image_base_url}${selectedValue?.getImageHoverShow}`}
                                                        style={{
                                                            width: '100%',
                                                            height: '300px',
                                                            display: 'block',
                                                            objectFit: 'cover',
                                                        }}
                                                    />
                                                )}

                                                <IconButton
                                                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}

                                                    onClick={() => {
                                                        setHoverImageDelete(true);
                                                        setSelectedValue((prev: any) => ({
                                                            ...prev,
                                                            imageHoverFile: '',
                                                            getImageHoverShow: ''
                                                        }));
                                                    }}
                                                    sx={{
                                                        position: 'absolute',
                                                        top: '10px',
                                                        right: '10px',
                                                        backgroundColor: '#fff',
                                                        border: '1px solid #ddd',
                                                        borderRadius: '50%',
                                                        width: '40px',
                                                        height: '40px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        cursor: 'pointer',
                                                        boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                                                        transition: 'background-color 0.3s, transform 0.3s',
                                                    }}
                                                >
                                                    <Icon icon='tabler:trash' fontSize='1rem' color='#B00101' />
                                                </IconButton>
                                            </Box>
                                        </Grid>
                                    ) : (
                                        <Grid item xs={6}>
                                            <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616', my: 2 }}>
                                                Hover Image / Video
                                            </Typography>
                                            <SingleImageUpload
                                                disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                onDrop={(file: any) => {
                                                    setHoverImageDelete(false);
                                                    setSelectedValue((prev: any) => ({
                                                        ...prev,
                                                        imageHoverFile: file,
                                                    }));
                                                }}
                                            />
                                        </Grid>
                                    )}

                                </Grid>
                                <Box
                                    display="flex" flexWrap="wrap" gap={2} mt={10}
                                >   {bannerSectionValue.map((item) => (
                                    // eslint-disable-next-line react/jsx-key
                                    <Box display="block">
                                        <Box
                                            key={item.id}
                                            position="relative"
                                            onClick={() => {
                                                reset()
                                                setHoverImageDelete(false)
                                                setIsAddOrDeleteMode(false)
                                                const findObject: any = bannerSectionValue.find((item1: any) => item1?.id === item?.id)
                                                setValue('title', findObject?.title)
                                                setValue('sort_order', findObject?.sort_order)
                                                setSelectedValue({
                                                    id: findObject?.id,
                                                    title: findObject?.title,
                                                    description: findObject?.description,
                                                    button_label: findObject?.button_label,
                                                    link: findObject?.link,
                                                    button_color: findObject?.button_color === null ? '#000' : findObject?.button_color,
                                                    button_text_color: findObject?.button_text_color === null ? '#000' : findObject?.button_text_color,
                                                    sort_order: findObject?.sort_order,
                                                    is_button_transparent: findObject?.is_button_transparent,
                                                    button_hover_color: findObject?.button_hover_color === null ? '#000' : findObject?.button_hover_color,
                                                    button_text_hover_color: findObject?.button_text_hover_color === null ? '#000' : findObject?.button_text_hover_color,
                                                    categoryId: typeKey === TemplateSixSectionType.CategorySection && findObject?.categoryId,
                                                    styleId: typeKey === TemplateSixSectionType.StyleSection && findObject?.styleId,
                                                    collectionId: typeKey === TemplateSixSectionType.EventSection && findObject?.collectionId,
                                                    imageFile: '',
                                                    getImageShow: findObject?.getImageShow,
                                                    imageHoverFile: '',
                                                    getImageHoverShow: findObject?.getImageHoverShow,
                                                    removeImage: '0',
                                                    is_active: findObject?.is_active === "undefined" ? '' : findObject?.is_active,
                                                })
                                                setId(item?.id)
                                            }}
                                        >
                                            <img
                                                src={`${webSetting?.image_base_url}${item.getImageShow}`}
                                                alt={item.title}
                                                style={{
                                                    width: 110, height: 110,
                                                    objectFit: 'cover',
                                                    cursor: 'pointer',
                                                    border: `${parseInt(item?.id) === parseInt(selectedValue?.id) ? '3px solid rgb(194, 194, 194)' : ''}`
                                                }}
                                            />
                                            <IconButton
                                                disabled={isDisabledDel}
                                                onClick={() => {
                                                    setId(item?.id)
                                                    setShowModel(!showModel)
                                                }}
                                                sx={{
                                                    position: 'absolute',
                                                    top: '-10px',
                                                    right: '-5px',
                                                    backgroundColor: '#fff',
                                                    border: '1px solid #ddd',
                                                    borderRadius: '50%',
                                                    width: '26px',
                                                    height: '26px',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    cursor: 'pointer',
                                                    boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                                                    transition: 'background-color 0.3s, transform 0.3s',
                                                }}
                                            >
                                                <Icon icon='tabler:x' fontSize='2rem' fontWeight='700' color='#B00101' />
                                            </IconButton>
                                        </Box>
                                        <Typography width='110px' color="black" sx={{
                                            fontWeight: '600', lineHeight: '16px', whiteSpace: 'normal',
                                            overflowWrap: 'break-word',
                                        }} fontSize="14px">
                                            {item.title}
                                        </Typography>
                                    </Box>
                                ))}
                                    {bannerSectionValue.length !== 0 &&
                                        <WebButton
                                            style={{ display: 'flex', borderRadius: '0px', justifyContent: 'center', alignItems: 'center', width: 110, height: 110, background: '#E8E8E8' }}
                                            onClick={() => {
                                                reset()
                                                setSelectedValue({
                                                    button_color: '#000',
                                                    button_text_color: '#000',
                                                    button_hover_color: '#000',
                                                    button_text_hover_color: '#000',
                                                })
                                            }}>
                                            <Icon fontSize='1.8rem' icon='tabler:plus' color="#BEBEBE" style={{
                                                display: 'block',
                                                objectFit: 'cover',
                                                cursor: 'pointer',
                                            }}
                                            />
                                        </WebButton>
                                    }

                                </Box>
                            </Grid>
                            <Grid item xs={6} sx={{ height: '100%' }}>
                                <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }} alignItems='flex-start'>
                                    <Grid item xs={3} lg={3} md={3}>
                                        <Box sx={{ mb: 2 }}>
                                            <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Sort Order
                                                <span style={{ color: 'red' }}> *</span>
                                            </Typography>
                                            <FormControl fullWidth>
                                                <Controller
                                                    name='sort_order'
                                                    control={control}
                                                    rules={{ required: true }}
                                                    render={({ field }: any) => (
                                                        <TextField
                                                            fullWidth
                                                            disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                            label=''
                                                            size='small'
                                                            type='number'
                                                            value={selectedValue?.sort_order}
                                                            onChange={(e: any) => setSelectedValue((prevState: any) => ({ ...prevState, sort_order: e.target.value }))}
                                                            error={Boolean(errors.sort_order)}
                                                            {...field}
                                                        />
                                                    )}
                                                />
                                                {errors.sort_order && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
                                            </FormControl>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={9} lg={9} md={9}>
                                        <Box sx={{ mb: 2}}>
                                            <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Title/Heading
                                                <span style={{ color: 'red' }}> *</span>
                                            </Typography>
                                            <FormControl fullWidth>
                                                <Controller
                                                    name='title'
                                                    control={control}
                                                    rules={{ required: true }}
                                                    render={({ field }: any) => (
                                                        <TextField
                                                            disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                            fullWidth
                                                            size='small'
                                                            value={selectedValue?.title}
                                                            label=''
                                                            onChange={(e) => setSelectedValue((prevState: any) => ({ ...prevState, title: e.target.value }))}
                                                            error={Boolean(errors.title)}
                                                            {...field}
                                                        />
                                                    )}
                                                />
                                                {errors.title && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
                                            </FormControl>
                                        </Box>
                                    </Grid>
                                    {typeKey === TemplateSixSectionType.CategorySection && selectedValue?.categoryId &&
                                        <Grid item xs={12} lg={12} md={12}>
                                            <Box sx={{ mb: 2 }}>
                                                <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Select Category</Typography>
                                                <TccSelect
                                                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                    fullWidth
                                                    inputLabel='Select Category'
                                                    label=''
                                                    value={selectedValue?.categoryId}
                                                    id='controlled-select'
                                                    onChange={(event: any) => setSelectedValue((prevState: any) => ({ ...prevState, categoryId: event.target.value }))}
                                                    title='category_name'
                                                    Options={stateValue.categoryData.filter((value: any) => value.parent_id === null)}
                                                />
                                            </Box>
                                        </Grid>
                                    }
                                    {typeKey === TemplateSixSectionType.EventSection && selectedValue?.collectionId &&
                                        <Grid item xs={12} lg={12} md={12}>
                                            <Box sx={{ mb: 2 }}>
                                                <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Select Collection</Typography>
                                                <TccSelect
                                                    fullWidth
                                                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                    inputLabel='Select Collection'
                                                    label=''
                                                    value={selectedValue?.collectionId}
                                                    id='controlled-select'
                                                    onChange={(event: any) =>
                                                        setSelectedValue((prevState: any) => ({ ...prevState, collectionId: event.target.value }))
                                                    }
                                                    title='name'
                                                    Options={stateValue?.collectionData}
                                                />
                                            </Box>
                                        </Grid>
                                    }
                                    {typeKey === TemplateSixSectionType.StyleSection && selectedValue?.styleId &&
                                        <Grid item xs={12} lg={12} md={12}>
                                            <Box sx={{ mb: 2 }}>
                                                <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Select Select</Typography>
                                                <TccSelect
                                                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                    fullWidth
                                                    inputLabel='Select Style'
                                                    label=''
                                                    value={selectedValue?.styleId}
                                                    id='controlled-select'
                                                    onChange={(event: any) => setSelectedValue((prevState: any) => ({ ...prevState, styleId: event.target.value }))}
                                                    title='name'
                                                    Options={stateValue.styleData}
                                                />
                                            </Box>
                                        </Grid>
                                    }

                                    <Grid item xs={6} lg={6} md={6} sx={{ mb: 2 }}>
                                        <Box>
                                            <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Button Label
                                            </Typography>
                                            <TextField
                                                disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                fullWidth
                                                placeholder="Enter Button Name"
                                                size='small'
                                                label=''
                                                value={selectedValue?.button_label || ""}
                                                onChange={(event: any) => setSelectedValue((prev: any) => ({
                                                    ...prev,
                                                    button_label: event.target.value,
                                                }))}
                                            />
                                        </Box>
                                    </Grid>
                                    <Grid item xs={6} lg={6} md={6} sx={{ mb: 2 }}>
                                        <Box>
                                            <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Link</Typography>
                                            <TextField
                                                disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                fullWidth
                                                size='small'
                                                value={selectedValue?.link || ""}
                                                onChange={(event: any) => setSelectedValue((prev: any) => ({
                                                    ...prev,
                                                    link: event.target.value,
                                                }))}
                                            />
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} lg={12} md={12} sx={{ mb: 2 }} >
                                        <FormControlLabel control={<Switch
                                            disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                            checked={selectedValue?.is_button_transparent === '1' ? true : false} onChange={(e, check) => {
                                                setSelectedValue((prevState: any) => ({
                                                    ...prevState, is_button_transparent: check === true ? '1' : '0'

                                                }))
                                            }} size="medium" color='primary' />} label='Button Transparent' />
                                    </Grid>
                                    {colorSettingData?.map((item: any) => (
                                        // eslint-disable-next-line react/jsx-key
                                        <Grid item xs={6} mb={2}>
                                            <Label14Medium sx={{ color: '#161616' }}>
                                                {item?.label}
                                            </Label14Medium>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                                                <Box
                                                    onClick={handleColorCircleClick}
                                                    style={{
                                                        width: "40px",
                                                        height: "40px",
                                                        borderRadius: "50%",
                                                        border: '2px solid #E8E8E8',
                                                        cursor: "pointer",
                                                        backgroundColor: item?.value,
                                                        position: 'relative',
                                                        flexShrink: 0
                                                    }}
                                                >
                                                    <input
                                                        disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                        id="colorInput"
                                                        type="color"
                                                        style={{
                                                            position: 'absolute',
                                                            top: 0,
                                                            left: 0,
                                                            opacity: 0,
                                                            cursor: 'pointer'
                                                        }}
                                                        value={item?.value}
                                                        onChange={(event: any) => item?.setValue(event.target.value)}
                                                    />
                                                </Box>
                                                <Box sx={{ flexGrow: 1 }}>
                                                    <TccInput
                                                        disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                        fullWidth
                                                        type="text"
                                                        sx={{ width: '100%' }}
                                                        value={item?.value}
                                                        onChange={(event: any) => item?.setValue(event.target.value)}
                                                    />
                                                </Box>
                                            </Box>
                                        </Grid>
                                    ))}
                                    {typeKey === TemplateSixSectionType.StyleSection && <Grid item xs={12} mt={4}>
                                        <Box sx={{ mb: 2 }}>
                                            <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Description</Typography>
                                            <Editor
                                                onChange={(value: any) => {
                                                    handleEditorChange(value)
                                                }}
                                                disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                value={selectedValue?.description || ""}
                                                label={"Description"}
                                            />
                                        </Box>
                                    </Grid>}
                                </Grid>
                            </Grid>
                        </Grid>
                        <Box sx={{ display: ' flex', justifyContent: 'end', mt: 10 }}>
                            <WebButton
                                disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd || isLoading}
                                isLoading={isLoading}
                                type='submit' variant='contained'
                            >
                                <span style={{ marginLeft: '4px', fontSize: '14px !important' }}>
                                    {selectedValue?.id ? 'Save' : 'Submit'}
                                </span>
                            </WebButton>
                        </Box>
                        <DeleteDataModel showModel={showModel} toggle={(show: any) => setShowModel(show)} onClick={deleteBannerDataApi} />
                    </form>
                </Box>
            </Card >
        </Box >
    )
}
export default ShopBySection
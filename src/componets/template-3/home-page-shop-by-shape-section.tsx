import { Box, Card, FormControl, FormControlLabel, FormHelperText, Grid, IconButton, Switch, TextField, Typography } from "@mui/material";
import { useEffect, useMemo, useState } from "react"
import { Icon } from "@iconify/react"
import toast from "react-hot-toast";
import { appErrors, FIELD_REQUIRED } from "src/AppConstants";
import SingleImageUpload from "src/customComponents/Form-Elements/file-upload/single-image-upload";
import { ICommonPagination } from "src/data/interface";
import { ADD_PRODUCT_DROPDOWN_LIST, ADD_PRODUCT_DROPDOWN_LIST_TEMP_3, TEMPLATE_THREE_DIAMOND_SECTION_STATUS, TEMPLATE_THREE_DIAMOND_SHAPE_ADD, TEMPLATE_THREE_DIAMOND_SHAPE_EDIT, TEMPLATE_THREE_DIAMOND_SHAPE_GET_ALL } from "src/services/AdminServices";
import DeleteDataModel from "src/customComponents/delete-model";
import { Controller, useForm } from "react-hook-form";
import TccInput from "src/customComponents/Form-Elements/inputField";
import TccSelect from "src/customComponents/Form-Elements/select";
import { TemplateThreeDiamondShapeSectionType } from "src/data/enum";
import MultiInput from "src/customComponents/Form-Elements/multi-inputs";
import AllTypeImageUpload from "src/customComponents/Form-Elements/file-upload/all-type-image-upload";
import WebButton from "../Button";
import { getWebSetting } from "src/utils/helper";
import { TEMPLATE_THREE_DIAMOND_SHAPE_DELETE } from "../../services/AdminServices";
import { usePermissions } from "src/customComponents/IsDisabled";
import { useRouter } from "next/router";

const ShopByShapeSection = () => {
    // ---- Constants ----
    const webSetting = getWebSetting();
    const router = useRouter()

    // ** Diamond Shape Type
    const shapeTypeData = [
        {
            id: TemplateThreeDiamondShapeSectionType.BasicShape,
            name: 'Basic Shape'
        },
        {
            id: TemplateThreeDiamondShapeSectionType.specialShape,
            name: 'Special Shape'
        }
    ]

    const [bannerSectionValue, setBannerSectionValue] = useState([{
        id: '',
        title: '',
        description: '',
        hash_tag: [],
        link: '',
        sort_order: '',
        diamond_shape_type: '',
        shapeId: '',
        typeId: '',
        imageFile: '',
        getImageShow: '',
        imageTitleFile: '',
        getImageTitleShow: '',
        imageHoverFile: '',
        getImageHoverShow: '',
        removeImage: '0',
        is_active: false
    }])
    const [id, setId] = useState('')
    const [selectedValue, setSelectedValue] = useState<any>();
    const [isLoading, setIsLoading] = useState(false)
    const [shapeData, setShapeData] = useState([])
    const [hashTag, setHashTag] = useState([])
    const [isAddOrDeleteMode, setIsAddOrDeleteMode] = useState(false)
    const currentpath = router.pathname
    const { isDisabledAdd, isDisabledEdit, isDisabledDel } = usePermissions(currentpath)
    const [hoverImageDelete, setHoverImageDelete] = useState(false)
    const defaultValues = {
        image: selectedValue?.imageFile,
        title_image: '',
        title: '',
        sort_order: '',
        shapeValue: '',
        shapeType: ''
    }

    const {
        control,
        setValue,
        handleSubmit,
        reset,
        watch,
        formState: { errors }
    } = useForm({
        defaultValues
    })
    const imageValue = watch('image');

    const [showModel, setShowModel] = useState(false)

    // UseEffect
    useEffect(() => {
        if (selectedValue?.sort_order === '' || selectedValue === undefined) {
            setValue("title", bannerSectionValue[0]?.title)
            setValue("sort_order", bannerSectionValue[0]?.sort_order)
            setValue("shapeValue", bannerSectionValue[0]?.shapeId === null ? '' : bannerSectionValue[0]?.shapeId)
            setValue("shapeType", bannerSectionValue[0]?.diamond_shape_type === null ? '' : bannerSectionValue[0]?.diamond_shape_type)
            setValue("image", bannerSectionValue[0]?.getImageShow)
            setValue("title_image", bannerSectionValue[0]?.getImageTitleShow)
            setHashTag(bannerSectionValue[0]?.hash_tag)
            setSelectedValue({
                id: bannerSectionValue[0]?.id,
                title: bannerSectionValue[0]?.title,
                description: bannerSectionValue[0]?.description === null ? '' : bannerSectionValue[0]?.description,
                link: bannerSectionValue[0]?.link === null ? '' : bannerSectionValue[0]?.link,
                sort_order: bannerSectionValue[0]?.sort_order === null ? '' : bannerSectionValue[0]?.sort_order,
                shapeId: bannerSectionValue[0]?.shapeId === null ? '' : bannerSectionValue[0]?.shapeId,
                diamond_shape_type: bannerSectionValue[0]?.diamond_shape_type === null ? '' : bannerSectionValue[0]?.diamond_shape_type,
                imageFile: '',
                getImageShow: bannerSectionValue[0]?.getImageShow === null ? '' : bannerSectionValue[0]?.getImageShow,
                imageHoverFile: '',
                getImageHoverShow: bannerSectionValue[0]?.getImageHoverShow === null ? '' : bannerSectionValue[0]?.getImageHoverShow,
                imageTitleFile: '',
                getImageTitleShow: bannerSectionValue[0]?.getImageTitleShow === null ? '' : bannerSectionValue[0]?.getImageTitleShow,
                removeImage: '1',
                is_active: bannerSectionValue[0]?.is_active,
                typeId: bannerSectionValue[0]?.diamond_shape_type === "basic_shape" ? 1 : 2
            })
        }
    }, [bannerSectionValue, selectedValue])

    // ** DropDown Api
    const dropDownDataApi = async () => {
        try {
            const data = await ADD_PRODUCT_DROPDOWN_LIST_TEMP_3()
            if (data.code === 200 || data.code === '200') {
                setShapeData(data.data.stone_shape)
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

        // Helper to append only if value exists (not null, undefined, or empty string)
        const appendIfExists = (key: string, value: any) => {
            if (value !== undefined && value !== null && value !== '') {
                formData.append(key, value);
            }
        };

        appendIfExists('title', data.title);
        appendIfExists('description', selectedValue?.description);
        appendIfExists('link', selectedValue?.link);
        appendIfExists('sort_order', data?.sort_order);
        appendIfExists('id_diamond_shape', data?.shapeValue);
        appendIfExists('diamond_shape_type', data?.shapeType);

        // Conditionally append hashTags
        hashTag?.forEach((value: any, index: number) => {
            if (value) {
                formData.append(`hash_tag[${index}]`, value);
            }
        });

        formData.append('image', data?.image);

        if (selectedValue?.imageHoverFile) {
            formData.append('hover_image', selectedValue.imageHoverFile);
        }

        setIsLoading(true);

        try {
            const response = await TEMPLATE_THREE_DIAMOND_SHAPE_ADD(formData);
            if (response?.code === 200 || response?.code === "200") {
                setIsAddOrDeleteMode(true)
                getAllBannerDataApi({ no_pagination: 1 });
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
    const getAllBannerDataApi = async (bPagination: ICommonPagination) => {
        try {
            const data = await TEMPLATE_THREE_DIAMOND_SHAPE_GET_ALL(bPagination);
            if (data.code === 200 || data.code === "200") {
                const finalData: any[] = []
                data?.data.map((item: any, index: any) => {
                    const data = {
                        id: item?.id,
                        title: item?.title,
                        description: item?.description,
                        link: item?.link,
                        sort_order: item?.sort_order,
                        shapeId: item?.id_diamond_shape,
                        diamond_shape_type: item?.diamond_shape_type,
                        imageFile: '',
                        getImageShow: item?.image_path,
                        imageHoverFile: '',
                        getImageHoverShow: item?.hover_image_path,
                        imageTitleFile: '',
                        getImageTitleShow: item?.title_image_path,
                        removeImage: '1',
                        hash_tag: item?.hash_tag,
                        is_active: item?.is_active === "1" ? true : false,
                    }
                    finalData?.push(data)
                })
                setBannerSectionValue(finalData)

                if (isAddOrDeleteMode) {
                    setValue("title", data?.data[0]?.title)
                    setValue("sort_order", data?.data[0]?.sort_order)
                    setValue("shapeValue", data?.data[0]?.id_diamond_shape === null ? '' : data?.data[0]?.id_diamond_shape)
                    setValue("shapeType", data?.data[0]?.diamond_shape_type === null ? '' : data?.data[0]?.diamond_shape_type)
                    setValue("image", data?.data[0]?.image_path)
                    setValue("title_image", data?.data[0]?.title_image_path)
                    setHashTag(data?.data[0]?.hash_tag)
                    setSelectedValue({
                        id: data?.data[0]?.id,
                        title: data?.data[0]?.title,
                        description: data?.data[0]?.description === null ? '' : data?.data[0]?.description,
                        link: data?.data[0]?.link === null ? '' : data?.data[0]?.link,
                        sort_order: data?.data[0]?.sort_order === null ? '' : data?.data[0]?.sort_order,
                        shapeId: data?.data[0]?.id_diamond_shape === null ? '' : data?.data[0]?.id_diamond_shape,
                        diamond_shape_type: data?.data[0]?.diamond_shape_type === null ? '' : data?.data[0]?.diamond_shape_type,
                        imageFile: '',
                        getImageShow: data?.data[0]?.image_path === null ? '' : data?.data[0]?.image_path,
                        imageHoverFile: '',
                        getImageHoverShow: data?.data[0]?.hover_image_path === null ? '' : data?.data[0]?.hover_image_path,
                        imageTitleFile: '',
                        getImageTitleShow: data?.data[0]?.title_image_path === null ? '' : data?.data[0]?.title_image_path,
                        removeImage: '1',
                        hash_tag: data?.data[0]?.hash_tag,
                        is_active: data?.data[0]?.is_active === "1" ? true : false
                    })
                }

            } else {
                return toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)

        }
    }

    useEffect(() => {
        getAllBannerDataApi({ no_pagination: 1 })
    }, [])

    // Edit Banner section  API
    const editBannerDataApi = async (data: any) => {
        const formData = new FormData();

        // Helper to append only valid values undefined fixed
        const appendIfExists = (key: string, value: any) => {
            if (value !== undefined && value !== null) {
                formData.append(key, value);
            }
        };
        formData.append('hover_image_delete', hoverImageDelete ? '1' : '0');
        appendIfExists("id", selectedValue?.id);
        appendIfExists("title", data.title);
        appendIfExists("description", selectedValue?.description);
        appendIfExists("link", selectedValue?.link);
        appendIfExists("sort_order", data.sort_order);
        appendIfExists("id_diamond_shape", data.shapeValue);
        appendIfExists("diamond_shape_type", data.shapeType);

        hashTag?.forEach((value: any, index: number) => {
            if (value) {
                formData.append(`hash_tag[${index}]`, value);
            }
        });

        formData.append('image', data?.image);

        if (selectedValue?.imageHoverFile) {
            formData.append("hover_image", selectedValue.imageHoverFile);
        }

        setIsLoading(true);

        try {
            const response = await TEMPLATE_THREE_DIAMOND_SHAPE_EDIT(selectedValue?.id, formData);

            if (response.code === 200 || response.code === "200") {
                getAllBannerDataApi({ no_pagination: 1 });
                toast.success(response.message);
                setHoverImageDelete(false);
            } else {
                toast.error(response.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        } finally {
            setIsLoading(false);
        }

        return false;
    };


    // Banner section status API 
    const activeStatusDataApi = async (checked: boolean) => {
        try {
            const datas = await TEMPLATE_THREE_DIAMOND_SECTION_STATUS(selectedValue?.id)
            if (datas.code === 200 || datas.code === "200") {
                toast.success("Successfully updated")
                getAllBannerDataApi({ no_pagination: 1 })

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
            const data = await TEMPLATE_THREE_DIAMOND_SHAPE_DELETE(id);
            if (data.code === 200 || data.code === "200") {
                setShowModel(!showModel)
                getAllBannerDataApi({ no_pagination: 1 })
                setIsAddOrDeleteMode(true)
                selectedValue({})
                toast.success(data.message);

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
                    <Typography sx={{ fontSize: '20px !important', fontWeight: '600', lineHeight: '15px', color: 'black', mb: '20px', mt: '25px' }}>Shop By Shape Section</Typography>
                </Box>
                <Box>
                    {selectedValue?.id &&
                        <Box sx={{ display: 'flex', justifyContent: 'end', alignItems: 'center' }}>
                            <FormControlLabel sx={{ mt: 4 }} control={<Switch checked={selectedValue?.is_active} disabled={isDisabledEdit} onChange={(e, check) => {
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
                            alignItems="flex-start"
                        >
                            <Grid item xs={12} sm={12} md={12} lg={6} sx={{ height: '100%' }}>
                                <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }} justifyContent={'center'}>
                                    {imageValue ?
                                        <Grid item xs={6}>
                                            <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616', my: 2 }}>Main Image</Typography>
                                            <Box style={{ position: 'relative', width: '100%' }}>
                                                <img
                                                    src={typeof imageValue === 'object' ? URL.createObjectURL(imageValue as any) : `${webSetting?.image_base_url}${imageValue}`}
                                                    style={{
                                                        width: '100%',
                                                        height: '300px',
                                                        objectFit: 'cover',
                                                    }}
                                                />
                                                <IconButton
                                                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                    onClick={() => {
                                                        setValue('image', '')
                                                    }}
                                                    sx={{
                                                        position: 'absolute',
                                                        top: '2px',
                                                        right: '2px',
                                                        backgroundColor: '#fff',
                                                        border: '1px solid #ddd',
                                                        borderRadius: '50%',
                                                        width: '30px',
                                                        height: '30px',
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
                                        <Grid item xs={6}>
                                            <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616',my:2 }}>Image</Typography>
                                            <FormControl fullWidth >
                                                <Controller
                                                    name='image'
                                                    control={control}
                                                    rules={{ required: true }}
                                                    render={({ field }: any) => (
                                                        <AllTypeImageUpload
                                                            disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                            onDrop={(file: any) => {
                                                                field.onChange(file);
                                                            }}
                                                            removeimage={errors.image ? 1 : 0}
                                                            error={errors.image}
                                                            required={true}
                                                        />
                                                    )}
                                                />
                                            </FormControl>
                                        </Grid>
                                    }

                                    {selectedValue?.imageHoverFile || selectedValue?.getImageHoverShow ? (
                                        <Grid item xs={6}>
                                            <Typography
                                                variant='h6'
                                                sx={{ fontSize: '14px !important', color: '#161616', my: 2 }}
                                            >
                                                Hover Image / Video
                                            </Typography>
                                            <Box style={{ position: 'relative', width: '100%' }}>

                                                {(selectedValue?.imageHoverFile?.type === 'video/mp4' ||
                                                    selectedValue?.getImageHoverShow?.endsWith('.mp4')) ? (
                                                    <video
                                                        src={videoSrc}
                                                        style={{
                                                            width: '100%',
                                                            height: '300px',
                                                            marginLeft: 'auto',
                                                            marginRight: 'auto',
                                                            display: 'block',
                                                            objectFit: 'cover',
                                                            borderRadius: '4px',
                                                        }}
                                                        controls
                                                        muted
                                                    />
                                                ) : (
                                                    <img
                                                        src={
                                                            selectedValue?.imageHoverFile
                                                                ? URL.createObjectURL(selectedValue?.imageHoverFile as any)
                                                                : `${webSetting?.image_base_url}${selectedValue?.getImageHoverShow}`
                                                        }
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
                                                        setHoverImageDelete(true)
                                                        setSelectedValue((prev: any) => ({
                                                            ...prev,
                                                            imageHoverFile: '',
                                                            getImageHoverShow: '',
                                                        }));
                                                    }}
                                                    sx={{
                                                        position: 'absolute',
                                                        top: '2px',
                                                        right: '2px',
                                                        backgroundColor: '#fff',
                                                        border: '1px solid #ddd',
                                                        borderRadius: '50%',
                                                        width: '30px',
                                                        height: '30px',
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
                                            <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' ,my:2}}>
                                                Hover Image / Video
                                            </Typography>
                                            <SingleImageUpload
                                                disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                onDrop={(file: any) => {
                                                    setHoverImageDelete(false)
                                                    setSelectedValue((prev: any) => ({
                                                        ...prev,
                                                        imageHoverFile: file,

                                                    }));
                                                }}
                                            />
                                        </Grid>
                                    )}

                                </Grid>
                                <Box display="flex" gap={2} flexWrap="wrap" mt={10}>
                                    {bannerSectionValue.map((shape) => (
                                        <Box
                                            height={60}
                                            width="25%"
                                            key={shape.id}
                                            display="flex"
                                            justifyContent="center"
                                            alignItems="center"
                                            bgcolor="#E8E8E8"
                                            border={parseInt(shape?.id) === parseInt(selectedValue?.id) ? "1px solid black" : ''}
                                            borderRadius="20px"
                                            p={3}
                                            position="relative"
                                            sx={{ cursor: 'pointer' }}
                                            onClick={() => {
                                                reset()
                                                setHoverImageDelete(false)
                                                setIsAddOrDeleteMode(false)
                                                const findObject: any = bannerSectionValue.find((item: any) => item?.id === shape?.id)
                                                setSelectedValue({
                                                    id: findObject?.id,
                                                    title: findObject?.title,
                                                    description: findObject?.description === null ? '' : findObject?.description,
                                                    link: findObject?.link === null ? '' : findObject?.link,
                                                    sort_order: findObject?.sort_order === null ? '' : findObject?.sort_order,
                                                    shapeId: findObject?.shapeId === null ? '' : findObject?.shapeId,
                                                    diamond_shape_type: findObject?.diamond_shape_type === null ? '' : findObject?.diamond_shape_type,
                                                    imageFile: '',
                                                    getImageShow: findObject?.getImageShow === null ? '' : findObject?.getImageShow,
                                                    imageHoverFile: '',
                                                    getImageHoverShow: findObject?.getImageHoverShow === null ? '' : findObject?.getImageHoverShow,
                                                    imageTitleFile: '',
                                                    getImageTitleShow: findObject?.getImageTitleShow === null ? '' : findObject?.getImageTitleShow,
                                                    removeImage: '1',
                                                    is_active: findObject?.is_active === "undefined" ? '' : findObject?.is_active,
                                                })
                                                setHashTag(findObject?.hash_tag)
                                                setValue("title", findObject?.title)
                                                setValue("sort_order", findObject?.sort_order)
                                                setValue("shapeValue", findObject?.shapeId === null ? '' : findObject?.shapeId)
                                                setValue("shapeType", findObject?.diamond_shape_type === null ? '' : findObject?.diamond_shape_type)
                                                setValue("image", findObject?.getImageShow)
                                                setValue("title_image", findObject?.getImageTitleShow)
                                                setId(shape?.id)
                                            }}
                                        >
                                            <img
                                                src={`${webSetting?.image_base_url}${shape.getImageShow}`}
                                                alt={shape.title}
                                                style={{ width: 35, height: 35, borderRadius: '50%', marginRight: 2 }}
                                            />
                                            <Typography color="primary" sx={{ fontWeight: '600', lineHeight: '16px', ml: 2 }} fontSize="16px">
                                                {shape.title}
                                            </Typography>

                                            <IconButton
                                                disabled={isDisabledDel}
                                                onClick={() => {
                                                    setId(shape?.id)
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

                                    ))}
                                    {bannerSectionValue?.length !== 0 &&
                                        <Box
                                            height={60}
                                            width="25%"
                                            display="flex"
                                            justifyContent="center"
                                            alignItems="center"
                                            bgcolor="#E8E8E8"
                                            borderRadius="15px"
                                            p={3}
                                            position="relative"
                                            onClick={() => {
                                                reset(),
                                                    setSelectedValue({})
                                                setHashTag([])
                                            }}
                                        >
                                            <Icon fontSize='1.8rem' icon='tabler:plus' color="#BEBEBE" style={{
                                                display: 'block',
                                                objectFit: 'cover',
                                                cursor: 'pointer',
                                            }}
                                            />
                                        </Box>
                                    }
                                </Box>
                            </Grid>
                            <Grid item xs={12} sm={12} md={12} lg={6} sx={{ height: '100%' }}>
                                <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }} alignItems='flex-start' >
                                    <Grid item xs={3} sx={{ mb: 2 }}>
                                        <Box>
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
                                                            disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                            fullWidth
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
                                    <Grid item xs={9} sx={{ mb: 2 }}>
                                        <Box>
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
                                    <Grid item xs={6} sx={{ mb: 2 }}>
                                        <Box>
                                            <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Enter Hashtag
                                            </Typography>
                                            <MultiInput
                                                disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                label=''
                                                value={hashTag?.length > 0 ? hashTag : []}
                                                onChange={(event: any, newValue: any) => {
                                                    setHashTag(newValue)
                                                }}
                                                error={undefined}
                                                id="outlined-controlled"
                                            />
                                        </Box>
                                    </Grid>
                                    <Grid item xs={6} sx={{ mb: 2 }}>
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
                                    <Grid item xs={6} sx={{ mb: 2 }}>
                                        <Box>
                                            <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Select Shape Type
                                                <span style={{ color: 'red' }}> *</span>
                                            </Typography>
                                            <FormControl fullWidth>
                                                <Controller
                                                    name='shapeType'
                                                    control={control}
                                                    rules={{ required: true }}
                                                    render={({ field }: any) => (
                                                        <TccSelect
                                                            disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                            fullWidth
                                                            inputLabel='Select Shape Type'
                                                            value={selectedValue?.diamond_shape_type}
                                                            id='controlled-select'
                                                            onChange={(event: any) => setSelectedValue((prevState: any) => ({ ...prevState, typeId: event.target.value }))}
                                                            title='name'
                                                            Options={shapeTypeData}
                                                            error={Boolean(errors.shapeType)}
                                                            {...field}
                                                        />
                                                    )}
                                                />
                                                {errors.shapeType && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
                                            </FormControl>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={6} sx={{ mb: 2 }} >
                                        <Box >
                                            <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Select Diamond Shape
                                                <span style={{ color: 'red' }}> *</span>
                                            </Typography>
                                            <FormControl fullWidth>
                                                <Controller
                                                    name='shapeValue'
                                                    control={control}
                                                    rules={{ required: true }}
                                                    render={({ field }: any) => (
                                                        <TccSelect
                                                            fullWidth
                                                            disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                            inputLabel='Select Diamond Shape'
                                                            value={selectedValue?.shapeId}
                                                            id='controlled-select'
                                                            onChange={(event: any) => setSelectedValue((prevState: any) => ({ ...prevState, shapeId: event.target.value }))}
                                                            title='name'
                                                            Options={shapeData}
                                                            error={Boolean(errors.shapeValue)}
                                                            {...field}
                                                        />
                                                    )}
                                                />
                                                {errors.shapeValue && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
                                            </FormControl>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} sx={{ mb: 2 }}>
                                        <Box>
                                            <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Description</Typography>
                                            <TextField
                                                disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                fullWidth
                                                multiline
                                                size='small'
                                                value={selectedValue?.description || ""}
                                                onChange={(event: any) => setSelectedValue((prev: any) => ({
                                                    ...prev,
                                                    description: event.target.value,
                                                }))}
                                            />
                                        </Box>
                                    </Grid>
                                </Grid>
                            </Grid>
                        </Grid>
                        <Box sx={{ display: ' flex', justifyContent: 'end', mt: 10 }}>
                            <WebButton
                                isLoading={isLoading}
                                disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd || isLoading}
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
export default ShopByShapeSection
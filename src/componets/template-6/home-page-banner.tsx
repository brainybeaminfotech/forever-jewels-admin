import { Box, Button, Card, FormControl, FormControlLabel, FormHelperText, Grid, IconButton, Switch, TextField, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react"
import { Icon } from "@iconify/react"
import toast from "react-hot-toast";
import { appErrors, FIELD_REQUIRED } from "src/AppConstants";
import { ICommonPagination } from "src/data/interface";
import { TEMPLATE_SIX_BANNER_ADD, TEMPLATE_SIX_BANNER_DELETE, TEMPLATE_SIX_BANNER_EDIT, TEMPLATE_SIX_BANNER_GET_ALL, TEMPLATE_SIX_BANNER_STATUS } from "src/services/AdminServices";
import DeleteDataModel from "src/customComponents/delete-model";
import { Controller, useForm } from "react-hook-form";
import TccInput from "src/customComponents/Form-Elements/inputField";
import AllTypeImageUpload from "src/customComponents/Form-Elements/file-upload/all-type-image-upload";
import Editor from "src/@core/components/custom-ckeditor";
import WebButton from "../Button";
import { getWebSetting } from "src/utils/helper";
import { useRouter } from "next/router";
import { usePermissions } from "src/customComponents/IsDisabled";
import { Label14Medium } from "../typography";
import { imageMsg } from "src/data/enum";

const HomePageBannerSection = () => {
    // ---- Constants ----
    const webSetting = getWebSetting();
    const router = useRouter()
    const currentpath = router.pathname
    const { isDisabledAdd, isDisabledEdit, isDisabledDel } = usePermissions(currentpath)

    // ** The state variable to store the banner data
    const [isLoading, setIsLoading] = useState(false)
    const [bannerSectionValue, setBannerSectionValue] = useState([{
        id: '',
        title: '',
        description: '',
        link: '',
        button_name: '',
        button_color: '',
        button_text_color: '',
        sort_order: '',
        is_button_transparent: '0',
        button_hover_color: '',
        button_text_hover_color: '',
        imageFile: '',
        getImageShow: '',
        removeImage: '0',
        is_active: false
    }])

    const defaultValues = {
        image: '',
        title: '',
        sort_order: ''
    }

    // ** The react-hook-form controller for the form.
    const {
        control,
        setValue,
        handleSubmit,
        reset,
        formState: { errors }
    } = useForm({
        defaultValues
    })

    // ** The state variable to store the show model state.
    const [showModel, setShowModel] = useState(false)
    const [selectedValue, setSelectedValue] = useState<any>();
    const [id, setId] = useState('')
    const [isAddOrDeleteMode, setIsAddOrDeleteMode] = useState(false)

    useEffect(() => {
        if (selectedValue?.sort_order === '' || selectedValue === undefined) {
            setValue("title", bannerSectionValue[0]?.title)
            setValue("sort_order", bannerSectionValue[0]?.sort_order)
            setSelectedValue({
                id: bannerSectionValue[0]?.id,
                title: bannerSectionValue[0]?.title,
                button_label: bannerSectionValue[0]?.button_name,
                description: bannerSectionValue[0]?.description,
                imageFile: bannerSectionValue[0]?.imageFile,
                getImageShow: bannerSectionValue[0]?.getImageShow,
                removeImage: '0',
                link: bannerSectionValue[0]?.link,
                is_active: bannerSectionValue[0]?.is_active,
                button_color: bannerSectionValue[0]?.button_color ? bannerSectionValue[0]?.button_color : '#000',
                button_text_color: bannerSectionValue[0]?.button_text_color,
                sort_order: bannerSectionValue[0]?.sort_order,
                is_button_transparent: bannerSectionValue[0]?.is_button_transparent,
                button_hover_color: bannerSectionValue[0]?.button_hover_color ? bannerSectionValue[0]?.button_hover_color : '#000',
                button_text_hover_color: bannerSectionValue[0]?.button_text_hover_color ? bannerSectionValue[0]?.button_text_hover_color : '#000',
            })
        }
    }, [bannerSectionValue, selectedValue])

    // ** The function to add a banner.
    const addBanner = async (data: any): Promise<void> => {
        const formData = new FormData();

        // Helper to append only non-empty values
        const appendIfExists = (key: string, value: any) => {
            if (value !== undefined && value !== null && value !== "") {
                formData.append(key, value);
            }
        };

        // Append form fields conditionally
        appendIfExists("title", data.title);
        appendIfExists("description", selectedValue?.description);
        appendIfExists("link", selectedValue?.link);
        appendIfExists("sort_order", data.sort_order);
        appendIfExists("button_name", selectedValue?.button_label);
        appendIfExists("button_color", selectedValue?.button_color);
        appendIfExists("button_text_color", selectedValue?.button_text_color);
        appendIfExists("button_hover_color", selectedValue?.button_hover_color);
        appendIfExists("button_text_hover_color", selectedValue?.button_text_hover_color);
        formData.append("is_button_transparent", selectedValue?.is_button_transparent ? "1" : "0");

        // Append image only if file exists
        if (selectedValue?.imageFile) {
            formData.append("image", selectedValue.imageFile);
        }

        setIsLoading(true);

        try {
            const response = await TEMPLATE_SIX_BANNER_ADD(formData);

            if (response.code === 200 || response.code === "200") {
                getAllBannerDataApi({ no_pagination: 1 });
                setIsAddOrDeleteMode(true)
                toast.success(response.message);
            } else {
                toast.error(response.message);
            }
        } catch (error: any) {
            toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        } finally {
            setIsLoading(false);
        }
    };

    // ** The function to get all banner data.

    const getAllBannerDataApi = async (bPagination: ICommonPagination) => {
        try {
            const data = await TEMPLATE_SIX_BANNER_GET_ALL(bPagination);

            // Check if the response code indicates success
            if (data.code === 200 || data.code === "200") {
                const finalData: any[] = [];

                // Map the response data to the desired format
                data?.data.map((item: any) => {
                    const data = {
                        id: item?.id,
                        title: item?.title,
                        description: item?.description,
                        link: item?.link,
                        button_name: item?.button_name,
                        button_color: item?.button_color,
                        button_text_color: item?.button_text_color,
                        sort_order: item?.sort_order,
                        is_button_transparent: item?.is_button_transparent,
                        button_hover_color: item?.button_hover_color,
                        button_text_hover_color: item?.button_text_hover_color,
                        imageFile: '',
                        getImageShow: item?.image_path,
                        removeImage: '0',
                        is_active: item?.is_active === "1" ? true : false
                    };
                    finalData?.push(data);
                });
                if (isAddOrDeleteMode) {
                    setSelectedValue({
                        id: data?.data[0]?.id,
                        title: data?.data[0]?.title,
                        button_label: data?.data[0]?.button_name ?? '',
                        description: data?.data[0]?.description ?? '',
                        getImageShow: data?.data[0]?.image_path,
                        link: data?.data[0]?.link ?? '',
                        is_active: data?.data[0]?.is_active === "1" ? true : false,
                        button_color: data?.data[0]?.button_color ?? '#000',
                        button_text_color: data?.data[0]?.button_text_color ?? '#000',
                        sort_order: data?.data[0]?.sort_order ?? '',
                        is_button_transparent: data?.data[0]?.is_button_transparent,
                        button_hover_color: data?.data[0]?.button_hover_color ?? '#000',
                        button_text_hover_color: data?.data[0]?.button_text_hover_color ?? '#000',
                    })
                    setValue("title", data?.data[0]?.title)
                    setValue("sort_order", data?.data[0]?.sort_order)
                }

                setBannerSectionValue(finalData);
            } else {
                // Display error message if response code indicates failure
                return toast.error(data.message);
            }
        } catch (e: any) {
            // Handle any errors that occur during the API call
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    }

    useEffect(() => {
        getAllBannerDataApi({ no_pagination: 1 })
    }, [])

    // ** The function to edit a banner.

    const editBannerDataApi = async (data: any): Promise<boolean> => {
        const formData = new FormData();

        const appendIfExists = (key: string, value: any) => {
            if (value !== undefined && value !== null) {
                formData.append(key, value);
            }
        };

        appendIfExists("id", selectedValue?.id);
        appendIfExists("title", data.title);
        appendIfExists("description", selectedValue?.description);
        appendIfExists("link", selectedValue?.link);
        appendIfExists("sort_order", data.sort_order);
        appendIfExists("button_name", selectedValue?.button_label);
        appendIfExists("button_color", selectedValue?.button_color);
        appendIfExists("button_text_color", selectedValue?.button_text_color);
        appendIfExists("button_hover_color", selectedValue?.button_hover_color);
        appendIfExists("button_text_hover_color", selectedValue?.button_text_hover_color);
        appendIfExists('is_button_transparent', selectedValue?.is_button_transparent);

        if (selectedValue?.imageFile) {
            formData.append("image", selectedValue.imageFile);
        }

        setIsLoading(true);

        try {
            const response = await TEMPLATE_SIX_BANNER_EDIT(selectedValue?.id, formData);
            if (response?.code === 200 || response?.code === "200") {
                getAllBannerDataApi({ no_pagination: 1 });
                toast.success(response?.message);

                return true;
            } else {
                toast.error(response?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        } finally {
            setIsLoading(false);
        }

        return false;
    };


    // ** The function to active/inactive a banner.

    const activeStatusDataApi = async (checked: boolean) => {
        try {
            const data = await TEMPLATE_SIX_BANNER_STATUS(selectedValue.id)
            if (data.code === 200 || data.code === "200") {
                toast.success("Successfully updated")
                getAllBannerDataApi({ no_pagination: 1 })

                return true
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)

        }
    }

    // * The function to delete a banner.
    const deleteBannerDataApi = async (): Promise<void> => {
        try {
            const data = await TEMPLATE_SIX_BANNER_DELETE(selectedValue && selectedValue?.id);
            if (data.code === 200 || data.code === "200") {
                toast.success(data.message);
                setShowModel(!showModel)
                reset()
                setSelectedValue({})
                getAllBannerDataApi({ no_pagination: 1 })
                setIsAddOrDeleteMode(true)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            // Handle any errors that occur during the API call
            toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }
    }

    // ** The function to handle the form submission.
    const onSubmit = (data: any) => {
        if (selectedValue?.id) {
            editBannerDataApi(data)
        } else {
            addBanner(data)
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
            value: selectedValue?.button_color || '#000',
            setValue: (value: any) => setSelectedValue((prev: any) => ({
                ...prev,
                button_color: value
            }))
        },
        {
            label: 'Button Text Color',
            value: selectedValue?.button_text_color || '#000',
            setValue: (value: any) => setSelectedValue((prev: any) => ({
                ...prev,
                button_text_color: value
            }))
        },
        {
            label: 'Button Hover Color',
            value: selectedValue?.button_hover_color || '#000',
            setValue: (value: any) => setSelectedValue((prev: any) => ({
                ...prev,
                button_hover_color: value
            }))
        },
        {
            label: 'Button Text Hover Color',
            value: selectedValue?.button_text_hover_color || '#000',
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

    return (
        <Box sx={{ marginTop: '25px' }}>
            <Card sx={{ padding: '25px' }}>
                <Box sx={{ marginBottom: '10px' }}>
                    <Typography sx={{ fontSize: '20px !important', fontWeight: '600', lineHeight: '15px', color: 'black', mb: '20px', mt: '25px' }}>Banner Section</Typography>
                </Box>
                <Box>
                    {
                        selectedValue?.id && <Box sx={{ display: 'flex', justifyContent: 'end', alignItems: 'center' }}>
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
                        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }} justifyContent="center">
                            <Grid item xs={12} sm={12} md={12} lg={6}>
                                <Box>
                                    {selectedValue?.imageFile || selectedValue?.getImageShow ? (
                                        <Box style={{ position: 'relative' }}>
                                            {selectedValue?.imageFile?.type === 'video/mp4' ||
                                                selectedValue?.getImageShow?.endsWith('.mp4') ? (
                                                <video
                                                    src={
                                                        selectedValue?.imageFile
                                                            ? URL.createObjectURL(selectedValue?.imageFile as any)
                                                            : `${webSetting?.image_base_url}${selectedValue?.getImageShow}`
                                                    }
                                                    style={{
                                                        width: '100%',
                                                        height: '500px',
                                                        display: 'block',
                                                        objectFit: 'cover'
                                                    }}
                                                    controls={true}
                                                    autoPlay={true}
                                                    muted={true}
                                                    loop={true}
                                                />
                                            ) : (
                                                <img
                                                    src={
                                                        selectedValue?.imageFile
                                                            ? URL.createObjectURL(selectedValue?.imageFile as any)
                                                            : `${webSetting?.image_base_url}${selectedValue?.getImageShow}`
                                                    }
                                                    style={{
                                                        width: '100%',
                                                        height: '400px',
                                                        display: 'block',
                                                        objectFit: 'cover'
                                                    }}
                                                />
                                            )}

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
                                                    transition: 'background-color 0.3s, transform 0.3s'
                                                }}
                                            >
                                                <Icon icon='tabler:trash' fontSize='1rem' color='#B00101' />
                                            </IconButton>
                                        </Box>
                                    ) : (
                                        <FormControl fullWidth sx={{ mb: 4 }}>
                                            <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Upload Image or video
                                                <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                                                    ({`${imageMsg}: 1920 x 1080`})
                                                </span>
                                                <span style={{ color: 'red' }}> *</span>
                                            </Typography>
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
                                                                imageFile: file
                                                            }))
                                                        }}
                                                        removeimage={!selectedValue?.imageFile ? 1 : 0}
                                                        error={errors.image && errors.image}
                                                        required={true}
                                                    />
                                                )}
                                            />
                                        </FormControl>
                                    )}
                                </Box>
                                <Box display="flex" gap={2} flexWrap="wrap" mt={10} ml={3} mr={3}>
                                    {bannerSectionValue?.map((t: any, index: any) => (
                                        <Box
                                            key={index}
                                            sx={{ border: t?.id === selectedValue?.id ? '3px solid rgb(194, 194, 194)' : '', position: 'relative' }}
                                        >
                                            {t?.imageFile?.type === 'video/mp4' || t?.getImageShow?.endsWith('.mp4') ? (
                                                <video
                                                    src={
                                                        t?.imageFile
                                                            ? URL.createObjectURL(t?.imageFile as any)
                                                            : `${webSetting?.image_base_url}${t?.getImageShow}`
                                                    }
                                                    style={{
                                                        width: '200px',
                                                        height: '150px',
                                                        display: 'block',
                                                        objectFit: 'cover',
                                                        cursor: 'pointer'
                                                    }}
                                                    autoPlay={true}
                                                    muted={true}
                                                    loop={true}
                                                />
                                            ) : (
                                                <img
                                                    src={
                                                        t?.imageFile
                                                            ? URL.createObjectURL(t?.imageFile as any)
                                                            : `${webSetting?.image_base_url}${t.getImageShow}`
                                                    }
                                                    alt='template'
                                                    style={{
                                                        width: '200px',
                                                        height: '150px',
                                                        display: 'block',
                                                        objectFit: 'cover',
                                                        cursor: 'pointer'
                                                    }}
                                                />
                                            )}
                                            <IconButton
                                                disabled={isDisabledDel}
                                                onClick={() => {
                                                    setId(t?.id)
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
                                    <Box
                                        sx={{ background: '#E8E8E8' }}
                                    >
                                        <Box
                                            style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '200px', height: '90px' }}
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
                                        </Box>
                                    </Box>
                                </Box>
                            </Grid>
                            <Grid item xs={12} sm={12} md={12} lg={6}>
                                <Grid container spacing={2}>
                                    <Grid item xs={3} lg={3} md={3} sx={{ mb: 2 }}>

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

                                    </Grid>
                                    <Grid item xs={9} lg={9} md={9} sx={{ mb: 2 }}>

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
                                                        fullWidth
                                                        disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                        autoFocus
                                                        size='small'
                                                        value={selectedValue?.title || ''}
                                                        label=''
                                                        onChange={(e) => setSelectedValue((prevState: any) => ({ ...prevState, title: e.target.value }))}
                                                        error={Boolean(errors.title)}
                                                        {...field}
                                                    />
                                                )}
                                            />
                                            {errors.title && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
                                        </FormControl>
                                    </Grid>

                                    <Grid item xs={6} lg={6} md={6}>
                                        <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Button Label
                                        </Typography>
                                        <TextField
                                            disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                            sx={{ mb: 2 }}
                                            fullWidth
                                            size='small'
                                            value={selectedValue?.button_label || ""}
                                            onChange={(event: any) => setSelectedValue((prev: any) => ({
                                                ...prev,
                                                button_label: event.target.value,
                                            }))}
                                        />
                                    </Grid>
                                    <Grid item xs={6} lg={6} md={6}>
                                        <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Link
                                        </Typography>
                                        <TextField
                                            sx={{ mb: 2 }}
                                            fullWidth
                                            disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                            size='small'
                                            value={selectedValue?.link || ""}
                                            onChange={(event: any) => setSelectedValue((prev: any) => ({
                                                ...prev,
                                                link: event.target.value,
                                            }))}
                                        />
                                    </Grid>
                                    <Grid item xs={12} lg={12} md={12}>
                                        <FormControlLabel sx={{ mb: 2 }} control={<Switch disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                            checked={selectedValue?.is_button_transparent === '1' ? true : false} onChange={(e, check) => {
                                                setSelectedValue((prevState: any) => ({
                                                    ...prevState, is_button_transparent: check === true ? '1' : '0'

                                                }))
                                            }} size="medium" color='primary' />} label='Button Transparent' />
                                    </Grid>
                                </Grid>
                                <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }} alignItems='center'>
                                    {colorSettingData?.map((item: any) => (
                                        <Grid item xs={6} >
                                            <Label14Medium sx={{ color: '#161616' }}>{item?.label}</Label14Medium>
                                            <Box sx={{ display: 'flex', alignItems: 'center', pt: '5px', gap: 2 }}>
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
                                                <TccInput disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                    type="text" value={item?.value} onChange={(event: any) => item?.setValue(event.target.value)} size='small' />
                                            </Box>
                                        </Grid>
                                    ))}
                                </Grid>
                                <Grid item xs={12} lg={12} md={12}>
                                    <Box sx={{ my: 4 }}>
                                        <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Description
                                        </Typography>
                                        <Editor
                                            disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                            onChange={(value: any) => {
                                                handleEditorChange(value)
                                            }}
                                            value={selectedValue?.description || ""}
                                            label={"Description"}
                                        />
                                    </Box>
                                </Grid>
                            </Grid>
                        </Grid>
                        <Box sx={{ display: ' flex', justifyContent: 'end' }}>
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
export default HomePageBannerSection
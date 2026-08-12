import React, { useRef } from "react";
import { useState, ReactNode, MouseEvent, useEffect, useContext } from 'react'
import { Box, Button, Card, FormControl, FormControlLabel, FormHelperText, Grid, IconButton, Switch, TextField, Typography } from "@mui/material";
import { Icon } from "@iconify/react"
import toast from "react-hot-toast";
import { appErrors, FIELD_REQUIRED } from "src/AppConstants";
import SingleImageUpload from "src/customComponents/Form-Elements/file-upload/single-image-upload";
import { ICommonPagination } from "src/data/interface";
import { TEMPLATE_SEVEN_BANNER_ADD, TEMPLATE_SEVEN_GET_ALL_OFFER, TEMPLATE_SEVEN_GET_ALL_SLIDER, TEMPLATE_SEVEN_POST_SLIDER, TEMPLATE_SEVEN_SLIDER_DELETE, TEMPLATE_SEVEN_SLIDER_EDIT, TEMPLATE_SEVEN_SLIDER_PATCH, TEMPLATE_TWO_BANNER_ADD, TEMPLATE_TWO_BANNER_DELETE, TEMPLATE_TWO_BANNER_EDIT, TEMPLATE_TWO_BANNER_GET_ALL, TEMPLATE_TWO_BANNER_STATUS } from "src/services/AdminServices";
import DeleteDataModel from "src/customComponents/delete-model";
import TccInput from "src/customComponents/Form-Elements/inputField";
import { Controller, set, useForm } from "react-hook-form";
import { getWebSetting } from "src/utils/helper";
import { useRouter } from "next/router";
import { usePermissions } from "src/customComponents/IsDisabled";
import { Label14Medium } from "src/componets/typography";
import WebButton from "src/componets/Button";
import { imageMsg, videoExtension } from "src/data/enum";
const BannerSlider = () => {
    const webSetting = getWebSetting();
    const router = useRouter()
    const currentpath = router.pathname
    const { isDisabledAdd, isDisabledEdit, isDisabledDel } = usePermissions(currentpath)
    const [bannerSectionValue, setBannerSectionValue] = useState([
        {
            id: '',
            title: '',
            sub_title: '',
            button_label: '',
            link: '',
            Details: '',
            imageFile: '',
            sub_description: '',
            getImageShow: '',
            removeImage: '0',
            is_active: false,
            button_color: '#000',
            button_text_color: '#000',
            sort_order: '',
            is_button_transparent: '',
            button_hover_color: '#000',
            button_text_hover_color: '#000',
            title_color: '#000',
            sub_title_color: '#000',
            description_color: '#000',
            sub_description_color: '#000'
        }
    ])

    const [id, setId] = useState('')
    const [selectedValue, setSelectedValue] = useState<any>();
    const [showModel, setShowModel] = useState(false)
    const [isLoader, setIsLoader] = useState(false)
    const [isAddOrDeleteMode, setIsAddOrDeleteMode] = useState(false)

    const defaultValues = {
        image: '',
        title: '',
        sort_order: '',
        sub_title: '',
        link: '',
        Details: '',
        sub_description: ''
    }

    const {
        control,
        setValue,
        reset,
        handleSubmit,
        formState: { errors }
    } = useForm({
        defaultValues
    })


    // Add Banner Section API
    const addBannerApi = async (data: any) => {
        const appendIfExists = (key: string, value: any) => {
            if (value !== undefined && value !== null) {
                formData.append(key, value);
            }
        };
        setIsLoader(true)
        const formData = new FormData()
        appendIfExists("bg_image", selectedValue?.imageFile || "")
        appendIfExists("title", data?.title || '')
        appendIfExists("sub_title", data?.sub_title || '')
        appendIfExists("description", data?.Details || '')
        appendIfExists("sub_description", data?.sub_description || '')
        appendIfExists("link", selectedValue?.link || '')
        appendIfExists("button_name", selectedValue?.button_label || '')
        appendIfExists("sort_order", data?.sort_order || '')
        appendIfExists("button_color", selectedValue?.button_color || "#000");
        appendIfExists("button_text_color", selectedValue?.button_text_color || "#000");
        appendIfExists("button_hover_color", selectedValue?.button_hover_color || "#000");
        appendIfExists("button_text_hover_color", selectedValue?.button_text_hover_color || "#000");
        appendIfExists("is_button_transparent", selectedValue.is_button_transparent ? "1" : "0")
        appendIfExists("title_color", selectedValue?.title_color || "#000");
        appendIfExists("sub_title_color", selectedValue?.sub_title_color || "#000");
        appendIfExists("description_color", selectedValue?.description_color || "#000");
        appendIfExists("sub_description_color", selectedValue?.sub_description_color || "#000");
        try {
            const data = await TEMPLATE_SEVEN_POST_SLIDER(formData)
            if (data.code === 200 || data.code === "200") {
                getAllBannerDataApi({ no_pagination: 1 })
                setIsAddOrDeleteMode(true)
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
    }

    // Get Banner section API
    const getAllBannerDataApi = async (bPagination: ICommonPagination) => {
        try {
            const data = await TEMPLATE_SEVEN_GET_ALL_SLIDER(bPagination);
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
                        sub_description: item?.sub_description,
                        Details: item?.description,
                        getImageShow: item?.bg_image_path,
                        sort_order: item?.sort_order,
                        is_active: item?.is_active === "1" ? true : false,
                        button_color: item?.button_color ? item?.button_color : '#000',
                        button_text_color: item?.button_text_color ? item?.button_text_color : '#000',
                        is_button_transparent: item?.is_button_transparent,
                        button_hover_color: item?.button_hover_color ? item?.button_hover_color : '#000',
                        button_text_hover_color: item?.button_text_hover_color ? item?.button_text_hover_color : '#000',
                        title_color: item?.title_color ? item?.title_color : '#000',
                        sub_title_color: item?.sub_title_color ? item?.sub_title_color : '#000',
                        description_color: item?.description_color ? item?.description_color : '#000',
                        sub_description_color: item?.sub_description_color ? item?.sub_description_color : '#000',
                    }
                    finalData?.push(data)
                })
                setId(data?.data[0]?.id)


                if (isAddOrDeleteMode) {
                    setSelectedValue({
                        id: data?.data[0]?.id,
                        title: data?.data[0]?.title,
                        button_label: data?.data[0]?.button_name,
                        description: data?.data[0]?.description === "null" ? '' : data?.data[0]?.description,
                        getImageShow: data?.data[0]?.bg_image_path,
                        link: data?.data[0]?.link === "null" ? '' : data?.data[0]?.link,
                        is_active: data?.data[0]?.is_active === "1" ? true : false,
                        button_color: data?.data[0]?.button_color === "null" ? '#000' : data?.data[0]?.button_color,
                        button_text_color: data?.data[0]?.button_text_color === "null" ? '#000' : data?.data[0]?.button_text_color,
                        sort_order: data?.data[0]?.sort_order ? data?.data[0]?.sort_order : '',
                        is_button_transparent: data?.data[0]?.is_button_transparent,
                        button_hover_color: data?.data[0]?.button_hover_color === "null" ? '#000' : data?.data[0]?.button_hover_color,
                        button_text_hover_color: data?.data[0]?.button_text_hover_color === "null" ? '#000' : data?.data[0]?.button_text_hover_color,
                        title_color: data?.data[0]?.title_color === "null" ? '#000' : data?.data[0]?.title_color,
                        sub_title_color: data?.data[0]?.sub_title_color === "null" ? '#000' : data?.data[0]?.sub_title_color,
                        description_color: data?.data[0]?.description_color === "null" ? '#000' : data?.data[0]?.description_color,
                        sub_description_color: data?.data[0]?.sub_description_color === "null" ? '#000' : data?.data[0]?.sub_description_color,
                    })
                    setValue("title", data?.data[0]?.title)
                    setValue("sort_order", data?.data[0]?.sort_order)
                    setValue('sub_title', data?.data[0]?.sub_title)
                    setValue('sub_description', data?.data[0]?.sub_description)
                    setValue('Details', data?.data[0]?.description)
                    setValue('link', data?.data[0]?.link)
                    setId(data?.data[0]?.id)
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
        getAllBannerDataApi({ no_pagination: 1 })
    }, [])

    useEffect(() => {
        if (selectedValue?.sort_order === '' || selectedValue === undefined) {
            setValue("title", bannerSectionValue[0]?.title)
            setValue("sort_order", bannerSectionValue[0]?.sort_order)
            setValue("sub_title", bannerSectionValue[0]?.sub_title)
            setValue("sub_description", bannerSectionValue[0]?.sub_description)
            setValue("Details", bannerSectionValue[0]?.Details)
            setSelectedValue({
                id: bannerSectionValue[0]?.id,
                title: bannerSectionValue[0]?.title,
                sub_title: bannerSectionValue[0]?.sub_title,
                link: bannerSectionValue[0]?.link,
                button_label: bannerSectionValue[0]?.button_label === "undefined" ? '' : bannerSectionValue[0]?.button_label,
                imageFile: bannerSectionValue[0]?.imageFile,
                getImageShow: bannerSectionValue[0]?.getImageShow,
                removeImage: '0',
                is_active: bannerSectionValue[0]?.is_active,
                button_color: bannerSectionValue[0]?.button_color === "undefined" ? '#000' : bannerSectionValue[0]?.button_color,
                button_text_color: bannerSectionValue[0]?.button_text_color === "undefined" ? '#000' : bannerSectionValue[0]?.button_text_color,
                sort_order: bannerSectionValue[0]?.sort_order,
                is_button_transparent: bannerSectionValue[0]?.is_button_transparent,
                button_hover_color: bannerSectionValue[0]?.button_hover_color === "undefined" ? '#000' : bannerSectionValue[0]?.button_hover_color,
                button_text_hover_color: bannerSectionValue[0]?.button_text_hover_color === "undefined" ? '#000' : bannerSectionValue[0]?.button_text_hover_color,
                title_color: bannerSectionValue[0]?.title_color === "undefined" ? '#000' : bannerSectionValue[0]?.title_color,
                sub_title_color: bannerSectionValue[0]?.sub_title_color === "undefined" ? '#000' : bannerSectionValue[0]?.sub_title_color,
                description_color: bannerSectionValue[0]?.description_color === "undefined" ? '#000' : bannerSectionValue[0]?.description_color,
                sub_description_color: bannerSectionValue[0]?.sub_description_color === "undefined" ? '#000' : bannerSectionValue[0]?.sub_description_color,
            })
        }
    }, [bannerSectionValue, selectedValue])

    // Edit Banner section  API
    const editBannerDataApi = async (data: any) => {
        const appendIfExists = (key: string, value: any) => {
            if (value !== undefined && value !== null) {
                formData.append(key, value);
            }
        };
        setIsLoader(true)
        const formData = new FormData()
        const id = selectedValue?.id
        appendIfExists("id", selectedValue?.id)
        appendIfExists("bg_image", selectedValue?.imageFile || "")
        appendIfExists("title", data?.title)
        appendIfExists("sub_title", data?.sub_title)
        appendIfExists("description", data?.Details)
        appendIfExists("sub_description", data?.sub_description)
        appendIfExists("link", selectedValue?.link)
        appendIfExists("button_name", selectedValue?.button_label)
        appendIfExists("sort_order", data?.sort_order)
        appendIfExists("button_color", selectedValue?.button_color)
        appendIfExists("button_text_color", selectedValue?.button_text_color)
        appendIfExists("button_hover_color", selectedValue?.button_hover_color)
        appendIfExists("button_text_hover_color", selectedValue?.button_text_hover_color)
        appendIfExists("is_button_transparent", selectedValue?.is_button_transparent)
        appendIfExists("title_color", selectedValue?.title_color);
        appendIfExists("sub_title_color", selectedValue?.sub_title_color);
        appendIfExists("description_color", selectedValue?.description_color);
        appendIfExists("sub_description_color", selectedValue?.sub_description_color);
        try {
            const data = await TEMPLATE_SEVEN_SLIDER_EDIT(formData, id)
            if (data.code === 200 || data.code === "200") {
                getAllBannerDataApi({ no_pagination: 1 })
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
    }

    // Banner section status API 
    const activeStatusDataApi = async (checked: boolean) => {
        const payload = {
            "is_active": checked ? '1' : '0',
        }
        try {
            const datas = await TEMPLATE_SEVEN_SLIDER_PATCH(payload, id)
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
        const payload = {
            "id": id
        }
        try {
            const data = await TEMPLATE_SEVEN_SLIDER_DELETE(id);
            if (data.code === 200 || data.code === "200") {
                toast.success(data.message);
                setShowModel(!showModel)
                setIsAddOrDeleteMode(true)
                setSelectedValue({})
                getAllBannerDataApi({ no_pagination: 1 })
            } else {
                toast.error(data.message)
            }
        } catch (error) {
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
            label: 'Title Color',
            value: selectedValue?.title_color || "#000",
            setValue: (value: any) => setSelectedValue((prev: any) => ({
                ...prev,
                title_color: value
            }))
        },
        {
            label: 'Sub Title Color',
            value: selectedValue?.sub_title_color || "#000",
            setValue: (value: any) => setSelectedValue((prev: any) => ({
                ...prev,
                sub_title_color: value
            }))
        },
        {
            label: 'Description Color',
            value: selectedValue?.description_color || "#000",
            setValue: (value: any) => setSelectedValue((prev: any) => ({
                ...prev,
                description_color: value
            }))
        },
        {
            label: 'Sub Description Color',
            value: selectedValue?.sub_description_color || "#000",
            setValue: (value: any) => setSelectedValue((prev: any) => ({
                ...prev,
                sub_description_color: value
            }))
        },
        {
            label: 'Button Color',
            value: selectedValue?.button_color || "#000",
            setValue: (value: any) => setSelectedValue((prev: any) => ({
                ...prev,
                button_color: value
            }))
        },
        {
            label: 'Button Text Color',
            value: selectedValue?.button_text_color || "#000",
            setValue: (value: any) => setSelectedValue((prev: any) => ({
                ...prev,
                button_text_color: value
            }))
        },
        {
            label: 'Button Hover Color',
            value: selectedValue?.button_hover_color || "#000",
            setValue: (value: any) => setSelectedValue((prev: any) => ({
                ...prev,
                button_hover_color: value
            }))
        },
        {
            label: 'Button Text Hover Color',
            value: selectedValue?.button_text_hover_color || "#000",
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

    const onSubmit = (data: any) => {
        if (selectedValue?.id) {
            editBannerDataApi(data)
        } else {
            addBannerApi(data)
        }
    }

    return (
        <>
            <Box>
                <Box sx={{ mb: 5 }}>
                    <Typography sx={{ color: 'black', fontSize: 18 }}>
                        Add Slider
                    </Typography>
                </Box>

                <form onSubmit={handleSubmit(onSubmit)}>
                    {selectedValue?.id &&
                        <Box sx={{ display: 'flex', justifyContent: 'end', alignItems: 'center' }}>
                            <FormControlLabel sx={{ mt: 4 }} control={<Switch disabled={isDisabledEdit}
                                checked={selectedValue?.is_active} onChange={(e, check) => {
                                    activeStatusDataApi(check)
                                    setSelectedValue((prev: any) => ({
                                        ...prev,
                                        is_active: check
                                    }))
                                }} size="medium" color='primary' />} label='Active / Inactive' />
                        </Box>
                    }
                    <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }} justifyContent="center">
                        <Grid item xs={12} sm={12} md={12} xl={4}>
                            <Box>
                                {selectedValue?.imageFile || selectedValue?.getImageShow ?
                                    <Box style={{ position: 'relative' }}>
                                        {selectedValue?.imageFile && selectedValue?.imageFile?.type?.startsWith('video') ? (
                                            <video
                                                src={URL.createObjectURL(selectedValue?.imageFile as any)}
                                                controls
                                                style={{
                                                    width: '100%',
                                                    height: '400px',
                                                    display: 'block',
                                                    objectFit: 'cover',
                                                }}
                                            />
                                        ) : selectedValue?.getImageShow && (selectedValue?.getImageShow?.endsWith(videoExtension.mp4) || selectedValue?.getImageShow?.endsWith(videoExtension?.mov) || selectedValue?.getImageShow?.endsWith(videoExtension?.avi) || selectedValue?.getImageShow?.endsWith(videoExtension?.mkv)) ? (
                                            <video
                                                src={`${webSetting?.image_base_url}${selectedValue?.getImageShow}`}
                                                controls
                                                style={{
                                                    width: '100%',
                                                    height: '400px',
                                                    display: 'block',
                                                    objectFit: 'cover',
                                                }}
                                            />
                                        ) : (
                                            <img
                                                src={selectedValue?.imageFile ? URL.createObjectURL(selectedValue?.imageFile as any) : `${webSetting?.image_base_url}${selectedValue?.getImageShow}`}
                                                style={{
                                                    width: '100%',
                                                    height: '400px',
                                                    display: 'block',
                                                    objectFit: 'cover',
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
                                                transition: 'background-color 0.3s, transform 0.3s',
                                            }}
                                        >
                                            <Icon icon='tabler:trash' fontSize='1rem' color='#B00101' />
                                        </IconButton>
                                    </Box>
                                    :
                                    <FormControl fullWidth sx={{ mb: 4 }}>
                                    <Label14Medium sx={{ color: '#161616' }}>Upload Image
                                           <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                                                    ({`${imageMsg}: 1400 x 1250`})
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
                                                    required={true}
                                                    isOnlyImage={false}
                                                    isVideoAllowed={true}
                                                />
                                            )}
                                        />
                                    </FormControl>
                                }
                            </Box>
                            <Box display="flex" gap={2} flexWrap="wrap" mt={10} ml={3} mr={3}>
                                {bannerSectionValue?.map((t: any, index: any) => (
                                    // eslint-disable-next-line react/jsx-key
                                    <Box
                                        sx={{ border: t?.id === selectedValue?.id ? '3px solid rgb(194, 194, 194)' : '', position: 'relative' }}
                                    >
                                        {t?.imageFile && t?.imageFile?.type?.startsWith('video') ? (
                                            <video
                                                src={URL.createObjectURL(t?.imageFile as any)}
                                                style={{
                                                    width: '200px',
                                                    height: '90px',
                                                    display: 'block',
                                                    objectFit: 'cover',
                                                    cursor: 'pointer',
                                                }}
                                                onClick={() => {
                                                    const findObject: any = bannerSectionValue.find((item: any) => item?.id === t?.id)
                                                    setValue('title', findObject?.title)
                                                    setIsAddOrDeleteMode(false)
                                                    setValue('sort_order', findObject?.sort_order || "")
                                                    setValue('sub_title', findObject?.sub_title)
                                                    setValue('Details', findObject?.Details)
                                                    setValue('sub_description', findObject?.sub_description)
                                                    setSelectedValue({
                                                        id: findObject?.id,
                                                        title: findObject?.title,
                                                        button_label: findObject?.button_label === "undefined" ? '' : findObject?.button_label,
                                                        sub_heading: findObject?.sub_heading === "undefined" ? '' : findObject?.sub_heading,
                                                        imageFile: findObject?.imageFile,
                                                        Details: findObject?.Details === "undefined" ? '' : findObject?.Details,
                                                        sub_description: findObject?.description === "undefined" ? '' : findObject?.description,
                                                        link: findObject?.link === "undefined" ? '' : findObject?.link,
                                                        getImageShow: findObject?.getImageShow,
                                                        removeImage: '0',
                                                        is_active: findObject?.is_active === "undefined" ? '' : findObject?.is_active,
                                                        button_color: findObject?.button_color === "undefined" ? '#000' : findObject?.button_color,
                                                        button_text_color: findObject?.button_text_color === "undefined" ? '#000' : findObject?.button_text_color,
                                                        sort_order: findObject?.sort_order || "",
                                                        is_button_transparent: findObject?.is_button_transparent,
                                                        button_hover_color: findObject?.button_hover_color === "undefined" ? '#000' : findObject?.button_hover_color,
                                                        button_text_hover_color: findObject?.button_text_hover_color === "undefined" ? '#000' : findObject?.button_text_hover_color,
                                                    })
                                                    setId(t?.id)
                                                }}
                                            />
                                        ) : t?.getImageShow && (t?.getImageShow?.endsWith(videoExtension.mp4) || t?.getImageShow?.endsWith(videoExtension?.mov) || t?.getImageShow?.endsWith(videoExtension?.avi) || t?.getImageShow?.endsWith(videoExtension?.mkv)) ? (
                                            <video
                                                src={`${webSetting?.image_base_url}${t.getImageShow}`}
                                                style={{
                                                    width: '200px',
                                                    height: '90px',
                                                    display: 'block',
                                                    objectFit: 'cover',
                                                    cursor: 'pointer',
                                                }}
                                                onClick={() => {
                                                    const findObject: any = bannerSectionValue.find((item: any) => item?.id === t?.id)
                                                    setValue('title', findObject?.title)
                                                    setIsAddOrDeleteMode(false)
                                                    setValue('sort_order', findObject?.sort_order || "")
                                                    setValue('sub_title', findObject?.sub_title)
                                                    setValue('Details', findObject?.Details)
                                                    setValue('sub_description', findObject?.sub_description)
                                                    setSelectedValue({
                                                        id: findObject?.id,
                                                        title: findObject?.title,
                                                        button_label: findObject?.button_label === "undefined" ? '' : findObject?.button_label,
                                                        sub_heading: findObject?.sub_heading === "undefined" ? '' : findObject?.sub_heading,
                                                        imageFile: findObject?.imageFile,
                                                        Details: findObject?.Details === "undefined" ? '' : findObject?.Details,
                                                        sub_description: findObject?.description === "undefined" ? '' : findObject?.description,
                                                        link: findObject?.link === "undefined" ? '' : findObject?.link,
                                                        getImageShow: findObject?.getImageShow,
                                                        removeImage: '0',
                                                        is_active: findObject?.is_active === "undefined" ? '' : findObject?.is_active,
                                                        button_color: findObject?.button_color === "undefined" ? '#000' : findObject?.button_color,
                                                        button_text_color: findObject?.button_text_color === "undefined" ? '#000' : findObject?.button_text_color,
                                                        sort_order: findObject?.sort_order || "",
                                                        is_button_transparent: findObject?.is_button_transparent,
                                                        button_hover_color: findObject?.button_hover_color === "undefined" ? '#000' : findObject?.button_hover_color,
                                                        button_text_hover_color: findObject?.button_text_hover_color === "undefined" ? '#000' : findObject?.button_text_hover_color,
                                                    })
                                                    setId(t?.id)
                                                }}
                                            />
                                        ) : (
                                            <img
                                                src={t?.imageFile ? URL.createObjectURL(t?.imageFile as any) : `${webSetting?.image_base_url}${t.getImageShow}`}
                                                alt='template'
                                                style={{
                                                    width: '200px',
                                                    height: '90px',
                                                    display: 'block',
                                                    objectFit: 'cover',
                                                    cursor: 'pointer',
                                                }}
                                                onClick={() => {
                                                    const findObject: any = bannerSectionValue.find((item: any) => item?.id === t?.id)
                                                    setValue('title', findObject?.title)
                                                    setIsAddOrDeleteMode(false)
                                                    setValue('sort_order', findObject?.sort_order || "")
                                                    setValue('sub_title', findObject?.sub_title)
                                                    setValue('Details', findObject?.Details)
                                                    setValue('sub_description', findObject?.sub_description)
                                                    setSelectedValue({
                                                        id: findObject?.id,
                                                        title: findObject?.title,
                                                        button_label: findObject?.button_label === "undefined" ? '' : findObject?.button_label,
                                                        sub_heading: findObject?.sub_heading === "undefined" ? '' : findObject?.sub_heading,
                                                        imageFile: findObject?.imageFile,
                                                        Details: findObject?.Details === "undefined" ? '' : findObject?.Details,
                                                        sub_description: findObject?.description === "undefined" ? '' : findObject?.description,
                                                        link: findObject?.link === "undefined" ? '' : findObject?.link,
                                                        getImageShow: findObject?.getImageShow,
                                                        removeImage: '0',
                                                        is_active: findObject?.is_active === "undefined" ? '' : findObject?.is_active,
                                                        button_color: findObject?.button_color === "undefined" ? '#000' : findObject?.button_color,
                                                        button_text_color: findObject?.button_text_color === "undefined" ? '#000' : findObject?.button_text_color,
                                                        sort_order: findObject?.sort_order || "",
                                                        is_button_transparent: findObject?.is_button_transparent,
                                                        button_hover_color: findObject?.button_hover_color === "undefined" ? '#000' : findObject?.button_hover_color,
                                                        button_text_hover_color: findObject?.button_text_hover_color === "undefined" ? '#000' : findObject?.button_text_hover_color,
                                                    })
                                                    setId(t?.id)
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
                                {bannerSectionValue.length !== 0 &&
                                    <Box
                                        sx={{ background: '#E8E8E8' }}
                                    >
                                        <Box
                                            style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '200px', height: '90px' }}
                                            onClick={() => {
                                                reset({
                                                    title: '',
                                                    sort_order: '',
                                                    sub_title: '',
                                                    sub_description: '',
                                                    Details: ''
                                                });
                                                setSelectedValue({});

                                                setSelectedValue({})
                                            }}>
                                            <Icon fontSize='1.8rem' icon='tabler:plus' color="#BEBEBE" style={{
                                                display: 'block',
                                                objectFit: 'cover',
                                                cursor: 'pointer',
                                            }}
                                            />
                                        </Box>
                                    </Box>}
                            </Box>
                        </Grid>
                        <Grid item xs={12} sm={12} md={12} xl={8} mt={4}>
                            <Grid container spacing={2}>
                                <Grid item xs={3} sx={{ mb: 2 }}>
                                    <Label14Medium sx={{ color: '#161616' }}>Sort Order
                                        <span style={{ color: 'red' }}> *</span>
                                    </Label14Medium>
                                    <FormControl fullWidth>
                                        <Controller
                                            name='sort_order'
                                            control={control}
                                            rules={{ required: true }}
                                            render={({ field }: any) => (
                                                <TextField
                                                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                    fullWidth
                                                    type="number"
                                                    size='small'
                                                    value={selectedValue?.sort_order || ""}
                                                    onChange={(event: any) => setSelectedValue((prev: any) => ({
                                                        ...prev,
                                                        sort_order: event.target.value,
                                                    }))}
                                                    error={Boolean(errors.sort_order && errors.sort_order)}
                                                    {...field}
                                                />
                                            )}
                                        />
                                        {errors.sort_order && errors.sort_order && <FormHelperText sx={{ color: 'error.main' }}>Sort order is required</FormHelperText>}
                                    </FormControl>
                                </Grid>
                                <Grid item xs={9} sx={{ mb: 2 }} >
                                    <Label14Medium sx={{ color: '#161616' }}>Title
                                        <span style={{ color: 'red' }}> *</span>
                                    </Label14Medium>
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
                                                    value={selectedValue?.title || ""}
                                                    onChange={(event: any) => setSelectedValue((prev: any) => ({
                                                        ...prev,
                                                        title: event.target.value,
                                                    }))}
                                                    error={Boolean(errors.title)}
                                                    {...field}
                                                />
                                            )}
                                        />
                                        {errors.title && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
                                    </FormControl>
                                </Grid>
                                <Grid item xs={6} sx={{ mb: 2 }} >
                                    <Label14Medium sx={{ color: '#161616' }}>Sub Title
                                        <span style={{ color: 'red' }}> *</span>
                                    </Label14Medium>
                                    <FormControl fullWidth>
                                        <Controller
                                            name='sub_title'
                                            control={control}
                                            rules={{ required: true }}
                                            render={({ field }: any) => (
                                                <TextField
                                                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}

                                                    fullWidth
                                                    size='small'
                                                    value={selectedValue?.sub_title || ""}
                                                    onChange={(event: any) => setSelectedValue((prev: any) => ({
                                                        ...prev,
                                                        sub_title: event.target.value,
                                                    }))}

                                                    error={Boolean(errors.sub_title)}
                                                    {...field}
                                                />
                                            )}
                                        />
                                        {errors.sub_title && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
                                    </FormControl>
                                </Grid>
                                <Grid item xs={6} sx={{ mb: 2 }} >
                                    <Label14Medium sx={{ color: '#161616' }}>Details
                                    </Label14Medium>
                                    <FormControl fullWidth>
                                        <Controller
                                            name='Details'
                                            control={control}
                                            rules={{ required: false }}
                                            render={({ field }: any) => (
                                                <TextField
                                                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}

                                                    fullWidth
                                                    size='small'
                                                    value={selectedValue?.Details || ""}
                                                    onChange={(event: any) => setSelectedValue((prev: any) => ({
                                                        ...prev,
                                                        Details: event.target.value,
                                                    }))}

                                                    error={Boolean(errors.Details)}
                                                    {...field}
                                                />
                                            )}
                                        />
                                        {errors.Details && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
                                    </FormControl>
                                </Grid>
                                <Grid item xs={6} sx={{ mb: 2 }} >
                                    <Label14Medium sx={{ color: '#161616' }}>Description
                                    </Label14Medium>
                                    <FormControl fullWidth>
                                        <Controller
                                            name='sub_description'
                                            control={control}
                                            rules={{ required: false }}
                                            render={({ field }: any) => (
                                                <TextField
                                                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}

                                                    fullWidth
                                                    size='small'
                                                    value={selectedValue?.sub_description || ""}
                                                    onChange={(event: any) => setSelectedValue((prev: any) => ({
                                                        ...prev,
                                                        sub_description: event.target.value,
                                                    }))}

                                                    error={Boolean(errors.sub_description)}
                                                    {...field}
                                                />
                                            )}
                                        />
                                        {errors.sub_description && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
                                    </FormControl>
                                </Grid>

                                <Grid item xs={6}>
                                    <Label14Medium sx={{ color: '#161616' }}>Button Label</Label14Medium>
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
                                <Grid item xs={6}>
                                    <Label14Medium sx={{ color: '#161616' }}>Link</Label14Medium>
                                    <TextField
                                        disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}

                                        sx={{ mb: 2 }}
                                        fullWidth
                                        size='small'
                                        value={selectedValue?.link || ""}
                                        onChange={(event: any) => setSelectedValue((prev: any) => ({
                                            ...prev,
                                            link: event.target.value,
                                        }))}
                                    />
                                </Grid>
                                <Grid item xs={12} lg={12} md={12} sx={{ mb: 2 }}>
                                    <FormControlLabel control={<Switch disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                        checked={selectedValue?.is_button_transparent === '1' ? true : false} onChange={(e, check) => {
                                            setSelectedValue((prevState: any) => ({ ...prevState, is_button_transparent: check === true ? '1' : '0' }))
                                        }} size="medium" color='primary' />} label='Button Transparent' />
                                </Grid>
                                {colorSettingData?.map((item: any) => (
                                    // eslint-disable-next-line react/jsx-key
                                    <Grid item xs={6} mb={2}>
                                        <Box>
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
                                        </Box>
                                    </Grid>
                                ))}
                            </Grid>
                        </Grid>
                    </Grid>
                    <Box sx={{ display: ' flex', justifyContent: 'end', mt: 4 }}>
                        <WebButton isLoading={isLoader}
                            disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                            type='submit' variant='contained'
                        >
                            <span style={{ marginLeft: '4px', fontSize: '14px !important' }}></span>
                            {selectedValue?.id ? 'Save' : 'Submit'}
                        </WebButton>
                    </Box>
                    <DeleteDataModel showModel={showModel} toggle={(show: any) => setShowModel(show)} onClick={deleteBannerDataApi} />
                </form>
            </Box>

        </>
    )
}
export default BannerSlider;
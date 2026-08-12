import { Box, Button, Card, FormControl, FormControlLabel, FormHelperText, Grid, IconButton, Switch, TextField } from "@mui/material";
import { useEffect, useRef, useState } from "react"
import { Icon } from "@iconify/react"
import toast from "react-hot-toast";
import { appErrors, FIELD_REQUIRED } from "src/AppConstants";
import SingleImageUpload from "src/customComponents/Form-Elements/file-upload/single-image-upload";
import { ICommonPagination } from "src/data/interface";
import { TEMPLATE_TWO_ADD_MARKETING_BANNER, TEMPLATE_TWO_DELETE_MARKETING_BANNER, TEMPLATE_TWO_EDIT_MARKETING_BANNER, TEMPLATE_TWO_GET_ALL_MARKETING_BANNER, TEMPLATE_TWO_STATUS_UPDATE_MARKETING_BANNER } from "src/services/AdminServices";
import DeleteDataModel from "src/customComponents/delete-model";
import Editor from "src/@core/components/custom-ckeditor";
import TccInput from "src/customComponents/Form-Elements/inputField";
import { Controller, useForm } from "react-hook-form";
import { Label14Medium, Label16Medium, Label20SemiBold } from "../typography";
import WebButton from "../Button";
import { getWebSetting } from "src/utils/helper";
import { useRouter } from "next/router";
import { usePermissions } from "src/customComponents/IsDisabled";
import { imageMsg } from "src/data/enum";

const OurMissionSection = () => {
    // ---- Constants ----
    const webSetting = getWebSetting();

    const [getAllData, setGetAllData] = useState([{
        id: '',
        title: '',
        sub_heading: '',
        button_label_one: '',
        button_label_two: '',
        link_one: '',
        link_two: '',
        description: '',
        imageFile: '',
        getImageShow: '',
        is_active: false,
        button_color: '#000',
        button_text_color: '#000',
        sort_order: '',
        is_button_transparent: '0',
        button_hover_color: '#000',
        button_text_hover_color: '#000',
        title_color: '#000',
        sub_title_color: '#000',
        description_color: '#000'
    }])
    const [id, setId] = useState('')
    const [selectedValue, setSelectedValue] = useState<any>();
    const [showModel, setShowModel] = useState(false)
    const [isLoader, setIsLoader] = useState(false)
    const [isAddOrDeleteMode, setIsAddOrDeleteMode] = useState(false)

    const router = useRouter()
    const currentpath = router.pathname
    const { isDisabledAdd, isDisabledEdit, isDisabledDel } = usePermissions(currentpath)
    const defaultValues = {
        image: '',
        title: '',
        sort_order: ''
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

    useEffect(() => {
        if (selectedValue?.sort_order === '' || selectedValue === undefined) {
            setValue("title", getAllData[0]?.title)
            setValue("sort_order", getAllData[0]?.sort_order)
            setSelectedValue({
                id: getAllData[0]?.id,
                title: getAllData[0]?.title,
                sub_heading: getAllData[0]?.sub_heading === null ? "" : getAllData[0]?.sub_heading,
                button_label_one: getAllData[0]?.button_label_one ?? "",
                button_label_two: getAllData[0]?.button_label_two ?? "",
                link_one: getAllData[0]?.link_one ?? "",
                link_two: getAllData[0]?.link_two ?? "",
                description: getAllData[0]?.description ?? "",
                imageFile: getAllData[0]?.imageFile,
                getImageShow: getAllData[0]?.getImageShow,
                is_active: getAllData[0]?.is_active,
                button_color: getAllData[0]?.button_color ?? '#000',
                button_text_color: getAllData[0]?.button_text_color ?? '#000',
                sort_order: getAllData[0]?.sort_order,
                is_button_transparent: getAllData[0]?.is_button_transparent,
                button_hover_color: getAllData[0]?.button_hover_color ?? '#000',
                button_text_hover_color: getAllData[0]?.button_text_hover_color ?? '#000',
                title_color: getAllData[0]?.title_color ?? '#000',
                sub_title_color: getAllData[0]?.sub_title_color ?? '#000',
                description_color: getAllData[0]?.description_color ?? '#000'
            });
        }
    }, [getAllData, selectedValue])

    // Add API
    const addBannerApi = async (data: any) => {
        setIsLoader(true)
        const formData = new FormData()
        formData.append("image", selectedValue?.imageFile || "")
        formData.append("title", data?.title)
        formData.append("target_url_1", selectedValue?.link_on || "")
        formData.append("button_name_1", selectedValue?.button_label_one || "")
        formData.append("content", selectedValue?.description || "")
        formData.append("button_name_2", selectedValue?.button_label_two || "")
        formData.append("sub_title", selectedValue?.sub_heading || "")
        formData.append("target_url_2", selectedValue?.link_two || "")
        formData.append("sort_order", data?.sort_order)
        formData.append("button_color", selectedValue?.button_color || '#000')
        formData.append("button_text_color", selectedValue?.button_text_color || '#000')
        formData.append("button_hover_color", selectedValue?.button_hover_color || '#000')
        formData.append("button_hover_text_color", selectedValue?.button_text_hover_color || '#000')
        formData.append("is_button_transparent", selectedValue?.is_button_transparent ? '1' : '0')
        formData.append("title_color", selectedValue?.title_color || '#000')
        formData.append("sub_title_color", selectedValue?.sub_title_color || '#000')
        formData.append("description_color", selectedValue?.description_color || '#000')

        try {
            const data = await TEMPLATE_TWO_ADD_MARKETING_BANNER(formData)
            if (data.code === 200 || data.code === "200") {
                setIsAddOrDeleteMode(true)
                toast.success(data.message)
                getAllBannerDataApi({ no_pagination: 1 })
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

    // Get All API
    const getAllBannerDataApi = async (bPagination: ICommonPagination) => {
        try {
            const data = await TEMPLATE_TWO_GET_ALL_MARKETING_BANNER(bPagination);
            if (data.code === 200 || data.code === "200") {
                const finalData: any[] = []

                data?.data.map((item: any, index: any) => {
                    const data = {
                        id: item?.id,
                        title: item?.title,
                        sub_heading: item?.sub_title,
                        button_label_one: item?.button_name_one,
                        link_one: item?.target_url_one,
                        button_label_two: item?.button_two_name,
                        link_two: item?.target_link_two,
                        description: item?.content,
                        getImageShow: item?.image_path,
                        is_active: item?.is_active === "1" ? true : false,
                        button_color: item?.button_color ? item?.button_color : '#000',
                        button_text_color: item?.button_text_color ? item?.button_text_color : '#000',
                        sort_order: item?.sort_order ? item?.sort_order : '',
                        is_button_transparent: item?.is_button_transparent,
                        button_hover_color: item?.button_hover_color ? item?.button_hover_color : '#000',
                        button_text_hover_color: item?.button_hover_text_color ? item?.button_hover_text_color : '#000',
                        title_color: item?.title_color ? item?.title_color : '#000',
                        sub_title_color: item?.sub_title_color ? item?.sub_title_color : '#000',
                        description_color: item?.description_color ? item?.description_color : '#000',
                    }
                    finalData?.push(data)
                })
                if (isAddOrDeleteMode) {
                    setSelectedValue({
                        id: data?.data[0]?.id,
                        title: data?.data[0]?.title,
                        sub_heading: data?.data[0]?.sub_title === "undefined" || data?.data[0]?.sub_title === null ? "" : data?.data[0]?.sub_title,
                        button_label_one: data?.data[0]?.button_name_one === "undefined" ? "" : data?.data[0]?.button_name_one,
                        button_label_two: data?.data[0]?.button_two_name === "undefined" ? "" : data?.data[0]?.button_two_name,
                        link_one: data?.data[0]?.target_url_one === "undefined" ? "" : data?.data[0]?.target_url_one,
                        link_two: data?.data[0]?.target_link_two === "undefined" ? "" : data?.data[0]?.target_link_two,
                        description: data?.data[0]?.content === "undefined" ? "" : data?.data[0]?.content,
                        getImageShow: data?.data[0]?.image_path,
                        is_active: data?.data[0]?.is_active === "1" ? true : false,
                        button_color: data?.data[0]?.button_color === "undefined" ? '#000' : data?.data[0]?.button_color,
                        button_text_color: data?.data[0]?.button_text_color === "undefined" ? '#000' : data?.data[0]?.button_text_color,
                        sort_order: data?.data[0]?.sort_order,
                        is_button_transparent: data?.data[0]?.is_button_transparent,
                        button_hover_color: data?.data[0]?.button_hover_color === "undefined" ? '#000' : data?.data[0]?.button_hover_color,
                        button_text_hover_color: data?.data[0]?.button_hover_text_color === "undefined" ? '#000' : data?.data[0]?.button_hover_text_color,
                        title_color: data?.data[0]?.title_color ? data?.data[0]?.title_color : '#000',
                        sub_title_color: data?.data[0]?.sub_title_color ? data?.data[0]?.sub_title_color : '#000',
                        description_color: data?.data[0]?.description_color ? data?.data[0]?.description_color : '#000',
                    })
                    setValue("title", data?.data[0]?.title)
                    setValue("sort_order", data?.data[0]?.sort_order)
                }
                setGetAllData(finalData)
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

    // Edit API
    const editBannerDataApi = async (data: any) => {
        setIsLoader(true)
        const formData = new FormData()
        formData.append("id", selectedValue?.id)
        formData.append("image", selectedValue?.imageFile || "")
        formData.append("title", data?.title)
        formData.append("target_url_1", selectedValue?.link_one || "")
        formData.append("button_name_1", selectedValue?.button_label_one || "")
        formData.append("content", selectedValue?.description || "")
        formData.append("button_name_2", selectedValue?.button_label_two || "")
        formData.append("sub_title", selectedValue?.sub_heading || "")
        formData.append("target_url_2", selectedValue?.link_two || "")
        formData.append("sort_order", data?.sort_order)
        formData.append("button_color", selectedValue?.button_color || '#000')
        formData.append("button_text_color", selectedValue?.button_text_color || '#000')
        formData.append("button_hover_color", selectedValue?.button_hover_color || '#000')
        formData.append("button_hover_text_color", selectedValue?.button_text_hover_color || '#000')
        formData.append("is_button_transparent", selectedValue?.is_button_transparent)
        formData.append("title_color", selectedValue?.title_color || '#000')
        formData.append("sub_title_color", selectedValue?.sub_title_color || '#000')
        formData.append("description_color", selectedValue?.description_color || '#000')

        try {
            const data = await TEMPLATE_TWO_EDIT_MARKETING_BANNER(formData)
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

    // Status API 
    const activeStatusDataApi = async (checked: boolean) => {
        const payload = {
            "id": selectedValue?.id,
            "is_active": checked ? '1' : '0',
        }
        try {
            const datas = await TEMPLATE_TWO_STATUS_UPDATE_MARKETING_BANNER(payload)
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

    // Delete API
    const deleteBannerDataApi = async () => {
        const payload = {
            "id": id
        }
        try {
            const data = await TEMPLATE_TWO_DELETE_MARKETING_BANNER(payload);
            if (data.code === 200 || data.code === "200") {
                toast.success(data.message);
                setIsAddOrDeleteMode(true)
                setShowModel(!showModel)
                reset()
                setSelectedValue({})
                getAllBannerDataApi({ no_pagination: 1 })
            } else {
                toast.error(data.message)
            }
        } catch (error) {
        }
    }
    const handleEditorChange = (editor: any) => {
        const data = editor
        setSelectedValue((prev: any) => ({
            ...prev,
            description: data,
        }))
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

    const headerColorSettingData = [
        {
            label: 'Title Color',
            value: selectedValue?.title_color || '#000',
            setValue: (value: any) => setSelectedValue((prev: any) => ({
                ...prev,
                title_color: value
            }))
        },
        {
            label: 'Sub Title Color',
            value: selectedValue?.sub_title_color || '#000',
            setValue: (value: any) => setSelectedValue((prev: any) => ({
                ...prev,
                sub_title_color: value
            }))
        },
        {
            label: 'Description Color',
            value: selectedValue?.description_color || '#000',
            setValue: (value: any) => setSelectedValue((prev: any) => ({
                ...prev,
                description_color: value
            }))
        },
    ]

    const onSubmit = (data: any) => {
        if (selectedValue?.id) {
            editBannerDataApi(data)
        } else {
            addBannerApi(data)
        }
    }

    return (
        <Box sx={{ marginTop: '25px' }}>
            <Card sx={{ padding: '30px' }}>
                <Box sx={{ marginBottom: '10px' }}>
                    <Label20SemiBold sx={{ color: 'black', mb: '20px', mt: '25px' }}>Our Mission Section</Label20SemiBold>
                </Box>
                <form onSubmit={handleSubmit(onSubmit)}>
                    {selectedValue?.id && <Box sx={{ display: 'flex', justifyContent: 'end', alignItems: 'center' }}>
                        <FormControlLabel sx={{ mt: 4 }} control={<Switch disabled={isDisabledEdit} checked={selectedValue?.is_active} onChange={(e, check) => {
                            activeStatusDataApi(check)
                            setSelectedValue((prev: any) => ({
                                ...prev,
                                is_active: check
                            }))
                        }} size="medium" color='primary' />} label='Active / Inactive' />
                    </Box>}
                    <Grid
                        container
                        rowSpacing={1}
                        columnSpacing={{ xs: 1, sm: 2, md: 3 }}
                        alignItems="flex-start"
                    >         <Grid item xs={4} sm={2} lg={1.5} mb={2}>
                            <Label14Medium sx={{ color: '#161616' }}>Sort order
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
                                            size='small'
                                            type="number"
                                            value={selectedValue?.sort_order || ""}
                                            onChange={(event: any) => setSelectedValue((prev: any) => ({
                                                ...prev,
                                                sort_order: event.target.value,
                                            }))}
                                            error={Boolean(errors.sort_order)}
                                            {...field}
                                        />
                                    )}
                                />
                                {errors.sort_order && <FormHelperText sx={{ color: 'error.main' }}>Sort order is required</FormHelperText>}
                            </FormControl>
                        </Grid>
                        <Grid item xs={8} sm={10} lg={10.5} mb={2}>
                            <Label14Medium sx={{ color: '#161616' }}>Title/Heading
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
                                            }))
                                            }
                                            error={Boolean(errors.title)}
                                            {...field}
                                        />
                                    )}
                                />
                                {errors.title && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
                            </FormControl>

                        </Grid>
                        <Grid item xs={12} lg={12}>
                            <Label14Medium sx={{ color: '#161616' }}>Sub Heading</Label14Medium>
                            <TextField
                                disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                sx={{ mb: 2 }}
                                fullWidth
                                size='small'
                                value={selectedValue?.sub_heading || ""}
                                onChange={(event: any) => setSelectedValue((prev: any) => ({
                                    ...prev,
                                    sub_heading: event.target.value,
                                }))}
                            />
                        </Grid>

                        <Grid item xs={12} lg={12}>
                            <Box sx={{ mb: 2 }}>
                                <Label14Medium sx={{ color: '#161616' }}>Description</Label14Medium>
                                <Editor
                                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                    onChange={(value: any) => {
                                        handleEditorChange(value)
                                    }}
                                    value={selectedValue?.description || ""}
                                    label={"Description"}

                                // validate={setLongDesValidation}
                                />
                            </Box>
                        </Grid>

                        <Grid item xs={12}>
                            <Grid container spacing={3}>
                                {headerColorSettingData?.map((item: any, index: number) => (
                                    <Grid item xs={12} sm={6} md={4} key={index}>
                                        <Box mb={2}>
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


                        <Grid item xs={4} sx={{ height: '100%' }}>
                            <Box sx={{ height: '100%' }}>
                                {selectedValue?.imageFile || selectedValue?.getImageShow ?
                                    <Box style={{ position: 'relative' }}>
                                        <img
                                            src={selectedValue?.imageFile ? URL.createObjectURL(selectedValue?.imageFile as any) : `${webSetting?.image_base_url}${selectedValue?.getImageShow}`}
                                            style={{
                                                width: '100%',
                                                height: '390px',
                                                display: 'block',
                                                objectFit: 'cover',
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
                                    :
                                    <FormControl fullWidth sx={{ mb: 4 }}>
                                           <Label14Medium sx={{ color: '#161616' }}>Upload Image
                                            <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                                                ({`${imageMsg}: 565 x 750`})
                                            </span>
                                                <span style={{ color: 'red' }}>*</span>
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
                                                    error={errors.image}
                                                    required={true}
                                                />
                                            )}
                                        />
                                    </FormControl>
                                }
                            </Box>
                        </Grid>
                        <Grid item xs={8} sx={{ height: '100%' }}>
                            <Grid container spacing={2}>
                                <Grid item xs={6}>
                                    <Label14Medium sx={{ color: '#161616' }}>Button One</Label14Medium>
                                    <TextField
                                        disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                        sx={{ mb: 2 }}
                                        fullWidth
                                        placeholder="Enter Button Name"
                                        size='small'
                                        value={selectedValue?.button_label_one || ""}
                                        onChange={(event: any) => setSelectedValue((prev: any) => ({
                                            ...prev,
                                            button_label_one: event.target.value,
                                        }))}
                                    />
                                </Grid>
                                <Grid item xs={6}>
                                    <Label14Medium sx={{ color: '#161616' }}>Link
                                    </Label14Medium>
                                    <TextField
                                        disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                        sx={{ mb: 2 }}
                                        fullWidth
                                        size='small'
                                        value={selectedValue?.link_one || ""}
                                        onChange={(event: any) => setSelectedValue((prev: any) => ({
                                            ...prev,
                                            link_one: event.target.value,
                                        }))}
                                    />
                                </Grid>
                                <Grid item xs={6}>
                                    <Label14Medium sx={{ color: '#161616' }}>Button Two</Label14Medium>
                                    <TextField
                                        disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                        sx={{ mb: 2 }}
                                        fullWidth
                                        placeholder="Enter Button Name"
                                        size='small'
                                        value={selectedValue?.button_label_two || ""}
                                        onChange={(event: any) => setSelectedValue((prev: any) => ({
                                            ...prev,
                                            button_label_two: event.target.value,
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
                                        value={selectedValue?.link_two || ""}
                                        onChange={(event: any) => setSelectedValue((prev: any) => ({
                                            ...prev,
                                            link_two: event.target.value,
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
                    <Box display="flex" gap={2} flexWrap="wrap" mt={10}>
                        {getAllData?.map((t: any, index: any) => (
                            // eslint-disable-next-line react/jsx-key
                            <Box display='block' width="150px" height="200px">
                                <Box
                                    key={index}
                                    sx={{
                                        border: t?.id === selectedValue?.id ? '3px solid rgb(194, 194, 194)' : '',
                                        position: 'relative',
                                        width: '100%',
                                        height: '100%',
                                    }}
                                >
                                    <img
                                        src={t?.imageFile ? URL.createObjectURL(t?.imageFile as any) : `${webSetting?.image_base_url}${t.getImageShow}`}
                                        alt='template'
                                        style={{
                                            width: '100%',
                                            height: '100%',
                                            display: 'block',
                                            objectFit: 'cover',
                                            cursor: 'pointer',
                                        }}
                                        onClick={() => {
                                            reset();
                                            setIsAddOrDeleteMode(false);
                                            const findObject: any = getAllData.find((item: any) => item?.id === t?.id);
                                            setValue('title', findObject?.title);
                                            setValue('sort_order', findObject?.sort_order);
                                            setSelectedValue({
                                                id: findObject?.id,
                                                title: findObject?.title,
                                                sub_heading: findObject?.sub_heading === 'undefined' ? '' : findObject?.sub_heading,
                                                button_label_one: findObject?.button_label_one === 'undefined' ? '' : findObject?.button_label_one,
                                                button_label_two: findObject?.button_label_two === 'undefined' ? '' : findObject?.button_label_two,
                                                link_one: findObject?.link_one === 'undefined' ? '' : findObject?.link_one,
                                                link_two: findObject?.link_two === 'undefined' ? '' : findObject?.link_two,
                                                description: findObject?.description === 'undefined' ? '' : findObject?.description,
                                                imageFile: findObject?.imageFile,
                                                getImageShow: findObject?.getImageShow,
                                                button_color: findObject?.button_color === 'undefined' ? '#000' : findObject?.button_color,
                                                button_text_color: findObject?.button_text_color === 'undefined' ? '#000' : findObject?.button_text_color,
                                                sort_order: findObject?.sort_order,
                                                is_button_transparent: findObject?.is_button_transparent,
                                                button_hover_color: findObject?.button_hover_color === 'undefined' ? '#000' : findObject?.button_hover_color,
                                                button_text_hover_color: findObject?.button_text_hover_color === 'undefined' ? '#000' : findObject?.button_text_hover_color,
                                                is_active: findObject?.is_active === 'undefined' ? '' : findObject?.is_active,
                                                title_color: findObject?.title_color === 'undefined' ? '#000' : findObject?.title_color,
                                                sub_title_color: findObject?.sub_title_color === 'undefined' ? '#000' : findObject?.sub_title_color,
                                                description_color: findObject?.description_color === 'undefined' ? '#000' : findObject?.description_color,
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

                                <Label16Medium
                                    sx={{
                                        color: '#161616',
                                        mt: '5px',
                                        display: '-webkit-box',
                                        WebkitLineClamp: 2,
                                        WebkitBoxOrient: 'vertical',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        width: '100%',
                                        maxWidth: '240px',
                                        whiteSpace: 'normal'
                                    }}
                                    title={t?.title}
                                >
                                    {t?.title}
                                </Label16Medium>
                            </Box>

                        ))}
                        {getAllData.length !== 0 && <WebButton
                            style={{
                                display: 'flex', justifyContent: 'center', alignItems: 'center', width: '150px',
                                height: '200px', background: '#E8E8E8'
                            }}
                            onClick={() => {
                                reset()
                                setSelectedValue({
                                    button_color: '#000',
                                    button_text_color: '#000',
                                    button_hover_color: '#000',
                                    button_text_hover_color: '#000',
                                })
                            }}
                        >
                            <Icon fontSize='1.8rem' icon='tabler:plus' color="#BEBEBE" style={{
                                display: 'block',
                                objectFit: 'cover',
                                cursor: 'pointer',
                            }}
                            />
                        </WebButton>}
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'end' }}>
                        <WebButton
                            disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                            isLoading={isLoader}
                            type='submit' variant='contained'
                        >
                            <span style={{ marginLeft: '4px', fontSize: '14px !important' }}>                             {selectedValue?.id ? 'Save' : 'Submit'}
                            </span>
                        </WebButton>
                    </Box>
                    <DeleteDataModel showModel={showModel} toggle={(show: any) => setShowModel(show)} onClick={deleteBannerDataApi} />
                </form>
            </Card >
        </Box >
    )
}
export default OurMissionSection
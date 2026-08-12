import { Box, Card, FormControl, FormControlLabel, FormHelperText, Grid, IconButton, Switch, TextField } from "@mui/material";
import { useEffect, useRef, useState } from "react"
import { Icon } from "@iconify/react"
import toast from "react-hot-toast";
import { appErrors, FIELD_REQUIRED } from "src/AppConstants";
import SingleImageUpload from "src/customComponents/Form-Elements/file-upload/single-image-upload";
import { ICommonPagination } from "src/data/interface";
import { TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_ADD, TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_DELETE, TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_EDIT, TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_GET_ALL, TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_STATUS } from "src/services/AdminServices";
import DeleteDataModel from "src/customComponents/delete-model";
import Editor from "src/@core/components/custom-ckeditor";
import { Controller, useForm } from "react-hook-form";
import { Label14Medium, Label20SemiBold } from "../typography";
import WebButton from "../Button";
import { getWebSetting } from "src/utils/helper";
import { useRouter } from "next/router";
import { usePermissions } from "src/customComponents/IsDisabled";
import TccInput from "src/customComponents/Form-Elements/inputField";
import { imageMsg } from "src/data/enum";

const AboutUsOurMissionSection = () => {
    // ---- constants ----
    const webSetting = getWebSetting();
    const [isLoader, setIsLoader] = useState(false)
    const [getAllData, setGetAllData] = useState([{
        id: '',
        title: '',
        sort_order: '',
        sub_heading: '',
        button_label: '',
        link: '',
        description: '',
        imageFile: '',
        getImageShow: '',
        is_active: false,
        title_color: '#000',
        sub_title_color: '#000',
        description_color: '#000'
    }])
    const [id, setId] = useState('')
    const [selectedValue, setSelectedValue] = useState<any>();
    const [showModel, setShowModel] = useState(false)
    const router = useRouter()
    const currentpath = router.pathname
    const { isDisabledAdd, isDisabledEdit, isDisabledDel } = usePermissions(currentpath)
    const [isAddOrDeleteMode, setIsAddOrDeleteMode] = useState(false)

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

    const colorInputRef = useRef<HTMLInputElement>(null);

    // Add API
    const addBannerApi = async (data: any) => {
        setIsLoader(true)
        const formData = new FormData()
        formData.append("image", selectedValue?.imageFile || "")
        formData.append("title", data?.title)
        formData.append("target_url", selectedValue?.link)
        formData.append("sub_title", selectedValue?.sub_heading)
        formData.append("button_name", selectedValue?.button_label)
        formData.append("content", selectedValue?.description)
        formData.append("title_color", selectedValue?.title_color)
        formData.append("sub_title_color", selectedValue?.sub_title_color)
        formData.append("description_color", selectedValue?.description_color)
        formData.append("sort_order", data?.sort_order)
        try {
            const data = await TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_ADD(formData)
            if (data.code === 200 || data.code === "200") {
                toast.success(data.message)
                setIsAddOrDeleteMode(true)
                getAllBannerDataApi({ no_pagination: 1 })
            } else {
                toast.error(data.message)
            }
        } catch (e: any) {
            console.log(e)

            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        } finally {
            setIsLoader(false)
        }

        return false
    }

    // Get All API
    const getAllBannerDataApi = async (bPagination: ICommonPagination) => {
        try {
            const data = await TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_GET_ALL(bPagination);
            if (data.code === 200 || data.code === "200") {
                const finalData: any[] = []

                data?.data.map((item: any, index: any) => {
                    const data = {
                        id: item?.id,
                        title: item?.name,
                        sort_order: item?.sort_order,
                        button_label: item?.button_name,
                        sub_heading: item?.sub_title,
                        link: item?.target_url,
                        description: item?.content,
                        getImageShow: item?.image_path,
                        is_active: item?.is_active === "1" ? true : false,
                        title_color: item?.title_color,
                        sub_title_color: item?.sub_title_color,
                        description_color: item?.description_color
                    }
                    finalData?.push(data)
                })
                if (isAddOrDeleteMode) {
                    setSelectedValue({
                        id: data?.data[0]?.id,
                        title: data?.data[0]?.name,
                        sub_heading: data?.data[0]?.sub_title,
                        sort_order: data?.data[0]?.sort_order,
                        button_label: data?.data[0]?.button_name === "undefined" ? '' : data?.data[0]?.button_name,
                        link: data?.data[0]?.target_url === "undefined" ? '' : data?.data[0]?.target_url,
                        description: data?.data[0]?.content === "undefined" ? '' : data?.data[0]?.content,
                        getImageShow: data?.data[0]?.image_path === "undefined" ? '' : data?.data[0]?.image_path,
                        is_active: data?.data[0]?.is_active === "1" ? true : false,
                        title_color: data?.data[0]?.title_color || '#000',
                        sub_title_color: data?.data[0]?.sub_title_color || '#000',
                        description_color: data?.data[0]?.description_color || '#000'
                    })
                    setValue("title", data?.data[0]?.name)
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

    useEffect(() => {
        if (selectedValue?.sort_order === '' || selectedValue === undefined) {
            setValue("title", getAllData[0]?.title)
            setValue("sort_order", getAllData[0]?.sort_order)
            setSelectedValue({
                id: getAllData[0]?.id,
                title: getAllData[0]?.title,
                sub_heading: getAllData[0]?.sub_heading,
                sort_order: getAllData[0]?.sort_order,
                button_label: getAllData[0]?.button_label === "undefined" ? '' : getAllData[0]?.button_label,
                link: getAllData[0]?.link === "undefined" ? '' : getAllData[0]?.link,
                description: getAllData[0]?.description === "undefined" ? '' : getAllData[0]?.description,
                imageFile: getAllData[0]?.imageFile === "undefined" ? '' : getAllData[0]?.imageFile,
                getImageShow: getAllData[0]?.getImageShow === "undefined" ? '' : getAllData[0]?.getImageShow,
                is_active: getAllData[0]?.is_active,
                title_color: getAllData[0]?.title_color || '#000',
                sub_title_color: getAllData[0]?.sub_title_color || '#000',
                description_color: getAllData[0]?.description_color || '#000'
            })
        }
    }, [getAllData, selectedValue])

    // Edit API
    const editBannerDataApi = async (data: any) => {
        setIsLoader(true)
        const formData = new FormData()
        formData.append("id", selectedValue?.id)
        formData.append("image", selectedValue?.imageFile || "")
        formData.append("title", data?.title)
        formData.append("target_url", selectedValue?.link)
        formData.append("sub_title", selectedValue?.sub_heading)
        formData.append("button_name", selectedValue?.button_label)
        formData.append("content", selectedValue?.description)
        formData.append("sort_order", data?.sort_order)
        formData.append("title_color", selectedValue?.title_color)
        formData.append("sub_title_color", selectedValue?.sub_title_color)
        formData.append("description_color", selectedValue?.description_color)

        try {
            const data = await TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_EDIT(formData)
            if (data.code === 200 || data.code === "200") {
                getAllBannerDataApi({ no_pagination: 1 })
                toast.success(data.message)
            } else {
                toast.error(data.message)
            }
        } catch (e: any) {
            console.log(e)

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
            const datas = await TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_STATUS(payload)
            if (datas.code === 200 || datas.code === "200") {
                toast.success("Successfully updated")
                getAllBannerDataApi({ no_pagination: 1 })

                return true
            } else {
            }
        } catch (error) {
            console.log(error)

            return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }
    }

    // Delete API
    const deleteBannerDataApi = async () => {
        const payload = {
            "id": id
        }
        try {
            const data = await TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_DELETE(payload);
            if (data.code === 200 || data.code === "200") {
                toast.success(data.message);
                setIsAddOrDeleteMode(true)
                setShowModel(!showModel)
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

    const onSubmit = (data: any) => {
        if (selectedValue?.id) {
            editBannerDataApi(data)
        } else {
            addBannerApi(data)
        }
    }

    const handleColorCircleClick = () => {
        if (colorInputRef.current) {
            colorInputRef.current.click();
        }
    };

    const colorSettingData = [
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
    ];

    return (
        <Box sx={{ marginTop: '25px' }}>
            <Card sx={{ padding: '25px' }}>
                <Box sx={{ marginBottom: '10px' }}>
                    <Label20SemiBold sx={{ color: 'black', mb: '20px', mt: '25px' }}>About Us Our Mission Section</Label20SemiBold>
                </Box>
                <form onSubmit={handleSubmit(onSubmit)}>
                    {selectedValue?.id && <Box sx={{ display: 'flex', justifyContent: 'end', alignItems: 'center' }}>
                        <FormControlLabel sx={{ mt: 4 }} control={<Switch checked={selectedValue?.is_active} disabled={isDisabledEdit} onChange={(e, check) => {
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
                    >                        <Grid item xs={4} sm={1.5}>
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
                                            sx={{ mb: 4 }}
                                            fullWidth
                                            size='small'
                                            type="number"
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
                                {errors.sort_order && <FormHelperText sx={{ color: 'error.main', mt: -2 }}>Sort order is required</FormHelperText>}
                            </FormControl>
                        </Grid>
                        <Grid item xs={8} sm={10.5}>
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
                                            sx={{ mb: 4 }}
                                            fullWidth
                                            size='small'
                                            value={selectedValue?.title || ""}
                                            onChange={(event: any) => setSelectedValue((prev: any) => ({
                                                ...prev,
                                                title: event.target.value,
                                            }))
                                            }
                                            error={Boolean(!selectedValue?.id && errors.title)}
                                            {...field}
                                        />
                                    )}
                                />
                                {!selectedValue?.id && errors.title && <FormHelperText sx={{ color: 'error.main', mt: -2 }}>{FIELD_REQUIRED}</FormHelperText>}
                            </FormControl>
                        </Grid>
                        <Grid item xs={4} sx={{ height: '100%' }}>
                            {selectedValue?.imageFile || selectedValue?.getImageShow ?
                                <Box style={{ position: 'relative' }}>
                                    <img
                                        src={selectedValue?.imageFile ? URL.createObjectURL(selectedValue?.imageFile as any) : `${webSetting?.image_base_url}${selectedValue?.getImageShow}`}
                                        style={{
                                            width: '100%',
                                            height: '400px',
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
                                <FormControl fullWidth>
                                    <Label14Medium sx={{ color: '#161616' }}>Upload Image
                                        <span style={{ color: 'red' }}>*</span>
                                         <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                                            ({`${imageMsg}: 400 x 400`})
                                         </span>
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
                        </Grid>
                        <Grid item xs={8} sx={{ height: '100%' }}>
                            <Grid container spacing={2}>
                                <Grid item xs={12}>
                                    <Label14Medium sx={{ color: '#161616' }}>Sub Heading</Label14Medium>
                                    <TextField
                                        disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                        sx={{ mb: 4 }}
                                        fullWidth
                                        size='small'
                                        value={selectedValue?.sub_heading || ""}
                                        onChange={(event: any) => setSelectedValue((prev: any) => ({
                                            ...prev,
                                            sub_heading: event.target.value,
                                        }))
                                        }
                                    />
                                </Grid>
                                <Grid item xs={6}>
                                    <Label14Medium sx={{ color: '#161616' }}>Button</Label14Medium>
                                    <TextField
                                        disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                        sx={{ mb: 4 }}
                                        fullWidth
                                        placeholder="Enter Button Name"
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
                                        sx={{ mb: 4 }}
                                        fullWidth
                                        size='small'
                                        value={selectedValue?.link || ""}
                                        onChange={(event: any) => setSelectedValue((prev: any) => ({
                                            ...prev,
                                            link: event.target.value,
                                        }))}
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <Box sx={{ mb: 4 }}>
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
                                        {colorSettingData?.map((item: any) => (
                                            <Grid item xs={6} sm={4} mb={4}>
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
                        </Grid>

                    </Grid>
                    <Box display="flex" gap={2} flexWrap="wrap" mt={10} >
                        {getAllData?.map((t: any, index: any) => (
                            <Box
                                key={index}
                                sx={{ border: t?.id === selectedValue?.id ? '3px solid rgb(194, 194, 194)' : '', position: 'relative' }}
                            >
                                <img
                                    src={t?.imageFile ? URL.createObjectURL(t?.imageFile as any) : `${webSetting?.image_base_url}${t.getImageShow}`}
                                    alt='template'
                                    style={{
                                        width: '150px',
                                        height: '150px',
                                        display: 'block',
                                        objectFit: 'cover',
                                        cursor: 'pointer',
                                    }}
                                    onClick={() => {
                                        reset()
                                        setIsAddOrDeleteMode(false)
                                        const findObject: any = getAllData.find((item: any) => item?.id === t?.id)
                                        setValue('title', findObject?.title)
                                        setValue('sort_order', findObject?.sort_order)
                                        setSelectedValue({
                                            id: findObject?.id,
                                            title: findObject?.title,
                                            sort_order: findObject?.sort_order,
                                            sub_heading: findObject?.sub_heading,
                                            button_label: findObject?.button_label === "undefined" ? '' : findObject?.button_label,
                                            description: findObject?.description === "undefined" ? '' : findObject?.description,
                                            link: findObject?.link === "undefined" ? '' : findObject?.link,
                                            imageFile: findObject?.imageFile,
                                            getImageShow: findObject?.getImageShow,
                                            is_active: findObject?.is_active === "undefined" ? '' : findObject?.is_active,
                                            title_color: findObject?.title_color ? findObject?.title_color : '#000',
                                            sub_title_color: findObject?.sub_title_color ? findObject?.sub_title_color : '#000',
                                            description_color: findObject?.description_color ? findObject?.description_color : '#000',
                                        })
                                        setId(t?.id)
                                    }}
                                />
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
                        {getAllData.length !== 0 && <WebButton
                            style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '150px', height: '150px', background: '#E8E8E8' }}
                            onClick={() => {
                                reset()
                                setSelectedValue({})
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
                        <WebButton isLoading={isLoader}
                            disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                            type='submit' variant='contained'
                        >
                            <span style={{ marginLeft: '4px', fontSize: '14px !important' }}>
                                {selectedValue?.id ? 'Save' : 'Submit'}
                            </span>
                        </WebButton>
                    </Box>
                    <DeleteDataModel showModel={showModel} toggle={(show: any) => setShowModel(show)} onClick={deleteBannerDataApi} />
                </form>
            </Card >
        </Box >
    )
}
export default AboutUsOurMissionSection
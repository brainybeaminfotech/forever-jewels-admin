import { Box, Button, Card, FormControl, FormControlLabel, FormHelperText, Grid, IconButton, Switch, TextField } from "@mui/material";
import { useEffect, useRef, useState } from "react"
import { Icon } from "@iconify/react"
import toast from "react-hot-toast";
import { appErrors, FIELD_REQUIRED } from "src/AppConstants";
import SingleImageUpload from "src/customComponents/Form-Elements/file-upload/single-image-upload";
import { ICommonPagination } from "src/data/interface";
import { TEMPLATE_TWO_ADD_FEATURES_SECTION, TEMPLATE_TWO_DELETE_FEATURES_SECTION, TEMPLATE_TWO_EDIT_FEATURES_SECTION, TEMPLATE_TWO_GET_ALL_FEATURES_SECTION, TEMPLATE_TWO_STATUS_UPDATE_FEATURES_SECTION } from "src/services/AdminServices";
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

const TraditionsSection = () => {
    // ---- Constants ----
    const webSetting = getWebSetting();

    const [getAllData, setGetAllData] = useState([{
        id: '',
        sort_order: '',
        title: '',
        button_label: '',
        link: '',
        description: '',
        imageFile: '',
        getImageShow: '',
        is_active: false,
        title_color: '#000',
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

    const colorInputRef = useRef<HTMLInputElement>(null);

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
            label: 'Description Color',
            value: selectedValue?.description_color || '#000',
            setValue: (value: any) => setSelectedValue((prev: any) => ({
                ...prev,
                description_color: value
            }))
        },
    ];

    // Add API
    const addBannerApi = async (data: any) => {
        setIsLoader(true)
        const formData = new FormData()
        formData.append("image", selectedValue?.imageFile || "")
        formData.append("title", data?.title)
        formData.append("target_url", selectedValue?.link)
        formData.append("button_name", selectedValue?.button_label)
        formData.append("content", selectedValue?.description)
        formData.append("sort_order", data?.sort_order)
        formData.append("title_color", selectedValue?.title_color ||"#000")
        formData.append("description_color", selectedValue?.description_color||"#000")
        try {
            const data = await TEMPLATE_TWO_ADD_FEATURES_SECTION(formData)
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
            const data = await TEMPLATE_TWO_GET_ALL_FEATURES_SECTION(bPagination);
            if (data.code === 200 || data.code === "200") {
                const finalData: any[] = []

                data?.data.map((item: any, index: any) => {
                    const data = {
                        id: item?.id,
                        title: item?.name,
                        sort_order: item?.sort_order,
                        button_label: item?.button_name,
                        link: item?.target_url,
                        description: item?.content,
                        getImageShow: item?.image_path,
                        is_active: item?.is_active === "1" ? true : false,
                        title_color: item?.title_color || '#000',
                        description_color: item?.description_color || '#000'
                    }
                    finalData?.push(data)
                })
                if (isAddOrDeleteMode) {
                    setSelectedValue({
                        id: data?.data[0]?.id,
                        title: data?.data[0]?.name,
                        sort_order: data?.data[0]?.sort_order,
                        button_label: data?.data[0]?.button_name === "undefined" ? '' : data?.data[0]?.button_name,
                        link: data?.data[0]?.target_url === "undefined" ? '' : data?.data[0]?.target_url,
                        description: data?.data[0]?.content === "undefined" ? '' : data?.data[0]?.content,
                        getImageShow: data?.data[0]?.image_path === "undefined" ? '' : data?.data[0]?.image_path,
                        is_active: data?.data[0]?.is_active === "1" ? true : false,
                        title_color: data?.data[0]?.title_color || '#000',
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
                sort_order: getAllData[0]?.sort_order,
                button_label: getAllData[0]?.button_label === "undefined" ? '' : getAllData[0]?.button_label,
                link: getAllData[0]?.link === "undefined" ? '' : getAllData[0]?.link,
                description: getAllData[0]?.description === "undefined" ? '' : getAllData[0]?.description,
                imageFile: getAllData[0]?.imageFile === "undefined" ? '' : getAllData[0]?.imageFile,
                getImageShow: getAllData[0]?.getImageShow === "undefined" ? '' : getAllData[0]?.getImageShow,
                is_active: getAllData[0]?.is_active,
                title_color: getAllData[0]?.title_color || '#000',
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
        formData.append("button_name", selectedValue?.button_label)
        formData.append("content", selectedValue?.description)
        formData.append("sort_order", data?.sort_order)
        formData.append("title_color", selectedValue?.title_color||"#000")
        formData.append("description_color", selectedValue?.description_color||"#000")

        try {
            const data = await TEMPLATE_TWO_EDIT_FEATURES_SECTION(formData)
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
            const datas = await TEMPLATE_TWO_STATUS_UPDATE_FEATURES_SECTION(payload)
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
            const data = await TEMPLATE_TWO_DELETE_FEATURES_SECTION(payload);
            if (data.code === 200 || data.code === "200") {
                setIsAddOrDeleteMode(true)
                toast.success(data.message);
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

    return (
        <Box sx={{ marginTop: '25px' }}>
            <Card sx={{ padding: '25px' }}>
                <Box sx={{ marginBottom: '10px' }}>
                    <Label20SemiBold sx={{ color: 'black', mb: '20px', mt: '25px' }}>Our Values & Traditions Section</Label20SemiBold>
                </Box>
                <form onSubmit={handleSubmit(onSubmit)}>
                    {selectedValue?.id && <Box sx={{ display: 'flex', justifyContent: 'end', alignItems: 'center' }}>
                        <FormControlLabel sx={{ mt: 4 }} control={<Switch disabled={isDisabledEdit}
                            checked={selectedValue?.is_active} onChange={(e, check) => {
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
                    >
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
                                <FormControl fullWidth sx={{ mb: 4 }}>
                                       <Label14Medium sx={{ color: '#161616' }}>Upload Image
                                        <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                                            ({`${imageMsg}: 1055 x 592`})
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
                                                error={!selectedValue?.id && errors.image}
                                                required={true}
                                            />
                                        )}
                                    />
                                </FormControl>
                            }
                        </Grid>
                        <Grid item xs={8} sx={{ height: '100%' }}>
                            <Grid container spacing={2}>
                                <Grid item xs={5} sm={3} sx={{ mb: 2 }}>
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
                                                    type="number"
                                                    size='small'
                                                    value={selectedValue?.sort_order || ""}
                                                    onChange={(event: any) => setSelectedValue((prev: any) => ({
                                                        ...prev,
                                                        sort_order: event.target.value,
                                                    }))}
                                                    error={Boolean(!selectedValue?.id && errors.sort_order)}
                                                    {...field}
                                                />
                                            )}
                                        />
                                        {!selectedValue?.id && errors.sort_order && <FormHelperText sx={{ color: 'error.main' }}>Sort order is required</FormHelperText>}
                                    </FormControl>
                                </Grid>
                                <Grid item xs={7} sm={9} sx={{ mb: 2 }}>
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
                                                    }))}
                                                    error={Boolean(!selectedValue?.id && errors.title)}
                                                    {...field}
                                                />
                                            )}
                                        />
                                        {!selectedValue?.id && errors.title && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
                                    </FormControl>
                                </Grid>
                                <Grid item xs={6}>
                                    <Label14Medium sx={{ color: '#161616' }}>Button</Label14Medium>
                                    <TextField
                                        disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}

                                        sx={{ mb: 2 }}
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
                                <Grid item xs={12}>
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

                                {colorSettingData?.map((item: any, index: number) => (
                                    // eslint-disable-next-line react/jsx-key
                                    <Grid item xs={12} sm={6} key={index}>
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
                                            button_label: findObject?.button_label === "undefined" ? '' : findObject?.button_label,
                                            description: findObject?.description === "undefined" ? '' : findObject?.description,
                                            link: findObject?.link === "undefined" ? '' : findObject?.link,
                                            imageFile: findObject?.imageFile,
                                            getImageShow: findObject?.getImageShow,
                                            is_active: findObject?.is_active === "undefined" ? '' : findObject?.is_active,
                                            title_color: findObject?.title_color === 'undefined' ? '#000' : findObject?.title_color,
                                            description_color: findObject?.description_color === 'undefined' ? '#000' : findObject?.description_color,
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
                        {getAllData.length < 2 && <WebButton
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
                        <WebButton
                            disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}

                            isLoading={isLoader}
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
export default TraditionsSection
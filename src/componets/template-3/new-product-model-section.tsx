import { Box, Card, FormControl, FormControlLabel, FormHelperText, Grid, IconButton, Switch, TextField, Typography } from "@mui/material";
import { useEffect, useState } from "react"
import { Icon } from "@iconify/react"
import toast from "react-hot-toast";
import { appErrors, FIELD_REQUIRED } from "src/AppConstants";
import { ICommonTempThree } from "src/data/interface";
import { ADD_PRODUCT_DROPDOWN_LIST, ADD_PRODUCT_DROPDOWN_LIST_TEMP_3, TEMPLATE_THREE_PRODUCT_MODEL_SECTION_ADD, TEMPLATE_THREE_PRODUCT_MODEL_SECTION_DELETE, TEMPLATE_THREE_PRODUCT_MODEL_SECTION_EDIT, TEMPLATE_THREE_PRODUCT_MODEL_SECTION_GET_ALL, TEMPLATE_THREE_PRODUCT_MODEL_SECTION_STATUS } from "src/services/AdminServices";
import DeleteDataModel from "src/customComponents/delete-model";
import { Controller, useForm } from "react-hook-form";
import TccInput from "src/customComponents/Form-Elements/inputField";
import WebButton from "../Button";
import { getWebSetting } from "src/utils/helper";
import SingleImageUpload from "src/customComponents/Form-Elements/file-upload/single-image-upload";
import { TemplateThreeSectionType } from "src/data/enum";
import TccSelect from "src/customComponents/Form-Elements/select";
import { useRouter } from "next/router";
import { usePermissions } from "src/customComponents/IsDisabled";

const ModelSection = () => {
    // ---- Constants ----
    const webSetting = getWebSetting();
    const router = useRouter()

    // ** The state variable to store the banner data
    const [bannerSectionValue, setBannerSectionValue] = useState([{
        id: '',
        sort_order: '',
        title: '',
        link: '',
        id_category: '',
        category_name: '',
        id_collection: '',
        collection_name: '',
        imageFile: '',
        getImageShow: '',
        removeImage: '0',
        is_active: '0'
    }])
    const [categoryId, setCategoryId] = useState('')
    const [collectionId, setCollectionId] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [isAddOrDeleteMode, setIsAddOrDeleteMode] = useState(false)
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
    const [categoryData, setCategoryData] = useState<any>([])
    const [collectionData, setCollectionData] = useState<any>([])
    const currentpath = router.pathname
    const { isDisabledAdd, isDisabledEdit, isDisabledDel } = usePermissions(currentpath)
    useEffect(() => {
        if ((selectedValue?.sort_order === '' || selectedValue === undefined) && bannerSectionValue?.length !== 0) {
            setValue("title", bannerSectionValue[0]?.title)
            setValue("sort_order", bannerSectionValue[0]?.sort_order)
            setSelectedValue({
                id: bannerSectionValue[0]?.id,
                title: bannerSectionValue[0]?.title,
                sort_order: bannerSectionValue[0]?.sort_order ? bannerSectionValue[0]?.sort_order : '',
                link: bannerSectionValue[0]?.link === "null" ? '' : bannerSectionValue[0]?.link,
                collection_name: bannerSectionValue[0]?.collection_name ? bannerSectionValue[0]?.collection_name : '',
                category_name: bannerSectionValue[0]?.category_name ? bannerSectionValue[0]?.category_name : '',
                getImageShow: bannerSectionValue[0]?.getImageShow,
                is_active: bannerSectionValue[0]?.is_active === "1" ? true : false,
            })
            setCategoryId(bannerSectionValue[0]?.id_category ? bannerSectionValue[0]?.id_category : '')
            setCollectionId(bannerSectionValue[0]?.id_collection ? bannerSectionValue[0]?.id_collection : '')
        }
    }, [bannerSectionValue, selectedValue])

    // ** The function to add a banner.

    const addBanner = async (data: any) => {
        const formData = new FormData();

        const appendIfExists = (key: string, value: any) => {
            if (value !== undefined && value !== null && value !== '') {
                formData.append(key, value);
            }
        };

        appendIfExists('title', data.title);
        appendIfExists('link', selectedValue?.link);
        appendIfExists('sort_order', data.sort_order);
        appendIfExists('id_category', categoryId);
        appendIfExists('id_collection', collectionId);
        formData.append('section_type', TemplateThreeSectionType.ProductModel);

        if (selectedValue?.imageFile) {
            formData.append('image', selectedValue.imageFile);
        }

        setIsLoading(true);
        try {
            const response = await TEMPLATE_THREE_PRODUCT_MODEL_SECTION_ADD(formData);

            if (response.code === 200 || response.code === "200") {
                getAllBannerDataApi({ no_pagination: 1, section_type: TemplateThreeSectionType.ProductModel });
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

    const getAllBannerDataApi = async (bPagination: ICommonTempThree) => {
        try {
            const data = await TEMPLATE_THREE_PRODUCT_MODEL_SECTION_GET_ALL(bPagination);

            // Check if the response code indicates success
            if (data.code === 200 || data.code === "200") {
                const finalData: any[] = [];

                // Map the response data to the desired format
                data?.data.map((item: any) => {
                    const data = {
                        id: item?.id,
                        title: item?.title,
                        sort_order: item?.sort_order,
                        link: item?.link,
                        id_collection: item?.id_collection,
                        id_category: item?.id_category,
                        collection_name: item?.collection_name,
                        category_name: item?.category_name,
                        imageFile: '',
                        getImageShow: item?.image_path,
                        removeImage: '0',
                        is_active: item?.is_active === "1" ? true : false
                    };
                    finalData?.push(data);
                });
                setBannerSectionValue(finalData);
                if (isAddOrDeleteMode) {
                    setSelectedValue({
                        id: data?.data[0]?.id,
                        title: data?.data[0]?.title,
                        sort_order: data?.data[0]?.sort_order ? data?.data[0]?.sort_order : '',
                        link: data?.data[0]?.link === "null" ? '' : data?.data[0]?.link,
                        id_collection: data?.data[0]?.id_collection ? data?.data[0]?.id_collection : '',
                        collection_name: data?.data[0]?.collection_name ? data?.data[0]?.collection_name : '',
                        id_category: data?.data[0]?.id_category ? data?.data[0]?.id_category : '',
                        category_name: data?.data[0]?.category_name ? data?.data[0]?.category_name : '',
                        getImageShow: data?.data[0]?.image_path,
                        is_active: data?.data[0]?.is_active === "1" ? true : false,
                    })
                    setCategoryId(data?.data[0]?.id_category ? data?.data[0]?.id_category : '')
                    setCollectionId(data?.data[0]?.id_collection ? data?.data[0]?.id_collection : '')
                    setValue("title", data?.data[0]?.title)
                    setValue("sort_order", data?.data[0]?.sort_order)
                }


                setBannerSectionValue(finalData)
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
        getAllBannerDataApi({ no_pagination: 1, section_type: TemplateThreeSectionType.ProductModel })
    }, [isAddOrDeleteMode])

    // ** The function to edit a banner.

    const editBannerDataApi = async (data: any): Promise<boolean> => {
        const formData = new FormData();

        const appendIfExists = (key: string, value: any) => {
            if (value !== undefined && value !== null) {
                formData.append(key, value);
            }
        };

        appendIfExists('title', data.title);
        appendIfExists('link', selectedValue?.link);
        appendIfExists('sort_order', data.sort_order);
        appendIfExists('id_category', categoryId);
        appendIfExists('id_collection', collectionId);
        formData.append('section_type', TemplateThreeSectionType.ProductModel);

        if (selectedValue?.imageFile) {
            formData.append('image', selectedValue.imageFile);
        }

        setIsLoading(true);
        try {
            const response = await TEMPLATE_THREE_PRODUCT_MODEL_SECTION_EDIT(selectedValue?.id, formData);

            if (response?.code === 200 || response?.code === "200") {
                getAllBannerDataApi({ no_pagination: 1, section_type: TemplateThreeSectionType.ProductModel });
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
            const data = await TEMPLATE_THREE_PRODUCT_MODEL_SECTION_STATUS(selectedValue.id)
            if (data.code === 200 || data.code === "200") {
                toast.success("Successfully updated")
                getAllBannerDataApi({ no_pagination: 1, section_type: TemplateThreeSectionType.ProductModel })

                return true
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }
    }

    // ** The function to delete a banner.
    const deleteBannerDataApi = async (): Promise<void> => {
        try {
            const data = await TEMPLATE_THREE_PRODUCT_MODEL_SECTION_DELETE(id);
            if (data.code === 200 || data.code === "200") {
                toast.success(data.message);
                setShowModel(!showModel)
                reset()
                setSelectedValue({})
                getAllBannerDataApi({ no_pagination: 1, section_type: TemplateThreeSectionType.ProductModel })
                setIsAddOrDeleteMode(true)
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            // Handle any errors that occur during the API call
            toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }
    }

    // ** Get Category & Collection List
    const dropDownDatApi = async () => {
        try {
            const data = await ADD_PRODUCT_DROPDOWN_LIST_TEMP_3()
            if (data.code === 200 || data.code === '200') {
                setCategoryData(data.data.categoryList)
                setCollectionData(data.data.collection)
            } else {
                return toast.error(data.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }

        return false
    }

    useEffect(() => {
        dropDownDatApi()
    }, [])

    // ** The function to handle the form submission.
    const onSubmit = (data: any) => {
        if (selectedValue?.id) {
            editBannerDataApi(data)
        } else {
            addBanner(data)
        }
    }

    return (
        <Box sx={{ marginTop: '25px' }}>
            <Card sx={{ padding: '25px' }}>
                <Box sx={{ marginBottom: '10px' }}>
                    <Typography sx={{ fontSize: '20px !important', fontWeight: '600', lineHeight: '15px', color: 'black', mb: '20px', mt: '25px' }}>Product Model Section</Typography>
                </Box>
                <Box>
                    {selectedValue?.id && <Box sx={{ display: 'flex', justifyContent: 'end', alignItems: 'center' }}>
                        <FormControlLabel sx={{ mt: 4 }} control={<Switch disabled={isDisabledEdit} checked={selectedValue?.is_active} onChange={(e, check) => {
                            activeStatusDataApi(check)
                            setSelectedValue((prev: any) => ({
                                ...prev,
                                is_active: check
                            }))
                        }} size="medium" color='primary' />} label='Active / Inactive' />
                    </Box>}
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }} justifyContent="center">
                            <Grid item xs={12} md={12} lg={4} xl={4}>
                                <Box>
                                    {selectedValue?.imageFile || selectedValue?.getImageShow ?
                                        <Box style={{ position: 'relative' }}>
                                            <img
                                                src={selectedValue?.imageFile ? URL.createObjectURL(selectedValue?.imageFile as any) : `${webSetting?.image_base_url}${selectedValue?.getImageShow}`}
                                                style={{
                                                    width: '100%',
                                                    height: '350px',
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
                                        <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Upload Image
                                            <span style={{ color: 'red' }}> *</span>
                                        </Typography>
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
                                                    />
                                                )}
                                            />
                                        </FormControl>
                                    }
                                </Box>
                            </Grid>
                            <Grid item xs={12} md={12} lg={8} xl={8}>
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
                                                    <TccInput
                                                        disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                        fullWidth
                                                        sx={{ mb: 2 }}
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
                                                        disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                                        fullWidth
                                                        size='small'
                                                        value={selectedValue?.title}
                                                        onChange={(e) => setSelectedValue((prevState: any) => ({ ...prevState, title: e.target.value }))}
                                                        error={Boolean(errors.title)}
                                                        {...field}
                                                    />
                                                )}
                                            />
                                            {errors.title && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
                                        </FormControl>
                                    </Grid>
                                    <Grid item xs={12} lg={12} md={12}>
                                        <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Link</Typography>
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
                                    <Grid item xs={6} lg={6} md={6}>
                                        <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Select Category</Typography>
                                        <TccSelect
                                            disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                            sx={{ mb: 2 }}
                                            fullWidth
                                            inputLabel='Select Category'
                                            value={categoryId}
                                            id='controlled-select'
                                            onChange={(event: any) =>
                                                setCategoryId(event.target.value)
                                            }
                                            title='category_name'
                                            Options={categoryData.filter((value: any) => value.parent_id === null)}
                                        />
                                    </Grid>
                                    <Grid item xs={6} lg={6} md={6}>
                                        <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Select Collection</Typography>
                                        <TccSelect
                                            disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                                            sx={{ mb: 2 }}
                                            fullWidth
                                            inputLabel='Select Collection'
                                            value={collectionId}
                                            id='controlled-select'
                                            onChange={(event: any) =>
                                                setCollectionId(event.target.value)
                                            }
                                            title='name'
                                            Options={collectionData}
                                        />
                                    </Grid>
                                </Grid>
                            </Grid>
                            <Grid item xs={12}>
                                <Box display="flex" gap={2} flexWrap="wrap" mt={10} ml={3} mr={3}>
                                    {bannerSectionValue?.map((t: any, index: any) => (
                                        <Box
                                            key={index}
                                            sx={{ border: t?.id === selectedValue?.id ? '3px solid rgb(194, 194, 194)' : '', position: 'relative' }}
                                        >
                                            <div onClick={() => {
                                                reset()
                                                setIsAddOrDeleteMode(false)
                                                const findObject: any = bannerSectionValue.find((item: any) => item?.id === t?.id)
                                                setValue('title', findObject?.title)
                                                setValue('sort_order', findObject?.sort_order)
                                                setSelectedValue({
                                                    id: findObject?.id,
                                                    title: findObject?.title,
                                                    sort_order: findObject?.sort_order ? findObject?.sort_order : '',
                                                    link: findObject?.link === "null" ? '' : findObject?.link,
                                                    id_collection: findObject?.id_collection ? findObject?.id_collection : '',
                                                    collection_name: findObject?.collection_name ? findObject?.collection_name : '',
                                                    id_category: findObject?.id_category ? findObject?.id_category : '',
                                                    category_name: findObject?.category_name ? findObject?.category_name : '',
                                                    getImageShow: findObject?.getImageShow,
                                                    is_active: findObject?.is_active === "undefined" ? '' : findObject?.is_active,
                                                })
                                                setCategoryId(findObject?.id_category ? findObject?.id_category : '')
                                                setCollectionId(findObject?.id_collection ? findObject?.id_collection : '')
                                                setId(t?.id)
                                            }}
                                            >
                                                <img
                                                    src={t?.imageFile ? URL.createObjectURL(t?.imageFile as any) : `${webSetting?.image_base_url}${t.getImageShow}`}
                                                    alt='template'
                                                    style={{
                                                        width: '180px',
                                                        height: '150px',
                                                        display: 'block',
                                                        objectFit: 'cover',
                                                        cursor: 'pointer',
                                                    }}
                                                />
                                            </div>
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
                                        <WebButton
                                            style={{
                                                display: 'flex', justifyContent: 'center', alignItems: 'center', width: '180px',
                                                height: '150px', background: '#E8E8E8'
                                            }}
                                            onClick={() => {
                                                reset()
                                                setSelectedValue({})
                                                setCategoryId('')
                                                setCollectionId('')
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
                        </Grid>
                        <Box sx={{ display: ' flex', justifyContent: 'end' }}>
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
export default ModelSection
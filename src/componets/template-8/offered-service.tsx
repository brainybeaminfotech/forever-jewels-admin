import { Box, Button, Card, FormControl, Grid, IconButton, Stack, Switch, TextField, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react"
import { Icon } from "@iconify/react"
import toast from "react-hot-toast";
import { appErrors, } from "src/AppConstants";
import { ICommonTempThree } from "src/data/interface";
import { TEMPLATE_EIGHT_DEL, TEMPLATE_EIGHT_EDIT, TEMPLATE_EIGHT_GET, TEMPLATE_EIGHT_PATCH, TEMPLATE_EIGHT_POST } from "src/services/AdminServices";
import DeleteDataModel from "src/customComponents/delete-model";
import { Controller, useForm } from "react-hook-form";
import { TemplateThreeSectionType } from "src/data/enum";
import WebButton from "../Button";
import { getWebSetting } from "src/utils/helper";
import { usePermissions } from "src/customComponents/IsDisabled";
import { useRouter } from "next/router";
import { CloudUpload, Save } from "@mui/icons-material";

const OfferedServices = () => {
    // ---- Constants ----
    const webSetting = getWebSetting();
    const router = useRouter()
    const [getAllData, setGetAllData] = useState([{
        id: '',
        title: '',
        sort_order: '',
        getOutlineImageShow: '',
        outLineImageFile: '',
        getFillImageShow: '',
        fillImageFile: '',
        is_active: false,
    }])

    const [id, setId] = useState('')
    const [showModel, setShowModel] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [updatedIndex, setUpdatedIndex] = useState<number | null>(null);
    
    // State for image validation errors
    const [imageErrors, setImageErrors] = useState<{[key: number]: string}>({});

    const {
        control,
        setValue,
        clearErrors,
        reset,
        trigger,
        getValues,
        handleSubmit,
        formState: { errors, isValid }
    } = useForm({
        defaultValues: {
            items: [{ sort_order: '', title: '', sub_title: '' }]
        }
    })
    const currentpath = router.pathname
    const { isDisabledAdd, isDisabledEdit, isDisabledDel } = usePermissions(currentpath)

    const validateImage = (file: File): string | null => {
        // File size validation (5MB limit)
        if (file.size > 5 * 1024 * 1024) {
            return 'Image size should be less than 5MB';
        }
        
        // File type validation
        const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            return 'Please upload a valid image (JPEG, PNG, GIF, or WebP)';
        }
        
        return null;
    };

    const handleChange = (index: any, field: any, value: any, is_file: boolean) => {
        if (is_file) {
            const file = value.target.files[0];
            if (file) {
                // Validate the image
                const validationError = validateImage(file);
                if (validationError) {
                    setImageErrors(prev => ({
                        ...prev,
                        [index]: validationError
                    }));
                    return;
                }
                
                // Clear any existing error for this index
                setImageErrors(prev => {
                    const newErrors = { ...prev };
                    delete newErrors[index];
                    return newErrors;
                });
                
                const previewUrl = URL.createObjectURL(file);
                if (field === 'fillImageFile') {
                    const updatedItemsFillImage: any = [...getAllData];
                    updatedItemsFillImage[index] = {
                        ...updatedItemsFillImage[index],
                        fillImageFile: previewUrl,
                        getFillImageShow: '',
                        uploadedFillImageFile: file
                    };
                    setGetAllData(updatedItemsFillImage);
                }
                if (field === 'outLineImageFile') {
                    const updatedItemsOutLineImage: any = [...getAllData];
                    updatedItemsOutLineImage[index] = {
                        ...updatedItemsOutLineImage[index],
                        outLineImageFile: previewUrl,
                        getOutlineImageShow: '',
                        uploadedOutlineImageFile: file
                    };
                    setGetAllData(updatedItemsOutLineImage);
                }
                setUpdatedIndex(index);
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            }
        } else {
            const updatedItems: any = [...getAllData];
            updatedItems[index][field] = value;
            setGetAllData(updatedItems);
            setUpdatedIndex(index);
        }
    };

    // Add API - Updated to validate image
    const addBannerApi = async (data: any, index: any) => {
        const item: any = getAllData[index];
        
        // Validate image is required for new items
        if (!item?.uploadedFillImageFile) {
            return { success: false, message: 'Icon image is required' }
        }
        
        const formData = new FormData()
        formData.append('title', data?.title)
        formData.append('sub_title', data?.sub_title)
        formData.append('sort_order', data?.sort_order)
        formData.append('text_color', '')
        formData.append('product_ids', JSON.stringify({}))      
        formData.append('section_type', 'service')
        formData.append('title_image', item?.uploadedFillImageFile || '')
        
        const response = await TEMPLATE_EIGHT_POST(formData)
        if (response.code === 200 || response.code === "200") {
            return { success: true, message: response.message }
        } else {
            return { success: false, message: response.message }
        }
    }

    // Utility function to sort data by sort_order
    const sortDataBySortOrder = (data: any[]) => {
        return [...data].sort((a, b) => {
            const sortA = parseInt(a.sort_order) || 0;
            const sortB = parseInt(b.sort_order) || 0;
            return sortA - sortB;
        });
    }

    // Get All API - Updated to sort data
    const getAllBannerDataApi = async (bPagination: ICommonTempThree) => {
        try {
            const response = await TEMPLATE_EIGHT_GET();
            const data = response.data;
            let serviceData = data?.filter((item: any) => item?.section_type === 'service');
            
            // Sort the service data by sort_order
            serviceData = sortDataBySortOrder(serviceData || []);
            
            if (response.code === 200 || response.code === "200") {
                const finalData: any[] = []
                
                // Clear all form values first
                reset({
                    items: []
                });
                
                // Clear image errors
                setImageErrors({});
                
                serviceData?.map((item: any, index: any) => {
                    // Set form values for existing items
                    setValue(`items.${index}.title`, item?.title || '');
                    setValue(`items.${index}.sort_order`, item?.sort_order || '');
                    setValue(`items.${index}.sub_title`, item?.sub_title || '');
                    
                    const data = {
                        id: item?.id,
                        title: item?.title,
                        sub_title: item?.sub_title,
                        sort_order: item?.sort_order,
                        button_label: item?.button_name,
                        sub_heading: item?.content,
                        link: item?.target_url,
                        getFillImageShow: item?.title_image_path,
                        fillImageFile: '', // Reset file input
                        getOutlineImageShow: '',
                        outLineImageFile: '',
                        uploadedFillImageFile: null, // Reset uploaded file
                        uploadedOutlineImageFile: null,
                        is_active: item?.is_active === "1" ? true : false
                    }
                    finalData?.push(data)
                })
                
                // If no data exists, set default empty item
                if (finalData.length === 0) {
                    finalData.push({
                        id: '',
                        title: '',
                        sub_title: '',
                        sort_order: '',
                        button_label: '',
                        sub_heading: '',
                        link: '',
                        getFillImageShow: '',
                        fillImageFile: '',
                        getOutlineImageShow: '',
                        outLineImageFile: '',
                        uploadedFillImageFile: null,
                        uploadedOutlineImageFile: null,
                        is_active: false,
                    });
                    // Set empty form values
                    setValue('items.0.title', '');
                    setValue('items.0.sort_order', '');
                    setValue('items.0.sub_title', '');
                }
                
                setGetAllData(finalData)
                setUpdatedIndex(null); // Reset updated index
            } else {
                return toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }
    }

    useEffect(() => {
        getAllBannerDataApi({ section_type: TemplateThreeSectionType.StyleSection, no_pagination: 1 })
    }, [])

    // Edit API
    const editBannerDataApi = async (data: any, index: any) => {
        const item: any = getAllData[index];
        const formData = new FormData()
        formData.append("title", data?.title)
        formData.append("sub_title", data?.sub_title)
        formData.append("sort_order", data?.sort_order)
        formData.append('text_color', '')
        formData.append('section_type', 'service')
        formData.append('product_ids', JSON.stringify({}))      
        formData.append('title_image', item?.uploadedFillImageFile || '')
        
        const response = await TEMPLATE_EIGHT_EDIT(item?.id, formData)
        if (response.code === 200 || response.code === "200") {
            return { success: true, message: response.message }
        } else {
            return { success: false, message: response.message }
        }
    }

    // Status API 
    const activeStatusDataApi = async (checked: boolean, id: any) => {
        try {
            const datas = await TEMPLATE_EIGHT_PATCH(id)
            if (datas.code === 200 || datas.code === "200") {
                toast.success("Successfully updated")
                getAllBannerDataApi({ section_type: TemplateThreeSectionType.StyleSection, no_pagination: 1 })
                return true
            } else {
            }
        } catch (error) {
            return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }
    }

    // Delete API - FIXED
    const deleteBannerDataApi = async () => {
        try {
            const data = await TEMPLATE_EIGHT_DEL(id);
            if (data.code === 200 || data.code === "200") {
                toast.success(data.message);
                setShowModel(!showModel)
                // Reset form and refresh data
                reset({
                    items: []
                });
                // Clear image errors
                setImageErrors({});
                getAllBannerDataApi({ section_type: TemplateThreeSectionType.StyleSection, no_pagination: 1 })
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }
    }

    // FIXED - Add proper form reset
    const handleAddRow = () => {
        const newIndex = getAllData.length;
        
        // Add new empty item to state
        setGetAllData(prev => [
            ...prev,
            {
                id: '',
                title: '',
                sub_title: '',
                sub_heading: '',
                button_label: '',
                link: '',
                description: '',
                sort_order: '',
                getOutlineImageShow: '',
                outLineImageFile: '',
                getFillImageShow: '',
                fillImageFile: '',
                uploadedFillImageFile: null,
                uploadedOutlineImageFile: null,
                is_active: false,
            }
        ]);
        
        // Set empty form values for the new item
        setValue(`items.${newIndex}.title`, '');
        setValue(`items.${newIndex}.sort_order`, '');
        setValue(`items.${newIndex}.sub_title`, '');
        
        // Clear any errors for the new row
        clearErrors(`items.${newIndex}.title`);
        clearErrors(`items.${newIndex}.sort_order`);
        clearErrors(`items.${newIndex}.sub_title`);
    };

    // FIXED - Proper row deletion with form cleanup
    const handleDeleteRow = (index: any) => {
        // Clear form values for this index
        setValue(`items.${index}.title`, '');
        setValue(`items.${index}.sort_order`, '');
        setValue(`items.${index}.sub_title`, '');
        
        // Clear errors
        clearErrors(`items.${index}.title`);
        clearErrors(`items.${index}.sort_order`);
        clearErrors(`items.${index}.sub_title`);
        
        // Clear image error for this index
        setImageErrors(prev => {
            const newErrors = { ...prev };
            delete newErrors[index];
            return newErrors;
        });
        
        // Remove from state
        const updated = [...getAllData];
        updated.splice(index, 1);
        setGetAllData(updated);
        
        // Reindex form values after deletion
        updated.forEach((item, newIndex) => {
            if (newIndex < index) return; // Don't change items before deleted index
            
            const nextIndex = newIndex + 1;
            if (nextIndex < getAllData.length) {
                // Move values from next index to current index
                const nextTitle = getValues(`items.${nextIndex}.title`);
                const nextSortOrder = getValues(`items.${nextIndex}.sort_order`);
                const nextSubTitle = getValues(`items.${nextIndex}.sub_title`);
                
                setValue(`items.${newIndex}.title`, nextTitle || '');
                setValue(`items.${newIndex}.sort_order`, nextSortOrder || '');
                setValue(`items.${newIndex}.sub_title`, nextSubTitle || '');
            }
        });
        
        // Clear the last form entry
        if (updated.length > 0) {
            const lastIndex = updated.length;
            setValue(`items.${lastIndex}.title`, '');
            setValue(`items.${lastIndex}.sort_order`, '');
            setValue(`items.${lastIndex}.sub_title`, '');
        }
    };

    // Function to validate image requirement
    const validateImageForItem = (item: any, index: number) => {
        // For new items (no id), image is required
        if (!item.id && !item.uploadedFillImageFile) {
            setImageErrors(prev => ({
                ...prev,
                [index]: 'Icon image is required'
            }));
            return false;
        }
        // For existing items, image is optional (they already have one from server)
        // Clear any existing error
        setImageErrors(prev => {
            const newErrors = { ...prev };
            delete newErrors[index];
            return newErrors;
        });
        return true;
    };

    // NEW - Save all records function with image validation
    const handleSaveAll = async () => {
        setIsSaving(true);
        let hasErrors = false;
        const results: any[] = [];

        try {
            // Validate all items first (including image validation)
            for (let index = 0; index < getAllData.length; index++) {
                const currentItem = getAllData[index];
                
                // Form validation
                const isValidSortOrder = await trigger(`items.${index}.sort_order` as const);
                const isValidTitle = await trigger(`items.${index}.title` as const);
                const isValidSubTitle = await trigger(`items.${index}.sub_title` as const);
                
                // Image validation for new items - this will set the error in imageErrors state
                const hasValidImage = validateImageForItem(currentItem, index);
                
                if (!isValidSortOrder || !isValidTitle || !isValidSubTitle || !hasValidImage) {
                    hasErrors = true;
                }
            }

            if (hasErrors) {
                setIsSaving(false);
                return;
            }

            // Process all valid items
            for (let index = 0; index < getAllData.length; index++) {
                const rowData = getValues(`items.${index}`);
                const currentItem = getAllData[index];
                
                try {
                    let result;
                    if (!currentItem.id) {
                        // Adding new item
                        result = await addBannerApi(rowData, index);
                    } else {
                        // Editing existing item
                        result = await editBannerDataApi(rowData, index);
                    }
                    results.push(result);
                } catch (error: any) {
                    results.push({ 
                        success: false, 
                        message: error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN 
                    });
                }
            }
            // Check results and show appropriate messages
            const successCount = results.filter(r => r.success).length;
            const failureCount = results.filter(r => !r.success).length;

            if (successCount > 0 && failureCount === 0) {
                toast.success(`All ${successCount} records saved successfully`);
                // Refresh data after successful save
                getAllBannerDataApi({ section_type: TemplateThreeSectionType.StyleSection, no_pagination: 1 });
            } else if (successCount > 0 && failureCount > 0) {
                toast.success(`${successCount} records saved successfully, ${failureCount} failed`);
                // Show failed messages
                results.filter(r => !r.success).forEach(r => {
                    toast.error(r.message);
                });
                // Refresh data to show updated items
                getAllBannerDataApi({ section_type: TemplateThreeSectionType.StyleSection, no_pagination: 1 });
            } else {
                toast.error("Failed to save records");
                // Show all error messages
                results.filter(r => !r.success).forEach(r => {
                    toast.error(r.message);
                });
            }

        } catch (error: any) {
            toast.error(error?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Box sx={{ marginTop: '25px' }}>
            <Card sx={{ padding: '25px' }}>
                <Box sx={{ marginBottom: '10px' }}>
                    <Typography sx={{ fontSize: '20px !important', fontWeight: '600', lineHeight: '15px', color: 'black', mb: '20px', mt: '25px' }}>Offered Services</Typography>
                </Box>
                {/* Heading Row */}
                <form onSubmit={handleSubmit(handleSaveAll)}>
                    {getAllData.map((item: any, index: any) => (
                        <Box sx={{ p: 2 }} key={`${item.id || 'new'}-${index}`}>
                            <Stack direction="row" spacing={8} alignItems="flex-start">
                                <Box>
                                    <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>
                                        Icon <span style={{ color: 'red' }}>*</span>
                                    </Typography>
                                    <Box>
                                        <Box width={50} height={50} sx={{
                                            borderRadius: "50%",
                                            padding: 'auto',
                                            display: 'flex',
                                            justifyContent: 'center',
                                            alignItems: 'center',
                                            border: imageErrors[index] ? '2px solid #f44336' : '2px solid #E8E8E8'
                                        }}>
                                            {item?.fillImageFile || item?.getFillImageShow ?
                                                <IconButton color="primary" component="label" disabled={item.id ? isDisabledEdit : isDisabledAdd}>
                                                    <img
                                                        src={item?.fillImageFile ? item?.fillImageFile : `${webSetting?.image_base_url}${item?.getFillImageShow}`}
                                                        style={{
                                                            width: "50px",
                                                            height: "50px",
                                                            borderRadius: "50%",
                                                            border: '2px solid #E8E8E8',
                                                            cursor: "pointer",
                                                        }}
                                                    />
                                                    <input hidden type="file"
                                                        accept="image/*"
                                                        onChange={(e: any) => handleChange(index, 'fillImageFile', e, true)} />
                                                </IconButton>
                                                :
                                                <IconButton color="primary" component="label" disabled={item.id ? isDisabledEdit : isDisabledAdd}>
                                                    <CloudUpload />
                                                    <input hidden type="file"
                                                        accept="image/*"
                                                        onChange={(e: any) => handleChange(index, 'fillImageFile', e, true)} />
                                                </IconButton>
                                            }
                                        </Box>
                                        {/* Reserve space for error message to prevent shifting */}
                                        <Box sx={{ height: '20px', mt: 1 }}>
                                            {imageErrors[index] && (
                                                <Typography 
                                                    variant="caption" 
                                                    color="error" 
                                                    sx={{ 
                                                        fontSize: '0.75rem',
                                                        maxWidth: '120px',
                                                        wordWrap: 'break-word',
                                                        display: 'block'
                                                    }}
                                                >
                                                    {imageErrors[index]}
                                                </Typography>
                                            )}
                                        </Box>
                                    </Box>
                                </Box>
                                <Box>
                                    <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>
                                        Sort Order <span style={{ color: 'red' }}>*</span>
                                    </Typography>
                                    <FormControl fullWidth error={!!errors?.items?.[index]?.sort_order}>
                                        <Controller
                                            control={control}
                                            name={`items.${index}.sort_order` as const}
                                            rules={{ required: 'Sort order is required' }}
                                            render={({ field }) => (
                                                <TextField
                                                    disabled={item.id ? isDisabledEdit : isDisabledAdd}
                                                    {...field}
                                                    sx={{ width: '100px' }}
                                                    variant="outlined"
                                                    type="number"
                                                    size="small"
                                                    onChange={(e) => {
                                                        field.onChange(e.target.value)
                                                        clearErrors(`items.${index}.sort_order` as const);
                                                    }}
                                                    error={!!errors?.items?.[index]?.sort_order}
                                                />
                                            )}
                                        />
                                        {/* Reserve space for error message to prevent shifting */}
                                        <Box sx={{ height: '20px', mt: 1 }}>
                                            {errors?.items?.[index]?.sort_order && (
                                                <Typography variant="caption" color="error" sx={{ fontSize: '0.75rem' }}>
                                                    {errors?.items?.[index]?.sort_order?.message}
                                                </Typography>
                                            )}
                                        </Box>
                                    </FormControl>
                                </Box>
                                <Box sx={{ flexGrow: 1 }}>
                                    <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>
                                        Title <span style={{ color: 'red' }}>*</span>
                                    </Typography>
                                    <FormControl fullWidth error={!!errors?.items?.[index]?.title}>
                                        <Controller
                                            control={control}
                                            name={`items.${index}.title` as const}
                                            rules={{ required: 'Title is required' }}
                                            render={({ field }) => (
                                                <TextField
                                                    disabled={item.id ? isDisabledEdit : isDisabledAdd}
                                                    size="small"
                                                    {...field}
                                                    fullWidth
                                                    variant="outlined"
                                                    onChange={(e) => {
                                                        field.onChange(e.target.value)
                                                        clearErrors(`items.${index}.title` as const);
                                                    }}
                                                    error={!!errors?.items?.[index]?.title}
                                                />
                                            )}
                                        />
                                        {/* Reserve space for error message to prevent shifting */}
                                        <Box sx={{ height: '20px', mt: 1 }}>
                                            {errors?.items?.[index]?.title && (
                                                <Typography variant="caption" color="error" sx={{ fontSize: '0.75rem' }}>
                                                    {errors?.items?.[index]?.title?.message}
                                                </Typography>
                                            )}
                                        </Box>
                                    </FormControl>
                                </Box>
                                <Box sx={{ flexGrow: 1 }}>
                                    <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>
                                       Sub Title <span style={{ color: 'red' }}>*</span>
                                    </Typography>
                                    <FormControl fullWidth error={!!errors?.items?.[index]?.sub_title}>
                                        <Controller
                                            control={control}
                                            name={`items.${index}.sub_title` as const}
                                            rules={{ required: 'Sub title is required' }}
                                            render={({ field }) => (
                                                <TextField
                                                    disabled={item.id ? isDisabledEdit : isDisabledAdd}
                                                    size="small"
                                                    {...field}
                                                    fullWidth
                                                    variant="outlined"
                                                    onChange={(e) => {
                                                        field.onChange(e.target.value)
                                                        clearErrors(`items.${index}.sub_title` as const);
                                                    }}
                                                    error={!!errors?.items?.[index]?.sub_title}
                                                />
                                            )}
                                        />
                                        {/* Reserve space for error message to prevent shifting */}
                                        <Box sx={{ height: '20px', mt: 1 }}>
                                            {errors?.items?.[index]?.sub_title && (
                                                <Typography variant="caption" color="error" sx={{ fontSize: '0.75rem' }}>
                                                    {errors?.items?.[index]?.sub_title?.message}
                                                </Typography>
                                            )}
                                        </Box>
                                    </FormControl>
                                </Box>
                                <Box>
                                    <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>
                                        Status
                                    </Typography>
                                    <Switch
                                        checked={item.is_active}
                                        disabled={!item.id || isDisabledEdit}
                                        onChange={(e, check) => {
                                            handleChange(index, 'is_active', check, false)
                                            activeStatusDataApi(check, item.id)
                                        }}
                                    />
                                </Box>
                                <Box>
                                    <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>
                                        Action
                                    </Typography>
                                    <Box display={'flex'}>
                                        <IconButton color="error"
                                            disabled={item.id ? isDisabledDel : false}
                                            onClick={() => {
                                                if (item?.id) {
                                                    setId(item?.id)
                                                    setShowModel(!showModel)
                                                } else {
                                                    handleDeleteRow(index)
                                                }
                                            }}
                                        >
                                            <Icon icon='tabler:trash' fontSize='1.3rem' color='#B00101' />
                                        </IconButton>
                                    </Box>
                                </Box>
                            </Stack>
                        </Box>
                    ))}
                </form>

                {/* Action Buttons */}
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end', mt: 3 }}>
                    {getAllData?.length < 4 &&
                          <WebButton
            disabled={isDisabledAdd}
            sx={{ cursor: 'pointer' }}
            onClick={handleAddRow}
          >
            <span style={{ borderBottom: '1px solid black', color: "black" }} >  + Add Another</span>
          </WebButton>

                    }
                    
                    <WebButton 
                        variant="contained"
                        disabled={isDisabledAdd || isSaving}
                        isLoading={isSaving}
                        onClick={handleSaveAll}
                    >
                        Save
                    </WebButton>
                </Box>

                <DeleteDataModel showModel={showModel} toggle={(show: any) => setShowModel(show)} onClick={deleteBannerDataApi} />
            </Card>
        </Box >
    )
}
export default OfferedServices
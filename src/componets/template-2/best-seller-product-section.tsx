import { Autocomplete, Avatar, Box, Button, Card, FormControl, FormControlLabel, FormHelperText, Grid, IconButton, Switch, TextField } from "@mui/material";
import { useEffect, useRef, useState } from "react"
import { Icon } from "@iconify/react"
import DeleteDataModel from "src/customComponents/delete-model";
import { appErrors, FIELD_REQUIRED } from "src/AppConstants";
import toast from "react-hot-toast";
import { NEW_COLLECTION_AND_BEST_SELLER_ADD, NEW_COLLECTION_AND_BEST_SELLER_ADD_NEW, NEW_COLLECTION_AND_BEST_SELLER_GET, PRODUCT_SKU_LIST, PRODUCT_SKU_LIST_TEMP_2 } from "src/services/AdminServices";
import { CURRENCY_VALUE } from "src/AppConfig";
import SingleImageUpload from "src/customComponents/Form-Elements/file-upload/all-type-image-upload";
import Editor from "src/@core/components/custom-ckeditor";
import { Controller, useForm } from "react-hook-form";
import Router, { useRouter } from "next/router";
import { Label14Medium, Label20SemiBold } from "../typography";
import WebButton from "../Button";
import { getWebSetting } from "src/utils/helper";
import { usePermissions } from "src/customComponents/IsDisabled";
import TccInput from "src/customComponents/Form-Elements/inputField";
import { imageMsg } from "src/data/enum";

const BestSellerProductSection = () => {
    // ---- constants ----
    const webSetting = getWebSetting();
    const [isLoader, setIsLoader] = useState(false)
    const [selectedValue, setSelectedValue] = useState<any>();
    const [showModel, setShowModel] = useState(false)
    const [keyword, setKeyword] = useState<any>([])
    const [skuList, setSkuList] = useState<any>([])
    const [productId, setProductId] = useState(0)
    const [productList, setProductList] = useState<any>([])
    const [initialSelectedProductIds, setInitialSelectedProductIds] = useState<number[]>([])
    const defaultValues = {
        image: '',
        title: '',
    }
    const router = useRouter()
    const currentpath = router.pathname
    const { isDisabledAdd, isDisabledEdit } = usePermissions(currentpath)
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
            label: 'Best Seller Title Color',
            value: selectedValue?.title_color || '#000',
            setValue: (value: any) => setSelectedValue((prev: any) => ({
                ...prev,
                title_color: value
            }))
        },
        {
            label: 'Best Seller Sub Title Color',
            value: selectedValue?.sub_title_color || '#000',
            setValue: (value: any) => setSelectedValue((prev: any) => ({
                ...prev,
                sub_title_color: value
            }))
        },
        {
            label: 'Best Seller Description Color',
            value: selectedValue?.description_color || '#000',
            setValue: (value: any) => setSelectedValue((prev: any) => ({
                ...prev,
                description_color: value
            }))
        },
    ];

    // ** SKU API **//
    const dropDownApi = async () => {
        try {
            const data = await PRODUCT_SKU_LIST_TEMP_2()
            if (data.code === 200 || data.code === '200') {
                setSkuList(data.data)
            } else {
                return toast.error(data.message)
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }

        return false
    }

    useEffect(() => {
        dropDownApi()
    }, [])

    // Update collection section API

    const UpdateSectionApi = async (data: any) => {
        setIsLoader(true)
        const formData = new FormData()
        formData.append("title", data?.title)
        formData.append("sub_title", selectedValue?.sub_title ?? "")
        formData.append("content", selectedValue?.description ?? "")
        keyword.map((t: any, index: any) => {
            const value = productList.find((item: any) => item?.product?.sku === t?.sku)
            if (value && value != undefined) {
                formData.append(`products[${index}][sort_order]`, value?.sort_order);
                formData.append(`products[${index}][id]`, t?.id);
            } else {
                formData.append(`products[${index}][sort_order]`, '');
                formData.append(`products[${index}][id]`, t?.id);
            }
        }
        )
        formData.append("product_type", 'best_seller')
        formData.append("image", selectedValue?.imageFile)
        formData.append("title_color", selectedValue?.title_color || '#000')
        formData.append("sub_title_color", selectedValue?.sub_title_color || '#000')
        formData.append("description_color", selectedValue?.description_color || '#000')
        try {
            const data = selectedValue?.id ? await NEW_COLLECTION_AND_BEST_SELLER_ADD(formData, selectedValue?.id) : await NEW_COLLECTION_AND_BEST_SELLER_ADD_NEW(formData);
            if (data.code === 200 || data.code === "200") {
                toast.success(data.message)
                getAllBannerDataApi()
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
    const getAllBannerDataApi = async () => {
        try {
            const data = await NEW_COLLECTION_AND_BEST_SELLER_GET("best_seller");
            if (data.code === 200 || data.code === "200") {
                setProductList(data.data.products)
                setSelectedValue((prev: any) => ({
                    ...prev,
                    title: data?.data?.section?.title,
                    sub_title: data?.data?.section?.sub_title === "undefined" ? "" : data?.data?.section?.sub_title,
                    id: data?.data?.section?.id,
                    getImageShow: data?.data?.section?.image_path,
                    description: data?.data?.section?.content === "undefined" ? "" : data?.data?.section?.content,
                    title_color: data?.data?.section?.title_color || '#000',
                    sub_title_color: data?.data?.section?.sub_title_color || '#000',
                    description_color: data?.data?.section?.description_color || '#000'
                }))
                setValue('title', data?.data?.section?.title)
                if (!productId) {
                    const findId = (data?.data?.section?.product_ids || [])
                        .map((item: any) => Number(item?.id))
                        .filter((id: number) => !Number.isNaN(id))

                    setInitialSelectedProductIds(findId)
                }
            } else {
                return toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }
    }

    useEffect(() => {
        getAllBannerDataApi()
    }, [])

    useEffect(() => {
        if (!skuList?.length || !initialSelectedProductIds?.length) return

        const selectedFromIds = skuList.filter((item: any) =>
            initialSelectedProductIds.includes(Number(item?.id))
        )

        setKeyword(selectedFromIds)
    }, [skuList, initialSelectedProductIds])

    const selectedProductIds = new Set<number>([
        ...keyword
            .map((item: any) => Number(item?.id))
            .filter((id: number) => !Number.isNaN(id)),
        ...productList
            .map((item: any) => Number(item?.product?.id ?? item?.id))
            .filter((id: number) => !Number.isNaN(id)),
    ])

    const availableSkuOptions = skuList.filter(
        (item: any) => !selectedProductIds.has(Number(item?.id))
    )

    const handleDeleteProduct = (id: number) => {
        if (id) {
            const deletedProduct = productList?.find((item: any) => item?.product?.id === id);

            const filteredProductList = productList?.filter(
                (item: any) => item?.product?.id !== id
            );
            setProductList(filteredProductList);

            const filteredKeywordList = keyword?.filter((item: any) => Number(item?.id) !== Number(id));
            setKeyword(filteredKeywordList);

            if (deletedProduct?.product) {
                const productToAdd = {
                    id: deletedProduct?.product?.id,
                    sku: deletedProduct?.product?.sku
                };

                setSkuList((prevSkuList: any) => {
                    const exists = prevSkuList?.some((item: any) => item?.id === productToAdd?.id);

                    if (!exists) {
                        return [...prevSkuList, productToAdd];
                    }
                    
return prevSkuList;
                });
            }
        }
    };

const AllProductRow = ({ product, index, status, id, onSortOrderChange, sort_order }: any) => {
        const [localSortOrder, setLocalSortOrder] = useState(sort_order || '');

        useEffect(() => {
            setLocalSortOrder(sort_order || '');
        }, [sort_order]);

        const handleSortOrderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            setLocalSortOrder(e.target.value);
        };

        const handleBlur = () => {
            onSortOrderChange(index, localSortOrder);
        };

        return (
            <Grid container mt={4} rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }} alignItems="center" onMouseDown={(e) => e.stopPropagation()}>
                <Grid item xs={1}>
                    <TextField
                        disabled={isDisabledAdd}
                        type="number"
                        value={localSortOrder}
                        onChange={handleSortOrderChange}
                        onBlur={handleBlur}
                        variant="outlined"
                        size="small"
                        sx={{
                            width: '100px',
                            height: '50px',
                            borderRadius: 2,
                            backgroundColor: '#fff',
                            '& .MuiOutlinedInput-root': {
                                height: '100%',
                                fontWeight: 'bold',
                            },
                        }}
                    />
                </Grid>
                <Grid item xs={11}>
                    <Box
                        sx={{
                            borderRadius: 4,
                            backgroundColor: '#f5f9ff',
                            py: 2,
                            px: 9,
                            mb: 4,
                            mx: 5,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                        }}
                    >
                        <Grid item xs={4}>
                            <Box display="flex" alignItems="center" gap={1}>
                                <Avatar
                                    src={product?.product_images && product?.product_images[0]?.image_path}
                                    sx={{ width: 32, height: 32, backgroundColor: '#f5f5f5' }}
                                />
                                <Label14Medium>{product?.name}</Label14Medium>
                            </Box>
                        </Grid>
                        <Grid item xs={2}>
                            <Label14Medium>
                                {CURRENCY_VALUE} {product?.pmo && product?.pmo[0]?.Price ? Number(product.pmo[0].Price).toFixed(2) : ''}
                            </Label14Medium>
                        </Grid>
                        <Grid item xs={3}>
                            <Label14Medium
                                sx={{ textDecoration: 'underline', cursor: 'pointer' }}
                                onClick={() => {
                                    if (product.product_type === 1) {
                                        Router.push({ pathname: '/product/all-products/add-products/', query: { id: product.id } });
                                    } else if (product.product_type === 2) {
                                        Router.push({ pathname: '/product/all-products/add-product-variant/', query: { id: product.id } });
                                    }
                                }}
                            >
                                Show Details
                            </Label14Medium>
                        </Grid>
                        <Grid item xs={1}>
                            <IconButton
                                color="error"
                                onClick={() => handleDeleteProduct(product?.id)}

                            >
                                <Icon icon="tabler:trash" fontSize="1.3rem" color="#B00101" />
                            </IconButton>
                        </Grid>
                    </Box>
                </Grid>
            </Grid>
        );
    };

    const handleEditorChange = (editor: any) => {
        const data = editor
        setSelectedValue((prev: any) => ({
            ...prev,
            description: data,
        }))
    }

    const onSubmit = (data: any) => {
        UpdateSectionApi(data)
    }

    const handleColorCircleClick = () => {
        if (colorInputRef.current) {
            colorInputRef.current.click();
        }
    };

    useEffect(() => {
        if (selectedValue?.id) {
            setValue("title", selectedValue?.title)
        }
    }, [selectedValue?.id])

    return (
        <Box sx={{ marginTop: '25px' }}>
            <Card sx={{ padding: '25px' }}>
                <Box sx={{ marginBottom: '10px' }}>
                    <Label20SemiBold sx={{ color: 'black', mb: '20px', mt: '25px' }}>Best Seller Product Section</Label20SemiBold>
                </Box>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <Grid
                        container
                        rowSpacing={1}
                        columnSpacing={{ xs: 1, sm: 2, md: 3 }}
                        alignItems="flex-start"
                    >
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
                                            disabled={isDisabledEdit}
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
                                    <FormControl>
                                        <Label14Medium sx={{ color: '#161616' }}>Upload Image
                                            <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                                                ({`${imageMsg}: 475 x 635`})
                                            </span>
                                            <span style={{ color: 'red' }}>*</span>
                                        </Label14Medium>
                                    <SingleImageUpload
                                        disabled={isDisabledAdd}
                                        onDrop={(file: any) => {
                                            setSelectedValue((prev: any) => ({
                                                ...prev,
                                                imageFile: file,
                                            }))
                                        }}
                                        removeimage={!selectedValue?.imageFile ? 1 : 0}
                                    />
                                    </FormControl>
                                    

                                }
                            </Box>
                        </Grid>
                        <Grid item xs={8} sx={{ height: '100%' }}>
                            <Grid item xs={12} sx={{ mb: 4 }}>
                                <Label14Medium sx={{ color: '#161616' }}>Section Name
                                    <span style={{ color: 'red' }}> *</span>
                                </Label14Medium>
                                <FormControl fullWidth>
                                    <Controller
                                        name='title'
                                        control={control}
                                        rules={{ required: true }}
                                        render={({ field }: any) => (
                                            <TextField
                                                disabled={isDisabledAdd || isDisabledEdit}

                                                fullWidth
                                                size='small'
                                                value={selectedValue?.title}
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
                                    {!selectedValue?.id && errors.title && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
                                </FormControl>
                            </Grid>
                            <Grid item xs={12}>
                                <Label14Medium sx={{ color: '#161616' }}>Sub Title</Label14Medium>
                                <TextField
                                    disabled={isDisabledAdd || isDisabledEdit}
                                    sx={{ mb: 4 }}
                                    fullWidth
                                    size='small'
                                    value={selectedValue?.sub_title || ""}
                                    onChange={(event: any) => setSelectedValue((prev: any) => ({
                                        ...prev,
                                        sub_title: event.target.value,
                                    }))
                                    }
                                />
                            </Grid>
                            <Grid item xs={12}>
                                <Label14Medium sx={{ color: '#161616' }}>Description</Label14Medium>
                                <Editor
                                    disabled={isDisabledAdd || isDisabledEdit}
                                    onChange={(value: any) => {
                                        handleEditorChange(value)
                                    }}
                                    value={selectedValue?.description}
                                    label={"Description"}
                                />
                            </Grid>
                            <Grid item xs={12} sx={{ mt: 4 }}>
                                <Grid container spacing={3} alignItems="center">
                                    {colorSettingData?.map((item: any, index: number) => (
                                        // eslint-disable-next-line react/jsx-key
                                        <Grid item xs={12} sm={6} md={4} key={index}>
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

                        <Grid item xs={12} sx={{ my: 4 }}>
                            <Label14Medium sx={{ color: '#161616' }}>Select product</Label14Medium>
                            <Autocomplete
                                disabled={isDisabledAdd || isDisabledEdit}

                                multiple
                                sx={{ mb: 4 }}
                                fullWidth
                                options={availableSkuOptions}
                                value={keyword}
                                onChange={(event: any, newValue: any) => setKeyword(newValue)}
                                getOptionLabel={(option: any) => option?.sku}
                                size='small'
                                renderInput={(params) => <TextField {...params} label="" />}
                                filterSelectedOptions
                                id='autocomplete-multiple-outlined'
                            />
                        </Grid>
                    </Grid>
                    {productList.length !== 0 && <Grid container mt={4} rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }} alignItems="center">
                        <Grid item xs={1}>
                            <Label14Medium sx={{ color: '#161616' }}>Sort order</Label14Medium>
                        </Grid>
                        <Grid item xs={11}>
                            <Box
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    px: 12,
                                }}
                            >
                                <Grid item xs={4}>
                                    <Label14Medium sx={{ color: '#161616' }}>Title</Label14Medium>
                                </Grid>
                                <Grid item xs={2}>
                                    <Label14Medium sx={{ color: '#161616' }}>Price</Label14Medium>
                                </Grid>
                                <Grid item xs={3}>
                                    <Label14Medium sx={{ color: '#161616' }}>Link</Label14Medium>
                                </Grid>
                                <Grid item xs={1}>
                                    <Label14Medium sx={{ color: '#161616' }}>Action</Label14Medium>
                                </Grid>
                            </Box>

                        </Grid>
                    </Grid>}
                    {productList.map((item: any, index: any) => (
                        <AllProductRow key={item.id} {...item}
                            index={index} onSortOrderChange={(index: any, value: any) => {
                                const updated = [...productList];
                                updated[index].sort_order = value;
                                setProductList(updated);
                            }}
                        />
                    ))}
                    <Box sx={{ display: 'flex', justifyContent: 'end' }}>
                        <WebButton
                            disabled={isDisabledAdd || isDisabledEdit}

                            type='submit' variant='contained' isLoading={isLoader}
                        >
                            <span style={{ marginLeft: '4px', fontSize: '14px !important' }}>
                                {selectedValue?.id ? 'Save' : 'Submit'}
                            </span>
                        </WebButton>
                    </Box>
                </form>
            </Card >
        </Box >
    )
}
export default BestSellerProductSection
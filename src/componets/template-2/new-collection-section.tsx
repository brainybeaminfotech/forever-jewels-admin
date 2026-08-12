import { Autocomplete, Avatar, Box, Button, Card, FormControl, FormControlLabel, FormHelperText, Grid, IconButton, Switch, TextField } from "@mui/material";
import { useEffect, useRef, useState } from "react"
import { Icon } from "@iconify/react"
import DeleteDataModel from "src/customComponents/delete-model";
import { appErrors, FIELD_REQUIRED } from "src/AppConstants";
import toast from "react-hot-toast";
import { NEW_COLLECTION_AND_BEST_SELLER_ADD, NEW_COLLECTION_AND_BEST_SELLER_ADD_NEW, NEW_COLLECTION_AND_BEST_SELLER_GET, PRODUCT_SKU_LIST, PRODUCT_SKU_LIST_TEMP_2 } from "src/services/AdminServices";
import { CURRENCY_VALUE } from "src/AppConfig";
import { Controller, useForm } from "react-hook-form";
import Router, { useRouter } from "next/router";
import { Label14Medium, Label20SemiBold } from "../typography"
import WebButton from "../Button";
import { usePermissions } from "src/customComponents/IsDisabled";
import TccInput from "src/customComponents/Form-Elements/inputField";
import { sk } from "date-fns/locale";

const NewCollectionProductSection = () => {
    const [selectedValue, setSelectedValue] = useState<any>();
    const [showModel, setShowModel] = useState(false)
    const [keyword, setKeyword] = useState<any>([])
    const [skuList, setSkuList] = useState<any>([])
    const [productId, setProductId] = useState(0)
    const [isLoader, setIsLoader] = useState(false)
    const [color, setColor] = useState({
        title_color: '#000',
        sub_title_color: '#000'
    })

    const [productList, setProductList] = useState<any>([])
    const [initialSelectedProductIds, setInitialSelectedProductIds] = useState<number[]>([])

    const defaultValues = {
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

    // ** Update collection section API ** //

    const UpdateSectionApi = async (data: any) => {
        setIsLoader(true)
        const formData = new FormData()
        formData.append("title", data?.title)
        formData.append("sub_title", selectedValue?.sub_title ?? "")
        formData.append("content", "")
        formData.append("sub_title_color", color?.sub_title_color||"#000")
        formData.append("title_color", color?.title_color||"#000")

        // loop through the keyword list and append the product id and sort order to the form data
        keyword.map((t: any, index: any) => {
            const value = productList.find((item: any) => item.product?.sku === t.sku)
            if (value && value != undefined) {
                formData.append(`products[${index}][sort_order]`, value.sort_order);
                formData.append(`products[${index}][id]`, t.id);
            } else {
                formData.append(`products[${index}][sort_order]`, '');
                formData.append(`products[${index}][id]`, t.id);
            }
        }
        )
        formData.append("product_type", 'new_collection')
        try {
            // Call the API to update the collection section
            const data = selectedValue?.id

                // added api for new collection add api

                ? await NEW_COLLECTION_AND_BEST_SELLER_ADD(formData, selectedValue?.id)
                : await NEW_COLLECTION_AND_BEST_SELLER_ADD_NEW(formData);
            if (data.code === 200 || data.code === "200") {
                toast.success(data.message)

                // Call the API to get the updated list of products
                getAllBannerDataApi()
            } else {
                toast.error(data.message)
            }
        } catch (e: any) {
            // Handle any errors that occur
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        } finally {
            setIsLoader(false)
        }

        return false
    }

    const getAllBannerDataApi = async () => {
        try {
            const data = await NEW_COLLECTION_AND_BEST_SELLER_GET("new_collection");
            if (data.code === 200 || data.code === "200") {
                // Set the products list
                setProductList(data.data.products);

                // Set the initial values for the form
                setSelectedValue((prev: any) => ({
                    ...prev,
                    title: data?.data?.section?.title,
                    sub_title: data?.data?.section?.sub_title === "undefined" ? "" : data?.data?.section?.sub_title,
                    id: data?.data?.section?.id
                }));
                setColor((prev: any) => ({
                    title_color: data?.data?.section?.title_color || '#000',
                    sub_title_color: data?.data?.section?.sub_title_color || '#000'
                }))
                setValue('title', data?.data?.section?.title);

                // Filter out the selected products from the list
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
    const onSubmit = (data: any) => {
        UpdateSectionApi(data)
    }

    const handleColorCircleClick = () => {
        if (colorInputRef.current) {
            colorInputRef.current.click();
        }
    };

    const colorSettingData = [
        {
            label: 'New Collection Title Color',
            value: color?.title_color || '#000',
            setValue: (value: any) => setColor((prev: any) => ({
                ...prev,
                title_color: value
            }))
        },
        {
            label: 'New Collection Sub Title Color',
            value: color?.sub_title_color || '#000',
            setValue: (value: any) => setColor((prev: any) => ({
                ...prev,
                sub_title_color: value
            }))
        },
    ];

    return (
        <Box sx={{ marginTop: '25px' }}>
            <Card sx={{ padding: '25px' }}>
                <Box sx={{ marginBottom: '10px' }}>
                    <Label20SemiBold sx={{ color: 'black', mb: '20px', mt: '25px' }}>New Collection Product Section</Label20SemiBold>
                </Box>
                <form onSubmit={handleSubmit(onSubmit)}>
                    <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }} alignItems='center'>
                        <Grid item xs={12} sx={{ mb: 2 }}>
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
                                            disabled={isDisabledAdd || isDisabledEdit}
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
                        <Grid item xs={12}>
                            <Label14Medium sx={{ color: '#161616' }}>Sub Title</Label14Medium>
                            <TextField
                                disabled={isDisabledAdd || isDisabledEdit}
                                sx={{ mb: 2 }}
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
                            <Label14Medium sx={{ color: '#161616' }}>Select product </Label14Medium>
                            <Autocomplete
                                multiple
                                sx={{ mb: 2 }}
                                fullWidth
                                disabled={isDisabledAdd || isDisabledEdit}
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

                                                // disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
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

                                                // disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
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
                    {productList.length !== 0 &&
                        <Grid container mt={4} rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }} alignItems="center">
                            <Grid item xs={1}>
                                <Label14Medium sx={{ color: '#161616' }}>Sort order</Label14Medium>
                            </Grid>
                            <Grid item xs={11}>
                                <Box
                                    sx={{
                                        px: 9,
                                        mx: 5,
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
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
                            }} />
                    ))}
                    <Box sx={{ display: 'flex', justifyContent: 'end' }}>
                        <WebButton isLoading={isLoader}
                            disabled={isDisabledAdd || isDisabledEdit}

                            type='submit' variant='contained'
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
export default NewCollectionProductSection
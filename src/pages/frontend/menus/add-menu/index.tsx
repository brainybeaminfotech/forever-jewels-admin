import { Autocomplete, FormControl, FormHelperText, MenuItem, Select, Skeleton, TextField } from '@mui/material'
import Box from '@mui/material/Box'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { SortableTree } from 'src/componets/drag-drop/SortableTree'
import ReusableSelect from 'src/componets/mega-menu/ReusableSelect'
import SingleImageUpload from 'src/customComponents/Form-Elements/file-upload/single-image-ulpoad-2.0'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import { imageMsg, MENU_ATTRIBUTE_TYPE } from 'src/data/enum'
import { ADD_MEGA_MENU_ATTRIBUTE, DELETE_MEGA_MENU_ATTRIBUTE, EDIT_MEGA_MENU_ATTRIBUTE, EDIT_POSITION_MEGA_MENU_ATTRIBUTE, FILTER_LIST, GET_ALL_PAGE_SETTINGS, GET_ALL_PAGE_SETTINGS_MENUS, GET_ALL_STATIC_PAGE, MEGA_MENU_ATTRIBUTE_LIST } from 'src/services/AdminServices'
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import { flattenTree } from 'src/componets/drag-drop/utilities'
import WebButton from 'src/componets/Button'
import { Icon } from '@iconify/react'
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import { Label12SemiBold } from 'src/componets/typography'

interface DropdownList {
    settingStyleData?: Array<{ id: string; name: string }>;
    brand?: Array<{ id: string; name: string }>;
    categories?: Array<{ id: number; name: string, parent_id: number, slug: string }>;
    collection?: Array<{ id: string; name: string }>;
    diamondShapeData?: Array<{ id: string; name: string }>;
    metalToneData?: Array<{ id: string; name: string }>;
}

const genderData = [
    {
        name: "Male",
        slug: "male",
        id: 1,
    },
    {
        name: "Female",
        slug: "female",
        id: 2,
    },
    {
        name: "Unisex",
        slug: "unisex",
        id: 3,
    },
];

const targetType = [
    {
        name: "Same Tab",
        id: "same_tab",
    },
    {
        name: "New Tab",
        id: "new_tab",
    },
];

const defaultValues = {
    menu_type: MENU_ATTRIBUTE_TYPE.URL,
    title: "",
    image: "",
    url: "",
    target_type: "same_tab",
    sort_order: null,
    id_parent: null,
    setting_type: null,
    brand: null,
    category: null,
    collection: null,
    diamond_shape: null,
    metal_tone: null,
    gender: null,
    page: null,
    id: null,
    static_page: null
}

const AddMenu = () => {
    // ---- hook ----
    const { control, handleSubmit, setValue, formState: { errors }, reset, watch, getValues } = useForm({
        defaultValues: defaultValues
    })

    const router = useRouter();

    // ---- state ----
    const [menuItem, setMenuItem] = useState<string>(MENU_ATTRIBUTE_TYPE.URL)
    const [dropdownList, setDropdownList] = useState<DropdownList>()
    const [pageListData, setPageListData] = useState<any>()
    const [staticPageListData, setStaticPageListData] = useState<any>()
    const [itemData, setItemData] = useState<any>()
    const [deleteItem, setDeleteItem] = useState({
        id: null,
        open: false,
    });
    const [isLoading, setIsLoading] = useState(true)
    const [isDataLoading, setIsDataLoading] = useState(false);
    const [editData, setEditData] = useState<any>(null)

    // ---- API ----
    const GetAllList = async () => {
        try {
            const data = await FILTER_LIST();
            if (data.code === 200 || data.code === "200") {
                setDropdownList(data.data)
            } else {
                return toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }

        return false;
    }

    const pageListApi = async () => {
        try {
            const data = await GET_ALL_PAGE_SETTINGS_MENUS({ no_pagination: 1 });
            if (data.code === 200 || data.code === "200") {
                setPageListData(data.data)
            } else {
                return toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }

        return false;
    }

    const getAllStaticPage = async () => {
        try {
            const data = await GET_ALL_STATIC_PAGE({ no_pagination: 1 });
            if (data.code === 200 || data.code === "200") {
                setStaticPageListData(data.data);
            } else {
                return toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }
    }

    const GetItemData = async (id: number) => {
        try {
            const data = await MEGA_MENU_ATTRIBUTE_LIST(id);
            if (data.code === 200 || data.code === "200") {
                setItemData(data.data)
            }
            else {
                return toast.error(data.message);
            }
        }
        catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }

        return false;
    }

    const AddMenuItem = async (data: any) => {
        try {
            const res = await ADD_MEGA_MENU_ATTRIBUTE(data);
            if (res.code === 200 || res.code === "200") {
                setEditData(null)
                reset(defaultValues)
                setMenuItem(MENU_ATTRIBUTE_TYPE.URL)
                GetItemData(Number(router.query.id));
                toast.success(res.message);
            } else {
                return toast.error(res?.data.message);
            }
        }
        catch (e: any) {
            toast.error(e?.response?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }

        return false;
    }

    const EditMenuItem = async (data: any, id: any) => {
        try {
            const res = await EDIT_MEGA_MENU_ATTRIBUTE(data, id);
            if (res.code === 200 || res.code === "200") {
                setEditData(null)
                reset(defaultValues)
                setMenuItem(MENU_ATTRIBUTE_TYPE.URL)
                GetItemData(Number(router.query.id));
                toast.success(res.message);
            } else {
                return toast.error(res?.data.message);
            }
        }
        catch (e: any) {
            toast.error(e?.response?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }

        return false;
    }

    const DeleteMenuItem = async (id: any) => {
        try {
            const res = await DELETE_MEGA_MENU_ATTRIBUTE(id);
            if (res.code === 200 || res.code === "200") {
                setEditData(null)
                reset(defaultValues)
                setMenuItem(MENU_ATTRIBUTE_TYPE.URL)
                setDeleteItem({ id: null, open: false })
                GetItemData(Number(router.query.id));
                toast.success(res.message);
            } else {
                return toast.error(res?.data.message);
            }
        }
        catch (e: any) {
            toast.error(e?.response?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }

        return false;
    }

    const EditPositionItem = async (data: any) => {
        try {
            const res = await EDIT_POSITION_MEGA_MENU_ATTRIBUTE(data);
            if (res.code === 200 || res.code === "200") {
                GetItemData(Number(router.query.id));
            }
            else {
                return toast.error(res?.message);
            }
        } catch (e: any) {
            toast.error(e?.response?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }

        return false;
    }

    // ---- API Constant ----
    const parentData = itemData
        ?.filter((item: any) => {
            const parent = itemData.find((parentItem: any) => parentItem.id === item.id_parent);

            return !(parent && parent.id_parent);
        })
        .map((item: any) => ({ id: item.id, name: item.title })) || [];
    const editParentData = parentData?.filter((item: any) => item.id !== editData?.id)

    // ---- useEffect ----
    useEffect(() => {
        if (!dropdownList) {
            GetAllList();
        }
    }, [dropdownList]);

    useEffect(() => {
        if (!pageListData) {
            pageListApi();
        }
    }, [pageListData]);

    useEffect(() => {
        if (!staticPageListData) {
            getAllStaticPage();
        }
    }, [staticPageListData]);

    useEffect(() => {
        if (router.query?.id && router.isReady) {
            GetItemData(Number(router.query.id));
        }
    }, [router.query.id, router.isReady])

    useEffect(() => {
        setTimeout(() => {
            setIsLoading(false)
        }, 1500);
    }, [])

    useEffect(() => {
        setIsDataLoading(true)
        if (editData) {
            setValue("id", editData?.id)
            setValue("id_parent", editData?.id_parent)
            setValue("title", editData?.title)
            setValue("menu_type", editData?.menu_type)
            setValue("image", editData?.image_path)
            setValue("url", editData?.url)
            setValue("target_type", editData?.target_type)
            setValue("sort_order", editData?.sort_order)
            switch (editData?.menu_type) {
                case MENU_ATTRIBUTE_TYPE.CATEGORY:
                    setValue("category", dropdownList?.categories?.find((item: any) => item.id === (editData?.id_category)) as any)
                    break;
                case MENU_ATTRIBUTE_TYPE.COLLECTION:
                    setValue("collection", dropdownList?.collection?.find((item: any) => item.id === (editData?.id_collection)) as any)
                    break;
                case MENU_ATTRIBUTE_TYPE.BRAND:
                    setValue("brand", dropdownList?.brand?.find((item: any) => item.id === (editData?.id_brand)) as any)
                    break;
                case MENU_ATTRIBUTE_TYPE.GENDER:
                    setValue("gender", genderData?.find((item: any) => item.id === (editData?.id_gender)) as any)
                    break;
                case MENU_ATTRIBUTE_TYPE.SETTING_TYPE:
                    setValue("setting_type", dropdownList?.settingStyleData?.find((item: any) => item.id === (editData?.id_setting_type)) as any)
                    break;
                case MENU_ATTRIBUTE_TYPE.DIAMOND_SHAPE:
                    setValue("diamond_shape", dropdownList?.diamondShapeData?.find((item: any) => item.id === (editData?.id_diamond_shape)) as any)
                    break;
                case MENU_ATTRIBUTE_TYPE.METAL_TONE:
                    setValue("metal_tone", dropdownList?.metalToneData?.find((item: any) => item.id === (editData?.id_metal_tone)) as any)
                    break;
                case MENU_ATTRIBUTE_TYPE.PAGE:
                    setValue("page", pageListData?.find((item: any) => Number(item.id) === Number(editData?.id_page)) as any)
                    break;
                case MENU_ATTRIBUTE_TYPE.STATIC_PAGE:
                    const findStaticPage = staticPageListData?.find((item: any) => Number(item.id) === Number(editData?.id_static_page))
                    setValue("static_page", { id: findStaticPage?.id, name: findStaticPage?.page_title, slug: findStaticPage?.slug } as any)
                    break;

                default:
                    break;
            }
        }
        setIsDataLoading(false)
    }, [editData, menuItem])

    // ---- function ----
    const onSubmit = (data: any) => {
        switch (menuItem) {
            case MENU_ATTRIBUTE_TYPE.CATEGORY:
                const category = dropdownList?.categories?.find((item: any) => item.id === (data.category.id))
                data.id_category = category?.id
                delete data.category
                break;
            case MENU_ATTRIBUTE_TYPE.COLLECTION:
                data.id_collection = data.collection.id
                delete data.collection
                break;
            case MENU_ATTRIBUTE_TYPE.BRAND:
                data.id_brand = data.brand.id
                delete data.brand
                break;
            case MENU_ATTRIBUTE_TYPE.SETTING_TYPE:
                data.id_setting_type = data.setting_type.id
                delete data.setting_type
                break;
            case MENU_ATTRIBUTE_TYPE.DIAMOND_SHAPE:
                data.id_diamond_shape = data.diamond_shape.id
                delete data.diamond_shape
                break;
            case MENU_ATTRIBUTE_TYPE.METAL_TONE:
                data.id_metal_tone = data.metal_tone.id
                delete data.metal_tone
                break;
            case MENU_ATTRIBUTE_TYPE.PAGE:
                data.id_page = data.page.id
                delete data.page
                break;
            case MENU_ATTRIBUTE_TYPE.GENDER:
                data.id_gender = data.gender.id
                delete data.gender
                break;
            case MENU_ATTRIBUTE_TYPE.STATIC_PAGE:
                data.id_static_page = data.static_page.id
                delete data.static_page
                break;

            default:
                data.url = data.url
                break;
        }

        data.menu_type = menuItem
        data.id_menu = router.query.id ? router.query.id : null

        if (data.id) {
            if (editData?.image_path) {
                if (!data.image) {
                    data.image_delete = "1"
                }
            }
            EditMenuItem(data, data.id);
        } else {
            AddMenuItem(data);
        }
    }

    // ---- render ----
    // menu item fields based on selected type
    const menuItemFields = {
        [MENU_ATTRIBUTE_TYPE.URL]: {
            component: (
                <Grid item xs={12}>
                    <FormControl fullWidth sx={{ height: 'fit-content' }}>
                        <Controller
                            name="url"
                            control={control}
                            rules={{
                                required: {
                                    value: true,
                                    message: 'URL is required',
                                },
                                pattern: {
                                    value: /^[^\s]+$/,
                                    message: 'Invalid URL format',
                                },
                            }}
                            render={({ field }) => (
                                <InputFieldWrapper label="URL">
                                    <TextField
                                        id="outlined-menu-url"
                                        size="small"
                                        {...field}
                                        fullWidth
                                        error={Boolean(errors.url)}
                                        helperText={errors.url?.message as string}
                                    />
                                </InputFieldWrapper>
                            )}
                        />
                    </FormControl>
                </Grid>
            ),
        },
        [MENU_ATTRIBUTE_TYPE.SETTING_TYPE]: {
            component: (
                <Grid item xs={12}>
                    <ReusableSelect
                        name="setting_type"
                        control={control}
                        label="Setting Type"
                        rules={{
                            required: {
                                value: true,
                                message: 'Setting Type is required',
                            },
                        }}
                        options={dropdownList?.settingStyleData || []}
                        returnFullObject={true}
                        error={Boolean(errors.setting_type)}
                        helperText={errors.setting_type?.message as string}
                    />
                </Grid>
            ),
        },
        [MENU_ATTRIBUTE_TYPE.BRAND]: {
            component: (
                <Grid item xs={12}>
                    <ReusableSelect
                        name="brand"
                        control={control}
                        label="Brand"
                        rules={{
                            required: {
                                value: true,
                                message: 'Brand is required',
                            },
                        }}
                        options={dropdownList?.brand || []}
                        returnFullObject={true}
                        error={Boolean(errors.brand)}
                        helperText={errors.brand?.message as string}
                    />
                </Grid>
            ),
        },
        [MENU_ATTRIBUTE_TYPE.CATEGORY]: {
            component: (
                <Grid item xs={12}>
                    <ReusableSelect
                        name="category"
                        control={control}
                        label="Category"
                        rules={{
                            required: {
                                value: true,
                                message: 'Category is required',
                            },
                        }}
                        options={dropdownList?.categories?.map((category) => {
                            if (category.parent_id) {
                                const parentCategory = dropdownList?.categories?.find((cat) => cat.id === category.parent_id)
                                if (parentCategory?.parent_id) {
                                    const grandParentCategory = dropdownList?.categories?.find((cat) => cat.id === parentCategory?.parent_id)

                                    return ({ id: category.id, name: `${grandParentCategory?.name} > ${parentCategory?.name} > ${category.name}` })
                                } else {
                                    return ({ id: category.id, name: `${parentCategory?.name} > ${category.name}` })
                                }
                            } else {
                                return ({ id: category.id, name: category.name })
                            }
                        }) || []}
                        returnFullObject={true}
                        error={Boolean(errors.category)}
                        helperText={errors.category?.message as string}
                    />
                </Grid>
            ),
        },
        [MENU_ATTRIBUTE_TYPE.COLLECTION]: {
            component: (
                <Grid item xs={12}>
                    <ReusableSelect
                        name="collection"
                        control={control}
                        label="Collection"
                        rules={{
                            required: {
                                value: true,
                                message: 'Collection is required',
                            },
                        }}
                        options={dropdownList?.collection || []}
                        returnFullObject={true}
                        error={Boolean(errors.collection)}
                        helperText={errors.collection?.message as string}
                    />
                </Grid>
            ),
        },
        [MENU_ATTRIBUTE_TYPE.DIAMOND_SHAPE]: {
            component: (
                <Grid item xs={12}>
                    <ReusableSelect
                        name="diamond_shape"
                        control={control}
                        label="Diamond Shape"
                        rules={{
                            required: {
                                value: true,
                                message: 'Diamond Shape is required',
                            },
                        }}
                        options={dropdownList?.diamondShapeData || []}
                        returnFullObject={true}
                        error={Boolean(errors.diamond_shape)}
                        helperText={errors.diamond_shape?.message as string}
                    />
                </Grid>
            ),
        },
        [MENU_ATTRIBUTE_TYPE.METAL_TONE]: {
            component: (
                <Grid item xs={12}>
                    <ReusableSelect
                        name="metal_tone"
                        control={control}
                        label="Metal Tone"
                        rules={{
                            required: {
                                value: true,
                                message: 'Metal Tone is required',
                            },
                        }}
                        options={dropdownList?.metalToneData || []}
                        returnFullObject={true}
                        error={Boolean(errors.metal_tone)}
                        helperText={errors.metal_tone?.message as string}
                    />
                </Grid>
            ),
        },
        [MENU_ATTRIBUTE_TYPE.PAGE]: {
            component: (
                <Grid item xs={12}>
                    <ReusableSelect
                        name="page"
                        control={control}
                        label="Page"
                        rules={{
                            required: {
                                value: true,
                                message: 'Page is required',
                            },
                        }}
                        options={pageListData || []}
                        returnFullObject={true}
                        error={Boolean(errors.page)}
                        helperText={errors.page?.message as string}
                    />
                </Grid>
            ),
        },
        [MENU_ATTRIBUTE_TYPE.STATIC_PAGE]: {
            component: (
                <Grid item xs={12}>
                    <ReusableSelect
                        name="static_page"
                        control={control}
                        label="Static Page"
                        rules={{
                            required: {
                                value: true,
                                message: 'Static Page is required',
                            },
                        }}
                        options={staticPageListData?.map((item: any) => ({ id: item.id, name: item.page_title, slug: item.slug })) || []}
                        returnFullObject={true}
                        error={Boolean(errors.static_page)}
                        helperText={errors.static_page?.message as string}
                    />
                </Grid>
            ),
        },
        [MENU_ATTRIBUTE_TYPE.GENDER]: {
            component: (
                <Grid item xs={12}>
                    <ReusableSelect
                        name="gender"
                        control={control}
                        label="Gender"
                        rules={{
                            required: {
                                value: true,
                                message: 'Gender is required',
                            },
                        }}
                        options={genderData || []}
                        returnFullObject={true}
                        error={Boolean(errors.gender)}
                        helperText={errors.gender?.message as string}
                    />
                </Grid>
            ),
        },
    }

    return (
        <Box>
            <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                <WebButton Icon={ArrowBackIosNewIcon} onClick={() => router.push('/frontend/menus')} />
                <Typography variant='h1' className='MuiCardHeader-title'>
                    ADD / EDIT Menu Item
                </Typography>
            </Box>
            <Grid container spacing={6} sx={{ mt: '1rem' }}>
                <Grid item xs={12} md={6}>
                    {
                        isLoading ?
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                <Skeleton animation="wave" height={80} />
                                <Skeleton animation="wave" height={80} sx={{ mt: -8, width: '90%', ml: 'auto' }} />
                                <Skeleton animation="wave" height={80} sx={{ mt: -8, width: '80%', ml: 'auto' }} />
                                <Skeleton animation="wave" height={80} sx={{ mt: -8 }} />
                                <Skeleton animation="wave" height={80} sx={{ mt: -8, width: '90%', ml: 'auto' }} />
                                <Skeleton animation="wave" height={80} sx={{ mt: -8, width: '90%', ml: 'auto' }} />
                            </Box> : <>
                                {itemData?.length > 0 ?
                                    <SortableTree
                                        onEdit={(id: any) => {
                                            const editData = itemData?.find((item: any) => {
                                                if (item.id === id) {
                                                    return item;
                                                }
                                            })
                                            setIsDataLoading(true)
                                            setTimeout(() => {
                                                setEditData(editData);
                                                setMenuItem(editData?.menu_type)
                                                setIsDataLoading(false)
                                            }, 500)
                                        }}
                                        collapsible={true}
                                        indicator={true}
                                        removable={true}
                                        rawData={itemData}
                                        onRemove={(id: any) => {
                                            setDeleteItem({
                                                id: id,
                                                open: true,
                                            })
                                        }}
                                        onChange={(updatedItems) => {
                                            const payload = {
                                                id_menu: router.query.id,
                                                attributes: flattenTree(updatedItems).map((item: any) => ({
                                                    id: item.id,
                                                    id_parent: item.parentId,
                                                    sort_order: item.index + 1,
                                                })),
                                            }
                                            EditPositionItem(payload)
                                        }}
                                        maxDepth={2}
                                    /> :
                                    <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                        <img src="/images/svg/no-menus.svg" alt="empty" width="400" height="400" />
                                    </Box>
                                }
                            </>
                    }
                </Grid>
                <Grid item xs={12} md={6}>
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <Grid container spacing={2}>
                            <Grid item xs={6}>
                                <FormControl fullWidth sx={{ height: "fit-content" }}>
                                    <Controller
                                        name="title"
                                        control={control}
                                        rules={{
                                            required: {
                                                value: true,
                                                message: "Title is required"
                                            }
                                        }}
                                        render={({ field }) => (
                                            <InputFieldWrapper label="Menu Title">
                                                <TextField
                                                    id="outlined-menu-title"
                                                    size="small"
                                                    {...field}
                                                    fullWidth
                                                    error={Boolean(errors.title)}
                                                    helperText={errors.title?.message as string}
                                                />
                                            </InputFieldWrapper>
                                        )}
                                    />
                                </FormControl>
                            </Grid>
                            <Grid item xs={6}>
                                <FormControl fullWidth sx={{ height: "fit-content" }}>
                                    <Controller
                                        name="menu_type"
                                        control={control}
                                        rules={{
                                            required: {
                                                value: true,
                                                message: "Menu Item Type is required"
                                            }
                                        }}
                                        render={({ field }) => (
                                            <InputFieldWrapper label="Menu Type">
                                                <Autocomplete
                                                    fullWidth
                                                    options={Object.keys(MENU_ATTRIBUTE_TYPE) as Array<keyof typeof MENU_ATTRIBUTE_TYPE>}
                                                    getOptionLabel={(option) => MENU_ATTRIBUTE_TYPE[option as keyof typeof MENU_ATTRIBUTE_TYPE].replaceAll("_", " ")}
                                                    renderInput={(params) => (
                                                        <TextField
                                                            {...params}
                                                            size="small"
                                                            error={Boolean(errors.menu_type)}
                                                            helperText={errors.menu_type?.message as string}
                                                            sx={{ textTransform: "capitalize" }}
                                                        />
                                                    )}
                                                    {...field}
                                                    onChange={(_, newValue) => {
                                                        setIsDataLoading(true)
                                                        const value: MENU_ATTRIBUTE_TYPE = newValue ? MENU_ATTRIBUTE_TYPE[newValue as keyof typeof MENU_ATTRIBUTE_TYPE] : MENU_ATTRIBUTE_TYPE.URL;
                                                        setMenuItem(value);
                                                        field.onChange(value);

                                                        setTimeout(() => {
                                                            setIsDataLoading(false)
                                                        }, 500);

                                                        // Preserve all dropdown values when resetting
                                                        reset({
                                                            title: getValues("title"),
                                                            target_type: getValues("target_type"),
                                                            image: getValues("image"),
                                                            sort_order: getValues("sort_order"),
                                                            id_parent: getValues("id_parent"),
                                                            menu_type: value
                                                        });
                                                    }}
                                                    value={menuItem ? Object.keys(MENU_ATTRIBUTE_TYPE).find(key => MENU_ATTRIBUTE_TYPE[key as keyof typeof MENU_ATTRIBUTE_TYPE] === menuItem) : null}
                                                    sx={{ textTransform: "capitalize" }}
                                                />
                                            </InputFieldWrapper>
                                        )}
                                    />
                                </FormControl>
                            </Grid>
                            {isDataLoading ? <Grid item xs={12}><Skeleton animation="wave" height={60} sx={{ width: '100%' }} /></Grid> : menuItemFields?.[menuItem as keyof typeof menuItemFields]?.component}
                            <Grid item xs={6}>
                                <Label12SemiBold>
                                    Icon 
                                    <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                                    ({`${imageMsg}: 50 x 50`})
                                    </span>
                                </Label12SemiBold>
                                <InputFieldWrapper label="">
                                    <FormControl fullWidth>
                                        <Controller
                                            name='image'
                                            control={control}
                                            render={({ field }: any) => {
                                                return (
                                                    <SingleImageUpload
                                                        onDrop={(file: any) => {
                                                            field.onChange(file)
                                                        }}
                                                        setImageShow={(e: any) => field.onChange(e)}
                                                        imageFile={typeof field.value === "string" ? field.value : null}
                                                        imageShow={field.value}
                                                        error={errors.image?.message}
                                                        required={false}
                                                        removeimage={"1"}
                                                        sx={{
                                                            height: 200,
                                                        }}
                                                    />
                                                )
                                            }}
                                        />
                                    </FormControl>
                                </InputFieldWrapper>
                            </Grid>
                            <Grid item xs={6}>
                                <Box sx={{ display: "flex", flexDirection: "column", justifyContent: 'space-around', height: "100%" }}>
                                    <ReusableSelect
                                        name="target_type"
                                        control={control}
                                        label="Target Type"
                                        rules={{
                                            required: {
                                                value: true,
                                                message: 'Target Type is required',
                                            },
                                        }}
                                        options={targetType || []}
                                        error={Boolean(errors.target_type)}
                                        helperText={errors.target_type?.message as string}
                                    />
                                    <FormControl fullWidth sx={{ height: "fit-content" }}>
                                        <Controller
                                            name="sort_order"
                                            control={control}
                                            rules={{
                                                required: {
                                                    value: true,
                                                    message: "Sort Order is required"
                                                },
                                                pattern: {
                                                    value: /^[0-9]+$/,
                                                    message: "Sort Order must be a number"
                                                }
                                            }}
                                            render={({ field }) => (
                                                <InputFieldWrapper label="Sort Order">
                                                    <TextField
                                                        type='number'
                                                        size="small"
                                                        fullWidth
                                                        error={Boolean(errors.sort_order)}
                                                        helperText={errors.sort_order?.message as string}
                                                        {...field}
                                                        value={field.value || ""}
                                                        onChange={(e) => {
                                                            const value = e.target.value.replace(/[^0-9]/g, "");
                                                            field.onChange(value ? parseInt(value) : "");
                                                        }
                                                        }
                                                    />
                                                </InputFieldWrapper>
                                            )}
                                        />
                                    </FormControl>
                                    <ReusableSelect
                                        name="id_parent"
                                        control={control}
                                        label="Parent Menu"
                                        rules={{
                                            required: {
                                                value: false,
                                            },
                                        }}
                                        options={[{ id: null, name: "None" }, ...(editData ? editParentData : parentData)]}
                                        error={Boolean(errors.id_parent)}
                                        helperText={errors.id_parent?.message as string}
                                    />
                                </Box>
                            </Grid>
                        </Grid>
                        <Grid item xs={12} sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
                            <WebButton type="reset" onClick={(e: any) => {
                                e.preventDefault()
                                reset(defaultValues)
                                setEditData(null)
                                setMenuItem(MENU_ATTRIBUTE_TYPE.URL)
                            }} color="secondary" variant="contained" fontColor='white' size='small' sx={{ mt: 3, mb: 2, px: 5 }}>Reset</WebButton>
                            <WebButton type="submit" fontColor='white' variant="contained" sx={{ mt: 3, mb: 2, px: 5 }}>Save</WebButton>
                        </Grid>
                    </form>
                </Grid>
            </Grid>
            <Dialog
                open={deleteItem.open}
                onClose={() => { setDeleteItem({ id: null, open: false }) }}
                aria-labelledby="delete-dialog-title"
                aria-describedby="delete-dialog-description"
            >
                <DialogTitle id="delete-dialog-title">
                    {"Are you sure you want to delete this item?"}
                </DialogTitle>
                <DialogContent>
                    <DialogContentText id="alert-dialog-description">
                        After deleting, you will not be able to recover this item. And it will be removed from the list with all its sub-items.
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <WebButton sx={{ backgroundColor: 'lightGray', ":hover": { backgroundColor: 'gray' } }} onClick={() => { setDeleteItem({ id: null, open: false }) }} color='secondary'>Cancel</WebButton>
                    <WebButton sx={{ backgroundColor: 'error.main', ":hover": { backgroundColor: 'red' } }} onClick={() => { DeleteMenuItem(deleteItem.id) }}>
                        Delete
                    </WebButton>
                </DialogActions>
            </Dialog>
        </Box>
    )
}

export default AddMenu
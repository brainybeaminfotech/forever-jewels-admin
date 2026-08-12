// ** MUI Imports
import { CardContent, Divider, CardHeader, Grid, Card, Drawer, Typography, IconButton, Button, FormControl, TextField, FormHelperText } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import Box, { BoxProps } from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { ADD_EDIT_PRODUCT_ROUNDING, DELETE_PRODUCT_ROUNDING, GET_PRODUCT_ROUNDING, } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { appErrors, FIELD_REQUIRED, SEARCH_DELAY_TIME } from 'src/AppConstants'
import { ICommonPagination } from 'src/data/interface'
import { createPagination } from 'src/utils/sharedFunction'
import { Controller, useForm } from 'react-hook-form'
import DeleteDataModel from 'src/customComponents/delete-model'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import WebButton from 'src/componets/Button'
import CountryIcon from 'src/componets/Icons/Country'
import { fi } from 'date-fns/locale'
import { ProductTypeList } from 'src/utils/constant'
import { Icon } from '@iconify/react'
import HelpButton from 'src/componets/HelpButton'

const ProductRounding = () => {

    let timer: any;
    const [searchFilter, setSearchFilter] = useState()
    const [drawerAction, setDrawerAction] = useState(false)
    const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" })
    const [result, setResult] = useState([])
    const [productRounding, setProductRounding] = useState("")
    const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
    const [showModel, setShowModel] = useState(false);
    const [isLoader, setIsLoader] = useState(false)
    const [isLoadingNew, setIsLoadingNew] = useState(true)
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const router = useRouter()
    const currentPath = router.pathname

    const permissions = GetPermissions(currentPath)

    const editOnClickHandler = async (data: any) => {
        router.push({ pathname: '/product-rounding/add-edit', query: { id: data.id } });
    }

    // *************  GET ALL API  *****************

    const getAllApi = async () => {
        try {
            const data = await GET_PRODUCT_ROUNDING();
            if (data?.code === 200 || data?.code === "200") {
                setResult(data?.data)
            } else {
                return toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
        finally {
            setIsLoadingNew(false)
        }

        return false;
    }

    const mergedProductList = ProductTypeList?.map((product: any) => ({
        ...product,
        isActive: result?.some((r: any) => r?.product_type === product.id)
    }));


    // *************  STATUS API  *****************

    const statusApi = async (checked: boolean, row: any) => {
        const payload = {

            "product_type": row?.product_type,
            "is_active": checked ? '1' : '0',
            "round_off": row?.round_off,
            "mode": row?.mode,
            "allow_decimals": row?.allow_decimals,
            "decimal_digits": row?.decimal_digits

        };

        try {
            const data = await ADD_EDIT_PRODUCT_ROUNDING(payload);
            if (data?.code === 200 || data?.code === "200") {
                toast.success(data?.message);
                getAllApi();

            } else {
                return toast.error(data?.data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }

        return false;
    }

    // *************  DELETE API  *****************

    const deleteApi = async () => {
        try {
            const data = await DELETE_PRODUCT_ROUNDING(productRounding);
            if (data?.code === 200 || data?.code === "200") {
                toast.success('Product Rounding deleted successfully');
                setShowModel(!showModel);
                getAllApi();

            } else {
                return toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }

        return false;
    }


    const toggleModel = (showData: any) => {
        setShowModel(showData)
    }

    const handleChangePerPageRows = (perPageRows: any) => {
        getAllApi()
    }

    const handleChangeSortBy = (orderSort: any) => {
        getAllApi()
    }

    const searchBusinessUser = async () => {
        getAllApi();
    };

        const deleteOnClickHandler = async (data: any) => {
        setProductRounding(data?.id)
        setShowModel(!showModel)
    }

    useEffect(() => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }

        if (searchFilter) {
            timerRef.current = setTimeout(() => {
                searchBusinessUser();
            }, SEARCH_DELAY_TIME);
        }

        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, [searchFilter]);


    const column = [
        {
            width: 100,
            headerName: 'Action',
            field: 'action',
            edit: "edit",
            editOnClick: editOnClickHandler,
            deleted: 'deleted',
            nameAction: permissions,
            deletedOnClick: deleteOnClickHandler,
        },
        {
            width: 250,
            value: 'product_type',
            headerName: 'Product Type',
            field: 'product_type',
            text: 'text'
        },
        {
            width: 180,
            value: 'round_off',
            headerName: 'Round Off Value',
            field: 'round_off',
            number: 'number'
        },
        {
            width: 180,
            value: 'mode',
            headerName: 'Rounding Type',
            field: 'mode',
            text: 'text'
        },

        {
            width: 150,
            headerName: 'status',
            field: 'active',
            status: 'status',
            value: 'is_active',
        },
        {
            width: 100,
            headerName: 'status',
            field: 'is_active',
            switch: 'switch',
            value: 'is_active',
            nameAction: permissions,
            SwitchonChange: statusApi,

        },

    ]

    return (
        <Grid container spacing={0}>
            <Grid item xs={12}>

                <Card>
                    <CardHeader title='Product Rounding Management' action={<HelpButton href="https://tcc-web-document.vercel.app/docs/settings/margin-cost-center/rounding" />}></CardHeader>
                    <Divider />
                    <Box sx={{ display: 'flex', justifyContent: 'end', mr: 2 }}>

                        <WebButton disabled={mergedProductList?.filter((item: any) => item?.isActive === false)?.length === 0}
                            variant="contained" sx={{ my: 3 }} onClick={() => router?.push('/product-rounding/add-edit')} startIcon={<Icon icon='tabler:plus' />}> Add Product Rounding</WebButton>

                    </Box>
                    <Box sx={{ width: '100%' }}>
                        <TccDataTable
                            isLoading={isLoadingNew}
                            column={column}
                            rows={result}
                            handleSortChanges={handleChangeSortBy}
                            pagination='false'
                            pageSize={parseInt(pagination.per_page_rows.toString())}
                            rowCount={pagination.total_items}
                            page={pagination.current_page - 1}
                            onPageChange={handleChangePerPageRows}
                            iconTitle='Product Rounding'
                        />
                    </Box>
                </Card>
            </Grid>
            <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={deleteApi} />
        </Grid>
    )
}

export default ProductRounding

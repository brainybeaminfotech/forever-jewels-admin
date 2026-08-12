// ** MUI Imports
import { Divider, CardHeader, Grid, Card, } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TccDataTable from 'src/customComponents/data-table/table'
import Box from '@mui/material/Box'
import {  DELETE_PRODUCT_MARGIN,  GET_PRODUCT_MARGIN, STATUS_PRODUCT_MARGIN, } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { appErrors, SEARCH_DELAY_TIME } from 'src/AppConstants'
import { createPagination } from 'src/utils/sharedFunction'
import DeleteDataModel from 'src/customComponents/delete-model'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import TCCTableHeader from 'src/customComponents/data-table/header'
import { ICommonPagination } from 'src/data/interface'
import HelpButton from 'src/componets/HelpButton'

const ProductMargin = () => {

    let timer: any;
    const [searchFilter, setSearchFilter] = useState()
    const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" })
    const [result, setResult] = useState([])
    const [productMargin, setProductMargin] = useState("")
    const [showModel, setShowModel] = useState(false);
    const [isLoadingNew, setIsLoadingNew] = useState(true)
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const router = useRouter()
    const currentPath = router.pathname

    const permissions = GetPermissions(currentPath)

    // *************  GET ALL API  *****************
    
        const getAllApi = async (mbPagination: ICommonPagination) => {
            try {
                const data = await GET_PRODUCT_MARGIN(mbPagination);
                if (data?.code === 200 || data?.code === "200") {
                    setPagination(data?.data?.pagination)
                    setResult(data?.data?.result)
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

    // *************  STATUS API  *****************

    const statusApi = async (checked: boolean, row: any) => {

        try {
            const data = await STATUS_PRODUCT_MARGIN(row?.id);
            if (data?.code === 200 || data?.code === "200") {
                toast.success(data?.message);
                getAllApi(pagination);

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
            const data = await DELETE_PRODUCT_MARGIN(productMargin);
            if (data?.code === 200 || data?.code === "200") {
                toast.success('Product Margin deleted successfully');
                setShowModel(!showModel);
                getAllApi(pagination);

            } else {
                return toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }

        return false;
    }

    const editOnClickHandler = async (data: any) => {
        router.push({ pathname: '/product-margin/add-edit', query: { id: data.id } });
    }

    const toggleModel = (showData: any) => {
        setShowModel(showData)
    }

    const handleChangePerPageRows = (perPageRows: any) => {
        getAllApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
    }

    const handleChangeSortBy = (orderSort: any) => {
        getAllApi({ ...pagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })
    }

    const searchBusinessUser = async () => {
        getAllApi({
            ...pagination,
            current_page: 1,
            search_text: searchFilter,
        });
    };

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

    const deleteOnClickHandler = async (data: any) => {
        setProductMargin(data?.id)
        setShowModel(!showModel)
    }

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
            width: 400,
            value: 'title',
            headerName: 'Product Margin Title',
            field: 'title',
            text: 'text'
        },
        {
            width: 240,
            value: 'product_type',
            headerName: 'Product Type',
            field: 'product_type',
            text: 'text'
        },
        {
            width: 150,
            value: 'margin_apply_type',
            headerName: 'Margin Apply',
            field: 'margin_apply_type',
            number: 'number'
        },
        {
            width: 150,
            value: 'margin_type',
            headerName: 'Margin Type',
            field: 'margin_type',
            text: 'text'
        },
        {
            width: 150,
            value: 'margin_value',
            headerName: 'Margin Value',
            field: 'margin_value',
            number: 'number'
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
                    <CardHeader title='Product Margin Management' action={<HelpButton href="https://tcc-web-document.vercel.app/docs/settings/margin-cost-center/product-margin" />}></CardHeader>
                    <Divider />
                    <Box>
                        <TCCTableHeader isButton value={searchFilter}
                            onChange={(e: any) => {
                                setSearchFilter(e.target.value)
                                if (e?.target?.value === "") {
                                    getAllApi({
                                        ...pagination,
                                        current_page: 1,
                                        search_text: e.target.value,
                                    });
                                }
                            }}
                            toggle={() => {
                                router.push({ pathname: '/product-margin/add-edit' });
                            }}
                            permissions={permissions}

                            ButtonName='Add Product Margin'
                        />

                    </Box>
                    <Box sx={{ width: '100%' }}>
                        <TccDataTable
                            isLoading={isLoadingNew}
                            column={column}
                            rows={result}
                            handleSortChanges={handleChangeSortBy}
                            pagination='true'
                            pageSize={parseInt(pagination.per_page_rows.toString())}
                            rowCount={pagination.total_items}
                            page={pagination.current_page - 1}
                            onPageChange={handleChangePerPageRows}
                            iconTitle='Add Product Margin'
                        />
                    </Box>
                </Card>
            </Grid>
            <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={deleteApi} />
        </Grid>
    )
}

export default ProductMargin

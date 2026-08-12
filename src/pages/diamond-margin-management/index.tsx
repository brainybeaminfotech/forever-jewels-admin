// ** MUI Imports
import { Divider, CardHeader, Grid, Card } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import Box from '@mui/material/Box'
import { DIAMOND_MARGIN_DELETE, DIAMOND_MARGIN_GET, DIAMOND_MARGIN_STATUS } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { appErrors, SEARCH_DELAY_TIME } from 'src/AppConstants'
import { ICommonPagination } from 'src/data/interface'
import { createPagination } from 'src/utils/sharedFunction'
import DeleteDataModel from 'src/customComponents/delete-model'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import HelpButton from 'src/componets/HelpButton'

const DiamondRange = () => {

    let timer: any;
    const [searchFilter, setSearchFilter] = useState()
    const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" })
    const [result, setResult] = useState([])
    const [countryId, setCountryId] = useState("")
    const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
    const [showModel, setShowModel] = useState(false);
    const [isLoader, setIsLoader] = useState(false)
    const [isLoadingNew, setIsLoadingNew] = useState(true)
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const editOnClickHandler = async (data: any) => {
        router.push('/diamond-margin-management/add-edit?id=' + data.id)
    }

    const deleteOnClickHandler = async (data: any) => {
        setCountryId(data.id)
        setShowModel(!showModel)
    }

    /////////////////////// ADD API ///////////////////////

    const addApi = async (data: any) => {
        setIsLoader(true)

        try {

        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
                position: "top-right"
            });
        } finally {
            setIsLoader(false)
        }

        return false;
    }

    /////////////////////// GET ALL API ///////////////////////

    const getAllApi = async (mbPagination: ICommonPagination) => {
        try {
            const data = await DIAMOND_MARGIN_GET(mbPagination);
            if (data.code === 200 || data.code === "200") {
                setPagination(data?.data?.pagination)
                const transformedResult = (data.data.result || []).map((row: any) => {
                    if (
                        row.id_clarity === null &&
                        row.id_color === null &&
                        row.id_cut === null &&
                        row.id_shape === null &&
                        row.margin_apply_type === 'attribute'
                    ) {
                        return { ...row, margin_apply_type: 'all' };
                    }
                    return row;
                });
                setResult(transformedResult)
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

    /////////////////////// EDIT API ///////////////////////

    const editApi = async (data: any) => {
        setIsLoader(true)

        try {

        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
                position: "top-right"
            });
        } finally {
            setIsLoader(false)
        }

        return false;
    }

    /////////////////////// DELETE  API ///////////////////////

    const toggleModel = (showdata: any) => {
        setShowModel(showdata)
    }

    const deleteApi = async () => {
        try {
            const data = await DIAMOND_MARGIN_DELETE(countryId);
            if (data.code === 200 || data.code === "200") {
                toast.success(data?.message )
                getAllApi({ ...pagination, current_page: 1 })
                setShowModel(false)
            } else {
                return toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
            console.log("error", e)
        }

        return false;
    }

    //////////////////// STATUS API ///////////////////////

    const statusApi = async (checked: boolean, row: any) => {
        try {
            const data = await DIAMOND_MARGIN_STATUS(row.id);
            if (data.code === 200 || data.code === "200") {
                toast.success(data?.message )
                getAllApi({ ...pagination, current_page: 1 })
            } else {
                return toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }

        return false;
    }
    const router = useRouter()
    const currentpath = router.pathname

    const permissions = GetPermissions(currentpath)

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
            value: 'title',
            headerName: 'Rule Name',
            field: 'title',
            text: 'text'
        },
        {
            width: 250,
            headerName: 'Diamond Range',
            field: 'margin_apply_type',
            text: 'text',
            value: 'margin_apply_type',
        },
        {
            width: 150,
            headerName: 'Stone Type',
            field: 'stone_type',
            text: 'text',
            value: 'stone_type',
        },
        {
            width: 150,
            headerName: 'Margin',
            field: 'margin_value',
            text: 'text',
            value: 'margin_value',
        },
         {
      width: 150,
      headerName: 'status',
      field: 'active',
      status: 'status',
      value: 'is_active',
      sortable: false
    },
    {
      width: 100,
      headerName: 'status',
      field: 'is_active',
      switch: 'switch',
      value: 'is_active',
      sortable: false,
      nameAction: permissions,
      SwitchonChange: statusApi
    },
    ]

    const onSubmit = (data: any) => {
        if (dialogTitle === 'Add') {
            addApi(data)
        } else {
            editApi(data)
        }
    }

    return (
        <Grid container spacing={0}>
            <Grid item xs={12}>

                <Card>
                    <CardHeader title='Diamond Margin Management'  action={<HelpButton href="https://tcc-web-document.vercel.app/docs/settings/margin-cost-center/diamond-margin" />}></CardHeader>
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
                                setDialogTitle('Add')
                                router.push('/diamond-margin-management/add-edit')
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
                            pageSize={parseInt(pagination.per_page_rows.toString())}
                            rowCount={pagination.total_items}
                            page={pagination.current_page - 1}
                            onPageChange={handleChangePerPageRows}
                            iconTitle='Product Margin'
                        />
                    </Box>
                </Card>
            </Grid>
            <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={deleteApi} />
        </Grid>
    )
}

export default DiamondRange

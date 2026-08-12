// ** MUI Imports
import { CardContent, Divider, CardHeader, Grid, Card, Drawer, Typography, IconButton, Button, FormControl, TextField, FormHelperText } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import Box, { BoxProps } from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { COUNTRY_ADD, COUNTRY_DELETE, COUNTRY_EDIT, COUNTRY_GET_ALL, COUNTRY_STATUS } from 'src/services/AdminServices'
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

const DiamondRange = () => {

    let timer: any;
    const [searchFilter, setSearchFilter] = useState()
    const [drawerAction, setDrawerAction] = useState(false)
    const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" })
    const [result, setResult] = useState([])
    const [countryId, setCountryId] = useState("")
    const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
    const [showModel, setShowModel] = useState(false);
    const [isLoader, setIsLoader] = useState(false)
    const [isLoadingNew, setIsLoadingNew] = useState(true)
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const toggleAddDiamondRangeDrawer = () => setDrawerAction(!drawerAction)

    const defaultValues = {
        startDiamondRange: '',
        endDiamondRange: ''
    }
    const {
        control,
        setValue,
        reset,
        handleSubmit,
        getValues,
        formState: { errors }
    } = useForm({
        defaultValues
    })

    const editOnClickHandler = async (data: any) => {
        setValue("startDiamondRange", data.diamond_range_name)
        setValue("endDiamondRange", data.diamond_range_code)
        setDialogTitle('Edit');
        toggleAddDiamondRangeDrawer();
        setCountryId(data.id);
    }

    const deleteOnClickHandler = async (data: any) => {
        setCountryId(data.id)
        setShowModel(!showModel)
    }

    const clearFormDataHandler = () => {
        reset()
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
            const data = await COUNTRY_GET_ALL(mbPagination);
            if (data.code === 200 || data.code === "200") {
                setPagination(data.data.pagination)
                // setResult(data.data.result)
            } else {
                return toast.error(data.message);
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

        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }

        return false;
    }

    //////////////////// STATUS API ///////////////////////

    const statusApi = async (checked: boolean, row: any) => {
        try {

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
            value: 'country_name',
            headerName: 'Diamond Range',
            field: 'country_name',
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
                    <CardHeader title='Diamond Range Management'></CardHeader>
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
                                toggleAddDiamondRangeDrawer()
                                clearFormDataHandler()
                            }}
                            permissions={permissions}

                            ButtonName='Add Diamond Range'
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
                            iconTitle='Diamond Range Management'
                        />
                    </Box>
                </Card>
            </Grid>
            <Drawer
                open={drawerAction}
                anchor='right'
                variant='temporary'
                onClose={() => {
                    clearFormDataHandler()
                    toggleAddDiamondRangeDrawer()
                    clearFormDataHandler()
                }}
                ModalProps={{ keepMounted: true }}
                sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: '60%' } } }}
            >
                <DrawerHeader
                    title={`${dialogTitle} Diamond Range Management`}
                    onClick={() => {
                        clearFormDataHandler()
                        toggleAddDiamondRangeDrawer()
                        clearFormDataHandler()
                    }}
                    tabBar
                />

                <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
                    <form onSubmit={handleSubmit(onSubmit)}>
                        <FormControl fullWidth sx={{ mb: 4 }}>
                            <Controller
                                name='startDiamondRange'
                                control={control}
                                rules={{
                                    required: 'Min Diamond Range is required',
                                    validate: (value: any) => {
                                        if (isNaN(value) || Number(value) <= 0) return 'Min Diamond Range must be positive decimal';
                                        return true;
                                    }
                                }}
                                render={({ field }: any) => (
                                    <TccInput
                                        fullWidth
                                        autoFocus
                                        size='small'
                                        value={field?.value}
                                        label='Min Diamond Range'
                                        onChange={(e: any) => field?.onChange(e.target.value)}
                                        error={Boolean(errors.startDiamondRange)}
                                        {...field}
                                    />
                                )}
                            />
                            {errors.startDiamondRange && <FormHelperText sx={{ color: 'error.main' }}>{errors.startDiamondRange.message}</FormHelperText>}
                        </FormControl>

                        <FormControl fullWidth sx={{ mb: 4 }}>
                            <Controller
                                name='endDiamondRange'
                                control={control}
                                rules={{
                                    required: 'Max Diamond Range is required',
                                    validate: (value: any) => {
                                        const start = Number(getValues('startDiamondRange'));
                                        if (isNaN(value) || Number(value) <= 0) return 'Max Diamond Range must be positive decimal';
                                        if (Number(value) <= start) return 'Max Diamond Range must be greater than Min Diamond Range';
                                        return true;
                                    }
                                }}
                                render={({ field }: any) => (
                                    <TccInput
                                        fullWidth
                                        size='small'
                                        value={field?.value}
                                        label='Max Diamond Range'
                                        onChange={(e: any) => field?.onChange(e.target.value)}
                                        error={Boolean(errors.endDiamondRange)}
                                        {...field}
                                    />
                                )}
                            />
                            {errors.endDiamondRange && <FormHelperText sx={{ color: 'error.main' }}>{errors.endDiamondRange.message}</FormHelperText>}
                        </FormControl>


                        <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
                            <WebButton isLoading={isLoader} variant='contained' sx={{ mr: 3 }} type="submit">

                                {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

                            </WebButton>
                            <WebButton fontColor='black' variant='outlined' color='secondary' onClick={toggleAddDiamondRangeDrawer}>
                                Cancel
                            </WebButton>
                        </Box>
                    </form>
                </Box>
            </Drawer>
            <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={deleteApi} />
        </Grid>
    )
}

export default DiamondRange

// ** MUI Imports
import { Divider, CardHeader, Grid, Card, Drawer, Typography, IconButton, Button, FormControl, TextField, FormHelperText, TableContainer, Table, TableHead, TableRow, TableCell, TableBody, Paper } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import Box from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { ADD_DIAMOND_RANGE, ADD_PRODUCT_DROPDOWN_DIAMOND, DELETE_DIAMOND_RANGE, DIAMOND_RANGE_BULK_UPLOAD, EDIT_DIAMOND_RANGE, GET_DIAMOND_RANGE, SAMPLE_FILE_DOWNLOAD, STATUS_DIAMOND_RANGE } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { appErrors, FIELD_REQUIRED, SEARCH_DELAY_TIME } from 'src/AppConstants'
import { ICommonPagination } from 'src/data/interface'
import { createPagination, exportHeadersToExcel } from 'src/utils/sharedFunction'
import { Controller, useForm } from 'react-hook-form'
import DeleteDataModel from 'src/customComponents/delete-model'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import WebButton from 'src/componets/Button'
import { sampleFileType } from 'src/data/enum'
import TccSelect from 'src/customComponents/Form-Elements/select'
import HelpButton from 'src/componets/HelpButton'

const DiamondRange = () => {

    let timer: any;
    const [searchFilter, setSearchFilter] = useState()
    const [drawerAction, setDrawerAction] = useState(false)
    const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" })
    const [result, setResult] = useState([])
    const [diamondRangeId, setDiamondRangeId] = useState("")
    const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
    const [showModel, setShowModel] = useState(false);
    const [isLoader, setIsLoader] = useState(false)
    const [isLoadingNew, setIsLoadingNew] = useState(true)
    const [file, setFile] = useState<File>()
    const [loading, setLoading] = useState<boolean>()
    const [bulkErrorMessage, setBulkErrorMessage] = useState([])
    const [diamondShapeList, setDiamondShapeList] = useState([])

    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const toggleAddDiamondRangeDrawer = () => setDrawerAction(!drawerAction)

    const router = useRouter()
    const currentPath = router.pathname

    const permissions = GetPermissions(currentPath)

    const defaultValues = {
        id_shape: '',
        startDiamondRange: '',
        endDiamondRange: '',
        caratValue: ''
    }
    const {
        control,
        setValue,
        reset,
        handleSubmit,
        watch,
        clearErrors,
        getValues,
        formState: { errors }
    } = useForm({
        defaultValues
    })

    const editOnClickHandler = async (data: any) => {
        setValue("id_shape", data?.id_shape)
        setValue("startDiamondRange", data?.min_carat)
        setValue("endDiamondRange", data?.max_carat)
        setValue("caratValue", data?.carat_value)
        setDialogTitle('Edit');
        toggleAddDiamondRangeDrawer();
        setDiamondRangeId(data?.id);
    }

    const deleteOnClickHandler = async (data: any) => {
        setDiamondRangeId(data?.id)
        setShowModel(!showModel)
    }

    const clearFormDataHandler = () => {
        reset()
    }

    // *************  GET ALL API  *****************

    const getAllApi = async (mbPagination: ICommonPagination) => {
        try {
            const data = await GET_DIAMOND_RANGE(mbPagination);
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

    const getDiamondShapeList = async () => {
        try {
            const data = await ADD_PRODUCT_DROPDOWN_DIAMOND();
            if (data?.code === 200 || data?.code === "200") {
                setDiamondShapeList(data?.data?.stone_shape?.map((t: any) => ({ title: t?.name, id: t?.id })))
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    }

    useEffect(() => {
        getDiamondShapeList();
    }, [])

    // *************  ADD API  *****************

    const addApi = async (data: any) => {
        setIsLoader(true)

        const payload = {
            "id_shape": Number(data?.id_shape),
            "carat_value": Number(data?.caratValue),
            "min_carat": Number(data?.startDiamondRange),
            "max_carat": Number(data?.endDiamondRange)
        };
        try {
            const data = await ADD_DIAMOND_RANGE(payload);
            if (data?.code === 200 || data?.code === "200") {
                toast.success("Diamond Range added successfully.");
                clearFormDataHandler();
                toggleAddDiamondRangeDrawer()
                getAllApi(pagination);
            } else {
                return toast.error(data?.data?.data?.map((t: any) => t.msg).toString(), {
                    position: "top-right"
                });
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
                position: "top-right"
            });
        } finally {
            setIsLoader(false)
        }

        return false;
    }

    // *************  EDIT API  *****************

    const editApi = async (data: any) => {
        setIsLoader(true)
        const payload = {
            "id_shape": Number(data?.id_shape),
            "carat_value": Number(data?.caratValue),
            "min_carat": Number(data?.startDiamondRange),
            "max_carat": Number(data?.endDiamondRange)
        };
        try {
            const data = await EDIT_DIAMOND_RANGE(diamondRangeId, payload);
            if (data?.code === 200 || data?.code === "200") {
                toast.success("Diamond Range updated successfully.");
                clearFormDataHandler();
                toggleAddDiamondRangeDrawer()
                getAllApi(pagination);
            } else {
                return toast.error(data?.data?.data?.map((t: any) => t.msg).toString(), {
                    position: "top-right"
                });
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
                position: "top-right"
            });
        } finally {
            setIsLoader(false)
        }

        return false;
    }

    // *************  STATUS API  *****************

    const statusApi = async (checked: boolean, row: any) => {
        try {
            const data = await STATUS_DIAMOND_RANGE(row.id);
            if (data?.code === 200 || data?.code === "200") {
                toast.success(data?.message);
                getAllApi(pagination);

            } else {
                return toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }

        return false;
    }

    // *************  DELETE API  *****************

    const deleteApi = async () => {
        try {
            const data = await DELETE_DIAMOND_RANGE(diamondRangeId);
            if (data?.code === 200 || data?.code === "200") {
                toast.success(data?.message);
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

    //   ************* BULK UPLOAD API *************

    const bulkUploadApi = async () => {
        const formData: any = new FormData()
        formData.append("diamond-range-csv", file || "")

        try {
            setLoading(true)
            const data = await DIAMOND_RANGE_BULK_UPLOAD(formData);
            if (data.code === 200 || data.code === "200") {
                toast.success(data?.message);
                getAllApi(pagination)
                setFile(undefined)
                setBulkErrorMessage([])
            } else {
                toast.error(data?.message);
                setFile(undefined)

                return toast.error(data?.data?.map((t: any) => t?.error_message));
            }
        } catch (e: any) {
            setLoading(false)
            setFile(undefined)

            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
            setBulkErrorMessage(e?.data?.data)
        }
        setLoading(false)

        return false;
    }

    // ************* SAMPLE FILE DOWNLOAD  *****************
    const onButtonClick = async () => {
        try {
            const response = await SAMPLE_FILE_DOWNLOAD(sampleFileType?.DiamondRange);

            if (!response || (response.code !== 200 && response.code !== '200')) {
                throw new Error("Failed to fetch the file");
            }

            const headers = await response.data;

            if (Array.isArray(headers) && headers.length > 0) {
                exportHeadersToExcel(headers, "Sample_diamond_range_file");
            } else {
                throw new Error("Invalid or empty headers");
            }
        } catch (error: any) {
            toast.error(error.message || "Failed to download sample file");
        }
    };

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

    useEffect(() => {
        if (watch("startDiamondRange") && watch("endDiamondRange")) {
            clearErrors("caratValue")
        }
    }, [watch("startDiamondRange"), watch("endDiamondRange")])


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
            value: 'shape_name',
            headerName: 'Diamond Shape',
            field: 'shape_name',
            text: 'text'
        },
        {
            width: 250,
            value: 'carat_value',
            headerName: 'Carat Value',
            text: 'text'
        },
        {
            width: 250,
            value: 'min_carat',
            headerName: 'Min Diamond Range',
            field: 'min_carat',
            text: 'text'
        },
        {
            width: 250,
            value: 'max_carat',
            headerName: 'Max Diamond Range',
            field: 'max_carat',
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
                    <CardHeader title='Diamond Range Management' action={<HelpButton href="https://tcc-web-document.vercel.app/docs/settings/margin-cost-center/diamond-range" />}></CardHeader>
                    <Divider />
                    {bulkErrorMessage != null && bulkErrorMessage.length > 0 ?
                        <Grid item xs={12} sm={12} mt={2}>
                            <TableContainer component={Paper} sx={{ maxHeight: 350 }}>
                                <Table stickyHeader aria-label='sticky table'>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell align='center'>Row Id</TableCell>
                                            <TableCell align='center'>Error Message</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {bulkErrorMessage && bulkErrorMessage.map((t: any, index: any) =>
                                            <TableRow key={"ERR_" + index}>
                                                <TableCell align='center' >
                                                    {t.row_id}
                                                </TableCell>
                                                <TableCell align='center' >
                                                    {t.error_message}
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Grid>
                        : <></>}
                    <Box>
                        <TCCTableHeader addButtonAndBulkUpload value={searchFilter}
                            fileDownload={onButtonClick}
                            uploadFileName={file?.name}
                            permissions={permissions}
                            onChange={(e: any) => {
                                setSearchFilter(e.target.value)
                                if (e.target.value === "") {
                                    getAllApi({
                                        ...pagination,
                                        current_page: 1,
                                        search_text: e.target.value,
                                    });
                                }
                            }}
                            onChangeUpload={(event: any) => setFile(event.target.files[0])}
                            uploadOnClick={bulkUploadApi}
                            ButtonName='Add Diamond Range'
                            loading={loading}
                            toggle={() => {
                                setDialogTitle('Add')
                                toggleAddDiamondRangeDrawer()
                                clearFormDataHandler()
                            }}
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
                                name='caratValue'
                                control={control}
                                rules={{
                                    required: 'Carat Value is required',
                                    validate: (value: any) => {
                                        const min = Number(getValues('startDiamondRange'));
                                        const max = Number(getValues('endDiamondRange'));
                                        const carat = Number(value);
                                        if (isNaN(carat)) return 'Carat Value must be a number';
                                        if (carat < min || carat > max) {
                                            return `Carat Value must be between Min (${min}) and Max (${max}) Diamond Range`;
                                        }

                                        return true;
                                    }
                                }}
                                render={({ field }: any) => (
                                    <TccInput
                                        fullWidth
                                        autoFocus
                                        isRequired={true}
                                        size='small'
                                        value={field?.value}
                                        label='Carat Value'
                                        onChange={(e: any) => field?.onChange(e.target.value)}
                                        error={Boolean(errors.caratValue)}
                                        {...field}
                                    />
                                )}
                            />
                            {errors.caratValue && <FormHelperText sx={{ color: 'error.main' }}>{errors.caratValue.message}</FormHelperText>}
                        </FormControl>

                        <FormControl fullWidth sx={{ mb: 4 }}>
                            <Controller
                                name='id_shape'
                                control={control}
                                rules={{ required: true }}
                                render={({ field }: any) => (
                                    <TccSelect
                                        fullWidth
                                        disabled={dialogTitle === 'Edit' ? true : false}
                                        label='Diamond Shape'
                                        value={field.value}
                                        isRequired={true}
                                        id='controlled-select'
                                        onChange={(event: any) => {
                                            setValue("id_shape", event.target.value)
                                            field.onChange(event)
                                        }}
                                        title='title'
                                        Options={diamondShapeList}
                                        error={errors.id_shape}
                                    />
                                )}
                            />
                            {errors.id_shape && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
                        </FormControl>

<FormControl fullWidth sx={{ mb: 4 }}>
                            <Controller
                                name='startDiamondRange'
                                control={control}
                                rules={{
                                    required: 'Min Diamond Range is required',
                                    validate: (value: any) => {
                                        const num = Number(value);
                                        if (isNaN(num) || num <= 0 || num > 100) return 'Min Diamond Range must be between 0 and 100';

                                        return true;
                                    }
                                }}
                                render={({ field }: any) => (
                                    <TccInput
                                        fullWidth
                                        autoFocus
                                        size='small'
                                        isRequired={true}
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
                                        const num = Number(value);
                                        if (isNaN(num) || num <= 0 || num > 100) return 'Max Diamond Range must be between 0 and 100';
                                        if (num <= start) return 'Max Diamond Range must be greater than Min Diamond Range';



                                        return true;
                                    }
                                }}
                                render={({ field }: any) => (
                                    <TccInput
                                        fullWidth
                                        size='small'
                                        isRequired={true}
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

                        <Box sx={{ display: 'flex', alignItems: 'center', mt: 4, justifyContent: 'end' }}>
                            <WebButton fontColor='black' variant='outlined' color='secondary' onClick={toggleAddDiamondRangeDrawer}>
                                Cancel
                            </WebButton>
                            <WebButton isLoading={isLoader} variant='contained' sx={{ ml: 3 }} type="submit">

                                {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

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

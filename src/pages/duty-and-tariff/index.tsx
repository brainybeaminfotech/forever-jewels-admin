// ** MUI Imports
import { Divider, CardHeader, Grid, Card, Dialog, DialogTitle, DialogContent, DialogActions, Typography, TextField } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import Box from '@mui/material/Box'
import { toast } from 'react-hot-toast'
import { appErrors, SEARCH_DELAY_TIME } from 'src/AppConstants'
import { ICommonPagination } from 'src/data/interface'
import { createPagination } from 'src/utils/sharedFunction'
import DeleteDataModel from 'src/customComponents/delete-model'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import { ADD_TARIFF, DELETE_TARIFF, EDIT_TARIFF, STATUS_TARIFF, TARIFF_GET } from 'src/services/AdminServices'
import { useForm, Controller } from 'react-hook-form';
import TccInput from 'src/customComponents/Form-Elements/inputField'
import TccSelect from 'src/customComponents/Form-Elements/select'
import TCCAutoComplete from 'src/customComponents/Form-Elements/auto-complete'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import { MarginTypes, TariffProductTypes } from 'src/utils/constant'
import WebButton from 'src/componets/Button'
import HelpButton from 'src/componets/HelpButton'

const TariffManagement = () => {
    // Modal state for Add Tariff Rule
    const [showAddModal, setShowAddModal] = useState(false);

    let timer: any;
    const [searchFilter, setSearchFilter] = useState()
    const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" })
    const [result, setResult] = useState([])
    const [tariffId, setTariffId] = useState("")
    const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
    const [showModel, setShowModel] = useState(false);
    const [isLoader, setIsLoader] = useState(false)
    const [isLoadingNew, setIsLoadingNew] = useState(true)
    const [isLoadingDelete, setIsLoadingDelete] = useState(false)

    const timerRef = useRef<NodeJS.Timeout | null>(null);

     const router = useRouter()
    const currentPath = router.pathname

    const permissions = GetPermissions(currentPath)

      const { handleSubmit, control, reset, setValue, formState: { errors } } = useForm({
        defaultValues: {
            name: '',
            type: '',
            value: '',
            productType: [],
        },
    });

    // Add Tariff Rule API
    const addApi = async (data: any) => {
        setIsLoader(true)

        const payload = {

            "name": data?.name,
            "type": data?.type,
            "value": Number(data?.value),
            "product_type": data?.productType?.map((item: any) => item.id)
        };


        try {
            const data = await ADD_TARIFF(payload);
            if (data?.code === 200 || data?.code === "200") {
                toast.success(`Tariff ${dialogTitle === 'Add' ? 'added' : 'updated'} successfully.`);
                setShowAddModal(false);
                getAllApi(pagination)
            } else {
                if (data?.data?.data?.length) {
                    toast.error(data?.data?.data[0]?.msg);
                } else if (data?.data?.message) {
                    toast.error(data?.data?.message);
                } else if (data?.message) {
                    toast.error(data?.message);
                }
            }
        } catch (e: any) {
            if (e?.data?.message) {
                toast.error(e?.data?.message, {
                    position: "top-right"
                });
            }
        } finally {
            setIsLoader(false)
        }

        return false;
    }

    // Edit Tariff Rule API
    const editApi = async (data: any) => {
        setIsLoader(true)

        const payload = {

            "name": data?.name,
            "type": data?.type,
            "value": Number(data?.value),
            "product_type": data?.productType?.map((item: any) => item.id)
        };


        try {
            const data = await EDIT_TARIFF(payload, tariffId);
            if (data?.code === 200 || data?.code === "200") {
                toast.success(`Tariff ${dialogTitle === 'Add' ? 'added' : 'updated'} successfully.`);
                setShowAddModal(false);
                getAllApi(pagination)
                setTariffId("")
            } else {
                if(data?.data?.data?.length !== 0){
                    toast.error(data?.data?.data[0]?.msg, {
                        position: "top-right"
                    });
                } else {
                     toast.error(data?.data?.message, {
                        position: "top-right"
                    });
                }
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

    // Delete Tariff Rule API   
    const deleteApi = async () => {
        setIsLoadingDelete(true);
        try {
            const data = await DELETE_TARIFF(tariffId);
            if (data?.code === 200 || data?.code === "200") {
                toast.success('Tariff deleted successfully');
                setShowModel(!showModel);
                getAllApi(pagination);

            } else {
                return toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        } finally {
            setIsLoadingDelete(false);
        }

        return false;
    }

    // Status Change API

    const statusApi = async (checked: boolean, row: any) => {
        try {
            const data = await STATUS_TARIFF(row?.id);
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

    // Get All Tariff Rule API
    const getAllApi = async (mbPagination: ICommonPagination) => {
        try {
            const data = await TARIFF_GET(mbPagination);
            if (data.code === 200 || data.code === "200") {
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

    const editOnClickHandler = async (data: any) => {
        setTariffId(data.id)
        reset()
        setDialogTitle('Edit')
        setShowAddModal(true)
        setValue('name', data?.name)
        setValue('type', data?.type)
        setValue('value', data?.value)
        const selectedProductTypes: any = TariffProductTypes.filter((pt:any) => data.product_type.includes(pt.id));
        setValue('productType', selectedProductTypes);
    }

    const deleteOnClickHandler = async (data: any) => {
        setTariffId(data.id)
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
            value: 'name',
            headerName: 'Rule Name',
            field: 'name',
            text: 'text'
        },
        {
            width: 250,
            headerName: 'Type',
            field: 'type',
            text: 'text',
            value: 'type',
        },
        {
            width: 150,
            headerName: 'Value',
            field: 'value',
            text: 'text',
            value: 'value',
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
        if (dialogTitle === "Add") {
            addApi(data);
        } else {
            editApi(data);
        }
    };

    return (
        <Grid container spacing={0}>
            <Grid item xs={12}>
                <Card>
                    <CardHeader title='Duty & Tariff Management' action={<HelpButton href="https://tcc-web-document.vercel.app/docs/settings/margin-cost-center/duty-and-tariff" />}></CardHeader>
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
                                reset()
                                setDialogTitle('Add')
                                setShowAddModal(true)
                            }}
                            permissions={permissions}
                            ButtonName='Add Tariff Rule'
                        />
                    </Box>
                    <Box sx={{ width: '100%' }}>
                        <TccDataTable
                            isLoading={isLoadingNew}
                            column={column}
                            rows={result}
                            handleSortChanges={handleChangeSortBy}
                            pageSize={parseInt(pagination.per_page_rows?.toString() || '10')}
                            rowCount={pagination.total_items || 0}
                            page={pagination.current_page ? pagination.current_page - 1 : 0}
                            onPageChange={handleChangePerPageRows}
                            iconTitle='Tariff Rule'
                        />
                    </Box>
                </Card>
            </Grid>
            <DeleteDataModel showModel={showModel} toggle={setShowModel} loading={isLoadingDelete} disabled={isLoadingDelete === true ? true : false} onClick={() => { deleteApi() }} />
            {/* Add Tariff Rule Modal */}
            {showAddModal && (
                <Dialog open={showAddModal} onClose={() => setShowAddModal(false)} maxWidth="sm" fullWidth>
                    <DialogTitle sx={{ fontWeight: 700, fontSize: '1.3rem' }}>{dialogTitle === 'Add' ? 'Add New Tariff Rule' : 'Edit Tariff Rule'}</DialogTitle>
                    <DialogContent dividers sx={{ p: 4 }}>
                        <form id="tariff-rule-form" autoComplete="off">
                            {/* Tariff Name */}

                            <Box sx={{ mb: 3 }}>
                                <Controller
                                    name="name"
                                    control={control}
                                    rules={{ required: 'Tariff Name is required' }}
                                    render={({ field }) => (
                                        <TccInput
                                            {...field}
                                            label="Tariff Name"
                                            fullWidth
                                            error={!!errors.name}
                                            helperText={errors.name?.message}
                                            size="small"
                                        />
                                    )}
                                />
                                {errors.name && (
                                    <Typography color="error" variant="caption">{errors.name.message}</Typography>
                                )}
                            </Box>

                            {/* Tariff Type */}
                            <Box sx={{ mb: 3 }}>
                                <Controller
                                    name="type"
                                    control={control}
                                    rules={{ required: 'Type is required' }}
                                    render={({ field }) => (
                                        <TccSelect
                                            fullWidth
                                            inputLabel="Select Margin Type"
                                            label="Select Margin Type"
                                            value={field.value}
                                            id="controlled-select"
                                            onChange={field.onChange}
                                            title="name"
                                            Options={MarginTypes}
                                            error={Boolean(errors.type)}
                                        />
                                    )}
                                />
                                {errors.type && (
                                    <Typography color="error" variant="caption">
                                        {typeof errors.type === "object" && "message" in (errors.type as object)
                                            ? String((errors.type as any).message)
                                            : String(errors.type)}
                                    </Typography>
                                )}
                            </Box>

                            {/* Value */}
                            <Box sx={{ mb: 3 }}>
                                <Controller
                                    name="value"
                                    control={control}
                                    rules={{
                                        required: 'Value is required',
                                        validate: v => {
                                            if (v === '' || v === undefined || v === null) return 'Value is required';
                                            if (isNaN(Number(v))) return 'Value must be a number';
                                            if (Number(v) === 0) return 'Please enter a value greater than 0';
                                            if (!/^\d+(\.\d{1,2})?$/.test(String(v))) {
                                                return 'Only 2 decimal places allowed';
                                            }

                                            return true;
                                        }
                                    }}
                                    render={({ field }) => (
                                        <TccInput
                                            {...field}
                                            label="Value"
                                            onInvalid={(e: any) => e.preventDefault()}
                                            type="number"
                                            fullWidth
                                            error={!!errors.value}
                                            helperText={errors.value?.message}
                                            size="small"
                                            inputProps={{ step: '0.01' }}
                                        />
                                    )}
                                />
                                {errors.value && (
                                    <Typography color="error" variant="caption">{errors.value.message}</Typography>
                                )}
                            </Box>

                            {/* Product Type */}
                            <Box sx={{ mb: 3 }}>
                                <Controller
                                    name="productType"
                                    control={control}
                                    rules={{
                                        required: 'Product Type is required',
                                    }}
                                    render={({ field }) => {
                                        // Remove options that are already selected (by id)
                                        const filteredOptions = TariffProductTypes?.filter(
                                            (option: any) =>
                                                !field.value?.some(
                                                    (selected: any) => selected.id === option.id
                                                )
                                        );

                                        return (
                                            <>
                                                <InputFieldWrapper label="Product Type">
                                                    <TCCAutoComplete
                                                        fullWidth
                                                        multiple
                                                        options={filteredOptions}
                                                        value={field.value || []}
                                                        onChange={(_event: any, value: any) => field.onChange(value)}
                                                        filterSelectedOptions={true}
                                                        isOptionEqualToValue={(option:any, value:any) => option.id === value.id}
                                                        size="small"
                                                        id="autocomplete-multiple-outlined"
                                                        error={!!errors.productType}
                                                        getOptionLabel={(option: any) => option.label || ''}
                                                        renderInput={(params: any) => (
                                                            <TextField
                                                                {...params}
                                                                error={!!errors.productType}
                                                                helperText={errors.productType?.message}
                                                            />
                                                        )}
                                                    />
                                                </InputFieldWrapper>

                                                {errors.productType && (
                                                    <Typography color="error" variant="caption">
                                                        {errors.productType.message}
                                                    </Typography>
                                                )}
                                            </>
                                        );
                                    }}
                                />
                            </Box>


                        </form>
                    </DialogContent>
                    <DialogActions sx={{ px: 4, py: 3 }}>
                        <WebButton
                            variant='outlined' color='secondary' fontColor='black'
                            onClick={() => {
                                setShowAddModal(false)
                                reset()
                            }}
                        >Cancel</WebButton>
                        <WebButton isLoading={isLoader} disabled={isLoader} variant='contained' sx={{ ml: 3 }} onClick={handleSubmit(onSubmit)}>

                            {dialogTitle === 'Add' ? 'Save' : 'Edit'}

                        </WebButton>
                    </DialogActions>
                </Dialog>
            )}
        </Grid>
    );
}

export default TariffManagement
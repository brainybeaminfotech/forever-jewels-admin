import { CardHeader, Grid, Card,  Button, FormControl, TextField, FormHelperText} from '@mui/material'
import { Dialog, DialogTitle, DialogContent, DialogActions } from '@mui/material'

import { useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import Box from '@mui/material/Box'
import { Controller, useForm } from 'react-hook-form'
import { appErrors,  SEARCH_DELAY_TIME } from 'src/AppConstants'
import { createPagination } from 'src/utils/sharedFunction'
import { toast } from 'react-hot-toast'
import { ICommonPagination } from 'src/data/interface'
import DeleteDataModel from 'src/customComponents/delete-model'
import * as yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import { ADD_STORE, DELETE_STORE, EDIT_STORE, GET_STORE, STATE_DROPDOWN_LIST, STATUS_CHANGE_STORE } from 'src/services/AdminServices'
import WebButton from 'src/componets/Button'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import StoreIcon from 'src/componets/Icons/Store'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import TccSelect from 'src/customComponents/Form-Elements/select'
import HelpButton from 'src/componets/HelpButton'

const schema = yup.object().shape({
    branch_name: yup.string().required("Branch name is required"),
    map_link: yup.string().required('Map link is required'),
    address: yup.string().required('Address is required'),
    countryCode: yup.string().required('Country code is required'),
    phone_number: yup
        .string()
        .matches(/^[0-9]+$/, 'Phone number must be only numbers')
        .required('Phone number is required')
})

const Store = () => {

    let timer: any;
    const [searchFilter, setSearchFilter] = useState()
    const [drawerAction, setDrawerAction] = useState(false)
    const [id, setId] = useState(0);
    const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" })
    const [result, setResult] = useState([])
    const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
    const [showModel, setShowModel] = useState(false);
    const [isLoader, setIsLoader] = useState(false)
    const [isLoadingNew, setIsLoadingNew] = useState(true)
    const [mouseMove, setMouseMove] = useState(false)
    const [countryResult, setCountryResult] = useState([])

    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const toggleAddStoreDrawer = () => setDrawerAction(!drawerAction)

    const defaultValues = {
        branch_name: '',
        map_link: '',
        address: '',
        phone_number: '',
        countryCode:'',
        timing: ''
    }
    const {
        control,
        setValue,
        reset,
        handleSubmit,
        formState: { errors }
    } = useForm({
        defaultValues,
        resolver: yupResolver(schema)
    })

    const editOnClickHandler = async (data: any) => {

        setDialogTitle('Edit');
        toggleAddStoreDrawer();
        setId(data.id);
        setValue('address', data.address)
        setValue('branch_name', data.branch_name)
        setValue('map_link', data.map_link)
        if (data?.phone_number) {
            const match = data?.phone_number.match(/^(\+\d+)\s*(.*)$/);
            if (match) {
            setValue('countryCode', match[1]);
            setValue('phone_number', match[2]);
            } else {
            setValue('countryCode', '');
            setValue('phone_number', data?.phone_number);
            }
        } else {
            setValue('countryCode', '');
            setValue('phone_number', '');
        }
        setValue('timing', data?.timing)
    }

    const deleteOnClickHandler = async (data: any) => {
        setId(data.id)
        setShowModel(!showModel)
    }

    const clearFormDataHandler = () => {
        reset()
    }


    const StoreAddApi = async (data: any) => {
        setIsLoader(true)
        const payload = {
            "branch_name": data.branch_name,
            "address": data.address,
            "map_link": data.map_link,
            "phone_number": `${data?.countryCode} ${data?.phone_number}`,
            "timing": data?.timing
        }

        try {
            const data = await ADD_STORE(payload);
            if (data.code === 200 || data.code === "200") {
                toggleAddStoreDrawer();
                toast.success(data.message);
                clearFormDataHandler();
                GetStoresApi(pagination);
            } else {
                return toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        } finally {
            setIsLoader(false)
        }

        return false;
    }


    const GetStoresApi = async (mbPagination: ICommonPagination) => {
        try {
            const data = await GET_STORE(mbPagination);
            if (data.code === 200 || data.code === "200") {
                setPagination(data.data.pagination)
                setResult(data.data.result)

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
        GetStoresApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
    }

    const handleChangeSortBy = (orderSort: any) => {
        GetStoresApi({ ...pagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })
    }

    const searchBusinessUser = async () => {
        GetStoresApi({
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

    const StoreEditApi = async (data: any) => {
        setIsLoader(true)
        const payload = {
            "address": data.address,
            "map_link": data.map_link,
            "branch_name": data.branch_name,
             "phone_number": `${data?.countryCode} ${data?.phone_number}`,
            "timing": data?.timing
        };

        try {
            const data = await EDIT_STORE(payload, id);
            if (data.code === 200 || data.code === "200") {
                toast.success(data.message);
                toggleAddStoreDrawer();
                clearFormDataHandler();
                GetStoresApi(pagination);
            } else {
                return toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        } finally {
            setIsLoader(false)
        }

        return false;
    }

    /////////////////////// DELETE  API ///////////////////////

    const toggleModel = (showdata: any) => {
        setShowModel(showdata)
    }

    const StoreDeleteApi = async () => {

        try {
            const data = await DELETE_STORE(id);
            if (data.code === 200 || data.code === "200") {
                toast.success(data.message);
                setShowModel(!showModel);
                GetStoresApi(pagination);
            } else {
                return toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }

        return false;
    }

    //////////////////// STATUS API ///////////////////////

    const StoreStatusApi = async (checked: boolean, row: any) => {
        try {
            const data = await STATUS_CHANGE_STORE(row.id);
            if (data.code === 200 || data.code === "200") {
                toast.success(data.message);
                GetStoresApi(pagination);

            } else {
                return toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }

        return false;
    }

    ////////////// COUNTRY DROPDOWN ////////////////

      const countryGetAllApi = async () => {
        try {
          const data = await STATE_DROPDOWN_LIST();
          if (data.code === 200 || data.code === "200") {
            setCountryResult(data.data?.map((item: any) => ({ label: item.country_code, id: item.country_code })))
            setValue('countryCode', data.data[0]?.country_code || '');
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

      useEffect(() => {
        countryGetAllApi()
      }, [])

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
            width: 180,

            value: 'branch_name',
            headerName: 'Branch Name',
            field: 'branch_name',
            text: 'text'
        },
        {
            width: 250,
            value: 'branch_name',
            headerName: 'Address',
            field: 'address',
            text: 'text'
        },
        {
            width: 250,
            value: 'created_date',
            headerName: 'Created Date',
            field: 'created_date',
            date: 'date'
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
            nameAction: permissions,
            SwitchonChange: StoreStatusApi

        },

    ]

    const onSubmit = (data: any) => {
        if (dialogTitle === 'Add') {
            StoreAddApi(data)
        } else {
            StoreEditApi(data)
        }
    }

    return (
        <Grid container spacing={0}>
            <Grid item xs={12}>
            <CardHeader
                title={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <StoreIcon />
                        <span>Store Master</span>
                    </Box>
                }
                action={<HelpButton href="https://tcc-web-document.vercel.app/docs/location-master/store-master" />}
            />
                <Card>
                    <Box>
                        <TCCTableHeader isButton value={searchFilter}
                            onChange={(e: any) => {
                                setSearchFilter(e.target.value)
                                if (e?.target?.value === "") {
                                    GetStoresApi({
                                        ...pagination,
                                        current_page: 1,
                                        search_text: e.target.value,
                                    });
                                }
                            }}
                            toggle={() => {
                                setDialogTitle('Add')
                                toggleAddStoreDrawer()
                                clearFormDataHandler();
                            }}
                            ButtonName='Add Store'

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
                            iconTitle='Store'
                        />
                    </Box>
                </Card>
            </Grid>
            <Dialog
                open={drawerAction}
                onClose={() => {
                    clearFormDataHandler()
                    toggleAddStoreDrawer()
                }}
                fullWidth
                maxWidth="sm"
            >
                <DialogTitle>{`${dialogTitle} Store`}</DialogTitle>
                <DialogContent dividers>
                    <form id="store-form" onSubmit={handleSubmit(onSubmit)}>
                        <FormControl sx={{ width: '100%', mb: 3 }}>
                            <Controller
                                name="branch_name"
                                control={control}
                                rules={{ required: "Branch name is required" }}
                                render={({ field }) => (
                                    <InputFieldWrapper label="Branch Name" error={!!errors.branch_name}>
                                        <TccInput
                                            fullWidth
                                            {...field}
                                            size="small"
                                            error={!!errors.branch_name}
                                            helperText={errors.branch_name?.message}
                                        />
                                    </InputFieldWrapper>
                                )}
                            />
                            {errors?.branch_name && <FormHelperText sx={{ color: 'error.main' }}>{errors?.branch_name?.message}</FormHelperText>}
                        </FormControl>
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <FormControl sx={{ width: '20%', mb: 3 }}>
                                <Controller
                                    name="countryCode"
                                    control={control}
                                    rules={{ required: "Country code is required" }}
                                    render={({ field }) => (
                                        <TccSelect
                                            fullWidth
                                            inputLabel='Country Code'
                                            label='Country Code'
                                            id='controlled-select'
                                            title='label'
                                            Options={countryResult}
                                            error={errors.countryCode}
                                            {...field}
                                        />
                                    )}
                                />
                            </FormControl>

                            <FormControl sx={{ width: '100%', mb: 3 }}>
                                <Controller
                                    name="phone_number"
                                    control={control}
                                    rules={{ required: "Phone number is required" }}
                                    render={({ field }) => (
                                        <InputFieldWrapper label="Phone number" error={!!errors.phone_number}>
                                            <TccInput
                                                fullWidth
                                                {...field}
                                                size="small"
                                                error={!!errors.phone_number}
                                                helperText={errors.phone_number?.message}
                                            />
                                        </InputFieldWrapper>
                                    )}
                                />
                                {errors?.phone_number && <FormHelperText sx={{ color: 'error.main' }}>{errors?.phone_number?.message}</FormHelperText>}
                            </FormControl>
                        </Box>
                        <InputFieldWrapper
                            label={
                                <Box display="flex" alignItems="center">
                                    Timing
                                    <Button sx={{ cursor: 'pointer', ml: 2, p: 0, minWidth: '0px' }} onMouseMove={() => setMouseMove(true)} onMouseLeave={() => setMouseMove(false)}>
                                        <InfoOutlinedIcon fontSize="small" color="action" />
                                    </Button>
                                </Box>
                            }
                        >
                            <Controller
                                name="timing"
                                control={control}
                                render={({ field, fieldState: { error } }) => (
                                    <TextField
                                        {...field}
                                        sx={{ mb: 3 }}
                                        size="small"
                                        placeholder={mouseMove === true ? "10:30 AM - 9:30 PM Mon to Sat" : ''}
                                        variant="outlined"
                                        fullWidth
                                        error={!!error}
                                        helperText={error ? error.message : null}
                                    />
                                )}
                            />
                        </InputFieldWrapper>

                        <FormControl sx={{ width: '100%', mb: 3 }}>
                            <Controller
                                name="map_link"
                                control={control}
                                rules={{ required: "Map link is required" }}
                                render={({ field }) => (
                                    <InputFieldWrapper label="Map Link" error={!!errors.map_link}>
                                        <TccInput
                                            fullWidth
                                            {...field}
                                            size="small"
                                            error={!!errors.map_link}
                                            helperText={errors.map_link?.message}

                                        />
                                    </InputFieldWrapper>
                                )}
                            />
                            {errors?.map_link && <FormHelperText sx={{ color: 'error.main' }}>{errors?.map_link?.message}</FormHelperText>}
                        </FormControl>
                        <FormControl sx={{ width: '100%', mb: 3 }}>
                            <Controller
                                name="address"
                                control={control}
                                rules={{ required: "Address is required" }}
                                render={({ field }) => (
                                    <InputFieldWrapper label="Address" error={!!errors.address}>
                                        <TccInput
                                            fullWidth
                                            {...field}
                                            size="small"

                                            multiline
                                            rows={4}
                                            error={!!errors.address}
                                            helperText={errors.address?.message}
                                        />
                                    </InputFieldWrapper>
                                )}
                            />
                            {errors?.address && <FormHelperText sx={{ color: 'error.main' }}>{errors?.address?.message}</FormHelperText>}
                        </FormControl>
                    </form>
                </DialogContent>
                <DialogActions sx={{ p: 3 }}>
                    <WebButton onClick={() => {
                        toggleAddStoreDrawer()
                        clearFormDataHandler()
                    }} fontColor='black' color="secondary" variant='outlined'>
                        Cancel
                    </WebButton>
                    <WebButton type="submit" form="store-form" variant="contained" isLoading={isLoader}>
                        Submit
                    </WebButton>
                </DialogActions>
            </Dialog>

            <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={StoreDeleteApi} />
        </Grid >
    )
}

export default Store

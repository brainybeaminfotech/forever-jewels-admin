import { Button, Card, FormHelperText, MenuItem, Select, TextField, Autocomplete, Dialog, DialogActions, DialogContent, DialogTitle } from '@mui/material'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useRouter } from 'next/router'
import React, { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { appErrors, SEARCH_DELAY_TIME } from 'src/AppConstants'
import TccDataTable from 'src/customComponents/data-table/table'
import { ICommonOrderPagination } from 'src/data/interface'
import { ADD_MEGA_MENU, DELETE_MEGA_MENU, EDIT_MEGA_MENU, MEGA_MENU_LIST, MEGA_MENU_STATUS } from 'src/services/AdminServices'
import GetPermissions from 'src/services/GetPermissions'
import { createPagination } from 'src/utils/sharedFunction'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import DeleteDataModel from 'src/customComponents/delete-model'
import WebButton from 'src/componets/Button'
import { COLORS } from 'src/componets/consts'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import { Icon } from '@iconify/react'
import { usePermissions } from 'src/customComponents/IsDisabled'
import { useForm, Controller } from 'react-hook-form'
import HelpButton from 'src/componets/HelpButton'

const menuTypeOptions = [
    { id: 'header', name: 'Header' },
    { id: 'footer', name: 'Footer' }
];

const Menus = () => {
    // ---- Hook ----
    const router = useRouter()
    const permissions = GetPermissions(router.pathname)
    const { isDisabledAdd } = usePermissions(router.pathname)

    // ---- constant ----
    let timer: any;

    // ---- states ----
    const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" })
    const [result, setResult] = useState([])
    const [searchText, setSearchText] = useState("")
    const [open, setOpen] = useState(false);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const [deleteMenu, setDeleteMenu] = useState({
        id: null,
        open: false
    })

    // ---- react-hook-form ----
    const { control, handleSubmit, reset, formState: { errors } } = useForm({
        defaultValues: {
            name: '',
            menuType: menuTypeOptions[0].id
        }
    });

    // ---- API ----
    const megaMenuListApi = async (mbPagination: ICommonOrderPagination) => {
        try {
            const data = await MEGA_MENU_LIST(mbPagination);
            if (data.code === 200 || data.code === "200") {
                setPagination(data.data.pagination)
                setResult(data.data.result)
            } else {
                return toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
        return false;
    }
    const megaMenuStatusApi = async (_: boolean, row: any) => {
        try {
            if (row.is_active === "0") {
                const data = await MEGA_MENU_STATUS(row.id);
                if (data.code === 200 || data.code === "200") {
                    toast.success(data.message);
                    megaMenuListApi(pagination);
                } else {
                    return toast.error(data.message);
                }
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
        return false;
    }
    const addMenuApi = async ({ name, menuType }: { name: string, menuType: string }) => {
        try {
            const data = await ADD_MEGA_MENU({ name, menu_type: menuType });
            if (data.code === 200 || data.code === "200") {
                handleClose();
                router.push(`/frontend/menus/add-menu/?id=${data.data.id}`);
                toast.success(data.message);
                megaMenuListApi(pagination);
            } else {
                return toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    }

    const DeleteMenuApi = async (id: number) => {
        try {
            const data = await DELETE_MEGA_MENU(id);
            if (data.code === 200 || data.code === "200") {
                setDeleteMenu({ id: null, open: false })
                toast.success(data.message);
                megaMenuListApi(pagination);
            } else {
                return toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    }

    const EditMenuApi = async (id: number, payload: any) => {
        try {
            const data = await EDIT_MEGA_MENU(id, payload);
            if (data.code === 200 || data.code === "200") {
                toast.success(data.message);
                megaMenuListApi(pagination);
            } else {
                return toast.error(data.data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    }

    // ---- Handlers ----
    const handleChangePerPageRows = (perPageRows: any) => {
        megaMenuListApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
    }

    const handleChangeSortBy = (orderSort: any) => {
        megaMenuListApi({ ...pagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })
    }

    const searchMenu = async () => {
        megaMenuListApi({
            ...pagination,
            current_page: 1,
            search_text: searchText,
        });
    };

    useEffect(() => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
        }

        if (searchText) {
            timerRef.current = setTimeout(() => {
                searchMenu();
            }, SEARCH_DELAY_TIME);
        }

        return () => {
            if (timerRef.current) {
                clearTimeout(timerRef.current);
            }
        };
    }, [searchText]);
    const handleClickOpen = () => {
        setOpen(true);
    };

    const handleClose = () => {
        reset();
        setOpen(false);
    };

    const editOnClickHandler = async (data: any) => {
        router.push(`/frontend/menus/add-menu/?id=${data.id}`);
    }

    const deleteOnClickHandler = async (data: any) => {
        setDeleteMenu({ id: data.id, open: true })
    }

    const handleTextShave = (row: any, value: any) => {
        EditMenuApi(Number(row.id), { name: value, menu_type: row.menu_type });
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
            width: 280,
            value: 'name',
            headerName: 'name',
            field: 'name',
            textField: 'textField',
            onTextShave: handleTextShave,
        },
        {
            width: 180,
            value: 'menu_type',
            headerName: 'Menu Type',
            field: 'menu_type',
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
            SwitchonChange: megaMenuStatusApi
        },
        {
            width: 150,
            headerName: 'Created At',
            field: 'created_date',
            date: 'date',
            value: 'created_date',
        }
    ]

    return (
        <Box>
           <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    width: '100%',
                    mt: '1rem',
                }}
                >
                <Typography variant="h1" className="MuiCardHeader-title">
                    Menus
                </Typography>

                <HelpButton href="https://tcc-web-document.vercel.app/docs/frontend-management/menus" />
            </Box>
            <Card sx={{ my: '1rem' }}>
                <Box sx={{ display: 'flex', mb: 3, mt: 5, mx: 7, alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2, width: "40%" }}>
                        <TccInput
                            fullWidth
                            sx={{ flex: 1, mt: 1.1 }}
                            size="small"
                            value={searchText}
                            placeholder="Search"
                            onChange={(e: any) => {
                                setSearchText(e.target.value)
                                if (e.target.value === "") {
                                    megaMenuListApi({
                                        ...pagination,
                                        current_page: 1,
                                        search_text: e.target.value,
                                    });
                                }
                            }}
                        />
                    </Box>
                    <WebButton
                        disabled={isDisabledAdd}
                        variant="contained"
                        fontColor={COLORS.white}
                        onClick={handleClickOpen}
                        startIcon={<Icon icon='tabler:plus' />}>
                        Create Menu
                    </WebButton>
                </Box>
                <Box sx={{ width: '100%' }}>
                    <TccDataTable
                        column={column}
                        rows={result}
                        handleSortChanges={handleChangeSortBy}
                        pageSize={parseInt(pagination.per_page_rows.toString())}
                        rowCount={pagination.total_items}
                        page={pagination.current_page - 1}
                        onPageChange={handleChangePerPageRows}
                        iconTitle='Menu'
                    />
                </Box>
            </Card>
            <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
                <form
                    onSubmit={handleSubmit((data) => {
                        if (!data.name) return;
                        if (!data.menuType) return;
                        addMenuApi({
                            name: data.name,
                            menuType: data.menuType
                        })
                    })}
                >
                    <DialogTitle>Create Menu</DialogTitle>
                    <DialogContent sx={{ display: 'flex', gap: 2 }}>
                        <InputFieldWrapper label="Item Title">
                            <Controller
                                name="name"
                                control={control}
                                rules={{ required: "Please enter menu name" }}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        size="small"
                                        fullWidth
                                        error={!!errors.name}
                                        helperText={errors.name?.message}
                                    />
                                )}
                            />
                        </InputFieldWrapper>
                        <InputFieldWrapper label="Menu Type">
                            <Controller
                                name="menuType"
                                control={control}
                                rules={{ required: "Please select menu type" }}
                                render={({ field }) => (
                                    <Autocomplete
                                        options={menuTypeOptions}
                                        getOptionLabel={(option) => option.name}
                                        value={menuTypeOptions.find(opt => opt.id === field.value) || null}
                                        onChange={(_, newValue) => field.onChange(newValue ? newValue.id : "")}
                                        renderInput={(params) => (
                                            <TextField
                                                {...params}
                                                size="small"
                                                error={!!errors.menuType}
                                                helperText={errors.menuType?.message}
                                            />
                                        )}
                                        isOptionEqualToValue={(option, value) => option.id === value.id}
                                    />
                                )}
                            />
                        </InputFieldWrapper>
                    </DialogContent>
                    <DialogActions>
                        <WebButton
                            type="submit"
                            variant="contained"
                            fontColor={COLORS.white}>
                            Submit
                        </WebButton>
                    </DialogActions>
                </form>
            </Dialog>
            <DeleteDataModel showModel={deleteMenu.open} toggle={() => setDeleteMenu({ id: null, open: false })} onClick={() => DeleteMenuApi(deleteMenu.id as any)} />
        </Box>
    )
}

export default Menus
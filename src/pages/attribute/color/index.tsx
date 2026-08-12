// ** MUI Imports
import { Divider, CardHeader, Grid, Card, Drawer, Button, FormControl, TextField, FormHelperText } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import Box from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { toast } from 'react-hot-toast'
import { appErrors, SEARCH_DELAY_TIME, FIELD_REQUIRED, DEFAULT_STATUS_CODE_SUCCESS, COLORS } from 'src/AppConstants'
import { createPagination } from 'src/utils/sharedFunction'
import { ICommonPagination } from 'src/data/interface'
import { ADD_COLOR, ADD_INFO, DELETE_COLOR, EDIT_COLOR, GET_ALL_COLOR, GET_INFO, STATUS_UPDATE_COLOR } from 'src/services/AdminServices'
import DeleteDataModel from 'src/customComponents/delete-model'
import { Controller, useForm } from 'react-hook-form'
import InfoSection from 'src/@core/components/common/info-drawer/info-drawer'
import { Info_Key } from 'src/data/enum'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import { usePermissions } from 'src/customComponents/IsDisabled'
import WebButton from 'src/componets/Button'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import HelpButton from 'src/componets/HelpButton'
const Color = () => {

  let timer: any;
  const [searchFilter, setSearchFilter] = useState('')
  const [showModel, setShowModel] = useState(false)
  const [drawerAction, setDrawerAction] = useState(false);
  const [editorDrawerAction, setEditorDrawerAction] = useState(false);
  const [colorName, setColorName] = useState("");
  const [colorId, setColorId] = useState("")
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [colorData, setColorData] = useState([]);
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" });
  const [isLoader, setIsLoader] = useState(false)
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const toggleAddColorDrawer = () => {
    if (drawerAction === true) {
      clearFormData()
    }
    setDrawerAction(!drawerAction)
  }

  const toggleEditorDrawer = () => setEditorDrawerAction(!editorDrawerAction)

  const defaultValues = {
    colorName: '',
  }
  const {
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues
  })


  const clearFormData = () => {
    reset()
  }

  const editOnClickHandler = (data: any) => {
    setValue("colorName", data.name)
    setColorId(data.id)
    setDialogTitle('Edit')
    toggleAddColorDrawer()
  }
  const deleteOnclickHandler = (data: any) => {
    setColorId(data.id)
    setShowModel(!showModel)
  }

  /////////////////// GET API ///////////////////
  const getAllColorDataApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await GET_ALL_COLOR(mbPagination);
      if (data.code === 200 || data.code === "200") {
        setColorData(data.data.result);
        setPagination(data.data.pagination)
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
    finally {
      setIsLoadingNew(false)
    }
  }

  const handleChangePerPageRows = (perPageRows: any) => {
    getAllColorDataApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleOnPageChange = (page: number) => {
    getAllColorDataApi({ ...pagination, current_page: page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getAllColorDataApi({ ...pagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })
  }
  const searchBusinessUser = async () => {
    getAllColorDataApi({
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

  /////////////////// ADD API ///////////////////

  const addColorApi = async (data: any) => {
    setIsLoader(true)
    const payload = {
      "name": data.colorName,
    }
    try {
      const data = await ADD_COLOR(payload)
      if (data.code === 200 || data.code === "200") {

        toggleAddColorDrawer();
        clearFormData();
        toast.success(data.message)
        getAllColorDataApi(pagination)

      } else {
        return toast.error(data?.data?.message || data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
        position: "top-left"
      })
    } finally {
      setIsLoader(false)
    }

    return false
  }

  /////////////////// EDIT API ///////////////////
  const editColorDataApi = async (data: any) => {
    setIsLoader(true)
    const payload = {
      "name": data.colorName,
    }
    try {
      const data = await EDIT_COLOR(colorId, payload)
      if (data.code === 200 || data.code === "200") {

        toggleAddColorDrawer();
        clearFormData();
        toast.success(data.message)
        getAllColorDataApi(pagination)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
        position: "top-left"
      })
    } finally {
      setIsLoader(false)
    }

    return false

  }

  /////////////////// DELETE API ///////////////////

  const deleteColorDataApi = async () => {
    try {
      const data = await DELETE_COLOR(colorId);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setShowModel(!showModel)
        getAllColorDataApi(pagination)
      } else {
        setShowModel(!showModel);

        return toast.error(data.message)
      }
    } catch (error:any) {
      setShowModel(!showModel);
      
      return  toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }

  /////////////////// STATUS API ///////////////////

  const activeStatusDataApi = async (checked: boolean, row: any) => {
    try {
      const datas = await STATUS_UPDATE_COLOR(row.id)

      if (datas.code === 200 || datas.code === "200") {
        toast.success("Successfully updated")
        getAllColorDataApi(pagination)

        return true
      } else {
        return toast.error(datas.message)
      }
    } catch (error) {

      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  const onsubmit = (data: any) => {
    if (dialogTitle === 'Add') {
      addColorApi(data)
    } else {
      editColorDataApi(data)
    }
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
      deleted: 'deleted',
      editOnClick: editOnClickHandler,
      nameAction: permissions,

      deletedOnClick: deleteOnclickHandler
    },
    {
      width: 150,
      value: 'name',
      headerName: 'name',
      field: 'name',
      text: 'text'
    },
    {
      width: 150,
      value: 'slug',
      headerName: 'slug',
      field: 'slug',
      text: 'text'
    },
    ,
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

      SwitchonChange: activeStatusDataApi
    },

  ]
  const onInfoSubmit = (data: any) => {
    toggleEditorDrawer()
  }
  const { isDisabledAdd, isDisabledEdit, isDisabledView } = usePermissions(currentpath);

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='Color' action={
                        <HelpButton href="https://tcc-web-document.vercel.app/docs/product-managment/masters/color" />
          }></CardHeader>
          <Divider />
          <Box>
            <TCCTableHeader isButton value={searchFilter}
              onChange={(e: any) => {
                setSearchFilter(e.target.value)
                if (e.target.value === "") {
                  getAllColorDataApi({
                    ...pagination,
                    current_page: 1,
                    search_text: e.target.value,
                  });
                }
              }}
              toggle={() => {
                setDialogTitle('Add')
                toggleAddColorDrawer()
                clearFormData()
              }}
              permissions={permissions}

              ButtonName='Add Color'
              infoButton
              infotoggle={() => {
                toggleEditorDrawer()
              }}
            />

          </Box>
          <TccDataTable
            isLoading={isLoadingNew}
            column={column}
            rows={colorData}
            handleSortChanges={handleChangeSortBy}
            pageSize={parseInt(pagination.per_page_rows.toString())}
            onChangepage={handleOnPageChange}
            rowCount={pagination.total_items}
            page={pagination.current_page - 1}
            onPageChange={handleChangePerPageRows}
            iconTitle='Color'
          />
        </Card>
      </Grid>
      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={toggleAddColorDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: '60%' } } }}
      >

        <DrawerHeader
          title={`${dialogTitle} Color`}
          onClick={() => {
            toggleAddColorDrawer()
            clearFormData()
          }}
          tabBar
        />
        <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
          <form onSubmit={handleSubmit(onsubmit)}>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='colorName'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    disabled={isDisabledEdit}
                    autoFocus
                    size='small'
                    value={colorName}
                    label='Color Name'
                    onChange={(e: any) => setColorName(e.target.value)}
                    error={Boolean(errors.colorName)}
                    {...field}
                  />
                )}
              />
              {!colorName && errors.colorName && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>

            <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
              <WebButton isLoading={isLoader} disabled={isDisabledEdit} variant='contained' sx={{ mr: 3 }} type="submit">

                {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

              </WebButton>
              <WebButton variant='outlined' fontColor={COLORS.black} color='secondary' onClick={() => {
                toggleAddColorDrawer()
                clearFormData()
              }}>
                Cancel
              </WebButton>
            </Box>
          </form>
        </Box>
      </Drawer>

      <InfoSection
        onsubmit={onInfoSubmit}
        info_key={Info_Key.Color}
        drawerTitle="Color Info"
        drawerToggle={() => toggleEditorDrawer()}
        drawerACtion={editorDrawerAction} />
      <DeleteDataModel showModel={showModel} toggle={(show: any) => setShowModel(show)} onClick={deleteColorDataApi} />

    </Grid>
  )
}


export default Color

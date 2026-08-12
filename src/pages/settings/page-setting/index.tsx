// ** MUI Imports
import { Divider, CardHeader, Grid, Card, Drawer, Button, FormControl, TextField, FormHelperText } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import Box from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { toast } from 'react-hot-toast'
import { appErrors, SEARCH_DELAY_TIME, FIELD_REQUIRED } from 'src/AppConstants'
import { createPagination } from 'src/utils/sharedFunction'
import { ICommonPagination } from 'src/data/interface'
import { ADD_PAGE_SETTINGS, DELETE_PAGE_SETTINGS, EDIT_PAGE_SETTINGS, GET_ALL_PAGE_SETTINGS, RESTRICT_STATUS, STATUS_PAGE_SETTINGS } from 'src/services/AdminServices'
import DeleteDataModel from 'src/customComponents/delete-model'
import { Controller, useForm } from 'react-hook-form'
import Editor from 'src/@core/components/custom-ckeditor'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import { usePermissions } from 'src/customComponents/IsDisabled'
import WebButton from 'src/componets/Button'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import { Label12SemiBold } from 'src/componets/typography'
import HelpButton from 'src/componets/HelpButton'
const PageSetting = () => {

  let timer: any;
  const [searchFilter, setSearchFilter] = useState('')
  const [showModel, setShowModel] = useState(false)
  const [drawerAction, setDrawerAction] = useState(false);
  const [editorDrawerAction, setEditorDrawerAction] = useState(false);
  const [pageName, setpageName] = useState("");
  const [urlValue, setUrlValue] = useState("");
  const [id, setId] = useState("")
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [allData, setAllData] = useState([]);
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" });
  const [editorData, setEditorData] = useState('')
  const [isLoader, setIsLoader] = useState(false)
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const toggleAddDrawer = () => setDrawerAction(!drawerAction);
  const toggleEditorDrawer = () => setEditorDrawerAction(!editorDrawerAction)

  const defaultValues = {
    pageName: pageName,
    urlValue: urlValue,
    edit: editorData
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



  // **  Get API

  const getAllDataApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await GET_ALL_PAGE_SETTINGS(mbPagination);
      if (data.code === 200 || data.code === "200") {
        setAllData(data.data.result);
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
    getAllDataApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getAllDataApi({ ...pagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })
  }
  const searchBusinessUser = async () => {
    getAllDataApi({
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

  // **  Add API

  const addDataApi = async (data: any) => {
    setIsLoader(true)
    const payload = {
      "name": data.pageName,
      "description": data.edit,
      "url": data.urlValue,
    }
    try {
      const data = await ADD_PAGE_SETTINGS(payload)
      if (data.code === 200 || data.code === "200") {
        toggleAddDrawer();
        clearFormData();
        toast.success(data.message)
        getAllDataApi(pagination)

      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
        position: "top-right"
      })
    } finally {
      setIsLoader(false)
    }

    return false
  }

  // **  Edit API

  const editDataApi = async (data: any) => {
    setIsLoader(true)
    const payload = {
      "name": data.pageName,
      "description": data.edit,
      "url": data.urlValue,
    }
    try {
      const data = await EDIT_PAGE_SETTINGS(id, payload)
      if (data.code === 200 || data.code === "200") {
        toggleAddDrawer();
        clearFormData();
        toast.success(data.message)
        getAllDataApi(pagination)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
        position: "top-right"
      })
    } finally {
      setIsLoader(false)
    }

    return false
  }

  // ** Delete API

  const deleteBrandDataApi = async () => {

    try {
      const data = await DELETE_PAGE_SETTINGS(id);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setShowModel(!showModel)
        getAllDataApi(pagination)
      } else {
        return toast.error(data.message)
      }
    } catch (error) {

    }
  }

  // ** Active Status API

  const activeStatusDataApi = async (checked: boolean, row: any) => {
    try {
      const datas = await STATUS_PAGE_SETTINGS(row.id)

      if (datas.code === 200 || datas.code === "200") {

        toast.success("Successfully updated")
        getAllDataApi(pagination)

        return true
      } else {
        return toast.error(datas.message)
      }
    } catch (error) {

      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  // ** Restrict Status API

  const restrictStatusDataApi = async (checked: boolean, row: any) => {
    try {
      const datas = await RESTRICT_STATUS(row.id)
      if (datas.code === 200 || datas.code === "200") {
        toast.success("Successfully updated")
        getAllDataApi(pagination)

        return true
      } else {
        return toast.error(datas.message)
      }
    } catch (error) {
      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  // ** Edit & Delete handler

  const editOnClickHandler = (data: any) => {
    setEditorData(data.description)
    setValue("pageName", data.name)
    setValue("urlValue", data.url)
    setId(data.id)
    setDialogTitle('Edit')
    toggleAddDrawer()
  }

  const deleteOnclickHandler = (data: any) => {
    setId(data.id)
    setShowModel(!showModel)
  }
  const router = useRouter()
  const currentpath = router.pathname

  const permissions = GetPermissions(currentpath)

  // ** Table Column Data
  const column = [
    {
      width: 100,

      headerName: 'Action',
      field: 'action',
      edit: "edit",
      deleted: 'deleted',
      nameAction: permissions,
      editOnClick: editOnClickHandler,
      deletedOnClick: deleteOnclickHandler
    },
    {
      width: 180,

      value: 'name',
      headerName: 'name',
      field: 'name',
      text: 'text'
    },
    {
      width: 180,

      value: 'url',
      headerName: 'URL',
      field: 'url',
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
      SwitchonChange: activeStatusDataApi
    },
    {
      width: 100,

      headerName: 'Restrict status',
      field: 'is_restrict',
      switch: 'switch',
      value: 'is_restrict',
      nameAction: permissions,
      SwitchonChange: restrictStatusDataApi

    },

  ]

  // ** Handle Function

  const clearFormData = () => {
    reset()
    setEditorData("")
  }


  const handleEditorChange = (editor: any) => {
    const data = editor
    setEditorData(data)
  }

  const onsubmit = (data: any) => {
    if (dialogTitle === 'Add') {
      addDataApi(data)
    } else {
      if (data.urlValue && data.pageName && data.edit !== "") {
        editDataApi(data)
      }
    }
  }
  const { isDisabledAdd, isDisabledEdit, isDisabledView } = usePermissions(currentpath);

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='Page Settings' action={<HelpButton href="https://tcc-web-document.vercel.app/docs/settings/pages-setting" />}></CardHeader>
          <Divider />
          <Box>
            <TCCTableHeader isButton value={searchFilter}
              onChange={(e: any) => {
                setSearchFilter(e.target.value)
                if (e.target.value === "") {
                  getAllDataApi({
                    ...pagination,
                    current_page: 1,
                    search_text: e.target.value,
                  });
                }
              }}
              toggle={() => {
                setDialogTitle('Add')
                toggleAddDrawer()
                clearFormData()
              }}
              ButtonName='Add Page Setting'
              permissions={permissions}
            />

          </Box>
          <Box sx={{ width: "100%" }}>
            <TccDataTable
              isLoading={isLoadingNew}
              column={column}
              rows={allData}
              handleSortChanges={handleChangeSortBy}
              pageSize={parseInt(pagination.per_page_rows.toString())}
              rowCount={pagination.total_items}
              page={pagination.current_page - 1}
              onPageChange={handleChangePerPageRows}
              iconTitle='Page Setting'
            />
          </Box>
        </Card>
      </Grid>
      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={() => {
          toggleAddDrawer()
          clearFormData()
        }}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: '60%' } } }}
      >

        <DrawerHeader
          title={`${dialogTitle} Page Setting`}
          onClick={() => {
            toggleAddDrawer()
            clearFormData()
          }}
          tabBar
        />
        <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
          <form
            onSubmit={handleSubmit(onsubmit)}
          >
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='pageName'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    autoFocus
                    size='small'
                    value={pageName}
                    label='Name'
                    onChange={(e: any) => setpageName(e.target.value)}
                    error={Boolean(errors.pageName)}
                    {...field}
                  />
                )}
              />
              {errors.pageName && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='urlValue'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth

                    autoFocus
                    size='small'
                    value={urlValue}
                    label='URL'
                    onChange={(e: any) => setUrlValue(e.target.value)}
                    error={Boolean(errors.urlValue)}
                    {...field}
                  />
                )}
              />
              {errors.urlValue && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Label12SemiBold sx={{ mb: "4px" }}>
                Description
              </Label12SemiBold>
              <Controller
                name='edit'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <Editor
                    onChange={(value: any) => {
                      handleEditorChange(value)
                      field.onChange(value)
                    }}
                    value={editorData}
                    error={Boolean(errors.edit)}
                  />
                )}
              />
              {errors.edit && (
                <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>
              )}
            </FormControl>
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
              <WebButton isLoading={isLoader} variant='contained' sx={{ mr: 3 }} type="submit">

                {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

              </WebButton>
              <WebButton fontColor='black' variant='outlined' color='secondary' onClick={() => {
                toggleAddDrawer()
                clearFormData()
              }}>
                Cancel
              </WebButton>
            </Box>
          </form>
        </Box>
      </Drawer>
      <DeleteDataModel showModel={showModel} toggle={(show: any) => setShowModel(show)}
        onClick={deleteBrandDataApi}
      />

    </Grid>
  )
}


export default PageSetting

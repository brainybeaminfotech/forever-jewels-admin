// ** MUI Imports
import { Divider, CardHeader, Grid, Card, Drawer, Button, FormControl, TextField, FormHelperText, Tooltip, IconButton } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import Box from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { toast } from 'react-hot-toast'
import { appErrors, SEARCH_DELAY_TIME, FIELD_REQUIRED } from 'src/AppConstants'
import { createPagination } from 'src/utils/sharedFunction'
import { ICommonPagination } from 'src/data/interface'
import { ADD_META_TAG, DELETE_META_TAG, EDIT_META_TAG, GET_ALL_META_TAG, PAGE_LIST_DROPDOWN_LIST, STATUS_META_TAG } from 'src/services/AdminServices'
import DeleteDataModel from 'src/customComponents/delete-model'
import { Controller, useForm } from 'react-hook-form'
import MultiInput from 'src/customComponents/Form-Elements/multi-inputs'
import TccSelect from 'src/customComponents/Form-Elements/select'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import WebButton from 'src/componets/Button'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { Label12SemiBold } from 'src/componets/typography'
import HelpButton from 'src/componets/HelpButton'

const MetaDataSetting = () => {

  let timer: any;
  const [searchFilter, setSearchFilter] = useState('')
  const [showModel, setShowModel] = useState(false)
  const [drawerAction, setDrawerAction] = useState(false);
  const [editorDrawerAction, setEditorDrawerAction] = useState(false);
  const [pageName, setpageName] = useState("");
  const [id, setId] = useState("")
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [allData, setAllData] = useState([]);
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" });
  const [description, setDescription] = useState('')
  const [otherMetaTag, setOtherMetaTag] = useState('')
  const toggleAddDrawer = () => setDrawerAction(!drawerAction);
  const toggleEditorDrawer = () => setEditorDrawerAction(!editorDrawerAction)
  const [keyWordValue, setKeyWordValue] = useState([]);
  const [pageListId, setPageListId] = useState('')
  const [pageListData, setPageListData] = useState([])
  const [isLoader, setIsLoader] = useState(false)
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const defaultValues = {
    pageName: pageName,
    pageListId: pageListId,
    keyWordValue: [],
    edit: '',
    otherMetaTag: ''
  }

  const {
    control,
    getValues,
    setValue,
    reset,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues
  })

  const handleKeyWordChange = (event: any, value: any) => {
    setValue("keyWordValue", value);
    setKeyWordValue(value)
  };

  // **  Get API

  const getAllDataApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await GET_ALL_META_TAG(mbPagination);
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
      "title": data?.pageName,
      "description": data.edit,
      "key_word": getValues("keyWordValue").join(","),
      "id_page": data?.pageListId,
      "other_meta_data": data.otherMetaTag
    }
    try {
      const data = await ADD_META_TAG(payload)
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
      "title": data?.pageName,
      "description": data.edit,
      "key_word": getValues("keyWordValue").join(","),
      "id_page": data?.pageListId,
      "other_meta_data": data.otherMetaTag
    }
    try {
      const data = await EDIT_META_TAG(id, payload)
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
      const data = await DELETE_META_TAG(id);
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
      const datas = await STATUS_META_TAG(row.id)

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

  // ** Page List API
  const dropDownDatApi = async () => {
    try {
      const data = await PAGE_LIST_DROPDOWN_LIST();
      if (data.code === 200 || data.code === "200") {
        setPageListData(data.data)
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
  }

  useEffect(() => {
    dropDownDatApi()
  }, [])

  // ** Edit & Delete handler

  const editOnClickHandler = (data: any) => {
    setValue("edit", data.description);
    setValue("pageName", data.title)
    setValue("pageListId", data.id_page)
    setValue("keyWordValue", data.key_word?.split(','))
    setValue("otherMetaTag", data.other_meta_data)
    setKeyWordValue(data.key_word?.split(','))
    setId(data.id)
    setDialogTitle('Edit')
    toggleAddDrawer()
  }

  const deleteOnclickHandler = (data: any) => {
    setId(data.id)
    setShowModel(!showModel)
  }

  const router = useRouter();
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
      width: 150,
      value: 'title',
      headerName: 'name',
      field: 'title',
      text: 'text'
    },
    {
      width: 150,

      value: 'page_name',
      headerName: 'Page Name',
      field: 'page_name',
      text: 'text'
    },
    {
      width: 150,

      value: 'page_url',
      headerName: 'URL',
      field: 'page_url',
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
      flex: 1,
      headerName: 'status',
      field: 'is_active',
      switch: 'switch',
      value: 'is_active',
      nameAction: permissions,
      SwitchonChange: activeStatusDataApi
    },

  ]

  // ** Handle Function

  const clearFormData = () => {
    reset()
    setKeyWordValue([])
  }

  const onsubmit = (data: any) => {
    if (dialogTitle === 'Add') {
      addDataApi(data)
    } else {
      editDataApi(data)
    }
  }

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='Meta Tag Settings' action={<HelpButton href="https://tcc-web-document.vercel.app/docs/settings/meta-tag-setting" />}></CardHeader>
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
              ButtonName='Add Meta Tag'
              permissions={permissions}
              infotoggle={toggleEditorDrawer}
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
              iconTitle='Meta Tag'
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
          title={`${dialogTitle} Meta Tag`}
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
                rules={{ required: "Page Name is required." }}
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
              {errors?.pageName && (
                <FormHelperText sx={{ color: 'error.main' }}>
                  {errors?.pageName?.message}
                </FormHelperText>
              )}
            </FormControl>

            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name="keyWordValue"
                control={control}
                rules={{
                  validate: (val: string[]) =>
                    val.length > 0 || 'Please enter at least one keyword. Press Enter after each keyword.'
                }}
                render={({ field }) => (
                  <Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Label12SemiBold>Keywords</Label12SemiBold>
                      <Tooltip
                        title="Type your keywords and press Enter after each one. This will add the keyword to the list."
                        arrow
                        placement="bottom-start"
                      >
                        <IconButton
                          size="small"
                          sx={{ ml: 1, p: 0 }}
                          onClick={(e) => e.stopPropagation()}
                          tabIndex={-1}
                        >
                          <InfoOutlinedIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                    <MultiInput
                      value={field.value}
                      onChange={(event: any, value: any) => {
                        field.onChange(value)
                        handleKeyWordChange(event, value)
                      }}
                      error={Boolean(errors.keyWordValue)}
                    />
                  </Box>
                )}
              />
              {keyWordValue?.length === 0 && errors.keyWordValue && (
                <FormHelperText sx={{ color: 'error.main' }}>
                  {errors?.keyWordValue?.message}
                </FormHelperText>
              )}
            </FormControl>

            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='pageListId'
                control={control}
                rules={{ required: "Please select a page." }}
                render={({ field }: any) => (
                  <TccSelect
                    fullWidth
                    inputLabel="Select Page"
                    label='Select Page'
                    value={pageListId}
                    id='controlled-select'
                    onChange={(event: any) => setPageListId(event.target.value)}
                    title='name'
                    Options={pageListData}
                    error={Boolean(errors.pageListId)}
                    {...field}
                  />
                )}
              />
              {errors?.pageListId && <FormHelperText sx={{ color: 'error.main' }}>{errors?.pageListId?.message}</FormHelperText>}
            </FormControl>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='edit'
                control={control}
                rules={{
                  required: "Description is required.",
                }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    value={description}
                    rows={4}
                    multiline
                    placeholder='Description'
                    label='Description'
                    onChange={(e: any) => setDescription(e.target.value)}
                    error={Boolean(errors.edit)}
                    {...field}
                  />
                )}
              />
              {errors?.edit && <FormHelperText sx={{ color: 'error.main' }}>{errors?.edit?.message}</FormHelperText>}
            </FormControl>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='otherMetaTag'
                control={control}
                rules={{
                  required: "Additional Meta Settings are required.",
                  validate: (value: string) => {
                    if (!value) return "Additional Meta Settings are required.";
                    const trimmed = value.trim();
                    const startsWithScript = trimmed.startsWith('<script') || trimmed.startsWith('<script/>');
                    const endsWithScript = trimmed.endsWith('</script>') || trimmed.endsWith('<script/>');
                    if (!startsWithScript) return "Meta Settings must start with <script> or <script/>.";
                    if (!endsWithScript) return "Meta Settings must end with </script> or <script/>.";

                    return true;
                  }
                }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    value={otherMetaTag}
                    rows={4}
                    multiline
                    placeholder='<script>...</>'
                    label='Additional Meta Settings'
                    onChange={(e: any) => setOtherMetaTag(e.target.value)}
                    error={Boolean(errors.edit)}
                    {...field}
                  />
                )}
              />
              {errors?.otherMetaTag && <FormHelperText sx={{ color: 'error.main' }}>{errors?.otherMetaTag?.message}</FormHelperText>}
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
      </Drawer >
      <DeleteDataModel showModel={showModel} toggle={(show: any) => setShowModel(show)}
        onClick={deleteBrandDataApi}
      />

    </Grid >
  )
}


export default MetaDataSetting

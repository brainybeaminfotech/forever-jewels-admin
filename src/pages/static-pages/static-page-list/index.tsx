// ** MUI Imports
import { Icon } from '@iconify/react'
import { Divider, CardHeader, Grid, Card, Drawer, Button, Box, FormControl, TextField, FormHelperText, CircularProgress } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { ICommonPagination } from 'src/data/interface'
import { createPagination } from 'src/utils/sharedFunction'
import { toast } from 'react-hot-toast'
import { appErrors, FIELD_REQUIRED, SEARCH_DELAY_TIME } from 'src/AppConstants'
import { ADD_STATIC_PAGE, DELETE_STATIC_PAGE, EDIT_STATIC_PAGE, GET_ALL_STATIC_PAGE, GET_STATIC_PAGE_DETAILS, STATUS_UPDATE_STATIC_PAGE } from 'src/services/AdminServices'
import DeleteDataModel from 'src/customComponents/delete-model'
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import dynamic from 'next/dynamic'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import WebButton from 'src/componets/Button'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import HelpButton from 'src/componets/HelpButton'
const Editor = dynamic(() => import('../../../customComponents/Form-Elements/ck-editor'), { ssr: false });


const StaticPageList = () => {
  let timer: any
  const [searchFilter, setSearchFilter] = useState()
  const [drawerAction, setDrawerAction] = useState(false)
  const [showModel, setShowModel] = useState(false)
  const [name, setName] = useState("")
  const [slug, setSlug] = useState("")
  const [staticPageId, setStaticPageId] = useState("")
  const [editerData, setEditerData] = useState("")
  const [staticPageData, setStaticPageData] = useState([])
  const [called, setCalled] = useState(true)
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" });
  const [isLoader, setIsLoader] = useState(false)
  const [isDetailLoading, setIsDetailLoading] = useState(false)
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const toggleAddStaticPageDrawer = () => {
    if (drawerAction == true) {
      setCalled(false)
      setIsDetailLoading(false)
    }
    if (drawerAction == false) {
      setCalled(true)
    }
    setDrawerAction(!drawerAction)
  }

  const defaultValues = {
    name: name,
    slug: slug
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

  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const clearFormData = () => {
    reset()
    setEditerData('')
  }
  const editOnClickHandler = (data: any) => {
    setStaticPageId(data.id)
    setDialogTitle('Edit')
    setIsDetailLoading(true)
    toggleAddStaticPageDrawer()
    getStaticPageDetailsAPI(data?.id)
  }

  const deleteOnClickHandler = (data: any) => {
    setStaticPageId(data.id)
    setShowModel(!showModel)
  }

  const getAllstaticDataApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await GET_ALL_STATIC_PAGE(mbPagination);
      if (data.code === 200 || data.code === "200") {

        setStaticPageData(data.data.result);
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

  // Details API Call

  const getStaticPageDetailsAPI = async (id: number) => {
    try {
      const data = await GET_STATIC_PAGE_DETAILS(id);
      if (data.code === 200 || data.code === "200") {
        const dataDetails = data?.data?.[0]
        setValue("name", dataDetails?.page_title)
        setValue("slug", dataDetails?.slug)
        setEditerData(dataDetails?.content)
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
    finally {
      setIsDetailLoading(false)
    }
  }

  const handleChangePerPageRows = (perPageRows: any) => {
    getAllstaticDataApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getAllstaticDataApi({ ...pagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })
  }

  const searchBusinessUser = async () => {
    getAllstaticDataApi({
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

  const addStaticPageApi = async (data: any) => {
    setIsLoader(true)
    const payload = {
      "name": data.name,
      "slug": data.slug,
      "content": editerData,
    }
    try {
      const data = await ADD_STATIC_PAGE(payload)
      if (data?.code === 200 || data?.code === "200") {

        toggleAddStaticPageDrawer();
        clearFormData();
        toast.success(data?.message)
        getAllstaticDataApi(pagination)

      } else {
        toast.error(data?.data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setIsLoader(false)
    }

    return false
  }
  const editStaticPageDataApi = async (data: any) => {
    setIsLoader(true)
    const payload = {
      "id": staticPageId,
      "name": data.name,
      "slug": data.slug,
      "content": editerData,
    }
    try {
      const data = await EDIT_STATIC_PAGE(payload)
      if (data.code === 200 || data.code === "200") {

        toggleAddStaticPageDrawer();
        clearFormData();
        toast.success(data.message)
        getAllstaticDataApi(pagination)
      } else {
        toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setIsLoader(false)
    }

    return false
  }


  const deleteStaticPageDataApi = async () => {

    const payload = {
      "id": staticPageId
    }

    try {
      const data = await DELETE_STATIC_PAGE(payload);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setShowModel(!showModel)
        getAllstaticDataApi(pagination)
      } else {
        toast.error(data.message)
      }
    } catch (error) {

    }
  }

  const activeStatusDataApi = async (checked: boolean, row: any) => {
    const payload = {
      "id": row.id,
      "is_active": checked ? '1' : '0',
    }
    try {
      const datas = await STATUS_UPDATE_STATIC_PAGE(payload)

      if (datas.code === 200 || datas.code === "200") {
        toast.success("Successfully updated")
        getAllstaticDataApi(pagination)

        return true
      } else {

      }
    } catch (error) {

      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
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
      deletedOnClick: deleteOnClickHandler,

    },
    {
      width: 150,

      value: 'page_title',
      headerName: 'title',
      field: 'page_title',
      text: 'text'
    },
    {
      width: 150,

      value: 'slug',
      headerName: 'slug',
      field: 'slug',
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
      width: 150,

      headerName: 'status',
      field: 'is_active',
      switch: 'switch',
      value: 'is_active',
      SwitchonChange: activeStatusDataApi,
      nameAction: permissions,

    },

  ]

  const onSubmit = (data: any) => {
    if (dialogTitle === 'Add') {
      addStaticPageApi(data)
    } else {
      editStaticPageDataApi(data)
    }
  }

  const handleEditorChange = (editor: any) => {
    const data = editor
    setEditerData(data)
  }

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='Static Page' action={<HelpButton href="https://tcc-web-document.vercel.app/docs/frontend-management/static-page" />}></CardHeader>
          <Divider />
          <Box>
            <TCCTableHeader isButton value={searchFilter}
              onChange={(e: any) => {
                setSearchFilter(e.target.value)
                if (e.target.value === "") {
                  getAllstaticDataApi({
                    ...pagination,
                    current_page: 1,
                    search_text: e.target.value,
                  });
                }
              }}
              toggle={(e: any) => {
                e.preventDefault()
                clearFormData()
                toggleAddStaticPageDrawer()
                setDialogTitle('Add')
              }}
              permissions={permissions}
              ButtonName='Add Static Page'
            />

          </Box>
          <Box sx={{ width: '100%' }}>
            <TccDataTable
              isLoading={isLoadingNew}
              column={column}
              rows={staticPageData}
              handleSortChanges={handleChangeSortBy}
              pageSize={parseInt(pagination.per_page_rows.toString())}
              rowCount={pagination.total_items}
              page={pagination.current_page - 1}
              onPageChange={handleChangePerPageRows}
              iconTitle='Page'
            />
          </Box>
        </Card>
      </Grid>
      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={() => { toggleAddStaticPageDrawer(); clearFormData() }}
        ModalProps={{ keepMounted: true }}
        disableEnforceFocus={true}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 700, sm: '60%' } } }}
      >
        <DrawerHeader
          title={`${dialogTitle} Static Page`}
          onClick={() => {
            toggleAddStaticPageDrawer()
            clearFormData()
          }}
        />

        <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
          {isDetailLoading ? (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
              <CircularProgress />
            </Box>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)}>
              <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='name'
                control={control}
                rules={{ required: 'Static Page Name is required' }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    autoFocus
                    size='small'
                    label='Static Page Name'
                    value={name}
                    onChange={(e: any) => setName(e.target.value)}
                    error={Boolean(errors.name)}
                    {...field}
                  />
                )}
              />
              {errors.name && <FormHelperText sx={{ color: 'error.main' }}>{errors?.name?.message}</FormHelperText>}
            </FormControl>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='slug'
                control={control}
                rules={{
                  required: 'Static Page Slug is required',
                  pattern: {
                    value: /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
                    message: 'Slug must contain only lowercase letters, numbers and hyphens (no spaces), and cannot start or end with a hyphen'
                  }
                }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth

                    autoFocus
                    size='small'
                    value={slug}
                    label='Static Page Slug'
                    onChange={(e: any) => setSlug(e.target.value)}
                    error={Boolean(errors.slug)}
                    {...field}
                  />
                )}
              />
              {errors.slug && <FormHelperText sx={{ color: 'error.main' }}>{errors?.slug?.message}</FormHelperText>}
            </FormControl>

            <Editor
              onChange={(value: any) => {
                handleEditorChange(value)

              }}
              value={editerData}
              label={"Descrption"}
            />
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
              <WebButton isLoading={isLoader} variant='contained' sx={{ mr: 3 }} type="submit" >

                {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

              </WebButton>

              <WebButton fontColor='black' variant='outlined' color='secondary' onClick={() => {
                toggleAddStaticPageDrawer()
                clearFormData()
              }}>
                Cancel
              </WebButton>
            </Box>
            </form>
          )}
        </Box>
      </Drawer>
      <DeleteDataModel showModel={showModel} toggle={(show: any) => setShowModel(show)} onClick={deleteStaticPageDataApi} />

    </Grid>
  )
}

export default StaticPageList

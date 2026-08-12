// ** MUI Imports
import { CardContent, Divider, CardHeader, Grid, Card, Drawer, Typography, IconButton, Button, FormControl, TextField, FormHelperText } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import Box, { BoxProps } from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { toast } from 'react-hot-toast'
import { appErrors, SEARCH_DELAY_TIME, FIELD_REQUIRED, COLORS } from 'src/AppConstants'
import { createPagination } from 'src/utils/sharedFunction'
import { ICommonPagination } from 'src/data/interface'
import { ADD_COLLECTION, ADD_PRODUCT_DROPDOWN_LIST, ADD_PRODUCT_DROPDOWN_LIST_COLLECTION, ADD_PRODUCT_DROPDOWN_LIST_COLLECTION_CATEGORY, DELETE_COLLECTION, EDIT_COLLECTION, GET_ALL_COLLECTION, STATUS_UPDATE_COLLECTION } from 'src/services/AdminServices'
import DeleteDataModel from 'src/customComponents/delete-model'
import { Controller, useForm } from 'react-hook-form'
import InfoSection from 'src/@core/components/common/info-drawer/info-drawer'
import { Info_Key } from 'src/data/enum'
import TccSelect from 'src/customComponents/Form-Elements/select'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import { usePermissions } from 'src/customComponents/IsDisabled'
import WebButton from 'src/componets/Button'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import HelpButton from 'src/componets/HelpButton'
const CollectionComponent = () => {

  let timer: any;
  const [searchFilter, setSearchFilter] = useState('')
  const [showModel, setShowModel] = useState(false)
  const [drawerAction, setDrawerAction] = useState(false);
  const [editorDrawerAction, setEditorDrawerAction] = useState(false);
  const [name, setName] = useState("");
  const [collectionId, setCollectionId] = useState("")
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [colorData, setColorData] = useState([]);
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" });
  const [categoryData, setCategoryData] = useState<any>([])
  const [categoryId, setCategoryId] = useState('')
  const [isLoader, setIsLoader] = useState(false)
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const toggleAddDrawer = () => {
    if (drawerAction === true) {
      clearFormData()
    }
    setDrawerAction(!drawerAction)
  }

  const toggleEditorDrawer = () => setEditorDrawerAction(!editorDrawerAction)

  const defaultValues = {
    name: name,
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
    setCategoryId('')
  }

  const editOnClickHandler = (data: any) => {
    setValue("name", data.name)
    setCollectionId(data.id)
    setCategoryId(data.id_category)
    setDialogTitle('Edit')
    toggleAddDrawer()
  }
  const deleteOnclickHandler = (data: any) => {
    setCollectionId(data.id)
    setShowModel(!showModel)
  }

  // ** category list data

  const dropDownDatApi = async () => {
    try {
      const data = await ADD_PRODUCT_DROPDOWN_LIST_COLLECTION();
      if (data.code === 200 || data.code === "200") {
        setCategoryData(data.data.categoryList)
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

  /////////////////// GET API ///////////////////

  const getAllCollectionDataApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await GET_ALL_COLLECTION(mbPagination);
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
    getAllCollectionDataApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getAllCollectionDataApi({ ...pagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })
  }
  const searchBusinessUser = async () => {
    getAllCollectionDataApi({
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

  const addCollectionApi = async (data: any) => {
    setIsLoader(true)
    const payload = {
      "name": data.name,
      "id_category": categoryId ? categoryId : null
    }
    try {
      const data = await ADD_COLLECTION(payload)
      if (data.code === 200 || data.code === "200") {
        toggleAddDrawer();
        clearFormData();
        toast.success(data.message)
        getAllCollectionDataApi(pagination)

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

  /////////////////// EDIT API ///////////////////

  const editCollectionDataApi = async (data: any) => {
    setIsLoader(true)
    const payload = {
      "name": data.name,
      "id_category": categoryId ? categoryId : null
    }
    try {
      const data = await EDIT_COLLECTION(collectionId, payload)
      if (data.code === 200 || data.code === "200") {

        toggleAddDrawer();
        clearFormData();
        toast.success(data.message)
        getAllCollectionDataApi(pagination)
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

  const deleteCollectionDataApi = async () => {

    try {
      const data = await DELETE_COLLECTION(collectionId);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setShowModel(!showModel)
        getAllCollectionDataApi(pagination)
      } else {
        setShowModel(!showModel);

        return toast.error(data.message)
      }
    } catch (error:any) {
      setShowModel(!showModel);
      
      return toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }

  /////////////////// STATUS API ///////////////////

  const activeStatusDataApi = async (checked: boolean, row: any) => {
    try {
      const datas = await STATUS_UPDATE_COLLECTION(row.id)

      if (datas.code === 200 || datas.code === "200") {
        toast.success("Successfully updated")
        getAllCollectionDataApi(pagination)

        return true
      } else {
        return toast.error(datas.message)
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
      width: 100,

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
      width: 100,

      headerName: 'status',
      field: 'is_active',
      switch: 'switch',
      value: 'is_active',
      nameAction: permissions,
      SwitchonChange: activeStatusDataApi

    },


  ]

  const onsubmit = (data: any) => {
    if (dialogTitle === 'Add') {
      addCollectionApi(data)
    } else {
      editCollectionDataApi(data)
    }
  }

  const onInfoSubmit = (data: any) => {
    toggleEditorDrawer()
  }
  const { isDisabledAdd, isDisabledEdit, isDisabledView } = usePermissions(currentpath);


  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='Collection' action={
        <HelpButton href="https://tcc-web-document.vercel.app/docs/product-managment/masters/collection" />
      }></CardHeader>
          <Divider />
          <Box>
            <TCCTableHeader isButton value={searchFilter}
              onChange={(e: any) => {
                setSearchFilter(e.target.value)
                if (e.target.value === "") {
                  getAllCollectionDataApi({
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
              permissions={permissions}

              ButtonName='Add Collection'
              infoButton
              infotoggle={toggleEditorDrawer}
            />

          </Box>
          <Box sx={{ width: "100%" }}>
            <TccDataTable
              column={column}
              rows={colorData}
              handleSortChanges={handleChangeSortBy}
              pageSize={parseInt(pagination.per_page_rows.toString())}
              rowCount={pagination.total_items}
              page={pagination.current_page - 1}
              onPageChange={handleChangePerPageRows}
              iconTitle='Collection'
            />
          </Box>
        </Card>
      </Grid>
      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={toggleAddDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: '60%' } } }}
      >

        <DrawerHeader
          title={`${dialogTitle} Collection`}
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

                name='name'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    autoFocus
                    size='small'
                    value={name}
                    label='Name'
                    onChange={(e: any) => setName(e.target.value)}
                    error={Boolean(errors.name)}
                    {...field}
                  />
                )}
              />
              {errors.name && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            <TccSelect
              disabled={isDisabledEdit}
              sx={{ mb: 4 }}
              fullWidth
              inputLabel="Select Category"
              label='Select Category'
              value={categoryId}
              id='controlled-select'
              onChange={(event: any) => setCategoryId(event.target.value)}
              title='category_name'
              Options={categoryData.filter((value: any) => value.parent_id === null)}
            />
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
              <WebButton isLoading={isLoader} disabled={isDisabledEdit} variant='contained' sx={{ mr: 3 }} type="submit">

                {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

              </WebButton>
              <WebButton variant='outlined' fontColor={COLORS.black} color='secondary' onClick={() => {
                toggleAddDrawer()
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
        info_key={Info_Key.Collection}
        drawerTitle="Collection Info"
        drawerToggle={() => toggleEditorDrawer()}
        drawerACtion={editorDrawerAction} />
      <DeleteDataModel showModel={showModel} toggle={(show: any) => setShowModel(show)}
        onClick={deleteCollectionDataApi}
      />

    </Grid>
  )
}


export default CollectionComponent

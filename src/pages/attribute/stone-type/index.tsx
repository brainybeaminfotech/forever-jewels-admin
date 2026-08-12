// ** MUI Imports
// ** MUI Imports
import { Icon } from '@iconify/react'
import { CardContent, Divider, CardHeader, Grid, Card, Drawer, Typography, IconButton, Button, FormControl, TextField, FormHelperText, SelectChangeEvent } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import Box, { BoxProps } from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { toast } from 'react-hot-toast'
import { appErrors, FIELD_REQUIRED, SEARCH_DELAY_TIME } from 'src/AppConstants'
import DeleteDataModel from 'src/customComponents/delete-model'
import { ICommonPagination } from 'src/data/interface'
import { createPagination } from 'src/utils/sharedFunction'
import { Controller, useForm } from 'react-hook-form'
import TccSelect from 'src/customComponents/Form-Elements/select'
import InfoSection from 'src/@core/components/common/info-drawer/info-drawer'
import { imageMsg, Info_Key } from 'src/data/enum'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import SingleImageUpload from 'src/customComponents/Form-Elements/file-upload/single-image-upload'
import { usePermissions } from 'src/customComponents/IsDisabled'
import WebButton from 'src/componets/Button'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import { Label12SemiBold } from 'src/componets/typography'
import { STONE_TYPE_ADD, STONE_TYPE_DELETE, STONE_TYPE_EDIT, STONE_TYPE_GET_ALL, STONE_TYPE_STATUS } from 'src/services/AdminServices'
import HelpButton from 'src/componets/HelpButton'

const StoneType = () => {

  let timer: any;
  const [searchFilter, setSearchFilter] = useState()
  const [drawerAction, setDrawerAction] = useState(false)
  const [editorDrawerAction, setEditorDrawerAction] = useState(false)
  const [diamondName, setDiamondName] = useState('')
  const [removeimage, setRemoveImage] = useState("0")
  const [imageShow, setImageShow] = useState(null)
  const [imageFile, setImageFile] = useState('')
  const [stoneTypeId, setStoneTypeId] = useState('')
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "", current_page: 1 })
  const [result, setResult] = useState([])
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [showModel, setShowModel] = useState(false);
  const [gemstoneName, setGemstoneName] = useState('')
  const [stoneTypeValue, setStoneTypeValue] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)
  const [isLoader, setIsLoader] = useState(false)
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const defaultValues = {
    diamond_name: diamondName,
    gemstone_name: gemstoneName,
    value: stoneTypeValue,
    image: ''
  }

  const diamondTypeData = [
    { id: 1, name: "Natural" },
    { id: 2, name: "Lab Grown" },
    { id: 3, name: "No Diamond" }
  ]

  const {
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues
  })

  const toggleAddDiamondDrawer = () => {
    if (drawerAction == false) {
      setRemoveImage("1")
    } else {
      clearFormDataHandler()
      setRemoveImage("0")
    }
    setDrawerAction(!drawerAction)
  }

  const toggleEditorDrawer = () => setEditorDrawerAction(!editorDrawerAction)

  const editOnClickHandler = async (data: any) => {
    console.log(data, "data")
    setIsLoading(true)
    setValue("diamond_name", data.diamond_name)
    setValue("gemstone_name", data.gemstone_name);
    setImageShow(data.image_path);
    setValue("image", data.image_path)
    setValue("value", data.value)
    setStoneTypeValue(data.value)
    setDialogTitle('Edit');
    toggleAddDiamondDrawer();
    setStoneTypeId(data.id);
  }
  const deleteOnClickHandler = async (data: any) => {

    setStoneTypeId(data.id)
    setShowModel(!showModel)
  }
  const clearFormDataHandler = () => {
    reset()
    setImageShow(null)
  }

  /////////////////// ADD API //////////////////////

  const addApi = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    formData.append("image", data.image || "")
    formData.append("diamond_name", data.diamond_name)
    formData.append("gemstone_name", data.gemstone_name)
    formData.append("value", data.value)
    try {
      const data = await STONE_TYPE_ADD(formData);
      if (data.code === 200 || data.code === "200") {
        toggleAddDiamondDrawer();
        toast.success(data.message);
        getAllApi(pagination);
        clearFormDataHandler();
      } else {
        return toast.error(data?.data?.message || data.message);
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

  //////////////////////// GET API ////////////////////////

  const getAllApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await STONE_TYPE_GET_ALL(mbPagination);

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

  ////////////////////////// EDIT API ////////////////////////////

  const editApi = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    formData.append("id", stoneTypeId)
    formData.append("diamond_name", data.diamond_name)
    formData.append("gemstone_name", data.gemstone_name)
    formData.append("value", data.value)
    formData.append("image", data.image || "")
    try {
      const data = await STONE_TYPE_EDIT(stoneTypeId, formData);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        toggleAddDiamondDrawer();
        clearFormDataHandler();
        getAllApi(pagination);
      } else {
        return toast.error(data.message);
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

  ///////////////////// DELETE API //////////////////

  const toggleModel = (showdata: any) => {
    setShowModel(showdata)
  }

  const deleteApi = async () => {
    try {
      const data = await STONE_TYPE_DELETE(stoneTypeId);

      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setShowModel(!showModel);
        getAllApi(pagination);
      } else {
        setShowModel(!showModel);

        return toast.error(data.message);
      }
    } catch (e: any) {
      setShowModel(!showModel);

      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
  }

  //////////////////// STATUS API //////////////////

  const statusApi = async (checked: boolean, row: any) => {
    try {
      const data = await STONE_TYPE_STATUS(row.id);

      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        getAllApi(pagination)

      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
  }
  const onInfoSubmit = (data: any) => {
    toggleEditorDrawer()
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
      deletedOnClick: deleteOnClickHandler
    },
    {
      width: 100,
      headerName: 'image',
      field: 'image_path',
      avatars: 'avatars',
      value: 'image_path'
    },
    {
      width: 150,
      value: 'diamond_name',
      headerName: 'Diamond Name',
      field: 'diamond_name',
      text: 'text'
    },
        {
      width: 150,
      value: 'gemstone_name',
      headerName: 'Gemstone Name',
      field: 'gemstone_name',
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
      SwitchonChange: statusApi

    },

  ]

  const onSubmit = (data: any) => {
    if (dialogTitle === 'Add') {
      addApi(data)
    } else {
      editApi(data)
    }
  }

  const { isDisabledAdd, isDisabledEdit, isDisabledView } = usePermissions(currentpath);

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='Stone Type'  action={
        <HelpButton href="https://tcc-web-document.vercel.app/docs/product-managment/masters/stone-type" />
      }></CardHeader>
          <Divider />
          <Box>
            <TCCTableHeader isButton value={searchFilter}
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
              toggle={() => {
                setDialogTitle('Add')
                setIsLoading(false)
                toggleAddDiamondDrawer()
                clearFormDataHandler()
              }}
              ButtonName='Add Stone Type'
              infotoggle={() => {
                toggleEditorDrawer()
              }}
            />

          </Box>
          <TccDataTable
            isLoading={isLoadingNew}
            column={column}
            rows={result}
            handleSortChanges={handleChangeSortBy}
            pageSize={parseInt(pagination.per_page_rows.toString())}
            rowCount={pagination.total_items}
            page={pagination.current_page - 1}
            onPageChange={handleChangePerPageRows}
            iconTitle='Stone'
          />
        </Card>
      </Grid>
      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={toggleAddDiamondDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: '60%' } } }}
      >
        <DrawerHeader
          title={`${dialogTitle} Stone Type`}
          onClick={() => {
            clearFormDataHandler()
            toggleAddDiamondDrawer()
          }}
          tabBar
        />

        <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='diamond_name'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    disabled={isDisabledEdit}
                    autoFocus
                    size='small'
                    value={diamondName}
                    label='Diamond Name'
                    onChange={(e: any) => setDiamondName(e.target.value)}
                    error={Boolean(errors.diamond_name)}
                    {...field}
                  />
                )}
              />
              {errors.diamond_name && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='gemstone_name'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    disabled={isDisabledEdit}
                    autoFocus
                    size='small'
                    label='Gemstone Name'
                    value={gemstoneName}
                    onChange={(e: any) => setGemstoneName(e.target.value)}
                    error={Boolean(errors.gemstone_name)}
                    {...field}
                  />
                )}
              />
              {errors.gemstone_name && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='value'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccSelect
                    disabled={isDisabledEdit}
                    fullWidth
                    inputLabel="Stone Type"
                    label='Stone Type'
                    value={stoneTypeValue}
                    id='controlled-select'
                    onChange={(event: any) => setStoneTypeValue(event.target.value)}
                    title='name'
                    Options={diamondTypeData}
                    error={Boolean(errors.value)}
                    {...field}
                  />
                )}
              />
              {errors.value && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Label12SemiBold>
                Upload Image <span style={{ color: 'red' }}> *</span>
                <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                  ({`${imageMsg}: 100 x 100`})
                </span>
              </Label12SemiBold>
              <Controller
                name='image'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <SingleImageUpload

                    disabled={isDisabledEdit}
                    onDrop={(file: any) => {
                      setImageFile(file)
                      field.onChange(file)
                    }}
                    setImageShow={setImageShow}
                    imageFile={imageShow}
                    error={errors.image}
                    required={true}
                    isLoading={isLoading}
                    removeimage={removeimage}
                  />
                )}
              />
            </FormControl>
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
              <WebButton isLoading={isLoader} variant='contained' sx={{ mr: 3 }} type='submit' disabled={isDisabledEdit}>

                {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

              </WebButton>
              <WebButton fontColor='black' variant='outlined' color='secondary' onClick={toggleAddDiamondDrawer}>
                Cancel
              </WebButton>
            </Box>
          </form >
        </Box >
      </Drawer >
      <InfoSection
        onsubmit={onInfoSubmit}
        info_key={Info_Key.Stone_master}
        drawerTitle="Stone Info"
        drawerToggle={() => toggleEditorDrawer()}
        drawerACtion={editorDrawerAction} />
      <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={deleteApi} />
    </Grid >
  )
}

export default StoneType

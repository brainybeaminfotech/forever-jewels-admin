// ** MUI Imports
import { Divider, CardHeader, Grid, Card, Drawer, Button, FormControl, TextField, FormHelperText } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import Box from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { HEADS_ADD, HEADS_DELETE, HEADS_EDIT, HEADS_GET_ALL, HEADS_STATUS } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { appErrors, FIELD_REQUIRED, IMAGE_FIELD_REQUIRED, SEARCH_DELAY_TIME } from 'src/AppConstants'
import DeleteDataModel from 'src/customComponents/delete-model'
import { createPagination } from 'src/utils/sharedFunction'
import { ICommonPagination } from 'src/data/interface'
import { Controller, useForm } from 'react-hook-form'
import { imageMsg, Info_Key } from 'src/data/enum'
import InfoSection from 'src/@core/components/common/info-drawer/info-drawer'
import SingleImageUpload from 'src/customComponents/Form-Elements/file-upload/single-image-upload'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import { usePermissions } from 'src/customComponents/IsDisabled'
import WebButton from 'src/componets/Button'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import { Label12SemiBold } from 'src/componets/typography'
import HelpButton from 'src/componets/HelpButton'
const Head = () => {

  let timer: any;
  const [searchFilter, setSearchFilter] = useState()
  const [drawerAction, setDrawerAction] = useState(false)
  const [editorDrawerAction, setEditorDrawerAction] = useState(false)
  const [name, setName] = useState('')
  const [headSortCode, setHeadSortCode] = useState('')
  const [id, setId] = useState('')
  const [imageFile, setImageFile] = useState<string>()
  const [removeimage, setRemoveImage] = useState("0")
  const [imageShow, setImageShow] = useState(null)
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" })
  const [result, setResult] = useState([])
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [showModel, setShowModel] = useState(false);
  const [isLoading, setIsLoading] = useState(false)
  const [isLoader, setIsLoader] = useState(false)
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const defaultValues = {
    name: name,
    headSortCode: headSortCode,
    image: ''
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

  const toggleAddHeadDrawer = () => {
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
    setIsLoading(true)
    setValue("name", data.name);
    setValue("headSortCode", data.sort_code);
    setImageShow(data.image_path);
    setDialogTitle('Edit');
    setValue('image', data.image_path)
    toggleAddHeadDrawer();
    setId(data.id);

  }

  const deleteOnClickHandler = async (data: any) => {
    setId(data.id)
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
    formData.append("name", data.name)
    formData.append("sort_code", data.headSortCode)
    try {
      const data = await HEADS_ADD(formData);
      if (data.code === 200 || data.code === "200") {
        toggleAddHeadDrawer();
        toast.success(data.message);
        getAllApi(pagination);
        clearFormDataHandler();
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

  //////////////////////// GET API ////////////////////////

  const getAllApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await HEADS_GET_ALL(mbPagination);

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
    formData.append("image", data.image || "")
    formData.append("name", data.name)
    formData.append("sort_code", data.headSortCode)
    try {
      const data = await HEADS_EDIT(id, formData);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        toggleAddHeadDrawer();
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
      const data = await HEADS_DELETE(id);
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
      const data = await HEADS_STATUS(row.id);

      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        getAllApi(pagination)

      } else {
        toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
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
      value: 'name',
      headerName: 'value',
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
    {
      width: 100,
      value: 'sort_code',
      headerName: 'sort code',
      field: 'sort_code',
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

  const onsubmit = (data: any) => {
    if (dialogTitle === "Add") {
      addApi(data)
    } else {
      editApi(data)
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
          <CardHeader title='Head' action={
                        <HelpButton href="https://tcc-web-document.vercel.app/docs/product-managment/masters/head" />
          }></CardHeader>
          <Divider />
          <Box>
            <TCCTableHeader isButton value={searchFilter}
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
                toggleAddHeadDrawer()
                clearFormDataHandler()
              }}
              ButtonName='Add Head'
              permissions={permissions}

              infoButton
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
            iconTitle='Head'
          />
        </Card>
      </Grid>
      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={toggleAddHeadDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: '60%' } } }}
      >
        <DrawerHeader
          title={`${dialogTitle} Head`}
          onClick={() => {
            clearFormDataHandler()
            toggleAddHeadDrawer()
          }}
          tabBar
        />

        <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
          <form onSubmit={handleSubmit(onsubmit)}>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='name'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    disabled={isDisabledEdit}
                    autoFocus
                    size='small'
                    value={name}
                    label='Head Name'
                    onChange={(e: any) => setName(e.target.value)}
                    error={Boolean(errors.name)}
                    {...field}
                  />
                )}
              />
              {errors.name && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>

            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='headSortCode'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    disabled={isDisabledEdit}
                    autoFocus
                    size='small'
                    label='Sort Code'
                    value={headSortCode}
                    onChange={(e: any) => setHeadSortCode(e.target.value)}
                    error={Boolean(errors.headSortCode)}
                    {...field}
                  />
                )}
              />
              {errors.headSortCode && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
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
              <WebButton isLoading={isLoader} disabled={isDisabledEdit} variant='contained' sx={{ mr: 3 }} type="submit">

                {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

              </WebButton>
              <WebButton variant='outlined' fontColor='black' color='secondary' onClick={toggleAddHeadDrawer}>
                Cancel
              </WebButton>
            </Box>
          </form>
        </Box>
      </Drawer>
      <InfoSection
        onsubmit={onInfoSubmit}
        info_key={Info_Key.Head}
        drawerTitle="Head Info"
        drawerToggle={() => toggleEditorDrawer()}
        drawerACtion={editorDrawerAction} />
      <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={deleteApi} />
    </Grid>
  )
}


export default Head

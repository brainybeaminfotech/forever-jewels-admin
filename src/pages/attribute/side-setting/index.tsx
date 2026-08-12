
// ** MUI Imports
import { Divider, CardHeader, Grid, Card, Drawer, Button, FormControl, TextField, FormHelperText, Autocomplete, FormControlLabel, Switch } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import Box from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { toast } from 'react-hot-toast'
import { ADD_INFO, CONFIG_MASTER_DROPDOWN, GET_INFO, SETTING_STYLE_ADD, SETTING_STYLE_DELETE, SETTING_STYLE_EDIT, SETTING_STYLE_GET_ALL, SETTING_STYLE_STATUS, SIDE_SETTING_STYLE_ADD, SIDE_SETTING_STYLE_DELETE, SIDE_SETTING_STYLE_EDIT, SIDE_SETTING_STYLE_GET_ALL, SIDE_SETTING_STYLE_STATUS } from 'src/services/AdminServices'
import { appErrors, DEFAULT_STATUS_CODE_SUCCESS, FIELD_REQUIRED, IMAGE_FIELD_REQUIRED, SEARCH_DELAY_TIME } from 'src/AppConstants'
import DeleteDataModel from 'src/customComponents/delete-model'
import { createPagination } from 'src/utils/sharedFunction'
import { ICommonPagination } from 'src/data/interface'
import { Controller, useForm } from 'react-hook-form'
import InfoSection from 'src/@core/components/common/info-drawer/info-drawer'
import { imageMsg, Info_Key } from 'src/data/enum'
import SingleImageUpload from 'src/customComponents/Form-Elements/file-upload/single-image-upload'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import { usePermissions } from 'src/customComponents/IsDisabled'
import WebButton from 'src/componets/Button'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import { Label12SemiBold } from 'src/componets/typography'
import HelpButton from 'src/componets/HelpButton'
const SideSettingStyle = () => {

  let timer: any;
  const [searchFilter, setSearchFilter] = useState()
  const [drawerAction, setDrawerAction] = useState(false)
  const [editorDrawerAction, setEditorDrawerAction] = useState(false)
  const [settingStyle, setSettingStyle] = useState('')
  const [imageFile, setImageFile] = useState<string>()
  const [removeimage, setRemoveImage] = useState("0")
  const [settingStylePagination, setSettingStylePagination] = useState({ ...createPagination(), search_text: "" })
  const [settingStyleResult, setSettingStyleResult] = useState([])
  const [settingStyleId, setSettingStyleId] = useState('');
  const [imageShow, setImageShow] = useState("")
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [showModel, setShowModel] = useState(false);
  const [sortCode, setSortCode] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isLoader, setIsLoader] = useState(false)
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const defaultValues = {
    settingStyle: settingStyle,
    sortCode: sortCode,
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
  const toggleAddSettingStyleDrawer = () => {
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
    setDialogTitle('Edit');
    setIsLoading(true)
    setValue("settingStyle", data.name);
    setValue("sortCode", data.sort_code);
    setImageShow(data.image_path);
    setValue("image", data.image_path)
    toggleAddSettingStyleDrawer();
    setSettingStyleId(data.id);
  }

  const deleteOnClickHandler = async (data: any) => {

    setSettingStyleId(data.id)
    setShowModel(!showModel)
  }
  const clearFormDataHandler = () => {
    reset()
    setImageShow("")
  }

  /////////////////// ADD API ///////////////////////
  const sideSettingStyleAddApi = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    formData.append("image", data.image || "")
    formData.append("name", data.settingStyle)
    formData.append("sort_code", data.sortCode)
    try {
      const data = await SIDE_SETTING_STYLE_ADD(formData);
      if (data.code === 200 || data.code === "200") {
        toggleAddSettingStyleDrawer();
        toast.success(data.message);
        sideSettingStyleGetAllApi(settingStylePagination);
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

  const sideSettingStyleGetAllApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await SIDE_SETTING_STYLE_GET_ALL(mbPagination);
      if (data.code === 200 || data.code === "200") {
        setSettingStylePagination(data.data.pagination)
        setSettingStyleResult(data.data.result)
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
    sideSettingStyleGetAllApi({ ...settingStylePagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleOnPageChange = (page: number) => {
    sideSettingStyleGetAllApi({ ...settingStylePagination, current_page: page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    sideSettingStyleGetAllApi({ ...settingStylePagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })
  }
  const searchBusinessUser = async () => {
    sideSettingStyleGetAllApi({
      ...settingStylePagination,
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


  ////////////////////////// EDIT API //////////////////////////

  const sideSettingStyleEditApi = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    formData.append("image", imageFile || "")
    formData.append("name", data.settingStyle)
    formData.append("sort_code", data.sortCode)
    try {
      const data = await SIDE_SETTING_STYLE_EDIT(settingStyleId, formData);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        toggleAddSettingStyleDrawer();
        clearFormDataHandler();
        sideSettingStyleGetAllApi(settingStylePagination);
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

  ///////////////////// DELETE API ///////////////////////

  const toggleModel = (showdata: any) => {
    setShowModel(showdata)
  }

  const sideSettingStyleDeleteApi = async () => {
    try {
      const data = await SIDE_SETTING_STYLE_DELETE(settingStyleId);

      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setShowModel(!showModel);
        sideSettingStyleGetAllApi(settingStylePagination);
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

  //////////////////// STATUS API ///////////////////////

  const sideSettingStyleStatusApi = async (checked: boolean, row: any) => {
    try {
      const data = await SIDE_SETTING_STYLE_STATUS(row.id);

      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        sideSettingStyleGetAllApi(settingStylePagination)

      } else {
        return toast.error(data.message);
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
      deletedOnClick: deleteOnClickHandler,
    },
    {
      width: 100,
      headerName: 'image',
      field: 'image_path',
      avatars: 'avatars',
      value: 'image_path'
    },
    {
      width: 200,
      value: 'name',
      headerName: 'value',
      field: 'name',
      text: 'text'
    },
    {
      width: 200,
      value: 'slug',
      headerName: 'slug',
      field: 'slug',
      text: 'text'
    },
    {
      width: 150,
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
      width: 150,
      headerName: 'status',
      field: 'is_active',
      switch: 'switch',
      value: 'is_active',
      nameAction: permissions,
      SwitchonChange: sideSettingStyleStatusApi

    },

  ]

  const onSubmit = (data: any) => {
    if (dialogTitle === 'Add') {
      sideSettingStyleAddApi(data)
    } else {
      sideSettingStyleEditApi(data)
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
          <CardHeader title='Side Setting Style' action={
                        <HelpButton href="https://tcc-web-document.vercel.app/docs/product-managment/masters/side-setting" />
          }></CardHeader>
          <Divider />
          <Box>
            <TCCTableHeader isButton value={searchFilter}
              onChange={(e: any) => {
                setSearchFilter(e.target.value)
                if (e.target.value === "") {
                  sideSettingStyleGetAllApi({
                    ...settingStylePagination,
                    current_page: 1,
                    search_text: e.target.value,
                  });
                }
              }}
              toggle={() => {
                setDialogTitle('Add')
                setIsLoading(false)
                toggleAddSettingStyleDrawer()
                clearFormDataHandler()
              }}
              ButtonName='Add Side Setting Style'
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
            rows={settingStyleResult}
            handleSortChanges={handleChangeSortBy}
            pageSize={parseInt(settingStylePagination.per_page_rows.toString())}
            rowCount={settingStylePagination.total_items}
            page={settingStylePagination.current_page - 1}
            onPageChange={handleChangePerPageRows}
            iconTitle='Side Setting Style'
          />
        </Card>
      </Grid>
      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={toggleAddSettingStyleDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: '60%' } } }}
      >
        <DrawerHeader
          title={`${dialogTitle} Side Setting Style`}
          onClick={() => {
            clearFormDataHandler()
            toggleAddSettingStyleDrawer()
          }}
          tabBar
        />

        <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='settingStyle'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    disabled={isDisabledEdit}
                    autoFocus
                    size='small'
                    value={settingStyle}
                    label='Side Setting Style Name'
                    onChange={(e: any) => setSettingStyle(e.target.value)}
                    error={Boolean(errors.settingStyle)}
                    {...field}
                  />
                )}
              />
              {errors.settingStyle && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='sortCode'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    disabled={isDisabledEdit}
                    autoFocus
                    size='small'
                    label='Sort Code'
                    value={sortCode}
                    onChange={(e: any) => setSortCode(e.target.value)}
                    error={Boolean(errors.sortCode)}
                    {...field}
                  />
                )}
              />
              {errors.sortCode && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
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
                    onDrop={(file: any) => {
                      setImageFile(file)
                      field.onChange(file)
                    }}

                    disabled={isDisabledEdit}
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
              <WebButton isLoading={isLoader} variant='contained' sx={{ mr: 3 }} type="submit" disabled={isDisabledEdit}>
                {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}
              </WebButton>
              <WebButton variant='outlined' fontColor='black' color='secondary' onClick={toggleAddSettingStyleDrawer}>
                Cancel
              </WebButton>
            </Box>
          </form>
        </Box>
      </Drawer>
      <InfoSection
        onsubmit={onInfoSubmit}
        info_key={Info_Key.Side_setting}
        drawerTitle="Side Setting Info"
        drawerToggle={() => toggleEditorDrawer()}
        drawerACtion={editorDrawerAction} />
      <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={sideSettingStyleDeleteApi} />
    </Grid>
  )
}


export default SideSettingStyle

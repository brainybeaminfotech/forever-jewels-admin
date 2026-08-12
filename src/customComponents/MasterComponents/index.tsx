/* eslint-disable lines-around-comment */
// ** MUI Imports
import {
  Divider,
  CardHeader,
  Grid,
  Card,
  Drawer,
  Typography,
  Button,
  FormControl,
  TextField,
  FormHelperText,
  SelectChangeEvent,
  colors
} from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TableHeader from 'src/customComponents/data-table/header'
import DataTable from 'src/customComponents/data-table/table'
import Box from '@mui/material/Box'
import Editor from 'src/customComponents/Form-Elements/editor'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { toast } from 'react-hot-toast'
import { appErrors, SEARCH_DELAY_TIME, FIELD_REQUIRED, COLORS } from 'src/AppConstants'
import { createPagination } from 'src/utils/sharedFunction'
import { ICommonPagination } from 'src/data/interface'
import DeleteDataModel from 'src/customComponents/delete-model'
import { Controller, useForm } from 'react-hook-form'
import {
  ADD_MASTER,
  DELETE_MASTER,
  EDIT_MASTER,
  GET_ALL_MASTER,
  STATUS_UPDATE_MASTER
} from 'src/services/AdminServices'
import SelectDropDown from 'src/customComponents/Form-Elements/select'
import SingleImageUpload from '../Form-Elements/file-upload/single-image-upload'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import WebButton from 'src/componets/Button'
import TccInput from '../Form-Elements/inputField'
import { Label12SemiBold } from 'src/componets/typography'
import { imageMsg } from 'src/data/enum'
import HelpButton from 'src/componets/HelpButton'

const DOCS_URL_MAP: Record<string, string> = {
  'Fluorescence Intensity' : 'https://tcc-web-document.vercel.app/docs/product-managment/loose-diamonds/attributes/fluorescence/fluorescence-intensity',
  'Fluorescence Color': 'https://tcc-web-document.vercel.app/docs/product-managment/loose-diamonds/attributes/fluorescence/fluorescence-color',
  'Fancy Color': 'https://tcc-web-document.vercel.app/docs/product-managment/loose-diamonds/attributes/fancy-color/fancy-color-color',
  'Fancy Color Intensity': 'https://tcc-web-document.vercel.app/docs/product-managment/loose-diamonds/attributes/fancy-color/fancy-color-intensity',
  'Fancy Color Overtone': 'https://tcc-web-document.vercel.app/docs/product-managment/loose-diamonds/attributes/fancy-color/fancy-color-overtone',
  'Lab': 'https://tcc-web-document.vercel.app/docs/product-managment/loose-diamonds/attributes/lab/lab-name',
  'Availability': 'https://tcc-web-document.vercel.app/docs/product-managment/loose-diamonds/attributes/availability',
  'Polish': 'https://tcc-web-document.vercel.app/docs/product-managment/loose-diamonds/attributes/polish',
  'Symmetry': 'https://tcc-web-document.vercel.app/docs/product-managment/loose-diamonds/attributes/symmetry',
  'Growth Type': 'https://tcc-web-document.vercel.app/docs/product-managment/loose-diamonds/attributes/growth-type',
  'Country': 'https://tcc-web-document.vercel.app/docs/product-managment/loose-diamonds/attributes/country',
  'State': 'http://tcc-web-document.vercel.app/docs/product-managment/loose-diamonds/attributes/state',
  'City': 'https://tcc-web-document.vercel.app/docs/product-managment/loose-diamonds/attributes/city',
}
interface MasterComponent {
  Title: string
  EditorField?: boolean
  MasterType: string
  ColumnData: any
  AddImage?: boolean
  SortCodeField?: boolean
  DropDown?: boolean
  DropDownLabelName?: string
  link?: boolean
  id_parent?: boolean
  order?: boolean
  taxValue?: boolean
  showInfo?: boolean
}

const FormType = {
  add: "Add",
  edit: "Edit",
}

const MasterComponent = ({
  Title,
  EditorField,
  MasterType,
  ColumnData,
  AddImage,
  SortCodeField,
  DropDown,
  DropDownLabelName,
  link,
  id_parent,
  order,
  taxValue,
  showInfo = false,
}: MasterComponent) => {
  let timer: any

  // ----- State ----- //
  const [searchFilter, setSearchFilter] = useState('')
  const [showModel, setShowModel] = useState(false)
  const [drawerAction, setDrawerAction] = useState(false)
  const [editorDrawerAction, setEditorDrawerAction] = useState(false)
  const [dataValue, setDataValue] = useState('')
  const [dataName, setDataName] = useState('')
  const [dataId, setDataId] = useState('')
  const [dialogTitle, setDialogTitle] = useState<string>(FormType.add)
  const [getData, setGetData] = useState([])
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: '' })
  const [editerData, setEditerData] = useState('')
  const [imageFile, setImageFile] = useState('')
  const [removeimage, setRemoveImage] = useState('0')
  const [imageShow, setImageShow] = useState(undefined)
  const [categoryvalue, setCategoryValue] = useState<string>('')
  const [idParent, setIdParent] = useState<any>(null)
  const [options, setOptions] = useState([])
  const [datalink, setDataLink] = useState('')
  const [dataOrder, setDataOrder] = useState('')
  const [dataTaxValue, setDataTaxValue] = useState<any>('')
  const [parent, setParent] = useState([])
  const [apiErrorMessage, setApiErrorMessage] = useState<any>('')
  const [isLoading, setIsLoading] = useState(false)
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // ----- Hook ----- //
  const defaultValues = {
    dataValue: dataValue,
    dataName: dataName,
    datalink: datalink,
    dataOrder: dataOrder,
    dataTaxValue: dataTaxValue,
    image: ''
  }
  const {
    control,
    setValue,
    reset,
    handleSubmit,
    clearErrors,
    formState: { errors }
  } = useForm({
    defaultValues
  })

  // ----- useEffect ----- //

  useEffect(() => {
    if (dialogTitle === 'Add') {
      setImageShow(undefined)
    }
  }, [dialogTitle])

  useEffect(() => {
    clearErrors(['dataName', 'dataValue', 'dataOrder', 'dataTaxValue', 'datalink', 'image'])
    if (!drawerAction) {
      setRemoveImage("0")
    } else {
      setRemoveImage("1")
    }
  }, [drawerAction])


  // ----- Master GET API ----- //
  const getAllMasterDataApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await GET_ALL_MASTER(mbPagination, MasterType)

      if (data.code === 200 || data.code === '200') {
        setGetData(data.data.result)
        setParent(data.data.result.filter((t: any) => t.id_parent === null))
        setPagination(data.data.pagination)
        setImageShow(data.image_path)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  // ----- Master ADD API ----- //
  const addMasterApi = async (data: any) => {
    const formdata: any = new FormData()
    formdata.append('name', data?.dataName)
    formdata.append('master_type', MasterType)
    {
      SortCodeField === true && formdata.append('sort_code', data?.dataValue)
    }
    {
      order === true && formdata.append('order', data?.dataOrder)
    }
    {
      taxValue === true && formdata.append('value', data?.dataTaxValue)
    }
    {
      if (imageFile) {
        AddImage === true && formdata.append('image', imageFile || '')
      }
    }
    {
      DropDown == true && formdata.append('metal_master_id', categoryvalue)
    }
    {
      link == true && formdata.append('link', data?.datalink)
    }
    {
      id_parent == true && idParent !== null && formdata.append('id_parent', idParent)
    }

    try {
      const data = await ADD_MASTER(formdata)
      if (data.code === 200 || data.code === '200') {
        toggleAddDrawer()
        clearFormData()
        toast.success(data.message)
        getAllMasterDataApi(pagination)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      setApiErrorMessage(e?.data?.message)
    }

    return false
  }

  // ----- Master EDIT API ----- //
  const editMasterDataApi = async (data: any) => {
    const formdata: any = new FormData()
    formdata.append('name', data?.dataName)
    formdata.append('master_type', MasterType)
    {
      SortCodeField === true && formdata.append('sort_code', data?.dataValue)
    }
    {
      order === true && formdata.append('order', data?.dataOrder)
    }
    {
      taxValue === true && formdata.append('value', data?.dataTaxValue)
    }
    {
      if (imageFile) {
        AddImage === true && formdata.append('image', imageFile || '')
      }
    }
    {
      DropDown == true && formdata.append('metal_master_id', categoryvalue)
    }
    {
      link == true && formdata.append('link', data?.datalink)
    }
    {
      id_parent == true && idParent !== null && formdata.append('id_parent', idParent)
    }

    try {
      const data = await EDIT_MASTER(formdata, dataId)
      if (data.code === 200 || data.code === '200') {
        toggleAddDrawer()
        clearFormData()
        toast.success(data.message)
        getAllMasterDataApi(pagination)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      setApiErrorMessage(e?.data?.message)
    }

    return false
  }

  // ----- Master DELETE API ----- //
  const deleteMasterDataApi = async () => {
    try {
      const data = await DELETE_MASTER(dataId, MasterType)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        setShowModel(!showModel)
        getAllMasterDataApi(pagination)
      } else {
        setShowModel(!showModel)

        return toast.error(data.message)
      }
    } catch (error:any) {
      setShowModel(!showModel)
      
      return toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }

  // ----- Master STATUS API ----- //
  const activeStatusDataApi = async (checked: any, row: any) => {
    try {
      const data = await STATUS_UPDATE_MASTER(row.id, MasterType)
      if (data.code === 200 || data.code === '200') {
        toast.success('Successfully updated')
        getAllMasterDataApi(pagination)

        return true
      } else {
        return toast.error(data.message)
      }
    } catch (error) {
      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  // ----- Function ----- //
  const toggleAddDrawer = () => {
    setDrawerAction(!drawerAction)
  }

  const toggleEditorDrawer = () => setEditorDrawerAction(!editorDrawerAction)

  const handleChangePerPageRows = (perPageRows: any) => {
    getAllMasterDataApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getAllMasterDataApi({
      ...pagination,
      sort_by: orderSort == undefined ? 'id' : orderSort.map((t: any) => t.field),
      order_by: orderSort == undefined ? 'ASC' : orderSort.map((t: any) => t.sort)
    })
  }

  const searchBusinessUser = async () => {
    getAllMasterDataApi({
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

  const handleChange = (event: SelectChangeEvent) => {
    setCategoryValue(event.target.value as string)
  }

  const handleIdParentChange = (event: SelectChangeEvent) => {
    setIdParent(event.target.value ? event.target.value : null)
  }

  const clearFormData = () => {
    reset()
    setImageShow(undefined)
    setCategoryValue('')
    setIdParent(null)
    setApiErrorMessage('')
  }

  const editOnClickHandler = (data: any) => {
    setIsLoading(true)
    setValue('dataValue', data.sort_code)
    setValue('dataName', data.name)
    setValue('datalink', data.link)
    setValue('dataTaxValue', data.value)
    setDataId(data.id)
    setDataTaxValue(data.value)
    setDialogTitle(FormType.edit)
    setImageShow(data.image_path)
    setCategoryValue(data.id_metal)
    setIdParent(data.id_parent)
    setDataOrder(data?.order_by)
    setValue('dataOrder', data?.order_by === null ? '' : data?.order_by)
    toggleAddDrawer()
    setApiErrorMessage('')
  }

  const deleteOnclickHandler = (data: any) => {
    setDataId(data.id)
    setShowModel(!showModel)
  }

  const onsubmit = (data: any) => {
    if (dialogTitle === FormType.add) {
      if (AddImage && !imageFile) {
        setApiErrorMessage('Image is required')

        return
      }
      addMasterApi(data)
    } else if (dialogTitle === FormType.edit) {
      if (AddImage && !imageShow) {
        setApiErrorMessage('Image is required')

        return
      }
      editMasterDataApi(data)
    }
  }

  const handleImageURLs = (e: any) => {
    setImageFile(e)
  }
  const router = useRouter()
  const currentpath = router.pathname

  const permissions = GetPermissions(currentpath)
  // ----- column ----- //
  const column = [

    {
      width: 100,
      headerName: 'Action',
      field: 'action',
      edit: 'edit',
      deleted: 'deleted',
      sortable: false,
      editOnClick: editOnClickHandler,
      nameAction: permissions,
      deletedOnClick: deleteOnclickHandler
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
      SwitchonChange: activeStatusDataApi,
      nameAction: permissions,
    },
    ...ColumnData,

    ,


  ]

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title={Title} action={
            DOCS_URL_MAP[Title] ? <HelpButton href={DOCS_URL_MAP[Title]} /> : null
          } />
          <Divider />
          <Box>
            <TableHeader
              isButton
              permissions={permissions}
              value={searchFilter}
              onChange={(e: any) => {
                setSearchFilter(e.target.value)
                if (e.target.value === "") {
                  getAllMasterDataApi({
                    ...pagination,
                    current_page: 1,
                    search_text: e.target.value,
                  });
                }
              }}
              toggle={() => {
                setDialogTitle(FormType.add)
                setIsLoading(false)
                toggleAddDrawer()
                clearFormData()
              }}
              ButtonName={`Add ${Title}`}
              infoButton={showInfo}
              infotoggle={toggleEditorDrawer}
            />
          </Box>
          <DataTable
            column={column}
            rows={getData}
            handleSortChanges={handleChangeSortBy}
            pageSize={parseInt(pagination.per_page_rows.toString())}
            rowCount={pagination.total_items}
            page={pagination.current_page - 1}
            onPageChange={handleChangePerPageRows}
            iconTitle={Title}
          />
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
          title={`${dialogTitle} ${Title}`}
          onClick={() => {
            toggleAddDrawer()
            clearFormData()
          }}
          tabBar
        />
        <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
          <form onSubmit={handleSubmit(onsubmit)}>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='dataName'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    autoFocus
                    size='small'
                    value={dataName}
                    label={`${Title} Name`}
                    onChange={(e: any) => setDataName(e.target.value)}
                    error={Boolean(errors.dataName)}
                    {...field}
                  />
                )}
              />
              {errors.dataName && <FormHelperText sx={{ color: 'error.main' }}>{`${Title} name is required`}</FormHelperText>}
            </FormControl>
            {SortCodeField === true && (
              <FormControl fullWidth sx={{ mb: 4 }}>
                <Controller
                  name='dataValue'
                  control={control}
                  rules={{ required: true }}
                  render={({ field }: any) => (
                    <TccInput
                      fullWidth
                      autoFocus
                      size='small'
                      label={`${Title} Code`}
                      value={dataValue}
                      onChange={(e: any) => setDataValue(e.target.value)}
                      error={Boolean(errors.dataValue)}
                      {...field}
                    />
                  )}
                />
                {errors.dataValue && <FormHelperText sx={{ color: 'error.main' }}>{`${Title} code is required`}</FormHelperText>}
              </FormControl>
            )}

            {order === true && (
              <FormControl fullWidth sx={{ mb: 4 }}>
                <Controller
                  name='dataOrder'
                  control={control}
                  rules={{ required: true }}
                  render={({ field }: any) => (
                    <TccInput
                      autoFocus
                      size='small'
                      label={`${Title} Order`}
                      value={dataOrder}
                      onChange={(e: any) => setDataOrder(e.target.value)}
                      error={Boolean(errors.dataOrder)}
                      {...field}
                    />
                  )}
                />
                {errors.dataOrder && <FormHelperText sx={{ color: 'error.main' }}>{`${Title} order is required`}</FormHelperText>}
              </FormControl>
            )}

            {taxValue === true && (
              <FormControl fullWidth sx={{ mb: 4 }}>
                <Controller
                  name='dataTaxValue'
                  control={control}
                  rules={{ required: true }}
                  render={({ field }: any) => (
                    <TccInput
                      autoFocus
                      size='small'
                      label={`Tax Value`}
                      value={taxValue}
                      onChange={(e: any) => setDataTaxValue(e.target.value)}
                      error={Boolean(errors.dataTaxValue)}
                      {...field}
                    />
                  )}
                />
                {errors.dataTaxValue && <FormHelperText sx={{ color: 'error.main' }}>{` Tax value is required`}</FormHelperText>}
              </FormControl>
            )}

            {link === true && (
              <FormControl fullWidth sx={{ mb: 4 }}>
                <Controller
                  name='datalink'
                  control={control}
                  rules={{ required: true }}
                  render={({ field }: any) => (
                    <TccInput
                      autoFocus
                      size='small'
                      label={`${Title} Link`}
                      value={datalink}
                      onChange={(e: any) => setDataLink(e.target.value)}
                      error={Boolean(errors.datalink)}
                      {...field}
                    />
                  )}
                />
                {errors.datalink && <FormHelperText sx={{ color: 'error.main' }}>{`${Title} link is required`}</FormHelperText>}
              </FormControl>
            )}

            {DropDown === true && (
              <SelectDropDown
                sx={{ mb: 4 }}
                fullWidth
                inputLabel={DropDownLabelName}
                label={DropDownLabelName}
                value={categoryvalue}
                id='controlled-select'
                onChange={handleChange}
                title='name'
                Options={options}
              />
            )}

            {id_parent === true && (dialogTitle === FormType.add || idParent !== null) && (
              <SelectDropDown
                sx={{ mb: 4 }}
                fullWidth
                inputLabel={`Select ${Title}`}
                label={`Select ${Title}`}
                value={idParent}
                id='controlled-select'
                onChange={handleIdParentChange}
                title='name'
                Options={parent}
              />
            )}

            {AddImage && (
              <FormControl fullWidth sx={{ mb: 4 }}>
                <Label12SemiBold >
                  Upload Image <span style={{ color: 'red' }}> *</span>
                  <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                    ({`${imageMsg}: 100 x 100`})
                  </span>
                </Label12SemiBold>
                <Controller
                  name='image'
                  control={control}
                  rules={{ required: dialogTitle === FormType.add }}
                  render={({ field }) => (
                    <>
                      <SingleImageUpload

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
                    </>
                  )}
                />
              </FormControl>
            )}

            <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
              <WebButton variant='contained' sx={{ mr: 3 }} type='submit'>
                {dialogTitle === FormType.add ? 'SUBMIT' : 'EDIT'}
              </WebButton>
              <WebButton
                variant='outlined'
                fontColor={COLORS.black}
                onClick={() => {
                  toggleAddDrawer()
                  clearFormData()
                }}
              >
                Cancel
              </WebButton>
            </Box>
          </form>

          {apiErrorMessage !== null ? (
            <FormHelperText sx={{ color: 'error.main', paddingTop: '10px' }}>{apiErrorMessage}</FormHelperText>
          ) : (
            ''
          )}
        </Box>
      </Drawer>

      {EditorField && (
        <Drawer
          open={editorDrawerAction}
          anchor='right'
          variant='temporary'
          onClose={toggleEditorDrawer}
          ModalProps={{ keepMounted: true }}
          sx={{ '& .MuiDrawer-paper': { width: { xs: 800, sm: 800 } } }}
        >
          <DrawerHeader title={`Add ${Title} Info`} onClick={toggleEditorDrawer} />

          <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
            <form>
              <Editor getHtmlData={setEditerData} data={`<p></p>`} called={true} />

              <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
                <WebButton variant='contained' sx={{ mr: 3 }}>
                  Submit
                </WebButton>
                <WebButton variant='outlined' fontColor='black' color='secondary' onClick={toggleEditorDrawer}>
                  Cancel
                </WebButton>
              </Box>
            </form>
          </Box>
        </Drawer>
      )}

      <DeleteDataModel showModel={showModel} toggle={(show: any) => setShowModel(show)} onClick={deleteMasterDataApi} />
    </Grid>
  )
}

export default MasterComponent

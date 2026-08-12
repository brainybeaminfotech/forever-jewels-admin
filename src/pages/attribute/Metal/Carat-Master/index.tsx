import { Divider, CardHeader, Grid, Card, Drawer, FormControl, FormHelperText, SelectChangeEvent, FormControlLabel, Switch } from '@mui/material'
import { useContext, useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import Box from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { GOLD_KT_ADD, GOLD_KT_DELETE, GOLD_KT_EDIT, GOLD_KT_GET_ALL, GOLD_KT_MASTER, GOLD_KT_STATUS } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { appErrors, FIELD_REQUIRED, ONLY_POSITIVE_NUMBER_REGEX, SEARCH_DELAY_TIME } from 'src/AppConstants'
import DeleteDataModel from 'src/customComponents/delete-model'
import { createPagination } from 'src/utils/sharedFunction'
import { ICommonPagination } from 'src/data/interface'
import { Controller, useForm } from 'react-hook-form'
import TccSelect from 'src/customComponents/Form-Elements/select'
import * as yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'
import InfoSection from 'src/@core/components/common/info-drawer/info-drawer'
import { imageMsg, Info_Key } from 'src/data/enum'
import SingleImageUpload from 'src/customComponents/Form-Elements/file-upload/single-image-upload'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import { usePermissions } from 'src/customComponents/IsDisabled'
import WebButton from 'src/componets/Button'
import { CompanyInfoContext } from 'src/context/company_info'
import { Label12SemiBold } from 'src/componets/typography'
import HelpButton from 'src/componets/HelpButton'
const schema = yup.object().shape({
  goldKTName: yup.string()
    .matches(ONLY_POSITIVE_NUMBER_REGEX, 'The Metal karat must be a positive number')
    .required(`${FIELD_REQUIRED}`),
})

const GoldKT = () => {

  // ---- Hook ----
  const { companyInfo } = useContext(CompanyInfoContext)

  let timer: any;
  const [searchFilter, setSearchFilter] = useState()
  const [drawerAction, setDrawerAction] = useState(false)
  const [editorDrawerAction, setEditorDrawerAction] = useState(false)
  const [goldKTName, setGoldKTName] = useState('')
  const [categoryvalue, setCategoryValue] = useState<string>('')
  const [karatPer, setKaratPer] = useState<string>('')
  const [options, setOptions] = useState([])
  const [imageFile, setImageFile] = useState<string>()
  const [imageShow, setImageShow] = useState('')
  const [removeimage, setRemoveImage] = useState("0")
  const [goldKTpagination, setGoldKTPagination] = useState({ ...createPagination(), search_text: "" })
  const [goldKTresult, setGoldKTResult] = useState([])
  const [goldKTId, setGoldKTId] = useState('');
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [showModel, setShowModel] = useState(false);
  const [categoryValueError, setCategoryValueError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isDeletedImage, setIsDeletedImage] = useState("0")
  const [perError, setPerError] = useState<string>()
  const [isLoader, setIsLoader] = useState(false)
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const timerRef = useRef<NodeJS.Timeout | null>(null);


  const goldId: any = companyInfo?.web_setting?.metal_gold_id

  const defaultValues = {
    goldKTName: goldKTName,
  }
  const {
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: yupResolver(schema),
  })

  const handleChange = (event: SelectChangeEvent) => {
    setCategoryValue(event.target.value as string)
    if (event.target.value === '') {
      setCategoryValueError(`Please select metal`)
    } else {
      setCategoryValueError("")
    }
  }
  const toggleAddGoldKTDrawer = () => {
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
    setValue("goldKTName", data.name);
    setDialogTitle('Edit');
    setImageShow(data.image_path);
    setCategoryValue(data.id_metal);
    toggleAddGoldKTDrawer();
    setGoldKTId(data.id);
    setKaratPer(data.calculate_rate)
    if (data.image_path !== null) {
      setIsLoading(true)
    } else {
      setIsLoading(false)
    }
  }

  const deleteOnClickHandler = async (data: any) => {
    setGoldKTId(data.id)
    setShowModel(!showModel)
  }

  const clearFormDataHandler = () => {
    reset()
    setCategoryValue('')
    setImageShow('')
    setImageFile(undefined)
    setCategoryValueError("")
    setKaratPer("")
    setPerError("")
  }

  useEffect(() => {
    if (imageShow === null || imageShow === "") {
      setIsLoading(false)
    }
  }, [imageShow])

  useEffect(() => {
    if (imageFile?.length !== 0) {
      setIsDeletedImage("0")
    }
  }, [imageFile])

  /////////////////// ADD API ///////////////////////

  const addApi = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    formData.append("name", data.goldKTName)
    formData.append("image", imageFile || "")
    formData.append("metal_master_id", categoryvalue || "")
    formData.append("calculate_rate", karatPer || "")

    try {
      const data = await GOLD_KT_ADD(formData);
      if (data.code === 200 || data.code === "200") {
        toggleAddGoldKTDrawer();
        toast.success(data.message);
        clearFormDataHandler();
        getAllApi(goldKTpagination);
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
        position: "top-center"
      });
    } finally {
      setIsLoader(false)
    }

    return false;
  }

  //////////////////////// GET API ///////////////////////

  const getAllApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await GOLD_KT_GET_ALL(mbPagination);

      if (data.code === 200 || data.code === "200") {
        const newArray: any = []
        for (const item of data.data.result) {
          newArray.push({
            id: item?.id, id_metal: item?.id_metal, image_path: item?.image_path, is_active: item?.is_active, is_band: item?.is_band, is_bracelet: item?.is_bracelet,
            is_config: item?.is_config, is_earring: item?.is_earring, is_pendant: item?.is_pendant, is_three_stone: item?.is_three_stone,
            name: item?.name, slug: item?.slug, calculate_rate: (Number(item?.calculate_rate) * 100).toFixed(2)
          })
        }
        setGoldKTPagination(data.data.pagination)
        setGoldKTResult(newArray)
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
    getAllApi({ ...goldKTpagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getAllApi({ ...goldKTpagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })
  }

  const handleOnPageChange = (page: number) => {
    getAllApi({ ...goldKTpagination, current_page: page + 1 })
  }
  const searchBusinessUser = async () => {
    getAllApi({
      ...goldKTpagination,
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

  /////////////////////// EDIT API ///////////////////////

  const editApi = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    formData.append("image", imageFile || '')
    formData.append("name", data.goldKTName)
    formData.append("metal_master_id", categoryvalue)
    formData.append("image_delete", isDeletedImage)
    formData.append("calculate_rate", karatPer)
    try {
      const data = await GOLD_KT_EDIT(goldKTId, formData);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        toggleAddGoldKTDrawer();
        clearFormDataHandler();
        getAllApi(goldKTpagination);
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
        position: "top-center"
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

  const deleteApi = async () => {
    try {
      const data = await GOLD_KT_DELETE(goldKTId);

      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setShowModel(!showModel);
        getAllApi(goldKTpagination);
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

  const statusApi = async (checked: boolean, row: any) => {
    try {
      const data = await GOLD_KT_STATUS(row.id);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        getAllApi(goldKTpagination)
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
  }

  //////////////////// MASTER API ///////////////////////

  const masterApi = async () => {
    try {
      const data = await GOLD_KT_MASTER();
      setOptions(data.data.filter((item: any) => parseInt(item.id) === parseInt(goldId)))

      if (data.code === 200 || data.code === "200") {
        clearFormDataHandler();
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }

  useEffect(() => {
    masterApi()
  }, []);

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
      headerName: 'Carat',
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
      width: 200,
      value: 'calculate_rate',
      headerName: 'Gold Calculate Rate',
      field: 'calculate_rate',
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
    if (dialogTitle === 'Add') {
      if (!perError && !categoryValueError) {
        addApi(data)
      }
    } else {
      if (!perError && !categoryValueError) {
        editApi(data)
      }
    }
  }

  const handleOnclickSubmit = () => {
    if (categoryvalue === "") {
      setCategoryValueError(`Please select metal`)
    } else {
      setCategoryValueError('')
    }
  }

  const onInfoSubmit = (data: any) => {
    toggleEditorDrawer();
  }
  const { isDisabledAdd, isDisabledEdit, isDisabledView } = usePermissions(currentpath);

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='Karat Master' action={
              <HelpButton href="https://tcc-web-document.vercel.app/docs/product-managment/masters/metal-master/metal-karat" />
                    }></CardHeader>
          <Divider />
          <Box>
            <TCCTableHeader isButton value={searchFilter}
              onChange={(e: any) => {
                setSearchFilter(e.target.value)
                if (e.target.value === "") {
                  getAllApi({
                    ...goldKTpagination,
                    current_page: 1,
                    search_text: e.target.value,
                  });
                }
              }}
              toggle={() => {
                setDialogTitle('Add')
                setIsLoading(false)
                toggleAddGoldKTDrawer()
                clearFormDataHandler()
              }}
              ButtonName='Add Karat'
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
            rows={goldKTresult}
            handleSortChanges={handleChangeSortBy}
            pageSize={parseInt(goldKTpagination.per_page_rows.toString())}
            rowCount={goldKTpagination.total_items}
            page={goldKTpagination.current_page - 1}
            onPageChange={handleChangePerPageRows}
            iconTitle='Karat'
          />
        </Card>
      </Grid>
      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={toggleAddGoldKTDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: '60%' } } }}
      >
        <DrawerHeader
          title={`${dialogTitle} Karat`}
          onClick={() => {
            clearFormDataHandler()
            toggleAddGoldKTDrawer()
          }}
          tabBar
        />

        <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
          <form onSubmit={handleSubmit(onsubmit)}>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='goldKTName'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    autoFocus
                    disabled={isDisabledEdit}
                    size='small'
                    type='text'
                    value={goldKTName}
                    label='Karat'
                    onChange={(e: any) => setGoldKTName(e.target.value)}
                    error={Boolean(errors.goldKTName)}
                    {...field}
                  />
                )}
              />
              {errors.goldKTName && <FormHelperText sx={{ color: 'error.main' }}>{errors.goldKTName.message ? errors.goldKTName.message : FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            <TccSelect
              disabled={isDisabledEdit}
              sx={{ mb: 4 }}
              fullWidth
              inputLabel="Select Metal"
              label='Select Metal'
              value={categoryvalue}
              id='controlled-select'
              onChange={handleChange}
              title='name'
              Options={options}
              error={categoryValueError ? true : false}
            />
            {categoryValueError && <FormHelperText sx={{ color: 'error.main', mt: '-10px', mb: '10px' }}>{categoryValueError}</FormHelperText>}
            <TccInput
              disabled={isDisabledEdit}
              fullWidth
              sx={!perError && { mb: 4 }}
              value={karatPer}
              type='number'
              label='Gold Percentage'
              onChange={(e: any) => {
                setKaratPer(e.target.value)
                if (parseInt(e.target.value) > 100) {
                  setPerError('Gold percentage cannot be more than 100%. Please enter a valid gold percentage.')
                } else {
                  setPerError('')
                }
              }}
              error={perError ? true : false}
            />
            {perError && <FormHelperText sx={{ color: 'error.main', mb: 4 }}>{perError}</FormHelperText>}
            <Label12SemiBold>
              Upload Image <span style={{ color: 'red' }}> *</span>
              <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                ({`${imageMsg}: 500 x 500`})
              </span>
            </Label12SemiBold>
            <SingleImageUpload

              disabled={isDisabledEdit}
              onDrop={(file: any) => {
                setImageFile(file)
              }}
              setIsDeletedImage={setIsDeletedImage}
              setImageShow={setImageShow}
              imageFile={imageShow}
              error={undefined}
              required={false}
              isLoading={isLoading}
              removeimage={removeimage}
            />
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
              <WebButton isLoading={isLoader} disabled={isDisabledEdit} variant='contained' sx={{ mr: 3 }} type="submit" onClick={() => handleOnclickSubmit()}>

                {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

              </WebButton>
              <WebButton variant='outlined' fontColor='black' color='secondary' onClick={toggleAddGoldKTDrawer}>
                Cancel
              </WebButton>
            </Box>
          </form>
        </Box>
      </Drawer>
      <InfoSection
        onsubmit={onInfoSubmit}
        info_key={Info_Key.Metal_karat}
        drawerTitle="Metal Karat Info"
        drawerToggle={() => toggleEditorDrawer()}
        drawerACtion={editorDrawerAction} />
      <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={deleteApi} />
    </Grid>
  )
}


export default GoldKT

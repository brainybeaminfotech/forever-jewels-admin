// ** MUI Imports
import { Icon } from '@iconify/react'
import { Divider, CardHeader, Grid, Card, Drawer, Button, SelectChangeEvent, TextField, FormHelperText, TableContainer, Paper, Table, TableHead, TableRow, TableCell, TableBody, FormControlLabel, Switch, Autocomplete } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import Box from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { apiEndPoints, appErrors, decryptRequestData, FIELD_REQUIRED, SEARCH_DELAY_TIME } from 'src/AppConstants'
import { toast } from 'react-hot-toast'
import { ICommonDiamondGroupPagination } from 'src/data/interface'
import { createDiamondGroupPagination, exportHeadersToExcel, exportToExcel } from 'src/utils/sharedFunction'
import DeleteDataModel from 'src/customComponents/delete-model'
import { ADD_DIAMOND_GROUP_MASTER, ADD_PRODUCT_DROPDOWN_DIAMOND, ADD_PRODUCT_DROPDOWN_LIST, ADD_TYPE_DIAMOND_GROUP_MASTER, BULK_UPLOAD_DIAMOND_GROUP_MASTER, DELETE_DIAMOND_GROUP_MASTER, DIAMOND_GROUP_MASTER_PRODUCT_DOWNLOAD, EDIT_DIAMOND_GROUP_MASTER, GET_ALL_DIAMOND_GROUP_MASTER, GET_DIAMOND_GROUP_MASTER, SAMPLE_FILE_DOWNLOAD, STATUS_UPDATE_DIAMOND_GROUP_MASTER } from 'src/services/AdminServices'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import WebButton from 'src/componets/Button'
import axios from 'axios'
import { API_ENDPOINT } from 'src/AppConfig'
import ProcessLinearWithLabel from 'src/customComponents/progress-bar'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import TCCAutoComplete from 'src/customComponents/Form-Elements/auto-complete'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import { StoneType } from 'src/data/enum'
import { caratInputRegex, caratValidationRegex } from 'src/@core/utils/regex'
import { isEmptyOrZero } from 'src/componets/consts'
import HelpButton from 'src/componets/HelpButton'

const DiamondGroupMaster = () => {

  let timer: any;
  const [searchFilter, setSearchFilter] = useState()
  const [drawerAction, setDrawerAction] = useState(false)
  const [filterModal, setFilterModal] = useState(false)
  const [diamondMasterId, setDiamondMasterId] = useState()
  const [diamondGroupMasterPagination, setDiamondGroupMasterPagination] = useState<ICommonDiamondGroupPagination>({
    ...createDiamondGroupPagination(), stone: '', shape: '', color: '', clarity: '', max_price: '', min_price: '', carat: '', mm_size: '', cut: ''
  })
  const [diamondGroupMasterData, setDiamondGroupMasterData] = useState({
    stone: { id: null, name: "" }, shape: { id: null, name: "" }, color: { id: null, name: "" }, clarity: { id: null, name: "" }, max_price: { id: null, name: "" }, min_price: { id: null, name: "" }, carat: { id: null, name: "" }, mm_size: { id: null, value: "" }, cut: { id: null, value: "" }
  })

  const [diamondGroupMasterResult, setDiamondGroupMasterResult] = useState([])
  const [listdata, setListData] = useState({
    stoneList: [], shapeList: [],
    mmSizeList: [], cutsList: [],
    colorList: [], clarityList: [],
    seviveSizeList: [], caratSizeList: []
  })
  const [error, setError] = useState("");

  const [file, setFile] = useState<any>([])
  const [bulkErrorMessage, setBulkErrorMessage] = useState([])
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [showModel, setShowModel] = useState(false);
  const [disableFilter, setDisableFilter] = useState<boolean>()
  const [isLoader, setIsLoader] = useState(false)
  const [isLoadingNew, setIsLoadingNew] = useState(true)

  const [progress, setProgress] = useState(0)
  const [uploadReached, setUploadReached] = useState(false);
  const [uploadCompleted, setUploadCompleted] = useState(false);
  const [selectedData, setSelectedData] = useState<any[]>([])

  const accessToken = localStorage.getItem('tcc:accessToken')
  const router = useRouter()
  const currentPath = router.pathname

  const permissions = GetPermissions(currentPath)
  const type = 'DIAMOND_GROUP_MASTER'

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
    reset,
    watch,
    setError: setFormError,
    clearErrors
  } = useForm({
    defaultValues: {
      stoneId: '',
      shapeId: '',
      caratSizeID: '',
      colorId: '',
      clarityId: '',
      mmSizeId: '',
      cutsId: '',
      seviveSizeId: '',
      naturalRate: '',
      labGrownRate: '',
      minCaratRange: '',
      maxCaratRange: '',
      averageCaratRange: ''
    }
  })

  const toggleAddDiamondGroupMasterDrawer = () => {
    setDrawerAction(!drawerAction)

  }

  const toggleFilterModal = () => {
    setFilterModal(!filterModal)
    setDiamondGroupMasterData({ ...diamondGroupMasterData, stone: { id: null, name: '' }, shape: { id: null, name: '' }, color: { id: null, name: '' }, clarity: { id: null, name: '' }, carat: { id: null, name: '' }, mm_size: { id: null, value: '' }, cut: { id: null, value: '' } })
    setDiamondGroupMasterPagination({ ...diamondGroupMasterPagination, stone: '', shape: '', color: '', clarity: '', mm_size: '', max_price: '', min_price: '', carat: '', cut: '' })
  }

  useEffect(() => {
    if (diamondGroupMasterPagination.stone === '' && diamondGroupMasterPagination.shape === '' && diamondGroupMasterPagination.color === '' && diamondGroupMasterPagination.clarity === '' && diamondGroupMasterPagination.max_price === '' && diamondGroupMasterPagination.min_price === '' && diamondGroupMasterPagination.carat === '' && diamondGroupMasterPagination.mm_size === '' && diamondGroupMasterPagination.cut === '') {
      setDisableFilter(true)
    } else {
      setDisableFilter(false)
    }
  }, [diamondGroupMasterPagination])

  const editOnClickHandler = async (data: any) => {
    setDiamondMasterId(data.id);
    setValue('stoneId', data.id_stone)
    setValue('shapeId', data.id_shape)
    setValue('mmSizeId', data.id_mm_size)
    setValue('colorId', data.id_color)
    setValue('clarityId', data.id_clarity)
    setValue('cutsId', data.id_cuts)
    setValue('caratSizeID', data.id_carat)
    setValue('seviveSizeId', data.id_seive_size)
    setValue('labGrownRate', data.synthetic_rate)
    setValue('naturalRate', data.rate)
    setValue('averageCaratRange', data.average_carat)
    setValue('minCaratRange', data.min_carat_range)
    setValue('maxCaratRange', data.max_carat_range)
    setDialogTitle('Edit');
    toggleAddDiamondGroupMasterDrawer()
    clearErrors();
  }

  const deleteOnClickHandler = async (data: any) => {
    setDiamondMasterId(data.id)
    setShowModel(!showModel)
  }

  const clearFormDataHandler = () => {
    reset({
      stoneId: '',
      shapeId: '',
      mmSizeId: '',
      colorId: '',
      clarityId: '',
      cutsId: '',
      caratSizeID: '',
      averageCaratRange: '',
      naturalRate: '',
      labGrownRate: '',
      seviveSizeId: '',
      minCaratRange: '',
      maxCaratRange: ''
    })
  }

  //////////////////// DROPDOWN API ///////////////////////

  const getAllDropDownData = async () => {

    try {
      const data = await ADD_PRODUCT_DROPDOWN_DIAMOND();
      if (data.code === 200 || data.code === "200") {
        setListData(prevState => ({
          ...prevState,
          stoneList: data.data.stone,
          shapeList: data.data.stone_shape,
          colorList: data.data.stone_color,
          cutsList: data.data.stone_cut,
          clarityList: data.data.stone_clarity,
          mmSizeList: data.data.MM_Size,
          seviveSizeList: data.data.stone_seive,
          caratSizeList: data.data.carat_size
        }))
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  useEffect(() => {
    getAllDropDownData()
  }, [])

  /////////////////////// ADD API ///////////////////////

  const diamondMasterGroupAddApi = async (data: any) => {
    setIsLoader(true)
    if (data?.stoneId && data?.shapeId && (data?.naturalRate || data?.labGrownRate)) {
      const selectStone: any = listdata?.stoneList?.find((item: any) => item.id === data?.stoneId)
      const payload = {
        "id_stone": data?.stoneId ? data?.stoneId : null,
        "id_shape": data?.shapeId ? data?.shapeId : null,
        "id_mm_size": data?.mmSizeId != "" ? data?.mmSizeId : null,
        "id_color": selectStone?.is_diamond === StoneType?.Diamond ? (data?.colorId != "" ? data?.colorId : null) : null,
        "id_clarity": selectStone?.is_diamond === StoneType?.Diamond ? (data?.clarityId != "" ? data?.clarityId : null) : null,
        "id_cuts": data?.cutsId != "" ? data?.cutsId : null,
        "id_seive_size": data?.seviveSizeId != "" ? data?.seviveSizeId : null,
        "id_carat": data?.caratSizeID != "" ? data?.caratSizeID : null,
        "rate": data?.naturalRate != "" ? data?.naturalRate : null,
        "synthetic_rate": data?.labGrownRate != "" ? data?.labGrownRate : null,
        "min_carat_range": data?.minCaratRange ? data?.minCaratRange : null,
        "max_carat_range": data?.maxCaratRange ? data?.maxCaratRange : null,
        "average_carat": data?.averageCaratRange ?? null
      };

      try {
        const data = await ADD_DIAMOND_GROUP_MASTER(payload);
        if (data.code === 200 || data.code === "200") {
          toggleAddDiamondGroupMasterDrawer();
          toast.success(data.message);
          clearFormDataHandler();
          getDiamondGroupMasterAPI(diamondGroupMasterPagination);
        } else {
          return toast.error(data?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }
      } catch (e: any) {
        toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
          position: "top-right"
        });
      } finally {
        setIsLoader(false)
      }
    }

    return false;
  }

  /////////////////////// GET API ///////////////////////

  const getDiamondGroupMasterAPI = async (mbPagination: ICommonDiamondGroupPagination) => {
    try {
      const data = await GET_DIAMOND_GROUP_MASTER(mbPagination);
      if (data.code === 200 || data.code === "200") {
        setDiamondGroupMasterPagination({ ...mbPagination, total_items: data.data.pagination.total_items, total_pages: data.data.pagination.total_pages, current_page: data.data.pagination.current_page })
        setDiamondGroupMasterResult(data.data.result)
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
    setDiamondGroupMasterPagination({ ...diamondGroupMasterPagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
    getDiamondGroupMasterAPI({
      ...diamondGroupMasterPagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1
    })
  }

  const handleChangeSortBy = (orderSort: any) => {
    setDiamondGroupMasterPagination({ ...diamondGroupMasterPagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })

    getDiamondGroupMasterAPI({
      ...diamondGroupMasterPagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort)
    })
  }

  /////////////////////// EDIT API ///////////////////////

  const diamondGroupMasterEditApi = async (data: any) => {
    setIsLoader(true)
    const payload = {
      "id_stone": data?.stoneId && data?.stoneId,
      "id_shape": data?.shapeId && data?.shapeId,
      "id_mm_size": data?.mmSizeId != "" ? data?.mmSizeId : null,
       "id_color": selectStone?.is_diamond === StoneType?.Diamond ? (data?.colorId != "" ? data?.colorId : null) : null,
        "id_clarity": selectStone?.is_diamond === StoneType?.Diamond ? (data?.clarityId != "" ? data?.clarityId : null) : null,
        "id_cuts": data?.cutsId != "" ? data?.cutsId : null,
      "id_seive_size": data?.seviveSizeId != "" ? data?.seviveSizeId : null,
      "id_carat": data?.caratSizeID != "" ? data?.caratSizeID : null,
      "rate": data?.naturalRate != "" ? data?.naturalRate : null,
      "synthetic_rate": data?.labGrownRate != "" ? data?.labGrownRate : null,
      "min_carat_range": data?.minCaratRange ? data?.minCaratRange : null,
      "max_carat_range": data?.maxCaratRange ? data?.maxCaratRange : null,
      "average_carat": data?.averageCaratRange ?? null
    };
    try {
      const data = await EDIT_DIAMOND_GROUP_MASTER(diamondMasterId, payload);
      if (data?.code === 200 || data?.code === "200") {
        toast.success(data?.message);
        toggleAddDiamondGroupMasterDrawer();
        clearFormDataHandler();
        getDiamondGroupMasterAPI(diamondGroupMasterPagination);
      } else {
        return toast.error(data?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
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

  /////////////////////// DELETE  API ///////////////////////

  const toggleModel = (showdata: any) => {
    setShowModel(showdata)
  }

  const diamondGroupMasterDeleteApi = async () => {
    try {
      const data = await DELETE_DIAMOND_GROUP_MASTER(diamondMasterId);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setShowModel(!showModel);
        getDiamondGroupMasterAPI(diamondGroupMasterPagination);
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

  const diamondGroupMasterStatusApi = async (checked: boolean, row: any) => {
    try {
      const data = await STATUS_UPDATE_DIAMOND_GROUP_MASTER(row.id);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        getDiamondGroupMasterAPI(diamondGroupMasterPagination);
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
  }

  useEffect(() => {
    let timer: any;

    if (uploadReached && !uploadCompleted) {
      timer = setTimeout(() => {
        setError('Upload failed at 99%. Please try again.');
      }, 5000);
    }

    return () => clearTimeout(timer);
  }, [uploadReached, uploadCompleted]);

  /////////////////////// BULK UPLOAD API ///////////////////////
  let uploadTimeout: any;
  const bulkUploadApi = async () => {
    setIsLoader(true)
    const formData: any = new FormData()
    formData.append("diamond_csv", file || "")
    axios.post(`${API_ENDPOINT}${apiEndPoints.BULK_UPLOAD_DIAMOND_GROUP_MASTER}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        'Authorization': accessToken,
      },
      onUploadProgress: (progressEvent: any) => {
        if (progressEvent.total) {
          const percent: any = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          if (percent === 100) {
            setProgress(99);
            uploadTimeout = setTimeout(() => {
              setUploadReached(true);
            }, 10000);
          } else {
            setProgress(percent);
            setError("");
          }
        }
      },
    })
      .then((response: any) => {
        const responseData = process.env.NEXT_PUBLIC_SECURE_COMMUNICATION === 'true'
          ? decryptRequestData(response?.data)
          : response?.data;

        if (responseData?.code === 200 || responseData?.code === '200') {
          setUploadCompleted(true);
          setError("");
          setProgress(100)
          setTimeout(() => {
            setFile([])
            setProgress(0)
          }, 1000)
          setBulkErrorMessage([])
          toast.success(responseData.message);
        }
      })
      .catch((e: any) => {
        const errorData = process.env.NEXT_PUBLIC_SECURE_COMMUNICATION === 'true'
          ? decryptRequestData(e?.response?.data)
          : e?.response?.data;

        if (errorData?.code === '422' || errorData?.code === 422) {
          setFile([])
          setProgress(99)
          setError(`Upload failed at 99%. Please try again.`);
          toast.error(errorData?.message);
          setBulkErrorMessage(errorData?.data)
        } else {
          setFile([])
          setError("");
          setProgress(0)
          toast.error(e?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
          setBulkErrorMessage(errorData?.data)
        }
      })
      .finally(() => {
        setIsLoader(false)
      })

    return false;
  }

  const column = [
    {
      width: 100,
      headerName: 'Action',
      field: 'action',
      edit: "edit",
      editOnClick: editOnClickHandler,
      deleted: 'deleted',

      deletedOnClick: deleteOnClickHandler,

    },
    {
      width: 100,
      value: 'diamond',
      headerName: 'Stone',
      field: 'diamond',
      text: 'text'
    },
    {
      width: 100,
      value: 'diamond_shape',
      headerName: 'Shape',
      field: 'diamond_shape',
      text: 'text'
    },
    {
      width: 100,
      value: 'diamond_carat',
      headerName: 'Carat Size',
      field: 'diamond_carat',
      text: 'text'
    },
    {
      width: 100,
      value: 'diamond_mm_size',
      headerName: 'MM Size',
      field: 'diamond_mm_size',
      text: 'text'
    },
    {
      width: 100,
      value: 'diamond_color',
      headerName: 'Color',
      field: 'diamond_color',
      text: 'text'
    },
    {
      width: 100,
      value: 'diamond_clarity',
      headerName: 'Clarity',
      field: 'diamond_clarity',
      text: 'text'
    },
    {
      width: 100,
      value: 'diamond_cuts',
      headerName: 'Cut',
      field: 'diamond_cuts',
      text: 'text'
    },
    {
      width: 100,
      value: 'rate',
      headerName: 'Natural Stone Price',
      field: 'rate',
      text: 'text'
    },
    {
      width: 100,
      value: 'synthetic_rate',
      headerName: 'Lab Grown Stone Price',
      field: 'synthetic_rate',
      text: 'text'
    },
    {
      width: 100,
      value: 'min_carat_range',
      headerName: 'min carat range',
      field: 'min_carat_range',
      text: 'text'
    },
    {
      width: 100,
      value: 'max_carat_range',
      headerName: 'max carat range',
      field: 'max_carat_range',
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
      SwitchonChange: diamondGroupMasterStatusApi
    },

  ]

  // Form submit handler
  const onsubmit = handleSubmit((data) => {
    if (dialogTitle === "Add") {
      diamondMasterGroupAddApi(data)
    } else {
      diamondGroupMasterEditApi(data)
    }
  })

  const onButtonClick = async () => {
    try {
      const response = await SAMPLE_FILE_DOWNLOAD(type);

      if (!response || (response.code !== 200 && response.code !== '200')) {
        throw new Error("Failed to fetch the file");
      }

      const headers = await response.data;

      if (Array.isArray(headers) && headers.length > 0) {
        exportHeadersToExcel(headers, "Sample_DiamondGroup");
      } else {
        throw new Error("Invalid or empty headers");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to download sample file");
    }
  };

  const clearFilter = async () => {
    setDiamondGroupMasterData({ ...diamondGroupMasterData, stone: { id: null, name: '' }, shape: { id: null, name: '' }, color: { id: null, name: '' }, clarity: { id: null, name: '' }, carat: { id: null, name: '' }, mm_size: { id: null, value: '' }, cut: { id: null, value: '' } })

    setDiamondGroupMasterPagination({ ...diamondGroupMasterPagination, stone: '', shape: '', color: '', clarity: '', max_price: '', cut: '', min_price: '', carat: '', current_page: 1, mm_size: '' })
    await getDiamondGroupMasterAPI({
      ...diamondGroupMasterPagination, stone: '', shape: '', color: '', clarity: '', max_price: '', cut: '', min_price: '', carat: '', current_page: 1, mm_size: ''
    })
  }

  const handleExportClick = async () => {
    try {
      const data = await GET_ALL_DIAMOND_GROUP_MASTER()
      if (data.code === 200 || data.code === "200") {
        const exportData = data?.data.map((t: any) => {
          return {
            stone: t?.diamond ?? '',
            shape: t?.diamond_shape ?? '',
            seive_size: t?.diamond_seive_size ?? '',
            mm_size: t?.diamond_mm_size ?? '',
            carat: t?.diamond_carat ?? '',
            min_carat_range: t?.min_carat_range ?? '',
            max_carat_range: t?.max_carat_range ?? '',
            average_carat: t?.average_carat ?? '',
            color: t?.diamond_color ?? '',
            clarity: t?.diamond_clarity ?? '',
            cuts: t?.diamond_cuts ?? '',
            natural_rate: t?.rate ?? '',
            synthetic_rate: t?.synthetic_rate ?? '',
          }
        })

        exportToExcel(exportData, "Diamond_Group_master")
      }
    } catch (error) {
      toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      throw error
    }
  }

  const onChangeUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFile(file);
    }

    // Reset input so the same file can be selected again
    event.target.value = '';
    setError('');
    setProgress(0);
  };

  const selectStone: any = listdata?.stoneList?.find((item: any) => item.id === watch("stoneId"))

  useEffect(() => {
    if (selectStone?.is_diamond === StoneType?.Diamond) {
      clearErrors('cutsId');
    } else if (selectStone?.is_diamond === StoneType?.Gemstone) {
      clearErrors('colorId');
      clearErrors('clarityId');
    }
  }, [selectStone, watch('colorId'), watch('clarityId'), watch('cutsId'), watch('mmSizeId')])

  useEffect(() => {
    if (watch("naturalRate") || watch("labGrownRate")) {
      clearErrors("naturalRate");
      clearErrors("labGrownRate");
    }
  }, [watch("naturalRate"), watch("labGrownRate")])

  const selectedDataIds = selectedData?.map((t: any) => t.id) ?? [];

  const handleDownloadExcel = async () => {
    try {
      const data = await DIAMOND_GROUP_MASTER_PRODUCT_DOWNLOAD(selectedDataIds, 1)
      if (data.code === 200 || data.code === "200") {
        toast.success(data?.message);
      }
    } catch (error:any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  return (
    <Grid container spacing={6}>
      {bulkErrorMessage != null && bulkErrorMessage.length > 0 ? (
        <Grid item xs={12} sm={12}>
          <TableContainer component={Paper} sx={{ maxHeight: 350 }}>
            <Table stickyHeader aria-label='sticky table'>
              <TableHead>
                <TableRow>
                  <TableCell align='center'>Row Id</TableCell>
                  <TableCell align='center'>Error Message</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {bulkErrorMessage &&
                  bulkErrorMessage.map((t: any, index: any) => (
                    <TableRow key={'ERR_' + index}>
                      <TableCell align='center'>{t.row_id}</TableCell>
                      <TableCell align='center'>{t.error_message}</TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Grid>
      ) : (
        <></>
      )}

      <Grid item xs={12}>
        <Card>
          <CardHeader title='Diamond Group Master' action={
                        <HelpButton href="https://tcc-web-document.vercel.app/docs/product-managment/masters/diamond-group-master" />
          }></CardHeader>
          <Divider />
          <Box sx={{ display: 'flex', justifyContent: 'end', mt: 3 }}>
            <WebButton
              startIcon={<Icon icon='material-symbols:download' fontSize='1.125rem' />}
              variant='contained'
              sx={{ '& svg': { mr: 2 }, mr: 4 }}
              onClick={onButtonClick}
            >
              Download
            </WebButton>
          </Box>
          <Box style={{ display: 'flex', justifyContent: 'end' }}>
            <TCCTableHeader
              importButton
              buttonLabel='Add Diamond Group Master'
              value={searchFilter}
              onChange={(e: any) => setSearchFilter(e.target.value)}
              onChangeUpload={onChangeUpload}
              uploadFileName={file?.name}
              uploadOnClick={bulkUploadApi}
              exportButton={true}
              exportClick={handleExportClick}
              permissions={permissions}
              toggle={() => {
                setDialogTitle('Add')
                clearFormDataHandler()
                toggleAddDiamondGroupMasterDrawer()
              }}
              ButtonName='Add Diamond Group Master'
            />
          </Box>
          <Box style={{ marginTop: '-40px', marginLeft: '20px', cursor: 'pointer' }}>
            <Icon icon='material-symbols:filter-alt-outline' fontSize='1.75rem' onClick={() => toggleFilterModal()} />
          </Box>
          <Box px={5} my={10}>
            {progress > 0 && <ProcessLinearWithLabel value={progress} error={error} />}
            {error && <p style={{ color: 'red' }}>{error}</p>}
            {progress === 100 && !error && (
              <p style={{ color: '#28c76F' }}>
                Uploaded. Waiting for server<span className='file-uploaded-dots'></span>
              </p>
            )}
          </Box>
          {filterModal && (
            <Grid container spacing={2} justifyContent={'center'} my={6} alignItems={'center'}>
              <Grid item xs={1.3}>
                <InputFieldWrapper label='Stone' position={'absolute'}>
                  <TCCAutoComplete
                    fullWidth
                    value={diamondGroupMasterData.stone}
                    onChange={(event: any, newValue: any) => {
                      setDiamondGroupMasterPagination(prevState => ({
                        ...prevState,
                        stone: newValue?.id
                      }))
                      setDiamondGroupMasterData(prevState => ({
                        ...prevState,
                        stone: newValue
                      }))
                    }}
                    getOptionLabel={(option: any) => option.name}
                    id='controllable-states-demo'
                    size='small'
                    options={listdata?.stoneList}
                    renderInput={(params: any) => <TccInput {...params} label='Stone' />}
                  />
                </InputFieldWrapper>
              </Grid>
              <Grid item xs={1.3}>
                <InputFieldWrapper label='Shape'>
                  <TCCAutoComplete
                    fullWidth
                    value={diamondGroupMasterData.shape}
                    onChange={(event: any, newValue: any) => {
                      setDiamondGroupMasterPagination(prevState => ({
                        ...prevState,
                        shape: newValue?.id
                      }))
                      setDiamondGroupMasterData(prevState => ({
                        ...prevState,
                        shape: newValue
                      }))
                    }}
                    getOptionLabel={(option: any) => option.name}
                    id='controllable-states-demo'
                    options={listdata?.shapeList}
                    size='small'
                    renderInput={(params: any) => <TccInput {...params} label='Shape' />}
                  />
                </InputFieldWrapper>
              </Grid>
              <Grid item xs={1.3}>
                <InputFieldWrapper label='Carat Size'>
                  <TCCAutoComplete
                    fullWidth
                    value={diamondGroupMasterData.carat}
                    onChange={(event: any, newValue: any) => {
                      setDiamondGroupMasterPagination(prevState => ({
                        ...prevState,
                        carat: newValue?.id
                      }))
                      setDiamondGroupMasterData(prevState => ({
                        ...prevState,
                        carat: newValue
                      }))
                    }}
                    getOptionLabel={(option: any) => option.name}
                    id='controllable-states-demo'
                    options={listdata?.caratSizeList}
                    size='small'
                    renderInput={(params: any) => <TccInput {...params} label='Carat' />}
                  />
                </InputFieldWrapper>
              </Grid>
              <Grid item xs={1.3}>
                <InputFieldWrapper label='MM Size'>
                  <TCCAutoComplete
                    fullWidth
                    value={diamondGroupMasterData.mm_size}
                    onChange={(event: any, newValue: any) => {
                      setDiamondGroupMasterPagination(prevState => ({
                        ...prevState,
                        mm_size: newValue?.id
                      }))
                      setDiamondGroupMasterData(prevState => ({
                        ...prevState,
                        mm_size: newValue
                      }))
                    }}
                    getOptionLabel={(option: any) => option.value}
                    id='controllable-states-demo'
                    options={listdata?.mmSizeList}
                    size='small'
                    renderInput={(params: any) => <TccInput {...params} label='MM Size' />}
                  />
                </InputFieldWrapper>
              </Grid>
              <Grid item xs={1.3}>
                <InputFieldWrapper label='Color'>
                  <TCCAutoComplete
                    fullWidth
                    value={diamondGroupMasterData.color}
                    onChange={(event: any, newValue: any) => {
                      setDiamondGroupMasterPagination(prevState => ({
                        ...prevState,
                        color: newValue?.id
                      }))
                      setDiamondGroupMasterData(prevState => ({
                        ...prevState,
                        color: newValue
                      }))
                    }}
                    getOptionLabel={(option: any) => option.name}
                    id='controllable-states-demo'
                    options={listdata?.colorList}
                    size='small'
                    renderInput={(params: any) => <TccInput {...params} label='Color' />}
                  />
                </InputFieldWrapper>
              </Grid>
              <Grid item xs={1.3}>
                <InputFieldWrapper label='Clarity'>
                  <TCCAutoComplete
                    fullWidth
                    value={diamondGroupMasterData.clarity}
                    onChange={(event: any, newValue: any) => {
                      setDiamondGroupMasterPagination(prevState => ({
                        ...prevState,
                        clarity: newValue?.id
                      }))
                      setDiamondGroupMasterData(prevState => ({
                        ...prevState,
                        clarity: newValue
                      }))
                    }}
                    getOptionLabel={(option: any) => option.name}
                    id='controllable-states-demo'
                    options={listdata?.clarityList}
                    size='small'
                    renderInput={(params: any) => <TccInput {...params} label='Clarity' />}
                  />
                </InputFieldWrapper>
              </Grid>
              <Grid item xs={1.3}>
                <InputFieldWrapper label='Cut'>
                  <TCCAutoComplete
                    fullWidth
                    value={diamondGroupMasterData.cut}
                    onChange={(event: any, newValue: any) => {
                      setDiamondGroupMasterPagination(prevState => ({
                        ...prevState,
                        cut: newValue?.id
                      }))
                      setDiamondGroupMasterData(prevState => ({
                        ...prevState,
                        cut: newValue
                      }))
                    }}
                    getOptionLabel={(option: any) => option.value}
                    id='controllable-states-demo'
                    options={listdata?.cutsList}
                    size='small'
                    renderInput={(params: any) => <TccInput {...params} label='' />}
                  />
                </InputFieldWrapper>
              </Grid>
              <Grid item xs={1.3}>
                <WebButton
                  sx={{ height: '38px', width: '100%', marginTop: '19px' }}
                  variant='contained'
                  onClick={async () => {
                    setDiamondGroupMasterPagination({ ...diamondGroupMasterPagination, current_page: 1 })
                    await getDiamondGroupMasterAPI({ ...diamondGroupMasterPagination, current_page: 1 })
                  }}
                  disabled={disableFilter === true ? true : false}
                >
                  Filter
                </WebButton>
              </Grid>
              <Grid item xs={1.3}>
                <WebButton
                  sx={{ height: '38px', width: '100%', marginTop: '19px' }}
                  variant='outlined'
                  fontColor='black'
                  color='secondary'
                  onClick={clearFilter}
                >
                  clear
                </WebButton>
              </Grid>
            </Grid>
          )}
          <Box sx={{ width: '100%' }}>
            {selectedData?.length > 0 && (
              <Box sx={{ display: 'flex', gap: '1rem', alignItems: 'center', mx: 4, mb: 4 }}>
                <WebButton
                  variant='outlined'
                  startIcon={<Icon icon='material-symbols:mail-outline' fontSize='1.125rem' />}
                  size='medium'
                  fontColor='black'
                  onClick={() => {handleDownloadExcel()}}
                  color='primary'
                >
                    {`Export Products`}
                </WebButton>
              </Box>
            )}
            <TccDataTable
              isLoading={isLoadingNew}
              column={column}
              rows={diamondGroupMasterResult}
              handleSortChanges={handleChangeSortBy}
              pageSize={diamondGroupMasterPagination.per_page_rows}
              rowCount={diamondGroupMasterPagination.total_items}
              page={(diamondGroupMasterPagination.current_page || 1) - 1}
              onPageChange={handleChangePerPageRows}
              iconTitle='Diamond Group Master'
              checkboxSelection={true}
              onRowSelect={(data: any) => {
                setSelectedData(data)
              }}
            />
          </Box>
        </Card>
      </Grid>

      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={toggleAddDiamondGroupMasterDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: '60%' } } }}
      >
        <DrawerHeader
          title={`${dialogTitle} Diamond Group Master`}
          onClick={() => {
            clearFormDataHandler()
            toggleAddDiamondGroupMasterDrawer()
          }}
          tabBar
        />

        <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
          {/* Select Stone */}
          <InputFieldWrapper label='Select Stone'>
            <Controller
              name='stoneId'
              control={control}
              rules={{ required: 'Stone is required' }}
              render={({ field }) => (
                <TCCAutoComplete
                  {...field}
                  fullWidth
                  sx={{ mb: 4 }}
                  size='small'
                  id='controllable-states-demo'
                  options={listdata.stoneList}
                  getOptionLabel={(option: any) => option?.name || ''}
                  value={listdata.stoneList.find((item: any) => item.id === field.value) || null}
                  onChange={(_event: any, newValue: any) => field.onChange(newValue?.id || '')}
                  error={!!errors.stoneId}
                  renderInput={(params: any) => <TextField {...params} error={!!errors.stoneId} />}
                />
              )}
            />
            {errors.stoneId && (
              <FormHelperText sx={{ color: 'error.main', mt: '-10px', mb: '10px' }}>
                {errors.stoneId.message}
              </FormHelperText>
            )}
          </InputFieldWrapper>

          {/* Select Shape */}
          <InputFieldWrapper label='Select Shape'>
            <Controller
              name='shapeId'
              control={control}
              rules={{ required: 'Shape is required' }}
              render={({ field }) => (
                <TCCAutoComplete
                  {...field}
                  fullWidth
                  sx={{ mb: 4 }}
                  size='small'
                  id='controllable-states-demo'
                  options={listdata.shapeList}
                  getOptionLabel={(option: any) => option?.name || ''}
                  value={listdata.shapeList.find((item: any) => item.id === field.value) || null}
                  onChange={(_event: any, newValue: any) => field.onChange(newValue?.id || '')}
                  error={!!errors.shapeId}
                  renderInput={(params: any) => <TextField {...params} error={!!errors.shapeId} />}
                />
              )}
            />
            {errors.shapeId && (
              <FormHelperText sx={{ color: 'error.main', mt: '-10px', mb: '10px' }}>
                {errors.shapeId.message}
              </FormHelperText>
            )}
          </InputFieldWrapper>

          {/* Select Carat Size */}
          <InputFieldWrapper label='Select Carat Size'>
            <Controller
              name='caratSizeID'
              control={control}
              rules={{ required: 'Carat Size is required' }}
              render={({ field }) => (
                <TCCAutoComplete
                  {...field}
                  fullWidth
                  sx={{ mb: 4 }}
                  size='small'
                  id='controllable-states-demo'
                  options={listdata?.caratSizeList}
                  getOptionLabel={(option: any) => option?.name || ''}
                  value={listdata?.caratSizeList.find((item: any) => item.id === field.value) || null}
                  onChange={(_event: any, newValue: any) => field.onChange(newValue?.id || '')}
                  error={!!errors.caratSizeID}
                  renderInput={(params: any) => <TextField {...params} error={!!errors.caratSizeID} />}
                />
              )}
            />
            {errors.caratSizeID && (
              <FormHelperText sx={{ color: 'error.main', mt: '-10px', mb: '10px' }}>
                {errors.caratSizeID.message}
              </FormHelperText>
            )}
          </InputFieldWrapper>

          {/* Select MM Size */}
          <InputFieldWrapper label='Select MM Size'>
            <Controller
              name='mmSizeId'
              control={control}
              rules={{required:false}}
              render={({ field }) => (
                <TCCAutoComplete
                  {...field}
                  fullWidth
                  sx={{ mb: 4 }}
                  size='small'
                  id='controllable-states-demo'
                  options={listdata?.mmSizeList}
                  getOptionLabel={(option: any) => option?.value || ''}
                  value={listdata?.mmSizeList.find((item: any) => item.id === field.value) || null}
                  onChange={(_event: any, newValue: any) => field.onChange(newValue?.id || '')}
                  error={!!errors.mmSizeId}
                  renderInput={(params: any) => <TextField {...params} error={!!errors.mmSizeId} />}
                />
              )}
            />
            {errors.mmSizeId && (
              <FormHelperText sx={{ color: 'error.main', mt: '-10px', mb: '10px' }}>
                {errors.mmSizeId.message}
              </FormHelperText>
            )}
          </InputFieldWrapper>

          {/* Select Color */}
          {selectStone?.is_diamond === StoneType?.Diamond && <InputFieldWrapper label='Select Color'>
            <Controller
              name='colorId'
              control={control}
              rules={{
                validate: value => {
                  if (selectStone?.is_diamond === StoneType?.Diamond && !value) {
                    return 'Color is required'
                  }

                  return true
                }
              }}
              render={({ field }) => (
                <TCCAutoComplete
                  {...field}
                  fullWidth
                  sx={{ mb: 4 }}
                  size='small'
                  id='controllable-states-demo'
                  options={listdata?.colorList}
                  getOptionLabel={(option: any) => option?.value || ''}
                  value={listdata?.colorList.find((item: any) => item?.id === field.value) || null}
                  onChange={(_event: any, newValue: any) => field.onChange(newValue?.id || '')}
                  error={!!errors.colorId}
                  renderInput={(params: any) => <TextField {...params} error={!!errors.colorId} />}
                />
              )}
            />
            {errors.colorId && (
              <FormHelperText sx={{ color: 'error.main', mt: '-10px', mb: '10px' }}>
                {errors.colorId.message}
              </FormHelperText>
            )}
          </InputFieldWrapper>}

          {/* Select Clarity */}
         {selectStone?.is_diamond === StoneType?.Diamond && <InputFieldWrapper label='Select Clarity'>
            <Controller
              name='clarityId'
              control={control}
              rules={{
                validate: value => {
                  if (selectStone?.is_diamond === StoneType?.Diamond && !value) {
                    return 'Clarity is required'
                  }

                  return true
                }
              }}
              render={({ field }) => (
                <TCCAutoComplete
                  {...field}
                  fullWidth
                  sx={{ mb: 4 }}
                  size='small'
                  id='controllable-states-demo'
                  options={listdata?.clarityList}
                  getOptionLabel={(option: any) => option?.name || ''}
                  value={listdata?.clarityList.find((item: any) => item?.id === field.value) || null}
                  onChange={(_event: any, newValue: any) => field.onChange(newValue?.id || '')}
                  error={!!errors.clarityId}
                  renderInput={(params: any) => <TextField {...params} error={!!errors.clarityId} />}
                />
              )}
            />
            {errors.clarityId && (
              <FormHelperText sx={{ color: 'error.main', mt: '-10px', mb: '10px' }}>
                {errors.clarityId.message}
              </FormHelperText>
            )}
          </InputFieldWrapper>}

          {/* Select Cuts */}
          <InputFieldWrapper label='Select Cuts'>
            <Controller
              name='cutsId'
              control={control}
              rules={{
                validate: value => {
                  if (selectStone?.is_diamond === StoneType?.Gemstone && !value) {
                    return 'Cuts is required'
                  }

                  return true
                }
              }}
              render={({ field }) => (
                <TCCAutoComplete
                  {...field}
                  fullWidth
                  sx={{ mb: 4 }}
                  size='small'
                  id='controllable-states-demo'
                  options={listdata?.cutsList}
                  getOptionLabel={(option: any) => option?.value || ''}
                  value={listdata?.cutsList.find((item: any) => item?.id === field.value) || null}
                  onChange={(_event: any, newValue: any) => field.onChange(newValue?.id || '')}
                  error={!!errors.cutsId}
                  renderInput={(params: any) => <TextField {...params} error={!!errors.cutsId} />}
                />
              )}
            />
            {errors.cutsId && (
              <FormHelperText sx={{ color: 'error.main', mt: '-10px', mb: '10px' }}>
                {errors.cutsId.message}
              </FormHelperText>
            )}
          </InputFieldWrapper>

          {/* Select Sevie Size */}
          <InputFieldWrapper label='Select Sevie Size'>
            <Controller
              name='seviveSizeId'
              control={control}
              render={({ field }) => (
                <TCCAutoComplete
                  {...field}
                  fullWidth
                  sx={{ mb: 4 }}
                  size='small'
                  id='controllable-states-demo'
                  options={listdata?.seviveSizeList}
                  getOptionLabel={(option: any) => option?.name || ''}
                  value={listdata?.seviveSizeList.find((item: any) => item?.id === field.value) || null}
                  onChange={(_event: any, newValue: any) => field.onChange(newValue?.id || '')}
                  renderInput={(params: any) => <TextField {...params} />}
                />
              )}
            />
          </InputFieldWrapper>

          <Controller
            name='naturalRate'
            control={control}
            rules={{
              validate: value => {
                const labGrown = control._formValues?.labGrownRate

                if (isEmptyOrZero(value) && isEmptyOrZero(labGrown)) {
                  return 'Natural stone price & Lab Grown stone price Please fill at least one field.'
                }
                if (value !== '' && value !== undefined && Number(value) !== 0 && !caratValidationRegex.test(value)) {
                  return 'Only numbers are allowed'
                }
                
              return true
              }
            }}
            render={({ field, fieldState }) => (
              <>
                <TccInput
                  {...field}
                  autoFocus
                  fullWidth
                  size='small'
                  sx={{ mb: 4 }}
                  label='Natural Stone Price/ct'
                  error={!!fieldState.error}
                  onChange={(e: any) => {
                    const val = e.target.value
                    if (caratInputRegex.test(val) || val === '') {
                      field.onChange(val)
                    }
                  }}
                  onBlur={(e: any) => {
                    const val = e.target.value
                    field.onChange(val)
                  }}
                />
                {fieldState.error && (
                  <FormHelperText sx={{ color: 'error.main', mt: '-10px', mb: '10px' }}>
                    {fieldState.error.message}
                  </FormHelperText>
                )}
              </>
            )}
          />

          <Controller
            name='labGrownRate'
            control={control}
            rules={{
              validate: value => {
                const natural = control._formValues?.naturalRate

                if (isEmptyOrZero(value) && isEmptyOrZero(natural)) {
                  return 'Natural stone price & Lab Grown stone price Please fill at least one field.'
                }
                if (value !== '' && value !== undefined && Number(value) !== 0 && !caratValidationRegex.test(value)) {
                  return 'Only numbers are allowed'
                }
                
                return true
              }
            }}
            render={({ field, fieldState }) => (
              <>
                <TccInput
                  {...field}
                  fullWidth
                  autoFocus
                  size='small'
                  sx={{ mb: 4 }}
                  label='Lab Grown Stone Price/ct'
                  error={!!fieldState.error}
                  onChange={(e: any) => {
                    const val = e.target.value
                    if (caratInputRegex.test(val) || val === '') {
                      field.onChange(val)
                    }
                  }}
                  onBlur={(e: any) => {
                    const val = e.target.value
                    field.onChange(val)
                  }}
                />
                {fieldState.error && (
                  <FormHelperText sx={{ color: 'error.main', mt: '-10px', mb: '10px' }}>
                    {fieldState.error.message}
                  </FormHelperText>
                )}
              </>
            )}
          />

          <Controller
            name='averageCaratRange'
            control={control}
            rules={{
              validate: value => {
                if (!value || value === '') return true // Optional field
                if (!caratValidationRegex.test(value)) return 'Only numbers are allowed'
                const min = Number(control._formValues?.minCaratRange)
                const max = Number(control._formValues?.maxCaratRange)
                const avg = Number(value)
                if (!isNaN(min) && avg < min) {
                  return 'Average Carat must be greater than or equal to Min Carat Range'
                }
                if (!isNaN(max) && avg > max) {
                  return 'Average Carat must be less than or equal to Max Carat Range'
                }

                return true
              }
            }}
            render={({ field, fieldState }) => (
              <>
                <TccInput
                  {...field}
                  fullWidth
                  autoFocus
                  sx={{ mb: 4 }}
                  size='small'
                  label=' Average Carat'
                  error={!!fieldState.error}
                  onChange={(e: any) => {
                    const value = e.target.value
                    if (caratInputRegex.test(value) || value === '') {
                      field.onChange(value)
                    }
                  }}
                  onBlur={(e: any) => {
                    const val = e.target.value
                    field.onChange(val) // trigger validation
                  }}
                />
                {fieldState.error && (
                  <FormHelperText sx={{ color: 'error.main', mt: '-10px', mb: '10px' }}>
                    {fieldState.error.message}
                  </FormHelperText>
                )}
              </>
            )}
          />

          <Controller
            name='minCaratRange'
            control={control}
            rules={{
              required: 'Min Carat Range is required',
              validate: value => {
                if (value === '' || value === undefined) return 'Min Carat Range is required'
                if (!caratValidationRegex.test(value)) return 'Only numbers are allowed'

                return true
              }
            }}
            render={({ field, fieldState }) => (
              <>
                <TccInput
                  {...field}
                  fullWidth
                  autoFocus
                  sx={{ mb: 4 }}
                  size='small'
                  label='Min Carat Range'
                  error={!!fieldState.error}
                  onChange={(e: any) => {
                    const val = e.target.value
                    if (caratInputRegex.test(val) || val === '') {
                      field.onChange(val)
                    }
                  }}
                  onBlur={(e: any) => {
                    const val = e.target.value
                    field.onChange(val)
                  }}
                />
                {fieldState.error && (
                  <FormHelperText sx={{ color: 'error.main', mt: '-10px', mb: '10px' }}>
                    {fieldState.error.message}
                  </FormHelperText>
                )}
              </>
            )}
          />

          <Controller
            name='maxCaratRange'
            control={control}
            rules={{
              required: 'Max Carat Range is required',
              validate: value => {
                if (value === '' || value === undefined) return 'Max Carat Range is required'
                if (!caratValidationRegex.test(value)) return 'Only numbers are allowed'
                const min = Number(control._formValues?.minCaratRange)
                const max = Number(value)
                if (isNaN(min) || isNaN(max)) return true
                if (max <= min) return 'Max Carat Range must be greater than Min Carat Range'

                return true
              }
            }}
            render={({ field, fieldState }) => (
              <>
                <TccInput
                  {...field}
                  fullWidth
                  autoFocus
                  sx={{ mb: 4 }}
                  size='small'
                  label='Max Carat Range'
                  error={!!fieldState.error}
                  onChange={(e: any) => {
                    const val = e.target.value
                    if (caratInputRegex.test(val) || val === '') {
                      field.onChange(val)
                    }
                  }}
                  onBlur={(e: any) => {
                    const val = e.target.value
                    field.onChange(val) // trigger validation
                  }}
                />
                {fieldState.error && (
                  <FormHelperText sx={{ color: 'error.main', mt: '-10px', mb: '10px' }}>
                    {fieldState.error.message}
                  </FormHelperText>
                )}
              </>
            )}
          />

          <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
            <WebButton isLoading={isLoader} variant='contained' sx={{ mr: 3 }} type='submit' onClick={onsubmit}>
              {dialogTitle === 'Add' ? 'SUBMIT' : 'EDIT'}
            </WebButton>
            <WebButton
              variant='outlined'
              fontColor='black'
              color='secondary'
              onClick={toggleAddDiamondGroupMasterDrawer}
            >
              Cancel
            </WebButton>
          </Box>
        </Box>
      </Drawer>
      <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={diamondGroupMasterDeleteApi} />
    </Grid>
  )
}

export default DiamondGroupMaster
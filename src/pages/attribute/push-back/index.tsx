// ** MUI Imports
import { Icon } from '@iconify/react'
import { CardContent, Divider, CardHeader, Grid, Card, Drawer, Typography, IconButton, Button, FormControl, TextField, FormHelperText, SelectChangeEvent, TableContainer, Paper, Table, TableHead, TableRow, TableCell, TableBody } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import Box, { BoxProps } from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { GET_STUD_PUSH_BACK, ADD_STUD_PUSH_BACK, EDIT_STUD_PUSH_BACK, DELETE_STUD_PUSH_BACK, STATUS_STUD_PUSH_BACK, SAMPLE_FILE_DOWNLOAD } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { apiEndPoints, appErrors, decryptRequestData, DEFAULT_STATUS_CODE_SUCCESS, FIELD_REQUIRED, IMAGE_FIELD_REQUIRED, SEARCH_DELAY_TIME, STUD_PUSH_BACK_TYPE } from 'src/AppConstants'
import DeleteDataModel from 'src/customComponents/delete-model'
import { ICommonPagination } from 'src/data/interface'
import { createPagination, exportHeadersToExcel } from 'src/utils/sharedFunction'
import { Controller, useForm } from 'react-hook-form'
import TccSelect from 'src/customComponents/Form-Elements/select'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import SingleImageUpload from 'src/customComponents/Form-Elements/file-upload/single-image-upload'
import { usePermissions } from 'src/customComponents/IsDisabled'
import WebButton from 'src/componets/Button'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import axios from 'axios'
import { API_ENDPOINT } from 'src/AppConfig'
import ProcessLinearWithLabel from 'src/customComponents/progress-bar'
import { Label12SemiBold } from 'src/componets/typography'
import HelpButton from 'src/componets/HelpButton'
const pushBackTypeData = [
  {
    id: 'push',
    name: "Push"
  },
  {
    id: 'back',
    name: "Back"
  },
]
const PushBack = () => {

  let timer: any;
  const [searchFilter, setSearchFilter] = useState()
  const [drawerAction, setDrawerAction] = useState(false)
  const [bulkUploadDrawer, setBulkUploadDrawer] = useState(false)
  const [pushBackName, setPushBackName] = useState('')
  const [removeimage, setRemoveImage] = useState("0")
  const [imageShow, setImageShow] = useState(null)
  const [imageFile, setImageFile] = useState('')
  const [pushBackId, setPushBackId] = useState('')
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "", current_page: 1 })
  const [result, setResult] = useState([])
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [showModel, setShowModel] = useState(false);
  const [sortCode, setSortCode] = useState('')
  const [slug, setSlug] = useState('')
  const [pushBackType, setPushBackType] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)
  const [isLoader, setIsLoader] = useState(false)
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  
  // Bulk upload state variables
  const [file, setFile] = useState<any>([])
  const [bulkErrorMessage, setBulkErrorMessage] = useState([])
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0)
  const [uploadReached, setUploadReached] = useState(false);
  const [uploadCompleted, setUploadCompleted] = useState(false);
  
  const accessToken = localStorage.getItem('tcc:accessToken')
  const type = STUD_PUSH_BACK_TYPE?.StudType

  const defaultValues = {
    pushBackName: pushBackName,
    sortCode: sortCode,
    slug: slug,
    pushBackType: pushBackType,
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

  const toggleAddDiamondDrawer = () => {
    if (drawerAction == false) {
      setRemoveImage("1")
    } else {
      clearFormDataHandler()
      setRemoveImage("0")
    }
    setDrawerAction(!drawerAction)
  }


  const editOnClickHandler = async (data: any) => {
    setIsLoading(true)
    setValue("pushBackName", data?.name)
    setValue("sortCode", data?.sort_code);
    setValue("slug", data?.slug);
    setImageShow(data?.image_path);
    setValue("image", data?.image_path)
    setValue("pushBackType", data?.type)
    setDialogTitle('Edit');
    toggleAddDiamondDrawer();
    setPushBackId(data?.id);
  }
  const deleteOnClickHandler = async (data: any) => {

    setPushBackId(data?.id)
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
    formData.append("name", data.pushBackName)
    formData.append("sort_code", data.sortCode)
    formData.append("slug", data.slug)
    formData.append("type", data.pushBackType)
    try {
      const data = await ADD_STUD_PUSH_BACK(formData);
      if (data?.code === 200 || data?.code === "200") {
        toggleAddDiamondDrawer();
        toast.success(data?.message);
        getAllApi(pagination);
        clearFormDataHandler();
      } else {
        return toast.error(data?.data?.message || data?.message);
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
      const data = await GET_STUD_PUSH_BACK(mbPagination);

      if (data?.code === 200 || data?.code === "200") {
        setPagination(data?.data?.pagination)
        setResult(data?.data?.result)
      } else {
        return toast.error(data?.message);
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
    formData.append("id", pushBackId)
    formData.append("name", data.pushBackName)
    formData.append("sort_code", data.sortCode)
    formData.append("slug", data.slug)
    formData.append("type", data.pushBackType)
    formData.append("image", data.image || "")
    try {
      const data = await EDIT_STUD_PUSH_BACK(pushBackId, formData);
      if (data?.code === 200 || data?.code === "200") {
        toast.success(data?.message);
        toggleAddDiamondDrawer();
        clearFormDataHandler();
        getAllApi(pagination);
      } else {
        return toast.error(data?.message);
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
      const data = await DELETE_STUD_PUSH_BACK(pushBackId);

      if (data?.code === 200 || data?.code === "200") {
        toast.success(data?.message);
        setShowModel(!showModel);
        getAllApi(pagination);
      } else {
        setShowModel(!showModel);

        return toast.error(data?.message);
      }
    } catch (e: any) {
      setShowModel(!showModel);
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
  }

  /////////////////////// BULK UPLOAD API ///////////////////////
  
  useEffect(() => {
    let timer: any;

    if (uploadReached && !uploadCompleted) {
      timer = setTimeout(() => {
        setError('Upload failed at 99%. Please try again.');
      }, 5000);
    }

    return () => clearTimeout(timer);
  }, [uploadReached, uploadCompleted]);

  let uploadTimeout: any;
  const bulkUploadApi = async () => {
    setIsLoader(true)
    const formData: any = new FormData()
    formData.append("config_csv", file || "")
    axios.post(`${API_ENDPOINT}${apiEndPoints.STUD_PUSH_BACK_IMPORT}`, formData, {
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
          toast.success(responseData?.message);
          getAllApi(pagination);
        }
      })
      .catch((e: any) => {
        const errorData = process.env.NEXT_PUBLIC_SECURE_COMMUNICATION === 'true'
          ? decryptRequestData(e?.response?.data)
          : e?.response?.data;
        if (errorData?.code === '422' || errorData?.code === 422 || errorData?.code === '400' || errorData?.code === 400) {
          setProgress(99)
          setError(`Upload failed at 99%. Please try again.`);
          toast.error(errorData?.message);
          setBulkErrorMessage(errorData?.data)
        } else {
          setError("");
          setProgress(0)
          toast.error(errorData?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
      })
      .finally(() => {
        setIsLoader(false)
      })

    return false;
  }

  //////////////////// STATUS API //////////////////

  const statusApi = async (checked: boolean, row: any) => {
    try {
      const data = await STATUS_STUD_PUSH_BACK(row.id);

      if (data?.code === 200 || data?.code === "200") {
        toast.success(data?.message);
        getAllApi(pagination)

      } else {
        return toast.error(data?.message);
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
      width: 200,
      value: 'name',
      headerName: 'name',
      field: 'name',
      text: 'text'
    },
    {
      width: 200,
      value: 'slug',
      headerName: 'Slug',
      field: 'slug',
      text: 'text'
    },
    {
      width: 200,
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

  // File upload handler
  const onChangeUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setFile(file);
    }

    // Reset input so the same file can be selected again
    event.target.value = '';
    setError('');
    setProgress(0);
    setUploadReached(false);
    setUploadCompleted(false);
  };


  // Sample file download handler
  const onButtonClick = async () => {
    try {
      const response = await SAMPLE_FILE_DOWNLOAD(type);

      if (!response || (response?.code !== 200 && response?.code !== '200')) {
        throw new Error("Failed to fetch the file");
      }

      const headers = await response?.data;

      if (Array.isArray(headers) && headers.length > 0) {
        exportHeadersToExcel(headers, "Sample_PushBack");
      } else {
        throw new Error("Invalid or empty headers");
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to download sample file");
    }
  };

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
      {bulkErrorMessage != null && bulkErrorMessage.length > 0 ?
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
                {bulkErrorMessage && bulkErrorMessage.map((t: any, index: any) =>
                  <TableRow key={"ERR_" + index}>
                    <TableCell align='center' >
                      {t?.row_id}
                    </TableCell>
                    <TableCell align='center' >
                      {t?.error_message}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Grid>
        : <></>}

      <Grid item xs={12}>
        <Card>
          <CardHeader title='Push Back Master' action={
        <HelpButton href="https://tcc-web-document.vercel.app/docs/product-managment/masters/push-and-back" />
      }></CardHeader>
          <Divider />
          <Box sx={{ display: 'flex', justifyContent: "end", mt: 3 }}>
            <WebButton startIcon={<Icon icon='material-symbols:download' fontSize='1.125rem' />} variant='contained' sx={{ '& svg': { mr: 2 }, mr: 4 }} onClick={onButtonClick} >
              Download
            </WebButton>
          </Box>
          <Box>
            <TCCTableHeader 
              importButton
              buttonLabel='Add Push Back'
              isButton 
              value={searchFilter}
              permissions={permissions}
              onChangeUpload={onChangeUpload}
              uploadFileName={file?.name}
              uploadOnClick={bulkUploadApi}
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
              ButtonName='Add Push Back'
            />

          </Box>
          <Box px={5} my={10}>
            {progress > 0 && <ProcessLinearWithLabel value={progress} error={error} />}
            {error && <p style={{ color: "red" }}>{error}</p>}
            {progress === 100 && !error &&
              (
                <p style={{ color: '#28c76F' }}>
                  Uploaded. Waiting for server<span className="file-uploaded-dots"></span>
                </p>
              )}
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
            iconTitle='Push Back'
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
          title={`${dialogTitle} Push Back`}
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
                name='pushBackName'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    disabled={isDisabledEdit}
                    autoFocus
                    size='small'
                    value={pushBackName}
                    label='Push Back Name'
                    onChange={(e: any) => setPushBackName(e.target.value)}
                    error={Boolean(errors.pushBackName)}
                    {...field}
                  />
                )}
              />
              {errors.pushBackName && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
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
              <Controller
                name='slug'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    disabled={isDisabledEdit}
                    autoFocus
                    size='small'
                    label='Slug'
                    value={slug}
                    onChange={(e: any) => setSlug(e.target.value)}
                    error={Boolean(errors.slug)}
                    {...field}
                  />
                )}
              />
              {errors.slug && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='pushBackType'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccSelect
                    disabled={isDisabledEdit}
                    fullWidth
                    inputLabel="Push Back Type"
                    label='Push Back Type'
                    value={pushBackType}
                    id='controlled-select'
                    onChange={(event: any) => setPushBackType(event.target.value)}
                    title='name'
                    Options={pushBackTypeData}
                    error={Boolean(errors.pushBackType)}
                    {...field}
                  />
                )}
              />
              {errors.pushBackType && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Label12SemiBold>
                Upload Image <span style={{ color: 'red' }}> *</span>
                <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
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
     

      <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={deleteApi} />
    </Grid >
  )
}

export default PushBack

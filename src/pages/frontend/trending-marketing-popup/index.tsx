// ** MUI Imports
import { CardContent, Divider, CardHeader, Grid, Card, Drawer, Typography, IconButton, Button, TextField, FormHelperText, FormControl, } from '@mui/material'
import { forwardRef, useEffect, useMemo, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import Box, { BoxProps } from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { createPagination } from 'src/utils/sharedFunction'
import { ADD_MARKETING_POPUP, DELETE_MARKETING_POPUP, EDIT_MARKETING_POPUP, GET_ALL_MARKETING_POPUP, STATUS_MARKETING_POPUP } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { appErrors, decryptRequestData, FIELD_REQUIRED, IMAGE_FIELD_REQUIRED, SEARCH_DELAY_TIME } from 'src/AppConstants'
import format from 'date-fns/format'
import * as yup from 'yup'
import { ReactDatePickerCustomHeaderProps } from 'react-datepicker';

// ** Third Party Imports

import addDays from 'date-fns/addDays'
import { ICommonPagination } from 'src/data/interface'
import DeleteDataModel from 'src/customComponents/delete-model'
import DatePicker, { ReactDatePickerProps } from 'react-datepicker'
import DatePickerWrapper from 'src/customComponents/Form-Elements/styles/data-picker'
import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import SingleImageUpload from 'src/customComponents/Form-Elements/file-upload/single-image-upload'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import WebButton from 'src/componets/Button'
import CustomDateRangePickerSingle from 'src/customComponents/Form-Elements/date-picker'
import dayjs from 'dayjs'
import { Label12SemiBold } from 'src/componets/typography'
import { imageMsg } from 'src/data/enum'
import HelpButton from 'src/componets/HelpButton'
interface PickerProps {
  label?: string
  end: Date | number
  start: Date | number
  value: any
  onClick: any
  onChange: any
}

interface DateRangeType {
  startDate: Date | null;
  endDate: Date | null;
  key: string;
}
type DateType = Date | null | undefined

const schema = yup.object().shape({
  name: yup.string()
    .required(`${FIELD_REQUIRED}`)
    .max(30, 'Title Must be 30 character long only'),
  content: yup.string()
    .required(`${FIELD_REQUIRED}`),
  active_date: yup.string()
    .required(`${FIELD_REQUIRED}`),
  expiry_date: yup.string()
    .required(`${FIELD_REQUIRED}`),
  button_name: yup.string()
    .required(`${FIELD_REQUIRED}`),
  image: yup.string()
    .required(`${IMAGE_FIELD_REQUIRED}`),
})

const TrendingAndMarketingPopup = () => {

  let timer: any;
  const [SearchFilter, setSearchFilter] = useState()
  const [drawerAction, setDrawerAction] = useState(false)
  const [id, setId] = useState('')
  const [imageFile, setImageFile] = useState<string>()
  const [imageShow, setImageShow] = useState("")
  const [removeimage, setRemoveImage] = useState("0")
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" });
  const [result, setResult] = useState([])
  const [dialogTitle, setDialogTitle] = useState('')
  const [showModel, setShowModel] = useState(false)
  const [isLoader, setIsLoader] = useState(false)
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const [open, setOpen] = useState(false);
  const [activeDate, setActiveDate] = useState<any | null>(null);
  const [expiryDate, setExpiryDate] = useState<any | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [dateRange, setDateRange] = useState<DateRangeType>({
    startDate: null,
    endDate: null,
    key: 'selection'
  });
  const defaultValues = {
    name: "",
    content: "",
    dateRange: '',
    active_date: new Date(),
    expiry_date: addDays(new Date(), 1),
    target_url: "",
    button_name: "",
    image: ""
  }

  const {
    control,
    setValue,
    reset,
    getValues,
    handleSubmit,
    formState: { errors },
    watch
  } = useForm({
    defaultValues,
    resolver: yupResolver(schema),
  })


  const datePickerRef = useRef<any>(null);








  const toggleAddTrandingMarketingDrawer = () => {
    if (drawerAction == false) {
      setRemoveImage("1")

    } else {
      clearFormData()
      setRemoveImage("0")
    }
    setDrawerAction(!drawerAction)


  }

  const editOnClickHandler = async (data: any) => {
    setDialogTitle('Edit');

    const start = new Date(data.active_date);
    const end = new Date(data.expiry_date);
    setActiveDate(start);
    setExpiryDate(end);

    setShowDatePicker(false);
    setTimeout(() => setShowDatePicker(true), 10);
    setTimeout(() => {

      setDateRange({
        startDate: start,
        endDate: end,
        key: 'selection'
      });
    }, 5);
    setValue("name", data.name)
    setValue("image", data.image_path)
    setActiveDate(new Date(data.active_date))
    setExpiryDate(new Date(data.expiry_date))
    setImageShow("")
    setTimeout(() => {
      setImageShow(data.image_path)
    }, 0)
    setValue("content", data.content)
    setValue("target_url", data.target_url)
    setValue("button_name", data.button_name)
    setValue("active_date", new Date(data.active_date))
    setValue("expiry_date", new Date(data.expiry_date))


    setId(data.id)
    setDialogTitle('Edit')
    toggleAddTrandingMarketingDrawer()
  }
  const deleteOnclickHandler = (data: any) => {
    setId(data.id)
    setShowModel(!showModel)
  }

  const clearFormData = () => {
    reset()
    setId("")
  }

  /////////////////////// ADD API ///////////////////////

  const addApi = async (data: any) => {
    setIsLoader(true)
    const formData: any = new FormData()
    const formattedStartDate = dayjs(activeDate).format("YYYY-MM-DD");
    const formattedEndDate = dayjs(expiryDate).format("YYYY-MM-DD");
    formData.append("image", imageFile || "")
    formData.append("name", data?.name)
    formData.append("content", data?.content)
    formData.append("active_date", formattedStartDate)
    formData.append("expiry_date", formattedEndDate)
    formData.append("target_url", data?.target_url)
    formData.append("button_name", data?.button_name)

    try {
      const data = await ADD_MARKETING_POPUP(formData)
      if (data.code === 200 || data.code === "200") {

        toggleAddTrandingMarketingDrawer();
        clearFormData();
        toast.success(data.message)
        getAllApi(pagination)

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

  /////////////////////// GET API ///////////////////////

  const getAllApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await GET_ALL_MARKETING_POPUP(mbPagination);
      if (data.code === 200 || data.code === "200") {
        setPagination(data.data.pagination)
        setResult(data.data.result)
      } else {
        toast.error(data.message);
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
      search_text: SearchFilter,
    });
  };

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    if (SearchFilter) {
      timerRef.current = setTimeout(() => {
        searchBusinessUser();
      }, SEARCH_DELAY_TIME);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [SearchFilter]);

  /////////////////////// EDIT API ///////////////////////

  const editApi = async (data: any) => {

    setIsLoader(true)
    const formData: any = new FormData()
    const formattedStartDate = dayjs(activeDate).format("YYYY-MM-DD");
    const formattedEndDate = dayjs(expiryDate).format("YYYY-MM-DD");
    formData.append("image", imageFile || "")
    formData.append("id", id)
    formData.append("name", data?.name)
    formData.append("content", data?.content)
    formData.append("active_date", formattedStartDate)
    formData.append("expiry_date", formattedEndDate)
    formData.append("target_url", data?.target_url)
    formData.append("button_name", data?.button_name)
    try {
      const data = await EDIT_MARKETING_POPUP(formData);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        toggleAddTrandingMarketingDrawer();
        getAllApi(pagination);
      } else {
        toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    } finally {
      setIsLoader(false)
    }

    return false;
  }

  /////////////////////// DELETE  API ///////////////////////

  const toggleModel = (showdata: any) => {
    setShowModel(showdata)
  }

  const deleteApi = async () => {
    const payload = {
      "id": id,
    };
    try {
      const data = await DELETE_MARKETING_POPUP(payload);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setShowModel(!showModel);
        getAllApi(pagination);


      } else {
        toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
  }

  //////////////////// STATUS API ///////////////////////

  const statusApi = async (checked: boolean, row: any) => {
    const payload = {
      "id": row.id,
      "is_active": checked ? '1' : '0',
    };
    try {
      const data = await STATUS_MARKETING_POPUP(payload);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        getAllApi(pagination);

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
      deleted: 'deleted',
      editOnClick: editOnClickHandler,
      nameAction: permissions,
      deletedOnClick: deleteOnclickHandler,
    },
    {
      width: 100,

      value: "image_path",
      headerName: "image",
      field: "image_path",
      avatars: "avatars"
    },
    {
      width: 180,

      value: 'name',
      headerName: 'title',
      field: 'name',
      text: 'text'
    },
    {
      width: 180,

      value: 'target_url',
      headerName: 'link',
      field: 'target_url',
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
      SwitchonChange: statusApi,
      nameAction: permissions,
      value: 'is_active'
    },

  ]

  const onSubmit = (data: any) => {
    if (dialogTitle === 'Add') {
      addApi(data)
    } else {
      editApi(data)
    }
  }

  // useEffect(() => {
  //   if (dialogTitle === 'Edit' && dateRange?.startDate && dateRange?.endDate) {
  //     setActiveDate(dateRange.startDate);
  //     setExpiryDate(dateRange.endDate);
  //   } else if (dialogTitle === 'Add') {
  //     setActiveDate(dateRange1.startDate);
  //     setExpiryDate(dateRange1.endDate);
  //   }
  // }, [dialogTitle, dateRange, dateRange1]);




  useEffect(() => {
    setShowDatePicker(false);
    const timer = setTimeout(() => {
      setShowDatePicker(true);
    }, 5);

    return () => clearTimeout(timer);
  }, [dialogTitle]);


  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='Trending/marketing Popup'  action={<HelpButton href="https://tcc-web-document.vercel.app/docs/frontend-management/trending-marketing-popup" />}></CardHeader>
          <Divider />
          <Box>
            <TCCTableHeader isButton value={SearchFilter}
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
              toggle={(e: any) => {
                e.preventDefault()
                toggleAddTrandingMarketingDrawer()
                setDialogTitle('Add')
                const today = new Date();
                const tomorrow = new Date();
                tomorrow.setDate(today.getDate() + 1);

                // Optional: Clear previous values
                setActiveDate(today);
                setExpiryDate(tomorrow);

                setTimeout(() => {
                  setDateRange({
                    startDate: today,
                    endDate: tomorrow,
                    key: 'selection'
                  });
                }, 5);

                // setDateRange({
                //   startDate: today,
                //   endDate: tommorow,
                //   key: 'selection',
                // })

                // clearFormData()
              }}
              permissions={permissions}
              ButtonName='Add Trending/marketing Popup'
            />

          </Box>
          <Box sx={{ width: '100%' }}>
            <TccDataTable
              isLoading={isLoadingNew}
              column={column}
              rows={result}
              handleSortChanges={handleChangeSortBy}
              pageSize={parseInt(pagination.per_page_rows.toString())}
              rowCount={pagination.total_items}
              page={pagination.current_page - 1}
              onPageChange={handleChangePerPageRows}
              iconTitle='popup'
            />
          </Box>

        </Card>
      </Grid>
      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={toggleAddTrandingMarketingDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: '60%' } } }}
      >
        <DrawerHeader
          title={`${dialogTitle} Trending/marketing Popup`}
          onClick={toggleAddTrandingMarketingDrawer}
        />

        <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
          <form onSubmit={handleSubmit(onSubmit)}>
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
                    type='text'
                    label='Title'
                    error={Boolean(errors.name)}
                    {...field}
                  />
                )}
              />
              {errors.name && <FormHelperText sx={{ color: 'error.main' }}>{errors.name.message ? errors.name.message : FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='content'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    rows={4}
                    multiline
                    autoFocus
                    size='small'
                    type='text'
                    label='Content'
                    error={Boolean(errors.content)}
                    {...field}
                  />
                )}
              />
              {errors.content && <FormHelperText sx={{ color: 'error.main' }}>{errors.content.message ? errors.content.message : FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='target_url'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    autoFocus
                    size='small'
                    type='text'
                    label='Link'
                    error={Boolean(errors.target_url)}
                    {...field}
                  />
                )}
              />
              {errors.target_url && <FormHelperText sx={{ color: 'error.main' }}>{errors.target_url.message ? errors.target_url.message : FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            <DatePickerWrapper sx={{ mb: 2 }}>
              {showDatePicker && (
                <CustomDateRangePickerSingle
                  range={dateRange}
                  onChange={(range) => {
                    setDateRange(range);
                    setActiveDate(range.startDate);
                    setExpiryDate(range.endDate);
                  }}
                />
              )}
            </DatePickerWrapper>


            <FormControl fullWidth sx={{ mb: 4 }}>
              <Controller
                name='button_name'
                control={control}
                rules={{ required: true }}
                render={({ field }: any) => (
                  <TccInput
                    fullWidth
                    autoFocus
                    size='small'
                    type='text'
                    label='Button Name'
                    error={Boolean(errors.button_name)}
                    {...field}
                  />
                )}
              />
              {errors.button_name && <FormHelperText sx={{ color: 'error.main' }}>{errors.button_name.message ? errors.button_name.message : FIELD_REQUIRED}</FormHelperText>}
            </FormControl>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <Label12SemiBold>
                Upload Image <span style={{ color: 'red' }}> *</span>
                <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                  ({`${imageMsg}: 500 x 500`})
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

                    setImageShow={setImageShow}
                    imageFile={imageShow}
                    error={errors.image}
                    required={true}
                    removeimage={removeimage}
                  />
                )}
              />
            </FormControl>
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
              <WebButton isLoading={isLoader} variant='contained' sx={{ mr: 3 }} type='submit'>

                {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

              </WebButton>
              <WebButton variant='outlined' fontColor='black' color='secondary' onClick={toggleAddTrandingMarketingDrawer}>
                Cancel
              </WebButton>
            </Box>
          </form>
        </Box>
      </Drawer >

      <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={deleteApi} />
    </Grid >
  )
}

export default TrendingAndMarketingPopup
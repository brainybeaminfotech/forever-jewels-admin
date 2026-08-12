import { Box, Button, Card, CardContent, CardHeader, FormControl, FormHelperText, Grid, TextField, Typography } from "@mui/material";
import { Icon } from '@iconify/react'
import Router, { useRouter } from 'next/router'
import { forwardRef, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { appErrors, FIELD_REQUIRED } from "src/AppConstants";
import TccSelect from "src/customComponents/Form-Elements/select";
import { COUPON_DISCOUNT_TYPE, COUPON_DURATION } from "src/data/enum";
import TccInput from "src/customComponents/Form-Elements/inputField";
import * as yup from 'yup'
import { yupResolver } from "@hookform/resolvers/yup";
import DatePickerWrapper from "src/@core/styles/libs/react-datepicker";
import DatePicker from 'react-datepicker'
import format from "date-fns/format";
import { ADD_COUPON, EDIT_COUPON, GET_BY_ID_COUPON } from "src/services/AdminServices";
import toast from "react-hot-toast";
import Editor from "src/@core/components/custom-ckeditor";
import { addDays } from "date-fns";
import WebButton from "src/componets/Button";
import CustomDateRangePickerSingle from "src/customComponents/Form-Elements/date-picker";
import dayjs from "dayjs";
import { set } from "nprogress";
import { backButtonStyle } from "src/componets/consts";

interface PickerProps {
  label?: string
  end: Date | number
  start: Date | number
  error: boolean
}

// ** DISCOUNT TYPE DATA
const discountTypeData = [
  {
    id: COUPON_DISCOUNT_TYPE.FixedAmountDiscount,
    name: "Fixed Amount Discount"
  },
  {
    id: COUPON_DISCOUNT_TYPE.PercentageDiscount,
    name: 'Percentage Discount'
  },
]

// **  DURATION DATA
const durationData = [
  {
    id: COUPON_DURATION.Once,
    name: "Once"
  },
  {
    id: COUPON_DURATION.Forever,
    name: "Forever"
  },
]
const currentDate = new Date();

// ** REQUIRED VALUE
const schema = yup.object().shape({
  name: yup.string().required("Name is required"),
  code: yup.string().required("Coupon COde is required"),
  discount_type: yup.string().required("Discount Type is required"),
  percentage_off: yup.number().required('Percentage off is required')
    .typeError('Must be a number')
    .min(0, 'Number must be greater than or equal to 0')
    .max(99, 'Number must be less than 100'),
  duration: yup.string().required(),
  min_total_amount: yup.number().required('Min total amount is required')
    .typeError('Must be a number')
    .min(0, 'Number must be greater than or equal to 0'),
  max_total_amount: yup.number().required('Max total amount is required')
    .typeError('Must be a number')
    .min(0, 'Number must be greater than or equal to 0'),
})

// ** REQUIRED VALUE
const secSchema = yup.object().shape({
  name: yup.string().required("Name is required"),
  code: yup.string().required("Coupon Code is required"),
  discount_type: yup.string().required("Discount type is required"),
  duration: yup.string().required("Duration is required"),
  discount_amount: yup.number()
    .required('Discount amount is required')
    .typeError('Must be a number')
    .min(0, 'Number must be greater than or equal to 0'),
  max_total_amount: yup.number()
    .required('Max total amount is required')
    .typeError('Must be a number')
    .min(yup.ref('min_total_amount'), 'The maximum value must be greater than the minimum value.'),
  min_total_amount: yup.number()
    .required('Min total amount is required')
    .typeError('Must be a number')
    .moreThan(yup.ref('discount_amount'), 'Min total amount should be greater than to discount amount'),
})

// ** SET DEFAULT VALUES
const defaultValues = {
  name: '',
  dateRange: '',
  code: '',
  description: '',
  discount_type: '',
  percentage_off: '',
  discount_amount: '',
  active_date: '',
  expiry_date: '',
  min_total_amount: '',
  max_total_amount: '',
  duration: ''
}

type DateType = Date | undefined

const CouponDetail = () => {

  // ** STATE
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [couponData, setCouponData] = useState({
    name: '',
    code: '',
    id_discount_type: '',
    percentage_off: '',
    usage_limit: '',
    uses_per_customer: '',
    discount_amount: '',
    maximum_discount_amount: '',
  })

  const [editorData, setEditorData] = useState("")
  const [startDate, setStartDate] = useState<DateType>(new Date())
  const [endDate, setEndDate] = useState<DateType>(addDays(new Date(), 1))
  const [detailId, setDetailId] = useState(0)
  const [data, setData] = useState<boolean>(false)
  const [dateValidation, setDateValidation] = useState(false)
  const [isLoader, setIsLoader] = useState(false)
  const [activeDate, setActiveDate] = useState<any | null>(null);
  const [expiryDate, setExpiryDate] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDateLoaded, setIsDateLoaded] = useState(false)
  const [showDatePicker, setShowDatePicker] = useState(false);

  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 2);


  const [newDateRange, setNewDateRange] = useState<{
    startDate: Date | null,
    endDate: Date | null,
    key: string,
  }>({
    startDate: null,
    endDate: null,
    key: 'selection',
  })


  // ** Const's
  const router = useRouter();
  const { id } = router.query;

  const formatDate = (date: any) => {
    if (startDate && endDate) {
      const year = date?.getFullYear();
      const month = String(date?.getMonth() + 1).padStart(2, '0'); // Months are zero-based
      const day = String(date?.getDate()).padStart(2, '0');

      return `${year}-${month}-${day}`;
    }
  };

  const formatCustomDate = (date: Date) => {
    const year = format(date, 'yyyy');
    const dayOfYear = format(date, 'DDD');
    const monthShort = format(date, 'MMM');

    return `${year}-${dayOfYear}-${monthShort}`;
  };

  const CustomInput = forwardRef((props: PickerProps, ref) => {
    const startDate = props.start !== null ? format(props.start, 'MM/dd/yyyy') : ""
    const endDate = props.end !== null ? ` - ${format(props.end, 'MM/dd/yyyy')}` : ""
    const value = `${startDate}${endDate !== null ? endDate : ''}`

    return <TccInput

      sx={{ mb: 4 }}
      size='small'
      fullWidth
      inputRef={ref}
      label={props.label || ''} {...props}
      value={value}
    />
  })

  // ** USE FORM
  const {
    control,
    setValue,
    getValues,
    reset,
    watch,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: data ? yupResolver(schema) : yupResolver(secSchema)
  })

  const getdiscountTypeData: any = watch('discount_type')
  const getDurationData: any = watch('duration')

  useEffect(() => {
    if (getdiscountTypeData === COUPON_DISCOUNT_TYPE.PercentageDiscount) {
      setData(true)
    } else {
      setData(false)
    }
  }, [getdiscountTypeData, COUPON_DISCOUNT_TYPE])

  // ** HANDLE CHANGES
  const handleOnChange = (ranges: any) => {
    const { startDate, endDate } = ranges

    setStartDate(startDate);
    setEndDate(endDate);
    setActiveDate(startDate);
    setExpiryDate(endDate);

    if (new Date() > endDate) {
      setDateValidation(true);
    } else {
      setDateValidation(false);
    }
  };


  const handleEditorChange = (editor: any) => {
    const data = editor
    setEditorData(data)
  }

  // ** GET ALL API CALL
  const getAllApi = async (id: number) => {
    try {
      const data = await GET_BY_ID_COUPON(id);
      if (data.code === 200 || data.code === "200") {
        setCouponData((prevState: any) => ({
          ...prevState,
          "usage_limit": data?.data?.usage_limit,
          "uses_per_customer": data?.data?.user_limits,
          "percentage_off": data.data.percentage_off,
          "maximum_discount_amount": data?.data?.maximum_discount_amount,
        }))
        setEditorData(data?.data?.description)
        setValue("name", data?.data?.name)
        setValue("code", data?.data?.coupon_code)
        setValue("discount_type", data?.data?.discount_type)
        setValue("discount_amount", data?.data?.discount_amount)
        setValue("percentage_off", data.data.percentage_off)
        setValue("duration", data?.data?.duration)
        setValue("min_total_amount", data?.data?.min_total_amount)
        setValue("max_total_amount", data?.data?.max_total_amount)

        const start = new Date(data.data.start_date);
        const end = new Date(data.data.end_date);
        setActiveDate(start);
        setExpiryDate(end);

        setEndDate(new Date(data?.data?.end_date))
        setDetailId(parseInt(data?.data?.id))
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
  }


  useEffect(() => {
    const coupontId = router.asPath.split("/?id=")[1]
    if (coupontId !== undefined) {
      setDialogTitle('Edit')
      getAllApi(parseInt(coupontId))
      setDetailId(parseInt(coupontId))
    } else {
      setDialogTitle('Add')
    }
  }, [router, router.isReady])

  // ** ADD API CALL
  const addApi = async (data: any) => {
    setIsLoader(true)
    const formattedStartDate = dayjs(activeDate).format("YYYY-MM-DD");
    const formattedEndDate = dayjs(expiryDate).format("YYYY-MM-DD");
    const payload = {
      "name": data.name,
      "description": editorData,
      "coupon_code": data?.code,
      "discount_type": data?.discount_type,
      "percentage_off": data?.percentage_off ? data?.percentage_off : null,
      "discount_amount": data?.discount_amount ? data?.discount_amount : null,
      "duration": data?.duration,
      "usage_limit": parseInt(couponData?.usage_limit),
      "user_limits": parseInt(couponData?.uses_per_customer),
      "start_date": formattedStartDate,
      "end_date": formattedEndDate,
      "min_total_amount": data?.min_total_amount ? data?.min_total_amount : null,
      "max_total_amount": data?.max_total_amount ? data?.max_total_amount : null,
      "maximum_discount_amount": couponData?.maximum_discount_amount ? couponData?.maximum_discount_amount : null
    }

    try {
      const data = await ADD_COUPON(payload)
      if (data.code === 200 || data.code === "200") {
        Router.push({ pathname: "/coupon/coupon-list/" })
        toast.success(data.message)

      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      if (e.data.code === 400 || e.data.code === "400") {
        toast.error(e?.data?.data[0]?.msg || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
          position: "top-right"
        })
      } else {
        toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
          position: "top-right"
        })
      }
    } finally {
      setIsLoader(false)
    }

    return false
  }

  // ** EDIT API CALL
  const editApi = async (data: any) => {
    setIsLoader(true)
    const formattedStartDate = dayjs(activeDate).format("YYYY-MM-DD");
    const formattedEndDate = dayjs(expiryDate).format("YYYY-MM-DD");




    const payload = {
      "name": data.name,
      "description": editorData,
      "coupon_code": data?.code,
      "discount_type": data?.discount_type,
      "percentage_off": data?.percentage_off ? data?.percentage_off : null,
      "discount_amount": data?.discount_amount ? data?.discount_amount : null,
      "duration": data?.duration,
      "usage_limit": parseInt(couponData?.usage_limit),
      "user_limits": parseInt(couponData?.uses_per_customer),

      "start_date": formattedStartDate,
      "end_date": formattedEndDate,
      "min_total_amount": data?.min_total_amount ? data?.min_total_amount : null,
      "max_total_amount": data?.max_total_amount ? data?.max_total_amount : null,
      "maximum_discount_amount": couponData?.maximum_discount_amount ? couponData?.maximum_discount_amount : null
    }
    try {
      const data = await EDIT_COUPON(detailId, payload)
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message)
        Router.push({ pathname: "/coupon/coupon-list/" })
      } else {
        return toast.error(data?.data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
        position: "top-right"
      })
    } finally {
      setIsLoader(false)
    }

    return false
  }

  // **  ADD / EDIT SUBMIT
  const onSubmit = (data: any) => {
    if (dialogTitle === 'Add') {
      addApi(data)
    } else {
      editApi(data)
    }
  }
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;

    // Wait only if ID is present (edit mode)
    if (id) {
      // Only proceed when both dates are available
      if (activeDate && expiryDate) {
        setShowDatePicker(false);

        timeout = setTimeout(() => {
          setNewDateRange({
            startDate: activeDate,
            endDate: expiryDate,
            key: 'selection',
          });
          setShowDatePicker(true);
        }, 10);
      }
    } else {
      if (!newDateRange.startDate && !newDateRange.endDate) {
        setShowDatePicker(false);
        timeout = setTimeout(() => {
          setNewDateRange({
            startDate: today,
            endDate: tomorrow,
            key: 'selection',
          });
          setShowDatePicker(true);
        }, 10);
      }

    }

    return () => clearTimeout(timeout);

  }, [id, !!activeDate && !!expiryDate]);




  return (
    <>
      <Box sx={{ mb: 2 }}>
        <WebButton startIcon={<Icon icon='material-symbols:arrow-back-rounded' />
        }
          sx={backButtonStyle}
          fontColor='black'
          variant='contained' onClick={() => Router.back()}>
          Back
        </WebButton>
      </Box>
      <Card>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent>
            <CardHeader sx={{ mt: -5, ml: -5 }} title={`${dialogTitle} Coupon`}></CardHeader>
            <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
              <Grid item xs={6}>
                <FormControl fullWidth sx={{ mb: 4 }}>
                  <Controller
                    name='name'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }: any) => (
                      <TccInput
                        fullWidth
                        size='small' label='Name' error={Boolean(errors.name)} {...field} />
                    )}
                  />
                  {errors.name && <FormHelperText sx={{ color: 'error.main' }}>{errors.name.message}</FormHelperText>}
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth sx={{ mb: 4 }}>
                  <Controller
                    name='code'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }: any) => (

                      <TccInput
                        fullWidth
                        size='small' label='Coupon Code' error={Boolean(errors.code)} {...field} />
                    )}
                  />
                  {errors.code && <FormHelperText sx={{ color: 'error.main' }}>{errors.code.message}</FormHelperText>}
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <Editor
                  onChange={(value: any) => {
                    handleEditorChange(value)
                  }}
                  value={editorData}
                  label={"Descrption"}
                />
              </Grid>
              <Grid item xs={6} sx={{ mt: 4 }}>
                <FormControl fullWidth>
                  <Controller
                    name='discount_type'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }: any) => (
                      <TccSelect
                        fullWidth
                        size='small'
                        inputLabel='Discount Type'
                        label='Discount Type'
                        id='controlled-select'
                        title='name'
                        Options={discountTypeData}
                        error={Boolean(errors.discount_type)}
                        {...field}
                      />
                    )}
                  />
                  {errors.discount_type && (
                    <FormHelperText sx={{ color: 'error.main' }}>{errors.discount_type.message}</FormHelperText>
                  )}
                </FormControl>
              </Grid>
              {getdiscountTypeData === COUPON_DISCOUNT_TYPE.PercentageDiscount ? (
                <Grid item xs={6} sx={{ mt: 4 }}>
                  <Controller
                    name='percentage_off'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }: any) => (
                      <TccInput
                        fullWidth
                        sx={{ mb: errors.percentage_off ? 0 : 4 }}
                        disabled={getdiscountTypeData === COUPON_DISCOUNT_TYPE.PercentageDiscount ? false : true}
                        label='Percentage Off'
                        error={Boolean(
                          getdiscountTypeData === COUPON_DISCOUNT_TYPE.PercentageDiscount && errors.percentage_off
                        )}
                        {...field}
                        type={'number'}
                      />
                    )}
                  />
                  {errors.percentage_off && (
                    <FormHelperText sx={{ color: 'error.main' }}>{errors.percentage_off.message}</FormHelperText>
                  )}
                </Grid>
              ) : (
                <Grid item xs={6} sx={{ mt: 4 }}>
                  <FormControl fullWidth>
                    <Controller
                      name='discount_amount'
                      control={control}
                      render={({ field }: any) => (
                        <TccInput
                          fullWidth
                          sx={{ mb: errors.discount_amount ? 0 : 4 }}
                          disabled={getdiscountTypeData === COUPON_DISCOUNT_TYPE.FixedAmountDiscount ? false : true}
                          label='Discount Amount'
                          error={Boolean(
                            getdiscountTypeData === COUPON_DISCOUNT_TYPE.FixedAmountDiscount && errors.discount_amount
                          )}
                          {...field}
                          type={'number'}
                        />
                      )}
                    />
                    {getdiscountTypeData === COUPON_DISCOUNT_TYPE.FixedAmountDiscount && errors.discount_amount && (
                      <FormHelperText sx={{ color: 'error.main' }}>{errors.discount_amount.message}</FormHelperText>
                    )}
                  </FormControl>
                </Grid>
              )}
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <Controller
                    name='duration'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }: any) => (
                      <TccSelect
                        fullWidth
                        size='small'
                        inputLabel='Duration'
                        label='Duration'
                        id='controlled-select'
                        title='name'
                        Options={durationData}
                        error={Boolean(errors.duration)}
                        {...field}
                      />
                    )}
                  />
                  {errors.duration && (
                    <FormHelperText sx={{ color: 'error.main' }}>{errors.duration.message}</FormHelperText>
                  )}
                </FormControl>
              </Grid>
              {getDurationData !== COUPON_DURATION.Once && (
                <Grid item xs={6}>
                  <TccInput
                    fullWidth
                    sx={{ mb: 4 }}
                    value={couponData.usage_limit}
                    onChange={(e: any) => {
                      setCouponData(prevState => ({ ...prevState, usage_limit: e.target.value }))
                    }}
                    label='Limit Total Number Of Users'
                    type={'number'}
                  />
                </Grid>
              )}
              <Grid
                item
                xs={6}
                sx={{ mt: errors.duration ? 2 : 0 }}
              >
                <TccInput
                  fullWidth
                  sx={{ mb: 4 }}
                  value={couponData.uses_per_customer}
                  onChange={(e: any) => {
                    setCouponData(prevState => ({ ...prevState, uses_per_customer: e.target.value }))
                  }}
                  label='Limit Number Of Uses Per Customer'
                  type={'number'}
                />
              </Grid>
              <Grid
                item
                xs={getDurationData === COUPON_DURATION.Once ? 12 : 6}
                sm={getDurationData === COUPON_DURATION.Once ? 12 : 6}
                sx={{ mt: errors.duration ? 2 : 0 }}
              >

                <>


                  {showDatePicker && (
                    <CustomDateRangePickerSingle
                      range={newDateRange}
                      onChange={handleOnChange}
                    />
                  )
                  }


                </>


                {error && (
                  <FormHelperText sx={{ color: 'error.main' }}>
                    {error}
                  </FormHelperText>
                )}


              </Grid>
              <Grid item xs={4}>
                <FormControl fullWidth>
                  <Controller
                    name='min_total_amount'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }: any) => (
                      <TccInput
                        fullWidth
                        label='Min total amount'
                        error={Boolean(errors.min_total_amount)}
                        {...field}
                        type={'number'}
                      />
                    )}
                  />
                  {errors.min_total_amount && (
                    <FormHelperText sx={{ color: 'error.main' }}>{errors.min_total_amount.message}</FormHelperText>
                  )}
                </FormControl>
              </Grid>
              <Grid item xs={4}>
                <FormControl fullWidth>
                  <Controller
                    name='max_total_amount'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }: any) => (
                      <TccInput
                        fullWidth
                        label='Max total amount'
                        error={Boolean(errors.max_total_amount)}
                        {...field}
                        type={'number'}
                      />
                    )}
                  />
                  {errors.max_total_amount && (
                    <FormHelperText sx={{ color: 'error.main' }}>{errors.max_total_amount.message}</FormHelperText>
                  )}
                </FormControl>
              </Grid>
              <Grid item xs={4}>
                <TccInput
                  fullWidth
                  sx={{ mb: 4 }}
                  value={couponData.maximum_discount_amount}
                  onChange={(e: any) => {
                    setCouponData(prevState => ({ ...prevState, maximum_discount_amount: e.target.value }))
                  }}
                  label='Maximum discount amount'
                  type={'number'}
                />
              </Grid>
              <Grid item xs={12} sm={12} sx={{ display: 'flex', justifyContent: 'end', mt: 4 }}>
                <WebButton isLoading={isLoader} variant='contained' sx={{ mr: 3 }} type='submit'>

                  {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

                </WebButton>
              </Grid>
            </Grid>
          </CardContent>
        </form>
      </Card >
    </>
  )
}
export default CouponDetail;

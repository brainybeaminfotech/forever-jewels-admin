// ** MUI Imports
import { Divider, CardHeader, Grid, Card, SelectChangeEvent, Box, TextField, Button, FormHelperText, } from '@mui/material'
import { subMonths } from 'date-fns'
import { forwardRef, useEffect, useRef, useState } from 'react'
import TccSelect from 'src/customComponents/Form-Elements/select'
import format from 'date-fns/format'
import DatePickerWrapper from 'src/@core/styles/libs/react-datepicker'
import DatePicker from 'react-datepicker'
import XLSX from 'sheetjs-style'
import toast from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { ICommonReportPagination } from 'src/data/interface'
import { GET_ALL_CARTLIST_PRODUCT, GET_ALL_CUSTOMER_REPORT, GET_ALL_CUSTOMER_SUBSCRIBER, GET_ALL_TOP_SELLING_PRODUCT, GET_ALL_WISHLIST, GET_ALL_WISHLIST_PRODUCT } from 'src/services/AdminServices'
import WebButton from 'src/componets/Button'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import CustomerReport from 'src/componets/Icons/CustomerReport'
import CustomDateRangePickerSingle from 'src/customComponents/Form-Elements/date-picker'
import HelpButton from 'src/componets/HelpButton'

interface PickerProps {
  label?: string
  end: Date | number
  start: Date | number
}

type DateType = Date | undefined

const customerReportArray = [
  {
    id: 1,
    name: "Customers"
  },
  {
    id: 2,
    name: "Customers Subscribers"
  },
  {
    id: 3,
    name: "Customers Wishlist"
  },
  {
    id: 4,
    name: "Customers Cart"
  },
  {
    id: 5,
    name: "Top Selling Products "
  },

  // {
  //     id: 6,
  //     name: "Product Enquiries"
  // },
  // {
  //     id: 7,
  //     name: "Orders"
  // },
]

const CustomerReports = () => {

  const [reports, setReportsName] = useState<any>()
  const [startDate, setStartDate] = useState<DateType>(subMonths(new Date(), 8))
  const [endDate, setEndDate] = useState<DateType>(new Date())
  const [customerListData, setCustomerListData] = useState([])
  const [customerSubscriberData, setCustomerSubscriberData] = useState([])
  const [wishListData, setWishListData] = useState([])
  const [cartListData, setCartListData] = useState([])
  const [topSellingProductData, setTopSellingProductData] = useState<any>([])
  const [activeDate, setActiveDate] = useState<Date | null>(null);
  const [expiryDate, setExpiryDate] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const requestRef = useRef(0);

  // *** CUSTOMER_API

  const getCustomerListApi = async (mbPagination: ICommonReportPagination) => {
    const requestId = ++requestRef.current;
    setLoading(true);
    try {
      const data = await GET_ALL_CUSTOMER_REPORT(mbPagination);
      if (data.code === 200 || data.code === "200") {
        const finalData: any = []
        data?.data?.map((value: any, index: any) => {
          const data: any = { full_name: value.full_name, email: value?.email, country_code: value?.country_code, phone_number: value.phone_number }
          finalData.push(data)
        })
        setCustomerListData(finalData)
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      if (requestId === requestRef.current) {
        toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
      }
    }
    if (requestId === requestRef.current) {
      setTimeout(() => {
        setLoading(false);
      }, 1000);
    }
    return false;
  }

  // ***** CUSTOMER_SUBSCRIBER

  const getCustomerSubscriberListApi = async (mbPagination: ICommonReportPagination) => {
    const requestId = ++requestRef.current;
    setLoading(true);
    try {
      const data = await GET_ALL_CUSTOMER_SUBSCRIBER(mbPagination);

      if (data.code === 200 || data.code === "200") {
        const finalData: any = []
        data?.data?.map((value: any, index: any) => {
          const data: any = { "Email": value?.email, "Create Date": value?.created_date }
          finalData.push(data)
        })
        setCustomerSubscriberData(finalData)
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      if (requestId === requestRef.current) {
        toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
      }
    }
    if (requestId === requestRef.current) {
      setTimeout(() => {
        setLoading(false);
      }, 1000);
    }
    return false;
  }

  // ***** WISHLIST_PRODUCT

  const getWishListApi = async (mbPagination: ICommonReportPagination) => {
    const requestId = ++requestRef.current;
    setLoading(true);
    try {
      const data = await GET_ALL_WISHLIST_PRODUCT(mbPagination);
      if (data.code === 200 || data.code === "200") {
        const finalData: any = []
        data?.data?.map((value: any, index: any) => {
          const data: any = {
            product_name: value.product_name,
            product_sku: value.product_sku, product_slug: value.product_slug,
            sort_description: value.sort_description, long_description: value?.long_description?.replace(/<[^>]*>/g, ''),
            user_name: value.user_name, user_email: value.user_email, user_phone_number: value.user_phone_number
          }
          finalData.push(data)
        })
        setWishListData(finalData)
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      if (requestId === requestRef.current) {
        toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
      }
    }
    if (requestId === requestRef.current) {
      setTimeout(() => {
        setLoading(false);
      }, 1000);
    }

    return false;
  }

  // ***** CARTLIST_PRODUCT

  const getCartListApi = async (mbPagination: ICommonReportPagination) => {
    const requestId = ++requestRef.current;
    setLoading(true);

    try {
      const data = await GET_ALL_CARTLIST_PRODUCT(mbPagination);

      // Ignore if not latest request
      if (requestId !== requestRef.current) return;

      if (data.code === 200 || data.code === "200") {
        const finalData: any = data?.data?.map((value: any) => ({
          "User Name": value?.user_name,
          "User Email": value?.user_email,
          "User Phone Numer": value?.user_phone_numer,
          "Product Name": value?.product_name,
          "Product Sku": value?.product_sku,
          "Product Slug": value?.product_slug,
          "Product Image": value?.product_image,
          "Product Size": value?.product_size,
          "Product Length": value?.product_length,
          "Product Metal": value?.product_metal,
          "Product Karat": value?.product_karat,
          "Metal Tone": value?.Metal_tone,
          "Head Metal Tone": value?.head_metal_tone,
          "Shank Metal Tone": value?.shank_metal_tone,
          "Band Metal Tone": value?.band_metal_tone,
          "Is Band": value?.is_band,
          "Product Price": value?.product_price,
        }));

        setCartListData(finalData);
      } else {
        toast.error("Data Not Found");
      }
    } catch (e: any) {
      if (requestId === requestRef.current) {
        toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
      }
    }
    if (requestId === requestRef.current) {
      setLoading(false);
    }
  }


  // ***** TOP_SELLING_PRODUCT_LIST

  const getTopSellingProductListApi = async (mbPagination: ICommonReportPagination) => {
    const requestId = ++requestRef.current;
    setLoading(true);
    try {
      const data = await GET_ALL_TOP_SELLING_PRODUCT(mbPagination);
      if (data.code === 200 || data.code === "200") {

        const finalData: any = []
        data?.data?.map((value: any, index: any) => {
          const topSellingProducts: any = {
            "Order Count": value?.order_count,
            "Product Sku": value?.product_sku,
            "Product Name": value?.product_name,
            "Product Slug": value?.product_slug,
          }
          finalData.push(topSellingProducts)
        })

        setTopSellingProductData(finalData)

      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      if (requestId === requestRef.current) {
        toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
      }
    }
    if (requestId === requestRef.current) {
      setTimeout(() => {
        setLoading(false);
      }, 1000);
    }
    return false;
  }

  //********** useEffect **********//

  useEffect(() => {
    if (!reports || !startDate || !endDate) return;

    switch (reports) {
      case 1:
        getCustomerListApi({ start_date: startDate, end_date: endDate });
        break;
      case 2:
        getCustomerSubscriberListApi({ start_date: startDate, end_date: endDate });
        break;
      case 3:
        getWishListApi({ start_date: startDate, end_date: endDate });
        break;
      case 4:
        getCartListApi({ start_date: startDate, end_date: endDate });
        break;
      case 5:
        getTopSellingProductListApi({ start_date: startDate, end_date: endDate });
        break;
      default:
        break;
    }
  }, [reports, startDate, endDate]);

  const handleChange = (event: SelectChangeEvent) => {
    setReportsName(event.target.value as string)
  }

  const handleOnChange = (ranges: any) => {
    const start = ranges?.startDate;
    const end = ranges.endDate;
    setStartDate(start);
    setEndDate(end);

    if (!start || !end) {
      setError('Date range is required');

      return;

    } else {
      setError(null);
    }

    setActiveDate(start);
    setExpiryDate(end);
  };

  const exportToExcel = () => {

    if (reports === undefined || reports === "") {
      toast.error("Please select customer reports name")
    } else {
      let dataToExport: any[] = [];
      let fileName = '';

      if (reports === 1) {
        dataToExport = customerListData;
        fileName = "CustomerListDataSheet.xlsx";
      } else if (reports === 2) {
        dataToExport = customerSubscriberData;
        fileName = "CustomerSubscriberDataSheet.xlsx";
      } else if (reports === 3) {
        dataToExport = wishListData;
        fileName = "WishListDataSheet.xlsx";
      } else if (reports === 4) {
        dataToExport = cartListData;
        fileName = "CartListDataSheet.xlsx";
      } else if (reports === 5) {
        dataToExport = topSellingProductData;
        fileName = "TopSellingProductDataSheet.xlsx";
      }

      if (!reports || dataToExport.length === 0) {
        toast.error("Data Not Found");
        return;
      }

      const worksheet = XLSX.utils.json_to_sheet(dataToExport);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
      XLSX.writeFile(workbook, fileName);
    }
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

  return (
    <Grid container spacing={0}>
      <Grid item xs={12}>
        <CardHeader
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <CustomerReport />
            <span>Customer Reports</span>
          </Box>
        }
        action={
          <HelpButton href="https://tcc-web-document.vercel.app/docs/reports/customer-report" />
        }
      />
        <Card>
          <CardHeader title='Reports'></CardHeader>
          <Divider />
          <Box style={{ display: 'flex', marginTop: '50px', justifyContent: 'space-between' }}>
            <Grid item xs={12} sm={6} marginLeft={12} marginRight={5}>
              <TccSelect
                sx={{ mb: 4 }}
                fullWidth
                inputLabel="Customer Reports"
                label='Customer Reports'
                value={reports}
                id='controlled-select'
                onChange={handleChange}
                title='name'
                Options={customerReportArray}

              />
            </Grid>
            <Grid item xs={12} sm={6} marginRight={12}>
              <CustomDateRangePickerSingle
                range={{
                  startDate: activeDate,
                  endDate: expiryDate,
                  key: 'selection'
                }}
                onChange={handleOnChange}
              />

              {error && (
                <FormHelperText sx={{ color: 'error.main' }}>
                  {error}
                </FormHelperText>
              )}
            </Grid>
          </Box>

          <Box style={{ marginBottom: '50px', marginTop: '20px', display: 'flex', justifyContent: 'center' }}>
            <WebButton onClick={exportToExcel} variant='contained' isLoading={loading}>
              Download Excel
            </WebButton>
          </Box>
        </Card>
      </Grid>

    </Grid >
  )
}

export default CustomerReports
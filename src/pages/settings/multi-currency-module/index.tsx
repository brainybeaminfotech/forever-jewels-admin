import { yupResolver } from '@hookform/resolvers/yup'
import {
  Box,
  Button,
  Card,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Grid,
  Radio,
  RadioGroup,
  TextField,
  Typography
} from '@mui/material'
import axios from 'axios'
import Image from 'next/image'
import { useRouter } from 'next/router'
import { ChangeEvent, useEffect, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import toast from 'react-hot-toast'
import { appErrors, SEARCH_DELAY_TIME } from 'src/AppConstants'
import WebButton from 'src/componets/Button'
import HelpButton from 'src/componets/HelpButton'
import CurrencyIcon from 'src/componets/Icons/CurrencyIcon'
import TccDataTable from 'src/customComponents/data-table/table'
import DeleteDataModel from 'src/customComponents/delete-model'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import TccSelect from 'src/customComponents/Form-Elements/select'
import { usePermissions } from 'src/customComponents/IsDisabled'
import { ICommonPagination } from 'src/data/interface'
import {
  DEAFULT_MULTI_CURRENCY,
  MULTI_CURRENCY_ADD,
  MULTI_CURRENCY_DELETE,
  MULTI_CURRENCY_EDIT,
  MULTI_CURRENCY_GET_ALL,
  MULTI_CURRENCY_STATUS
} from 'src/services/AdminServices'
import GetPermissions from 'src/services/GetPermissions'
import { createPagination } from 'src/utils/sharedFunction'
import * as yup from 'yup'

const MultiCurrencyModule = () => {
  // ** Thousand Separator Data

  const thousandSeparatorData = [
    {
      id: 1,
      name: 'Comma'
    },
    {
      id: 2,
      name: 'Dot'
    },
    {
      id: 3,
      name: 'Space'
    }
  ]

  // ** Position Symbol Data

  const positionSymbolData = [
    {
      id: 1,
      value: 'Left'
    },
    {
      id: 2,
      value: 'Right'
    }
  ]

  const validCurrencyCodes = [
    'USD',
    'EUR',
    'GBP',
    'JPY',
    'INR',
    'AUD',
    'CAD',
    'CHF',
    'CNY',
    'SEK',
    'NZD',
    'BRL',
    'ZAR',
    'NGN',
    'RUB',
    'KRW',
    'MXN',
    'IDR',
    'TRY',
    'SAR',
    'AED',
    'SGD',
    'HKD'
  ]

  // ** Deafult Currency Schema

  const deafultCurrencySchema = yup.object().shape({
    deafultCurrency: yup.string().required('Deafult currency is a required field')
  })

  // ** Currency Formats Schema

  const currencyFormatSchema = yup.object().shape({
    currency_name: yup.string().required('Currency name is a required field'),
    sort_code: yup
      .string()
      .required('Currency code is required')
      .uppercase()
      .oneOf(validCurrencyCodes, 'Invalid currency code'),
    symbol: yup
      .string()
      .required('Symbol is a required field')
      .matches(/^[A-Za-z€£¥₹$₣₤₵₡₣₲₴₽₺₻₼₽₾\u200F]/, 'Invalid currency symbol'),
    thousand_token: yup.string().required('Thousand separator is a required field'),
    rate: yup.string().when([], {
      is: () => selectedRadioButtonValue === '1',
      then: yup.string().required('Exchange Rate is required field'),
      otherwise: yup.string().notRequired()
    }),
    api_url: yup.mixed().when([], {
      is: () => selectedRadioButtonValue === '2',
      then: yup.string().required('Api URL is required field'),
      otherwise: yup.string().notRequired()
    })
  })

  // **  States
  let timer: any
  const [deafultCurrencyId, setDeafultCurrencyId] = useState<string>('')
  const [deafultCurrencyResult, setDeafultCurrencyResult] = useState([])

  const [selectedRadioButtonValue, setselectedRadioButtonValue] = useState<string>('1')
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: '' })
  const [result, setResult] = useState<any>([])

  const [thousandTokenId, setthousandTokenId] = useState<number>(0)
  const [stateValue, setStateValue] = useState({
    id: '',
    currencyName: '',
    symbol: '',
    sortCode: '',
    thousandToken: 0,
    positionSymbolValue: 0,
    exchangeRate: '',
    apiUrlValue: '',
    deafultRateData: ''
  })

  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const [sectionTitle, setSectionTitle] = useState<'Add' | 'Edit'>('Add')
  const [showModel, setShowModel] = useState(false)
  const [isLoader, setIsLoader] = useState(false)
  const [isLoaderDeafultCurrency, setIsLoaderDeafultCurrency] = useState(false)
  const defaultCurrencyValues = {
    deafultCurrency: deafultCurrencyId
  }

  const currencyValues = {
    currency_name: stateValue.currencyName,
    symbol: stateValue.symbol,
    sort_code: stateValue.sortCode,
    thousand_token: stateValue.thousandToken,
    rate: '',
    api_url: stateValue.apiUrlValue
  }
  const router = useRouter()
  const currentPath = router.pathname
  const { isDisabledEdit } = usePermissions(currentPath)

  const {
    setValue: setDeafultCurrencyValue,
    control: deafultCurrencyontrol,
    handleSubmit: handleSubmitDeafultCurrency,
    formState: { errors: deafultCurrencyError },
    watch: watch
  } = useForm({
    defaultValues: defaultCurrencyValues,
    mode: 'onBlur',
    resolver: yupResolver(deafultCurrencySchema)
  })

  const {
    setValue: setCurrencyValue,
    control: currencyControl,
    handleSubmit: handleCurrencySubmit,
    watch: currencyWatch,
    formState: { errors: currencyErrors },
    reset: reset,
    getValues: getCurrencyValues,
    clearErrors
  } = useForm({
    defaultValues: currencyValues,
    mode: 'onBlur',
    resolver: yupResolver(currencyFormatSchema)
  })
  const thousand_token = currencyWatch('thousand_token')

  const currencyCodefind: any = currencyWatch('sort_code').toLocaleLowerCase()

  const handleChangeRadioButton = (event: ChangeEvent<HTMLInputElement>) => {
    setselectedRadioButtonValue((event.target as HTMLInputElement).value)
  }

  const scrollTop = () => {
    window.scrollTo(0, 0)
  }

  const editOnClickHandler = (data: any) => {
    const thousandTokenMapped = Number(
      data.thousand_token === ',' ? '1' : data.thousand_token === '.' ? '2' : data.thousand_token === '' ? '3' : ''
    )
    setthousandTokenId(
      Number(
        data.thousand_token === ',' ? '1' : data.thousand_token === '.' ? '2' : data.thousand_token === '' ? '3' : ''
      )
    )
    clearErrors()
    scrollTop()
    setCurrencyValue(
      'thousand_token',
      Number(
        data.thousand_token === ',' ? '1' : data.thousand_token === '.' ? '2' : data.thousand_token === '' ? '3' : ''
      )
    )
    setCurrencyValue('currency_name', data.currency)
    setCurrencyValue('sort_code', data.code)
    // setCurrencyValue('thousand_token', thousandTokenMapped)
    setCurrencyValue('symbol', data.symbol)
    setCurrencyValue('api_url', data.api_url)
    setCurrencyValue('rate', data.rate)
    setStateValue(prevState => ({
      ...prevState,
      id: data.id,
      exchangeRate: Number(data.rate).toFixed(2),
      apiUrlValue: data.api_url === null ? '' : data.api_url,
      positionSymbolValue: Number(
        data.symbol_placement === 'left' ? '1' : data.symbol_placement === 'right' ? '2' : ''
      ),
      thousandToken: thousandTokenMapped
    }))
    setselectedRadioButtonValue(data.exchange_rate_type === 'manually' ? '1' : '2')
    setSectionTitle('Edit')
  }

  const deleteOnClickHandler = async (data: any) => {
    setStateValue(prevState => ({
      ...prevState,
      id: data.id
    }))
    setShowModel(!showModel)
  }

  // ** MULTI CURRENCY LIST API

  const getDeafultCurrencyApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await MULTI_CURRENCY_GET_ALL(mbPagination)
      if (data?.code === 200 || data?.code === '200') {
        setDeafultCurrencyResult(data?.data)
        const deafultDataId: any = data?.data?.find((item: any) => item?.is_default === '1')
        setDeafultCurrencyId(deafultDataId?.id)
        setDeafultCurrencyValue('deafultCurrency', deafultDataId?.id)
      } else {
        return toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setIsLoadingNew(false)
    }

    return false
  }

  useEffect(() => {
    getDeafultCurrencyApi({ no_pagination: 1, is_active: '1' })
  }, [])

  const getAllApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await MULTI_CURRENCY_GET_ALL(mbPagination)
      if (data.code === 200 || data.code === '200') {
        setPagination(data.data.pagination)
        const finalData: any[] = []
        data.data.result.map((value: any) => {
          const data: any = {
            id: value?.id,
            api_key: value?.api_key,
            api_url: value?.api_url === null ? '' : value?.api_url,
            code: value?.code,
            currency: value?.currency,
            created_date: value?.created_date,
            exchange_rate_type: value?.exchange_rate_type,
            is_active: value?.is_active,
            is_default: value?.is_default,
            is_use_api: value?.is_use_api,
            rate: value?.rate,
            symbol: value?.symbol,
            symbol_placement: value?.symbol_placement,
            thousand_token: value?.thousand_token
          }
          finalData.push(data)
        })
        setResult(finalData)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }
  // useEffect(() => {
  //   getAllApi({ ...pagination });
  // }, []);

  const handleChangePerPageRows = (perPageRows: any) => {
    getAllApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getAllApi({
      ...pagination,
      sort_by: orderSort == undefined ? 'id' : orderSort.map((t: any) => t.field),
      order_by: orderSort == undefined ? 'DESC' : orderSort.map((t: any) => t.sort)
    })
  }

  // const searchBusinessUser = async () => {
  //   if (timer) {
  //     clearTimeout(timer);
  //   }

  //   timer = setTimeout(() => {
  //     getAllApi({ ...pagination, current_page: 1 });
  //   }, SEARCH_DELAY_TIME);
  // }

  // useEffect(() => {
  //   searchBusinessUser();
  // }, []);

  // ** DEAFULT MULTI CURRENCY API
  const deafultMultiCurrency = async (value: any) => {
    setIsLoaderDeafultCurrency(true)
    try {
      const data = await DEAFULT_MULTI_CURRENCY(value.deafultCurrency)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        getDeafultCurrencyApi({ no_pagination: 1, is_active: '1' })
        getAllApi(pagination)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setIsLoaderDeafultCurrency(false)
    }

    return false
  }

  // ** ADD CURRENCY API

  const addApi = async (data: any) => {
    setIsLoader(true)
    const payload = {
      currency: data.currency_name,
      symbol_placement: stateValue.positionSymbolValue === 1 ? 'left' : 'right',
      code: data.sort_code,
      symbol: data.symbol,
      thousand_token:
        data.thousand_token === '1' ? ',' : data.thousand_token === '2' ? '.' : data.thousand_token === '3' ? ' ' : '',
      is_use_api: selectedRadioButtonValue !== '2' ? '0' : '1',
      api_key: '',
      exchange_rate_type: selectedRadioButtonValue === '1' ? 'manually' : 'free-api',
      ...(selectedRadioButtonValue === '1' ? { rate: data.rate } : { api: data.api_url })
    }
    try {
      const data = await MULTI_CURRENCY_ADD(payload)
      if (data.code === 200 || data.code === '200') {
        reset()
        setStateValue(prevState => ({
          ...prevState,
          positionSymbolValue: 0
        }))
        setselectedRadioButtonValue('1')
        toast.success(data.message)
        getDeafultCurrencyApi({ no_pagination: 1, is_active: '1' })
        getAllApi(pagination)
      } else {
         toast.error(data?.data?.data[0]?.msg)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
        position: 'top-right'
      })
    } finally {
      setIsLoader(false)
    }

    return false
  }

  // ** EDIT CURRENCY API

  const editApi = async (data: any) => {
    setIsLoader(true)
    const payload = {
      currency: data.currency_name,
      symbol_placement: String(stateValue.positionSymbolValue) === '1' ? 'left' : 'right',
      code: data.sort_code,
      symbol: data.symbol,
      thousand_token:
        data.thousand_token === '1' ? ',' : data.thousand_token === '2' ? '.' : data.thousand_token === '3' ? ' ' : '',
      is_use_api: selectedRadioButtonValue !== '2' ? '0' : '1',
      api_key: '',
      exchange_rate_type: selectedRadioButtonValue === '1' ? 'manually' : 'free-api',
      ...(selectedRadioButtonValue === '1' ? { rate: data.rate } : { api: data.api_url })
    }
    try {
      const data = await MULTI_CURRENCY_EDIT(stateValue.id, payload)
      if (data.code === 200 || data.code === '200') {
        reset()
        setStateValue(prevState => ({
          ...prevState,
          positionSymbolValue: 0
        }))
        setselectedRadioButtonValue('1')
        toast.success(data.message)
        getDeafultCurrencyApi({ no_pagination: 1, is_active: '1' })
        getAllApi(pagination)
      } else {
        return toast.error(data?.data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
        position: 'top-right'
      })
    } finally {
      setIsLoader(false)
    }

    return false
  }

  // ** DELETE CURRENCY API

  const toggleModel = (showdata: any) => {
    setShowModel(showdata)
  }

  const deleteApi = async () => {
    try {
      const data = await MULTI_CURRENCY_DELETE(stateValue.id)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        setShowModel(!showModel)
        getDeafultCurrencyApi({ no_pagination: 1, is_active: '1' })
        getAllApi(pagination)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }

  // ** STATUS CURRENCY API

  const statusApi = async (checked: boolean, row: any) => {
    try {
      const data = await MULTI_CURRENCY_STATUS(row.id)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        getAllApi(pagination)
        getDeafultCurrencyApi({ no_pagination: 1, is_active: '1' })
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }

  // ** RATE API
  const rateApi = async () => {
    const deafultCurrencyfind: any = deafultCurrencyResult?.find((item: any) => item.is_default === '1')
    const deafultCurrencyCode: any = deafultCurrencyfind?.code.toLowerCase()
    const todayDate = new Date().toISOString().slice(0, 10)
    await axios
      .get(`https://${todayDate}.currency-api.pages.dev/v1/currencies/${deafultCurrencyCode}.json`)
      .then(response => {
        setStateValue(prevState => ({
          ...prevState,
          deafultRateData: response.data[deafultCurrencyCode]
        }))
      })
      .catch(error => {
        toast.error(error?.response?.data?.message || error.message || 'Something went wrong')
      })
  }

  useEffect(() => {
    if (deafultCurrencyResult?.length !== 0) {
      rateApi()
    }
  }, [deafultCurrencyResult])

  useEffect(() => {
    if (stateValue?.id?.length === 0) {
      setCurrencyValue('rate', stateValue.deafultRateData[currencyCodefind])
    } else {
      if (getCurrencyValues('rate')?.length === 0) {
        setCurrencyValue('rate', stateValue.deafultRateData[currencyCodefind])
      } else {
        setCurrencyValue('rate', getCurrencyValues('rate'))
      }
    }
    if (currencyCodefind) {
      clearErrors('rate')
    }
  }, [currencyCodefind, getCurrencyValues('rate')])

  const currentpath = router.pathname

  const permissions = GetPermissions(currentpath)

  const column = [
    {
      width: 100,
      headerName: 'Action',
      field: 'action',
      edit: 'edit',
      editOnClick: editOnClickHandler,
      deleted: 'deleted',
      nameAction: permissions,
      deletedOnClick: deleteOnClickHandler
    },
    {
      width: 160,

      value: 'currency',
      headerName: 'currency name',
      field: 'currency',
      text: 'text'
    },
    {
      width: 160,

      value: 'symbol',
      headerName: 'symbol',
      field: 'symbol',
      text: 'text'
    },
    {
      width: 180,

      value: 'code',
      headerName: 'sort code',
      field: 'code',
      text: 'text'
    },
    {
      width: 200,

      value: 'rate',
      headerName: 'Exchange Rate',
      field: 'rate',
      text: 'text'
    },
    {
      width: 150,

      headerName: 'status',
      field: 'active',
      status: 'status',
      value: 'is_active'
    },
    {
      width: 100,

      headerName: 'status',
      field: 'is_active',
      switch: 'switch',
      value: 'is_active',
      nameAction: permissions,
      SwitchonChange: statusApi
    }
  ]

  const onDeafultCurrencySubmit = (data: any) => {
    deafultMultiCurrency(data)
  }

  const onCurrencySubmit = (data: any) => {
    if (sectionTitle === 'Add') {
      addApi(data)
    } else {
      editApi(data)
    }
  }

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
      <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <CurrencyIcon />

            <Typography
              sx={{
                fontSize: '15px !important',
                fontWeight: 500,
                color: 'black',
                marginLeft: '10px',
                marginRight: '10px',
              }}
            >
              MULTI CURRENCY
            </Typography>

            <Typography
              sx={{
                fontSize: '15px !important',
                fontWeight: 500,
                color: 'black',
                marginRight: '10px',
              }}
            >
              /
            </Typography>

            <Typography
              sx={{
                fontSize: '15px !important',
                color: 'black',
                marginRight: '10px',
              }}
            >
              {sectionTitle} Currency
            </Typography>
          </Box>

          <HelpButton href="https://tcc-web-document.vercel.app/docs/settings/multi-currency" />
        </Box>
        <Box sx={{ marginTop: '25px' }}>
          <Card sx={{ padding: '25px' }}>
            <Box>
              <form onSubmit={handleSubmitDeafultCurrency(onDeafultCurrencySubmit)}>
                <Typography sx={{ fontSize: '15px !important', fontWeight: '500', color: 'black', mb: '20px' }}>
                  System Default Currency
                </Typography>

                <FormControl fullWidth>
                  <Controller
                    name='deafultCurrency'
                    control={deafultCurrencyontrol}
                    rules={{ required: true }}
                    render={({ field }: any) => (
                      <TccSelect
                        sx={{ mb: 4 }}
                        fullWidth
                        disabled={isDisabledEdit}
                        label='Set Default Currency'
                        value={deafultCurrencyId}
                        id='controlled-select'
                        onChange={(event: any) => setDeafultCurrencyId(event.target.value)}
                        title='currency'
                        error={Boolean(deafultCurrencyError.deafultCurrency)}
                        Options={deafultCurrencyResult}
                        {...field}
                      />
                    )}
                  />
                  {deafultCurrencyError.deafultCurrency && (
                    <FormHelperText sx={{ color: 'error.main', mt: '-4px' }}>
                      {deafultCurrencyError.deafultCurrency.message}
                    </FormHelperText>
                  )}
                </FormControl>
                <WebButton
                  disabled={isDisabledEdit}
                  isLoading={isLoaderDeafultCurrency}
                  sx={{ float: 'right' }}
                  type='submit'
                  variant='contained'
                >
                  Submit
                </WebButton>
              </form>
            </Box>
          </Card>
        </Box>
        <Box sx={{ marginTop: '15px' }}>
          <Card sx={{ padding: '25px' }}>
            <Box>
              <Typography
                variant='h2'
                sx={{ fontSize: '15px !important', fontWeight: '500', color: 'black', marginBottom: '20px' }}
              >
                Set Currency Formats
              </Typography>
              <form onSubmit={handleCurrencySubmit(onCurrencySubmit)}>
                <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
                  <Grid item xs={4}>
                    <FormControl fullWidth>
                      <Controller
                        name='currency_name'
                        control={currencyControl}
                        rules={{ required: true }}
                        render={({ field }: any) => (
                          <TccInput
                            fullWidth
                            disabled={isDisabledEdit}
                            label='Currency Name'
                            size='small'
                            value={stateValue.currencyName || ''}
                            onChange={(event: any) =>
                              setStateValue(prevState => ({
                                ...prevState,
                                currencyName: event.target.value
                              }))
                            }
                            error={Boolean(currencyErrors.currency_name)}
                            {...field}
                          />
                        )}
                      />
                      {currencyErrors.currency_name && (
                        <FormHelperText sx={{ color: 'error.main', mb: 4 }}>
                          {currencyErrors.currency_name.message}
                        </FormHelperText>
                      )}
                    </FormControl>
                  </Grid>
                  <Grid item xs={4}>
                    <FormControl fullWidth>
                      <Controller
                        name='symbol'
                        control={currencyControl}
                        rules={{ required: true }}
                        render={({ field }: any) => (
                          <TccInput
                            disabled={isDisabledEdit}
                            fullWidth
                            size='small'
                            label='Symbol'
                            value={stateValue.symbol || ''}
                            onChange={(event: any) =>
                              setStateValue(prevState => ({
                                ...prevState,
                                symbol: event.target.value
                              }))
                            }
                            error={Boolean(currencyErrors.symbol)}
                            {...field}
                          />
                        )}
                      />
                      {currencyErrors.symbol && (
                        <FormHelperText sx={{ color: 'error.main', mb: 4 }}>
                          {currencyErrors.symbol.message}
                        </FormHelperText>
                      )}
                    </FormControl>
                  </Grid>
                  <Grid item xs={4}>
                    <FormControl fullWidth>
                      <Controller
                        name='sort_code'
                        control={currencyControl}
                        rules={{ required: true }}
                        render={({ field }: any) => (
                          <TccInput
                            disabled={isDisabledEdit}
                            fullWidth
                            label='Sort Code'
                            size='small'
                            value={stateValue.sortCode || ''}
                            onChange={(event: any) =>
                              setStateValue(prevState => ({
                                ...prevState,
                                sortCode: event.target.value
                              }))
                            }
                            error={Boolean(currencyErrors.sort_code)}
                            {...field}
                          />
                        )}
                      />
                      {currencyErrors.sort_code && (
                        <FormHelperText sx={{ color: 'error.main', mb: 4 }}>
                          {currencyErrors.sort_code.message}
                        </FormHelperText>
                      )}
                    </FormControl>
                  </Grid>
                  <Grid item xs={6}>
                    <TccSelect
                      fullWidth
                      sx={{ mt: 4 }}
                      disabled={isDisabledEdit}
                      label='Position Symbol'
                      id='controlled-select'
                      value={stateValue.positionSymbolValue || ''}
                      onChange={(event: any) =>
                        setStateValue(prevState => ({
                          ...prevState,
                          positionSymbolValue: event.target.value
                        }))
                      }
                      title='value'
                      Options={positionSymbolData}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <FormControl fullWidth>
                      <Controller
                        name='thousand_token'
                        control={currencyControl}
                        rules={{ required: true }}
                        render={({ field }: any) => (
                          <TccSelect
                            sx={{ mt: 4 }}
                            disabled={isDisabledEdit}
                            label='Thousand Separator'
                            fullWidth
                            value={thousandTokenId}
                            id='controlled-select'
                            onChange={(event: any) => setthousandTokenId(event.target.value)}
                            title='name'
                            error={Boolean(currencyErrors.thousand_token)}
                            Options={thousandSeparatorData}
                            {...field}
                          />
                        )}
                      />
                      {currencyErrors.thousand_token && (
                        <FormHelperText sx={{ color: 'error.main', mb: 4 }}>
                          {currencyErrors.thousand_token.message}
                        </FormHelperText>
                      )}
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} mt={4}>
                    <InputFieldWrapper label='Exchange Rate Type'>
                      <RadioGroup
                        row
                        aria-label='controlled'
                        name='controlled'
                        value={selectedRadioButtonValue}
                        onChange={handleChangeRadioButton}
                      >
                        <FormControlLabel value='1' control={<Radio disabled={isDisabledEdit} />} label='Manual' />
                        <FormControlLabel value='2' control={<Radio disabled={isDisabledEdit} />} label='API' />
                      </RadioGroup>
                    </InputFieldWrapper>
                  </Grid>
                  {selectedRadioButtonValue === '1' && (
                    <Grid item xs={12} mt={4}>
                      <FormControl fullWidth>
                        <Controller
                          name='rate'
                          control={currencyControl}
                          rules={{ required: true }}
                          render={({ field }: any) => (
                            <TccInput
                              label='Exchange Rate'
                              type='number'
                              fullWidth
                              size='small'
                              disabled={isDisabledEdit}
                              value={stateValue.exchangeRate || ''}
                              onChange={(event: any) =>
                                setStateValue(prevState => ({
                                  ...prevState,
                                  exchangeRate: event.target.value
                                }))
                              }
                              {...field}
                              error={Boolean(currencyErrors.rate)}
                            />
                          )}
                        />
                        {currencyErrors.rate && (
                          <FormHelperText sx={{ color: 'error.main', mb: 4 }}>
                            {currencyErrors.rate.message}
                          </FormHelperText>
                        )}
                      </FormControl>
                    </Grid>
                  )}
                  {selectedRadioButtonValue === '2' && (
                    <Grid item xs={12} mt={4}>
                      <FormControl fullWidth>
                        <Controller
                          name='api_url'
                          control={currencyControl}
                          rules={{ required: true }}
                          render={({ field }: any) => (
                            <TccInput
                              disabled={isDisabledEdit}
                              fullWidth
                              label='API'
                              size='small'
                              value={stateValue.apiUrlValue || ''}
                              onChange={(event: any) =>
                                setStateValue(prevState => ({
                                  ...prevState,
                                  apiUrlValue: event.target.value
                                }))
                              }
                              error={Boolean(currencyErrors.api_url)}
                              {...field}
                            />
                          )}
                        />
                        {currencyErrors.api_url && (
                          <FormHelperText sx={{ color: 'error.main', mb: 4 }}>
                            {currencyErrors.api_url.message}
                          </FormHelperText>
                        )}
                      </FormControl>
                    </Grid>
                  )}
                  <Grid item xs={12}>
                    <WebButton
                      isLoading={isLoader}
                      sx={{ float: 'right', marginLeft: '10px', width: '100px', marginTop: '20px' }}
                      disabled={isDisabledEdit}
                      variant='contained'
                      type='submit'
                    >
                      {sectionTitle === 'Add' ? 'Submit' : 'Edit'}
                    </WebButton>
                    <WebButton
                      sx={{ float: 'right', width: '100px', marginTop: '20px' }}
                      variant='contained'
                      type='button'
                      onClick={() => {
                        reset()
                        setStateValue(prevState => ({
                          ...prevState,
                          id: '',
                          positionSymbolValue: 0
                        }))
                        setselectedRadioButtonValue('1')
                        setSectionTitle('Add')
                      }}
                    >
                      Cancel
                    </WebButton>
                  </Grid>
                  <Grid item xs={12} sx={{ mt: '20px' }}>
                    <TccDataTable
                      isLoading={isLoadingNew}
                      column={column}
                      rows={result}
                      handleSortChanges={handleChangeSortBy}
                      pageSize={parseInt(pagination.per_page_rows.toString())}
                      rowCount={pagination.total_items}
                      page={pagination.current_page - 1}
                      onPageChange={handleChangePerPageRows}
                      iconTitle='Multi Currency'
                    />
                  </Grid>
                </Grid>
              </form>
            </Box>
          </Card>
        </Box>
      </Grid>
      <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={deleteApi} />
    </Grid>
  )
}
export default MultiCurrencyModule

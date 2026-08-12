/* eslint-disable react-hooks/rules-of-hooks */
import React, { useState, useRef, useEffect } from 'react'
import {
  Box,
  Card,
  Typography,
  TextField,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormControl,
  FormLabel,
  Switch,
  Button,
  Grid,
  InputAdornment,
  FormHelperText,
  Select,
  Chip,
  IconButton
} from '@mui/material'
import { useForm, Controller } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'
import DeleteIcon from '@mui/icons-material/Delete'
import { Label14Medium, Label16Regular, SettingPrimaryLabel } from 'src/componets/typography'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import CustomDatePickerSingle from 'src/customComponents/Form-Elements/single-date-picker'
import { min } from 'date-fns'
import {
  ADD_OFFER_AND_DISCOUNT,
  ADD_PRODUCT_DROPDOWN_LIST_OFFER,
  EDIT_OFFER_EDIT_DISCOUNT,
  GENERATE_RANDOM_CODE,
  GET_ALL_OFFER_AND_DISCOUNTBY_ID,
  GET_CONFIGURATOR_DETAIL_OFFER,
  PRODUCT_SKU_LIST_OFFERS
} from 'src/services/AdminServices'
import toast from 'react-hot-toast'
import { appErrors, FIELD_REQUIRED, useISTUTC, useUTCToLocal } from 'src/AppConstants'
import { couponType, discount_based_on, offerMethod, offerType, product_type, productFor } from 'src/data/enum'
import BrokenSort from 'src/componets/Icons/BrokenSort'
import moment from 'moment'
import { useRouter } from 'next/router'
import WebButton from 'src/componets/Button'
import { Icon } from '@iconify/react'

const validationSchema = yup
  .object()
  .shape({
    active: yup.boolean(),
    orderAmount: yup
  .number()
  .transform((value, originalValue) => (originalValue === '' || originalValue === null ? undefined : value))
  .when(['$totalAmount', 'discountOn'], {
    is: (totalAmount: boolean, discountOn: string) =>
      totalAmount === true &&
      (discountOn === offerType?.OrderType || discountOn === offerType?.order_with_free_product),
    then: schema =>
      schema
        .typeError('Order amount is required')
        .required('Order amount is required')
        .positive('Order amount must be greater than 0')
        .test('max-length', 'Maximum 6 digits allowed', value => {
          if (value === undefined || value === null) return true
          
return value.toString().replace('.', '').length <= 6
        }),
    otherwise: schema => schema.notRequired()
  }),
    offer_name: yup.string().required('Offer name is required'),
    method: yup.string().required('Method is required'),
    discountCode: yup.string().when('method', {
      is: offerMethod?.manually,
      then: schema => schema.required('Discount code is required'),
      otherwise: schema => schema.notRequired()
    }),
    discountOn: yup.string().required('Discount on is required'),
    productType: yup.string().required('Product type is required'),
    selectBasedOn: yup
      .string()
      .nullable()
      .when('discountOn', {
        is: offerType?.ProductType, // or the value for product type
        then: schema => schema.required('Select based on is required'),
        otherwise: schema => schema.notRequired()
      }),
    selectedProducts: yup.array().when(['selectBasedOn', 'discountOn'], {
      is: (selectBasedOn: any, discountOn: any) =>
        selectBasedOn === discount_based_on?.Products && discountOn === offerType?.ProductType,
      then: schema => schema.min(1, 'Please select at least one product'),
      otherwise: schema => schema.notRequired()
    }),
    selectedBuyProduct: yup.array().when('discountOn', {
      is: offerType?.BuyXGetY,
      then: schema => schema.min(1, 'Please select at least one Product'),
      otherwise: schema => schema.notRequired()
    }),
    selectedGetProduct: yup.array().when('discountOn', {
      is: offerType?.BuyXGetY,
      then: schema => schema.min(1, 'Please select at least one Product'),
      otherwise: schema => schema.notRequired()
    }),
    selectedGiftProduct: yup.array().when('discountOn', {
      is: offerType?.order_with_free_product,
      then: schema => schema.min(1, 'Please select at least one Product'),
      otherwise: schema => schema.notRequired()
    }),
    discountType: yup.string().required('Discount type is required'),
    selectedCategories: yup.array().when(['selectBasedOn', 'discountOn'], {
      is: (selectBasedOn: any, discountOn: any) =>
        selectBasedOn === discount_based_on?.Categories && discountOn === offerType?.ProductType,
      then: schema => schema.min(1, 'Please select at least one category'),
      otherwise: schema => schema.notRequired()
    }),

    selectedCollections: yup.array().when(['selectBasedOn', 'discountOn'], {
      is: (selectBasedOn: any, discountOn: any) =>
        selectBasedOn === discount_based_on?.Collections && discountOn === offerType?.ProductType,
      then: schema => schema.min(1, 'Please select at least one collection'),
      otherwise: schema => schema.notRequired()
    }),

    selectedStyles: yup.array().when(['selectBasedOn', 'discountOn'], {
      is: (selectBasedOn: any, discountOn: any) =>
        selectBasedOn === discount_based_on?.Styles && discountOn === offerType?.ProductType,
      then: schema => schema.min(1, 'Please select at least one style'),
      otherwise: schema => schema.notRequired()
    }),

    minPrice: yup
      .number()
      .nullable()
      .transform((value, originalValue) => {
        return originalValue === '' ? undefined : value
      })
      .min(0, 'Minimum price must be a positive number'),
    maxPrice: yup
      .number()
      .nullable()
      .transform((value, originalValue) => {
        return originalValue === '' ? undefined : value
      })
      .min(0, 'Maximum price must be a positive number'),
    combine_with_automatic_offer: yup.string().when('method', {
      is: offerMethod?.manually,
      then: schema => schema.required('This field is required'),
      otherwise: schema => schema.notRequired()
    }),
    discountAmount: yup
      .number()
      .transform((value, originalValue) => (originalValue === '' || originalValue === null ? undefined : value))
      .when('discountType', {
        is: (val: string) => val !== productFor?.Free,
        then: schema =>
          schema
            .typeError('Discount amount is required')
            .required('Discount amount is required')
            .positive('Discount amount must be greater than 0')
            .test('max-length', 'Maximum 6 digits allowed', value => {
              if (value === undefined || value === null) return true
              
return value.toString().replace('.', '').length <= 6
            })
            .test('percentage-validation', 'Percentage must be between 1-99%', function (value) {
              const { discountType } = this.parent
              if (discountType === couponType?.PercentageDiscount && value !== undefined) {
                return value >= 1 && value <= 99
              }
              
return true
            })
            .test('decimal-places', 'Maximum 2 decimal places allowed', function (value) {
              if (value !== undefined) {
                const decimalPlaces = value.toString().split('.')[1]?.length || 0
                
return decimalPlaces <= 2
              }
              
return true
            }),
        otherwise: schema => schema.notRequired()
      }),
    usageLimitType: yup.string(),
    perUserLimit: yup
      .number()
      .transform((value, originalValue) => {
        return originalValue === '' ? undefined : value
      })
      .required('Per user limit is required')
      .positive('Per user limit must be a positive number'),
    overallLimit: yup
      .number()
      .transform((value, originalValue) => {
        return originalValue === '' ? undefined : value
      })
      .required('Overall limit is required')
      .positive('Overall limit must be a positive number'),
    userSelection: yup.string().required('User selection is required'),
    segment: yup.string().when('userSelection', {
      is: 'segment',
      then: schema => schema.required('Segment is required'),
      otherwise: schema => schema.notRequired()
    }),

    startDate: yup
      .date()
      .required('Starting date is required')
      .test('future-date', 'Start date must be in the future', function (value) {
        if (!value) return true

        // Skip future-date validation if action is 'edit'
        if (typeof window !== 'undefined') {
          const urlParams = new URLSearchParams(window.location.search)
          const actionParam = urlParams.get('action')
          if (actionParam === 'edit') return true
        }
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const selectedDate = new Date(value)
        selectedDate.setHours(0, 0, 0, 0)
        
return selectedDate >= today
      }),
    startTime: yup
      .string()
      .required('Starting time is required')
      .test('future-time', 'Start time must be in the future', function (value) {
        if (!value) return true

        // Skip future-time validation if action is 'edit'
        if (typeof window !== 'undefined') {
          const urlParams = new URLSearchParams(window.location.search)
          const actionParam = urlParams.get('action')
          if (actionParam === 'edit') return true
        }
        const { startDate } = this.parent
        if (!startDate) return true
        const today = new Date()
        const selectedDate = new Date(startDate)

        // If start date is today, check if time is in the future
        if (selectedDate.toDateString() === today.toDateString()) {
          const currentTime = today.getHours() * 60 + today.getMinutes()
          const [hours, minutes] = value.split(':').map(Number)
          const selectedTime = hours * 60 + minutes
          
return selectedTime > currentTime
        }

        // If start date is in the future, any time is allowed
        return true
      }),
    endDate: yup.date(),
    endTime: yup.string().when(['showEndDateTime', 'showRecurringSchedule'], {
      is: (showEndDateTime: any, showRecurringSchedule: any) =>
        showEndDateTime === true || showRecurringSchedule === true,
      then: schema => schema.required('End time is required when end date/time is enabled'),
      otherwise: schema => schema.notRequired()
    }),
    showEndDateTime: yup.boolean(),
    showRecurringSchedule: yup.boolean(),
    recurringFrequency: yup.number().when('showRecurringSchedule', {
      is: true,
      then: schema => schema.required('Frequency is required').min(1, 'Frequency must be at least 1'),
      otherwise: schema => schema.notRequired()
    }),
    recurringUnit: yup.string().when('showRecurringSchedule', {
      is: true,
      then: schema => schema.required('Unit is required'),
      otherwise: schema => schema.notRequired()
    }),
    maxDiscountAmount: yup
      .number()
      .nullable()
      .transform((value, originalValue) => {
        return originalValue === '' ? undefined : value
      }),
    selectedDays: yup.array().when('showRecurringSchedule', {
      is: true,
      then: schema => schema.min(1, 'At least one day must be selected'),
      otherwise: schema => schema.notRequired()
    }),
    timeRangeStart: yup.string().when('showRecurringSchedule', {
      is: true,
      then: schema => schema.required('Start time is required'),
      otherwise: schema => schema.notRequired()
    }),
    timeRangeEnd: yup.string().when('showRecurringSchedule', {
      is: true,
      then: schema => schema.required('End time is required'),
      otherwise: schema => schema.notRequired()
    })
  })
  .test('end-date-time-validation', 'End date and time must be after start date and time', function (values) {
    const { startDate, endDate, startTime, endTime, showEndDateTime } = values

    if (showEndDateTime && startDate && endDate && startTime && endTime) {
      const startDateTime = new Date(`${startDate.toDateString()} ${startTime}`)
      const endDateTime = new Date(`${endDate.toDateString()} ${endTime}`)

      if (endDateTime <= startDateTime) {
        return this.createError({
          path: 'endDate',
          message: 'End date and time must be after start date and time'
        })
      }
    }

    return true
  })

type Product = {
  id: number
  name: string
  sku: string
  price: number
  image: string
  product_id: number
  product_name: string
  product_sku: string
}

type Collection = { id: number; name: string; collection_id: number; collection_name: string }
type Styles = { id: number; name: string; slug: string; style_id: number; style_name: string }
export default function DiscountConfiguration() {
  // states
  const [searchQuery, setSearchQuery] = useState('')
  const [searchQueryGet, setSearchQueryGet] = useState('')
  const [filteredDataById, setFilteredDataById] = useState<any>([])
  const [showDropdown, setShowDropdown] = useState(false)
  const [showDropdownGet, setShowDropdownGet] = useState(false)
  const [openStartPicker, setOpenStartPicker] = useState(false)
  const [openEndPicker, setOpenEndPicker] = useState(false)
  const [totalAmount, setTotalAmount] = useState(true)
  const [totalQuantity, setTotalQuantity] = useState(false)

  const [buyQuantity, setBuyQuantity] = useState(1)
  const [getQuantity, setGetQuantity] = useState(1)
  const [maxUses, setMaxUses] = useState(1)

  const [discountAmount, setDiscountAmount] = useState<any>(100)
  const [quantity, setQuantity] = useState(1)
  const [durationCount, setDurationCount] = useState(1)
  const [showDropdownBuy, setShowDropdownBuy] = useState(false)
  const [configuratorState, setConfiguratorState] = useState({
    isRingConfigurator: false,
    isBraceletConfigurator: false,
    isThreeStoneConfigurator: false,
    isBirthStoneConfigurator: false,
    isEternityBandConfigurator: false,
    isStudConfigurator: false,
    isPendantConfigurator: false
  })

  type Category = { id: number; parent_id?: number; category_id: number; category_name: string }

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors, isSubmitting },
    reset
  } = useForm<{
    active: boolean
    offer_name: string
    offer_description: string
    method: string
    discountCode: string
    discountOn: string
    productType: string
    selectBasedOn: string
    minPrice: number
    maxPrice: number
    selectedCategories: Category[]
    selectedStyles: any[]
    selectedEvents: any[]
    selectedProducts: Product[]
    selectedBuyProduct: Product[]
    selectedGetProduct: Product[]
    selectedGiftProduct: Product[]
    selectedCollections: Product[]
    discountType: string
    discountAmount: number | undefined
    usageLimitType: string
    perUserLimit: number | undefined
    overallLimit: number | undefined
    userSelection: string
    segment: string
    startDate: Date
    startTime: string
    endDate: Date | null
    endTime: string
    showEndDateTime: boolean
    showRecurringSchedule: boolean
    recurringFrequency: number
    recurringUnit: string
    selectedDays: string[]
    timeRangeStart: any
    timeRangeEnd: any
    maxDiscountAmount: number | string | undefined
    combine_with_automatic_offer: any
    orderAmount: number | undefined
  }>({
    resolver: yupResolver(validationSchema),
    context: { totalAmount },
    defaultValues: {
      active: true,
      offer_name: '',
      offer_description: '',
      method: offerMethod?.manually,
      discountCode: '',
      discountOn: offerType?.ProductType,
      productType: product_type.DynamicSingleProduct,
      selectBasedOn: discount_based_on?.Products,
      minPrice: 0,
      maxPrice: 0,
      selectedCategories: [],
      selectedCollections: [],
      selectedProducts: [],
      selectedDays: [],
      selectedBuyProduct: [],
      selectedGetProduct: [],
      selectedGiftProduct: [],
      discountType: couponType?.FixedAmountDiscount,
      discountAmount: undefined,
      usageLimitType: 'perUser',
      perUserLimit: undefined,
      overallLimit: undefined,
      userSelection: 'all',
      segment: "Customer who haven't purchased",
      startDate: new Date(),
      startTime: '12:00',
      endDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
      endTime: '12:00',
      showEndDateTime: false,
      showRecurringSchedule: false,
      recurringFrequency: 1,
      recurringUnit: 'weeks',
      timeRangeStart: '12:00',
      timeRangeEnd: '23:59',
      maxDiscountAmount: '',
      combine_with_automatic_offer: '',
      selectedStyles: [],
      orderAmount: undefined
    }
  })

  const router = useRouter()

  // Watch specific fields instead of all fields to prevent unnecessary re-renders
  const productType = watch('productType')
  const selectBasedOn = watch('selectBasedOn')
  const method = watch('method')
  const discountType = watch('discountType')
  const userSelection = watch('userSelection')
  const showEndDateTime = watch('showEndDateTime')
  const showRecurringSchedule = watch('showRecurringSchedule')
  const selectedProducts = watch('selectedProducts')
  const selectedBuyProduct = watch('selectedBuyProduct')
  const selectedGetProduct = watch('selectedGetProduct')
  const selectedGiftProduct = watch('selectedGiftProduct')
  const selectedCategories = watch('selectedCategories')
  const selectedStyles = watch('selectedStyles')
  const selectedCollections = watch('selectedCollections')
  const recurringUnit = watch('recurringUnit')
  const startDate = watch('startDate')
  const startTime = watch('startTime')
  const endDate = watch('endDate')
  const discountOn:any = watch('discountOn')
  const selectedDays = watch('selectedDays')
  const combine_with_automatic_offer = watch('combine_with_automatic_offer')

  // constants
  const { id, action } = router.query

  const productTypes = [
    {
      name: 'Dynamic single product',
      value: product_type.DynamicSingleProduct
    },
    {
      name: 'Variant single product',
      value: 'variant_single_product'
    },
    ...(configuratorState.isRingConfigurator
      ? [{ name: 'Ring Configurator', value: product_type.RingConfigurator }]
      : []),
    ...(configuratorState.isThreeStoneConfigurator
      ? [{ name: 'Three stone configurator', value: product_type.TreeStoneConfigurator }]
      : []),
    ...(configuratorState.isEternityBandConfigurator
      ? [{ name: 'Eternity band configurator', value: product_type.EnternityBandConfigurator }]
      : []),
    ...(configuratorState.isBraceletConfigurator
      ? [{ name: 'Bracelet configurator', value: product_type.BracelateConfigurator }]
      : []),
    ...(configuratorState.isBirthStoneConfigurator
      ? [{ name: 'Birthstone configurator', value: product_type.BirthStoneConfigurator }]
      : []),
    ...(configuratorState.isStudConfigurator
      ? [{ name: 'Stud configurator', value: product_type.StudConfigProduct }]
      : []),
    ...(configuratorState.isPendantConfigurator
      ? [{ name: 'Pendant configurator', value: product_type.PendantConfigProduct }]
      : [])
  ]

  // Helper functions to ensure only one picker is open at a time
  const handleOpenStartPicker = () => {
    setOpenEndPicker(false) // Close end picker first
    setOpenStartPicker(true)
  }

  const handleOpenEndPicker = () => {
    setOpenStartPicker(false) // Close start picker first
    setOpenEndPicker(true)
  }

  const handleCloseStartPicker = () => {
    setOpenStartPicker(false)
  }

  const handleCloseEndPicker = () => {
    setOpenEndPicker(false)
  }
  const searchRef = useRef<HTMLDivElement | null>(null)
  const searchRefGet = useRef<HTMLDivElement | null>(null)
  const searchRefBuy = useRef<HTMLDivElement | null>(null)
  const [allProducts, setAllProducts] = useState<any[]>([])
  const [allMaster, setAllMaster] = useState<any>()
  const [loading, setLoading] = useState<boolean>(false)
  const filteredProducts = allProducts.filter(product => product.sku.toLowerCase().includes(searchQuery.toLowerCase()))
  const filteredProductsGet = allProducts.filter(product =>
    product.sku.toLowerCase().includes(searchQueryGet.toLowerCase())
  )

  useEffect(() => {
    ProductDropDownApi()
    AllMasterDropDownApi()
  }, [productType])

  // Fix for infinite re-render: Handle selectBasedOn auto-selection
  useEffect(() => {
    if (productType === product_type.DynamicSingleProduct || productType === 'variant_single_product') {
      if (selectBasedOn === 'price') {
        setValue('selectBasedOn', discount_based_on?.Products)
      }
    } else {
      if (selectBasedOn !== 'price') {
        setValue('selectBasedOn', 'price')
      }
    }
  }, [productType])

  useEffect(() => {
    const handleClickOutside = (event: { target: any }) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowDropdown(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])
  useEffect(() => {
    const handleClickOutside = (event: { target: any }) => {
      if (searchRefBuy.current && !searchRefBuy.current.contains(event.target)) {
        setShowDropdownBuy(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])
  useEffect(() => {
    const handleClickOutside = (event: { target: any }) => {
      if (searchRefGet.current && !searchRefGet.current.contains(event.target)) {
        setShowDropdownGet(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const handleProductSelect = (product: Product) => {
    const currentProducts = selectedProducts || []
    if (!currentProducts.find((p: any) => p.id === product.id)) {
      const updatedProducts: any = [...currentProducts, product]
      setValue('selectedProducts', updatedProducts)
      trigger('selectedProducts')
    }
    setSearchQuery('')

    // setShowDropdown(false)
  }
  const handleBuyProductSelect = (product: Product) => {
    const currentProducts = selectedBuyProduct || []
    if (!currentProducts.find((p: any) => p.id === product.id)) {
      const updatedProducts: any = [...currentProducts, product]
      setValue('selectedBuyProduct', updatedProducts)
      trigger('selectedBuyProduct')
    }
    setSearchQuery('')
    setShowDropdownBuy(false)
  }
  const handleGetProductSelect = (product: Product) => {
    const currentProducts = selectedGetProduct || []
    if (!currentProducts.find((p: any) => p.id === product.id)) {
      const updatedProducts: any = [...currentProducts, product]
      setValue('selectedGetProduct', updatedProducts)
      trigger('selectedGetProduct')
    }
    setSearchQueryGet('')
    setShowDropdownGet(false)
  }
  const handleGiftProductSelect = (product: Product) => {
    // Always replace with the new product
    setValue('selectedGiftProduct', [product])
    trigger('selectedGiftProduct')
    setSearchQuery('')
    setShowDropdown(false)
  }

  const handleProductRemove = (productId: number) => {
    const currentProducts = selectedProducts || []
    const updatedProducts = currentProducts.filter((p: any) => (p.id || p.product_id) !== productId)
    setValue('selectedProducts', updatedProducts)
    trigger('selectedProducts')
  }
  const handleBuyProductRemove = (productId: number) => {
    const currentProducts = selectedBuyProduct || []
    const updatedProducts = currentProducts.filter((p: any) => (p.id || p.product_id) !== productId)
    setValue('selectedBuyProduct', updatedProducts)
    trigger('selectedBuyProduct')
  }
  const handleGetProductRemove = (productId: number) => {
    const currentProducts = selectedGetProduct || []
    const updatedProducts = currentProducts.filter((p: any) => (p.id || p.product_id) !== productId)
    setValue('selectedGetProduct', updatedProducts)
    trigger('selectedGetProduct')
  }
  const handleGiftProductRemove = (productId: number) => {
    const currentProducts = selectedGiftProduct || []
    const updatedProducts = currentProducts.filter((p: any) => (p.id || p.product_id) !== productId)
    setValue('selectedGiftProduct', updatedProducts)
    trigger('selectedGiftProduct')
  }
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value)
    setShowDropdown(e.target.value.length > 0)
    setShowDropdownBuy(e.target.value.length > 0)
  }
  const handleSearchChangeGet = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQueryGet(e.target.value)
    setShowDropdownGet(e.target.value.length > 0)
  }

  const handleBrowseProducts = () => {
    setSearchQuery('')
    setShowDropdown(true)
  }
  const handleBrowseProductsBuy = () => {
    setSearchQuery('')
    setShowDropdownBuy(true)
  }
  const handleGetProductBrowse = () => {
    setSearchQueryGet('')
    setShowDropdownGet(true)
  }

  const ProductDropDownApi = async () => {
    try {
      const productTyp =
        discountOn === offerType.ProductType ? (productType === product_type.DynamicSingleProduct ? 1 : 2) : 3
      const data = await PRODUCT_SKU_LIST_OFFERS(productTyp)
      if (data.code === 200 || data.code === '200') {
        setAllProducts(data.data)
      } else {
        return toast?.error(data.message)
      }
    } catch (e: any) {
      toast?.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }

  const AllMasterDropDownApi = async () => {
    try {
      const data = await ADD_PRODUCT_DROPDOWN_LIST_OFFER()
      if (data.code === 200 || data.code === '200') {
        setAllMaster(data.data)
      } else {
        return toast?.error(data.message)
      }
    } catch (e: any) {
      toast?.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }

  const GenerateRandomCode = async () => {
    try {
      const data = await GENERATE_RANDOM_CODE()
      if (data.code === 200 || data.code === '200') {
        // Set the value with validation options
        setValue('discountCode', data.data, {
          shouldValidate: false,
          shouldDirty: true
        })
      } else {
        return toast?.error(data.message)
      }
    } catch (error) {
      toast?.error('Failed to generate random code')
    }
  }

  const CreateDiscountCode = async (payload: any) => {
    try {
      const data = await (action === 'edit' ? EDIT_OFFER_EDIT_DISCOUNT(payload, id) : ADD_OFFER_AND_DISCOUNT(payload))

      if (data.code === 200 || data.code === '200') {
        setLoading(false)
        router.push('/discount-list')
        toast?.success('Discount created successfully')
      } else {
        setLoading(false)
        
return toast?.error(data?.data?.message)
      }
    } catch (error: any) {
      toast.error(error?.data?.message)
    }
  }

  // At the top of your component, define the day-to-number map
  const dayMap: any = {
    Sunday: 0,
    Monday: 1,
    Tuesday: 2,
    Wednesday: 3,
    Thursday: 4,
    Friday: 5,
    Saturday: 6
  }

  const onSubmit = async (data: any) => {
    setLoading(true)

    try {
      let offerDetailsData = []
      let OfferDetailsBuysData = []
      let OfferDetailsGetsData = []

      if (data.discountOn === offerType.ProductType) {
        if (data.selectBasedOn === discount_based_on.Collections) {
          offerDetailsData = (data.selectedCollections || []).map((collection: Collection) => ({
            collection_id: collection.id || collection.collection_id
          }))
        } else if (data.selectBasedOn === discount_based_on.Products) {
          offerDetailsData = (data.selectedProducts || []).map((product: Product) => ({
            product_id: product.id || product.product_id
          }))
        } else if (data.selectBasedOn === discount_based_on.Categories) {
          offerDetailsData = (data.selectedCategories || []).map((category: Category) => ({
            category_id: category.id || category.category_id
          }))
        } else if (data.selectBasedOn === discount_based_on.Styles) {
          offerDetailsData = (data.selectedStyles || []).map((style: Styles) => ({
            style_id: style.id || style.style_id
          }))
        } else if (data.selectBasedOn === discount_based_on.PriceRang) {
          offerDetailsData = [{ min_price: data.minPrice, max_price: data.maxPrice }]
        }
      } else if (data.discountOn === offerType.BuyXGetY) {
        OfferDetailsBuysData = (data.selectedBuyProduct || []).map((product: Product) => ({
          product_id: product.id || product.product_id
        }))
        OfferDetailsGetsData = (data.selectedGetProduct || []).map((product: Product) => ({
          product_id: product.id || product.product_id
        }))
      } else if (data.discountOn === offerType.order_with_free_product) {
        offerDetailsData = (data.selectedGiftProduct || []).map((product: Product) => ({
          product_id: product.id || product.product_id
        }))
      }

      // Day-to-number map
      const dayMap: any = {
        Monday: 1,
        Tuesday: 2,
        Wednesday: 3,
        Thursday: 4,
        Friday: 5,
        Saturday: 6,
        Sunday: 0
      }

      const convertedDays = (data.selectedDays || []).map((dayName: any) => dayMap[dayName])

      const startDate = data?.startDate ? moment(data.startDate).format('YYYY-MM-DD') : null
      const endDate = data.endDate ? moment(data.endDate).format('YYYY-MM-DD') : null
      const startTime = data.timeRangeStart ? moment(data.timeRangeStart, 'HH:mm').format('hh:mm') : null
      const endTime = data?.timeRangeEnd ? moment(data.timeRangeEnd, 'HH:mm').format('hh:mm') : null
      const startUTCTime = useISTUTC(startDate, startTime)
      const endUTCTime = useISTUTC(endDate, endTime)

      const formattedStartTime = moment(startUTCTime, 'HH:mm').format('hh:mm A')
      const formattedEndTime = moment(endUTCTime, 'HH:mm').format('hh:mm A')

      const startDateUTC = moment(`${startDate} ${data.startTime}`, 'YYYY-MM-DD HH:mm')
        .utc()
        .format('YYYY-MM-DDTHH:mm:ss[Z]')

      const endDateUTC = moment(`${endDate} ${data.endTime}`, 'YYYY-MM-DD HH:mm').utc().format('YYYY-MM-DDTHH:mm:ss[Z]')

      const payload = {
        offer_name: data.offer_name,
        description: data.offer_description,
        method: data.method,
        product_type_offer_combination: '1',
        order_type_offer_combination: '1',
        coupon_code: data.discountCode,
        offer_type: data.discountOn,
        ...(data.discountOn !== offerType.order_with_free_product
          ? {
              discount: data.discountAmount
            }
          : {}),
        discount_type: data.discountType,
        ...(data.discountType === couponType.PercentageDiscount && data.maxDiscountAmount
          ? { maximum_discount_amount: data.maxDiscountAmount }
          : {}),
        start_date: data.startDate ? startDateUTC : undefined,
        start_time: useISTUTC(moment(data.startDate).format('YYYY-MM-DD'), data.startTime),
        ...((showEndDateTime || showRecurringSchedule) && {
          end_date: data.endDate ? endDateUTC : undefined,
          end_time: useISTUTC(moment(data.endDate).format('YYYY-MM-DD'), data.endTime)
        }),
        product_type: data.productType,
        is_combine_with_auto_offers: data.combine_with_automatic_offer == 'true' ? true : false,
        ...(data.userSelection === 'all'
          ? { all_user: '1', specific_user_segments: '0', specific_user: '0' }
          : data.userSelection === 'segment'
          ? { all_user: '0', specific_user_segments: '1', specific_user: '0' }
          : { all_user: '0', specific_user_segments: '0', specific_user: '1' }),
        is_active: data.active ? '1' : '0',
        per_user_usage_limit: data.perUserLimit,
        total_number_of_usage_limit: data.overallLimit,

        // Pass the converted array directly, not the object with keys
        ...(showRecurringSchedule && {
          every_week_count: durationCount,
          day_start_time: formattedStartTime,
          day_end_time: formattedEndTime,
          days: convertedDays
        }),

        ...(discountOn === offerType.OrderType
          ? totalAmount
            ? { cart_total_amount: data?.orderAmount }
            : { cart_total_quantity: quantity }
          : {}),
        ...(data.discountOn === offerType.order_with_free_product
          ? totalAmount
            ? { cart_total_amount: data?.orderAmount, OfferDetailsData: offerDetailsData }
            : { cart_total_quantity: quantity, OfferDetailsData: offerDetailsData }
          : {}),
        ...(data.discountOn === offerType.BuyXGetY
          ? {
              bxgy_customer_buys_quantity: buyQuantity,
              bxgy_customer_gets_quantity: getQuantity,
              OfferDetailsBuysData: OfferDetailsBuysData,
              OfferDetailsGetsData: OfferDetailsGetsData,
              bxgy_allocation_limit: maxUses,
              bxgy_discount_value_type:
                data.discountType === couponType.PercentageDiscount
                  ? '1'
                  : discountType === couponType.FixedAmountDiscount
                  ? '2'
                  : discountType === productFor.Free
                  ? '3'
                  : '',
              bxgy_discount_value: data.discountAmount
            }
          : {}),

        ...(data.discountOn === offerType.ProductType && { OfferDetailsData: offerDetailsData })
      }

      await CreateDiscountCode(payload)
    } catch (error) {
      console.error('Error saving discount configuration:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchOfferById = async () => {
    try {
      const response: any = await GET_ALL_OFFER_AND_DISCOUNTBY_ID(id)
      const data: any = response?.data
      setFilteredDataById(data)

      setValue('discountOn', data?.offer_type)
      if (data?.cart_total_amount === null) {
        setTotalQuantity(true)
        setTotalAmount(false)
      } else {
        setTotalAmount(true)
        setTotalQuantity(false)
      }
      const offerDetails = data?.offer_details[0]

      let productType: any = null

      if (offerDetails?.category_id) {
        productType = discount_based_on?.Categories
      } else if (offerDetails?.product_id && offerDetails?.condition !== 'order_with_product') {
        productType = discount_based_on?.Products
      } else if (offerDetails?.style_id) {
        productType = discount_based_on?.Styles
      } else if (offerDetails?.collection_id) {
        productType = discount_based_on?.Collections
      } else if (offerDetails?.max_price) {
        productType = discount_based_on?.PriceRang
      }
      setValue('selectedBuyProduct', data?.buys_offer_details[0]?.condition === 'buys' ? data?.buys_offer_details : [])
      setValue('selectedGetProduct', data?.gets_offer_details[0]?.condition === 'gets' ? data?.gets_offer_details : [])
      setValue(
        'selectedGiftProduct',
        data?.offer_details[0]?.condition === 'order_with_product' ? data?.offer_details : []
      )
      setValue('productType', data?.product_type)
      setValue('minPrice', offerDetails?.min_price)
      setValue('maxPrice', offerDetails?.max_price)
      setValue('offer_description', data?.description)
      setValue('selectBasedOn', productType)
      setValue('offer_name', data?.offer_name)
      setValue('active', data?.is_active === '1' ? true : false)
      if (productType === discount_based_on?.Products) {
        setValue('selectedProducts', data?.offer_details || [])
        setValue('selectedCategories', [])
        setValue('selectedCollections', [])
        setValue('selectedStyles', [])
      } else if (productType === discount_based_on?.Categories) {
        setValue('selectedProducts', [])
        setValue('selectedCategories', data?.offer_details || [])
        setValue('selectedCollections', [])
        setValue('selectedStyles', [])
      } else if (productType === discount_based_on?.Collections) {
        setValue('selectedProducts', [])
        setValue('selectedCategories', [])
        setValue('selectedCollections', data?.offer_details || [])
        setValue('selectedStyles', [])
      } else if (productType === discount_based_on?.Styles) {
        setValue('selectedProducts', [])
        setValue('selectedCategories', [])
        setValue('selectedCollections', [])
        setValue('selectedStyles', data?.offer_details || [])
      } else {
        setValue('selectedProducts', [])
        setValue('selectedCategories', [])
        setValue('selectedCollections', [])
        setValue('selectedStyles', [])
      }
      setValue('method', data?.method)
      setValue('combine_with_automatic_offer', data.is_combine_with_auto_offers ? true : false)
      setValue('discountType', data?.discount_type)
      setValue('discountAmount', data?.discount)
      setValue('perUserLimit', data?.per_user_usage_limit)
      setValue('overallLimit', data?.total_number_of_usage_limit)
      setValue('maxDiscountAmount', data?.maximum_discount_amount)
      setBuyQuantity(data?.bxgy_customer_buys_quantity || 1)
      setGetQuantity(data?.bxgy_customer_gets_quantity || 1)
      setMaxUses(data?.bxgy_allocation_limit)
      setValue('discountCode', data?.coupon_code)
      if (data?.days && Array.isArray(data.days)) {
        const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
        const validDayIndices = data.days.filter(
          (dayIndex: any) => typeof dayIndex === 'number' && dayIndex >= 0 && dayIndex <= 6
        )

        // If API returns all days or no days, set to []
        if (validDayIndices.length < 0) {
          setValue('selectedDays', [])
        } else {
          const selectedDaysFromAPI = validDayIndices.map((dayIndex: any) => dayNames[dayIndex])
          setValue('selectedDays', selectedDaysFromAPI)
        }

        // Set showRecurringSchedule to true if days array exists and contains no null values
        if (data.days.every((day: any) => day !== null)) {
          setValue('showRecurringSchedule', true)
        }
      } else {
        setValue('selectedDays', []) // Set to an empty array if no days are returned
      }
      if (data?.every_week_count) {
        setDurationCount(data?.every_week_count)
      }
      if (data?.day_start_time) {
        const startDate: any = data?.start_date ? moment(data?.start_date).format('YYYY-MM-DD') : null
        const startTime: any = data?.day_start_time ? moment(data?.day_start_time, 'HH:mm').format('HH:mm') : '12:00'
        // eslint-disable-next-line react-hooks/rules-of-hooks
        setValue('timeRangeStart', useUTCToLocal(startDate, startTime))
      }
      if (data?.day_end_time) {
        const endDate: any = data?.start_date ? moment(data?.start_date).format('YYYY-MM-DD') : null
        const endTime: any = data?.day_end_time ? moment(data?.day_end_time, 'HH:mm').format('HH:mm') : '11:59'
        // eslint-disable-next-line react-hooks/rules-of-hooks
        setValue('timeRangeEnd', useUTCToLocal(endDate, endTime))
      }
      if (data?.cart_total_quantity) {
        setQuantity(data?.cart_total_quantity)
      }
      if (data?.cart_total_amount) {
        setValue('orderAmount', data?.cart_total_amount)
        setDiscountAmount(data?.cart_total_amount)
      }

      // setValue('discountCode', data?.coupon_code)
    } catch (error) {}
  }

  const onFormSubmit = handleSubmit(
    data => {
      return onSubmit(data)
    },
    formErrors => {
      const errorField: any = Object.keys(formErrors)[0]
      if (errorField) {
        setTimeout(() => {
          const el = document.querySelector(`[name="${errorField}"]`)
          if (el && typeof el.scrollIntoView === 'function') {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' })
            ;(el as HTMLElement).focus()
          }
        }, 100)
      }
    }
  )

  useEffect(() => {
    fetchOfferById()
  }, [id])

  const resetForm = () => {
    reset()
  }

  useEffect(() => {
    if (productType !== product_type.DynamicSingleProduct && productType !== product_type.VariantSingleProduct) {
      setValue('selectedProducts', [])
    }
  }, [productType])

  useEffect(() => {
    if (filteredDataById?.start_date) {
      setValue('startDate', new Date(filteredDataById?.start_date))
    }
    if (filteredDataById?.start_time) {
      const [hours, minutes]: any = filteredDataById?.start_time.split(':')
      const startDate: any = `${moment(filteredDataById?.start_date).format('YYYY-MM-DD')}`
      const startTime: any = `${hours}:${minutes}`
      const UTCStartTime: any = useUTCToLocal(startDate, startTime)
      setValue('startTime', UTCStartTime)
    }
    if (filteredDataById?.end_date) {
      if (filteredDataById?.days?.filter((t: any) => t !== null)?.length !== 0) {
        setValue('showRecurringSchedule', true)
        setValue('endDate', new Date(filteredDataById?.end_date))
      } else {
        setValue('showEndDateTime', true)
        setValue('endDate', new Date(filteredDataById?.end_date))
      }
    }
    if (filteredDataById?.end_time) {
      if (filteredDataById?.days?.filter((t: any) => t !== null)?.length !== 0) {
        setValue('showRecurringSchedule', true)
        const [hours, minutes]: any = filteredDataById?.end_time.split(':')
        const endDate: any = `${moment(filteredDataById?.end_date).format('YYYY-MM-DD')}`
        const endTime: any = `${hours}:${minutes}`
        const UTCEndTime: any = useUTCToLocal(endDate, endTime)
        setValue('endTime', UTCEndTime)
      } else {
        const [hours, minutes]: any = filteredDataById?.end_time.split(':')
        const endDate: any = `${moment(filteredDataById?.end_date).format('YYYY-MM-DD')}`
        const endTime: any = `${hours}:${minutes}`
        const UTCEndTime: any = useUTCToLocal(endDate, endTime)
        setValue('endTime', UTCEndTime)
      }
    }
  }, [filteredDataById, setValue])

  const getConfigurators = async () => {
    try {
      const response = await GET_CONFIGURATOR_DETAIL_OFFER()
      if (response.code === 200 || response.code === '200') {
        const data = response.data.result
        const updates: any = {}

        data.forEach((configurator: any) => {
          if (configurator.key === 'ring-configurator' && configurator.is_active === '1') {
            updates.isRingConfigurator = true
          }
          if (configurator.key === 'bracelete' && configurator.is_active === '1') {
            updates.isBraceletConfigurator = true
          }
          if (configurator.key === 'three-stone' && configurator.is_active === '1') {
            updates.isThreeStoneConfigurator = true
          }
          if (configurator.key === 'birth-stone' && configurator.is_active === '1') {
            updates.isBirthStoneConfigurator = true
          }
          if (configurator.key === 'eternity-band' && configurator.is_active === '1') {
            updates.isEternityBandConfigurator = true
          }
          if (configurator.key === 'stud-configurator' && configurator.is_active === '1') {
            updates.isStudConfigurator = true
          }
          if (configurator.key === 'pendant-configurator' && configurator.is_active === '1') {
            updates.isPendantConfigurator = true
          }
        })

        setConfiguratorState(prev => ({ ...prev, ...updates }))
      } else {
        toast.error(response.message)
      }
    } catch (error) {
      toast.error('Failed to fetch configurators')
    }
  }

  useEffect(() => {
    getConfigurators()
  }, [])

  useEffect(() => {
    if (discountOn === offerType?.order_with_free_product) {
      setValue('discountType', productFor?.Free)
    } else if (action !== 'edit' && action !== 'view') {
      setValue('discountType', couponType?.FixedAmountDiscount)
    }
    if (discountOn !== offerType.ProductType) {
      setValue('selectBasedOn', discount_based_on?.Products)
    }
  }, [discountOn, action])

  return (
    <Box sx={{ position: 'relative', minHeight: '100vh' }}>
      {/* Portal containers for datepickers */}
      <div id='datepicker-portal'></div>
      <div id='datepicker-portal-end'></div>

      <form onSubmit={onFormSubmit}>
        {/* Header Section */}
        <Box display={'flex'} justifyContent='space-between' alignItems='center' mb={4}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
            <img src='/images/discount.png' alt='discount' height={24} width={24} />
            <Box display='flex' alignItems='center'>
              <SettingPrimaryLabel fontWeight={600}>DISCOUNT & OFFERS</SettingPrimaryLabel>
              <SettingPrimaryLabel mx={2}>/</SettingPrimaryLabel>
              {action === 'edit' ? (
                <SettingPrimaryLabel fontWeight={600}>Edit Discount</SettingPrimaryLabel>
              ) : action === 'view' ? (
                <SettingPrimaryLabel fontWeight={600}>View Discount</SettingPrimaryLabel>
              ) : (
                <SettingPrimaryLabel fontWeight={600}>Add Discount</SettingPrimaryLabel>
              )}
            </Box>
          </Box>
          <WebButton
            startIcon={<Icon icon='material-symbols:arrow-back-rounded' />}
            fontColor='white'
            variant='contained'
            onClick={() => router.back()}
          >
            Back
          </WebButton>
        </Box>

        {/* Offer Name Section */}
        <Card
          sx={{
            p: { xs: 3, md: 4 },
            borderRadius: 3,
            mb: 4,
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            border: '1px solid rgba(0,0,0,0.08)',
            background: 'linear-gradient(135deg, #ffffff 0%, #fafafa 100%)'
          }}
        >
          <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <SettingPrimaryLabel
              fontWeight={600}
              sx={{
                fontSize: '1.1rem',
                color: 'primary.main',
                pb: 1,
                display: 'inline-block'
              }}
            >
              Offer Information
            </SettingPrimaryLabel>
            {action !== 'view' && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <SettingPrimaryLabel>Active</SettingPrimaryLabel>
                <Controller
                  name='active'
                  control={control}
                  render={({ field }) => (
                    <Switch checked={field.value} onChange={field.onChange} color='primary' size='small' />
                  )}
                />
              </Box>
            )}
          </Box>

          <FormControl component='fieldset' fullWidth sx={{ mb: 2 }}>
            <FormLabel
              component='legend'
              sx={{
                fontWeight: 500,
                color: 'text.primary',
                mb: 2,
                fontSize: '0.95rem'
              }}
            >
              Offer Name <span style={{ color: 'red' }}>*</span>
            </FormLabel>
            <Controller
              name='offer_name'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  disabled={action === 'view' ? true : false}
                  placeholder='Enter offer name'
                  size='small'
                  error={!!errors.offer_name}
                  helperText={errors.offer_name?.message}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'primary.main'
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'primary.main',
                        borderWidth: 2
                      }
                    }
                  }}
                />
              )}
            />
          </FormControl>

          <FormControl component='fieldset' fullWidth sx={{ mb: 2 }}>
            <FormLabel
              component='legend'
              sx={{
                fontWeight: 500,
                color: 'text.primary',
                mb: 2,
                fontSize: '0.95rem'
              }}
            >
              Offer Description
            </FormLabel>
            <Controller
              name='offer_description'
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  fullWidth
                  disabled={action === 'view' ? true : false}
                  multiline
                  rows={3}
                  placeholder='Enter offer description (optional)'
                  size='small'
                  error={!!errors.offer_description}
                  helperText={errors.offer_description?.message}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      '&:hover .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'primary.main'
                      },
                      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                        borderColor: 'primary.main',
                        borderWidth: 2
                      }
                    }
                  }}
                />
              )}
            />
          </FormControl>
        </Card>

        {/* Amount of products */}
        <Card
          sx={{
            p: { xs: 3, md: 4 },
            borderRadius: 3,
            mb: 4,
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            border: '1px solid rgba(0,0,0,0.08)',
            background: 'linear-gradient(135deg, #ffffff 0%, #fafafa 100%)'
          }}
        >
          <Box sx={{ mb: 4 }}>
            <SettingPrimaryLabel
              fontWeight={600}
              sx={{
                fontSize: '1.1rem',
                color: 'primary.main',
                pb: 1,
                display: 'inline-block'
              }}
            >
              Amount of products
            </SettingPrimaryLabel>
          </Box>

          <FormControl component='fieldset' sx={{ mb: 4 }}>
            <FormLabel
              component='legend'
              sx={{
                fontWeight: 500,
                color: 'text.primary',
                mb: 1,
                fontSize: '0.95rem'
              }}
            >
              Method <span style={{ color: 'red' }}>*</span>
            </FormLabel>
            <Controller
              name='method'
              control={control}
              disabled={action === 'view' ? true : false}
              render={({ field }) => (
                <RadioGroup row value={field.value} onChange={field.onChange} sx={{ gap: 3 }}>
                  <FormControlLabel
                    disabled={action === 'view' ? true : false}
                    value={offerMethod?.manually}
                    control={<Radio size='small' sx={{ color: 'primary.main' }} />}
                    label={<Label14Medium>Discount code</Label14Medium>}
                  />
                  <FormControlLabel
                    disabled={action === 'view' ? true : false}
                    value={offerMethod?.automatic}
                    control={<Radio size='small' sx={{ color: 'primary.main' }} />}
                    label={<Label14Medium>Automatic discount</Label14Medium>}
                  />
                </RadioGroup>
              )}
            />
            {method === offerMethod?.manually && (
              <Box mt={2}>
                <FormLabel
                  component='legend'
                  sx={{
                    fontWeight: 500,
                    color: 'text.primary',
                    mb: 1,
                    fontSize: '0.95rem'
                  }}
                >
                  Do you want to combine offer with automatic offer ? <span style={{ color: 'red' }}>*</span>
                </FormLabel>
                <Controller
                  name='combine_with_automatic_offer'
                  control={control}
                  disabled={action === 'view' ? true : false}
                  render={({ field }) => (
                    <RadioGroup
                      row
                      value={field.value === true ? 'yes' : field.value === false ? 'no' : ''}
                      onChange={e => {
                        const val = e.target.value === 'yes'
                        field.onChange(val)
                        trigger('combine_with_automatic_offer')
                      }}
                      sx={{ gap: 3 }}
                    >
                      <FormControlLabel
                        disabled={action === 'view' ? true : false}
                        value='yes'
                        control={<Radio checked={field.value === true} size='small' sx={{ color: 'primary.main' }} />}
                        label={<Label14Medium>Yes</Label14Medium>}
                      />
                      <FormControlLabel
                        disabled={action === 'view' ? true : false}
                        value='no'
                        control={<Radio checked={field.value === false} size='small' sx={{ color: 'primary.main' }} />}
                        label={<Label14Medium>No</Label14Medium>}
                      />
                    </RadioGroup>
                  )}
                />
                {!!errors.combine_with_automatic_offer && (
                  <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>
                )}
              </Box>
            )}
          </FormControl>

          {method === offerMethod?.manually && (
            <>
              <Box sx={{ mb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <FormLabel
                  component='legend'
                  sx={{
                    fontWeight: 500,
                    color: 'text.primary',
                    fontSize: '0.95rem',
                    mb: 1,
                    display: 'block'
                  }}
                >
                  Discount code <span style={{ color: 'red' }}>*</span>
                </FormLabel>
                {action !== 'view' && (
                  <SettingPrimaryLabel
                    fontWeight={500}
                    sx={{
                      textDecoration: 'underline',
                      textUnderlineOffset: '4px',
                      cursor: 'pointer'
                    }}
                    onClick={() => GenerateRandomCode()}
                  >
                    Generate random code
                  </SettingPrimaryLabel>
                )}
              </Box>

              <Controller
                name='discountCode'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    disabled={method !== offerMethod?.manually || action === 'view'}
                    size='small'
                    error={!!errors.discountCode}
                    helperText={errors.discountCode?.message}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'primary.main' },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'primary.main',
                          borderWidth: 2
                        }
                      }
                    }}
                  />
                )}
              />
            </>
          )}

          {method === offerMethod?.manually && (
            <Label16Regular color={'text.secondary'} sx={{ mt: 2 }}>
              User must enter code at time of checkout
            </Label16Regular>
          )}
        </Card>

        {/* Discount On */}
        <Card
          sx={{
            p: { xs: 3, md: 4 },
            borderRadius: 3,
            mb: 4,
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            border: '1px solid rgba(0,0,0,0.08)',
            overflow: 'visible',
            background: 'linear-gradient(135deg, #ffffff 0%, #fafafa 100%)'
          }}
        >
          <Box display={'flex'} gap={4} alignItems='center' mb={3}>
            <Box>
              <SettingPrimaryLabel
                fontWeight={600}
                sx={{
                  fontSize: '1.1rem',
                  color: 'primary.main',
                  pb: 1,
                  display: 'inline-block'
                }}
              >
                Discount on
              </SettingPrimaryLabel>
            </Box>

            <FormControl component='fieldset'>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                <Controller
                  name='discountOn'
                  disabled={action === 'view' ? true : false}
                  control={control}
                  render={({ field }) => (
                    <>
                      <FormControlLabel
                        value={offerType?.ProductType}
                        control={
                          <Radio
                            disabled={action === 'view' ? true : false}
                            checked={field.value === offerType?.ProductType}
                            onChange={() => field.onChange(offerType?.ProductType)}
                            size='small'
                            sx={{ color: 'primary.main' }}
                          />
                        }
                        label={<Label14Medium>Product type</Label14Medium>}
                      />
                      <FormControlLabel
                        value='order'
                        control={
                          <Radio
                            disabled={action === 'view' ? true : false}
                            checked={field.value === offerType?.OrderType}
                            onChange={() => field.onChange(offerType?.OrderType)}
                            size='small'
                            sx={{ color: 'primary.main' }}
                          />
                        }
                        label={<Label14Medium>Order type</Label14Medium>}
                      />
                      <FormControlLabel
                        value='b1g1'
                        control={
                          <Radio
                            checked={field.value === offerType?.BuyXGetY}
                            disabled={action === 'view' ? true : false}
                            onChange={() => field.onChange(offerType?.BuyXGetY)}
                            size='small'
                            sx={{ color: 'primary.main' }}
                          />
                        }
                        label={<Label14Medium>Buy x get y</Label14Medium>}
                      />
                      {method === offerMethod?.manually && (
                        <FormControlLabel
                          value='buyandgift'
                          control={
                            <Radio
                              checked={field.value === offerType?.order_with_free_product}
                              disabled={action === 'view' ? true : false}
                              onChange={() => field.onChange(offerType?.order_with_free_product)}
                              size='small'
                              sx={{ color: 'primary.main' }}
                            />
                          }
                          label={<Label14Medium>Buy and get gift</Label14Medium>}
                        />
                      )}
                    </>
                  )}
                />
              </Box>
            </FormControl>
          </Box>
          {discountOn === offerType?.BuyXGetY && (
            <>
              {/* Card for "Customer buys" */}

              <Box sx={{ mb: 4 }}>
                <SettingPrimaryLabel
                  fontWeight={600}
                  sx={{ fontSize: '1.1rem', color: 'primary.main', pb: 1, display: 'inline-block' }}
                >
                  Customer buys
                </SettingPrimaryLabel>
              </Box>

              {/* Buy Quantity Selector */}
              <Box>
                <Box>
                  <Label14Medium>
                    Total quantity <span style={{ color: 'red' }}>*</span>
                  </Label14Medium>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, my: 3 }}>
                    <IconButton
                      onClick={() => setBuyQuantity(q => Math.max(1, q - 1))}
                      size='small'
                      sx={{ border: '1px solid #ccc', height: '30px', width: '30px' }}
                      disabled={action === 'view' ? true : false}
                    >
                      –
                    </IconButton>
                    <TextField
                      disabled={action === 'view' ? true : false}
                      type='number'
                      onWheel={e => (e.target as HTMLInputElement).blur()}
                      value={buyQuantity}
                      size='small'
                      sx={{ width: 50, mx: 3 }}
                      inputProps={{ min: 1, style: { textAlign: 'center' } }}
                      onChange={e => setBuyQuantity(Math.max(1, Number(e.target.value)))}
                    />
                    <IconButton
                      onClick={() => setBuyQuantity(q => q + 1)}
                      size='small'
                      sx={{ border: '1px solid #ccc', height: '30px', width: '30px' }}
                      disabled={action === 'view' ? true : false}
                    >
                      +
                    </IconButton>
                  </Box>
                </Box>
                <FormControl fullWidth component='fieldset' sx={{ mb: 4 }}>
                  <FormLabel
                    component='legend'
                    sx={{
                      fontWeight: 500,
                      color: 'text.primary',
                      mb: 2,
                      fontSize: '0.95rem'
                    }}
                  >
                    Select Products
                  </FormLabel>
                  {/* ...existing code for product search and selected products... */}
                  <Box sx={{ position: 'relative', mb: 3 }} ref={searchRefBuy}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <TextField
                        name='selectedBuyProduct'
                        placeholder='Search products...'
                        disabled={action === 'view' ? true : false}
                        fullWidth
                        size='small'
                        value={searchQuery}
                        error={!!errors.selectedBuyProduct}
                        onChange={handleSearchChange}
                        onFocus={() => setShowDropdownBuy(searchQuery.length > 0)}
                        sx={{
                          flex: 1,
                          '& .MuiOutlinedInput-root': {
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: 'primary.main'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: 'primary.main',
                              borderWidth: 2
                            }
                          }
                        }}
                      />
                      <Button
                        disabled={action === 'view' ? true : false}
                        variant='contained'
                        sx={{
                          backgroundColor: 'primary.main',
                          color: 'white',
                          borderRadius: 1,
                          textTransform: 'none',
                          fontWeight: 500,
                          '&:hover': {
                            backgroundColor: 'primary.dark'
                          }
                        }}
                        onClick={handleBrowseProductsBuy}
                      >
                        Browse Products
                      </Button>
                    </Box>
                    {errors.selectedBuyProduct && (
                      <FormHelperText sx={{ color: 'error.main' }}>{errors.selectedBuyProduct.message}</FormHelperText>
                    )}
                    {showDropdownBuy && (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: '100%',
                          left: 0,
                          right: 0,
                          backgroundColor: 'white',
                          border: '1px solid rgba(0,0,0,0.1)',
                          borderRadius: 2,
                          boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                          zIndex: 99999,
                          maxHeight: 300,
                          overflowY: 'auto',
                          mt: 1
                        }}
                      >
                        {filteredProducts
                          ?.filter(item => !selectedBuyProduct?.map(selected => selected?.sku)?.includes(item.sku))
                          .map(product => {
                            return (
                              <Box
                                key={product.id || product.product_id}
                                onClick={() => {
                                  handleBuyProductSelect(product)
                                }}
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 2,
                                  p: 2,
                                  cursor: 'pointer',
                                  position: 'relative',
                                  '&:hover': {
                                    backgroundColor: '#f5f5f5'
                                  },
                                  '&:not(:last-child)::after': {
                                    content: '""',
                                    position: 'absolute',
                                    left: '15px',
                                    right: '15px',
                                    bottom: 0,
                                    height: '1px',
                                    backgroundColor: 'rgba(0,0,0,0.05)'
                                  }
                                }}
                              >
                                <Box sx={{ flex: 1 }}>
                                  <Typography sx={{ fontWeight: 600, fontSize: '0.9rem', mb: 0.5 }}>
                                    {product.name || product.product_name || ''}
                                  </Typography>
                                  <Typography sx={{ fontSize: '0.8rem', mb: 0.5 }}>
                                    {(product.sku || product.product_name) ?? ''}
                                  </Typography>
                                </Box>
                              </Box>
                            )
                          })}
                      </Box>
                    )}
                  </Box>
                  {selectedBuyProduct && selectedBuyProduct.length > 0 && (
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        border: '1px solid rgba(0,0,0,0.1)',
                        borderRadius: 2,
                        p: 2
                      }}
                    >
                      {selectedBuyProduct.map((product: Product, index: number) => (
                        <Box key={product.id}>
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 2,
                              py: 2
                            }}
                          >
                            <Box sx={{ flex: 1 }}>
                              {/* <Typography sx={{ fontWeight: 600, mb: 0.5 }}>
                                {product.name || product.product_name || ''}
                              </Typography> */}
                              <Typography sx={{ fontSize: '0.85rem', mb: 0.5 }}>
                                {product.sku || product.product_sku || ''}
                              </Typography>
                            </Box>
                            <Button
                              disabled={action === 'view' ? true : false}
                              onClick={() => handleBuyProductRemove(product.id || product.product_id)}
                              sx={{
                                minWidth: 'auto',
                                p: 1,
                                color: 'error.main',
                                '&:hover': {
                                  backgroundColor: 'error.light',
                                  color: 'white'
                                }
                              }}
                            >
                              <DeleteIcon fontSize='small' />
                            </Button>
                          </Box>
                          {/* Divider */}
                          {index < selectedBuyProduct.length - 1 && (
                            <Box sx={{ height: '1px', backgroundColor: 'rgba(0,0,0,0.1)' }} />
                          )}
                        </Box>
                      ))}
                    </Box>
                  )}
                </FormControl>
              </Box>

              {/* Select Buy Products */}

              {/* Card for "Customer gets" */}

              <Box sx={{ mb: 4 }}>
                <SettingPrimaryLabel
                  fontWeight={600}
                  sx={{ fontSize: '1.1rem', color: 'primary.main', pb: 1, display: 'inline-block' }}
                >
                  Customer gets
                </SettingPrimaryLabel>
              </Box>
              {/* Get Quantity Selector */}
              <Box>
                <Box>
                  <Label14Medium>
                    Total quantity <span style={{ color: 'red' }}>*</span>
                  </Label14Medium>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, my: 3 }}>
                    <IconButton
                      onClick={() => setGetQuantity(q => Math.max(1, q - 1))}
                      disabled={action === 'view' ? true : false}
                      size='small'
                      sx={{ border: '1px solid #ccc', height: '30px', width: '30px' }}
                    >
                      –
                    </IconButton>
                    <TextField
                      disabled={action === 'view' ? true : false}
                      type='number'
                      onWheel={e => (e.target as HTMLInputElement).blur()}
                      value={getQuantity}
                      size='small'
                      sx={{ width: 50, mx: 3 }}
                      inputProps={{ min: 1, style: { textAlign: 'center' } }}
                      onChange={e => setGetQuantity(Math.max(1, Number(e.target.value)))}
                    />
                    <IconButton
                      onClick={() => setGetQuantity(q => q + 1)}
                      disabled={action === 'view' ? true : false}
                      size='small'
                      sx={{ border: '1px solid #ccc', height: '30px', width: '30px' }}
                    >
                      +
                    </IconButton>
                  </Box>
                </Box>
              </Box>

              {/* Select Get Products */}
              <FormControl fullWidth component='fieldset' sx={{ mb: 4 }}>
                <FormLabel
                  component='legend'
                  sx={{
                    fontWeight: 500,
                    color: 'text.primary',
                    mb: 2,
                    fontSize: '0.95rem'
                  }}
                >
                  Select Products
                </FormLabel>

                <Box sx={{ position: 'relative', mb: 3 }} ref={searchRefGet}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <TextField
                     name="selectedGetProduct"
                      placeholder='Search products...'
                      disabled={action === 'view' ? true : false}
                      fullWidth
                      error={!!errors.selectedGetProduct}
                      size='small'
                      value={searchQueryGet}
                      onChange={handleSearchChangeGet}
                      onFocus={() => setShowDropdownGet(searchQueryGet.length > 0)}
                      sx={{
                        flex: 1,
                        '& .MuiOutlinedInput-root': {
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'primary.main'
                          },
                          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'primary.main',
                            borderWidth: 2
                          }
                        }
                      }}
                    />
                    <Button
                      disabled={action === 'view' ? true : false}
                      variant='contained'
                      sx={{
                        backgroundColor: 'primary.main',
                        color: 'white',
                        borderRadius: 1,
                        textTransform: 'none',
                        fontWeight: 500,
                        '&:hover': {
                          backgroundColor: 'primary.dark'
                        }
                      }}
                      onClick={handleGetProductBrowse}
                    >
                      Browse Products
                    </Button>
                  </Box>
                  {errors.selectedGetProduct && (
                    <FormHelperText sx={{ color: 'error.main' }}>{errors.selectedGetProduct.message}</FormHelperText>
                  )}
                  {showDropdownGet && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        backgroundColor: 'white',
                        border: '1px solid rgba(0,0,0,0.1)',
                        borderRadius: 2,
                        boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                        zIndex: 99999,
                        maxHeight: 300,
                        overflowY: 'auto',
                        mt: 1
                      }}
                    >
                      {filteredProductsGet
                        ?.filter(item => !selectedGetProduct?.map(selected => selected?.sku)?.includes(item.sku))
                        .map(product => {
                          return (
                            <Box
                              key={product.id || product.product_id}
                              onClick={() => handleGetProductSelect(product)}
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 2,
                                p: 2,
                                cursor: 'pointer',
                                position: 'relative',
                                '&:hover': {
                                  backgroundColor: '#f5f5f5'
                                },
                                '&:not(:last-child)::after': {
                                  content: '""',
                                  position: 'absolute',
                                  left: '15px',
                                  right: '15px',
                                  bottom: 0,
                                  height: '1px',
                                  backgroundColor: 'rgba(0,0,0,0.05)'
                                }
                              }}
                            >
                              <Box sx={{ flex: 1 }}>
                                <Typography sx={{ fontWeight: 600, fontSize: '0.9rem', mb: 0.5 }}>
                                  {product.name || product.product_name || ''}
                                </Typography>
                                <Typography sx={{ fontSize: '0.8rem', mb: 0.5 }}>
                                  {(product.sku || product.product_name) ?? ''}
                                </Typography>
                              </Box>
                            </Box>
                          )
                        })}
                    </Box>
                  )}
                </Box>
                {selectedGetProduct && selectedGetProduct.length > 0 && (
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      border: '1px solid rgba(0,0,0,0.1)',
                      borderRadius: 2,
                      p: 2
                    }}
                  >
                    {selectedGetProduct.map((product: Product, index: number) => (
                      <Box key={product.id}>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2,
                            py: 2
                          }}
                        >
                          <Box sx={{ flex: 1 }}>
                            {/* <Typography sx={{ fontWeight: 600, mb: 0.5 }}>
                                {product.name || product.product_name || ''}
                              </Typography> */}
                            <Typography sx={{ fontSize: '0.85rem', mb: 0.5 }}>
                              {product.sku || product.product_sku || ''}
                            </Typography>
                          </Box>
                          <Button
                            disabled={action === 'view' ? true : false}
                            onClick={() => handleGetProductRemove(product.id || product.product_id)}
                            sx={{
                              minWidth: 'auto',
                              p: 1,
                              color: 'error.main',
                              '&:hover': {
                                backgroundColor: 'error.light',
                                color: 'white'
                              }
                            }}
                          >
                            <DeleteIcon fontSize='small' />
                          </Button>
                        </Box>
                        {/* Divider */}
                        {index < selectedGetProduct.length - 1 && (
                          <Box sx={{ height: '1px', backgroundColor: 'rgba(0,0,0,0.1)' }} />
                        )}
                      </Box>
                    ))}
                  </Box>
                )}
              </FormControl>
            </>
          )}
          {discountOn === offerType?.ProductType && (
            <>
              <FormControl component='fieldset' sx={{ my: 4 }}>
                <FormLabel
                  component='legend'
                  sx={{
                    fontWeight: 500,
                    color: 'text.primary',
                    mb: 2,
                    fontSize: '0.95rem'
                  }}
                >
                  Select product type <span style={{ color: 'red' }}>*</span>
                </FormLabel>
                <Grid container>
                  {productTypes.map(type => (
                    <Grid item xs={12} sm={6} md={3} key={type.value}>
                      <Controller
                        name='productType'
                        control={control}
                        render={({ field }) => (
                          <FormControlLabel
                            value={type.value}
                            control={
                              <Radio
                                disabled={action === 'view' ? true : false}
                                checked={field.value === type.value}
                                onChange={() => field.onChange(type.value)}
                                size='small'
                                sx={{ color: 'primary.main' }}
                              />
                            }
                            label={
                              <Typography sx={{ fontWeight: 500, color: 'text.primary', fontSize: '0.9rem' }}>
                                {type.name}
                              </Typography>
                            }
                          />
                        )}
                      />
                    </Grid>
                  ))}
                </Grid>
              </FormControl>
              <FormControl fullWidth component='fieldset' sx={{ my: 4 }}>
                <FormLabel
                  component='legend'
                  sx={{
                    fontWeight: 500,
                    color: 'text.primary',
                    fontSize: '0.95rem'
                  }}
                >
                  Select based on <span style={{ color: 'red' }}>*</span>
                </FormLabel>
                <Grid container>
                  {productType === product_type.DynamicSingleProduct || productType === 'variant_single_product' ? (
                    <>
                      <Grid item xs={12} sm={6} md={3}>
                        <Controller
                          name='selectBasedOn'
                          control={control}
                          render={({ field }) => {
                            return (
                              <FormControlLabel
                                value='product'
                                control={
                                  <Radio
                                    disabled={action === 'view' ? true : false}
                                    checked={field.value === discount_based_on?.Products}
                                    onChange={() => field.onChange(discount_based_on?.Products)}
                                    size='small'
                                    sx={{ color: 'primary.main' }}
                                  />
                                }
                                label={<Label14Medium>Product</Label14Medium>}
                              />
                            )
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <Controller
                          name='selectBasedOn'
                          control={control}
                          render={({ field }) => (
                            <FormControlLabel
                              value={discount_based_on?.Categories}
                              control={
                                <Radio
                                  disabled={action === 'view' ? true : false}
                                  checked={field.value === discount_based_on?.Categories}
                                  onChange={() => field.onChange(discount_based_on?.Categories)}
                                  size='small'
                                  sx={{ color: 'primary.main' }}
                                />
                              }
                              label={<Label14Medium>Product category</Label14Medium>}
                            />
                          )}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <Controller
                          name='selectBasedOn'
                          control={control}
                          render={({ field }) => (
                            <FormControlLabel
                              value='collection'
                              control={
                                <Radio
                                  disabled={action === 'view' ? true : false}
                                  checked={field.value === discount_based_on?.Collections}
                                  onChange={() => field.onChange(discount_based_on?.Collections)}
                                  size='small'
                                  sx={{ color: 'primary.main' }}
                                />
                              }
                              label={<Label14Medium>Collection</Label14Medium>}
                            />
                          )}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6} md={3}>
                        <Controller
                          name='selectBasedOn'
                          control={control}
                          render={({ field }) => (
                            <FormControlLabel
                              value='style'
                              control={
                                <Radio
                                  disabled={action === 'view' ? true : false}
                                  checked={field.value === discount_based_on?.Styles}
                                  onChange={() => field.onChange(discount_based_on?.Styles)}
                                  size='small'
                                  sx={{ color: 'primary.main' }}
                                />
                              }
                              label={<Label14Medium>Style</Label14Medium>}
                            />
                          )}
                        />
                      </Grid>
                      {/* <Grid item xs={12} sm={6} md={3}>
                      <Controller
                        name="selectBasedOn"
                        control={control}
                        render={({ field }) => (
                          <FormControlLabel
                            value="tag"
                            control={
                              <Radio
                                checked={field.value === discount_based_on?.Events}
                                onChange={() => field.onChange(discount_based_on?.Events)}
                                size="small"
                                sx={{ color: 'primary.main' }}
                              />
                            }
                            label={
                              <Label14Medium>
                                Event / tags
                              </Label14Medium>
                            }
                          />
                        )}
                      />
                    </Grid> */}
                      {/* <Grid item xs={12} sm={6} md={3}>
                    <Controller
                      name="selectBasedOn"
                      control={control}
                      render={({ field }) => (
                        <FormControlLabel
                          value="lookbook"
                          control={
                            <Radio
                              checked={field.value === 'lookbook'}
                              onChange={() => field.onChange('lookbook')}
                              size="small"
                              sx={{ color: 'primary.main' }}
                            />
                          }
                          label={
                            <Label14Medium>
                              Lookbook / for the future
                            </Label14Medium>
                          }
                        />
                      )}
                    />
                  </Grid> */}
                      <Grid item xs={12} sm={6} md={3}>
                        <Controller
                          name='selectBasedOn'
                          control={control}
                          render={({ field }) => (
                            <FormControlLabel
                              value='price'
                              control={
                                <Radio
                                  disabled={action === 'view' ? true : false}
                                  checked={field.value === 'price'}
                                  onChange={() => field.onChange('price')}
                                  size='small'
                                  sx={{ color: 'primary.main' }}
                                />
                              }
                              label={<Label14Medium>Price Range</Label14Medium>}
                            />
                          )}
                        />
                      </Grid>
                    </>
                  ) : (
                    <Grid item xs={12} sm={12} md={12}>
                      <Controller
                        name='selectBasedOn'
                        control={control}
                        render={({ field }) => {
                          return (
                            <FormControlLabel
                              value='price'
                              control={
                                <Radio
                                  disabled={action === 'view' ? true : false}
                                  checked={field.value === 'price'}
                                  onChange={() => field.onChange('price')}
                                  size='small'
                                  sx={{ color: 'primary.main' }}
                                />
                              }
                              label={<Label14Medium>Price Range</Label14Medium>}
                            />
                          )
                        }}
                      />
                    </Grid>
                  )}
                </Grid>
              </FormControl>
            </>
          )}
          {discountOn === offerType?.order_with_free_product && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, my: 2 }}>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <FormControlLabel
                  control={
                    <Radio
                      disabled={action === 'view' ? true : false}
                      checked={totalAmount}
                      onChange={e => {
                        setTotalAmount(true)
                        setTotalQuantity(false)
                      }}
                      sx={{ color: 'primary.main' }}
                    />
                  }
                  label='Total amount'
                />
                <FormControlLabel
                  control={
                    <Radio
                      disabled={action === 'view' ? true : false}
                      checked={totalQuantity}
                      onChange={e => {
                        setTotalQuantity(true)
                        setTotalAmount(false)
                      }}
                      sx={{ color: 'primary.main' }}
                    />
                  }
                  label='Total quantity'
                />
              </Box>
              {discountOn !== "order_type" && <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, my: 4 }}>
                {totalAmount && (
                  <Box>
                    <Label14Medium>
                      Enter Order amount <span style={{ color: 'red' }}>*</span>
                    </Label14Medium>
                    <Controller
                      name='orderAmount'
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          disabled={action === 'view'}
                          type='number'
                          onWheel={e => (e.target as HTMLInputElement).blur()}
                          placeholder='Enter Amount'
                          error={!!errors.orderAmount}
                          helperText={errors.orderAmount?.message}
                          InputProps={{
                            endAdornment: <InputAdornment position='end'>$</InputAdornment>
                          }}
                          sx={{ maxWidth: 400, my: 3 }}
                          size='small'
                          onChange={e => {
                            field.onChange(e.target.value === '' ? '' : Number(e.target.value))
                            trigger('orderAmount')
                          }}
                        />
                      )}
                    />
                  </Box>
                )}
                {totalQuantity && (
                  <Box>
                    <Label14Medium>
                      Total quantity <span style={{ color: 'red' }}>*</span>
                    </Label14Medium>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, my: 3 }}>
                      <IconButton
                        onClick={() => setQuantity(q => Math.max(1, q - 1))}
                        size='small'
                        sx={{ border: '1px solid #ccc', height: '30px', width: '30px' }}
                      >
                        –
                      </IconButton>
                      <TextField
                        disabled={action === 'view' ? true : false}
                        type='number'
                        onWheel={e => (e.target as HTMLInputElement).blur()}
                        value={quantity}
                        size='small'
                        sx={{ width: 50, mx: 3 }}
                        inputProps={{ min: 1, style: { textAlign: 'center' } }}
                        onChange={e => setQuantity(Math.max(1, Number(e.target.value)))}
                      />
                      <IconButton
                        onClick={() => setQuantity(q => q + 1)}
                        size='small'
                        sx={{ border: '1px solid #ccc', height: '30px', width: '30px' }}
                      >
                        +
                      </IconButton>
                    </Box>
                  </Box>
                )}
              </Box>}
              <FormControl fullWidth component='fieldset' sx={{ mb: 4 }}>
                <FormLabel
                  component='legend'
                  sx={{
                    fontWeight: 500,
                    color: 'text.primary',
                    mb: 2,
                    fontSize: '0.95rem'
                  }}
                >
                  Select Gift Products
                </FormLabel>
                {/* ...existing code for product search and selected products... */}
                <Box sx={{ position: 'relative', mb: 3 }} ref={searchRef}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <TextField
                      placeholder='Search products...'
                      disabled={action === 'view' ? true : false}
                      fullWidth
                      size='small'
                      value={searchQuery}
                      onChange={handleSearchChange}
                      onFocus={() => setShowDropdown(searchQuery.length > 0)}
                      sx={{
                        flex: 1,
                        '& .MuiOutlinedInput-root': {
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'primary.main'
                          },
                          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'primary.main',
                            borderWidth: 2
                          }
                        }
                      }}
                    />
                    <Button
                      disabled={action === 'view' ? true : false}
                      variant='contained'
                      sx={{
                        backgroundColor: 'primary.main',
                        color: 'white',
                        borderRadius: 1,
                        textTransform: 'none',
                        fontWeight: 500,
                        '&:hover': {
                          backgroundColor: 'primary.dark'
                        }
                      }}
                      onClick={handleBrowseProducts}
                    >
                      Browse Products
                    </Button>
                  </Box>
                  {errors.selectedGiftProduct && (
                    <FormHelperText sx={{ color: 'error.main' }}>{errors.selectedGiftProduct.message}</FormHelperText>
                  )}
                  {showDropdown && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        backgroundColor: 'white',
                        border: '1px solid rgba(0,0,0,0.1)',
                        borderRadius: 2,
                        boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                        zIndex: 99999,
                        maxHeight: 300,
                        overflowY: 'auto',
                        mt: 1
                      }}
                    >
                      {filteredProducts
                        ?.filter(item => !selectedGiftProduct?.map(selected => selected?.sku)?.includes(item.sku))
                        .map(product => {
                          return (
                            <Box
                              key={product.id || product.product_id}
                              onClick={() => handleGiftProductSelect(product)}
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 2,
                                p: 2,
                                cursor: 'pointer',
                                position: 'relative',
                                '&:hover': {
                                  backgroundColor: '#f5f5f5'
                                },
                                '&:not(:last-child)::after': {
                                  content: '""',
                                  position: 'absolute',
                                  left: '15px',
                                  right: '15px',
                                  bottom: 0,
                                  height: '1px',
                                  backgroundColor: 'rgba(0,0,0,0.05)'
                                }
                              }}
                            >
                              <Box sx={{ flex: 1 }}>
                                <Typography sx={{ fontWeight: 600, fontSize: '0.9rem', mb: 0.5 }}>
                                  {product.name || product.product_name || ''}
                                </Typography>
                                <Typography sx={{ fontSize: '0.8rem', mb: 0.5 }}>
                                  {(product.sku || product.product_name) ?? ''}
                                </Typography>
                              </Box>
                            </Box>
                          )
                        })}
                    </Box>
                  )}
                </Box>
                {selectedGiftProduct && selectedGiftProduct.length > 0 && (
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      border: '1px solid rgba(0,0,0,0.1)',
                      borderRadius: 2,
                      p: 2
                    }}
                  >
                    {selectedGiftProduct.map((product: Product, index: number) => (
                      <Box key={product.id}>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2,
                            py: 2
                          }}
                        >
                          <Box sx={{ flex: 1 }}>
                            {/* <Typography sx={{ fontWeight: 600, mb: 0.5 }}>
                                {product.name || product.product_name || ''}
                              </Typography> */}
                            <Typography sx={{ fontSize: '0.85rem', mb: 0.5 }}>
                              {product.sku || product.product_sku || ''}
                            </Typography>
                          </Box>
                          <Button
                            disabled={action === 'view' ? true : false}
                            onClick={() => handleGiftProductRemove(product.id || product.product_id)}
                            sx={{
                              minWidth: 'auto',
                              p: 1,
                              color: 'error.main',
                              '&:hover': {
                                backgroundColor: 'error.light',
                                color: 'white'
                              }
                            }}
                          >
                            <DeleteIcon fontSize='small' />
                          </Button>
                        </Box>
                        {/* Divider */}
                        {index < selectedProducts.length - 1 && (
                          <Box sx={{ height: '1px', backgroundColor: 'rgba(0,0,0,0.1)' }} />
                        )}
                      </Box>
                    ))}
                  </Box>
                )}
              </FormControl>
            </Box>
          )}
          {discountOn === offerType?.OrderType && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, my: 4 }}>
              <Box sx={{ display: 'flex', gap: 4 }}>
                <FormControlLabel
                  control={
                    <Radio
                      disabled={action === 'view' ? true : false}
                      checked={totalAmount}
                      onChange={e => {
                        setTotalAmount(true)
                        setTotalQuantity(false)
                      }}
                      sx={{ color: 'primary.main' }}
                    />
                  }
                  label='Total amount'
                />
                <FormControlLabel
                  control={
                    <Radio
                      disabled={action === 'view' ? true : false}
                      checked={totalQuantity}
                      onChange={e => {
                        setTotalQuantity(true)
                        setTotalAmount(false)
                      }}
                      sx={{ color: 'primary.main' }}
                    />
                  }
                  label='Total quantity'
                />
              </Box>
             {discountOn !== "order_with_free_product" && <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, my: 4 }}>
                {totalAmount && (
                  <Box>
                    <Label14Medium>
                      Enter Order amount <span style={{ color: 'red' }}>*</span>
                    </Label14Medium>
                    <Controller
                      name='orderAmount'
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          disabled={action === 'view'}
                          type='number'
                          onWheel={e => (e.target as HTMLInputElement).blur()}
                          placeholder='Enter Amount'
                          error={!!errors.orderAmount}
                          helperText={errors.orderAmount?.message}
                          InputProps={{
                            endAdornment: <InputAdornment position='end'>$</InputAdornment>
                          }}
                          sx={{ maxWidth: 400, my: 3 }}
                          size='small'
                          onChange={e => {
                            field.onChange(e.target.value === '' ? '' : Number(e.target.value))
                            trigger('orderAmount')
                          }}
                        />
                      )}
                    />
                  </Box>
                )}
                {totalQuantity && (
                  <Box>
                    <Label14Medium>
                      Total quantity <span style={{ color: 'red' }}>*</span>
                    </Label14Medium>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, my: 3 }}>
                      <IconButton
                        onClick={() => setQuantity(q => Math.max(1, q - 1))}
                        size='small'
                        sx={{ border: '1px solid #ccc', height: '30px', width: '30px' }}
                      >
                        –
                      </IconButton>
                      <TextField
                        disabled={action === 'view' ? true : false}
                        type='number'
                        onWheel={e => (e.target as HTMLInputElement).blur()}
                        value={quantity}
                        size='small'
                        sx={{ width: 50, mx: 3 }}
                        inputProps={{ min: 1, style: { textAlign: 'center' } }}
                        onChange={e => setQuantity(Math.max(1, Number(e.target.value)))}
                      />
                      <IconButton
                        onClick={() => setQuantity(q => q + 1)}
                        size='small'
                        sx={{ border: '1px solid #ccc', height: '30px', width: '30px' }}
                      >
                        +
                      </IconButton>
                    </Box>
                  </Box>
                )}
              </Box>}
            </Box>
          )}

          {selectBasedOn === 'price' && discountOn === offerType?.ProductType && (
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={12} sm={6} md={4}>
                <FormControl fullWidth>
                  <FormLabel sx={{ fontWeight: 500, color: 'text.primary', mb: 1 }}>Min. range amount</FormLabel>
                  <Controller
                    name='minPrice'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        disabled={action === 'view' ? true : false}
                        {...field}
                        type='number'
                        onWheel={e => (e.target as HTMLInputElement).blur()}
                        size='small'
                        InputProps={{
                          endAdornment: <InputAdornment position='end'>$</InputAdornment>
                        }}
                        sx={{ maxWidth: 400 }}
                      />
                    )}
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <FormControl fullWidth>
                  <FormLabel sx={{ fontWeight: 500, color: 'text.primary', mb: 1 }}>Max. range amount</FormLabel>
                  <Controller
                    name='maxPrice'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        disabled={action === 'view' ? true : false}
                        {...field}
                        type='number'
                        onWheel={e => (e.target as HTMLInputElement).blur()}
                        size='small'
                        InputProps={{
                          endAdornment: <InputAdornment position='end'>$</InputAdornment>
                        }}
                        sx={{ maxWidth: 400 }}
                      />
                    )}
                  />
                </FormControl>
              </Grid>
            </Grid>
          )}

          {selectBasedOn !== 'price' &&
            discountOn === offerType?.ProductType &&
            (selectBasedOn === discount_based_on?.Collections ? (
              <FormControl fullWidth component='fieldset' sx={{ mb: 3 }}>
                <FormLabel
                  component='legend'
                  sx={{
                    fontWeight: 500,
                    color: 'text.primary',
                    mb: 2,
                    fontSize: '0.95rem'
                  }}
                >
                  Select collection
                </FormLabel>
                {/* Searchable multi-select category UI */}
                <Box sx={{ position: 'relative', mb: 3 }} ref={searchRef}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <TextField
                      disabled={action === 'view' ? true : false}
                      placeholder='Search collections...'
                      fullWidth
                      size='small'
                      value={searchQuery}
                      onChange={handleSearchChange}
                      onFocus={() => setShowDropdown(searchQuery.length > 0)}
                      error={!!errors.selectedCollections}
                      sx={{
                        flex: 1,
                        '& .MuiOutlinedInput-root': {
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'primary.main'
                          },
                          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'primary.main',
                            borderWidth: 2
                          }
                        }
                      }}
                    />
                    <Button
                      disabled={action === 'view' ? true : false}
                      variant='contained'
                      sx={{
                        backgroundColor: 'primary.main',
                        color: 'white',
                        borderRadius: 1,
                        textTransform: 'none',
                        fontWeight: 500,
                        '&:hover': {
                          backgroundColor: 'primary.dark'
                        }
                      }}
                      onClick={() => setShowDropdown(true)}
                    >
                      Browse Collections
                    </Button>
                  </Box>
                  {errors.selectedCollections && (
                    <FormHelperText sx={{ color: 'error.main' }}>{errors.selectedCollections.message}</FormHelperText>
                  )}
                  {showDropdown && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        backgroundColor: 'white',
                        border: '1px solid rgba(0,0,0,0.1)',
                        borderRadius: 2,
                        boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                        zIndex: 99999,
                        maxHeight: 300,
                        overflowY: 'auto',
                        mt: 1
                      }}
                    >
                      {(allMaster?.collection || [])
                        .filter((col: Collection) => col.name?.toLowerCase().includes(searchQuery.toLowerCase()))
                        .map((col: Collection) => {
                          return (
                            <Box
                              key={col.id || col.collection_id}
                              onClick={() => {
                                const currentCollections: any = selectedCollections || []
                                if (
                                  !currentCollections.find(
                                    (c: any) => (c.id || c.collection_id) === (col.id || col.collection_id)
                                  )
                                ) {
                                  setValue('selectedCollections', [...currentCollections, col])
                                  trigger('selectedCollections')
                                }
                                setShowDropdown(false)
                                setSearchQuery('')
                              }}
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 2,
                                p: 2,
                                cursor: 'pointer',
                                position: 'relative',
                                '&:hover': {
                                  backgroundColor: '#f5f5f5'
                                },
                                '&:not(:last-child)::after': {
                                  content: '""',
                                  position: 'absolute',
                                  left: '15px',
                                  right: '15px',
                                  bottom: 0,
                                  height: '1px',
                                  backgroundColor: 'rgba(0,0,0,0.05)'
                                }
                              }}
                            >
                              <Box sx={{ flex: 1 }}>
                                <Typography sx={{ fontWeight: 600, fontSize: '0.9rem', mb: 0.5 }}>
                                  {col.name || col.collection_name}
                                </Typography>
                              </Box>
                            </Box>
                          )
                        })}
                    </Box>
                  )}
                </Box>

                {/* Selected Collections Display */}
                {selectedCollections && selectedCollections.length > 0 && (
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      border: '1px solid rgba(0,0,0,0.1)',
                      borderRadius: 2,
                      p: 2,
                      mt: 2
                    }}
                  >
                    {selectedCollections.map((col: any, index: number) => (
                      <Box key={col.id || col.collection_id}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 2 }}>
                          <Box sx={{ flex: 1 }}>
                            <Typography sx={{ fontWeight: 600, mb: 0.5 }}>{col.name || col.collection_name}</Typography>
                          </Box>
                          <Button
                            disabled={action === 'view' ? true : false}
                            onClick={() => {
                              const updated = selectedCollections.filter(
                                (c: any) => (c.id || c.collection_id) !== (col.id || col.collection_id)
                              )
                              setValue('selectedCollections', updated)
                              trigger('selectedCollections')
                            }}
                            sx={{
                              minWidth: 'auto',
                              p: 1,
                              color: 'error.main',
                              '&:hover': {
                                backgroundColor: 'error.light',
                                color: 'white'
                              }
                            }}
                          >
                            <DeleteIcon fontSize='small' />
                          </Button>
                        </Box>
                        {/* Divider */}
                        {index < selectedCollections.length - 1 && (
                          <Box sx={{ height: '1px', backgroundColor: 'rgba(0,0,0,0.1)' }} />
                        )}
                      </Box>
                    ))}
                  </Box>
                )}
              </FormControl>
            ) : selectBasedOn === discount_based_on?.Categories ? (

              // Select based on Categories
              <FormControl fullWidth component='fieldset' sx={{ mb: 3 }}>
                <FormLabel
                  component='legend'
                  sx={{
                    fontWeight: 500,
                    color: 'text.primary',
                    mb: 2,
                    fontSize: '0.95rem'
                  }}
                >
                  Select category
                </FormLabel>
                {/* Searchable multi-select category UI */}
                <Box sx={{ position: 'relative', mb: 3 }} ref={searchRef}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <TextField
                      disabled={action === 'view' ? true : false}
                      placeholder='Search categories...'
                      fullWidth
                      size='small'
                      value={searchQuery}
                      error={!!errors.selectedCategories}
                      onChange={handleSearchChange}
                      onFocus={() => setShowDropdown(searchQuery.length > 0)}
                      sx={{
                        flex: 1,
                        '& .MuiOutlinedInput-root': {
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'primary.main'
                          },
                          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'primary.main',
                            borderWidth: 2
                          }
                        }
                      }}
                    />
                    <Button
                      disabled={action === 'view' ? true : false}
                      variant='contained'
                      sx={{
                        backgroundColor: 'primary.main',
                        color: 'white',
                        borderRadius: 1,
                        textTransform: 'none',
                        fontWeight: 500,
                        '&:hover': {
                          backgroundColor: 'primary.dark'
                        }
                      }}
                      onClick={() => setShowDropdown(true)}
                    >
                      Browse Categories
                    </Button>
                  </Box>
                  {errors.selectedCategories && (
                    <FormHelperText sx={{ color: 'error.main' }}>{errors.selectedCategories.message}</FormHelperText>
                  )}
                  {showDropdown && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        backgroundColor: 'white',
                        border: '1px solid rgba(0,0,0,0.1)',
                        borderRadius: 2,
                        boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                        zIndex: 99999,
                        maxHeight: 300,
                        overflowY: 'auto',
                        mt: 1
                      }}
                    >
                      {(allMaster?.categoryList || [])
                        .filter((cat: any) => cat.category_name?.toLowerCase().includes(searchQuery.toLowerCase()))
                        .map((cat: any) => {
                          const parentCategory = allMaster?.categoryList?.find((c: any) => c.id === cat.parent_id)
                          const parentCategoryName = parentCategory ? `${parentCategory.category_name} >` : ''
                          const grantParentCategory = allMaster?.categoryList?.find(
                            (c: any) => c.id === parentCategory?.parent_id
                          )
                          const grantParentCategoryName = grantParentCategory
                            ? `${grantParentCategory.category_name} >`
                            : ''

                          return (
                            <Box
                              key={cat.id}
                              onClick={() => {
                                const currentCategories: any = selectedCategories || []
                                if (!currentCategories.find((c: any) => c.id === cat.id)) {
                                  setValue('selectedCategories', [...currentCategories, cat])
                                  trigger('selectedCategories')
                                }
                                setShowDropdown(false)
                                setSearchQuery('')
                              }}
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 2,
                                p: 2,
                                cursor: 'pointer',
                                position: 'relative',
                                '&:hover': {
                                  backgroundColor: '#f5f5f5'
                                },
                                '&:not(:last-child)::after': {
                                  content: '""',
                                  position: 'absolute',
                                  left: '15px',
                                  right: '15px',
                                  bottom: 0,
                                  height: '1px',
                                  backgroundColor: 'rgba(0,0,0,0.05)'
                                }
                              }}
                            >
                              <Box sx={{ flex: 1 }}>
                                <Typography sx={{ fontWeight: 600, fontSize: '0.9rem', mb: 0.5 }}>
                                  {grantParentCategoryName} {parentCategoryName} {cat.category_name}
                                </Typography>
                              </Box>
                            </Box>
                          )
                        })}
                    </Box>
                  )}
                </Box>
                {/* Selected Categories Display */}
                {selectedCategories && selectedCategories.length > 0 && (
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      border: '1px solid rgba(0,0,0,0.1)',
                      borderRadius: 2,
                      p: 2,
                      mt: 2
                    }}
                  >
                    {selectedCategories.map((cat: any, index: number) => (
                      <Box key={cat.id}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 2 }}>
                          <Box sx={{ flex: 1 }}>
                            <Typography sx={{ fontWeight: 600, mb: 0.5 }}>{cat.category_name}</Typography>
                          </Box>
                          <Button
                            disabled={action === 'view' ? true : false}
                            onClick={() => {
                              const updated = selectedCategories.filter(
                                (c: any) => c.id !== cat.id || c.category_id !== cat.category_id
                              )
                              setValue('selectedCategories', updated)
                              trigger('selectedCategories')
                            }}
                            sx={{
                              minWidth: 'auto',
                              p: 1,
                              color: 'error.main',
                              '&:hover': {
                                backgroundColor: 'error.light',
                                color: 'white'
                              }
                            }}
                          >
                            <DeleteIcon fontSize='small' />
                          </Button>
                        </Box>
                        {/* Divider */}
                        {index < selectedCategories.length - 1 && (
                          <Box sx={{ height: '1px', backgroundColor: 'rgba(0,0,0,0.1)' }} />
                        )}
                      </Box>
                    ))}
                  </Box>
                )}
              </FormControl>
            ) : selectBasedOn === discount_based_on?.Styles ? (

              // Select based on Styles
              <FormControl fullWidth component='fieldset' sx={{ mb: 4 }}>
                <FormLabel
                  component='legend'
                  sx={{
                    fontWeight: 500,
                    color: 'text.primary',
                    mb: 2,
                    fontSize: '0.95rem'
                  }}
                >
                  Select Style
                </FormLabel>
                {/* ...existing code for product search and selected products... */}
                <Box sx={{ position: 'relative', mb: 3 }} ref={searchRef}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <TextField
                      placeholder='Search Styles...'
                      fullWidth
                      size='small'
                      disabled={action === 'view' ? true : false}
                      value={searchQuery}
                      onChange={handleSearchChange}
                      onFocus={() => setShowDropdown(searchQuery.length > 0)}
                      error={!!errors.selectedStyles}
                      sx={{
                        flex: 1,
                        '& .MuiOutlinedInput-root': {
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'primary.main'
                          },
                          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'primary.main',
                            borderWidth: 2
                          }
                        }
                      }}
                    />
                    <Button
                      disabled={action === 'view' ? true : false}
                      variant='contained'
                      sx={{
                        backgroundColor: 'primary.main',
                        color: 'white',
                        borderRadius: 1,
                        textTransform: 'none',
                        fontWeight: 500,
                        '&:hover': {
                          backgroundColor: 'primary.dark'
                        }
                      }}
                      onClick={handleBrowseProducts}
                    >
                      Browse Styles
                    </Button>
                  </Box>
                  {errors.selectedStyles && (
                    <FormHelperText sx={{ color: 'error.main' }}>{errors.selectedStyles.message}</FormHelperText>
                  )}
                  {showDropdown && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        backgroundColor: 'white',
                        border: '1px solid rgba(0,0,0,0.1)',
                        borderRadius: 2,
                        boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                        zIndex: 99999,
                        maxHeight: 300,
                        overflowY: 'auto',
                        mt: 1
                      }}
                    >
                      {allMaster?.setting_type_list?.map((product: any) => {
                        return (
                          <Box
                            key={product.id}
                            onClick={() => {
                              const currentStyles: any = selectedStyles || []
                              if (!currentStyles.find((c: any) => c.id === product.id)) {
                                setValue('selectedStyles', [...currentStyles, product])
                                trigger('selectedStyles')
                              }
                              setShowDropdown(false)
                              setSearchQuery('')
                            }}
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 2,
                              p: 2,
                              cursor: 'pointer',
                              position: 'relative',
                              '&:hover': {
                                backgroundColor: '#f5f5f5'
                              },
                              '&:not(:last-child)::after': {
                                content: '""',
                                position: 'absolute',
                                left: '15px',
                                right: '15px',
                                bottom: 0,
                                height: '1px',
                                backgroundColor: 'rgba(0,0,0,0.05)'
                              }
                            }}
                          >
                            <Box sx={{ flex: 1 }}>
                              <Typography sx={{ fontWeight: 600, fontSize: '0.9rem', mb: 0.5 }}>
                                {product.name ?? ''}
                              </Typography>
                              <Typography sx={{ fontSize: '0.8rem', mb: 0.5 }}>{product.sku ?? ''}</Typography>
                            </Box>
                          </Box>
                        )
                      })}
                    </Box>
                  )}
                </Box>
                {selectedStyles && selectedStyles.length > 0 && (
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      border: '1px solid rgba(0,0,0,0.1)',
                      borderRadius: 2,
                      p: 2
                    }}
                  >
                    {selectedStyles.map((product: Styles, index: number) => (
                      <Box key={product.id}>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2,
                            py: 2
                          }}
                        >
                          <Box sx={{ flex: 1 }}>
                            <Typography sx={{ fontWeight: 600, mb: 0.5 }}>
                              {(product.name || product.style_name) ?? ''}
                            </Typography>
                            {/* <Typography sx={{ fontSize: '0.85rem', mb: 0.5 }}>{product.sku ?? ''}</Typography> */}
                          </Box>
                          <Button
                            disabled={action === 'view' ? true : false}
                            onClick={() => {
                              const updated = selectedStyles.filter(
                                (c: any) => c.id !== product.id || c.style_id !== product.style_id
                              )
                              setValue('selectedStyles', updated)
                              trigger('selectedStyles')
                            }}
                            sx={{
                              minWidth: 'auto',
                              p: 1,
                              color: 'error.main',
                              '&:hover': {
                                backgroundColor: 'error.light',
                                color: 'white'
                              }
                            }}
                          >
                            <DeleteIcon fontSize='small' />
                          </Button>
                        </Box>
                        {/* Divider */}
                        {index < selectedStyles.length - 1 && (
                          <Box sx={{ height: '1px', backgroundColor: 'rgba(0,0,0,0.1)' }} />
                        )}
                      </Box>
                    ))}
                  </Box>
                )}
              </FormControl>
            ) : selectBasedOn === discount_based_on?.Events ? (

              // Select based on Events
              <FormControl fullWidth component='fieldset' sx={{ mb: 4 }}>
                <FormLabel
                  component='legend'
                  sx={{
                    fontWeight: 500,
                    color: 'text.primary',
                    mb: 2,
                    fontSize: '0.95rem'
                  }}
                >
                  Select Events
                </FormLabel>
                <Box sx={{ position: 'relative', mb: 3 }} ref={searchRef}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <TextField
                      placeholder='Search Events...'
                      fullWidth
                      size='small'
                      value={searchQuery}
                      onChange={handleSearchChange}
                      onFocus={() => setShowDropdown(searchQuery.length > 0)}
                      sx={{
                        flex: 1,
                        '& .MuiOutlinedInput-root': {
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'primary.main'
                          },
                          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'primary.main',
                            borderWidth: 2
                          }
                        }
                      }}
                    />
                    <Button
                      variant='contained'
                      sx={{
                        backgroundColor: 'primary.main',
                        color: 'white',
                        borderRadius: 1,
                        textTransform: 'none',
                        fontWeight: 500,
                        '&:hover': {
                          backgroundColor: 'primary.dark'
                        }
                      }}
                      onClick={handleBrowseProducts}
                    >
                      Browse Events
                    </Button>
                  </Box>
                  {showDropdown && (
                    <Box
                      sx={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        backgroundColor: 'white',
                        border: '1px solid rgba(0,0,0,0.1)',
                        borderRadius: 2,
                        boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                        zIndex: 99999,
                        maxHeight: 300,
                        overflowY: 'auto',
                        mt: 1
                      }}
                    >
                      {allMaster?.keyWords?.map((product: any) => {
                        return (
                          <Box
                            key={product.id}
                            onClick={() => handleProductSelect(product)}
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 2,
                              p: 2,
                              cursor: 'pointer',
                              position: 'relative',
                              '&:hover': {
                                backgroundColor: '#f5f5f5'
                              },
                              '&:not(:last-child)::after': {
                                content: '""',
                                position: 'absolute',
                                left: '15px',
                                right: '15px',
                                bottom: 0,
                                height: '1px',
                                backgroundColor: 'rgba(0,0,0,0.05)'
                              }
                            }}
                          >
                            <Box sx={{ flex: 1 }}>
                              <Typography sx={{ fontWeight: 600, fontSize: '0.9rem', mb: 0.5 }}>
                                {product.name ?? ''}
                              </Typography>
                              <Typography sx={{ fontSize: '0.8rem', mb: 0.5 }}>{product.sku ?? ''}</Typography>
                            </Box>
                          </Box>
                        )
                      })}
                    </Box>
                  )}
                </Box>
                {selectedBuyProduct && selectedBuyProduct.length > 0 && (
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      border: '1px solid rgba(0,0,0,0.1)',
                      borderRadius: 2,
                      p: 2
                    }}
                  >
                    {selectedBuyProduct.map((product: Product, index: number) => (
                      <Box key={product.id}>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 2,
                            py: 2
                          }}
                        >
                          <Box sx={{ flex: 1 }}>
                            <Typography sx={{ fontWeight: 600, mb: 0.5 }}>{product.name ?? ''}</Typography>
                            <Typography sx={{ fontSize: '0.85rem', mb: 0.5 }}>{product.sku ?? ''}</Typography>
                          </Box>
                          <Button
                            onClick={() => handleBuyProductRemove(product.id)}
                            sx={{
                              minWidth: 'auto',
                              p: 1,
                              color: 'error.main',
                              '&:hover': {
                                backgroundColor: 'error.light',
                                color: 'white'
                              }
                            }}
                          >
                            <DeleteIcon fontSize='small' />
                          </Button>
                        </Box>
                        {/* Divider */}
                        {index < selectedBuyProduct.length - 1 && (
                          <Box sx={{ height: '1px', backgroundColor: 'rgba(0,0,0,0.1)' }} />
                        )}
                      </Box>
                    ))}
                  </Box>
                )}
              </FormControl>
            ) : (

              // Select based on Products
              discountOn !== (offerType?.OrderType as string) && (
                <FormControl fullWidth component='fieldset' sx={{ mb: 4 }}>
                  <FormLabel
                    component='legend'
                    sx={{
                      fontWeight: 500,
                      color: 'text.primary',
                      mb: 2,
                      fontSize: '0.95rem'
                    }}
                  >
                    Select Products
                  </FormLabel>
                  {/* ...existing code for product search and selected products... */}
                  <Box sx={{ position: 'relative', mb: 3 }} ref={searchRef}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <TextField
                        placeholder='Search products...'
                        disabled={action === 'view' ? true : false}
                        fullWidth
                        
                        size='small'
                        value={searchQuery}
                        error={!!errors.selectedProducts}
                        onChange={handleSearchChange}
                        onFocus={() => setShowDropdown(searchQuery.length > 0)}
                        sx={{
                          flex: 1,
                          '& .MuiOutlinedInput-root': {
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: 'primary.main'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: 'primary.main',
                              borderWidth: 2
                            }
                          }
                        }}
                      />
                      <Button
                        disabled={action === 'view' ? true : false}
                        variant='contained'
                        sx={{
                          backgroundColor: 'primary.main',
                          color: 'white',
                          borderRadius: 1,
                          textTransform: 'none',
                          fontWeight: 500,
                          '&:hover': {
                            backgroundColor: 'primary.dark'
                          }
                        }}
                        onClick={handleBrowseProducts}
                      >
                        Browse Products
                      </Button>
                    </Box>
                    {errors.selectedProducts && (
                      <FormHelperText sx={{ color: 'error.main' }}>{errors.selectedProducts.message}</FormHelperText>
                    )}
                    {showDropdown && (
                      <Box
                        sx={{
                          position: 'absolute',
                          top: '100%',
                          left: 0,
                          right: 0,
                          backgroundColor: 'white',
                          border: '1px solid rgba(0,0,0,0.1)',
                          borderRadius: 2,
                          boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                          zIndex: 99999,
                          maxHeight: 300,
                          overflowY: 'auto',
                          mt: 1
                        }}
                      >
                        {filteredProducts
                          ?.filter(item => !selectedProducts?.map(selected => selected?.sku)?.includes(item.sku))
                          .map(product => {
                            return (
                              <Box
                                key={product.id || product.product_id}
                                onClick={() => {
                                  handleProductSelect(product);
                                  setShowDropdown(false);
                                }}
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 2,
                                  p: 2,
                                  cursor: 'pointer',
                                  position: 'relative',
                                  '&:hover': {
                                    backgroundColor: '#f5f5f5'
                                  },
                                  '&:not(:last-child)::after': {
                                    content: '""',
                                    position: 'absolute',
                                    left: '15px',
                                    right: '15px',
                                    bottom: 0,
                                    height: '1px',
                                    backgroundColor: 'rgba(0,0,0,0.05)'
                                  }
                                }}
                              >
                                <Box sx={{ flex: 1 }}>
                                  <Typography sx={{ fontWeight: 600, fontSize: '0.9rem', mb: 0.5 }}>
                                    {product.name || product.product_name || ''}
                                  </Typography>
                                  <Typography sx={{ fontSize: '0.8rem', mb: 0.5 }}>
                                    {(product.sku || product.product_name) ?? ''}
                                  </Typography>
                                </Box>
                              </Box>
                            )
                          })}
                      </Box>
                    )}
                  </Box>

                  {selectedProducts && selectedProducts.length > 0 && (
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        border: '1px solid rgba(0,0,0,0.1)',
                        borderRadius: 2,
                        p: 2
                      }}
                    >
                      {selectedProducts.map((product: Product, index: number) => {
                        return(
                        <Box key={product.product_id}>
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 2,
                              py: 2
                            }}
                          >
                            <Box sx={{ flex: 1 }}>
                              {/* <Typography sx={{ fontWeight: 600, mb: 0.5 }}>
                                {product.name || product.product_name || ''}
                              </Typography> */}
                              <Typography sx={{ fontSize: '0.85rem', mb: 0.5 }}>
                                {product.sku || product.product_sku || ''}
                              </Typography>
                            </Box>
                            <Button
                              disabled={action === 'view' ? true : false}
                              onClick={() => handleProductRemove(product.id || product.product_id)}
                              sx={{
                                minWidth: 'auto',
                                p: 1,
                                color: 'error.main',
                                '&:hover': {
                                  backgroundColor: 'error.light',
                                  color: 'white'
                                }
                              }}
                            >
                              <DeleteIcon fontSize='small' />
                            </Button>
                          </Box>
                          {errors.selectedProducts && (
                            <FormHelperText sx={{ color: 'error.main' }}>
                              {errors.selectedProducts.message}
                            </FormHelperText>
                          )}
                          {/* Divider */}
                          {index < selectedProducts.length - 1 && (
                            <Box sx={{ height: '1px', backgroundColor: 'rgba(0,0,0,0.1)' }} />
                          )}
                        </Box>
                      )})}
                    </Box>
                  )}
                </FormControl>
              )
            ))}
        </Card>

        {/* Discount Type Section */}
        <Card
          sx={{
            p: { xs: 3, md: 4 },
            borderRadius: 3,
            mb: 4,
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            border: '1px solid rgba(0,0,0,0.08)',
            background: 'linear-gradient(135deg, #ffffff 0%, #fafafa 100%)'
          }}
        >
          {/* Conditional Block for Discount Type based on offerMethod */}
          {discountOn === offerType?.BuyXGetY ? (

            // ✅ Case 1: BuyXGetY
            <>
              <Box sx={{ mb: 4 }}>
                <SettingPrimaryLabel
                  fontWeight={600}
                  sx={{
                    fontSize: '1.1rem',
                    color: 'primary.main',
                    pb: 1,
                    display: 'inline-block'
                  }}
                >
                  At a discounted value
                </SettingPrimaryLabel>
              </Box>
              <FormControl component='fieldset' sx={{ mb: 4 }}>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                  <Controller
                    name='discountType'
                    control={control}
                    render={({ field }) => (
                      <>
                        <FormControlLabel
                          value={couponType?.FixedAmountDiscount}
                          control={
                            <Radio
                              disabled={action === 'view'}
                              checked={field.value === couponType?.FixedAmountDiscount}
                              onChange={() => field.onChange(couponType?.FixedAmountDiscount)}
                              size='small'
                              sx={{ color: 'primary.main' }}
                            />
                          }
                          label={<Label14Medium>Amount of each</Label14Medium>}
                        />
                        <FormControlLabel
                          value={couponType?.PercentageDiscount}
                          control={
                            <Radio
                              disabled={action === 'view'}
                              checked={field.value === couponType?.PercentageDiscount}
                              onChange={() => field.onChange(couponType?.PercentageDiscount)}
                              size='small'
                              sx={{ color: 'primary.main' }}
                            />
                          }
                          label={<Label14Medium>Percentage (%)</Label14Medium>}
                        />
                        <FormControlLabel
                          value={productFor?.Free}
                          control={
                            <Radio
                              disabled={action === 'view'}
                              checked={field.value === productFor?.Free}
                              onChange={() => field.onChange(productFor?.Free)}
                              size='small'
                              sx={{ color: 'primary.main' }}
                            />
                          }
                          label={<Label14Medium>Free</Label14Medium>}
                        />
                      </>
                    )}
                  />
                </Box>
              </FormControl>

              {/* Discount amount field for BuyXGetY */}
             { discountType !== productFor?.Free && <FormLabel
                component='legend'
                sx={{
                  fontWeight: 500,
                  color: 'text.primary',
                  mb: 2,
                  fontSize: '0.95rem'
                }}
              >
                Enter discount amount <span style={{ color: 'red' }}>*</span>
              </FormLabel>}

              {discountType === couponType?.PercentageDiscount && (
                <Typography sx={{ fontSize: '0.75rem', mb: 1 }}>Enter percentage value between 1% and 99%</Typography>
              )}
              {discountType === couponType?.FixedAmountDiscount && (
                <Typography sx={{ fontSize: '0.75rem', mb: 1 }}>Enter flat discount amount in dollars</Typography>
              )}

              <Box sx={{ display: 'flex' }}>
                {discountType !== productFor?.Free && (
                  <Box sx={{ gap: 4, display: 'flex', flexDirection: 'column' }}>
                    <FormControl component='fieldset' sx={{ width: '100%' }}>
                      <Box display='flex' gap={2} flexWrap='wrap'>
                        <Controller
                          name='discountAmount'
                          control={control}
                          render={({ field }) => (
                            <TextField
                              disabled={action === 'view'}
                              {...field}
                              type='number'
                              onWheel={e => (e.target as HTMLInputElement).blur()}
                              placeholder='Enter amount'
                              error={!!errors.discountAmount}
                              helperText={errors.discountAmount?.message}
                              InputProps={{
                                endAdornment: (
                                  <InputAdornment position='end'>
                                    <Typography sx={{ fontWeight: 500 }}>
                                      {discountType === couponType?.PercentageDiscount ? '%' : '$'}
                                    </Typography>
                                  </InputAdornment>
                                )
                              }}
                              sx={{
                                maxWidth: 400,
                                '& .MuiOutlinedInput-root': {
                                  '&:hover .MuiOutlinedInput-notchedOutline': {
                                    borderColor: 'primary.main'
                                  },
                                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                    borderColor: 'primary.main',
                                    borderWidth: 2
                                  }
                                }
                              }}
                              size='small'
                              onChange={e => {
                                field.onChange(e.target.value)
                                trigger('discountAmount')
                              }}
                            />
                          )}
                        />
                      </Box>
                    </FormControl>
                  </Box>
                )}

                {discountType === couponType?.PercentageDiscount && (
                  <Controller
                    name='maxDiscountAmount'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        disabled={action === 'view'}
                        {...field}
                        type='number'
                        onWheel={e => (e.target as HTMLInputElement).blur()}
                        placeholder='Max discount amount'
                        error={!!errors.maxDiscountAmount}
                        helperText={errors.maxDiscountAmount?.message}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position='end'>
                              <Typography sx={{ fontWeight: 500 }}>$</Typography>
                            </InputAdornment>
                          )
                        }}
                        sx={{
                          maxWidth: 400,
                          ml: 4,
                          '& .MuiOutlinedInput-root': {
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: 'primary.main'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: 'primary.main',
                              borderWidth: 2
                            }
                          }
                        }}
                        size='small'
                        onChange={e => {
                          field.onChange(e.target.value)
                          trigger('maxDiscountAmount')
                        }}
                      />
                    )}
                  />
                )}
              </Box>
            </>
          ) : discountOn === offerType?.order_with_free_product ? (

            // ✅ Case 2: order_with_free_product
            <>
              <Box sx={{ mb: 4 }}>
                <SettingPrimaryLabel
                  fontWeight={600}
                  sx={{
                    fontSize: '1.1rem',
                    color: 'primary.main',
                    pb: 1,
                    display: 'inline-block'
                  }}
                >
                  At a discounted value
                </SettingPrimaryLabel>
              </Box>
              <FormControl component='fieldset' sx={{ mb: 4 }}>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                  <Controller
                    name='discountType'
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        value={productFor?.Free}
                        control={
                          <Radio
                            disabled={action === 'view'}
                            checked={field.value === productFor?.Free}
                            onChange={() => field.onChange(productFor?.Free)}
                            size='small'
                            sx={{ color: 'primary.main' }}
                          />
                        }
                        label={<Label14Medium>Free</Label14Medium>}
                      />
                    )}
                  />
                </Box>
              </FormControl>
            </>
          ) : (

            // ✅ Case 3: Default
            <>
              <Box sx={{ mb: 4 }}>
                <SettingPrimaryLabel
                  fontWeight={600}
                  sx={{
                    fontSize: '1.1rem',
                    color: 'primary.main',
                    pb: 1,
                    display: 'inline-block'
                  }}
                >
                  Discount type
                </SettingPrimaryLabel>
              </Box>

              <FormControl component='fieldset' sx={{ mb: 4 }}>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                  <Controller
                    name='discountType'
                    control={control}
                    render={({ field }) => (
                      <>
                        <FormControlLabel
                          value={couponType?.FixedAmountDiscount}
                          control={
                            <Radio
                              disabled={action === 'view'}
                              checked={field.value === couponType?.FixedAmountDiscount}
                              onChange={() => field.onChange(couponType?.FixedAmountDiscount)}
                              size='small'
                              sx={{ color: 'primary.main' }}
                            />
                          }
                          label={<Label14Medium>Flat</Label14Medium>}
                        />
                        <FormControlLabel
                          value={couponType?.PercentageDiscount}
                          control={
                            <Radio
                              disabled={action === 'view'}
                              checked={field.value === couponType?.PercentageDiscount}
                              onChange={() => field.onChange(couponType?.PercentageDiscount)}
                              size='small'
                              sx={{ color: 'primary.main' }}
                            />
                          }
                          label={<Label14Medium>Percentage (%)</Label14Medium>}
                        />
                      </>
                    )}
                  />
                </Box>
              </FormControl>

              <Box>
                <FormControl component='fieldset' sx={{ width: '100%' }}>
                  <FormLabel
                    component='legend'
                    sx={{
                      fontWeight: 500,
                      color: 'text.primary',
                      mb: 2,
                      fontSize: '0.95rem'
                    }}
                  >
                    Enter discount amount <span style={{ color: 'red' }}>*</span>
                  </FormLabel>

                  {discountType === couponType?.PercentageDiscount && (
                    <Typography sx={{ fontSize: '0.75rem', mb: 1 }}>
                      Enter percentage value between 1% and 99%
                    </Typography>
                  )}
                  {discountType === couponType?.FixedAmountDiscount && (
                    <Typography sx={{ fontSize: '0.75rem', mb: 1 }}>Enter flat discount amount in dollars</Typography>
                  )}

                  <Box display='flex' gap={2} flexWrap='wrap'>
                    {/* Discount amount field */}
                    <Controller
                      name='discountAmount'
                      control={control}
                      render={({ field }) => (
                        <TextField
                          disabled={action === 'view'}
                          {...field}
                          type='number'
                          onWheel={e => (e.target as HTMLInputElement).blur()}
                          placeholder='Enter Amount'
                          error={!!errors.discountAmount}
                          helperText={errors.discountAmount?.message}
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position='end'>
                                <Typography sx={{ fontWeight: 500 }}>
                                  {discountType === couponType?.PercentageDiscount ? '%' : '$'}
                                </Typography>
                              </InputAdornment>
                            )
                          }}
                          sx={{
                            maxWidth: 400,
                            '& .MuiOutlinedInput-root': {
                              '&:hover .MuiOutlinedInput-notchedOutline': {
                                borderColor: 'primary.main'
                              },
                              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                borderColor: 'primary.main',
                                borderWidth: 2
                              }
                            }
                          }}
                          size='small'
                          onChange={e => {
                            field.onChange(e.target.value)
                            trigger('discountAmount')
                          }}
                        />
                      )}
                    />

                    {/* Max discount field when percentage */}
                    {discountType === couponType?.PercentageDiscount && (
                      <Controller
                        name='maxDiscountAmount'
                        control={control}
                        render={({ field }) => (
                          <TextField
                            disabled={action === 'view'}
                            {...field}
                            type='number'
                            onWheel={e => (e.target as HTMLInputElement).blur()}
                            placeholder='Max discount amount'
                            error={!!errors.maxDiscountAmount}
                            helperText={errors.maxDiscountAmount?.message}
                            InputProps={{
                              endAdornment: (
                                <InputAdornment position='end'>
                                  <Typography sx={{ fontWeight: 500 }}>$</Typography>
                                </InputAdornment>
                              )
                            }}
                            sx={{
                              maxWidth: 400,
                              '& .MuiOutlinedInput-root': {
                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                  borderColor: 'primary.main'
                                },
                                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                  borderColor: 'primary.main',
                                  borderWidth: 2
                                }
                              }
                            }}
                            size='small'
                            onChange={e => {
                              field.onChange(e.target.value)
                              trigger('maxDiscountAmount')
                            }}
                          />
                        )}
                      />
                    )}
                  </Box>
                </FormControl>
              </Box>
            </>
          )}
        </Card>

        {/* Usage Limit Section */}
        <Card
          sx={{
            p: { xs: 3, md: 4 },
            borderRadius: 3,
            mb: 4,
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            border: '1px solid rgba(0,0,0,0.08)',
            background: 'linear-gradient(135deg, #ffffff 0%, #fafafa 100%)'
          }}
        >
          <Box sx={{ mb: 4 }}>
            <SettingPrimaryLabel
              fontWeight={600}
              sx={{
                fontSize: '1.1rem',
                color: 'primary.main',
                pb: 1,
                display: 'inline-block'
              }}
            >
              Usage limit
            </SettingPrimaryLabel>
          </Box>

          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <FormControl component='fieldset' fullWidth>
                <FormLabel
                  component='legend'
                  sx={{
                    fontWeight: 500,
                    color: 'text.primary',
                    mb: 2,
                    fontSize: '0.95rem'
                  }}
                >
                  Per User Limit <span style={{ color: 'red' }}>*</span>
                </FormLabel>
                <Controller
                  name='perUserLimit'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      disabled={action === 'view' ? true : false}
                      type='number'
                      onWheel={e => (e.target as HTMLInputElement).blur()}
                      placeholder='Enter per user limit'
                      error={!!errors.perUserLimit}
                      helperText={errors.perUserLimit?.message}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'primary.main'
                          },
                          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'primary.main',
                            borderWidth: 2
                          }
                        }
                      }}
                      size='small'
                    />
                  )}
                />
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl component='fieldset' fullWidth>
                <FormLabel
                  component='legend'
                  sx={{
                    fontWeight: 500,
                    color: 'text.primary',
                    mb: 2,
                    fontSize: '0.95rem'
                  }}
                >
                  Overall Usage Limit <span style={{ color: 'red' }}>*</span>
                </FormLabel>
                <Controller
                  name='overallLimit'
                  control={control}
                  render={({ field }) => (
                    <TextField
                      disabled={action === 'view' ? true : false}
                      {...field}
                      type='number'
                      placeholder='Enter overall limit'
                      error={!!errors.overallLimit}
                      helperText={errors.overallLimit?.message}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          '&:hover .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'primary.main'
                          },
                          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                            borderColor: 'primary.main',
                            borderWidth: 2
                          }
                        }
                      }}
                      size='small'
                      onWheel={e => (e.target as HTMLInputElement).blur()}
                    />
                  )}
                />
              </FormControl>
            </Grid>
          </Grid>
        </Card>

        {/* User Selection Section */}
        <Card
          sx={{
            p: { xs: 3, md: 4 },
            borderRadius: 3,
            mb: 4,
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            border: '1px solid rgba(0,0,0,0.08)',
            background: 'linear-gradient(135deg, #ffffff 0%, #fafafa 100%)'
          }}
        >
          <Box gap={4} alignItems='center'>
            <Box>
              <SettingPrimaryLabel
                fontWeight={600}
                sx={{
                  fontSize: '1.1rem',
                  color: 'primary.main',
                  pb: 1,
                  display: 'inline-block'
                }}
              >
                User Selection
              </SettingPrimaryLabel>
            </Box>

            <FormControl component='fieldset'>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
                <Controller
                  name='userSelection'
                  control={control}
                  render={({ field }) => (
                    <>
                      <FormControlLabel
                        value='all'
                        control={
                          <Radio
                            disabled={action === 'view' ? true : false}
                            checked={field.value === 'all'}
                            onChange={() => field.onChange('all')}
                            size='small'
                            sx={{ color: 'primary.main' }}
                          />
                        }
                        label={<Label14Medium>All users</Label14Medium>}
                      />
                      {/* TODO: Need to Enable this Feature Once Done From API Side */}
                      {/* <FormControlLabel
                        value="segment"
                        control={
                          <Radio
                            checked={field.value === 'segment'}
                            onChange={() => field.onChange('segment')}
                            size="small"
                            sx={{ color: 'primary.main' }}
                          />
                        }
                        label={
                          <Label14Medium>
                            Specific user segment
                          </Label14Medium>
                        }
                      /> */}
                      {/* TODO: Need to Enable this Feature Once Done From API Side */}
                      {/* <FormControlLabel
                        value="specific"
                        control={
                          <Radio
                            checked={field.value === 'specific'}
                            onChange={() => field.onChange('specific')}
                            size="small"
                            sx={{ color: 'primary.main' }}
                          />
                        }
                        label={
                          <Label14Medium>
                            Specific user
                          </Label14Medium>
                        }
                      /> */}
                    </>
                  )}
                />
              </Box>
            </FormControl>
          </Box>

          {userSelection === 'segment' && (
            <FormControl component='fieldset' sx={{ mt: 3 }}>
              <FormLabel
                component='legend'
                sx={{
                  fontWeight: 500,
                  color: 'text.primary',
                  mb: 2,
                  fontSize: '0.95rem'
                }}
              >
                Select segment <span style={{ color: 'red' }}>*</span>
              </FormLabel>
              <Controller
                name='segment'
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    select
                    sx={{
                      maxWidth: 400,
                      '& .MuiOutlinedInput-root': {
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'primary.main'
                        },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                          borderColor: 'primary.main',
                          borderWidth: 2
                        }
                      }
                    }}
                    SelectProps={{ native: true }}
                    size='small'
                  >
                    <option value="Customer who haven't purchased">Customer who haven't purchased</option>
                    <option value='New customers'>New customers</option>
                    <option value='Customers with abandoned cart'>Customers with abandoned cart</option>
                  </TextField>
                )}
              />
            </FormControl>
          )}
        </Card>

        {/* Duration Scheduler Section */}
        <Card
          sx={{
            p: { xs: 3, md: 4 },
            borderRadius: 3,
            mb: 4,
            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            border: '1px solid rgba(0,0,0,0.08)',
            overflow: 'visible',
            background: 'linear-gradient(135deg, #ffffff 0%, #fafafa 100%)'
          }}
        >
          <Box sx={{ mb: 4 }}>
            <SettingPrimaryLabel
              fontWeight={600}
              sx={{
                fontSize: '1.1rem',
                color: 'primary.main',
                pb: 1,
                display: 'inline-block'
              }}
            >
              Duration Scheduler
            </SettingPrimaryLabel>
          </Box>

          {/* Duration Scheduler Start Time */}
          <Grid container spacing={3} alignItems='flex-start' sx={{ mb: 4 }}>
            <Grid item xs={12} md={6}>
              <FormControl component='fieldset' fullWidth>
                <FormLabel
                  component='legend'
                  sx={{
                    fontWeight: 500,
                    color: 'text.primary',
                    mb: 2,
                    fontSize: '0.95rem'
                  }}
                >
                  Starting date <span style={{ color: 'red' }}>*</span>
                </FormLabel>
                <Controller
                  name='startDate'
                  control={control}
                  render={({ field }) => (
                    <CustomDatePickerSingle
                      value={field.value}
                      onChange={field.onChange}
                      open={openStartPicker}
                      onOpen={handleOpenStartPicker}
                      onClose={handleCloseStartPicker}
                    />
                  )}
                />
                {errors.startDate && <FormHelperText error>{errors.startDate.message}</FormHelperText>}
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl component='fieldset' fullWidth>
                <FormLabel
                  component='legend'
                  sx={{
                    fontWeight: 500,
                    color: 'text.primary',
                    mb: 2,
                    fontSize: '0.95rem'
                  }}
                >
                  Starting time <span style={{ color: 'red' }}>*</span>
                </FormLabel>
                <Controller
                  name='startTime'
                  control={control}
                  render={({ field }) => (
                    <Box sx={{ position: 'relative' }}>
                      <DatePicker
                        selected={field.value ? new Date(`2000-01-01T${field.value}:00`) : null}
                        onChange={(time: Date | null) => {
                          if (time) {
                            const hours = time.getHours().toString().padStart(2, '0')
                            const minutes = time.getMinutes().toString().padStart(2, '0')
                            field.onChange(`${hours}:${minutes}`)
                          } else {
                            field.onChange('')
                          }
                        }}
                        showTimeSelect
                        showTimeSelectOnly
                        timeIntervals={15}
                        timeCaption='Time'
                        dateFormat='h:mm aa'
                        portalId='datepicker-portal'
                        filterTime={time => {
                          // Always ensure only future times are allowed
                          const now = new Date()
                          const currentHour = now.getHours()
                          const currentMinute = now.getMinutes()

                          // If start date is today, only allow future times
                          if (startDate) {
                            const selectedDate = new Date(startDate)
                            const today = new Date()

                            // Reset time parts for accurate date comparison
                            today.setHours(0, 0, 0, 0)
                            selectedDate.setHours(0, 0, 0, 0)

                            if (selectedDate.getTime() === today.getTime()) {
                              // For today, only allow times greater than current time
                              const timeHour = time.getHours()
                              const timeMinute = time.getMinutes()

                              if (timeHour > currentHour) {
                                return true
                              } else if (timeHour === currentHour) {
                                return timeMinute > currentMinute
                              } else {
                                return false
                              }
                            }
                          }

                          // If start date is in the future, any time is allowed
                          return true
                        }}
                        customInput={
                          <TextField
                            fullWidth
                            size='small'
                            error={!!errors.startTime}
                            helperText={errors.startTime?.message}
                            sx={{
                              '& .MuiOutlinedInput-root': {
                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                  borderColor: 'primary.main'
                                },
                                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                  borderColor: 'primary.main',
                                  borderWidth: 2
                                }
                              }
                            }}
                          />
                        }
                        popperProps={{
                          strategy: 'fixed',
                          placement: 'bottom-start'
                        }}
                      />
                    </Box>
                  )}
                />
              </FormControl>
            </Grid>
          </Grid>

          {/* Recurring Schedule Section */}
          {showRecurringSchedule && (
            <Box mb={4}>
              {/* Available every */}
              <Box sx={{ mb: 4 }} display={'flex'} gap={5}>
                <FormLabel
                  sx={{
                    fontWeight: 500,
                    color: 'text.primary',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: '#F3F8FF',
                    px: 4,
                    py: 2,
                    borderRadius: 25
                  }}
                >
                  Available every
                </FormLabel>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <IconButton
                      onClick={() => setDurationCount(q => Math.max(1, q - 1))}
                      size='small'
                      sx={{ border: '1px solid #ccc', height: '30px', width: '30px' }}
                    >
                      –
                    </IconButton>
                    <TextField
                      type='number'
                      onWheel={e => (e.target as HTMLInputElement).blur()}
                      value={durationCount}
                      size='small'
                      sx={{ width: 50, mx: 3 }}
                      inputProps={{ min: 1, style: { textAlign: 'center' } }}
                      onChange={e => setDurationCount(Math.max(1, Number(e.target.value)))}
                    />
                    <IconButton
                      onClick={() => setDurationCount(q => q + 1)}
                      size='small'
                      sx={{ border: '1px solid #ccc', height: '30px', width: '30px' }}
                    >
                      +
                    </IconButton>
                  </Box>
                  <FormLabel
                    sx={{
                      fontWeight: 500,
                      color: 'text.primary',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      bgcolor: '#F3F8FF',
                      px: 4,
                      py: 2,
                      borderRadius: 25
                    }}
                  >
                    Weeks, on
                  </FormLabel>
                  {/* Days selection */}
                  <Box>
                    <Controller
                      name='selectedDays'
                      control={control}
                      render={({ field }) => {
                        const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

                        return (
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                            {days.map(day => (
                              <Chip
                                key={day}
                                label={day}
                                clickable
                                color={field.value?.includes(day) ? 'primary' : 'default'}
                                onClick={() => {
                                  const currentDays = field.value || []
                                  const newDays = currentDays.includes(day)
                                    ? currentDays.filter((d: string) => d !== day)
                                    : [...currentDays, day]
                                  field.onChange(newDays)
                                }}
                                sx={{
                                  '&:hover': {
                                    backgroundColor: field.value?.includes(day) ? 'primary.dark' : 'action.hover'
                                  }
                                }}
                              />
                            ))}
                          </Box>
                        )
                      }}
                    />

                    {errors.selectedDays && (
                      <Typography color='error' variant='caption' sx={{ mt: 1, display: 'block' }}>
                        {errors.selectedDays.message}
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Box>

              {/* Time range */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 8, mb: 4 }}>
                <FormLabel
                  sx={{
                    fontWeight: 500,
                    color: 'text.primary',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: '#F3F8FF',
                    px: 4,
                    py: 2,
                    borderRadius: 25
                  }}
                >
                  Between
                </FormLabel>
                <Grid item xs={12} sm={5}>
                  <Controller
                    name='timeRangeStart'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        type='time'
                        size='small'
                        disabled={action === 'view'}
                        fullWidth
                        error={!!errors.timeRangeStart}
                        helperText={
                          typeof errors.timeRangeStart?.message === 'string' ? errors.timeRangeStart?.message : ''
                        }
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: 'primary.main'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: 'primary.main',
                              borderWidth: 2
                            }
                          }
                        }}
                      />
                    )}
                  />
                </Grid>
                <FormLabel
                  sx={{
                    fontWeight: 500,
                    color: 'text.primary',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: '#F3F8FF',
                    px: 8,
                    py: 2,
                    borderRadius: 25
                  }}
                >
                  To
                </FormLabel>
                <Grid item xs={12} sm={5}>
                  <Controller
                    name='timeRangeEnd'
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        type='time'
                        disabled={action === 'view'}
                        size='small'
                        fullWidth
                        error={!!errors.timeRangeEnd}
                        helperText={
                          typeof errors.timeRangeEnd?.message === 'string' ? errors.timeRangeEnd?.message : ''
                        }
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            '&:hover .MuiOutlinedInput-notchedOutline': {
                              borderColor: 'primary.main'
                            },
                            '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                              borderColor: 'primary.main',
                              borderWidth: 2
                            }
                          }
                        }}
                      />
                    )}
                  />
                </Grid>
              </Box>
            </Box>
          )}

          {/* Add End Date/Time Section */}
          {(showEndDateTime || showRecurringSchedule) && (
            <Grid container spacing={3} alignItems='flex-start' sx={{ mb: 4 }}>
              <Grid item xs={12} md={6}>
                <FormControl component='fieldset' fullWidth>
                  <FormLabel
                    component='legend'
                    sx={{
                      fontWeight: 500,
                      color: 'text.primary',
                      mb: 2,
                      fontSize: '0.95rem'
                    }}
                  >
                    End date
                  </FormLabel>
                  <Controller
                    name='endDate'
                    control={control}
                    render={({ field }) => (
                      <CustomDatePickerSingle
                        value={field.value}
                        onChange={field.onChange}
                        open={openEndPicker}
                        onOpen={handleOpenEndPicker}
                        onClose={handleCloseEndPicker}
                      />
                    )}
                  />
                  {errors.endDate && <FormHelperText error>{errors.endDate.message}</FormHelperText>}
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl component='fieldset' fullWidth>
                  <FormLabel
                    component='legend'
                    sx={{
                      fontWeight: 500,
                      color: 'text.primary',
                      mb: 2,
                      fontSize: '0.95rem'
                    }}
                  >
                    End time
                  </FormLabel>
                  <Controller
                    name='endTime'
                    control={control}
                    render={({ field }) => (
                      <Box sx={{ position: 'relative' }}>
                        <DatePicker
                          selected={field.value ? new Date(`2000-01-01T${field.value}:00`) : null}
                          onChange={(time: Date | null) => {
                            if (time) {
                              const hours = time.getHours().toString().padStart(2, '0')
                              const minutes = time.getMinutes().toString().padStart(2, '0')
                              field.onChange(`${hours}:${minutes}`)
                            } else {
                              field.onChange('')
                            }
                          }}
                          showTimeSelect
                          showTimeSelectOnly
                          timeIntervals={15}
                          timeCaption='Time'
                          dateFormat='h:mm aa'
                          portalId='datepicker-portal-end'
                          filterTime={time => {
                            // Always ensure only future times are allowed
                            const now = new Date()
                            const currentHour = now.getHours()
                            const currentMinute = now.getMinutes()

                            // If end date is today, only allow future times
                            if (endDate) {
                              const selectedDate = new Date(endDate)
                              const today = new Date()

                              // Reset time parts for accurate date comparison
                              today.setHours(0, 0, 0, 0)
                              selectedDate.setHours(0, 0, 0, 0)

                              if (selectedDate.getTime() === today.getTime()) {
                                // For today, only allow times greater than current time
                                const timeHour = time.getHours()
                                const timeMinute = time.getMinutes()

                                if (timeHour > currentHour) {
                                  return true
                                } else if (timeHour === currentHour) {
                                  return timeMinute > currentMinute
                                } else {
                                  return false
                                }
                              }
                            }

                            // If end date is in the future, allow all times
                            return true
                          }}
                          customInput={
                            <TextField
                              fullWidth
                              size='small'
                              error={!!errors.endTime}
                              helperText={errors.endTime?.message}
                              sx={{
                                '& .MuiOutlinedInput-root': {
                                  '&:hover .MuiOutlinedInput-notchedOutline': {
                                    borderColor: 'primary.main'
                                  },
                                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                    borderColor: 'primary.main',
                                    borderWidth: 2
                                  }
                                }
                              }}
                            />
                          }
                          popperProps={{
                            strategy: 'fixed',
                            placement: 'bottom-start'
                          }}
                        />
                      </Box>
                    )}
                  />
                </FormControl>
              </Grid>
            </Grid>
          )}

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
            {!showEndDateTime ? (
              <Button
                onClick={() => setValue('showEndDateTime', true)}
                variant='text'
                disabled={showRecurringSchedule}
                sx={{
                  color: 'primary.main',
                  fontWeight: 500,
                  textTransform: 'none',
                  p: 0,
                  '&:hover': {
                    backgroundColor: 'transparent'
                  },
                  '&.Mui-disabled': {
                    color: '#BDBDBD' // grey for disabled
                  }
                }}
              >
                + Add end date & time
              </Button>
            ) : (
              <Button
                onClick={() => {
                  setValue('showEndDateTime', false)
                  setValue('endDate', new Date(Date.now() + 24 * 60 * 60 * 1000), { shouldValidate: true })
                  setValue('endTime', '12:00', { shouldValidate: true })
                }}
                variant='text'
                sx={{
                  color: 'error.main',
                  fontWeight: 500,
                  textTransform: 'none',
                  p: 0,
                  '&:hover': {
                    backgroundColor: 'transparent'
                  }
                }}
              >
                - Remove end date
              </Button>
            )}
            <Button
              color='primary'
              disabled={showEndDateTime}
              sx={{
                mx: 5,
                gap: 2,
                color: 'primary.main',
                fontWeight: 500,
                textTransform: 'none',
                p: 0,
                '&:hover': {
                  backgroundColor: 'transparent'
                },
                '&.Mui-disabled': {
                  color: '#BDBDBD' // grey for disabled
                }
              }}
              onClick={() => setValue('showRecurringSchedule', !showRecurringSchedule)}
            >
              <BrokenSort />
              {showRecurringSchedule ? 'Hide recurring schedule' : 'Limit availability to particular weeks/days'}
            </Button>
          </Box>
        </Card>

        {/* Submit Button */}
        {action !== 'view' && (
          <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
            <WebButton type='submit' variant='contained' color='primary' isLoading={loading} disabled={isSubmitting}>
              Save
            </WebButton>
          </Box>
        )}
      </form>
    </Box>
  )
}

import { Icon } from '@iconify/react'
import {
  Box,
  Card,
  Grid,
  Typography,
  MenuItem,
  Button,
  Radio,
  RadioGroup,
  FormControlLabel,
  Divider,
  Chip,
  Stack,
  IconButton,
  TextField,
  FormHelperText,
  FormControl
} from '@mui/material'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import WebButton from 'src/componets/Button'
import { backButtonStyle } from 'src/componets/consts'
import { useEffect, useState, useRef } from 'react'
import { useForm, Controller } from 'react-hook-form'
import TccSelect from 'src/customComponents/Form-Elements/select'
import { Label18SemiBold } from 'src/componets/typography'
import {
  ADD_PRODUCT_DROPDOWN_LIST_MARGIN,
  ADD_PRODUCT_MARGIN,
  EDIT_PRODUCT_MARGIN,
  GET_PRODUCT_MARGIN_BY_ID,
  PRODUCT_SKU_LIST_MARGIN
} from 'src/services/AdminServices'
import { appErrors } from 'src/AppConstants'
import toast from 'react-hot-toast'
import { product_type } from 'src/data/enum'
import TCCAutoComplete from 'src/customComponents/Form-Elements/auto-complete'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import { useRouter } from 'next/router'

const marginScopes = [
  { label: 'All', id: 'all' },
  { label: 'Products', id: 'product' },
  { label: 'Category', id: 'category' },
  { label: 'Collection', id: 'collection' },
  { label: 'Brand', id: 'brand' }
]

const productTypes = [
  {
    name: 'Dynamic single product',
    id: product_type.DynamicSingleProduct
  },
  {
    name: 'Variant single product',
    id: product_type.VariantSingleProduct
  },
  { name: 'Ring Configurator', id: product_type.RingConfigurator },
  { name: 'Three stone configurator', id: product_type.TreeStoneConfigurator },
  { name: 'Eternity band configurator', id: product_type.EnternityBandConfigurator },
  { name: 'Bracelet configurator', id: product_type.BracelateConfigurator },
  { name: 'Birthstone configurator', id: product_type.BirthStoneConfigurator },
  { name: 'Stud configurator', id: product_type.StudConfigProduct },
  { name: 'Pendant configurator', id: product_type.PendantConfigProduct }
]

const AddEditProductMargin = () => {
  const [isLoader, setIsLoader] = useState(false)
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [allMaster, setAllMaster] = useState<any>({})
  const [allProducts, setAllProducts] = useState<any[]>([])

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
    setValue
  } = useForm({
    defaultValues: {
      ruleTitle: '',
      productType: productTypes[0].id,
      description: '',
      marginType: 'flat',
      marginValue: '',
      marginScope: marginScopes[0].id,
      selectedProduct: '',
      selectedCategory: '',
      selectedBrand: '',
      selectedCollection: '',
      minRange: '',
      maxRange: ''
    }
  })

  const marginScope = watch('marginScope')
  const productType = watch('productType')
  const router = useRouter()

  // Ref to detect whether productType was changed by the user (not by form initialization)
  const productTypeManuallyChangedRef = useRef(false)

  // ************* Get By ID *************
  const getProductDetails = async (id: any) => {
    try {
      const data = await GET_PRODUCT_MARGIN_BY_ID(id)
      if (data.code === 200 || data.code === '200') {
        setDialogTitle('Edit')
        setValue('ruleTitle', data?.data?.title || '')

        // Only set productType if it hasn't been manually changed
        if (!productTypeManuallyChangedRef.current) {
          setValue('productType', data?.data?.product_type || productTypes[0].id)
        }
        setValue('description', data?.data?.description || '')
        setValue('marginType', data?.data?.margin_type || 'flat')
        setValue('marginValue', data?.data?.margin_value || '')
        setValue('marginScope', data?.data?.margin_apply_type || marginScopes[0].id)
        if (Array.isArray(data?.data?.id_products) && data?.data?.id_products.length > 0 && allProducts.length > 0) {
          const selectedProductObjs = data?.data?.id_products
            .map((id: any) => allProducts.find(p => String(p.id) === String(id)))
            .filter(Boolean)
          setValue('selectedProduct', selectedProductObjs)
        } else {
          setValue('selectedProduct', '')
        }

        if (
          Array.isArray(data?.data?.id_categories) &&
          data?.data?.id_categories.length > 0 &&
          allMaster?.categoryList?.length > 0
        ) {
          const selectedCategoryObjs = data?.data?.id_categories
            .map((id: any) => allMaster.categoryList.find((c: any) => String(c.id) === String(id)))
            .filter(Boolean)
          setValue('selectedCategory', selectedCategoryObjs)
        } else {
          setValue('selectedCategory', '')
        }

        if (Array.isArray(data?.data?.id_brands) && data?.data?.id_brands.length > 0 && allMaster?.brands?.length > 0) {
          const selectedBrandObjs = data?.data?.id_brands
            .map((id: any) => allMaster.brands.find((b: any) => String(b.id) === String(id)))
            .filter(Boolean)
          setValue('selectedBrand', selectedBrandObjs)
        } else {
          setValue('selectedBrand', '')
        }

        if (
          Array.isArray(data?.data?.id_collections) &&
          data?.data?.id_collections.length > 0 &&
          allMaster?.collection?.length > 0
        ) {
          const selectedCollectionObjs = data?.data?.id_collections
            .map((id: any) => allMaster.collection.find((col: any) => String(col.id) === String(id)))
            .filter(Boolean)
          setValue('selectedCollection', selectedCollectionObjs)
        } else {
          setValue('selectedCollection', '')
        }
        setValue('minRange', data?.data?.min_price || '')
        setValue('maxRange', data?.data?.max_price || '')
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }

  useEffect(() => {
    if (router.query.id) {
      if (Object.keys(allMaster).length > 0) {
        getProductDetails(router.query.id)
      }
    }
  }, [router.query.id, allMaster])

  // ************* Add Product Margin API *************
  const addApi = async (data: any) => {
    setIsLoader(true)

    const payload = {
      title: data?.ruleTitle,
      description: data?.description,
      margin_type: data?.marginType,
      margin_value: data?.marginValue,
      margin_apply_type: data?.marginScope,
      product_type: data?.productType,
      id_products: data?.selectedProduct ? data?.selectedProduct?.map((item: any) => item.id) || [] : [],
      id_collections: data?.selectedCollection ? data?.selectedCollection?.map((item: any) => item.id) || [] : [],
      id_categories: data?.selectedCategory ? data?.selectedCategory?.map((item: any) => item.id) || [] : [],
      id_brands: data?.selectedBrand ? data?.selectedBrand?.map((item: any) => item.id) || [] : [],
      ...(data?.marginScope !== 'product' && data?.marginScope !== 'all'
        ? {
            ...(data?.minRange !== '' ? { min_price: data?.minRange } : {}),
            ...(data?.maxRange !== '' ? { max_price: data?.maxRange } : {})
          }
        : {})
    }

    try {
      const data = await ADD_PRODUCT_MARGIN(payload)
      if (data?.code === 200 || data?.code === '200') {
        toast.success(`Product margin ${dialogTitle === 'Add' ? 'added' : 'updated'} successfully.`)
        router.push('/product-margin')
      } else {
        return toast.error(data?.data?.message, {
          position: 'top-right'
        })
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

  // ************* Edit Product Margin API *************
  const editApi = async (data: any) => {
    setIsLoader(true)

    const payload = {
      title: data?.ruleTitle,
      description: data?.description,
      margin_type: data?.marginType,
      margin_value: data?.marginValue,
      margin_apply_type: data?.marginScope,
      product_type: data?.productType,
      id_products: data?.selectedProduct ? data?.selectedProduct?.map((item: any) => item.id) || [] : [],
      id_collections: data?.selectedCollection ? data?.selectedCollection?.map((item: any) => item.id) || [] : [],
      id_categories: data?.selectedCategory ? data?.selectedCategory?.map((item: any) => item.id) || [] : [],
      id_brands: data?.selectedBrand ? data?.selectedBrand?.map((item: any) => item.id) || [] : [],
      ...(data?.marginScope !== 'product' && data?.marginScope !== 'all'
        ? {
            ...(data?.minRange !== '' ? { min_price: data?.minRange } : {}),
            ...(data?.maxRange !== '' ? { max_price: data?.maxRange } : {})
          }
        : {})
    }

    try {
      const data = await EDIT_PRODUCT_MARGIN(router?.query?.id, payload)
      if (data?.code === 200 || data?.code === '200') {
        toast.success(`Product margin ${dialogTitle === 'Add' ? 'added' : 'updated'} successfully.`)
        router.push('/product-margin')
      } else {
        return toast.error(data?.data?.message, {
          position: 'top-right'
        })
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

  // ************* ALL MASTER DROPDOWN API *****************
  const AllMasterDropDownApi = async () => {
    try {
      const data = await ADD_PRODUCT_DROPDOWN_LIST_MARGIN()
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

  // ************* PRODUCT DROPDOWN API *****************
  useEffect(() => {
    const fetchProductDropdown = async () => {
      let productTyp
      if (productType === product_type.DynamicSingleProduct) {
        productTyp = 1
      } else if (productType === product_type.VariantSingleProduct) {
        productTyp = 2
      } else {
        productTyp = undefined
      }

      if (productTyp) {
        try {
          const data = await PRODUCT_SKU_LIST_MARGIN(productTyp)
          if (data.code === 200 || data.code === '200') {
            setAllProducts(data.data)
          } else {
            return toast?.error(data.message)
          }
        } catch (e: any) {
          toast?.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }
      } else {
        setAllProducts([])
      }
    }

    fetchProductDropdown()

    // Reset selected products whenever product type changes
    // Use empty string '' to keep consistent with other reset usages in this file
    if (productTypeManuallyChangedRef.current) {
      setValue('selectedProduct', '')
    }
  }, [productType, setValue])

  useEffect(() => {
    AllMasterDropDownApi()
  }, [])

  useEffect(() => {
    if (marginScope === 'all') {
      setValue('selectedBrand', '')
      setValue('selectedCategory', '')
      setValue('selectedCollection', '')
      setValue('selectedProduct', '')
      setValue('minRange', '')
      setValue('maxRange', '')
    } else if (marginScope === 'product') {
      setValue('selectedBrand', '')
      setValue('selectedCategory', '')
      setValue('selectedCollection', '')
      setValue('minRange', '')
      setValue('maxRange', '')
    } else if (marginScope === 'collection') {
      setValue('selectedBrand', '')
      setValue('selectedCategory', '')
      setValue('selectedProduct', '')
    } else if (marginScope === 'category') {
      setValue('selectedBrand', '')
      setValue('selectedCollection', '')
      setValue('selectedProduct', '')
    } else if (marginScope === 'brand') {
      setValue('selectedCategory', '')
      setValue('selectedCollection', '')
      setValue('selectedProduct', '')
    }
  }, [marginScope, setValue])

  useEffect(() => {
    if (productType === product_type.DynamicSingleProduct || productType === product_type.VariantSingleProduct) {
      setValue('marginScope', 'product')
    } else {
      setValue('marginScope', 'all')
    }
  }, [productType, setValue])

  const onSubmit = (data: any) => {
    if (dialogTitle === 'Add') {
      addApi(data)
    } else {
      editApi(data)
    }
  }

  return (
    <Box sx={{ width: '100%', p: { xs: 2, md: 4 } }}>
      <WebButton
        sx={backButtonStyle}
        startIcon={<Icon icon='material-symbols:arrow-back-rounded' />}
        variant='contained'
        fontColor='black'
        onClick={() => window.history.back()}
      >
        Back
      </WebButton>
      <Card sx={{ mt: 2, p: { xs: 2, md: 4 } }}>
        <Label18SemiBold sx={{ mb: 4 }}>Product Margin</Label18SemiBold>
        <Divider sx={{ mb: 4 }} />
        <form onSubmit={handleSubmit(onSubmit)}>
          <Grid container spacing={3}>
            {/* Rule Title & Product Type */}
            <Grid item xs={12} md={6} >
              <FormControl fullWidth>
                <Controller
                  name='ruleTitle'
                  control={control}
                  rules={{ required: 'Rule Title is required' }}
                  render={({ field }) => (
                    <TccInput {...field} fullWidth size='small' label='Rule Title' error={Boolean(errors.ruleTitle)} />
                  )}
                />
                {errors.ruleTitle?.message && (
                    <FormHelperText sx={{ color: 'error.main' }}>
                      {errors.ruleTitle?.message}
                    </FormHelperText>
                )}
              </FormControl>
            </Grid>

            <Grid item xs={12} md={6} >
              <FormControl fullWidth>
                <Controller
                  name='productType'
                  control={control}
                  rules={{ required: 'Product Type is required' }}
                  render={({ field }) => (
                    <TccSelect
                      {...field}
                      onChange={(val: any) => {
                        field.onChange(val)
                        productTypeManuallyChangedRef.current = true
                      }}
                      fullWidth
                      inputLabel='Select Product Type'
                      label='Select Product Type'
                      id='controlled-select'
                      title='name'
                      Options={productTypes}
                      error={Boolean(errors.productType)}
                    />
                  )}
                />
                {errors.productType?.message && (
                    <FormHelperText sx={{ color: 'error.main' }}>
                      {errors.productType?.message}
                    </FormHelperText>
                )}
              </FormControl>
            </Grid>

            {/* Description */}
            <Grid item xs={12} >
              <FormControl fullWidth>
              <Controller
                name='description'
                control={control}
                rules={{ required: 'Description is required' }}
                render={({ field }) => (
                  <TccInput
                    {...field}
                    fullWidth
                    size='small'
                    multiline
                    minRows={2}
                    label='Description'
                    error={Boolean(errors.description)}
                  />
                )}
              />
              {errors.description?.message && (
                  <FormHelperText sx={{ color: 'error.main' }}>
                    {errors.description?.message}
                  </FormHelperText>
              )}
              </FormControl>
            </Grid>

             <Grid
              item
              xs={12}
              md={
                productType === product_type.DynamicSingleProduct || productType === product_type.VariantSingleProduct
                  ? 4
                  : 6
              }
              
            >
              <FormControl fullWidth>
                <Controller
                  name='marginType'
                  control={control}
                  rules={{ required: 'Margin Type is required' }}
                  render={({ field }) => (
                    <TccSelect
                      {...field}
                      fullWidth
                      inputLabel='Margin Type'
                      label='Margin Type'
                      id='controlled-select-margin-type'
                      title='label'
                      Options={[
                        { label: 'Flat Amount', id: 'flat' },
                        { label: 'Percentage (%)', id: 'percentage' }
                      ]}
                      error={Boolean(errors.marginType)}
                    />
                  )}
                />
                {errors.marginType?.message && (
                    <FormHelperText sx={{ color: 'error.main' }}>
                      {errors.marginType?.message}
                    </FormHelperText>
                )}
              </FormControl>
            </Grid>

            <Grid
              item
              xs={12}
              md={
                productType === product_type.DynamicSingleProduct || productType === product_type.VariantSingleProduct
                  ? 4
                  : 6
              }
              
            >
              <FormControl fullWidth>
                <Controller
                  name='marginValue'
                  control={control}
                  rules={{ required: 'Margin Value is required' }}
                  render={({ field }) => (
                    <TccInput
                      {...field}
                      fullWidth
                      size='small'
                      type='number'
                      inputProps={{ step: "any" }} 
                      label='Margin Value'
                      error={Boolean(errors.marginValue)}
                    />
                  )}
                />
                {errors.marginValue?.message && (
                    <FormHelperText sx={{ color: 'error.main' }}>
                      {errors.marginValue?.message}
                    </FormHelperText>
                )}
              </FormControl>
            </Grid>

            {(productType === product_type.DynamicSingleProduct ||
              productType === product_type.VariantSingleProduct) && (
                <Grid item xs={12} md={4} >
                  <FormControl fullWidth>
                    <Controller
                      name='marginScope'
                      control={control}
                      rules={{ required: 'Margin Apply Type is required' }}
                      render={({ field }) => (
                        <TccSelect
                          {...field}
                          fullWidth
                          inputLabel='Margin Apply Type'
                          label='Margin Apply Type'
                          id='controlled-select-margin-scope'
                          title='label'
                          Options={marginScopes}
                          error={Boolean(errors.marginScope)}
                        />
                      )}
                    />
                    {errors.marginScope?.message && (
                        <FormHelperText sx={{ color: 'error.main' }}>
                          {errors.marginScope?.message}
                        </FormHelperText>
                    )}
                  </FormControl>
                </Grid>
              )}

              {/* Show product dropdown if 'Selected Products' is chosen */}
            {marginScope === 'product' && (
              <Grid item xs={12} md={12} >
                <FormControl fullWidth>
                <InputFieldWrapper label='Select Products'>
                  <Controller
                    name='selectedProduct'
                    control={control}
                    rules={{ required: 'Product is required' }}
                    render={({ field }: any) => {
                      const selectedIds = (field.value || []).map((item: any) => item.id)
                      const filteredOptions = (allProducts || []).filter(option => !selectedIds.includes(option.id))

                      return (
                        <TCCAutoComplete
                          fullWidth
                          multiple
                          options={filteredOptions}
                          value={field.value || []}
                          onChange={(_event: any, value: any) => {
                            field.onChange(value)
                          }}
                          filterSelectedOptions={false}
                          isOptionEqualToValue={(option: any, value: any) => option.id == value.id}
                          size='small'
                          id='autocomplete-multiple-outlined'
                          error={!!errors.selectedProduct}
                          getOptionLabel={(option: any) => option.sku || ''}
                          renderInput={(params: any) => (
                            <TextField
                              {...params}
                              error={!!errors.selectedProduct}
                              helperText={errors.selectedProduct?.message}
                            />
                          )}
                        />
                      )
                    }}
                  />
                  {errors.selectedProduct && (
                    <FormHelperText sx={{ color: 'error.main' }}>
                      {errors.selectedProduct.message}
                    </FormHelperText>
                  )}
                </InputFieldWrapper>
                </FormControl>
              </Grid>
            )}

            {/* Select Collections */}
            {marginScope === 'collection' && (
              <Grid item xs={12} md={12} >
                <FormControl fullWidth>
                <InputFieldWrapper label='Select Collections'>
                  <Controller
                    name='selectedCollection'
                    control={control}
                    rules={{ required: 'Collection is required' }}
                    render={({ field }: any) => {
                      const selectedIds = (field.value || []).map((item: any) => item.id)
                      const filteredOptions = (allMaster?.collection || []).filter(
                        (option: any) => !selectedIds.includes(option.id)
                      )

                      return (
                        <TCCAutoComplete
                          fullWidth
                          multiple
                          options={filteredOptions}
                          value={field.value || []}
                          onChange={(_event: any, value: any) => {
                            field.onChange(value)
                          }}
                          filterSelectedOptions={true}
                          isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
                          size='small'
                          id='autocomplete-multiple-category'
                          error={!!errors.selectedCollection}
                          getOptionLabel={(option: any) => option.name || ''}
                          renderInput={(params: any) => (
                            <TextField
                              {...params}
                              error={!!errors.selectedCollection}
                              helperText={errors.selectedCollection?.message}
                            />
                          )}
                        />
                      )
                    }}
                  />
                  {errors.selectedCollection && (
                    <FormHelperText sx={{ color: 'error.main' }}>
                      {errors.selectedCollection.message}
                    </FormHelperText>
                  )}
                </InputFieldWrapper>
                </FormControl>
              </Grid>
            )}

            {/* Show category dropdown if marginScope is 'categories' */}
            {marginScope === 'category' && (
              <Grid item xs={12} md={12} >
                <FormControl fullWidth>
                <InputFieldWrapper label='Select Categories'>
                  <Controller
                    name='selectedCategory'
                    control={control}
                    rules={{ required: 'Category is required' }}
                    render={({ field }: any) => {
                      const selectedIds = (field.value || []).map((item: any) => item.id)
                      const filteredOptions = (allMaster?.categoryList || []).filter(
                        (option: any) => !selectedIds.includes(option.id)
                      )

                      return (
                        <TCCAutoComplete
                          fullWidth
                          multiple
                          options={filteredOptions}
                          value={field.value || []}
                          onChange={(_event: any, value: any) => {
                            field.onChange(value)
                          }}
                          filterSelectedOptions={true}
                          isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
                          size='small'
                          id='autocomplete-multiple-category'
                          error={!!errors.selectedCategory}
                          getOptionLabel={(option: any) => option.category_name || ''}
                          renderInput={(params: any) => (
                            <TextField
                              {...params}
                              error={!!errors.selectedCategory}
                              helperText={errors.selectedCategory?.message}
                            />
                          )}
                        />
                      )
                    }}
                  />
                  {errors.selectedCategory && (
                    <FormHelperText sx={{ color: 'error.main' }}>
                      {errors.selectedCategory.message}
                    </FormHelperText>
                  )}
                </InputFieldWrapper>
                </FormControl>
              </Grid>
            )}

            {/* Show brand dropdown if marginScope is 'brands' */}
            {marginScope === 'brand' && (
              <Grid item xs={12} md={12} >
                <FormControl fullWidth>
                <InputFieldWrapper label='Select Brands'>
                  <Controller
                    name='selectedBrand'
                    control={control}
                    rules={{ required: 'Brand is required' }}
                    render={({ field }: any) => {
                      const selectedIds = (field.value || []).map((item: any) => item.id)
                      const filteredOptions = (allMaster?.brands || []).filter(
                        (option: any) => !selectedIds.includes(option.id)
                      )

                      return (
                        <TCCAutoComplete
                          fullWidth
                          multiple
                          options={filteredOptions}
                          value={field.value || []}
                          onChange={(_event: any, value: any) => {
                            field.onChange(value)
                          }}
                          filterSelectedOptions={true}
                          isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
                          size='small'
                          id='autocomplete-multiple-brand'
                          error={!!errors.selectedBrand}
                          getOptionLabel={(option: any) => option.label || option.name || ''}
                          renderInput={(params: any) => (
                            <TextField
                              {...params}
                              error={!!errors.selectedBrand}
                              helperText={errors.selectedBrand?.message}
                            />
                          )}
                        />
                      )
                    }}
                  />
                  {errors.selectedBrand && (
                    <FormHelperText sx={{ color: 'error.main' }}>
                      {errors.selectedBrand.message}
                    </FormHelperText>
                  )}
                </InputFieldWrapper>
                </FormControl>
              </Grid>
            )}

            {marginScope !== 'product' && marginScope !== 'all' && (<>
              <Grid item xs={12} md={6} >
                <FormControl fullWidth>
                  <Controller
                    name='minRange'
                    control={control}
                    rules={{ required: false }}
                    render={({ field }) => (
                      <TccInput {...field} fullWidth size='small' type='number' label='Min Range' />
                    )}
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6} >
                <FormControl fullWidth>
                  <Controller
                    name='maxRange'
                    control={control}
                    rules={{ required: false }}
                    render={({ field }) => (
                      <TccInput {...field} fullWidth size='small' type='number' label='Max Range' />
                    )}
                  />
                </FormControl>
              </Grid>
            </>)}

          </Grid>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 6 }}>
            <WebButton isLoading={isLoader} disabled={isLoader} variant='contained' sx={{ ml: 3 }} type='submit'>
              {dialogTitle === 'Add' ? 'Save' : 'Edit'}
            </WebButton>
          </Box>
        </form>
      </Card>
    </Box>
  )
}
export default AddEditProductMargin
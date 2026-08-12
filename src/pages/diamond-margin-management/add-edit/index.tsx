import React, { useEffect, useState } from 'react';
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
  Button,
  Grid,
  Divider,
  Checkbox,
  FormHelperText,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import TccSelect from 'src/customComponents/Form-Elements/select';
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper';
import { Label12SemiBold, Label14Medium, SettingPrimaryLabel } from 'src/componets/typography';
import WebButton from 'src/componets/Button';
import {
  ADD_PRODUCT_DROPDOWN_DIAMOND,
  DIAMOND_MARGIN_EDIT,
  DIAMOND_MARGIN_GET,
  DIAMOND_MARGIN_GET_BY_ID,
  DIAMOND_MARGIN_POST,
} from 'src/services/AdminServices';
import toast from 'react-hot-toast';
import { appErrors } from 'src/AppConstants';
import { useRouter } from 'next/router';
import TccInput from 'src/customComponents/Form-Elements/inputField';
import { backButtonStyle } from 'src/componets/consts';
import { Icon } from '@iconify/react';
import { diamondType, MARGIN_APPLY_TYPE } from 'src/data/enum';

// Validation Schema
const validationSchema = yup.object().shape({
  marginName: yup.string().required('Margin name is required'),
  marginType: yup.string().required('Margin type is required'),
  marginValue: yup
    .number()
    .typeError('Value must be a number')
    .min(0, 'Value cannot be negative')
    .required('Value is required'),
  applyTo: yup.string().required('Apply to is required'),
  shape: yup
    .number()
    .transform((value, originalValue) => originalValue === '' ? undefined : value)
    .when(['applyTo', 'applyOnShape', 'applyOnAll'], {
      is: (applyTo :any, applyOnShape :any, applyOnAll :any) => applyTo === 'attribute' && (applyOnShape || applyOnAll),
      then: s => s.required('Shape is required'),
      otherwise: s => s.notRequired()
    }),
  color: yup
    .number()
    .transform((value, originalValue) => originalValue === '' ? undefined : value)
    .when(['applyTo', 'applyOnColor', 'applyOnAll'], {
      is: (applyTo :any, applyOnColor :any, applyOnAll :any) => applyTo === 'attribute' && (applyOnColor || applyOnAll),
      then: s => s.required('Color is required'),
      otherwise: s => s.notRequired()
    }),
  clarity: yup
    .number()
    .transform((value, originalValue) => originalValue === '' ? undefined : value)
    .when(['applyTo', 'applyOnClarity', 'applyOnAll'], {
      is: (applyTo :any, applyOnClarity :any, applyOnAll :any) => applyTo === 'attribute' && (applyOnClarity || applyOnAll),
      then: s => s.required('Clarity is required'),
      otherwise: s => s.notRequired()
    }),
  cut: yup
    .number()
    .transform((value, originalValue) => originalValue === '' ? undefined : value)
    .when(['applyTo', 'applyOnCut', 'applyOnAll'], {
      is: (applyTo :any, applyOnCut :any, applyOnAll :any) => applyTo === 'attribute' && (applyOnCut || applyOnAll),
      then: s => s.required('Cut is required'),
      otherwise: s => s.notRequired()
    }),
 
  minCaratRange: yup
  .number()
  .transform((value, originalValue) => originalValue === '' ? undefined : value)
  .typeError('Min Carat must be a number')
  .when(['applyTo', 'applyOnCaratRange'], {
    is: (applyTo:any, applyOnCaratRange:any) => applyTo === "attribute" && applyOnCaratRange === true,
    then: s => s.required('Min Carat is required'),
    otherwise: s => s.notRequired()
  }),

maxCaratRange: yup
  .number()
  .transform((value, originalValue) => originalValue === '' ? undefined : value)
  .typeError('Max Carat must be a number')
  .when(['applyTo', 'applyOnCaratRange'], {
    is: (applyTo:any, applyOnCaratRange:any) => applyTo === "attribute" && applyOnCaratRange === true,
    then: s => s.required('Max Carat is required')
      .test('min-less-than-max', 'Max Carat must be greater than Min Carat', function (value) {
        const { minCaratRange } = this.parent;
        if (
          value !== undefined &&
          minCaratRange !== undefined &&
          !isNaN(Number(minCaratRange)) && !isNaN(Number(value))
        ) {
          return Number(value) > Number(minCaratRange);
        }
        
return true;
      }),
    otherwise: s => s.notRequired()
  }),
  productType: yup.string().required('Stone type is required'), 
});

// Data constants enums
const shapes = [
  { id: 1, name: 'Round' },
  { id: 2, name: 'Cushion' },
  { id: 3, name: 'Princess' },
];

const colors = [
  { id: 1, name: 'GH' },
  { id: 2, name: 'IJ' },
  { id: 3, name: 'Fancy' },
];

const clarities = [
  { id: 1, name: 'SI' },
  { id: 2, name: 'VS' },
  { id: 3, name: 'VVS' },
];

const productTypes = [
  { name: 'Diamond', id: 1 },
  { name: 'Gemstone', id: 2 },
];

const diamondOrigins = [
  { id: 1, name: 'labgrown', fieldName: 'lab_grown' },
  { id: 2, name: 'natural', fieldName: 'natural' },
  { id: 3, name: 'both', fieldName: 'both' },
];

const cuts = [
  { id: 1, name: 'Good' },
  { id: 2, name: 'Best' },
  { id: 3, name: 'Better' },
];

const marginTypes = [
  { id: 'percentage', name: 'Percentage (%)' },
  { id: 'flat', name: 'Flat Value (₹)' },
];

export default function MarginConfiguration() {
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      marginName: '',
      marginDescription: '',
      marginType: 'dynamic',
      itemType: diamondType.LOOSE_DIAMOND,
      productType: undefined as number | undefined,
      shape: undefined as number | undefined,
      color: undefined as number | undefined,
      clarity: undefined as number | undefined,
      cut: undefined as number | undefined,
      minCaratRange: '',
      maxCaratRange: '',
      applyTo: 'attribute',
      diamondRange: '1',
      marginValueType: 'percentage',
      stoneType: 1,
      marginValue: '',
      applyOnShape: false,
      applyOnColor: false,
      applyOnClarity: false,
      applyOnCut: false,
      applyOnCaratRange: false,
      applyOnAll: false,
    },
  });

  const watchedItemType = watch('itemType');
  const watchedProductType = watch('productType');
  const watchedApplyTo = watch('applyTo');
  const watchedMarginValueType = watch('marginValueType');
  const watchedstoneType = watch('stoneType');
  const watchedApplyOnCaratRange = watch('applyOnCaratRange');
  const watchedApplyOnAll = watch('applyOnAll');
  const Router = useRouter();
  const { id } = Router.query;
  const [listdata, setListData] = useState({
    stoneList: [],
    shapeList: [],
    mmSizeList: [],
    cutsList: [],
    colorList: [],
    clarityList: [],
    seviveSizeList: [],
    caratSizeList: [],
  });

  // Function to handle "All" checkbox
const handleApplyOnAllChange = (checked: boolean) => {
  setValue('applyOnAll', checked);
  setValue('applyOnShape', checked);
  setValue('applyOnColor', checked);
  setValue('applyOnClarity', checked);
  setValue('applyOnCut', checked);
  setValue('applyOnCaratRange', checked);
};
  const getAllDropDownData = async () => {
    try {
      const data = await ADD_PRODUCT_DROPDOWN_DIAMOND();
      if (data.code === 200 || data.code === '200') {
        setListData(prevState => ({
          ...prevState,
          stoneList: data.data.stone,
          shapeList: data.data.stone_shape,
          colorList: data.data.stone_color,
          cutsList: data.data.stone_cut,
          clarityList: data.data.stone_clarity,
          mmSizeList: data.data.MM_Size,
          seviveSizeList: data.data.stone_seive,
          caratSizeList: data.data.carat_size,
        }));
        // Set first item from each list as default
        if (!id) {
          if (data.data.stone?.[0]?.id) setValue('productType', data.data.stone[0].id);
          if (data.data.stone_shape?.[0]?.id) setValue('shape', data.data.stone_shape[0].id);
          if (data.data.stone_color?.[0]?.id) setValue('color', data.data.stone_color[0].id);
          if (data.data.stone_clarity?.[0]?.id) setValue('clarity', data.data.stone_clarity[0].id);
          if (data.data.stone_cut?.[0]?.id) setValue('cut', data.data.stone_cut[0].id);
        }
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  };

  useEffect(() => {
    getAllDropDownData();
  }, []);

  // Function to handle individual checkbox changes
const handleIndividualCheckboxChange = (
  fieldName: 'applyOnShape' | 'applyOnColor' | 'applyOnClarity' | 'applyOnCut' | 'applyOnCaratRange',
  checked: boolean
) => {
  setValue(fieldName, checked);

  // Get the current values of all individual checkboxes
  const currentValues = {
    applyOnShape: watch('applyOnShape'),
    applyOnColor: watch('applyOnColor'),
    applyOnClarity: watch('applyOnClarity'),
    applyOnCut: watch('applyOnCut'),
    applyOnCaratRange: watch('applyOnCaratRange'),
  };

  // Update the value for the specific checkbox that was just changed
  currentValues[fieldName] = checked;

  // Check if all individual checkboxes are now checked
  const allChecked =
    currentValues.applyOnShape &&
    currentValues.applyOnColor &&
    currentValues.applyOnClarity &&
    currentValues.applyOnCut &&
    currentValues.applyOnCaratRange;
  
  // Set the "All" checkbox based on the result
  setValue('applyOnAll', allChecked);
};
  const onFormSubmit = async (data: any) => {
    // Find the name for stoneType from diamondOrigins
    const selectedOrigin = diamondOrigins.find(o => String(o.id) === String(data.stoneType))?.fieldName || '';
    const payload: any = {
      title: data.marginName,
      description: data.marginDescription,
      margin_value: data.marginValue,
      diamond_range: data.applyTo === 'attribute' ? true : false,
      margin_type: data.marginValueType,
      stone_type: selectedOrigin, // Pass name instead of id
      is_loose_diamond_margin: String(data.itemType) === diamondType.LOOSE_DIAMOND,
    };

    // Only add carat range if selected
    if (data.applyTo !== 'all') {
      if (data.applyOnCaratRange || data.applyOnAll) {
        payload.min_carat = data.minCaratRange;
        payload.max_carat = data.maxCaratRange;
      }
      if (data.applyOnShape || data.applyOnAll) {
        payload.id_shape = Number(data.shape);
      }
      if (data.applyOnColor || data.applyOnAll) {
        payload.id_color = Number(data.color);
      }
      if (data.applyOnClarity || data.applyOnAll) {
        payload.id_clarity = Number(data.clarity);
      }
      if (data.applyOnCut || data.applyOnAll) {
        payload.id_cut = Number(data.cut);
      }
    }

    // If you have id_stone logic, add here (e.g., productType)
    if (data.productType) {
      payload.id_stone = Number(data.productType);
    }

    try {
      const response = id ? await DIAMOND_MARGIN_EDIT(id, payload) : await DIAMOND_MARGIN_POST(payload);
      if (response?.code === 200) {
        toast.success(response?.message);
        Router.push('/diamond-margin-management');
      } else {
        toast.error(response?.data?.data[0]?.msg);
      }
    } catch (error:any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  };

  const cardStyle = {
    p: { xs: 3, md: 4 },
    borderRadius: 3,
    mb: 4,
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    border: '1px solid rgba(0,0,0,0.08)',
    background: 'linear-gradient(135deg, #ffffff 0%, #fafafa 100%)',
  };

  const sectionTitleStyle = {
    fontWeight: 600,
    sx: {
      fontSize: '1.1rem',
      color: 'primary.main',
      pb: 1,
      display: 'inline-block',
    },
  };

  const fieldLabelStyle = {
    fontWeight: 500,
    color: 'text.primary',
    mb: 2,
    fontSize: '0.95rem',
  };

  const getDiamondMarginDetails = async (id: any) => {
    try {
      const data = await DIAMOND_MARGIN_GET_BY_ID(id);
      if (data.code === 200 || data.code === '200') {
        return data.data;
      } else {
        toast.error(data?.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
    
return false;
  };

  useEffect(() => {
    if (watch('applyTo') === 'all') {
      setValue('applyOnCaratRange', false)
    }
  }, [watch('applyTo')])

  useEffect(() => {
    const fetchAndSetData = async () => {
      if (id) {
        try {
          const data = await getDiamondMarginDetails(id);
          if (data) {
            const {
              title,
              description,
              margin_type,
              margin_value,
              margin_apply_type,
              id_shape,
              id_color,
              id_clarity,
              id_cut,
              min_carat,
              max_carat,
              id_stone,
              is_loose_diamond_margin,
            } = data;

            setValue('marginName', title);
            setValue('stoneType', data.stone_type === 'lab_grown' ? 1 : data.stone_type === 'natural' ? 2 : 3);
            setValue('marginDescription', description);
            setValue('marginValueType', margin_type);
            setValue('marginValue', margin_value);

            const isEmptyOrNull = (val: any) => val === null || val === undefined || (Array.isArray(val) && val.length === 0);
            const getFirstValue = (val: any) => Array.isArray(val) ? val[0] : val;

            const isAllAttributesNull =
              isEmptyOrNull(id_clarity) &&
              isEmptyOrNull(id_color) &&
              isEmptyOrNull(id_cut) &&
              isEmptyOrNull(id_shape) &&
              min_carat === null &&
              max_carat === null;

            if (
              margin_apply_type === MARGIN_APPLY_TYPE.All ||
              margin_apply_type === MARGIN_APPLY_TYPE.LooseDaiAll ||
              isAllAttributesNull
            ) {
              setValue('applyTo', MARGIN_APPLY_TYPE.All);
            } else {
              setValue('applyTo', MARGIN_APPLY_TYPE.Attribute);
            }

            setValue('productType', Number(getFirstValue(id_stone)));

            setValue('itemType', is_loose_diamond_margin ? diamondType.LOOSE_DIAMOND : diamondType.DIAMOND_GROUP_MASTER);

            const applyOnShape = !isEmptyOrNull(id_shape);
            const applyOnColor = !isEmptyOrNull(id_color);
            const applyOnClarity = !isEmptyOrNull(id_clarity);
            const applyOnCut = !isEmptyOrNull(id_cut);
            const applyOnCaratRange = min_carat !== null && max_carat !== null;

            setValue('applyOnShape', applyOnShape);
            if (applyOnShape) setValue('shape', Number(getFirstValue(id_shape)));

            setValue('applyOnColor', applyOnColor);
            if (applyOnColor) setValue('color', Number(getFirstValue(id_color)));

            setValue('applyOnClarity', applyOnClarity);
            if (applyOnClarity) setValue('clarity', Number(getFirstValue(id_clarity)));

            setValue('applyOnCut', applyOnCut);
            if (applyOnCut) setValue('cut', Number(getFirstValue(id_cut)));

            setValue('applyOnCaratRange', applyOnCaratRange);
            if (applyOnCaratRange) {
              setValue('minCaratRange', min_carat);
              setValue('maxCaratRange', max_carat);
            }

            setValue('applyOnAll', applyOnShape && applyOnColor && applyOnClarity && applyOnCut && applyOnCaratRange);
          }
        } catch (error) {
          toast.error('Failed to load margin details.');
        }
      }
    };

    fetchAndSetData();
  }, [id, setValue]);

  return (
    <Box sx={{ position: 'relative', minHeight: '100vh' }}>
      <Box sx={{ mb: 3 }}>
        <WebButton
          sx={backButtonStyle}
          startIcon={<Icon icon='material-symbols:arrow-back-rounded' />}
          variant='contained'
          fontColor='black'
          onClick={() => window.history.back()}
        >
          Back
        </WebButton>
      </Box>
      <form onSubmit={handleSubmit(onFormSubmit)}>
        {/* Margin Information Card */}
        <Card sx={cardStyle}>
          <Box sx={{ mb: 4 }}>
            <SettingPrimaryLabel {...sectionTitleStyle}>Margin Information</SettingPrimaryLabel>
          </Box>
          <Grid container spacing={3}>
            <Grid item xs={12}>
              <FormControl component="fieldset" fullWidth>
                <Controller
                  name="marginName"
                  control={control}
                  render={({ field }) => (
                    <Box sx={{ minHeight: '70px' }}>
                      {' '}
                      {/* Reserve space to prevent shift */}
                      <TccInput
                        label={
                          <>
                            Margin Name<span style={{ color: 'red' }}> *</span>
                          </>
                        }
                        {...field}
                        fullWidth
                        placeholder="Enter margin name"
                        size="small"
                        error={!!errors.marginName}
                      />
                      <FormHelperText error={!!errors.marginName}>
                        {errors.marginName?.message}
                      </FormHelperText>
                    </Box>
                  )}
                />
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <FormControl component="fieldset" fullWidth>
                <Controller
                  name="marginDescription"
                  control={control}
                  render={({ field }) => (
                    <Box sx={{ minHeight: '100px' }}>
                      {' '}
                      {/* Reserve space for multiline input */}
                      <TccInput
                        {...field}
                        fullWidth
                        label={
                          <>
                            Margin Description
                          </>
                        }
                        multiline
                        rows={3}
                        placeholder="Enter margin description (optional)"
                        size="small"
                      />
                    </Box>
                  )}
                />
              </FormControl>
            </Grid>
          </Grid>
        </Card>

        {/* Margin Type Card */}
        <Card sx={cardStyle}>
          <Box sx={{ mb: 4 }}>
            <SettingPrimaryLabel {...sectionTitleStyle}>Margin Configuration</SettingPrimaryLabel>
          </Box>
          <Grid container spacing={4}>
            <Grid item xs={12}>
              <FormControl component="fieldset">
                <FormLabel component="legend" sx={fieldLabelStyle}>
                  Item Type <span style={{ color: 'red' }}>*</span>
                </FormLabel>
                <Controller
                  name="itemType"
                  control={control}
                  render={({ field }) => (
                    <RadioGroup row value={field.value} onChange={field.onChange} sx={{ gap: 3 }}>
                      <FormControlLabel
                        value={diamondType.LOOSE_DIAMOND}
                        control={<Radio size="small" sx={{ color: 'primary.main' }} disabled={!!id} />}
                        label={<Label14Medium>Loose Diamond</Label14Medium>}
                      />
                      <FormControlLabel
                        value={diamondType.DIAMOND_GROUP_MASTER}
                        control={<Radio size="small" sx={{ color: 'primary.main' }} disabled={!!id} />}
                        label={<Label14Medium>Diamond Group Master</Label14Medium>}
                      />
                    </RadioGroup>
                  )}
                />
              </FormControl>
            </Grid>
          </Grid>
        </Card>

        {/* Diamond Margin Management Card */}
        {(watchedItemType === diamondType.LOOSE_DIAMOND || watchedItemType === diamondType.DIAMOND_GROUP_MASTER) && (
          <Card sx={cardStyle}>
            <Box sx={{ mb: 4 }}>
              <SettingPrimaryLabel {...sectionTitleStyle}>Diamond Margin Management</SettingPrimaryLabel>
            </Box>
            <Divider sx={{ mb: 4 }} />
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Box sx={{ minHeight: '80px' }}>
                  {' '}
                  {/* Reserve space for error message */}
                  <Controller
                    name="productType"
                    control={control}
                    render={({ field }) => (
                      <>
                        <TccSelect
                          fullWidth
                          inputLabel="Select Stone Type"
                          label={
                            <>
                              Select Stone Type<span style={{ color: 'red' }}> *</span>
                            </>
                          }
                          value={field.value}
                          onChange={field.onChange}
                          title="name"
                          Options={listdata?.stoneList}
                          error={!!errors.productType}
                        />
                        <FormHelperText error={!!errors.productType}>
                          {errors.productType?.message}
                        </FormHelperText>
                      </>
                    )}
                  />
                </Box>
              </Grid>
              <Grid item xs={12}>
                <Box sx={{ minHeight: '80px' }}>
                  <Controller
                    name="stoneType"
                    control={control}
                    render={({ field }) => (
                      <>
                        <TccSelect
                          fullWidth
                          inputLabel="Select Stone origin"
                          label="Select Stone origin"
                          value={field.value}
                          onChange={field.onChange}
                          title="name"
                          Options={diamondOrigins}
                          error={!!errors.stoneType}
                        />
                        <FormHelperText error={!!errors.stoneType}>
                          {errors.stoneType?.message}
                        </FormHelperText>
                      </>
                    )}
                  />
                </Box>
              </Grid>
              <Grid item xs={12}>
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={6}>
                    <FormControl component="fieldset">
                      <FormLabel component="legend" sx={fieldLabelStyle}>
                        Apply To <span style={{ color: 'red' }}>*</span>
                      </FormLabel>
                      <Controller
                        name="applyTo"
                        control={control}
                        render={({ field }) => (
                          <RadioGroup row value={field.value} onChange={field.onChange}>
                            <FormControlLabel
                              value="all"
                              control={<Radio size="small" />}
                              label={<Typography sx={{ fontSize: '14px' }}>All Items</Typography>}
                            />
                            <FormControlLabel
                              value="attribute"
                              control={<Radio size="small" />}
                              label={<Typography sx={{ fontSize: '14px' }}>Attribute</Typography>}
                            />
                          </RadioGroup>
                        )}
                      />
                    </FormControl>
                  </Grid>
                </Grid>
              </Grid>

              {watchedApplyTo === 'attribute' && (
                <Grid item xs={12}>
                  <FormControl component="fieldset">
                    <FormLabel component="legend" sx={fieldLabelStyle}>
                      Apply Margin On
                    </FormLabel>
                    <Grid container spacing={2}>
                      <Grid item>
                        <Controller
                          name="applyOnShape"
                          control={control}
                          render={({ field }) => (
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={field.value}
                                  onChange={e => handleIndividualCheckboxChange('applyOnShape', e.target.checked)}
                                  size="small"
                                />
                              }
                              label={<Typography sx={{ fontSize: '14px' }}>Shape</Typography>}
                            />
                          )}
                        />
                      </Grid>
                      <Grid item>
                        <Controller
                          name="applyOnColor"
                          control={control}
                          render={({ field }) => (
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={field.value}
                                  onChange={e => handleIndividualCheckboxChange('applyOnColor', e.target.checked)}
                                  size="small"
                                />
                              }
                              label={<Typography sx={{ fontSize: '14px' }}>Color</Typography>}
                            />
                          )}
                        />
                      </Grid>
                      <Grid item>
                        <Controller
                          name="applyOnClarity"
                          control={control}
                          render={({ field }) => (
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={field.value}
                                  onChange={e => handleIndividualCheckboxChange('applyOnClarity', e.target.checked)}
                                  size="small"
                                />
                              }
                              label={<Typography sx={{ fontSize: '14px' }}>Clarity</Typography>}
                            />
                          )}
                        />
                      </Grid>
                      <Grid item>
                        <Controller
                          name="applyOnCut"
                          control={control}
                          render={({ field }) => (
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={field.value}
                                  onChange={e => handleIndividualCheckboxChange('applyOnCut', e.target.checked)}
                                  size="small"
                                />
                              }
                              label={<Typography sx={{ fontSize: '14px' }}>Cut</Typography>}
                            />
                          )}
                        />
                      </Grid>
                      <Grid item>
                        <Controller
                          name="applyOnCaratRange"
                          control={control}
                          render={({ field }) => (
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={field.value}
                                  onChange={e => handleIndividualCheckboxChange('applyOnCaratRange', e.target.checked)}
                                  size="small"
                                />
                              }
                              label={<Typography sx={{ fontSize: '14px' }}>Carat Range</Typography>}
                            />
                          )}
                        />
                      </Grid>
                      <Grid item>
                        <Controller
                          name="applyOnAll"
                          control={control}
                          render={({ field }) => (
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={field.value}
                                  onChange={e => handleApplyOnAllChange(e.target.checked)}
                                  size="small"
                                />
                              }
                              label={<Typography sx={{ fontSize: '14px'}}>All</Typography>}
                            />
                          )}
                        />
                      </Grid>
                    </Grid>
                  </FormControl>
                </Grid>
              )}
              {watchedApplyTo === 'attribute' && (watchedApplyOnAll || watch('applyOnShape')) && (
                <Grid item xs={2}>
                  <Box sx={{ minHeight: '80px' }}>
                    <Controller
                      name="shape"
                      control={control}
                      render={({ field }) => (
                        <>
                          <TccSelect
                            fullWidth
                            inputLabel="Select Shape"
                            label="Select Shape"
                            value={field.value}
                            onChange={field.onChange}
                            title="name"
                            Options={listdata.shapeList}
                            error={!!errors.shape}
                          />
                          <FormHelperText error={!!errors.shape}>{errors.shape?.message}</FormHelperText>
                        </>
                      )}
                    />
                  </Box>
                </Grid>
              )}
              {watchedApplyTo === 'attribute' && (watchedApplyOnAll || watch('applyOnColor')) && (
                <Grid item xs={2}>
                  <Box sx={{ minHeight: '80px' }}>
                    <Controller
                      name="color"
                      control={control}
                      render={({ field }) => (
                        <>
                          <TccSelect
                            fullWidth
                            inputLabel="Select Color"
                            label="Select Color"
                            value={field.value}
                            onChange={field.onChange}
                            title="name"
                            Options={listdata.colorList}
                            error={!!errors.color}
                          />
                          <FormHelperText error={!!errors.color}>{errors.color?.message}</FormHelperText>
                        </>
                      )}
                    />
                  </Box>
                </Grid>
              )}
              {watchedApplyTo === 'attribute' && (watchedApplyOnAll || watch('applyOnClarity')) && (
                <Grid item xs={2}>
                  <Box sx={{ minHeight: '80px' }}>
                    <Controller
                      name="clarity"
                      control={control}
                      render={({ field }) => (
                        <>
                          <TccSelect
                            fullWidth
                            inputLabel="Select Clarity"
                            label="Select Clarity"
                            value={field.value}
                            onChange={field.onChange}
                            title="name"
                            Options={listdata.clarityList}
                            error={!!errors.clarity}
                          />
                          <FormHelperText error={!!errors.clarity}>{errors.clarity?.message}</FormHelperText>
                        </>
                      )}
                    />
                  </Box>
                </Grid>
              )}
              {watchedApplyTo === 'attribute' && (watchedApplyOnAll || watch('applyOnCut')) && (
                <Grid item xs={2}>
                  <Box sx={{ minHeight: '80px' }}>
                    <Controller
                      name="cut"
                      control={control}
                      render={({ field }) => (
                        <>
                          <TccSelect
                            fullWidth
                            inputLabel="Select Cut"
                            label="Select Cut"
                            value={field.value}
                            onChange={field.onChange}
                            title="value"
                            Options={listdata.cutsList}
                            error={!!errors.cut}
                          />
                          <FormHelperText error={!!errors.cut}>{errors.cut?.message}</FormHelperText>
                        </>
                      )}
                    />
                  </Box>
                </Grid>
              )}
              {watchedApplyTo === 'attribute' && (watchedApplyOnAll || watch('applyOnCaratRange')) && (
                <>
                  <Grid item xs={2}>
                    <Box sx={{ minHeight: '80px' }}>
                      <Controller
                        name="minCaratRange"
                        control={control}
                        render={({ field }) => (
                          <>
                            <TccInput
                              fullWidth
                              type="number"
                               onInvalid={(e: any) => e.preventDefault()}
                              inputLabel="Min Carat Range"
                              label="Min Carat Range"
                              value={field.value}
                              onChange={field.onChange}
                              placeholder="0.1"
                              error={!!errors.minCaratRange}
                            />
                            <FormHelperText error={!!errors.minCaratRange}>
                              {errors.minCaratRange?.message}
                            </FormHelperText>
                          </>
                        )}
                      />
                    </Box>
                  </Grid>
                  <Grid item xs={2}>
                    <Box sx={{ minHeight: '80px' }}>
                      <Controller
                        name="maxCaratRange"
                        control={control}
                        render={({ field }) => (
                          <>
                            <TccInput
                              fullWidth
                              type="number"
                               onInvalid={(e: any) => e.preventDefault()}
                              inputLabel="Max Carat Range"
                              label="Max Carat Range"
                              value={field.value}
                              onChange={field.onChange}
                              placeholder="5.0"
                              error={!!errors.maxCaratRange}
                            />
                            <FormHelperText error={!!errors.maxCaratRange}>
                              {errors.maxCaratRange?.message}
                            </FormHelperText>
                          </>
                        )}
                      />
                    </Box>
                  </Grid>
                </>
              )}
              <Grid item xs={12}>
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={6}>
                    <Box sx={{ minHeight: '80px' }}>
                      <Controller
                        name="marginValueType"
                        control={control}
                        render={({ field }) => (
                          <>
                            <TccSelect
                              fullWidth
                              inputLabel="Select Margin Type"
                              label="Select Margin Type"
                              value={field.value}
                              onChange={field.onChange}
                              title="name"
                              Options={marginTypes}
                              error={!!errors.marginValueType}
                            />
                            <FormHelperText error={!!errors.marginValueType}>
                              {errors.marginValueType?.message}
                            </FormHelperText>
                          </>
                        )}
                      />
                    </Box>
                  </Grid>
                  <Grid item xs={6}>
                    <Box sx={{ minHeight: '80px' }}>
                      <InputFieldWrapper label={<>Value<span style={{ color: 'red' }}> *</span></>}>
                        <Controller
                          name="marginValue"
                          control={control}
                          render={({ field }) => (
                            <>
                              <TextField
                                {...field}
                                fullWidth
                                size="small"
                                type="number"
                                inputProps={{ step: "any" }} 
                                placeholder="Enter value"
                                onKeyDown={(e) => {
                                  if (e.key === '-') {
                                    e.preventDefault();
                                  }
                                }}
                                error={!!errors.marginValue}
                                InputProps={{
                                  endAdornment: (
                                    <Typography sx={{ ml: 1 }}>
                                      {watchedMarginValueType === 'percentage' ? '%' : '₹'}
                                    </Typography>
                                  ),
                                }}
                              />
                              <FormHelperText error={!!errors.marginValue}>
                                {errors.marginValue?.message}
                              </FormHelperText>
                            </>
                          )}
                        />
                      </InputFieldWrapper>
                    </Box>
                  </Grid>
                </Grid>
              </Grid>
              <Grid item xs={12} sx={{ textAlign: 'right', mt: 2 }}>
                <WebButton fontColor="black" variant="outlined" color="secondary" sx={{ mr: 2 }} onClick={() => window.history.back()}>
                  Cancel
                </WebButton>
                <WebButton type="submit" variant="contained" disabled={isSubmitting}>
                  Save Rule
                </WebButton>
              </Grid>
            </Grid>
          </Card>
        )}
      </form>
    </Box>
  );
}
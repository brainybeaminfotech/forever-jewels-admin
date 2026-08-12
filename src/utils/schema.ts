import * as yup from 'yup';

export const validationSchema = yup.object().shape({
  active: yup.boolean(),
  offer_name: yup.string().required('Offer name is required'),
  offer_description: yup.string(),
  method: yup.string().required('Method is required'),
  discountCode: yup.string().when('method', {
    is: 'code',
    then: (schema) => schema.required('Discount code is required'),
    otherwise: (schema) => schema.notRequired(),
  }),
  discountOn: yup.string().required('Discount on is required'),
  productType: yup.string().required('Product type is required'),
  selectBasedOn: yup.string().required('Select based on is required'),
  selectedProducts: yup.array(),
  discountType: yup.string().required('Discount type is required'),
  selectedCategories: yup.array(),
  selectedCollections: yup.array(),
  minPrice: yup.number()
    .transform((value, originalValue) => {
      return originalValue === '' ? undefined : value;
    })
    .min(0, 'Minimum price must be a positive number'),
  maxPrice: yup.number()
    .transform((value, originalValue) => {
      return originalValue === '' ? undefined : value;
    })
    .min(0, 'Maximum price must be a positive number'),
  discountAmount: yup
    .number()
    .transform((value, originalValue) => {

      return originalValue === '' ? undefined : value;
    })
    .required('Discount amount is required')
    .positive('Discount amount must be greater than 0')
    .test('percentage-validation', 'Percentage must be between 1-100%', function (value) {
      const { discountType } = this.parent;
      // if (discountType === couponType?.PercentageDiscount && value !== undefined) {
      //   return value >= 1 && value <= 100;
      // }

      return true;
    })
    .test('decimal-places', 'Maximum 2 decimal places allowed', function (value) {
      if (value !== undefined) {
        const decimalPlaces = value.toString().split('.')[1]?.length || 0;

        return decimalPlaces <= 2;
      }

      return true;
    }),
  usageLimitType: yup.string(),
  perUserLimit: yup
    .number()
    .transform((value, originalValue) => {
      return originalValue === '' ? undefined : value;
    })
    .required('Per user limit is required')
    .positive('Per user limit must be a positive number'),
  overallLimit: yup
    .number()
    .transform((value, originalValue) => {
      return originalValue === '' ? undefined : value;
    })
    .required('Overall limit is required')
    .positive('Overall limit must be a positive number'),
  userSelection: yup.string().required('User selection is required'),
  segment: yup.string().when('userSelection', {
    is: 'segment',
    then: (schema) => schema.required('Segment is required'),
    otherwise: (schema) => schema.notRequired(),
  }),
  startDate: yup.date()
    .required('Starting date is required')
    .test('future-date', 'Start date must be in the future', function (value) {
      if (!value) return true;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const selectedDate = new Date(value);
      selectedDate.setHours(0, 0, 0, 0);

      return selectedDate >= today;
    }),
  startTime: yup.string()
    .required('Starting time is required')
    .test('future-time', 'Start time must be in the future', function (value) {
      if (!value) return true;

      const { startDate } = this.parent;
      if (!startDate) return true;

      const today = new Date();
      const selectedDate = new Date(startDate);

      // If start date is today, check if time is in the future
      if (selectedDate.toDateString() === today.toDateString()) {
        const currentTime = today.getHours() * 60 + today.getMinutes();
        const [hours, minutes] = value.split(':').map(Number);
        const selectedTime = hours * 60 + minutes;

        return selectedTime > currentTime;
      }

      // If start date is in the future, any time is allowed
      return true;
    }),
  endDate: yup.date(),
  endTime: yup.string().when('showEndDateTime', {
    is: true,
    then: (schema) => schema.required('End time is required when end date/time is enabled'),
    otherwise: (schema) => schema.notRequired(),
  }),
  showEndDateTime: yup.boolean(),
  showRecurringSchedule: yup.boolean(),
  recurringFrequency: yup.number().when('showRecurringSchedule', {
    is: true,
    then: (schema) => schema.required('Frequency is required').min(1, 'Frequency must be at least 1'),
    otherwise: (schema) => schema.notRequired(),
  }),
  recurringUnit: yup.string().when('showRecurringSchedule', {
    is: true,
    then: (schema) => schema.required('Unit is required'),
    otherwise: (schema) => schema.notRequired(),
  }),
  selectedDays: yup.array().when('showRecurringSchedule', {
    is: true,
    then: (schema) => schema.min(1, 'At least one day must be selected'),
    otherwise: (schema) => schema.notRequired(),
  }),
  timeRangeStart: yup.string().when('showRecurringSchedule', {
    is: true,
    then: (schema) => schema.required('Start time is required'),
    otherwise: (schema) => schema.notRequired(),
  }),
  timeRangeEnd: yup.string().when('showRecurringSchedule', {
    is: true,
    then: (schema) => schema.required('End time is required'),
    otherwise: (schema) => schema.notRequired(),
  }),
}).test('end-date-time-validation', 'End date and time must be after start date and time', function (values) {
  const { startDate, endDate, startTime, endTime, showEndDateTime } = values;

  if (showEndDateTime && startDate && endDate && startTime && endTime) {
    const startDateTime = new Date(`${startDate.toDateString()} ${startTime}`);
    const endDateTime = new Date(`${endDate.toDateString()} ${endTime}`);

    if (endDateTime <= startDateTime) {
      return this.createError({
        path: 'endDate',
        message: 'End date and time must be after start date and time'
      });
    }
  }

  return true;
});

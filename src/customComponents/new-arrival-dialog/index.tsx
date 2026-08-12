import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Box,
  TextField,
  Typography,
  FormControlLabel,
  Switch,
} from "@mui/material"
import WebButton from "src/componets/Button"
import { useEffect, useState } from "react"
import { useForm, Controller } from "react-hook-form"
import { yupResolver } from "@hookform/resolvers/yup"
import * as yup from "yup"
import { ArrivalSlug } from "src/utils/constant"
import { Icon } from "@iconify/react"

interface NewArrivalDialogProps {
  open: boolean
  onClose: () => void
  selectedProducts?: any[]
  onSave?: (data: any) => Promise<void> | void
  loading?: boolean
  arrivalTagData?: any
  onDelete?: () => void
}

interface NewArrivalDialogFormValues {
  name: string
  default_duration_days: number | ''
  is_active: any
}

const validationSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required('Tag name is required')
    .min(2, 'Tag name must be at least 2 characters'),
  default_duration_days: yup
    .number()
    .typeError('Duration must be a number')
    .required('Duration is required')
    .integer('Duration must be a whole number')
    .min(1, 'Duration must be at least 1 day')
    .max(365, 'Duration cannot exceed 365 days'),
  is_active: yup.boolean().required(),
})

const NewArrivalDialog = (props: NewArrivalDialogProps) => {
  const [isLoading, setIsLoading] = useState(false)

  const {
    control,
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<NewArrivalDialogFormValues>({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      name: '',
      default_duration_days: '',
      is_active: true,
    },
  })

  useEffect(() => {
    if (props.open) {
      if(props.arrivalTagData) {
      reset({
        name: props.arrivalTagData?.name || '',
        default_duration_days:
          props.arrivalTagData?.default_duration_days ?? '',
        is_active: props.arrivalTagData?.is_active === '1',
      })
    }else{
      reset({
        name: '',
        default_duration_days: '',
        is_active: true,
      })
    }
    }
  }, [props.open, props.arrivalTagData, reset])

  const onSubmit = async (formData: NewArrivalDialogFormValues) => {
    setIsLoading(true)
    try {
      const payload = {
        ...formData,
        slug: ArrivalSlug,
      }

      if (props.onSave) {
        await props.onSave(payload)
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog
      open={props.open}
      onClose={props.onClose}
      aria-labelledby="new-arrival-dialog-title"
      maxWidth="sm"
      fullWidth
    >
      <DialogTitle id="new-arrival-dialog-title">
        Add New Arrival Tag
      </DialogTitle>

      <DialogContent sx={{ pt: 3 }}>
        <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
              Tag Name
            </Typography>
            <TextField
              fullWidth
              size="small"
              placeholder="e.g., New Arrival"
              disabled={props.loading || isLoading}
              {...register('name')}
              error={!!errors.name}
              helperText={errors.name?.message}
            />
          </Box>

          <Box>
            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
              Duration (Days)
            </Typography>
            <TextField
              fullWidth
              size="small"
              type="number"
              placeholder="e.g., 30"
              disabled={props.loading || isLoading}
              {...register('default_duration_days', {
                setValueAs: (value) => (value === '' ? '' : Number(value)),
              })}
              error={!!errors.default_duration_days}
              helperText={errors.default_duration_days?.message}
              inputProps={{ min: 1 }}
            />
            <Typography variant="caption" sx={{ mt: 0.5, display: 'block', color: 'text.secondary' }}>
              Tag will automatically expire after this many days
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              Enable Tag
            </Typography>
            <Controller
              name="is_active"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Switch
                      checked={field.value}
                      onChange={(event) => field.onChange(event.target.checked)}
                      disabled={props?.arrivalTagData?.id ? false : true}
                    />
                  }
                  label=""
                />
              )}
            />
          </Box>

          <DialogActions sx={{ display: 'flex', alignItems: 'center', justifyContent: props?.arrivalTagData?.id ? 'space-between' : 'flex-end', gap: 1, p: 2, width: '100%' }}>
            {props?.arrivalTagData?.id && <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <WebButton
                fontColor="red"
                variant="outlined"
                onClick={props.onDelete}
                disabled={props.loading || isLoading}
              >
                Delete
              </WebButton>
            </Box>}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <WebButton
                fontColor="black"
                variant="outlined"
                onClick={props.onClose}
                disabled={props.loading || isLoading}
              >
                Cancel
              </WebButton>
              <WebButton
                fontColor="white"
                variant="contained"
                type="submit"
                disabled={props.loading || isLoading || isSubmitting}
                isLoading={props.loading || isLoading}
              >
                {props.loading || isLoading ? 'Saving...' : 'Apply Tag'}
              </WebButton>
            </Box>
          </DialogActions>
        </Box>
      </DialogContent>
    </Dialog>
  )
}

export default NewArrivalDialog

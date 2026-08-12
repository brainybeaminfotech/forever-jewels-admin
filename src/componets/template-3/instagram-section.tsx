import { Box, Card, FormControl, FormHelperText, Grid, TextField, Typography } from "@mui/material"
import { useEffect, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import toast from "react-hot-toast"
import { appErrors, FIELD_REQUIRED } from "src/AppConstants"
import { TEMPLATE_SIX_INSTAGRAM_ADD, TEMPLATE_SIX_INSTAGRAM_GET_ALL } from "src/services/AdminServices"
import WebButton from "../Button"

const InstagramSection = () => {
  // ** State
  const [stateValue, setStateValue] = useState({
    id: '',
    title: '',
  })
  const [dialogTitle, setDialogTitle] = useState<Boolean>();
  const [isLoader, setIsLoader] = useState(false)
  const defaultValues = {
    title: '',
  }

  const {
    control,
    setValue,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues
  })

  // ** Add Api
  const addApi = async (data: any) => {
    setIsLoader(true)
    const payload = {
      "title": data.title,
    }
    try {
      const data = await TEMPLATE_SIX_INSTAGRAM_ADD(payload)
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message)
        getApi()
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

  // ** List Api
  const getApi = async () => {
    try {
      const data = await TEMPLATE_SIX_INSTAGRAM_GET_ALL();
      if (data.code === 200 || data.code === "200") {
        setStateValue(prevState => ({
          ...prevState,
          id: data?.data?.id,
        }))
        setValue("title", data?.data?.title)
        if (!data.data.title) {
          setDialogTitle(true)
        } else {
          setDialogTitle(false)
        }
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  useEffect(() => {
    getApi()
  }, [])

  const onSubmit = (data: any) => {
    // addApi(data)
  }
  return (
    <Grid container spacing={6}>
      <Grid item xs={12} sx={{ marginTop: '25px' }}>
        <Card sx={{ padding: '25px' }}>
          <Box sx={{ marginBottom: '10px' }}>
            <Typography sx={{ fontSize: '20px !important', fontWeight: '600', lineHeight: '15px', color: 'black', mb: '20px', mt: '25px' }}>Instagram Section</Typography>
          </Box>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }} sx={{ mt: 10, mb: 10 }}>
              <Grid item xs={4.5} sm={3.5}>
                <FormControl fullWidth>
                  <Controller
                    name='title'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }: any) => (
                      <TextField
                        fullWidth
                        size='small'
                        value={stateValue?.title}
                        label='Title'
                        onChange={(e: any) => setStateValue(prevState => ({ ...prevState, title: e.target.value }))}
                        error={Boolean(errors.title)}
                        {...field}
                      />
                    )}
                  />
                  {errors.title && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
                </FormControl>
              </Grid>
              <Grid item xs={3.5} sm={3.5} sx={{ ml: 3 }}>
                <WebButton isLoading={isLoader} variant='contained' type="submit">

                  {dialogTitle === true ? "SUBMIT" : 'UPDATE'}

                </WebButton>
              </Grid>
            </Grid>
          </form>
        </Card>
      </Grid>
    </Grid >
  )
}
export default InstagramSection

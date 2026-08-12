import { Box, Button, Card, CardHeader, Divider, FormControl, FormHelperText, Grid, TextField, Typography } from "@mui/material"
import { useEffect, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import toast from "react-hot-toast"
import { appErrors, FIELD_REQUIRED, SEARCH_DELAY_TIME } from "src/AppConstants"
import { TEMPLATE_SIX_INSTAGRAM_ADD, TEMPLATE_SIX_INSTAGRAM_GET_ALL } from "src/services/AdminServices"
import WebButton from "../Button"
import { InputFieldWrapper } from "src/customComponents/Form-Elements/inputField/input-field-wrapper"
import { usePermissions } from "src/customComponents/IsDisabled"
import { useRouter } from "next/router"

const InstagramSection = () => {
  // ** State
  const [stateValue, setStateValue] = useState({
    id: '',
    title: '',
  })
  const [dialogTitle, setDialogTitle] = useState<boolean>();
  const [isLoader, setIsLoader] = useState(false)
  const router = useRouter()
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
  const currentpath = router.pathname
  const { isDisabledAdd, isDisabledEdit } = usePermissions(currentpath)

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
      if (data?.code === 200 || data?.code === "200") {
        setStateValue(prevState => ({
          ...prevState,
          id: data?.data?.id,
        }))
        setValue("title", data?.data?.title)
        if (!data?.data?.title) {
          setDialogTitle(true)
        } else {
          setDialogTitle(false)
        }
      } else {
        return toast.error(data?.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  useEffect(() => {
    getApi()
  }, [])

  const onSubmit = (data: any) => {
    addApi(data)
  }

  return (
    <Grid container spacing={6}>
      <Grid item xs={12} sx={{ marginTop: '25px' }}>
        <Card sx={{ padding: '25px' }}>
          <Box sx={{ marginBottom: '10px' }}>
            <Typography sx={{ fontSize: '20px !important', fontWeight: '600', lineHeight: '15px', color: 'black', mb: '20px', mt: '25px' }}>Instagram Section</Typography>
          </Box>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Grid
              container
              spacing={3}
              alignItems="center"
              sx={{ mt: 10, mb: 10 }}
            >
              {/* Title Field */}
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <Controller
                    name='title'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }: any) => (
                      <InputFieldWrapper label='Title'>
                        <TextField
                          disabled={isDisabledAdd}
                          fullWidth
                          size='small'
                          value={stateValue?.title}
                          onChange={(e: any) =>
                            setStateValue(prevState => ({
                              ...prevState,
                              title: e.target.value
                            }))
                          }
                          error={Boolean(errors.title)}
                          {...field}
                        />
                      </InputFieldWrapper>
                    )}
                  />
                  {errors.title && (
                    <FormHelperText sx={{ color: 'error.main' }}>
                      {FIELD_REQUIRED}
                    </FormHelperText>
                  )}
                </FormControl>
              </Grid>

              {/* Submit/Update Button */}
              <Grid item xs={12} md={3}>
                <WebButton sx={{ mt: 4 }} disabled={isLoader || isDisabledAdd} isLoading={isLoader} variant='contained' type='submit'>
                  {dialogTitle === true ? 'SUBMIT' : 'UPDATE'}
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

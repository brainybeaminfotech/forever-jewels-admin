import TabContext from '@mui/lab/TabContext'
import TabList from '@mui/lab/TabList'
import TabPanel from '@mui/lab/TabPanel'
import { Box, Tab, Grid, FormControl, TextField, Typography, InputLabel, Select, MenuItem, Button, FormHelperText } from '@mui/material'
import React, { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import TccMultipleImageUpload from 'src/customComponents/Form-Elements/file-upload/image-upload'
import { REQUIRED_ERROR } from 'src/utils/constant'
import { replaceErrorString } from 'src/utils/helper'
import RefreshIcon from '@mui/icons-material/Refresh';
import { ADD_EDIT_COMPANY_FONT, GET_COMPANY_INFO_NEW } from 'src/services/AdminServices'
import toast from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'
import { FONT_TYPE, FONT_UPLOAD_TYPE } from 'src/data/enum'
import { CircularProgress } from "@mui/material";
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import WebButton from 'src/componets/Button'
import TccSelect from 'src/customComponents/Form-Elements/select'
import TccFontFileUpload from 'src/customComponents/Form-Elements/file-upload/Font-File-Upload'
const Secondary = ({ googleFonts, permissions }: { googleFonts: any, permissions: boolean }) => {
  const {
    control,
    handleSubmit,
    formState: { errors },
    setValue,
    reset,
  } = useForm()
  const {
    control: googleControl,
    setValue: googleSetValue,
    getValues: googleGetValues,
    handleSubmit: googleHandleSubmit,
    reset: googleReset,
    formState: { errors: googleErrors },
  } = useForm()

  const [uploadType, setUploadType] = useState("0");
  const [loading, setLoading] = useState(false)
  const [fileShow, setFileShow] = useState([])
  const [fileArray, setFileArray] = useState([])
  const [file, setFile] = useState<any>()
  const [deleteApiCall, setDeleteApiCall] = useState(false)
  const payloadFiles = [...(fileArray || []), ...(file || [])];

  const HandleFileFormData = async (data: any) => {
    setLoading(true);
    const payload = new FormData();

    if (payloadFiles.length > 0) {
      payloadFiles.map((value: any) => {
        payload.append('files', value)
      })
    }

    payload.append('font_family', data.fontName);
    payload.append('font_weight', data.fontWeight);
    payload.append('font', FONT_TYPE.SECONDARY);
    payload.append('font_type', 'font');

    try {
      const data = await ADD_EDIT_COMPANY_FONT(payload);
      if (data.code === 200 || data.code === "200") {
        reset()
        setFileShow([])
        setFileArray([])
        setFile(null)
        getCompanyInfo()
        toast.success(data.message);
      } else {
        return toast.error(data.data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    } finally {
      setLoading(false);
    }

    return false;
  };


  const HandleGoogleFormData = async (data: any) => {
    setLoading(true)
    const Payload = {
      font: "secondary",
      font_type: "google",
      font_family: data?.fontName,
      font_weight: data?.fontWeight,
      link: data?.fontURL,
    };
    try {
      const response = await ADD_EDIT_COMPANY_FONT(Payload);
      if (response.code === 200 || response.code === "200") {
        getCompanyInfo()
        toast.success(response.message);
      } else {
        toast.error(response.data.message);
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
    finally {
      setLoading(false)
    }
  };

  const getCompanyInfo = async () => {
    try {
      const data = await GET_COMPANY_INFO_NEW();
      if (data.code === "200" || data.code === 200) {
        setDeleteApiCall(false)
        if (data.data?.secondary_font_type === 'google') {
          googleSetValue('fontName', data?.data?.secondary_font);
          googleSetValue('fontWeight', data?.data?.secondary_font_weight);
          googleSetValue('fontURL', data?.data?.secondary_font_json?.link);
        }
        else {
          setValue('fontName', data?.data?.secondary_font);
          setValue('fontWeight', data?.data?.secondary_font_weight);
          setValue('fontFiles', data?.data?.secondary_font_json?.file);
          setFileShow(
            (data?.data?.secondary_font_json?.file || []).map((file: any) => ({
              ...file,
              font_type: FONT_TYPE.SECONDARY,
            }))
          );
        }
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  };

  useEffect(() => {
    getCompanyInfo()
  }, [deleteApiCall])

  const handleFileChange = (files: any) => {
    setFileArray(files);
  }

  const handleRemoveFileChange = (files: any) => {
    setFile(files?.filter((f: any) => !f.id));
  }

  return (

    <TabContext value={uploadType}>
      <Box sx={{ display: 'flex', minHeight: "320px" }}>
        <TabList onChange={(e, value) => {
          setUploadType(value)
          getCompanyInfo()
          reset()
          googleReset()
        }} sx={{
          "& .MuiTabs-flexContainer": {
            justifyContent: "start",
            height: "100%",
            "& .MuiButtonBase-root": {
              textAlign: 'left',
              alignItems: 'start'
            },
          },
          width: '100px',
          minWidth: '100px',
        }} orientation="vertical" aria-label="Font Family type">
          <Tab label="File upload" value={"0"} sx={{
            minWidth: '100px !important',
            px: 2,

          }} />
          <Tab label="Google Font" value={"1"} sx={{
            minWidth: '100px !important',
            px: 2
          }} />
        </TabList>
        <TabPanel value='0' sx={{ width: '100%' }}>
          <form onSubmit={handleSubmit((data) => HandleFileFormData(data))}>
            <Grid container spacing={3} sx={{ mb: 2 }}>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <Controller
                    name='fontName'
                    control={control}
                    rules={{
                      required: {
                        value: true,
                        message: replaceErrorString("Font Family Name", REQUIRED_ERROR)
                      }
                    }}
                    render={({ field }) => {
                      return (
                        <InputFieldWrapper label="Font Family Name"
                        >
                          <TextField
                            disabled={permissions}
                            fullWidth
                            {...field}
                            value={field.value}
                            error={errors.fontName?.message ? true : false}
                            id="outlined-error-helper-text"
                            InputLabelProps={{ shrink: !!field.value }}
                            helperText={errors.fontName?.message as string}
                            size='small'
                          />
                        </InputFieldWrapper>
                      )
                    }}
                  />
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <Controller
                    name='fontWeight'
                    control={control}
                    rules={{
                      required: {
                        value: true,
                        message: replaceErrorString("Font Weight", REQUIRED_ERROR)
                      },
                      min: {
                        value: 100,
                        message: "Font Weight must be greater than or equal to 100"
                      },
                      max: {
                        value: 900,
                        message: "Font Weight must be lase than or equal to 900"
                      }
                    }}
                    render={({ field }) => {
                      return (
                        <InputFieldWrapper label="Font Weight"
                        >
                          <TextField
                            fullWidth
                            {...field}
                            disabled={permissions}
                            type='number'
                            value={field.value}
                            error={errors.fontWeight?.message ? true : false}
                            id="outlined-error-helper-text"
                            InputLabelProps={{ shrink: !!field.value }}
                            helperText={errors.fontWeight?.message as string}
                            size='small'
                            inputProps={{
                              step: 100
                            }}
                          />
                        </InputFieldWrapper>
                      )
                    }}
                  />
                </FormControl>
              </Grid>
            </Grid>
            <InputFieldWrapper label='Add Font Files'>
              <FormControl fullWidth>
                <Controller
                  name='fontFiles'
                  control={control}
                  rules={{
                    required: {
                      value:fileShow?.length === 0,
                      message: replaceErrorString("Font Files", REQUIRED_ERROR)
                    }
                  }}
                  render={({ field }: any) => (
                    <TccFontFileUpload
                      accept={{ 'font/*': ['.ttf', '.otf', '.woff', '.woff2', '.eot'] }}
                      onDrop={(file: any) => {
                        if (!file) {
                          setFileArray([])
                        }
                        field.onChange(file)
                       setFile(file?.filter((f: any) => !f.id))
                      }}
                      disabled={permissions}
                      imageFile={fileShow}
                      handleFileChange={handleFileChange}
                      handleRemoveFileChange={handleRemoveFileChange}
                      required={true}
                      error={errors.fontFiles ? errors.fontFiles?.message : ""}
                      requiredMessage={replaceErrorString("Font Files", REQUIRED_ERROR)}
                      apiCall={setDeleteApiCall}
                      font_type={FONT_TYPE.SECONDARY}
                    />
                  )}
                />
              </FormControl>
            </InputFieldWrapper>

            <WebButton isLoading={loading} variant="contained" color="secondary" type="submit" sx={{ position: 'absolute', right: 20, bottom: 20 }} disabled={loading}>
              Save
            </WebButton>
          </form>
        </TabPanel>
        <TabPanel value='1' sx={{ width: '100%' }}>
          <form onSubmit={googleHandleSubmit((data) => HandleGoogleFormData(data))}>
            <Grid container spacing={3} sx={{ mb: 2 }}>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <Controller
                    name='fontName'
                    control={googleControl}
                    rules={{
                      required: {
                        value: true,
                        message: replaceErrorString("Font Family Name", REQUIRED_ERROR)
                      }
                    }}
                    render={({ field }) => {
                      return (
                        <InputFieldWrapper label="Font Family Name"
                        >
                          <TextField
                            fullWidth
                            {...field}
                            value={field.value}
                            error={googleErrors.fontName?.message ? true : false}
                            id="outlined-error-helper-text"
                            helperText={googleErrors.fontName?.message as string}
                            size='small'
                            InputLabelProps={{
                              shrink: Boolean(field.value),
                            }}
                            disabled={permissions || Boolean(googleGetValues('selectFont'))}
                          />
                        </InputFieldWrapper>
                      )
                    }}
                  />
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <Controller
                    name='fontWeight'
                    control={googleControl}
                    rules={{
                      required: {
                        value: true,
                        message: replaceErrorString("Font Weight", REQUIRED_ERROR)
                      },
                      min: {
                        value: 100,
                        message: "Font Weight must be greater than or equal to 100"
                      },
                      max: {
                        value: 900,
                        message: "Font Weight must be lase than or equal to 900"
                      }
                    }}
                    render={({ field }) => {
                      return (
                        <InputFieldWrapper label="Font Weight"
                        >
                          <TextField
                            fullWidth
                            disabled={permissions}
                            {...field}
                            value={field.value}
                            id="outlined-error-helper-text"
                            helperText={googleErrors.fontWeight?.message as string}
                            error={Boolean(googleErrors.fontWeight)}
                            size='small'
                            inputProps={{
                              step: 100
                            }}
                          />
                        </InputFieldWrapper>
                      )
                    }}
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <Controller
                    name='fontURL'
                    control={googleControl}
                    rules={{
                      required: {
                        value: true,
                        message: replaceErrorString("Google Font URL", REQUIRED_ERROR)
                      },
                      pattern: {
                        value: /^https:\/\/[^\s/$.?#].[^\s]*$/,
                        message: "Enter valid font url"
                      }
                    }}
                    render={({ field }) => {
                      return (
                        <InputFieldWrapper label="Google Font URL"
                        >
                          <TextField
                            fullWidth
                            {...field}
                            error={googleErrors.fontURL?.message ? true : false}
                            id="outlined-error-helper-text"
                            helperText={googleErrors.fontURL?.message as string}
                            size='small'
                            InputLabelProps={{
                              shrink: Boolean(field.value),
                            }}
                            disabled={permissions || Boolean(googleGetValues('selectFont'))}
                          />
                        </InputFieldWrapper>
                      )
                    }}
                  />
                </FormControl>
              </Grid>

              {/* <Typography sx={{ fontWeight: 600, px: 2, pb: 2, pt: 6, mx: 'auto' }} >OR</Typography>
              <Grid item xs={12}>
                <FormControl fullWidth size='small'>
                  <Controller
                    name='selectFont'
                    control={googleControl}
                    rules={{
                      required: {
                        value: false,
                        message: "Select Google Font"
                      }
                    }}
                    render={({ field }) => {
                      return (
                        <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                          <Box sx={{ width: '100%' }}>
                            <InputFieldWrapper label="Google Fonts">
                              <Select
                                fullWidth
                                {...field}
                                value={field.value}

                                size='small'
                                error={googleErrors.selectFont?.message ? true : false}
                                onChange={(e: any) => {
                                  googleSetValue("fontName", e.target.value.family);
                                  googleSetValue("fontURL", e.target.value.files.regular);
                                  field.onChange(e.target.value);
                                }}
                                sx={{ width: '100%' }}
                              >
                                {
                                  googleFonts?.length > 0 && googleFonts.map((value: any) => {
                                    return (
                                      <MenuItem key={value.family} value={value}>
                                        {value.family}
                                      </MenuItem>)
                                  })
                                }
                              </Select>
                            </InputFieldWrapper>
                            {googleErrors.selectFont?.message && <FormHelperText sx={{ color: 'error.main', fontSize: '14px' }}>{googleErrors.selectFont?.message as string}</FormHelperText>}
                          </Box>
                          <RefreshIcon
                            sx={{ mt: 5, ml: 2, cursor: 'pointer' }}
                            onClick={() => {
                              googleReset();
                            }}
                          />
                        </Box>
                      )
                    }}
                  />
                </FormControl>
              </Grid> */}
            </Grid>
            <WebButton isLoading={loading} variant="contained" color="secondary" type="submit" sx={{ position: 'absolute', right: 20, bottom: 20 }} disabled={loading || permissions}>
              Save
            </WebButton>
          </form>
        </TabPanel>
      </Box>
    </TabContext>
  )
}

export default Secondary

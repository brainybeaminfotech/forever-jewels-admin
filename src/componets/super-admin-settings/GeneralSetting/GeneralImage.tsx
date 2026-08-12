import { Box, Button, FormControl, Grid, Typography } from '@mui/material'
import React, { useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { appErrors } from 'src/AppConstants'

// import SingleImageUpload from 'src/customComponents/Form-Elements/file-upload/single-image-upload'
import { ADD_EDIT_COMPANY_LOGO, EDIT_COMPANY_INFO_CLIENT, GET_COMPANY_INFO_CLIENT, GET_COMPANY_INFO_NEW } from 'src/services/AdminServices'
import { REQUIRED_ERROR } from 'src/utils/constant'
import { replaceErrorString } from 'src/utils/helper'
import { CircularProgress } from "@mui/material";
import WebButton from 'src/componets/Button'
import TccFileUpload from 'src/customComponents/Form-Elements/file-upload/singlefileupload'
import SingleImageUpload from "src/customComponents/Form-Elements/file-upload/single-image-ulpoad-2.0";
import { useRouter } from 'next/router'

const GeneralImage = ({ permissions }: { permissions: boolean }) => {
  const {
    handleSubmit,
    control,
    setValue,
    formState: { errors },
    watch,
  } = useForm()

  const [faviconImageShow, setFaviconImageShow] = useState("")
  const [loaderImageShow, setLoaderImageShow] = useState("")
  const [headerImageShow, setHeaderImageShow] = useState("")
  const [footerImageShow, setFooterImageShow] = useState("")
  const [mailImageShow, setMailImageShow] = useState("")
  const [NotFoundImageShow, setNotFoundImageShow] = useState("")
  const [defaultPageShow, setDefualtfPageShow] = useState("")
  const [shareImageShow, setShareImageshow] = useState("")
  const [orderNotFoundImageShow, setOrderNotFoundImageShow] = useState("")
  const [productNotFoundImageShow, setProductNotFoundImageShow] = useState("")
  const [loading, setLoading] = useState(false)
  const [imageExists, setImageExists] = useState(false)
  const [removeError, setRemoveError] = useState(false)
  const [companyInfo, setCompanyInfo] = useState({
    companyName: '',
    companyEmail: '',
    companyPhone: '',
    companyAddress: '',
    companyEmbed: '',
    companyMap: '',
    primary: '',
    secondary: ''
  })

  const router = useRouter()

  const CompanyInfoLogoApi = async (payload: any) => {
    setLoading(true)
    try {
      const data = await ADD_EDIT_COMPANY_LOGO(payload);

      if (data.code === 200 || data.code === "200") {
        toast.success("Success")
      } else {
        return toast.error(data.message);
      }

    } catch (error: any) {
      toast.error(error.data.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
    finally {
      setLoading(false)
    }
  }

  const getCompanyInfo = async () => {
    try {
      const data = await GET_COMPANY_INFO_NEW()
      if (data.code === 200 || data.code === "200") {
        setHeaderImageShow(data?.data?.header_logo)
        setLoaderImageShow(data?.data?.loader_image)
        setFaviconImageShow(data?.data?.favicon_logo)
        setFooterImageShow(data?.data?.footer_logo)
        setMailImageShow(data?.data?.mail_logo_image)
        setNotFoundImageShow(data?.data?.page_not_found_image)
        setDefualtfPageShow(data?.data?.default_image)
        setShareImageshow(data?.data?.share_image_path)
        setOrderNotFoundImageShow(data?.data?.order_not_found_image)
        setProductNotFoundImageShow(data?.data?.product_not_found_image)
        setValue('header_logo', data?.data?.header_logo)
        setValue('footer_logo', data?.data?.footer_logo)
        setValue('favicon', data?.data?.favicon_logo)
        setValue('loader', data?.data?.loader_image)
        setValue('mail_tem_logo', data?.data?.mail_logo_image)
        setValue('share_image', data?.data?.share_image_path)
        setValue('page_not_found_image', data?.data?.page_not_found_image)
        setValue('default_image', data?.data?.default_image)
        setValue("order_not_found_image", data?.data?.order_not_found_image)
        setValue("product_not_found_image", data?.data?.product_not_found_image)
        setImageExists(true)

      }
    }
    catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)

    }
  }

  const getCompanyInfoClientSide = async () => {
    try {
      const data = await GET_COMPANY_INFO_CLIENT()
      if (data.code === 200 || data.code === "200") {
        setCompanyInfo({
          companyAddress: data?.data?.companyInfo?.company_address,
          companyEmbed: data?.data?.companyInfo?.address_embed_map,
          companyName: data?.data?.companyInfo?.company_name,
          companyEmail: data?.data?.companyInfo?.company_email,
          companyMap: data?.data?.companyInfo?.address_map_link,
          companyPhone: data?.data?.companyInfo?.company_phone?.replace(/\s+/g, '').replace(/^\+91/, ''),
          primary: data?.data?.companyInfo?.web_primary_color,
          secondary: data?.data?.companyInfo?.web_secondary_color
        })

        setHeaderImageShow(data?.data?.image?.darakImage)
        setLoaderImageShow(data?.data?.image?.loaderImage)
        setFaviconImageShow(data?.data?.image?.faviconImage)
        setFooterImageShow(data?.data?.image?.lightImage)
        setMailImageShow(data?.data?.image?.mailTempLogo)
        setNotFoundImageShow(data?.data?.image?.pageNotFoundImage)
        setDefualtfPageShow(data?.data?.image?.defaultImage)
        setShareImageshow(data?.data?.image?.shareImage)
        setOrderNotFoundImageShow(data?.data?.image?.orderNotFoundImage)
        setProductNotFoundImageShow(data?.data?.image?.productNotFoundImage)
        setValue('header_logo', data?.data?.image?.darakImage)
        setValue('footer_logo', data?.data?.image?.lightImage)
        setValue('favicon', data?.data?.image?.faviconImage)
        setValue('loader', data?.data?.image?.loaderImage)
        setValue('mail_tem_logo', data?.data?.image?.mailTempLogo)
        setValue('share_image', data?.data?.image?.shareImage)
        setValue('page_not_found_image', data?.data?.image?.pageNotFoundImage)
        setValue('default_image', data?.data?.image?.defaultImage)
        setValue("order_not_found_image", data?.data?.image?.orderNotFoundImage)
        setValue("product_not_found_image", data?.data?.image?.productNotFoundImage)
      } else {
        return toast.error(data.data.message);
      }
    } catch (error: any) {
      toast.error(error.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)

    }
  }

  const CompanyAddClientInfo = async (data: any) => {

    const Payload = {
      company_name: companyInfo?.companyName,
      company_email: companyInfo?.companyEmail,
      company_phone: companyInfo?.companyPhone,
      company_address: companyInfo?.companyAddress,
      address_embed_map: companyInfo?.companyEmbed,
      address_map_link: companyInfo?.companyMap,
      header_logo: data?.header_logo,
      default_image: data?.default_image,
      favicon: data?.favicon,
      footer_logo: data?.footer_logo,
      loader: data?.loader,
      order_not_found_image: data?.order_not_found_image,
      page_not_found_image: data?.page_not_found_image,
      product_not_found_image: data?.product_not_found_image,
      share_image: data?.share_image,
      mail_tem_logo: data?.mail_tem_logo,
      primary_color: companyInfo?.primary,
      secondary_color: companyInfo?.secondary
    };
    setLoading(true)
    try {
      const data = await EDIT_COMPANY_INFO_CLIENT(Payload);
      if (data.code === 200 || data.code === "200") {
        toast.success("Success")
        getCompanyInfoClientSide()
      } else {
        return toast.error(data.data.message);
      }
    } catch (error: any) {
      toast.error(error?.data?.msg || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
    finally {
      setLoading(false)
    }
  }

  const onSubmit = (data: any) => {
    if (router?.pathname === '/company-info') {
      CompanyAddClientInfo(data);
    } else {
      CompanyInfoLogoApi(data);
    }
  };

  useEffect(() => {
    if (router?.pathname === "/company-info") {
      getCompanyInfoClientSide()
    } else {
      getCompanyInfo()
    }
  }, [router])

  return (
    <div style={{ padding: 20, height: '100%' }}>
      <form onSubmit={handleSubmit(onSubmit)}>

        <Grid container spacing={4}>
          <Grid item lg={6} xl={4} md={6} xs={12}>
            <Typography sx={{ fontWeight: 600, px: 2, pb: 3, pt: 0 }}>Header Logo <div style={{ color: 'gray', fontWeight: 400, fontSize: 12 }}>(Size should be 120px * 120px)</div></Typography>
            <FormControl fullWidth>
              <Controller
                name='header_logo'
                control={control}
                rules={{
                  required: {
                    value: false,
                    message: replaceErrorString("Header Logo", REQUIRED_ERROR)
                  }
                }}
                render={({ field }: any) => (
                  <SingleImageUpload
                    disabled={permissions}
                    onDrop={(file: any) => {
                      field.onChange(file)
                    }}
                    setImageShow={setHeaderImageShow}
                    imageFile={headerImageShow}
                    error={errors.headerLogo?.message}
                    required={false}
                    setImageExists={setImageExists}
                    imageExists={imageExists}
                    removeimage={"1"}
                  />
                )}
              />
            </FormControl>
          </Grid>
          <Grid item lg={6} xl={4} md={6} xs={12}>
            <Typography sx={{ fontWeight: 600, px: 2, pb: 3, pt: 0 }}>Footer Logo <div style={{ color: 'gray', fontWeight: 400, fontSize: 12 }}>(Size should be 120px * 120px)</div></Typography>
            <FormControl fullWidth>
              <Controller
                name='footer_logo'
                control={control}
                rules={{
                  required: {
                    value: false,
                    message: replaceErrorString("Footer Logo", REQUIRED_ERROR)
                  }
                }}
                render={({ field }: any) => (
                  <SingleImageUpload
                    disabled={permissions}
                    onDrop={(file: any) => {
                      field.onChange(file)
                    }}
                    setImageShow={setFooterImageShow}
                    imageFile={footerImageShow}
                    error={errors.footerLogo?.message}
                    required={false}
                    setImageExists={setImageExists}
                    imageExists={imageExists}
                    removeimage={"1"}

                  />
                )}
              />
            </FormControl>
          </Grid>
          <Grid item lg={6} xl={4} md={6} xs={12}>
            <Typography sx={{ fontWeight: 600, px: 2, pb: 3, pt: 0 }}>Favicon Image <div style={{ color: 'gray', fontWeight: 400, fontSize: 12 }}>(Size should be 16px * 16px)</div></Typography>
            <FormControl fullWidth>
              <Controller
                name='favicon'
                control={control}
                rules={{
                  required: {
                    value: false,
                    message: replaceErrorString("Favicon Image", REQUIRED_ERROR)
                  }
                }}
                render={({ field }: any) => (
                  <SingleImageUpload
                    disabled={permissions}
                    onDrop={(file: any) => {
                      field.onChange(file)
                    }}
                    setImageShow={setFaviconImageShow}
                    imageFile={faviconImageShow}
                    error={errors.faviconImage?.message}
                    required={false}
                    setImageExists={setImageExists}
                    imageExists={imageExists}
                    removeimage={"1"}
                  />
                )}
              />
            </FormControl>
          </Grid>
          <Grid item lg={6} xl={4} md={6} xs={12}>
            <Typography sx={{ fontWeight: 600, px: 2, pb: 3, pt: 0 }}>Loader Image <div style={{ color: 'gray', fontWeight: 400, fontSize: 12 }}>(Size should be 120px * 120px)</div></Typography>
            <FormControl fullWidth>
              <Controller
                name='loader'
                control={control}
                rules={{
                  required: {
                    value: false,
                    message: replaceErrorString("Loader Image", REQUIRED_ERROR)
                  }
                }}
                render={({ field }: any) => (
                  <SingleImageUpload
                    disabled={permissions}
                    onDrop={(file: any) => {
                      field.onChange(file)
                    }}
                    setImageShow={setLoaderImageShow}
                    imageFile={loaderImageShow}
                    error={errors.loaderImage?.message}
                    required={false}
                    setImageExists={setImageExists}
                    imageExists={imageExists}
                    removeimage={"1"}
                  />
                )}
              />
            </FormControl>
          </Grid>

          <Grid item lg={6} xl={4} md={6} xs={12}>
            <Typography sx={{ fontWeight: 600, px: 2, pb: 3, pt: 0 }}>Mail Template Image <div style={{ color: 'gray', fontWeight: 400, fontSize: 12 }}>(Size should be 120px * 120px)</div></Typography>
            <FormControl fullWidth>
              <Controller
                name='mail_tem_logo'
                control={control}
                rules={{
                  required: {
                    value: false,
                    message: replaceErrorString("Mail Image", REQUIRED_ERROR)
                  }
                }}
                render={({ field }: any) => (
                  <SingleImageUpload
                    disabled={permissions}
                    onDrop={(file: any) => {
                      field.onChange(file)
                    }}
                    removeError={removeError}
                    setImageShow={setMailImageShow}
                    imageFile={mailImageShow}
                    error={errors.mailImage?.message}
                    required={false}
                    setImageExists={setImageExists}
                    imageExists={imageExists}
                    removeimage={"1"}
                    accept={{
                      "image/png": [".png"]
                    }}
                  />
                )}
              />
            </FormControl>
          </Grid>
          <Grid item lg={6} xl={4} md={6} xs={12}>
            <Typography sx={{ fontWeight: 600, px: 2, pb: 3, pt: 0 }}>Og Image <div style={{ color: 'gray', fontWeight: 400, fontSize: 12 }}>(Size should be 1200px * 630px)</div></Typography>
            <FormControl fullWidth>
              <Controller
                name='share_image'
                control={control}
                rules={{
                  required: {
                    value: false,
                    message: replaceErrorString("og Image", REQUIRED_ERROR)
                  }
                }}
                render={({ field }: any) => (
                  <SingleImageUpload
                    disabled={permissions}
                    onDrop={(file: any) => {
                      field.onChange(file)
                    }}
                    setImageExists={setImageExists}
                    imageExists={imageExists}
                    setImageShow={setShareImageshow}
                    imageFile={shareImageShow}
                    error={errors.share_image?.message}
                    required={false}
                    removeimage={"1"}
                  />
                )}
              />
            </FormControl>
          </Grid>
          <Grid item lg={6} xl={4} md={6} xs={12}>
            <Typography sx={{ fontWeight: 600, px: 2, pb: 3, pt: 0 }}>Page Not found <div style={{ color: 'gray', fontWeight: 400, fontSize: 12 }}>(Size should be 400px * 400px)</div> </Typography>
            <FormControl fullWidth>
              <Controller
                name='page_not_found_image'
                control={control}
                rules={{
                  required: {
                    value: false,
                    message: replaceErrorString("page not found Image", REQUIRED_ERROR)
                  }
                }}
                render={({ field }: any) => (
                  <SingleImageUpload
                    disabled={permissions}
                    onDrop={(file: any) => {
                      field.onChange(file)
                    }}
                    setImageShow={setNotFoundImageShow}
                    imageFile={NotFoundImageShow}
                    error={errors.page_not_found_image?.message}
                    required={false}
                    removeimage={"1"}
                  />
                )}
              />
            </FormControl>
          </Grid>
          <Grid item lg={6} xl={4} md={6} xs={12}>
            <Typography sx={{ fontWeight: 600, px: 2, pb: 3, pt: 0 }}>Default Image <div style={{ color: 'gray', fontWeight: 400, fontSize: 12 }}>(Size should be 300px * 300px)</div></Typography>
            <FormControl fullWidth>
              <Controller
                name='default_image'
                control={control}
                rules={{
                  required: {
                    value: false,
                    message: replaceErrorString("Default Image", REQUIRED_ERROR)
                  }
                }}
                render={({ field }: any) => (
                  <SingleImageUpload
                    disabled={permissions}
                    onDrop={(file: any) => {
                      field.onChange(file)
                    }}
                    setImageShow={setDefualtfPageShow}
                    imageFile={defaultPageShow}
                    error={errors.default_image?.message}
                    required={false}
                    removeimage={"1"}
                  />
                )}
              />
            </FormControl>
          </Grid>
          <Grid item lg={6} xl={4} md={6} xs={12}>
            <Typography sx={{ fontWeight: 600, px: 2, pb: 3, pt: 0 }}>Order Not found  <div style={{ color: 'gray', fontWeight: 400, fontSize: 12 }}>(Size should be 300px * 300px)</div></Typography>
            <FormControl fullWidth>
              <Controller
                name='order_not_found_image'
                control={control}
                rules={{
                  required: {
                    value: false,
                    message: replaceErrorString("Order not found Image", REQUIRED_ERROR)
                  }
                }}
                render={({ field }: any) => (
                  <SingleImageUpload
                    disabled={permissions}
                    onDrop={(file: any) => {
                      field.onChange(file)
                    }}
                    setImageShow={setOrderNotFoundImageShow}
                    imageFile={orderNotFoundImageShow}
                    error={errors.order_not_found_image?.message}
                    required={false}
                    removeimage={"1"}
                  />
                )}
              />
            </FormControl>
          </Grid>
          <Grid item lg={6} xl={4} md={6} xs={12}>
            <Typography sx={{ fontWeight: 600, px: 2, pb: 3, pt: 0 }}>Product Not Found <div style={{ color: 'gray', fontWeight: 400, fontSize: 12 }}>(Size should be 300px * 300px)</div></Typography>
            <FormControl fullWidth>
              <Controller
                name='product_not_found_image'
                control={control}
                rules={{
                  required: {
                    value: false,
                    message: replaceErrorString("Product not found Image", REQUIRED_ERROR)
                  }
                }}
                render={({ field }: any) => (
                  <SingleImageUpload
                    disabled={permissions}
                    onDrop={(file: any) => {
                      field.onChange(file)
                    }}
                    setImageShow={setProductNotFoundImageShow}
                    imageFile={productNotFoundImageShow}
                    error={errors.product_not_found_image?.message}
                    required={false}
                    removeimage={"1"}
                  />
                )}
              />
            </FormControl>
          </Grid>


        </Grid>

        <Box display="flex" justifyContent="flex-end" mt={2}>
          <WebButton isLoading={loading} onClick={() => setRemoveError(true)} variant="contained" color="primary" type="submit" disabled={loading || permissions}>
            Save
          </WebButton>
        </Box>
      </form>
    </div>
  )
}

export default GeneralImage



// ** MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import CardHeader from '@mui/material/CardHeader'
import {
  Button,
  CardContent,
  Divider,
  Input,
  InputLabel,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography
} from '@mui/material'
import { Box } from '@mui/system'
import Link from 'next/link'
import TccFileUpload from 'src/customComponents/Form-Elements/file-upload/xml-file-upload'
import { BULK_UPLOAD_DYNAMIC_PRODUCT, BULK_UPLOAD_RETAIL_PRODUCT, SAMPLE_FILE_DOWNLOAD } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { useState } from 'react'
import { appErrors } from 'src/AppConstants'
import Router from 'next/router'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import { usePermissions } from 'src/customComponents/IsDisabled'
import WebButton from 'src/componets/Button'
import { exportHeadersToExcel } from 'src/utils/sharedFunction'
import HelpButton from 'src/componets/HelpButton'
const ProductBulkUploadFile = () => {
  const [dynamicProductFile, setDynamicProductFile] = useState<File>()
  const [retailProductFile, setRetailProductFile] = useState<File>()
  const [isLoaderDynamic, setIsLoaderDynamic] = useState(false)
  const [isLoaderRetail, setIsLoaderRetail] = useState(false)
  const [bulkErrorMeassage, setBulkErrorMeassage] = useState<any[]>([])

  const retailFileUrl = 'https://tcctech-dev.s3.ap-south-1.amazonaws.com/sample_file/SINGLE_PRODUCT_IMPORT_WITH_VARIANT_RETAIL.xlsx'
  const dynamicFileUrl = 'https://tcctech-dev.s3.ap-south-1.amazonaws.com/sample_file/SINGLE_PRODUCT_IMPORT_WITH_DYNAMIC_PRICE.xlsx'

  // const onButtonClickForRetail = () => {
  //   fetch(retailFileUrl).then(response => {
  //     response.blob().then(blob => {
  //       const fileURL = window.URL.createObjectURL(blob)
  //       const alink = document.createElement('a')
  //       alink.href = fileURL
  //       alink.download = 'SAMPLE_PRODUCT_Import_WITH_VARIANT.xlsx'
  //       alink.click()
  //     })
  //   })
  // }

  // const onButtonClickForDynamic = () => {
  //   fetch(dynamicFileUrl).then(response => {
  //     response.blob().then(blob => {
  //       const fileURL = window.URL.createObjectURL(blob)
  //       const alink = document.createElement('a')
  //       alink.href = fileURL
  //       alink.download = 'PRODUCT_IMPORT_WITH_DYNAMIC_PRICE.xlsx'
  //       alink.click()
  //     })
  //   })
  // }

  const type_retail = 'VARIANT_PRODUCT'

  const onButtonClickForRetail = async () => {
    try {
      const response = await SAMPLE_FILE_DOWNLOAD(type_retail);

      if (!response || (response.code !== 200 && response.code !== '200')) {
        throw new Error("Failed to fetch the file");
      }

      const headers = await response.data;

      if (Array.isArray(headers) && headers.length > 0) {
        exportHeadersToExcel(headers, "sample_retail_product_import");
      } else {
        throw new Error("Invalid or empty headers");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to download sample file");
    }
  };
  const type_dynamic = 'DYNAMIC_PRODUCT'

  const onButtonClickForDynamic = async () => {
    try {
      const response = await SAMPLE_FILE_DOWNLOAD(type_dynamic);

      if (!response || (response.code !== 200 && response.code !== '200')) {
        throw new Error("Failed to fetch the file");
      }

      const headers = await response.data;

      if (Array.isArray(headers) && headers.length > 0) {
        exportHeadersToExcel(headers, "sample_dynamic_product_import");
      } else {
        throw new Error("Invalid or empty headers");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to download sample file");
    }
  };

  /////////////////////// BULK UPLOAD API ///////////////////////

  const bulkUploadRetailApi = async () => {
    setIsLoaderRetail(true)
    const formData: any = new FormData()
    formData.append('product_csv', retailProductFile || '')

    try {
      const data = await BULK_UPLOAD_RETAIL_PRODUCT(formData)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        Router.push({ pathname: '/product/all-products' })
      } else {
        setRetailProductFile(undefined)

        return toast.error(data.data.map((t: any) => t.error_message))
      }
    } catch (e: any) {
      setRetailProductFile(undefined)
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      setBulkErrorMeassage(e.data.data)
    } finally {
      setIsLoaderRetail(false)
    }

    return false
  }
  const bulkUploadDynamicApi = async () => {
    setIsLoaderDynamic(true)
    const formData: any = new FormData()
    formData.append('product_csv', dynamicProductFile || '')

    try {
      const data = await BULK_UPLOAD_DYNAMIC_PRODUCT(formData)

      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        Router.push({ pathname: '/product/all-products' })
      } else {
      setDynamicProductFile(undefined)

        return toast.error(data?.data?.map((t: any) => t?.error_message))
      }
    } catch (e: any) {
      setDynamicProductFile(undefined)

      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      setBulkErrorMeassage(e?.data?.data)
    } finally {
      setIsLoaderDynamic(false)
    }

    return false
  }
  const router = useRouter()
  const currentpath = router.pathname

  const permissions = GetPermissions(currentpath)
  const { isDisabledAdd, isDisabledEdit, isDisabledView } = usePermissions(currentpath);

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader
            title="File Import"
            action={
              <HelpButton href="https://tcc-web-document.vercel.app/docs/product-managment/product/product-bulk-upload/file-import" />
            }
          />
          <Divider />
          <CardContent>
            <Typography variant='h6'>Information:</Typography>
            <br />
            <Typography>1. You can download the example file to understand how the data must be filled.</Typography>
            <Typography>
              2. Once you have downloaded and filled the format file upload it in the form below and submit.
            </Typography>
            <Typography sx={{ mb: 4 }}>
              3. After uploading products you need to upload images and video or glbs from{' '}
              <Link href='/product/product-bulk-upload/bulk-upload/'> Media Import</Link>
            </Typography>
          </CardContent>
        </Card>
        <Card sx={{ mt: 4 }}>
          <CardContent>
            <Typography variant='h6'>Normal Product:</Typography>
            <form>
              <TccFileUpload onDrop={setDynamicProductFile} fileValue={dynamicProductFile} disabled={isDisabledAdd} />
              <Box sx={{ mt: 4 }}>
                <Link href='' onClick={onButtonClickForDynamic}>
                  Download demo file
                </Link>
              </Box>
              <WebButton isLoading={isLoaderDynamic} disabled={isDisabledAdd} variant='contained' sx={{ mt: 4 }} type='button' onClick={bulkUploadDynamicApi}>

                Submit

              </WebButton>
            </form>
          </CardContent>
        </Card>
        <Card sx={{ mt: 4 }}>
          <CardContent>
            <Typography variant='h6'>Variant Product:</Typography>
            <form>
              <TccFileUpload onDrop={setRetailProductFile} fileValue={retailProductFile} disabled={isDisabledAdd} />
              <Box sx={{ mt: 4 }}>
                <Link href='' onClick={onButtonClickForRetail}>
                  Download demo file
                </Link>
              </Box>
              <WebButton isLoading={isLoaderRetail} disabled={isDisabledAdd} variant='contained' sx={{ mt: 4 }} type='button' onClick={bulkUploadRetailApi}>

                Submit

              </WebButton>
            </form>
          </CardContent>
        </Card>
      </Grid>
      {bulkErrorMeassage && bulkErrorMeassage.length > 0 ? (
        <Grid item xs={12} sm={12}>
          {bulkErrorMeassage[0].column_name ? <TableContainer component={Paper} sx={{ maxHeight: 350 }}>
            <Table stickyHeader aria-label='sticky table'>
              <TableHead>
                <TableRow>
                  <TableCell align='left'>Column Name</TableCell>
                  <TableCell align='right'>Error Message</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {bulkErrorMeassage.map((t: any, index: any) => (
                  <TableRow key={'ERR_' + index}>
                    <TableCell align='left'>{t.column_name}</TableCell>
                    <TableCell align='right'>{t.error_message}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer> : <TableContainer component={Paper} sx={{ maxHeight: 350 }}>
            <Table stickyHeader aria-label='sticky table'>
              <TableHead>
                <TableRow>
                  <TableCell align='center'>Product Name</TableCell>
                  <TableCell align='center'>Product SKU</TableCell>
                  <TableCell align='center'>Error Message</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {bulkErrorMeassage.map((t: any, index: any) => (
                  <TableRow key={'ERR_' + index}>
                    <TableCell align='center'>{t.product_name}</TableCell>
                    <TableCell align='center'>{t.product_sku}</TableCell>
                    <TableCell align='center'>{t.error_message}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>}
        </Grid>
      ) : (
        <></>
      )}
    </Grid>
  )
}

export default ProductBulkUploadFile

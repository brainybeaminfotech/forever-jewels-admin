// ** MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import CardHeader from '@mui/material/CardHeader'
import Link from 'next/link'
import { Box, Button, CardContent, Divider, Typography } from '@mui/material'
import TccMultipleImageUpload from 'src/customComponents/Form-Elements/file-upload/zip-file-upload'
import { ZIPFILE_BULK_UPLOAD_ADD_PRODUCT } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { apiEndPoints, appErrors } from 'src/AppConstants'
import { useEffect, useState } from 'react'
import Router from 'next/router'
import TccZipImageUpload from 'src/customComponents/Form-Elements/file-upload/zip-file-upload'
import ProcessLinearWithLabel from 'src/customComponents/progress-bar'
import axios from 'axios'
import { API_ENDPOINT } from 'src/AppConfig'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import WebButton from 'src/componets/Button'
import HelpButton from 'src/componets/HelpButton'
interface CustomRequestInit extends RequestInit {
  onUploadProgress?: (progressEvent: ProgressEvent) => void;
}

const ProductBulkUpload = () => {

  const [files, setFiles] = useState([])
  const [progress, setProgress] = useState<number>()
  const accessToken = localStorage.getItem('tcc:accessToken')

  /////////////////////// BULK UPLOAD API ///////////////////////

  const bulkUploadApi = () => {
    if (!files) return;
    const formData = new FormData();
    files.map((t: any) => {
      formData.append("product_zip", t)
    })

    axios.post(`${API_ENDPOINT}${apiEndPoints.ZIPFILE_BULK_UPLOAD_ADD_PRODUCT}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        'Authorization': accessToken,
      },
      onUploadProgress: (progressEvent) => {
        const { loaded, total }: any = progressEvent;
        const percentage = Math.floor((loaded * 100) / total);
        setProgress(percentage);
      },
    })
      .then((response: any) => {
        toast.success(response.data.message);
        setFiles([])
        Router.push({ pathname: "/product/all-products" })
        setProgress(undefined)
      })
      .catch((e) => {
        toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
      });
  };
  const router = useRouter()
  const currentpath = router.pathname

  const permissions = GetPermissions(currentpath)
  const isDisabled = (Array.isArray(permissions) ? !permissions.some((permission: any) => permission.name_action === "Add") : false);

  return (
    <>
      {/* <Button variant='contained' sx={{ mr: 3, mb: 4, '& svg': { mr: 2 } }} onClick={() => Router.back()}>
        <Icon icon='material-symbols:arrow-back-rounded' />
        Back
      </Button> */}

      <Grid container spacing={6}>
        <Grid item xs={12}>
          <Card>
          <Grid item xs={12}>
    <CardHeader
      title="Bulk Image Upload (Zip)"
      action={
        <HelpButton href="https://tcc-web-document.vercel.app/docs/product-managment/product/product-bulk-upload/bulk-upload" />
      }
    />
  </Grid>
            <Divider />
            <CardContent>
              <form>
                <TccZipImageUpload onDrop={setFiles} imageFile={files} disabled={isDisabled} />
                <WebButton variant='contained' sx={{ mt: 4 }} type='button'
                  onClick={bulkUploadApi}
                  disabled={isDisabled || files.length === 0}
                >
                  Submit
                </WebButton>
              </form>
              {progress && files.length !== 0 && <ProcessLinearWithLabel style={{ marginTop: '10px' }} value={progress} />}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  )
}

export default ProductBulkUpload

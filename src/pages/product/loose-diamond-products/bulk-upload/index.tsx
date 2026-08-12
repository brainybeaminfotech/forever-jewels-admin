// ** MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import CardHeader from '@mui/material/CardHeader'
import {
  CardContent,
  Divider,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography
} from '@mui/material'
import { Box } from '@mui/system'
import Link from 'next/link'
import TccFileUpload from 'src/customComponents/Form-Elements/file-upload/xml-file-upload'
import { LOOSE_DIAMOND_BULK, SAMPLE_FILE_DOWNLOAD } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { useRef, useState } from 'react'
import { appErrors, COLORS, decryptRequestData } from 'src/AppConstants'
import Router from 'next/router'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import { usePermissions } from 'src/customComponents/IsDisabled'
import WebButton from 'src/componets/Button'
import axios from 'axios'
import ProcessLinearWithLabel from 'src/customComponents/progress-bar'
import { API_ENDPOINT } from 'src/AppConfig'
import { exportHeadersToExcel } from 'src/utils/sharedFunction'

const LooseDiamondBulkUpload = () => {

  const [bulkErrorMeassage, setBulkErrorMeassage] = useState<any[]>([])
  const [file, setFile] = useState<File | undefined>(undefined)
  const [loading, setLoading] = useState(false)
  const accessToken = localStorage.getItem('tcc:accessToken')
  const [progress, setProgress] = useState<any>()
  const progressRef = useRef(0);
  const dynamicFileUrl =
    'https://wasedrfgh.s3.ap-south-1.amazonaws.com/Demo_Sheet_Loose_Diamond.xlsx'

  // const onButtonClickForDemo = () => {
  //     fetch(dynamicFileUrl).then(response => {
  //         response.blob().then(blob => {
  //             const fileURL = window.URL.createObjectURL(blob)
  //             const alink = document.createElement('a')
  //             alink.href = fileURL
  //             alink.download = 'LOOSE_DIAMOND_BULK_UPLOAD_DEMO_FILE.xlsx'
  //             alink.click()
  //         })
  //     })
  // }
  const type = 'LOOSE_DIAMOND';
  const onButtonClickForDemo = async () => {
    try {
      const response = await SAMPLE_FILE_DOWNLOAD(type);

      if (!response || (response.code !== 200 && response.code !== '200')) {
        throw new Error("Failed to fetch the file");
      }

      const headers = await response.data;

      if (Array.isArray(headers) && headers.length > 0) {
        exportHeadersToExcel(headers, "Sample_loose_diamonds");
      } else {
        throw new Error("Invalid or empty headers");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to download sample file");
    }
  };
  const handleUpload = async () => {
    const formData: any = new FormData();
    formData.append('diamond_csv', file);
    setLoading(true);
    setProgress(0);
    axios.post(`${API_ENDPOINT}admin/loose-diamonds/csv`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        'Authorization': accessToken,
      },
      onUploadProgress: (progressEvent: any) => {
        const { loaded, total }: any = progressEvent;
        const percent = Math.round((loaded / total) * 100);
        const finalValue = Math.min(percent, 95);
        if (finalValue >= progressRef.current + 10) {
          progressRef.current = finalValue;
          setProgress(finalValue);
        } else {
          setProgress(finalValue)
        }
      },
    })
      .then((response: any) => {
        let data = response.data;
        if (process.env.NEXT_PUBLIC_SECURE_COMMUNICATION === 'true') {
          data = decryptRequestData(data);
        }
        if (data?.code === 200 || data?.code === "200") {
          toast.success(data?.message);
          setFile(undefined)
          setProgress(100);
          Router.push({ pathname: '/product/loose-diamond-products/' })
        } else {
          toast.error(data?.message);
          setProgress(undefined)
          setTimeout(() => {
            setFile(undefined)
          }, 1000)

          return toast.error(data?.data?.map((t: any) => t?.error_message));
        }
      })
      .catch((e) => {
        let errorData = e?.response?.data;
        if (process.env.NEXT_PUBLIC_SECURE_COMMUNICATION === 'true') {
          errorData = decryptRequestData(errorData);
        }

        if (errorData?.code === '422' || errorData?.code === 422) {
          toast.error(errorData?.message);
          setBulkErrorMeassage(errorData?.data)
          setProgress(undefined);
          setTimeout(() => {
            setFile(undefined)
          }, 1000)
        } else {
          setProgress(undefined);
          setTimeout(() => {
            setFile(undefined)
          }, 1000)
          toast.error(e?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
          setBulkErrorMeassage(errorData?.data)
        }
      })
      .finally(() => {
        setLoading(false);
      })
  }

  const router = useRouter()
  const currentpath = router.pathname
  const permissions = GetPermissions(currentpath)
  const { isDisabledAdd, isDisabledEdit, isDisabledView } = usePermissions(currentpath);

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <Box display={'flex'} justifyContent={'space-between'} alignItems={'center'}>
            <CardHeader title='Loose Diamond'></CardHeader>
            <WebButton variant='contained' fontColor={COLORS.white} sx={{ mr: 4, height: '35px', width: 'auto' }} onClick={() => Router.push({ pathname: '/product/loose-diamond-products/add-diamond/' })}>
              Single Upload
            </WebButton>
          </Box>
          <Divider />
          <CardContent>
            <Typography>Information:</Typography>
            <br />
            <Typography>1. You can download the example file to understand how the data must be filled.</Typography>
            <Typography>
              2. Once you have downloaded and filled the format file upload it in the form below and submit.
            </Typography>
            <form style={{ marginTop: 20 }}>
              <TccFileUpload onDrop={setFile} fileValue={file} removeFile={file} />
              <Box sx={{ mt: 4 }}>
                <Link href='' onClick={onButtonClickForDemo}>
                  Download demo file
                </Link>
              </Box>
              <WebButton isLoading={loading} variant='contained' sx={{ mt: 4 }} type='button' onClick={handleUpload}>
                Submit
              </WebButton>
            </form>
          </CardContent>
          <Box sx={{ my: 10, padding: '0 10px' }}>
            {progress >= 0 && file !== undefined && <ProcessLinearWithLabel value={progress} />}
          </Box>
        </Card>
      </Grid>
      {bulkErrorMeassage && bulkErrorMeassage?.length > 0 && <Grid item xs={12} sm={12}>
        <TableContainer component={Paper} sx={{ maxHeight: 350 }}>
          <Table stickyHeader aria-label='sticky table'>
            <TableHead>
              <TableRow>
                <TableCell align='left'>Column No.</TableCell>
                <TableCell align='left'>Row No.</TableCell>
                <TableCell align='left'>Column Name</TableCell>
                <TableCell align='left'>Error</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {bulkErrorMeassage && bulkErrorMeassage?.map((t: any, index: any) => (
                <TableRow key={'ERR_' + index}>
                  <TableCell align='left'>{t?.column_id ? t?.column_id : '-'}</TableCell>
                  <TableCell align='left'>{t?.row_id ? t?.row_id : '-'}</TableCell>
                  <TableCell align='left'>{t?.column_name ? t?.column_name : '-'}</TableCell>
                  <TableCell align='left'>{t?.error_message}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Grid>}
    </Grid>
  )
}

export default LooseDiamondBulkUpload

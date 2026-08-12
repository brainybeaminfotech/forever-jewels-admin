// ** React Imports
import { Fragment, useEffect, useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import List from '@mui/material/List'
import Button from '@mui/material/Button'
import ListItem from '@mui/material/ListItem'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import { styled, useTheme } from '@mui/material/styles'

// ** Icon Imports
import Icon from 'src/@core/components/icon'

// ** Third Party Components
import toast from 'react-hot-toast'
import { FileRejection, useDropzone } from 'react-dropzone'
import FileUploadWapper from '../../styles/file-upload'
import DeleteDataModel from 'src/customComponents/delete-model'
import { DELETE_FONT } from 'src/services/AdminServices'
import WebButton from 'src/componets/Button'
import { COLORS } from 'src/AppConstants'
import { getWebSetting } from 'src/utils/helper'
import { InputFieldWrapper } from '../../inputField/input-field-wrapper'
interface FileProp {
  name: string
  type: string
  size: number
}

// Styled component for the upload image inside the dropzone area
const Img = styled('img')(({ theme }) => ({
  width: 48,
  height: 48,
  marginBottom: theme.spacing(8.5)
}))

const TccMultipleImageUpload = (props: any) => {
  // ---- Constants ----
  const webSetting = getWebSetting();

  // ** State
  const [files, setFiles] = useState<File[]>([])
  const [error, setError] = useState<any>()
  const [imageId, setImageId] = useState<{ id: any, files: any, font_type: string }[]>([])

  const [deleteApi, setDeleteApi] = useState(false)
  const [removeImageId, setRemoveImageId] = useState<{ font_type: string; id: number } | null>(null);

  const imagePath = `${webSetting?.image_base_url}${props.imageShow}`
  const newImageArray: any[] = []

  async function createFile(fileUrl: any) {

    if (fileUrl?.length !== 0) {
      for (const row of fileUrl) {
        const response: any = row.file_path ? row.file_path !== null && await fetch(webSetting?.image_base_url + row.file_path, {
          mode: 'no-cors'
        }) : row.image_path !== null && await fetch(webSetting?.image_base_url + row.image_path, {
          mode: 'no-cors'
        });
        const extension: any = row.image_path ? row.image_path : row.file_path;
        const data = await response.blob();

        const metadata = {
          type:
            extension === "jpeg"
              ? "image/jpeg"
              : extension === "svg"
                ? "image/svg+xml"
                : extension === "jpg"
                  ? "image/jpg"
                  : extension === "png"
                    ? "image/png"
                    : extension === "ttf"
                      ? "font/ttf"
                      : extension === "otf"
                        ? "font/otf"
                        : extension === "woff"
                          ? "font/woff"
                          : extension === "woff2"
                            ? "font/woff2"
                            : extension === "eot"
                              ? "eot"
                              : "application/octet-stream"
        };
        const segments = row.image_path ? row.image_path : row.file_path;
        const imageName = segments || segments

        const file = new File([data], imageName || "", metadata);
        newImageArray.push(file)
        const findData = imageId.find((i: any) => i.files.name == file.name)

        if (!findData) {
          imageId.push({ id: row.id, files: file, font_type: row.font_type });
        }
      }
      setFiles(newImageArray);


      props.onfileChange(newImageArray)
    }
  }

  useEffect(() => {
    setError(props.error)
  }, [props])

  useEffect(() => {
    if (props.imageFile && props.imageFile != null) {
      createFile(props.imageFile)

    }
  }, [props.imageFile])


  const handleRemoveAllFiles = () => {
    setFiles([])
    if (props.onDrop) {
      props.onDrop([]);
    }
    if (props.onRemoveData) {
      props.onRemoveData([]);
    }
  }

  useEffect(() => {
    if (props.onClick == '0') {
      handleRemoveAllFiles()
    }
    if (props.onClick === "1") {
      setFiles([])
      if (props.onRemoveData) {
        props.onRemoveData("0")
      }
    }
  }, [props.onClick])

  // ** Hooks
  const theme = useTheme()
  const { getRootProps, getInputProps } = useDropzone({
    maxSize:  5 * 1024 * 1024,
    accept: props.accept ?? {
      'image/*': ['.png', '.jpg', '.jpeg'],
    },
    onDrop: (acceptedFiles: File[]) => {
      setFiles((prevFiles) => [
        ...prevFiles,
        ...acceptedFiles.map((file: File) =>
          Object.assign(file, {
            preview: URL.createObjectURL(file),
          })
        ),
      ]);

      if (props.onDrop) { props.onDrop(acceptedFiles) }
    },
    onDropRejected: (fileRejections: FileRejection[]) => {
      const codes = new Set(
        fileRejections.flatMap((r) => r.errors.map((e) => e.code))
      )
      if (codes.has('file-too-large')) {
        toast.error('Please upload images smaller than 5 MB.')
      } else if (codes.has('file-invalid-type')) {
        toast.error('Invalid file type. Use PNG, JPG, or JPEG.')
      } else {
        toast.error('Some files could not be added. Check type and size (max 5 MB).')
      }
    },
  })

  const renderFilePreview = (file: FileProp) => {
    if (file.type.startsWith('image')) {
      return <img width={38} height={38} alt={file.name} src={URL.createObjectURL(file as any)} />
    } else {
      return <Icon icon='tabler:file-description' />
    }
  }

  const handleRemoveFile = (file: FileProp) => {
    const Found = imageId.find((i: any) => i.files.name == file.name)
    if (Found) {
      setRemoveImageId({ font_type: Found.font_type, id: Found.id });
    }

    const uploadedFiles = files
    const filtered = uploadedFiles.filter((i: FileProp) => i.name !== file.name)
    setFiles([...filtered])
    if (props.onDrop) { props.onDrop(filtered) }
  }

  const confirmDelete = async () => {
    if (removeImageId) {
      await deleteFileApi(removeImageId.font_type, removeImageId.id);
      setRemoveImageId(null);
    }
  };

  const deleteFileApi = async (font_type: string, id: number) => {
    try {
      const response = await DELETE_FONT(font_type, id)
      if (response.code === 200 || response.code === '200') {
        toast.success(response.message)
      }
    } catch (error: any) {
      toast.error(error?.data?.message)
    }
  }

  const fileList = files.map((file: FileProp) => (
    <div className="image_main_div">
      <div className='image_inner_div'>
        <div className='image_div'>{renderFilePreview(file)}</div>
        <div style={{ display: 'block' }}>
          <div className='content_main_div'>{file.name}</div>
          <div className='image_div'>
            {file?.size > 0 && (
              Math.round(file.size / 100) / 10 > 1000
                ? `${(Math.round(file.size / 100) / 10000).toFixed(1)} mb`
                : `${(Math.round(file.size / 100) / 10).toFixed(1)} kb`
            )}
          </div>
        </div>
      </div>
      <div className='remove_image_div'>
        <IconButton onClick={() => handleRemoveFile(file)}>
          <Icon icon='tabler:x' fontSize={20} />
        </IconButton>
      </div>
    </div>
  ))

  return (
    <FileUploadWapper>
      <InputFieldWrapper label={props.label}>
        <Fragment>
          <div {...getRootProps({ className: error ? 'image-error-border' : 'dropzone' })}>
            <input {...getInputProps()} />
            <Box sx={{ display: 'flex', textAlign: 'center', alignItems: 'center', flexDirection: 'column' }}>
              <Icon icon='tabler:file-upload' width={60} />
              <Typography sx={{ mb: 2.5 }}>
                Drop files here or click to upload.
              </Typography>
              <Typography sx={{ fontSize: '12px' }}>( Note :- Please upload a file smaller than 5 MB )</Typography>
            </Box>
          </div>
          {files.length ? (
            <Fragment>
              <List>{fileList}</List>
              <div className='buttons'>
                <WebButton fontColor={COLORS.red} color='error' variant='outlined' disabled={props.disabled} onClick={handleRemoveAllFiles}>
                  Remove
                </WebButton>
              </div>
            </Fragment>
          ) : null}
        </Fragment>
      </InputFieldWrapper>
    </FileUploadWapper>
  )
}

export default TccMultipleImageUpload

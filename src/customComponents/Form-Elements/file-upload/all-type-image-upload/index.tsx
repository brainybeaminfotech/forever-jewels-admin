// ** React Imports
import { Fragment, useEffect, useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import List from '@mui/material/List'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'

// ** Icon Imports
import Icon from 'src/@core/components/icon'

// ** Third Party Imports
import { useDropzone } from 'react-dropzone'
import FileUploadWapper from '../../styles/file-upload'
import { IMAGE_FIELD_REQUIRED } from 'src/AppConstants'
import { getWebSetting } from 'src/utils/helper'
import { InputFieldWrapper } from '../../inputField/input-field-wrapper'
import { FormHelperText } from '@mui/material'

interface FileProp {
  name: string
  type: string
  size: number
}

const SingleImageUpload = (props: any) => {
  // ---- Constants ----
  const webSetting = getWebSetting();

  // ** State
  const [files, setFiles] = useState<File[]>([])
  const [error, setError] = useState('')

  // ** Const
  let imagePath = `${webSetting?.image_base_url}${props.imageFile}`

  // ** Hooks
  const { getRootProps, getInputProps } = useDropzone({
    maxSize: 13 * 1024 * 1024,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.svg'],
      'video/*': ['.MP4', '.WEBM']
    },
    multiple: false,
    disabled: props?.disabled ? props?.disabled : false,
    onDrop: (acceptedFiles: File[]) => {
      setFiles(
        acceptedFiles.map((file: File) =>
          Object.assign(file, {
            preview: URL.createObjectURL(file)
          })
        )
      )
      if (props.onDrop) {
        props.onDrop(acceptedFiles[0])
      }
    },
    onDropRejected: () => {
      setError('You can only upload maximum size of 13 MB.')
    }
  })

  // ** Create File Function
  async function createFile(fileUrl: string) {
    const response: any = props.imageFile !== null && await fetch(webSetting?.image_base_url + props.imageFile, {
      mode: 'no-cors'
    });

    const extension = fileUrl.split(".").pop();
    const data = await response.blob();
    const metadata = {
      type:
        extension === 'jpeg'
          ? 'image/jpeg'
          : extension === 'svg'
            ? 'image/svg+xml'
            : extension === 'jpg'
              ? 'image/jpg'
              : extension === 'MP4' || extension === 'mp4'
                ? 'video/mp4'
                : 'image/png'

    }
    const segments = fileUrl.split('/');
    const imageName = segments.pop() || segments.pop(); // Handle potential trailing slash
    const file = new File([data], imageName || "", metadata);
    const filesArray = [file];
    setFiles(filesArray);
    // ... do something with the file or return it
  }


  useEffect(() => {
    if (props.imageFile && props.imageFile !== null) {
      //File Exists
      createFile(props.imageFile)
    }
  }, [props.imageFile])

  useEffect(() => {
    if (files.length !== 0) {
      setError('')
    } else {
      if (error === '' && props.error !== undefined) {
        setError(`${IMAGE_FIELD_REQUIRED}`)
      }
    }
    if (props.removeimage === '0') {
      setError('')
      setFiles([])
    }
  }, [props])

  const renderFilePreview = (file: any) => {
    if (file.path === undefined) {
      if (file.type.startsWith('image')) {
        return <img width={38} height={38} src={`${imagePath}`} />
      } else if (file.type.startsWith('video')) {
        return <video width={38} height={38} src={`${imagePath}`} />
      } else {
        return <Icon icon='tabler:file-description' />
      }
    } else {
      if (file.type.startsWith('image')) {
        return <img width={38} height={38} alt={file.name} src={URL.createObjectURL(file as any)} />
      } else if (file.type.startsWith('video')) {
        return <video width={38} height={38} src={URL.createObjectURL(file as any)} />
      } else {
        return <Icon icon='tabler:file-description' />
      }
    }
  }

  const handleRemoveFile = (file: FileProp) => {
    props.setImageShow(null)
    imagePath = ''
    const uploadedFiles = files
    const filtered = uploadedFiles.filter((i: FileProp) => i.name !== file.name)
    setFiles([...filtered])
    if (filtered.length === 0 && props?.required === true) {
      setError('Please Upload Image')
    } else {
      props.setIsDeletedImage("1")
    }
    if (props.onDrop) {
      props.onDrop([...filtered])
    }
  }

  // ** Image Render UI
  const img = files.map((file: FileProp) => {
    return (
      <div className='image_main_div'>
        <div className='image_inner_div'>
          <div className='image_div'>{renderFilePreview(file)}</div>
          <div style={{ display: 'block' }}>
            <div className='content_main_div'>{file.name}</div>
            <div className='image_div'>
              {Math.round(file.size / 100) / 10 > 1000
                ? `${(Math.round(file.size / 100) / 10000).toFixed(1)} mb`
                : `${(Math.round(file.size / 100) / 10).toFixed(1)} kb`}
            </div>
          </div>
        </div>
        <div className='remove_image_div'>
          <IconButton onClick={() => handleRemoveFile(file)} disabled={props.disabled}>
            <Icon icon='tabler:x' fontSize={20} />
          </IconButton>
        </div>
      </div>
    )

  })

  return (
    <InputFieldWrapper label={props.label}>
      <FileUploadWapper>
        <Fragment>
          <div {...getRootProps({ className: error ? 'image-error-border' : 'dropzone' })}>
            <input {...getInputProps()} />
            <Box sx={{ display: 'flex', textAlign: 'center', alignItems: 'center', flexDirection: 'column' }}>
              <Icon icon='tabler:file-upload' width={60} />
              <Typography sx={{ mb: 2.5 }}>Drop files here or click to upload.</Typography>
            </Box>
          </div>
          {files.length !== 0 ? (
            <Fragment>
              <List>
                {img}
              </List>
            </Fragment>
          ) : <>
            {props.isLoading === true && error === '' && (
              <Fragment>
                <List>
                  <div className='shimmer_image_main_div'>
                    <div className='image-rounded'></div>
                    <div style={{ display: 'block' }}>
                      <div style={{ border: '1px solid #eeeeee', marginLeft: '10px', background: '#eeeeee', width: '250px', height: '15px' }}>
                      </div>
                      <div style={{ border: '1px solid #eeeeee', marginLeft: '10px', marginTop: '10px', background: '#eeeeee', width: '150px', height: '10px' }}>
                      </div>
                    </div>
                  </div>
                </List>
              </Fragment>
            )}
          </>}
          {error !== '' && <FormHelperText sx={{ color: 'error.main' }}>{error}</FormHelperText>}
        </Fragment>
      </FileUploadWapper>
    </InputFieldWrapper>
  )
}

export default SingleImageUpload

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
import { Label12SemiBold } from 'src/componets/typography'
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
  const isDisabled = props.disabled
  const isImage = props.imageExists
  const MAX_FILE_SIZE = 20 * 1024 * 1024;


  // ** Const
  let imagePath = `${webSetting?.image_base_url}${props.imageFile}`

  const onlyImage = {
     'image/*': ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.svg', '.ico', '.tiff', '.tif'],
  }

  const imageAndVideo = {
    'image/*': ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.svg', '.ico', '.tiff', '.tif'],

    // Removed .avif from video extensions to prevent AVIF video uploads
    'video/*': ['.mp4', '.mov', '.avi', '.mkv', '.webm', '.flv', '.wmv', '.m4v', '.3gp']
  }

  // ** Hooks
  const { getRootProps, getInputProps } = useDropzone({
    noClick: isDisabled,
    noKeyboard: isDisabled,
    maxSize: MAX_FILE_SIZE,
    accept: props?.isOnlyImage ? onlyImage : imageAndVideo,
    multiple: false,
    disabled: props?.disabled ? props?.disabled : false,

    onDrop: (acceptedFiles: File[]) => {
      if (props.disabled) return;

      let allowedExtensions: string[] = [];
      let allowedTypes: string[] = [];
      if (props?.isOnlyImage === undefined || props?.isOnlyImage) {
        allowedExtensions = [...onlyImage['image/*'].map(e => e.replace('.', ''))];
        allowedTypes = ['image'];
      } else {
        allowedExtensions = [
          ...imageAndVideo['image/*'].map(e => e.replace('.', '')),
          ...imageAndVideo['video/*'].map(e => e.replace('.', ''))
        ];
        allowedTypes = ['image', 'video'];
      }

      const filteredFiles = acceptedFiles.filter((file: File) => {
        const ext = file.name.split('.').pop()?.toLowerCase();
        const typeMain = file.type.split('/')[0];

        if (!ext || !allowedExtensions.includes(ext) || !allowedTypes.includes(typeMain)) {
          const allowedList = allowedExtensions.map(e => '.' + e).join(', ');
          setError(
            props?.isOnlyImage === true || props?.isOnlyImage === undefined
              ? `Only allowed image file types can be uploaded. Allowed: ${allowedList}`
              : `Only allowed image/video file types can be uploaded. Allowed: ${allowedList}`
          );

          return false;
        }

        return true;
      });

      if (filteredFiles.length === 0) return;

      setFiles(
        filteredFiles.map((file: File) =>
          Object.assign(file, {
            preview: URL.createObjectURL(file)
          })
        )
      );
      if (props.onDrop) {
        props.onDrop(filteredFiles[0]);
      }
    },
    onDropRejected: () => {
      setError('You can only upload files with a maximum size of 20 MB.')
    }
  })

  // ** Create File Function
  const createFile = async (fileUrl: string) => {
    const response: any = props.imageFile !== null && await fetch(webSetting?.image_base_url + props.imageFile, {
      mode: 'no-cors'
    })
    const extension = fileUrl && fileUrl?.split('.').pop()
    const data = await response.blob()
    const metadata = {
      type:
        extension == 'jpeg'
          ? 'image/jpeg'
          : extension == 'svg'
            ? 'image/svg+xml'
            : extension == 'jpg'
              ? 'image/jpg'
              : 'image/png'
    }
    const segments = fileUrl.split('/')
    const imageName = segments.pop() || segments.pop() // Handle potential trailing slash
    const file = new File([data], imageName || '', metadata)
    const filesArray = [file]
    setFiles(filesArray)

    // ... do something with the file or return it
  }

  useEffect(() => {
    if (props.imageFile && props.imageFile !== null) {
      createFile(props.imageFile as string)
    } else {
      if (props.imageShow && props.imageShow !== null) {
        const filesData = [...files]
        filesData.push(props.imageShow)
        setFiles(filesData)
      } else {
        setFiles([])
      }
    }
  }, [props?.imageFile])

  useEffect(() => {
    if (files.length !== 0) {
      setError('')
    } else {
      if (error === '' && props.error !== undefined) {
        setError(typeof props.error === 'string' ? props.error : props?.isVideoAllowed ? 'Please Upload Image or Video' : IMAGE_FIELD_REQUIRED)
      }
    }
    if (props.removeimage === '0') {
      setError('')
      setFiles([])
    }
  }, [props])

  const renderFilePreview = (file: any) => {
    if (file.path === undefined) {
      return (
        props?.type === 'config_side_setting' ?
          <>
            <img
              onMouseEnter={(e: any) => e.currentTarget.style.transform = "scale(1.2)"}
              onMouseLeave={(e: any) => e.currentTarget.style.transform = "scale(1)"}
              style={{
                objectFit: "cover",
                transition: "transform 0.3s ease",
                width: 50,
                height: 50
              }}
              alt={file.name}
              src={`${imagePath}`}
            />
          </> :
          <>
            <img
              style={{
                objectFit: "cover",
                width: 150,
                height: 150
              }}
              alt={file.name}
              src={`${imagePath}`}
            />
          </>
      )
    }
    imagePath = ''
    if (file.type.startsWith('image')) {
      return <img width={38} height={38} alt={file.name} src={URL.createObjectURL(file as any)} />
    } else if (file.type.startsWith('video')) {
      return <video width={38} height={38} src={URL.createObjectURL(file as any)} style={{ objectFit: 'cover' }} />
    } else {
      return <Icon icon='tabler:file-description' />
    }
  }

  const handleRemoveFile = (file: FileProp) => {
    props.setImageShow(null)
    imagePath = ''
    const uploadedFiles = files
    const filtered = uploadedFiles.filter((i: FileProp) => i.name !== file.name)
    setFiles([...filtered])
    if (filtered.length === 0 && props?.required === true) {
      setError(`${props?.isVideoAllowed ? 'Please Upload Image or Video' : 'Please Upload Image'}`)
    } else {
      props.setIsDeletedImage("1")
    }
    if (props.onDrop) {
      props.onDrop([...filtered])
    }
  }

  // ** Image Render UI
  const img = files.map((file: FileProp) => {
    const maxChars = 20;
    const displayFileName = file.name.length > maxChars ? file.name.slice(0, maxChars) + "..." : file.name;

    return (
      <>
        <div style={{
          position: 'relative', // Add this
          display: 'flex',
          flexDirection: props?.type === 'config_side_setting' ? 'row' : 'column',
          alignItems: 'center',
          border: '1px solid #ccc',
          borderRadius: '12px',
          padding: '8px 12px',
          width: '100%',
          maxWidth: '100%',
          fontSize: '14px',
        }}>
          <div style={{
            position: 'absolute',
            right: '0px',
            cursor: 'pointer',
          }}>
            <IconButton onClick={() => handleRemoveFile(file)} disabled={props.disabled}>
              <Icon icon='tabler:x' fontSize={20} />
            </IconButton>
          </div>

          {/* File Preview */}
          {props?.type !== 'config_side_setting' && <div style={{ marginRight: '10px' }}>{renderFilePreview(file)}</div>}

          {/* File Info */}
          <div style={{ flexGrow: 1 }}>
            <div style={props?.type === 'config_side_setting' ? {
              fontWeight: '500',
              wordBreak: 'break-word',
              maxWidth: '100%',
              display: 'flex',
              alignItems: 'center',
            } : {
              fontWeight: '500',
              wordBreak: 'break-word',
              maxWidth: '100%',
            }}>
              {props?.type === 'config_side_setting' ?
                <>
                  {renderFilePreview(file)}
                  <div style={{ marginLeft: '10px', marginRight: '10px' }}>{displayFileName}</div>
                </>
                :
                file.name}
            </div>
            {props?.type !== 'config_side_setting' && <>
              {(Math.round(file.size / 100) / 10) !== 0 && (
                <div>
                  {Math.round(file.size / 100) / 10 > 1000
                    ? `${(Math.round(file.size / 100) / 10000).toFixed(1)} mb`
                    : `${(Math.round(file.size / 100) / 10).toFixed(1)} kb`}
                </div>
              )}
            </>
            }
          </div>
        </div>


      </>
    )
  })

  return (
    <InputFieldWrapper label={props.label} >
      <FileUploadWapper>
        <Fragment >
          <div {...getRootProps({ className: error ? 'image-error-border' : 'dropzone' })}>
            <input  {...getInputProps()} />
            <Box sx={{ display: 'flex', textAlign: 'center', alignItems: 'center', flexDirection: 'column', justifyContent: 'center' }}>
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
          {error !== '' && <FormHelperText sx={{ color: '#ea5455', mt: '10px', ml: '14px', mr: '14px' }}>
            {error}
          </FormHelperText>}
        </Fragment>
      </FileUploadWapper>
    </InputFieldWrapper>
  )
}

export default SingleImageUpload

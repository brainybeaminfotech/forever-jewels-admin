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
import FileUploadWapper from '../styles/file-upload'
import { IMAGE_FIELD_REQUIRED } from 'src/AppConstants'
import { FormHelperText } from '@mui/material'

import Image from 'next/image'
import CloseIcon from '@mui/icons-material/Close';
import { getWebSetting } from 'src/utils/helper'
import { InputFieldWrapper } from '../inputField/input-field-wrapper'

interface FileProp {
    name: string
    type: string
    size: number
}

const SingleImageUpload = (props: any) => {
    // ---- Constants ----
    const webSetting = getWebSetting();

    // ** State
    const [files, setFiles] = useState<File | null>()
    const [error, setError] = useState('')
    const [hover, setHover] = useState(false);

    const isDisabled = props.disabled

    // ** Const
    let imagePath = `${webSetting?.image_base_url}${props.imageFile}`

    // ** Hooks
    const { getRootProps, getInputProps } = useDropzone({
        noClick: isDisabled,
        noKeyboard: isDisabled,
        maxSize: 10000000,
        accept: props.accept ?? {
            'image/*': ['.png', '.jpg', '.jpeg', '.gif', '.svg']
        },
        multiple: false,
        disabled: props?.disabled ? props?.disabled : false,
        onDrop: (acceptedFiles: File[]) => {
            try {
                setFiles(
                    Object.assign(acceptedFiles[0], {
                        preview: URL.createObjectURL(acceptedFiles[0])
                    })
                )
                if (props.onDrop) {
                    props.onDrop(acceptedFiles[0])
                }
            } catch (e) {
                console.error(e)
            }

        },
        onDropRejected: (e) => {
            if (e?.length !== 0 && e[0]?.errors[0]?.code === 'file-invalid-type') {
                setError('Invalid file format. Please upload a PNG image.')
            } else {
                setError('You can only upload maximum size of 10 MB.')
            }

        }
    })

    useEffect(() => {
        if (props?.removeError) {
            setError('')
        }
    }, [props?.removeError])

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
        const imageName = segments.pop() || segments.pop()
        const file = new File([data], imageName || '', metadata)
        setFiles(file)
    }

    useEffect(() => {
        if (props.imageFile && props.imageFile !== null) {
            createFile(props.imageFile as string)
        } else {
            if (props.imageShow && props.imageShow !== null && props.imageFile === null) {
                setFiles(props.imageShow)
            } else {
                setFiles(null)
            }
        }
    }, [props?.imageFile, props.imageShow])

    useEffect(() => {
        if (files) {
            setError('')
        } else {
            if (error === '' && props.error !== undefined) {
                setError(typeof props.error === 'string' ? props.error : IMAGE_FIELD_REQUIRED)
            }
        }
        if (props.removeimage === '0') {
            setError('')
            setFiles(null)
        }
    }, [props])

    const renderFilePreview = (file: any) => {
        if (file.path === undefined) {
            return <img width={38} height={38} alt={file.name} src={`${imagePath}`} />
        }
        imagePath = ''
        if (file.type.startsWith('image')) {
            return <img width={38} height={38} alt={file.name} src={URL.createObjectURL(file as any)} />
        } else {
            return <Icon icon='tabler:file-description' />
        }
    }

    const handleRemoveFile = (file: FileProp) => {
        props.setImageShow(null)
        imagePath = ''
        setFiles(null)
        if (props.required) {
            setError('Please Upload Image')
        }
        if (props.onDrop) {
            props.onDrop(null)
        }
    }

    const img = files && (
        <div className='image_main_div'>
            <div className='image_inner_div'>
                <div className='image_div'>{renderFilePreview(files)}</div>
                <div style={{ display: 'block' }}>
                    <div className='content_main_div'>{files.name}</div>
                    <div className='image_div'>
                        {Math.round(files.size / 100) / 10 > 1000
                            ? `${(Math.round(files.size / 100) / 10000).toFixed(1)} mb`
                            : `${(Math.round(files.size / 100) / 10).toFixed(1)} kb`}
                    </div>
                </div>
            </div>
            <div className='remove_image_div'>
                <IconButton onClick={() => handleRemoveFile(files)} disabled={props.disabled}>
                    <Icon icon='tabler:x' fontSize={20} />
                </IconButton>
            </div>
        </div>
    )

    return (
        <InputFieldWrapper>
            <FileUploadWapper>
                <Fragment>
                    {files ? (
                        <Box
                            sx={{
                                height: 200,
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                position: 'relative',
                                overflow: 'hidden',
                                padding: 4,
                                border: "2px dashed lightgrey",
                                borderRadius: 1,
                                cursor: "pointer"
                                , ...(props.sx || {})
                            }}
                            onMouseEnter={() => setHover(true)}
                            onMouseLeave={() => setHover(false)}
                        >
                            <img
                                src={(files as any).path === undefined ? `${imagePath}` : URL.createObjectURL(files)}
                                alt={files.name}
                                style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                            />
                            {hover && (
                                <Box sx={{
                                    position: 'absolute',
                                    width: '100%',
                                    height: '100%',
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    zIndex: 100,
                                    background: 'rgba(0, 0, 0, 0.1)',
                                }}>
                                    <IconButton
                                        sx={{
                                            background: 'rgba(0, 0, 0, 0.5)',
                                            color: 'white',
                                            '&:hover': { background: 'rgba(0, 0, 0, 0.7)' },
                                        }}
                                        onClick={() => handleRemoveFile(files)}
                                    >
                                        <CloseIcon />
                                    </IconButton>
                                </Box>
                            )}
                        </Box>
                    ) : (
                        <div {...getRootProps({ className: error ? 'image-error-border' : 'dropzone' })} style={{ height: 180 }} >
                            <input {...getInputProps()} />
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <Image src="/images/svg/upload-icon.svg" height={60} alt="upload" width={60} />
                                <Typography sx={{ fontWeight: 700, color: 'black', mt: 1 }}>
                                    Drag & drop files or{' '}
                                    <Typography component="span" sx={{ color: 'blue', cursor: 'pointer', textDecoration: 'underline' }}>
                                        Browse
                                    </Typography>
                                </Typography>
                            </Box>
                        </div>
                    )}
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
                    {error !== '' && <FormHelperText sx={{ color: 'error.main', mt: '10px', ml: '14px', mr: '14px' }}>{error}</FormHelperText>}
                </Fragment>
            </FileUploadWapper>
        </InputFieldWrapper>

    )
}

export default SingleImageUpload

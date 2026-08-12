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
import { IMAGE_FIELD_REQUIRED } from 'src/AppConstants'
import { FormHelperText, ListItem } from '@mui/material'

import Image from 'next/image'
import CloseIcon from '@mui/icons-material/Close';
import { getWebSetting } from 'src/utils/helper'
import FileUploadWapper from '../../styles/file-upload'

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

    const isDisabled = props.disabled

    // ** Const
    let imagePath = `${webSetting?.image_base_url}${props.imageFile}`

    // ** Hooks
    const { getRootProps, getInputProps } = useDropzone({
        noClick: isDisabled,
        noKeyboard: isDisabled,
        maxSize: 10000000,
        accept: {
            'application/json': ['.json', '.vjson'],
            'model/gltf-binary': ['.glb'],
            'application/x-dmat': ['.dmat'],
            'application/x-pmat': ['.pmat'],
        },
        multiple: false,
        disabled: props?.disabled ? props?.disabled : false,
        onDrop: (acceptedFiles: File[]) => {
            setFiles(
                Object.assign(acceptedFiles[0], {
                    preview: URL.createObjectURL(acceptedFiles[0])
                })
            )
            if (props.onDrop) {
                props.onDrop(acceptedFiles[0])
            }
        },
        onDropRejected: () => {
            setError('Only .json, .vjson, and .glb files under 10MB are allowed.')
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

    const handleRemoveFile = (file: FileProp) => {
        props.setImageShow(null)
        imagePath = ''
        setFiles(null)
        if (props.required) {
            setError(`Please Upload ${props.errorLabel || 'Image'}`)
        }
        if (props.onDrop) {
            props.onDrop(null)
        }
    }

    const renderFilePreview = (file: FileProp) => (
        <Icon icon='tabler:file-description' />
    )

    const renderFile = (file: FileProp) => (
        <ListItem key={file.name} sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Box display="flex" alignItems="center" gap={2}>
                {renderFilePreview(file)}
                <Box>
                    <Typography>{file.name}</Typography>
                    <Typography variant="caption">
                        {(file.size / 1024).toFixed(2)} KB
                    </Typography>
                </Box>
            </Box>
            <IconButton onClick={() => handleRemoveFile(file)} disabled={props.disabled}>
                <Icon icon='tabler:x' />
            </IconButton>
        </ListItem>
    )

    return (
        <FileUploadWapper>
            <Fragment >
                <div {...getRootProps({ className: 'dropzone' })}>
                    <input {...getInputProps()} />
                    <Box sx={{ textAlign: 'center' }}>
                        <Icon icon='tabler:file-upload' width={60} />
                        <Typography>Drop .json, .vjson, or .glb file here or click to upload.</Typography>
                    </Box>
                </div>
                {files && (
                    <Fragment>
                        <List>{renderFile(files)}</List>
                    </Fragment>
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
    )
}

export default SingleImageUpload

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
import { useDropzone } from 'react-dropzone'

// ** Styles & Services
import FileUploadWapper from '../../styles/file-upload'
import DeleteDataModel from 'src/customComponents/delete-model'
import { DELETE_FONT, DELETE_FONT_FILES } from 'src/services/AdminServices'
import WebButton from 'src/componets/Button'
import { COLORS } from 'src/AppConstants'
import { errorMessage, getWebSetting } from 'src/utils/helper'

interface FileProp {
    name: string
    type: string
    size: number
    id:number
}
const TccFontFileUpload = (props: any) => {
    
    // ---- Constants ----
    const webSetting = getWebSetting();

    const [files, setFiles] = useState<File[]>([])
    const [error, setError] = useState<any>()
    const [fontIdMap, setFontIdMap] = useState<{ id: any; files: File; font_type: string }[]>([])
    const [showModel, setShowModel] = useState(false)
    const [removeFont, setRemoveFont] = useState<{ font_type: string; id: number } | null>(null)
    const [fileToDelete, setFileToDelete] = useState<any>(null)
    const [removeAll, setRemoveAll] = useState(false)
    const [fileToDeleteIndex, setFileToDeleteIndex] = useState<number | null>(null);


    const newFontArray: any[] = []
    const acceptedFonts = {
        'font/*': ['.ttf', '.otf', '.woff', '.woff2', '.eot']
    }
    const createFontFile = async (fileData: any[]) => {
        let newFontIdMap = [...fontIdMap];
        for (const row of fileData) {
            const url = webSetting?.image_base_url + (row?.file_path || row?.font_path);
            const response = await fetch(url, { mode: 'no-cors' });
            const blob = await response.blob();
            const extension = row?.file_path || row?.font_path;
            const metadata = {
                type: extension.endsWith('.ttf')
                    ? 'font/ttf'
                    : extension.endsWith('.otf')
                        ? 'font/otf'
                        : extension.endsWith('.woff2')
                            ? 'font/woff2'
                            : extension.endsWith('.woff')
                                ? 'font/woff'
                                : 'application/octet-stream'
            };
            const fontFile:any = new File([blob], extension, metadata);
            fontFile.id = row?.id;
            fontFile.font_type = row?.font_type;
            newFontArray.push(fontFile);
        }
        setFontIdMap(newFontArray);

        props?.handleFileChange(newFontArray)
        setFiles(newFontArray)
    }

    useEffect(() => {
        if (props.error) {
            setError(props.error)
        }
    }, [props])

    useEffect(() => {
        if (props.imageFile) {
            createFontFile(props.imageFile)
            setError(undefined)
        }
    }, [props.imageFile])

    const handleRemoveAllFiles = () => {
        if (props.font_type) {
            setRemoveAll(true)
            setShowModel(true)
        }
    }

    useEffect(() => {
        if (props.onClick === '0') {
            handleRemoveAllFiles()
        } else if (props.onClick === '1') {
            setFiles([])
            props.onRemoveData?.('0')
        }
    }, [props.onClick])

    const { getRootProps, getInputProps } = useDropzone({
        noClick: props.disabled,
        maxSize: 5000000,
        accept: props.accept ?? acceptedFonts,
        onDrop: (acceptedFiles: File[]) => {
            setError(undefined)
            setFiles(prev => [
                ...prev,
                ...acceptedFiles.map(file =>
                    Object.assign(file, { preview: URL.createObjectURL(file) })
                )
            ])
            props.onDrop?.([...files, ...acceptedFiles])
        },
        onDropRejected: data => {
            setError(data[0]?.errors[0]?.message?.replace('5000000 bytes', '5MB'))
        }
    })

    const handleRemoveFile = (file: FileProp, index: number) => {
        let found :any ;
        if (file?.id !== undefined) {
            found = files?.find((i:any) => i?.id === file?.id);
        } else {
            found = files[index];
        }
        if (found) {
            setRemoveFont({ font_type: found?.font_type, id: found?.id });
            setFileToDelete(found);
            setShowModel(true);
            setFileToDeleteIndex(index);
        }
    }

    const confirmDelete = async () => {
        if (removeAll) {
            if (Array.isArray(props.imageFile)) {
                for (let i = 0; i < props.imageFile?.length; i++) {
                    const fileObj = props.imageFile[i];
                    await deleteFontApi(fileObj.font_type, fileObj.id);
                }
            } 
            setRemoveAll(false);
            setFiles([]);
            props.onDrop?.();
            if (props.required) {
                setError(props.requiredMessage ? props.requiredMessage : 'Please Upload Image');
            }
            setShowModel(false);
        }
        if (removeFont && !removeAll) {
            let filtered;
            if (fileToDelete?.id !== undefined) {
                await deleteFontApi(removeFont.font_type, removeFont.id);
                filtered = files.filter((i: any) => i?.id !== fileToDelete.id);
            } else if (fileToDeleteIndex !== null) {
                filtered = files.filter((_, idx) => idx !== fileToDeleteIndex);
            } else {
                filtered = files.filter((i: any) => i?.name !== fileToDelete?.name);
            }
            setRemoveFont(null);
            setFiles(filtered);
            setFileToDeleteIndex(null);
            props?.handleRemoveFileChange?.(filtered);
        }
        setShowModel(false)
    }

    const deleteFontApi = async (font_type: string, id: number) => {
        try {
            const res = await DELETE_FONT(font_type, id)
            if (res.code === 200 || res.code === '200') {
                props?.apiCall(true)
                toast.success(res.message)
            }
        } catch (error: any) {
            toast.error(error?.data?.message)
        }
    }

    const deleteAllFontApi = async (font_type: string) => {
        try {
            const res = await DELETE_FONT_FILES(font_type)
            if (res.code === 200 || res.code === '200') {
                props?.apiCall(true)
                toast.success(res.message)
            } else {
                toast.error(errorMessage(res))
            }
        } catch (error: any) {
            toast.error(error?.data?.message)
        }
    }

    const renderFileIcon = (file: FileProp) => {
        return <Icon icon='tabler:typography' width={38} height={38} />
    }

    const fileList = files.map((file:any, index:number) => (
    <div className='image_main_div' key={file?.id ? `${file.id}-${file.name}` : file?.name}>
            <div className='image_inner_div'>
                <div className='image_div'>{renderFileIcon(file)}</div>
                <div>
                    <div className='content_main_div'>
                        {file?.name?.length > 20 ? file?.name.slice(0, 20) + '...' : file?.name}
                    </div>                    <div className='image_div'>
                        {file?.size > 0 &&
                            (Math.round(file?.size / 100) / 10 > 1000
                                ? `${(Math.round(file?.size / 100) / 10000).toFixed(1)} mb`
                                : `${(Math.round(file?.size / 100) / 10).toFixed(1)} kb`)}
                    </div>
                </div>
            </div>
            <div className='remove_image_div'>
                <IconButton onClick={() => handleRemoveFile(file, index)}>
                    <Icon icon='tabler:x' fontSize={20} />
                </IconButton>
            </div>
        </div>
    ))

    return (
        <FileUploadWapper>
            <Fragment>
                <div {...getRootProps({ className: error ? 'image-error-border' : 'dropzone' })}>
                    <input {...getInputProps()} />
                    <Box sx={{ display: 'flex', textAlign: 'center', alignItems: 'center', flexDirection: 'column' }}>
                        <Icon icon='tabler:file-upload' width={60} />
                        <Typography sx={{ mb: 2.5 }}>Drop font files here or click to upload</Typography>
                    </Box>
                </div>

                {error && (
                    <Typography sx={{ color: 'error.main', mt: '10px', ml: '14px', mr: '14px' }}>{error}</Typography>
                )}

                {files.length > 0 && (
                    <>
                        <List>{fileList}</List>
                        <Box sx={{display:'flex', justifyContent:'right', mt:2}}>
                            <WebButton
                                fontColor={COLORS.red}
                                color='error'
                                variant='outlined'
                                disabled={props.disabled}
                                onClick={handleRemoveAllFiles}
                            >
                                Remove All
                            </WebButton>
                        </Box>
                    </>
                )}
            </Fragment>
            <DeleteDataModel showModel={showModel} toggle={setShowModel} onClick={confirmDelete} />
        </FileUploadWapper>
    )
}

export default TccFontFileUpload

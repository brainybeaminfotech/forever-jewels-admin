import { Box, Card, IconButton, Skeleton, Table, TableBody, TableCell, TableHead, TableRow, Typography } from "@mui/material";
import React, { useEffect, useState } from "react";
import { Icon } from '@iconify/react'
import { DELETE_CONFIG_FILE, GET_COMMON_CONFIG, POST_COMMON_CONFIG } from "src/services/AdminServices";
import toast from "react-hot-toast";
import { appErrors } from "src/AppConstants";
import NewDeleteIcon from "src/componets/Icons/NewDelete";
import DownloadIcon from "src/componets/Icons/DownloadIcon";
import DeleteDataModel from "src/customComponents/delete-model";
import ConfigUploadDialog from "src/customComponents/ConfigFilepopup";
import WebButton from "src/componets/Button";
import { COLORS } from "src/componets/consts";
import { getWebSetting } from "src/utils/helper";
import NewEditIcon from "src/componets/Icons/NewEditIcon";
import TccDataTable from "src/customComponents/data-table/table";
import { CircularProgress } from '@mui/material';
import { downloadFile } from "webgi";
import { createPagination } from "src/utils/sharedFunction";
import { ICommonPagination } from "src/data/interface";
import BackButton from "src/@core/components/backButton";
import { useRouter } from "next/router";
import GetPermissions from "src/services/GetPermissions";
import { usePermissions } from "src/customComponents/IsDisabled";

const ConfigratorCommon = () => {
    // ---- Constants ----
    const webSetting = getWebSetting();
    const [result, setResult] = useState([])
    const [showModel, setShowModel] = useState(false)
    const [IsOpen, setIsOpen] = useState(false)
    const [showErrors, setShowErrors] = useState(false)
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [editFile, setEditFile] = useState(null)
    const [loading, setLoading] = useState(false)
    const [dataLoading, setDataLoading] = useState(true)
    const [editId, setEditId] = useState(0)
    const [pagination, setPagination] = useState({ ...createPagination() })
    const [configKey, setConfigKey] = useState('')
    const [fileId, setFileId] = useState(0)
    const router = useRouter()
    const currentpath = router.pathname
    const permissions = GetPermissions(currentpath)
    const { isDisabledAdd } = usePermissions(currentpath)

    // get api
    const getConfigurator = async (mbPagination: ICommonPagination) => {
        try {
            const response = await GET_COMMON_CONFIG(mbPagination);
            if (response.code == 200 || response.code === "200") {
                setResult(response?.data?.result)
                setPagination(response?.data?.pagination)

            }
            else {
                return toast.error(response?.data?.message)
            }
        } catch (error: any) {
            return toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
        finally {
            setDataLoading(false)
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {

        setShowErrors(true)

        e.preventDefault();

        if (editId && editFile) {
            if (!editFile || !configKey) {
                return;
            }
        } else {
            if (!selectedFile || !configKey) {
                return;
            }
        }

        const formData = new FormData();
        formData.append('configurator_files[0][id]', editId.toString());
        formData.append('configurator_files[0][key]', configKey);
        formData.append('configurator_files[0][file]', selectedFile as any);
        try {
            setLoading(true)
            const response = await POST_COMMON_CONFIG(formData);

            if (response.code === 200 || response.code === '200') {
                toast.success(response?.message);
                setIsOpen(false);
                setEditFile(null);
                setEditId(0);
                setConfigKey('');
                setSelectedFile(null);
                setShowErrors(false)
                getConfigurator(pagination)
            } else {
                toast.error(response?.message || 'Upload failed');
            }
        } catch (error: any) {
            toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
        finally {
            setLoading(false)
        }
    };
    const handleDownload = async (filePath: string) => {
        const fileUrl = `${webSetting?.image_base_url}${filePath}`;
        const fileName = filePath.split('/').pop() || 'file.json';

        try {
            const response = await fetch(fileUrl);
            if (!response.ok) throw new Error('Failed to fetch file');

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);

            const link = document.createElement('a');
            link.href = url;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);


            window.URL.revokeObjectURL(url);
        } catch (error: any) {
            toast.error('Download failed:');
        }
    };

    const handleEdit = (row: any) => {
        setConfigKey(row?.key)
        setEditId(row?.id)
        setEditFile(row?.file_path)
        setIsOpen(true)
    }

    const handleDelete = (row: any) => {
        setFileId(row?.id)
        setShowModel(true)
    }
    const handleDownloadClick = (row: any) => {
        handleDownload(row?.file_path)
    }
    const DeleteApi = async (id: number) => {
        try {
            const response = await DELETE_CONFIG_FILE(id);
            if (response.code === 200 || response.code === '200') {
                toast.success(response?.message);
                getConfigurator(pagination);
                setShowModel(false);
            } else {
                toast.error(response?.message);
            }
        } catch (error) {
            toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    };
    const column = [
        {
            width: 100,
            headerName: 'Action',
            field: 'action',
            edit: "edit",
            editOnClick: handleEdit,
            deletedOnClick: handleDelete,
            nameAction: permissions,
            deleted: 'deleted',
            download: 'download',
            downloadOnClick: handleDownloadClick,


        },
        {
            width: 450,
            value: 'file_path',
            headerName: 'name',
            field: 'file_path',
            text: 'text',
            sortable: false

        }, {
            width: 180,
            value: 'key',
            headerName: 'Config Key',
            field: 'company_key',
            text: 'text',
            sortable: false


        },
        {
            width: 180,
            value: 'uploader',
            headerName: 'uploader',
            field: 'username',
            text: 'text',
            sortable: false
        },
        {
            width: 180,
            value: 'upload_date',
            headerName: 'upload date',
            field: 'created_user',
            date: 'date',
            sortable: false
        },




    ]
    const handleChangePerPageRows = (perPageRows: any) => {
        getConfigurator({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
    }


    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
                <Typography variant='h1' className='MuiCardHeader-title' sx={{ mt: '1rem' }}>
                    Common    Configurator                 </Typography>
            </Box>

            <Box display="flex" justifyContent="flex-end" mb={4}>
                <WebButton
                    disabled={isDisabledAdd}
                    variant="contained"
                    startIcon={<Icon icon="tabler:plus" />}
                    fontColor={COLORS.white}
                    onClick={() => { setIsOpen(true) }}>
                    Add File
                </WebButton>
            </Box>

            <Card>

                <TccDataTable
                    column={column}
                    rows={result}
                    isLoading={dataLoading}
                    pageSize={parseInt(pagination.per_page_rows.toString())}
                    onPageChange={handleChangePerPageRows}
                    rowCount={pagination.total_items}
                    page={pagination.current_page - 1}
                    iconTitle='file'
                />
            </Card>

            <DeleteDataModel
                showModel={showModel}
                toggle={(show: any) => setShowModel(show)}
                onClick={() => DeleteApi(fileId)}
            />
            <ConfigUploadDialog
                open={IsOpen}
                onClose={() => { setIsOpen(false), setShowErrors(false), setConfigKey(''), setSelectedFile(null), setEditFile(null) }}
                onSubmit={handleSubmit}
                configKey={configKey}
                onChange={(e: any) => {
                    setSelectedFile(e);
                    setEditFile(null);
                }}
                setConfigKey={setConfigKey}
                selectedFile={selectedFile}
                editFile={editFile}
                showErrors={showErrors}
                loading={loading}
            />

        </Box>
    )

}
export default ConfigratorCommon
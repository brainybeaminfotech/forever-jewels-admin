import {
    Box,
    Typography,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    IconButton,
    Card,
} from '@mui/material';
import React, { useEffect, useState } from "react";
import { useRouter } from 'next/router';
import { toast } from 'react-hot-toast';
import { ADD_CONFIG_FILE, DELETE_CONFIG_FILE, GET_CONFIGURATOR_SETTINGS } from 'src/services/AdminServices';
import { appErrors } from 'src/AppConstants';
import NewDeleteIcon from 'src/componets/Icons/NewDelete';
import DownloadIcon from 'src/componets/Icons/DownloadIcon';
import DeleteDataModel from 'src/customComponents/delete-model';
import { DATEPICKER_DATE_FORMAT } from 'src/AppConfig';
import ConfigUploadDialog from 'src/customComponents/ConfigFilepopup';
import WebButton from 'src/componets/Button';
import { COLORS } from 'src/componets/consts';
import { Icon } from '@iconify/react';
import moment from 'moment';
import { getWebSetting } from 'src/utils/helper';
import NewEditIcon from 'src/componets/Icons/NewEditIcon';
import AddNewFileIcon from 'src/componets/Icons/AddNewFileIcon';
import { H5Bold, H6 } from 'src/componets/typography';
import Skeleton from '@mui/material/Skeleton';
import TccDataTable from 'src/customComponents/data-table/table';
import BackButton from 'src/@core/components/backButton';
import { createPagination } from 'src/utils/sharedFunction';
import { ICommonPagination } from 'src/data/interface';
import { usePermissions } from 'src/customComponents/IsDisabled';
import GetPermissions from 'src/services/GetPermissions';
const ConfiguratorDetails = () => {
    // ---- Constants ----
    const webSetting = getWebSetting();

    const router = useRouter();
    const { id }: any = router.query;
    const { isDisabledAdd, isDisabledEdit, isDisabledDel } = router.query;
    const [result, setResult] = useState([]);
    const [showModel, setShowModel] = useState(false);
    const [fileId, setFileId] = useState(0);
    const [configKey, setConfigKey] = useState('')
    const [editFile, setEditFile] = useState(null)
    const [deleteFile, setDeleteFile] = useState(null)
    const [editId, setEditId] = useState(0)
    const [deleteId, setDeleteId] = useState(0)
    const [IsOpen, setIsOpen] = useState(false)
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false)
    const [showErrors, setShowErrors] = useState(false)
    const [dataLoading, setDataLoading] = useState(true)
    const [pagination, setPagination] = useState({ ...createPagination() })
    const permission: string[] = []
    const isAddDisabled = isDisabledAdd === "true"
    if (isDisabledAdd === "true") permission.push("isDisabledAdd");
    if (isDisabledEdit === "true") permission.push("isDisabledEdit");
    if (isDisabledDel === "true") permission.push("isDisabledDel");
    const GetConfiguratorSetting = async (mbPagination: ICommonPagination) => {
        if (!id) return;

        setDataLoading(true);
        try {
            const response = await GET_CONFIGURATOR_SETTINGS(mbPagination, id);
            if (response.code === 200 || response.code === "200") {
                setResult(response.data.result);
                setPagination(response.data.pagination);
            }
        } catch (error: any) {
            toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        } finally {
            setDataLoading(false);
        }
    };


    useEffect(() => {
        if (router.isReady && id) {
            GetConfiguratorSetting(pagination);
        }
    }, [router.isReady, id]);



    const DeleteApi = async (id: number) => {
        try {
            const response = await DELETE_CONFIG_FILE(id);
            if (response.code === 200 || response.code === '200') {
                toast.success(response?.message);
                GetConfiguratorSetting(pagination);
                setShowModel(false);
            } else {
                toast.error(response?.message);
            }
        } catch (error) {
            toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN);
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
        formData.append('config_id', id);
        formData.append('configurator_files[0][key]', configKey);
        formData.append('configurator_files[0][file]', selectedFile as any);
        formData.append('configurator_files[0][id]', editId.toString());
        try {
            setLoading(true)
            const response = await ADD_CONFIG_FILE(formData);
            if (response.code === 200 || response.code === '200') {
                toast.success(response?.message);
                setIsOpen(false);
                setConfigKey('');
                setSelectedFile(null);
                setShowErrors(false)
                setEditFile(null);
                setEditId(0);
                GetConfiguratorSetting(pagination);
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

    const handleEdit = (row: any) => {
        setConfigKey(row?.key)
        setEditId(row?.id)
        setEditFile(row?.file_path)
        setIsOpen(true)
    }
    const handleDelete = (row: any) => {
        setConfigKey(row?.key)
        setDeleteId(row?.id)
        setDeleteFile(row?.file_path)
        setShowModel(true)
    }
    const handlesDownload = (row: any) => {
        handleDownload(row?.file_path)

    }
    const column = [
        {
            width: 100,
            headerName: 'Action',
            field: 'action',
            edit: "edit",
            editOnClick: handleEdit,
            deletedOnClick: handleDelete,
            permission: permission,
            deleted: 'deleted',
            download: 'download',
            downloadOnClick: handlesDownload,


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
            value: 'created_username',
            headerName: 'uploader',
            field: 'created_username',
            text: 'text',
            sortable: false
        },
        {
            width: 180,
            value: 'created_date',
            headerName: 'upload date',
            field: 'created_user',
            date: 'date',
            sortable: false
        },







    ]
    const handleBackButton = () => {
        router.push('/super-admin/configurator-management')
    }
    const handleChangePerPageRows = (perPageRows: any) => {
        GetConfiguratorSetting({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
    }

    return (
        <Box>
            <BackButton onClick={handleBackButton} />
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
                <Typography variant='h1' className='MuiCardHeader-title' sx={{ mt: '1rem' }}>
                    Configurator Details                </Typography>
            </Box>

            <Box display="flex" justifyContent="flex-end" mb={4}>

                <WebButton
                    disabled={isAddDisabled}
                    variant="contained"
                    startIcon={<Icon icon="tabler:plus" />}
                    fontColor={COLORS.white}
                    onClick={() => { setIsOpen(true) }}>
                    Add File
                </WebButton>
            </Box>

            <Card>

                <TccDataTable
                    pageSize={parseInt(pagination.per_page_rows.toString())}
                    onPageChange={handleChangePerPageRows}
                    isLoading={dataLoading}
                    column={column}
                    rows={result}
                    rowCount={pagination.total_items}
                    page={pagination.current_page - 1}
                    iconTitle="file"
                />
            </Card>



            <DeleteDataModel
                showModel={showModel}
                toggle={(show: any) => setShowModel(show)}
                onClick={() => DeleteApi(deleteId)}
            />
            <ConfigUploadDialog
                open={IsOpen}
                onClose={() => { setIsOpen(false), setShowErrors(false), setConfigKey(''), setSelectedFile(null), setEditFile(null), setEditId(0) }}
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

        </Box >
    );
};

export default ConfiguratorDetails;
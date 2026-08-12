import { Box, Card, Grid, IconButton, Switch, Tooltip, Typography } from "@mui/material";
import React, { useEffect, useState } from "react";
import { Icon } from '@iconify/react'
import AddConfigrator from "src/customComponents/AddConfigrator";
import { DELETE_CONFIGURATOR, EDIT_CONFIGURATOR, GET_CONFIGURATOR, POST_CONFIGURATOR, STATUS_CLIENT_CONFIGURATOR } from "src/services/AdminServices";
import toast from "react-hot-toast";
import { appErrors } from "src/AppConstants";
import Router, { useRouter } from 'next/router'
import WebButton from "src/componets/Button";
import { COLORS } from "src/componets/consts";
import DeleteDataModel from "src/customComponents/delete-model";
import { getWebSetting } from "src/utils/helper";
import { usePermissions } from "src/customComponents/IsDisabled";

const ConfigratorManagement = () => {
    // ---- Constants ----
    const webSetting = getWebSetting();

    const [open, setOpen] = useState(false)
    const [result, setResult] = useState([])
    const [editData, setEditData] = useState<any>()
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
    const [hoverCard, setHoverCard] = useState<number | null>(null)
    const [ConfigCardid, setConfigCardId] = useState<number>(0)
    const [showModel, setShowModel] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [isAdd, setIsAdd] = useState(false)
    const router = useRouter()
    const currentpath = router.pathname
    const { isDisabledAdd, isDisabledEdit, isDisabledDel } = usePermissions(currentpath)

    // post api
    const handleSave = async (payload: any) => {
        setIsLoading(true)
        try {
            let response;
            if (editData) {
                response = await EDIT_CONFIGURATOR(editData?.id, payload)
            } else {
                response = await POST_CONFIGURATOR(payload)
            }

            if (response.code === 200 || response.code === '200') {
                setIsLoading(false)
                setOpen(false)
                setEditData(null)
                toast.success(response.message)
                getConfigurator()
                if(!editData?.id){
                    Router.push({
                        pathname: "/super-admin/configurator-management/configurator-details",
                        query: { id: response?.data?.id }
                    });
                }
            }
            else {
                setIsLoading(false)

                return toast.error(response.data.message)
            }
        } catch (error: any) {
            setIsLoading(false)

            return toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);

        }
    };

    const editStatusForClient = async (id: string) => {
        try {
            const data = await STATUS_CLIENT_CONFIGURATOR(id)
            if (data.code === 200 || data.code === "200") {
                toast.success(data.message)
                getConfigurator()
            } else {
                return toast.error(data.data.message)
            }
        } catch (error: any) {
            return toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    }

    // get api
    const getConfigurator = async () => {
        try {
            const response = await GET_CONFIGURATOR();
            if (response.code == 200 || response.code === "200") {
                setResult(response?.data.result)
            }
            else {
                return toast.error(response?.data?.message)
            }
        } catch (error: any) {
            return toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }
    };
    useEffect(() => {
        getConfigurator()
    }, [])
    const viewOnClickHandler = (id: any) => {
        Router.push({
            pathname: "/super-admin/configurator-management/configurator-details",
            query: { id: id, isDisabledAdd: isDisabledAdd, isDisabledDel: isDisabledDel, isDisabledEdit: isDisabledEdit }
        });
    };
    const deleteApi = async () => {
        try {
            const response = await DELETE_CONFIGURATOR(ConfigCardid)
            if (response.code === 200 || response.code === '200') {
                toast.success(response?.message)
                getConfigurator()
                setShowModel(false)
            }
            else {
                toast.success(response?.message)
            }
        } catch (error: any) {
            return toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)

        }

    }

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 4 }}>
                <Typography variant='h1' className='MuiCardHeader-title' sx={{ mt: '1rem' }}>Configurator Management</Typography>
            </Box>

            <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                <WebButton
                    disabled={isDisabledAdd}
                    variant="contained"
                    fontColor={COLORS.white}
                    startIcon={<Icon icon='tabler:plus' />}
                    onClick={() => { setOpen(!open), setIsAdd(true) }}>
                    Add Configurator
                </WebButton>
            </Box>

            <AddConfigrator
                disabled={isAdd ? isDisabledAdd : isDisabledEdit}
                open={open}
                initialData={editData}
                onClose={() => {
                    setOpen(!open)
                    setEditData(null)
                }}
                isLoading={isLoading}
                onSave={handleSave} />
            <Grid container spacing={6} mt={4}>
                {result.map((item: any, index: number) => (
                    <Grid item xs={12} sm={6} md={4} key={index}>
                        <Box>
                            <Card
                                sx={{
                                    height: '100%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    cursor: 'pointer',
                                    overflow: 'hidden',
                                    borderRadius: 1,
                                    position: 'relative'

                                }}
                                onMouseOver={() => setHoverCard(item.id)}
                                onMouseOut={() => setHoverCard(null)}
                                onClick={() => viewOnClickHandler(item.id)}
                            >

                                <Box sx={{ position: 'absolute', right: hoverCard === item.id ? 0 : '-50px', top: hoverCard === item.id ? 0 : '-50px', transition: 'all 0.4s ease-in-out' }}>
                                    <Box sx={{ position: 'relative' }} onMouseOver={() => setHoveredIndex(index)} onMouseOut={() => setHoveredIndex(null)}>
                                        <IconButton
                                            onClick={(e) => { e.stopPropagation() }}
                                            sx={{
                                                position: 'absolute',
                                                top: '10px',
                                                right: hoveredIndex === index ? '110px' : '10px',
                                                backgroundColor: '#f2f2f2',
                                                border: 'none',
                                                borderRadius: '50%',
                                                width: '44px',
                                                zIndex: 10,
                                                height: '44px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                cursor: 'pointer',
                                                boxShadow: '0 4px 8px rgba(0,0,0,0.15)',
                                                transition: 'all 0.4s ease, background-color 0.3s, transform 0.3s',
                                                '&:hover': {
                                                    backgroundColor: '#e0e0e0',
                                                    transform: 'scale(1.05)',
                                                },
                                            }}
                                        >
                                            <Tooltip title="Status of client">
                                                <Switch disabled={isDisabledEdit} checked={item.is_selected} onChange={(e) => {
                                                    const selected = result?.filter((res: any) => res.is_selected === true);

                                                    let selectedClient: any[] = []

                                                    if (selected.length > 0) {
                                                        selected?.map((res: any) => {
                                                            selectedClient.push(res.id)
                                                        })
                                                    }
                                                    if (e.target.checked === true) {
                                                        selectedClient.push(item.id)
                                                    } else {
                                                        selectedClient = selectedClient?.filter((res: any) => res !== item.id)
                                                    }

                                                    if (selectedClient.length > 0) {
                                                        editStatusForClient(selectedClient.join(','))
                                                    }
                                                }} />
                                            </Tooltip>
                                        </IconButton>
                                        {/* <IconButton
                                            onClick={(e) => { e.stopPropagation() }}
                                            sx={{
                                                position: 'absolute',
                                                top: '10px',
                                                right: hoveredIndex === index ? '110px' : '10px',
                                                backgroundColor: '#f2f2f2',
                                                border: 'none',
                                                borderRadius: '50%',
                                                width: '44px',
                                                zIndex: 10,
                                                height: '44px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                cursor: 'pointer',
                                                boxShadow: '0 4px 8px rgba(0,0,0,0.15)',
                                                transition: 'all 0.4s ease, background-color 0.3s, transform 0.3s',
                                                '&:hover': {
                                                    backgroundColor: '#e0e0e0',
                                                    transform: 'scale(1.05)',
                                                },
                                            }}
                                        >
                                            <Tooltip title="Status of configurator">
                                                <Switch checked={item.is_active === "1"} />
                                            </Tooltip>
                                        </IconButton> */}
                                        <IconButton

                                            onClick={(e) => { e.stopPropagation(), setConfigCardId(item.id); setShowModel(true) }}
                                            sx={{
                                                position: 'absolute',
                                                top: '10px',
                                                right: hoveredIndex === index ? '60px' : '10px',
                                                backgroundColor: '#f2f2f2',
                                                border: 'none',
                                                borderRadius: '50%',
                                                width: '44px',
                                                zIndex: 10,
                                                height: '44px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                cursor: 'pointer',
                                                boxShadow: '0 4px 8px rgba(0,0,0,0.15)',
                                                transition: 'all 0.4s ease, background-color 0.3s, transform 0.3s',
                                                '&:hover': {
                                                    backgroundColor: '#e0e0e0',
                                                    transform: 'scale(1.05)',
                                                },
                                            }}
                                        >
                                            <Icon icon='tabler:trash' fontSize='1.3rem' color='#B00101' />
                                        </IconButton>
                                        <IconButton
                                            onClick={(e) => { e.stopPropagation(), setEditData(item); setOpen(true), setIsAdd(false) }}
                                            sx={{
                                                position: 'absolute',
                                                top: '10px',
                                                right: '10px',
                                                backgroundColor: '#f2f2f2',
                                                border: 'none',
                                                borderRadius: '50%',
                                                width: '44px',
                                                zIndex: 10,
                                                height: '44px',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                cursor: 'pointer',
                                                boxShadow: '0 4px 8px rgba(0,0,0,0.15)',
                                                transition: 'all 0.4s ease, background-color 0.3s, transform 0.3s',
                                                '&:hover': {
                                                    backgroundColor: '#e0e0e0',
                                                    transform: 'scale(1.05)',
                                                },
                                            }}
                                        >
                                            <Box sx={{ fontSize: '1.3rem' }}>✏️</Box>
                                        </IconButton>
                                    </Box>
                                </Box>
                                <img
                                    src={`${webSetting?.image_base_url}${item.image_path}`}
                                    alt={`Configurator ${index + 1}`}
                                    style={{
                                        height: 400,
                                        width: '100%',
                                        objectFit: 'cover'
                                    }}
                                />
                            </Card>
                            <Typography
                                sx={{
                                    textAlign: 'center',
                                    mt: 4,
                                    fontSize: '16px',
                                    color: '#161616'
                                }}
                            >
                                {item.name}
                            </Typography>
                        </Box>
                    </Grid >
                ))}
            </Grid >
            <DeleteDataModel disabled={isDisabledDel} showModel={showModel} toggle={(show: any) => setShowModel(show)} onClick={deleteApi} />
        </Box >
    )

}
export default ConfigratorManagement
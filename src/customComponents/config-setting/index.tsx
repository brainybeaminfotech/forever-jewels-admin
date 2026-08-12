import { Box, Button, Card, CardContent, CardHeader, Checkbox, Divider, Grid, Radio, Tab, Tabs, TextField, Typography } from "@mui/material"
import { FC, Fragment, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { hexToRGBA } from "src/@core/utils/hex-to-rgba";
import { MENU_SELCTED_ITEM_COLOR } from "src/AppConfig";
import { appErrors, CONFIGURATOR_MANAGE_KEY, DEFAULT_STATUS_CODE_SUCCESS } from "src/AppConstants";
import { Diamond_type, imageMsg } from "src/data/enum";
import { CONFIG_HEAD_IMAGE, EDIT_CONFIG_HEAD_IMAGE, EDIT_CONFIG_MASTER, EDIT_CONFIG_SIDE_SETTING_IMAGE, GET_CONFIG_SIDE_SETTING_IMAGE, GET_MASTER_LIST_DATA, GET_MASTER_LIST_DATA_BRACELET, GET_MASTER_LIST_DATA_ETERNITY, GET_MASTER_LIST_DATA_HLD, GET_MASTER_LIST_DATA_PENDENT, GET_MASTER_LIST_DATA_RING, GET_MASTER_LIST_DATA_SINGLE_DYNAMIC, GET_MASTER_LIST_DATA_THREE_STONE } from "src/services/AdminServices";
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import SingleImageUpload from "../Form-Elements/file-upload/single-image-upload";
import WebButton from "src/componets/Button";
import { COLORS } from "src/componets/consts";
import Earings from "src/componets/Icons/Earings";
import { Label12SemiBold, Label20SemiBold } from "src/componets/typography";
interface PropType {
  configKey: string;
  title: string;
  showMetal?: boolean
  showMetalTone?: boolean
  showMetalKarat?: boolean
  showDiamondShape?: boolean
  showDiamondColorClarity?: boolean
  showStone?: boolean
  showDiamondCut?: boolean
  showSideDiamondCut?: boolean
  showSideSetting?: boolean
  showCarat?: boolean
  showShank?: boolean
  showHead?: boolean
  showSideSettingImage?: any
  showHeadImage?: any
  showSideDiamondColorClarity?: boolean
  showBackMaster?: boolean
  showPushMaster?: boolean
  showHeadSideDiamondColorClarity?: boolean
  showHeadDiamondCut?: boolean
  showStoneType?: boolean
  showSideStoneType?: boolean
}

const ConfigSetting: FC<PropType> = props => {

  const { configKey, title, showCarat = true, showSideDiamondColorClarity = true, showDiamondColorClarity = true, showDiamondCut = true, showSideDiamondCut = true, showDiamondShape = true, showHead = true, showMetal = true, showMetalKarat = true, showMetalTone = true, showShank = true, showSideSetting = true, showStone = true, showSideSettingImage = true, showHeadImage = true, showHeadSideDiamondColorClarity = false, showHeadDiamondCut = false, showBackMaster = false, showPushMaster = false,showStoneType = true, showSideStoneType = true  } = props
  const isThreeStone = configKey === CONFIGURATOR_MANAGE_KEY.ThreeStoneConfigurator
  const diamondType = [
    { id: 1, name: "Center stone" },
    { id: 2, name: "Side stone" },
    ...(isThreeStone ? [{ id: 3, name: "Head stone" }] : []),
  ]
  const configValue = configKey === CONFIGURATOR_MANAGE_KEY.RingConfigurator ? 'is_config' : configKey === CONFIGURATOR_MANAGE_KEY.ThreeStoneConfigurator ? 'is_three_stone' : configKey === CONFIGURATOR_MANAGE_KEY.PendantConfigurator ? 'is_pendant' : configKey === CONFIGURATOR_MANAGE_KEY.EternityBandConfigurator ? 'is_band' : configKey === CONFIGURATOR_MANAGE_KEY.BraceletConfigurator ? 'is_bracelet' : configKey === CONFIGURATOR_MANAGE_KEY.EarringConfigurator ? 'is_earring' : configKey === CONFIGURATOR_MANAGE_KEY.SingleDynamicProduct ? 'is_single' : configKey === CONFIGURATOR_MANAGE_KEY.HLDProducts ? 'is_hld' : 'is_config'

  const getInitialTab = () => {
    if (showMetal) return 1
    if (showMetalTone) return 2
    if (showMetalKarat) return 3
    if (showDiamondShape) return 4
    if (showDiamondColorClarity) return 5
    if (showSideDiamondColorClarity) return 6
    if (showHeadSideDiamondColorClarity) return 7
    if (showStone) return 8
    if (showDiamondCut) return 9
    if (showHeadDiamondCut) return 10
    if (showSideSetting) return 11
    if (showCarat) return 12
    if (showSideSettingImage) return 13
    if (showShank) return 14
    if (showHead) return 15
    if (showHeadImage) return 16
    if (showBackMaster) return 17
    if (showPushMaster) return 18
    if (showStoneType) return 19
    
return 1
  }

  const [isLoader, setIsLoader] = useState(false)

  // constant
  const thStyle: any = { position: "sticky", top: "0%", background: "white", zIndex: "2" }
  const tableBox: any = { overflowY: 'auto', height: "50vh" }

  const [masterData, setMasterData] = useState<any>()
  const isStoneTypeActive = masterData?.stone_type_master?.filter((t:any) => t[configValue] === "1").map((t:any) => t.value) || []

    const getStoneTypeCheckboxDisabled = (value: any) => {
    const activeTypes: number[] = isStoneTypeActive;
    return {
      natural: !activeTypes.includes(1),
      labGrown: !activeTypes.includes(2),
      both: !(activeTypes.includes(1) && activeTypes.includes(2)),
    };
  };
  const disabledCheckboxSx = (isCheckboxDisabled: boolean) => ({
    opacity: isCheckboxDisabled ? 0.5 : 1,
    cursor: isCheckboxDisabled ? 'not-allowed' : 'pointer',
    '&.Mui-disabled': {
      pointerEvents: isCheckboxDisabled ? 'auto' : undefined,
      cursor: isCheckboxDisabled ? 'not-allowed' : undefined,
    },
  });
  const disabledOptionTextStyle = (isCheckboxDisabled: boolean) => ({
    ...thStyle,
    opacity: isCheckboxDisabled ? 0.5 : 1,
    color: isCheckboxDisabled ? '#9e9e9e' : undefined,
    cursor: isCheckboxDisabled ? 'not-allowed' : 'default',
  });
  const [selectedBtn, setSelectedBtn] = useState<number>(getInitialTab);
  const [sideSettingData, setSideSettingData] = useState<any>([
    {
      id: 0,
      name: '',
      image: '',
      image_path: '',
      image_delete: '0',
    }
  ])
  const [imageShow, setImageShow] = useState(null)
  const [loader, setLoader] = useState(false)
  const [sideSettingErrors, setSideSettingErrors] = useState<Set<number>>(new Set())
   const [headImageUpload, setHeadImageUpload] = useState<any>([
    {
      id: 0,
      name: '',
      image: '',
      image_path: '',
      image_delete: '0',
    }
  ])

  const fetchMasterList = async () => {
    try {
      let data;

      switch (configValue) {
        case 'is_config':
          data = await GET_MASTER_LIST_DATA();
          break;
        case 'is_three_stone':
          data = await GET_MASTER_LIST_DATA_THREE_STONE();
          break;
        case 'is_pendant':
          data = await GET_MASTER_LIST_DATA_PENDENT();
          break;
        case 'is_band':
          data = await GET_MASTER_LIST_DATA_ETERNITY();
          break;
        case 'is_bracelet':
          data = await GET_MASTER_LIST_DATA_BRACELET();
          break;
        case 'is_earring':
          data = await GET_MASTER_LIST_DATA_RING();
          break;
        case 'is_single':
          data = await GET_MASTER_LIST_DATA_SINGLE_DYNAMIC();
          break;
        case 'is_hld':
          data = await GET_MASTER_LIST_DATA_HLD();
          break;
        default:
          data = await GET_MASTER_LIST_DATA();
          break;
      }

      if (data?.code === DEFAULT_STATUS_CODE_SUCCESS) {
        setMasterData(normalizeMasterData(data.data));
      } else {
        toast.error(data?.message || 'Failed to fetch master list');
      }
    } catch (e: any) {
      toast.error(e?.data?.message || e?.message || 'An unexpected error occurred');
    }
  };


  useEffect(() => {
    fetchMasterList()
  }, [selectedBtn])

  const handleSave = async (payload: any) => {
    setIsLoader(true)
    try {
      const data = await EDIT_CONFIG_MASTER(configKey, payload)
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        fetchMasterList()
        toast.success(data?.message)
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    }
    finally {
      setIsLoader(false)
    }
  }

  const filterData = (data: any, returnValues: any) => {
    const filterList = data.filter((value: any) => (`${value[configValue]}` === '1'))

    if (returnValues.length === 1) {
      return filterList.map((item: any) => item[returnValues[0]]);
    } else {
      return filterList.map((item: any) => {
        const result: any = {};
        returnValues.forEach((value: any) => {

          if (item.hasOwnProperty(value)) {
            if (typeof item[value] === 'object' && !Array.isArray(item[value])) {
              const extracted = item[value]?.[configKey];
              result[value] = value.startsWith('is_default') ? extracted === true || extracted === "1" : extracted;
            } else {
              result[value] = value.startsWith('is_default') ? item[value] === true || item[value] === "1" : item[value];
            }
          }
        });

return result;
      });
    }
  }

  const normalizeMasterData = (data: any) => {
    const normalizeArray = (arr: any[]) =>
      arr?.map((item: any) => {
        if (!item || typeof item !== 'object') return item;
        const defaultKeys = Object.keys(item).filter((k: string) => k.startsWith('is_default') && item[k] && typeof item[k] === 'object');
        if (!defaultKeys.length) return item;
        const normalized = { ...item };
        defaultKeys.forEach((key: string) => {
          normalized[key] = Object.fromEntries(
            Object.entries(item[key]).map(([k, v]) => [k, v === true || v === "1" || v === 1])
          );
        });

return normalized;
      }) ?? arr;

    if (!data || typeof data !== 'object') return data;
    const result: any = {};
    Object.keys(data).forEach(key => {
      result[key] = Array.isArray(data[key]) ? normalizeArray(data[key]) : data[key];
    });

return result;
  }

  const getSideSettingImageList = async () => {
    try {
      const data = await GET_CONFIG_SIDE_SETTING_IMAGE(configKey);
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        const newArray: any[] = data?.data.map((item: any, index: any) => ({
          id: item?.id,
          name: item?.name,
          image_path: item?.image_path,
          image: [],
        }));
        setSideSettingData(newArray)
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    }
  }

  // *********** Head Image Upload ***********

    const getHeadImageList = async () => {
      try {
        const data = await CONFIG_HEAD_IMAGE(configKey)
        if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
          const newArray: any[] = data?.data.map((item: any) => ({
            id: item?.id,
            name: item?.name,
            image_path: item?.image_path,
            image: []
          }))
          setHeadImageUpload(newArray)
        } else {
          toast.error(data?.message)
        }
      } catch (e: any) {
        toast.error(e?.data?.message)
      }
    }

  useEffect(() => {
    getSideSettingImageList()
    getHeadImageList()
  }, [])

  const updateSideSettingImageList = async () => {
    setLoader(true)
    const formData = new FormData()
    sideSettingData.map((item: any, index: any) => {
      formData.append(`side_setting[${index}][id]`, item?.id)
      formData.append(`side_setting[${index}][image_delete]`, item?.image_deleted ? item?.image_deleted : '0')
      formData.append(`side_setting[${index}][image]`, item?.image)
    })
    try {
      const data = await EDIT_CONFIG_SIDE_SETTING_IMAGE(configKey, formData);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        getSideSettingImageList()
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
        position: "top-right"
      });
    }

    setLoader(false)

    return false;
  }

  // *********** Head Image Upload ***********
   const updateHeadImageList = async () => {
    setLoader(true)
    const formData = new FormData()
    headImageUpload.map((item: any, index: any) => {
      formData.append(`heads[${index}][id]`, item?.id)
      formData.append(`heads[${index}][image_delete]`, item?.image_deleted ? item?.image_deleted : '0')
      formData.append(`heads[${index}][image]`, item?.image)
    })
    try {
      const data = await EDIT_CONFIG_HEAD_IMAGE(configKey, formData);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        getHeadImageList()
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
        position: "top-right"
      });
    }

    setLoader(false)

    return false;
  }

  const validateSideSettingMetals = (): boolean => {
    const errors = new Set<number>()
    masterData?.side_setting_master?.forEach((value: any) => {
      if (value[configValue] === '1') {
        const metals = value.metal_master?.[configKey] || []
        if (metals.length === 0) {
          errors.add(value.id)
        }
      }
    })
    setSideSettingErrors(errors)
    return errors.size === 0
  }

  const masterMenuList = [
    {
      id: 1,
      name: "Metal Master",
      show: showMetal,
    },
    {
      id: 2,
      name: "Metal Tone Master",
      show: showMetalTone,
    },
    {
      id: 3,
      name: "Metal Karat Master",
      show: showMetalKarat,
    },
    {
      id: 4,
      name: "Diamond Shape",
      show: showDiamondShape,
    },
    {
      id: 5,
      name: "Diamond Color and Clarity",
      show: showDiamondColorClarity,
    },
    {
      id: 6,
      name: "Side Diamond Color and Clarity",
      show: showSideDiamondColorClarity,
    },
    {
      id:7,
      name:"Head Side Diamond Color and Clarity",
      show:showHeadSideDiamondColorClarity,
    },
    {
      id: 8,
      name: "Stone Master",
      show: showStone,
    },
    {
      id: 9,
      name: "Diamond Cut Master",
      show: showDiamondCut,
    },
    {
      id: 20,
      name: "Side Stone Cuts",
      show: showSideDiamondCut,
    },
    {
      id: 10,
      name: "Head Diamond Cut Master",
      show: showHeadDiamondCut,
    },
    {
      id: 11,
      name: "Side Setting Master",
      show: showSideSetting,
    },
    {
      id: 12,
      name: "Carat Master",
      show: showCarat,
    },
    {
      id: 13,
      name: "Side Setting Image Upload",
      show: showSideSettingImage,
    },
    {
      id: 14,
      name: "Shank Master",
      show: showShank,
    },
    {
      id: 15,
      name: "Head Master",
      show: showHead,
    },
    {
      id: 16,
      name: "Head Image Upload",
      show: showHeadImage,
    },
    {
      id: 17,
      name: "Back Master",
      show: showBackMaster,
    },
    {
      id: 18,
      name: "Push Master",
      show: showPushMaster,
    },
    {
      id: 19,
      name: "Stone Type Master",
      show: showStoneType,
    },
  ]

  const router = useRouter()
  const currentpath = router.pathname

  const permissions = GetPermissions(currentpath)
  const isDisabled = Array.isArray(permissions) ? !permissions.some((permission: any) => permission.name_action === "Edit") : false;

  return (
    <>

      <Card sx={{ mb: 5 }}>
        <Divider />
      </Card>
      <Grid container>
        <Grid item xs={2.4}>
          <Box sx={{ height: '100%', borderRadius: 1 }}>
            <Tabs
              orientation='vertical'
              variant='scrollable'
              scrollButtons="auto"
              sx={{ backgroundColor: 'white', position: 'sticky', top: '100px', borderRadius: 1, px: 1, py: 2, maxHeight: 'calc(100vh - 120px)' }}
            >
              {masterMenuList?.map((t:any) => {

              return (
                  t?.show && (
                    <Tab
                      label={t.name}
                      value={selectedBtn}
                      onClick={() => {
                        setSelectedBtn(t?.id); setSideSettingErrors(new Set())}}
                      sx={{
                        color: `${selectedBtn === t?.id && 'white' }`,
                        textTransform: 'capitalize',
                        alignItems: 'start',
                        textAlign: 'start',
                        background: `${selectedBtn === t?.id
                          ? `linear-gradient(72.47deg, ${MENU_SELCTED_ITEM_COLOR} 22.16%, ${hexToRGBA(MENU_SELCTED_ITEM_COLOR, 0.7)} 76.47%)`
                          : 'white'
                          }`,
                        '&.Mui-selected': { color: 'white' },
                        m: 1,
                        borderRadius: 1
                      }}
                      key={t.id}
                    />
                  )
                )
              })}
            </Tabs>
          </Box>
        </Grid>
        <Grid item xs={9.6}>
          <Card>
            <CardHeader title={masterMenuList?.find(item => item.id === selectedBtn)?.name} />
            <CardContent sx={{ width: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              {selectedBtn === 1 && <>
                <Box sx={tableBox}>
                  <table style={{ width: '100%' }}>
                    <tr>
                      <th style={thStyle} align='center'></th>
                      <th style={thStyle} align='center'>Active</th>
                      <th style={thStyle} align='center'>Default</th>
                    </tr>
                    {masterData?.metal_master?.map((value: any, index: any) => <tr key={value?.id}>
                      <td align='center' style={{ textAlign: 'left' }}>
                        {value?.name}
                      </td>
                      <td align='center'>
                        <Checkbox disabled={isDisabled} checked={value[configValue] === '1' ? true : false} onChange={(e) => {
                          const data = [...masterData.metal_master];
                          if (e.target.checked) {
                            data[index][configValue] = "1";
                          } else {
                            data[index][configValue] = "0";
                          }
                          setMasterData({ ...masterData, metal_master: data });
                        }} />
                      </td>
                      <td align='center'>
                        <Radio disabled={isDisabled} size='small' checked={value.is_default?.[configKey] === true} onChange={() => {
                          const data = [...masterData.metal_master];
                          data.forEach((item: any) => { item.is_default = { ...item.is_default, [configKey]: false }; });
                          data[index].is_default = { ...data[index].is_default, [configKey]: true };
                          setMasterData({ ...masterData, metal_master: data });
                        }} />
                      </td>
                    </tr>)}
                  </table>
                </Box>
                <div style={{ display: 'flex', justifyContent: 'end', marginTop: 10 }}>
                  <WebButton
                    isLoading={isLoader}
                    variant="contained"
                    disabled={isDisabled}
                    fontColor={COLORS.white}
                    onClick={() => handleSave({ metal_master: filterData(masterData?.metal_master, ['id', 'is_default']) })}>
                    Save
                  </WebButton>
                </div>
              </>}
              {selectedBtn === 2 && <>
                <Box style={tableBox}>
                  <table style={{ width: '100%' }}>
                    <tr>
                      <th align='center' style={thStyle}></th>
                      <th align='center' style={thStyle}>Active</th>
                      <th align='center' style={thStyle}>Default</th>
                    </tr>
                    {masterData?.metal_tone_master?.map((value: any, index: any) => <tr key={value?.id}>
                      <td align='center' style={{ textAlign: 'left' }}>
                        {value?.name}
                      </td>
                      <td align='center'>
                        <Checkbox disabled={isDisabled} checked={value[configValue] === '1' ? true : false} onChange={(e) => {
                          const data = [...masterData.metal_tone_master];
                          if (e.target.checked) {
                            data[index][configValue] = "1";
                          } else {
                            data[index][configValue] = "0";
                          }
                          setMasterData({ ...masterData, metal_tone_master: data });
                        }} />
                      </td>
                      <td align='center'>
                        <Radio disabled={isDisabled} size='small' checked={value.is_default?.[configKey] === true} onChange={() => {
                          const data = [...masterData.metal_tone_master];
                          data.forEach((item: any) => { item.is_default = { ...item.is_default, [configKey]: false }; });
                          data[index].is_default = { ...data[index].is_default, [configKey]: true };
                          setMasterData({ ...masterData, metal_tone_master: data });
                        }} />
                      </td>
                    </tr>)}
                  </table>
                </Box>
                <div style={{ display: 'flex', justifyContent: 'end', marginTop: 10 }}>
                  <WebButton
                    isLoading={isLoader}
                    variant="contained"
                    disabled={isDisabled}
                    fontColor={COLORS.white}
                    onClick={() => handleSave({ metal_tone_master: filterData(masterData?.metal_tone_master, ['id', 'is_default']) })}>
                    Save
                  </WebButton>
                </div>
              </>}
              {selectedBtn === 3 && <>
                <Box sx={tableBox}>
                  <table style={{ width: '100%' }}>
                    <tr>
                      <th align='center' style={thStyle}></th>
                      <th align='center' style={thStyle}>Active</th>
                      <th align='center' style={thStyle}>Default</th>
                      {masterData?.metal_tone_master?.filter((t: any) => t[configValue] === "1").map((t: any) => {
                        return <th key={t?.id} align="center" style={thStyle}>{t.name}</th>;
                      })}
                      <th align="center" style={thStyle}>Sort Order</th>
                    </tr>
                    {masterData?.metal_karat_master?.map((value: any, index: any) => <tr key={value?.id}>
                      <td align='center' style={{ textAlign: 'left', position: 'sticky', left: 0, backgroundColor: 'white', zIndex: 1 }}>
                        {value?.name}
                      </td>
                      <td align='center'>
                        <Checkbox disabled={isDisabled} checked={value[configValue] === '1' ? true : false} onChange={(e) => {
                          const data = [...masterData.metal_karat_master];
                          if (e.target.checked) {
                            data[index][configValue] = "1";
                          } else {
                            data[index][configValue] = "0";
                          }
                          setMasterData({ ...masterData, metal_karat_master: data });
                        }} />
                      </td>
                      <td align='center'>
                        <Radio disabled={isDisabled} size='small' checked={value.is_default?.[configKey] === true} onChange={() => {
                          const data = [...masterData.metal_karat_master];
                          data.forEach((item: any) => { item.is_default = { ...item.is_default, [configKey]: false }; });
                          data[index].is_default = { ...data[index].is_default, [configKey]: true };
                          setMasterData({ ...masterData, metal_karat_master: data });
                        }} />
                      </td>
                      {masterData?.metal_tone_master?.filter((t: any) => t[configValue] === "1").map((t: any) => {
                        return <td align='center' key={t?.id}>
                          <Checkbox disabled={isDisabled} checked={value.metal_tone && value.metal_tone[configKey]?.includes(t.id)} onChange={(e) => {
                            const data = [...masterData.metal_karat_master];
                            if (e.target.checked) {
                              const tone = data[index].metal_tone && data[index].metal_tone[configKey] || [];
                              data[index].metal_tone = {
                                [configKey]: [...tone, t.id]
                              };
                            } else {
                              const size = data[index].metal_tone[configKey].indexOf(t.id);
                              data[index].metal_tone[configKey].splice(size, 1);
                            }
                            setMasterData({ ...masterData, metal_karat_master: data });
                          }} />
                        </td>;
                      })}
                      <td align='center'>
                        <TextField disabled={isDisabled} size='small' type="number" value={value.sort_order && value.sort_order[configKey] ? value.sort_order[configKey] : ''} onChange={(e) => {
                          const data = [...masterData.metal_karat_master];
                          data[index].sort_order = {
                            ...data[index].sort_order,
                            [configKey]: parseInt(e.target.value)
                          };
                          setMasterData({ ...masterData, metal_karat_master: data });
                        }} />
                      </td>
                    </tr>)}
                  </table>
                </Box>
                <div style={{ display: 'flex', justifyContent: 'end', marginTop: 10 }}>
                  <WebButton
                    isLoading={isLoader}
                    variant="contained"
                    disabled={isDisabled}
                    fontColor={COLORS.white}
                    isLoader={loader}
                    onClick={() => handleSave({ metal_karat_master: filterData(masterData?.metal_karat_master, ['id', 'sort_order', 'metal_tone', 'is_default']) })}>
                    Save
                  </WebButton>
                </div>
              </>}
              {selectedBtn === 4 && configKey !== CONFIGURATOR_MANAGE_KEY.BraceletConfigurator ? <>
                <Box sx={tableBox}>
                  <table style={{ width: '100%' }}>
                    <tr>
                      <th align='center' style={thStyle}></th>
                      <th align='center' style={thStyle}>Active</th>
                      <th align='center' style={thStyle}>Default</th>
                      <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).natural)}>Natural</th>
                      <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).labGrown)}>Lab Grown</th>
                      <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).both)}>Both</th>
                      {masterData?.diamond_carat_size?.filter((t: any) => t[configValue] === "1").map((t: any) => {
                        return <th key={t?.id} align="center" style={thStyle}>{t.value}</th>;
                      })}
                      <th align="center" style={thStyle}>Sort Order</th>
                    </tr>
                    {masterData?.diamond_shape?.map((value: any, index: any) => <tr key={value?.id}>
                      <td align='center' style={{ textAlign: 'left', position: 'sticky', left: 0, backgroundColor: "white", zIndex: '1' }}>
                        {value?.name}
                      </td>
                      <td align='center'>
                        <Checkbox disabled={isDisabled} checked={value[configValue] === '1' ? true : false} onChange={(e) => {
                          const data = [...masterData.diamond_shape];
                          if (e.target.checked) {
                            data[index][configValue] = "1";
                          } else {
                            data[index][configValue] = "0";
                          }
                          setMasterData({ ...masterData, diamond_shape: data });
                        }} />
                      </td>
                      <td align='center'>
                        <Radio disabled={isDisabled} size='small' checked={value.is_default?.[configKey] === true} onChange={() => {
                          const data = [...masterData.diamond_shape];
                          data.forEach((item: any) => { item.is_default = { ...item.is_default, [configKey]: false }; });
                          data[index].is_default = { ...data[index].is_default, [configKey]: true };
                          setMasterData({ ...masterData, diamond_shape: data });
                        }} />
                      </td>
                      <td align='center'>
                        <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).natural} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).natural)} checked={value.diamond_type && value.diamond_type[configKey] === Diamond_type.Natural ? true : false} onChange={(e) => {
                          const data = [...masterData.diamond_shape];
                          if (value.diamond_type && value.diamond_type[configKey] === Diamond_type.Natural) {
                            data[index].diamond_type = {
                              ...data[index].diamond_type,
                              [configKey]: null
                            };
                          } else {
                            data[index].diamond_type = {
                              ...data[index].diamond_type,
                              [configKey]: Diamond_type.Natural
                            };
                          }
                          setMasterData({ ...masterData, diamond_shape: data });
                        }} />
                      </td><td align='center'>
                        <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).labGrown} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).labGrown)} checked={value.diamond_type && value.diamond_type[configKey] === Diamond_type.Lab_grown ? true : false} onChange={(e) => {
                          const data = [...masterData.diamond_shape];
                          if (value.diamond_type && value.diamond_type[configKey] === Diamond_type.Lab_grown) {
                            data[index].diamond_type = {
                              ...data[index].diamond_type,
                              [configKey]: null
                            };
                          } else {
                            data[index].diamond_type = {
                              ...data[index].diamond_type,
                              [configKey]: Diamond_type.Lab_grown
                            };
                          }
                          setMasterData({ ...masterData, diamond_shape: data });
                        }} />
                      </td><td align='center'>
                        <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).both} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).both)} checked={value.diamond_type && value.diamond_type[configKey] === Diamond_type.Both ? true : false} onChange={(e) => {
                          const data = [...masterData.diamond_shape];
                          if (value.diamond_type && value.diamond_type[configKey] === Diamond_type.Both) {
                            data[index].diamond_type = {
                              ...data[index].diamond_type,
                              [configKey]: null
                            };
                          } else {
                            data[index].diamond_type = {
                              ...data[index].diamond_type,
                              [configKey]: Diamond_type.Both
                            };
                          }
                          setMasterData({ ...masterData, diamond_shape: data });
                        }} />
                      </td>
                      {masterData?.diamond_carat_size?.filter((t: any) => t[configValue] === "1").map((t: any) => {
                        return <td align='center' key={t?.id}>
                          <Checkbox disabled={isDisabled} checked={value.diamond_size && value.diamond_size[configKey]?.includes(t.id)} onChange={(e) => {
                            const data = [...masterData.diamond_shape];
                            if (e.target.checked) {
                              const size = data[index].diamond_size && data[index].diamond_size[configKey] || [];
                              data[index].diamond_size = {
                                [configKey]: [...size, t.id]
                              };
                            } else {
                              const size = data[index].diamond_size[configKey].indexOf(t.id);
                              data[index].diamond_size[configKey].splice(size, 1);
                            }
                            setMasterData({ ...masterData, diamond_shape: data });
                          }} />
                        </td>;
                      })}
                      <td align='center'>
                        <TextField disabled={isDisabled} size='small' type="number" value={value.sort_order && value.sort_order[configKey] ? value.sort_order[configKey] : ''} onChange={(e) => {
                          const data = [...masterData.diamond_shape];
                          data[index].sort_order = {
                            ...data[index].sort_order,
                            [configKey]: parseInt(e.target.value)
                          };
                          setMasterData({ ...masterData, diamond_shape: data });
                        }} />
                      </td>
                    </tr>)}
                  </table>
                </Box>

                <div style={{ display: 'flex', justifyContent: 'end', marginTop: 10 }}>
                  <WebButton
                    isLoading={isLoader}

                    variant="contained"
                    disabled={isDisabled}
                    fontColor={COLORS.white}
                    onClick={() => handleSave({ diamond_shape_master: filterData(masterData?.diamond_shape, ['id', 'sort_order', 'diamond_type', 'diamond_size', 'is_default']) })}>
                    Save
                  </WebButton>
                </div>
              </> : selectedBtn === 4 && <>
                <Box sx={tableBox}>
                  <table style={{ width: '100%' }}>
                    <tr>
                      <th align='center' style={thStyle}></th>
                      <th align='center' style={thStyle}>Active</th>
                      <th align='center' style={thStyle}>Default</th>
                      <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).natural)}>Natural</th>
                      <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).labGrown)}>Lab Grown</th>
                      <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).both)}>Both</th>
                      <th align="center" style={thStyle}>Sort Order</th>
                    </tr>
                    {masterData?.diamond_shape?.map((value: any, index: any) => <tr key={value?.id}>
                      <td align='center' style={{ textAlign: 'left', position: 'sticky', left: 0, backgroundColor: "white", zIndex: '1' }}>
                        {value?.name}
                      </td>
                      <td align='center'>
                        <Checkbox disabled={isDisabled} checked={value[configValue] === '1' ? true : false} onChange={(e) => {
                          const data = [...masterData.diamond_shape];
                          if (e.target.checked) {
                            data[index][configValue] = "1";
                          } else {
                            data[index][configValue] = "0";
                          }
                          setMasterData({ ...masterData, diamond_shape: data });
                        }} />
                      </td>
                      <td align='center'>
                        <Radio disabled={isDisabled} size='small' checked={value.is_default?.[configKey] === true} onChange={() => {
                          const data = [...masterData.diamond_shape];
                          data.forEach((item: any) => { item.is_default = { ...item.is_default, [configKey]: false }; });
                          data[index].is_default = { ...data[index].is_default, [configKey]: true };
                          setMasterData({ ...masterData, diamond_shape: data });
                        }} />
                      </td>
                      <td align='center'>
                        <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).natural} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).natural)} checked={value.diamond_type && value.diamond_type[configKey] === Diamond_type.Natural ? true : false} onChange={(e) => {
                          const data = [...masterData.diamond_shape];
                          if (value.diamond_type && value.diamond_type[configKey] === Diamond_type.Natural) {
                            data[index].diamond_type = {
                              ...data[index].diamond_type,
                              [configKey]: null
                            };
                          } else {
                            data[index].diamond_type = {
                              ...data[index].diamond_type,
                              [configKey]: Diamond_type.Natural
                            };
                          }
                          setMasterData({ ...masterData, diamond_shape: data });
                        }} />
                      </td><td align='center'>
                        <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).labGrown} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).labGrown)} checked={value.diamond_type && value.diamond_type[configKey] === Diamond_type.Lab_grown ? true : false} onChange={(e) => {
                          const data = [...masterData.diamond_shape];
                          if (value.diamond_type && value.diamond_type[configKey] === Diamond_type.Lab_grown) {
                            data[index].diamond_type = {
                              ...data[index].diamond_type,
                              [configKey]: null
                            };
                          } else {
                            data[index].diamond_type = {
                              ...data[index].diamond_type,
                              [configKey]: Diamond_type.Lab_grown
                            };
                          }
                          setMasterData({ ...masterData, diamond_shape: data });
                        }} />
                      </td><td align='center'>
                        <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).both} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).both)} checked={value.diamond_type && value.diamond_type[configKey] === Diamond_type.Both ? true : false} onChange={(e) => {
                          const data = [...masterData.diamond_shape];
                          if (value.diamond_type && value.diamond_type[configKey] === Diamond_type.Both) {
                            data[index].diamond_type = {
                              ...data[index].diamond_type,
                              [configKey]: null
                            };
                          } else {
                            data[index].diamond_type = {
                              ...data[index].diamond_type,
                              [configKey]: Diamond_type.Both
                            };
                          }
                          setMasterData({ ...masterData, diamond_shape: data });
                        }} />
                      </td>
                      <td align='center'>
                        <TextField disabled={isDisabled} size='small' type="number" value={value.sort_order && value.sort_order[configKey] ? value.sort_order[configKey] : ''} onChange={(e) => {
                          const data = [...masterData.diamond_shape];
                          data[index].sort_order = {
                            ...data[index].sort_order,
                            [configKey]: parseInt(e.target.value)
                          };
                          setMasterData({ ...masterData, diamond_shape: data });
                        }} />
                      </td>
                    </tr>)}
                  </table>
                </Box>

                <div style={{ display: 'flex', justifyContent: 'end', marginTop: 10 }}>
                  <WebButton
                    isLoading={isLoader}
                    variant="contained"
                    disabled={isDisabled}
                    fontColor={COLORS.white}
                    onClick={() => handleSave({ diamond_shape_master: filterData(masterData?.diamond_shape, ['id', 'sort_order', 'diamond_type', 'is_default']) })}>
                    Save
                  </WebButton>
                </div>
              </>}
              {selectedBtn === 5 && <>
                <Box style={tableBox}>
                  <table style={{ width: '100%' }}>
                    <tr>
                      <th align='center' style={thStyle}></th>
                      <th align='center' style={thStyle}>Active</th>
                      <th align='center' style={thStyle}>Default</th>
                      <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).natural)}>Natural</th>
                      <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).labGrown)}>Lab Grown</th>
                      <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).both)}>Both</th>
                    </tr>
                    {masterData?.color_clarity_master?.map((value: any, index: any) => {
                      return <tr key={value?.id}>
                        <td align='center' style={{ textAlign: 'left' }}>
                          {value?.color_name}/{value?.clarity_name}
                        </td>
                        <td align='center'>
                          <Checkbox disabled={isDisabled} checked={value[configValue] === 1 ? true : false} onChange={(e) => {
                            const data = [...masterData.color_clarity_master];
                            if (e.target.checked) {
                              data[index][configValue] = 1;
                            } else {
                              data[index][configValue] = 0;
                            }
                            setMasterData({ ...masterData, color_clarity_master: data });
                          }} />
                        </td>
                        <td align='center'>
                          <Radio disabled={isDisabled} size='small' checked={value.is_default?.[configKey] === true} onChange={() => {
                            const data = [...masterData.color_clarity_master];
                            data.forEach((item: any) => { item.is_default = { ...item.is_default, [configKey]: false }; });
                            data[index].is_default = { ...data[index].is_default, [configKey]: true };
                            setMasterData({ ...masterData, color_clarity_master: data });
                          }} />
                        </td>
                        <td align='center'>
                          <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).natural} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).natural)} checked={value.diamond_type && value.diamond_type[configKey] === Diamond_type.Natural ? true : false} onChange={(e) => {
                            const data = [...masterData.color_clarity_master];
                            if (value.diamond_type && value.diamond_type[configKey] === Diamond_type.Natural) {
                              data[index].diamond_type = {
                                ...data[index].diamond_type,
                                [configKey]: null
                              };
                            } else {
                              data[index].diamond_type = {
                                ...data[index].diamond_type,
                                [configKey]: Diamond_type.Natural
                              };
                            }
                            setMasterData({ ...masterData, color_clarity_master: data });
                          }} />
                        </td><td align='center'>
                          <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).labGrown} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).labGrown)} checked={value.diamond_type && value.diamond_type[configKey] === Diamond_type.Lab_grown ? true : false} onChange={(e) => {
                            const data = [...masterData.color_clarity_master];
                            if (value.diamond_type && value.diamond_type[configKey] === Diamond_type.Lab_grown) {
                              data[index].diamond_type = {
                                ...data[index].diamond_type,
                                [configKey]: null
                              };
                            } else {
                              data[index].diamond_type = {
                                ...data[index].diamond_type,
                                [configKey]: Diamond_type.Lab_grown
                              };
                            }
                            setMasterData({ ...masterData, color_clarity_master: data });
                          }} />
                        </td><td align='center'>
                          <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).both} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).both)} checked={value.diamond_type && value.diamond_type[configKey] === Diamond_type.Both ? true : false} onChange={(e) => {
                            const data = [...masterData.color_clarity_master];
                            if (value.diamond_type && value.diamond_type[configKey] === Diamond_type.Both) {
                              data[index].diamond_type = {
                                ...data[index].diamond_type,
                                [configKey]: null
                              };
                            } else {
                              data[index].diamond_type = {
                                ...data[index].diamond_type,
                                [configKey]: Diamond_type.Both
                              };
                            }
                            setMasterData({ ...masterData, color_clarity_master: data });
                          }} />
                        </td>
                      </tr>;
                    })}
                  </table>
                </Box>
                <div style={{ display: 'flex', justifyContent: 'end', marginTop: 10 }}>
                  <WebButton
                    isLoading={isLoader}

                    variant="contained"
                    disabled={isDisabled}
                    fontColor={COLORS.white}
                    onClick={() => handleSave({ color_clarity_master: filterData(masterData?.color_clarity_master, ['id_color', 'id_clarity', 'diamond_type', 'is_default']) })}>
                    Save
                  </WebButton>
                </div>
              </>}
              {selectedBtn === 6 && <>
                <Box style={tableBox}>
                  <table style={{ width: '100%' }}>
                    <tr>
                      <th align='center' style={thStyle}></th>
                      <th align='center' style={thStyle}>Active</th>
                      <th align='center' style={thStyle}>Default</th>
                      <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).natural)}>Natural</th>
                      <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).labGrown)}>Lab Grown</th>
                      <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).both)}>Both</th>
                    </tr>
                    {masterData?.side_color_clarity_master?.map((value: any, index: any) => {
                      return <tr key={value?.id}>
                        <td align='center' style={{ textAlign: 'left' }}>
                          {value?.color_name}/{value?.clarity_name}
                        </td>
                        <td align='center'>
                          <Checkbox disabled={isDisabled} checked={value[configValue] === 1 ? true : false} onChange={(e) => {
                            const data = [...masterData.side_color_clarity_master];
                            if (e.target.checked) {
                              data[index][configValue] = 1;
                            } else {
                              data[index][configValue] = 0;
                            }
                            setMasterData({ ...masterData, side_color_clarity_master: data });
                          }} />
                        </td>
                        <td align='center'>
                          <Radio disabled={isDisabled} size='small' checked={value.is_default?.[configKey] === true} onChange={() => {
                            const data = [...masterData.side_color_clarity_master];
                            data.forEach((item: any) => { item.is_default = { ...item.is_default, [configKey]: false }; });
                            data[index].is_default = { ...data[index].is_default, [configKey]: true };
                            setMasterData({ ...masterData, side_color_clarity_master: data });
                          }} />
                        </td>
                        <td align='center'>
                          <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).natural} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).natural)} checked={value.diamond_type && value.diamond_type[configKey] === Diamond_type.Natural ? true : false} onChange={(e) => {
                            const data = [...masterData.side_color_clarity_master];
                            if (value.diamond_type && value.diamond_type[configKey] === Diamond_type.Natural) {
                              data[index].diamond_type = {
                                ...data[index].diamond_type,
                                [configKey]: null
                              };
                            } else {
                              data[index].diamond_type = {
                                ...data[index].diamond_type,
                                [configKey]: Diamond_type.Natural
                              };
                            }
                            setMasterData({ ...masterData, side_color_clarity_master: data });
                          }} />
                        </td><td align='center'>
                          <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).labGrown} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).labGrown)} checked={value.diamond_type && value.diamond_type[configKey] === Diamond_type.Lab_grown ? true : false} onChange={(e) => {
                            const data = [...masterData.side_color_clarity_master];
                            if (value.diamond_type && value.diamond_type[configKey] === Diamond_type.Lab_grown) {
                              data[index].diamond_type = {
                                ...data[index].diamond_type,
                                [configKey]: null
                              };
                            } else {
                              data[index].diamond_type = {
                                ...data[index].diamond_type,
                                [configKey]: Diamond_type.Lab_grown
                              };
                            }
                            setMasterData({ ...masterData, side_color_clarity_master: data });
                          }} />
                        </td><td align='center'>
                          <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).both} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).both)} checked={value.diamond_type && value.diamond_type[configKey] === Diamond_type.Both ? true : false} onChange={(e) => {
                            const data = [...masterData.side_color_clarity_master];
                            if (value.diamond_type && value.diamond_type[configKey] === Diamond_type.Both) {
                              data[index].diamond_type = {
                                ...data[index].diamond_type,
                                [configKey]: null
                              };
                            } else {
                              data[index].diamond_type = {
                                ...data[index].diamond_type,
                                [configKey]: Diamond_type.Both
                              };
                            }
                            setMasterData({ ...masterData, side_color_clarity_master: data });
                          }} />
                        </td>
                      </tr>;
                    })}
                  </table>
                </Box>
                <div style={{ display: 'flex', justifyContent: 'end', marginTop: 10 }}>
                  <WebButton
                    isLoading={isLoader}

                    variant="contained"
                    disabled={isDisabled}
                    fontColor={COLORS.white}
                    onClick={() => handleSave({ side_color_clarity_master: filterData(masterData?.side_color_clarity_master, ['id_color', 'id_clarity', 'diamond_type', 'is_default']) })}>
                    Save
                  </WebButton>
                </div>
              </>}
              {selectedBtn === 7 && <>
                <Box style={tableBox}>
                  <table style={{ width: '100%' }}>
                    <tr>
                      <th align='center' style={thStyle}></th>
                      <th align='center' style={thStyle}>Active</th>
                      <th align='center' style={thStyle}>Default</th>
                      <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).natural)}>Natural</th>
                      <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).labGrown)}>Lab Grown</th>
                      <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).both)}>Both</th>
                    </tr>
                    {masterData?.head_side_color_clarity_master?.map((value: any, index: any) => {
                      return <tr key={value?.id}>
                        <td align='center' style={{ textAlign: 'left' }}>
                          {value?.color_name}/{value?.clarity_name}
                        </td>
                        <td align='center'>
                          <Checkbox disabled={isDisabled} checked={value[configValue] === 1 ? true : false} onChange={(e) => {
                            const data = [...masterData.head_side_color_clarity_master];
                            if (e.target.checked) {
                              data[index][configValue] = 1;
                            } else {
                              data[index][configValue] = 0;
                            }
                            setMasterData({ ...masterData, head_side_color_clarity_master: data });
                          }} />
                        </td>
                        <td align='center'>
                          <Radio disabled={isDisabled} size='small' checked={value.is_default?.[configKey] === true} onChange={() => {
                            const data = [...masterData.head_side_color_clarity_master];
                            data.forEach((item: any) => { item.is_default = { ...item.is_default, [configKey]: false }; });
                            data[index].is_default = { ...data[index].is_default, [configKey]: true };
                            setMasterData({ ...masterData, head_side_color_clarity_master: data });
                          }} />
                        </td>
                        <td align='center'>
                          <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).natural} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).natural)} checked={value.diamond_type && value.diamond_type[configKey] === Diamond_type.Natural ? true : false} onChange={(e) => {
                            const data = [...masterData.head_side_color_clarity_master];
                            if (value.diamond_type && value.diamond_type[configKey] === Diamond_type.Natural) {
                              data[index].diamond_type = {
                                ...data[index].diamond_type,
                                [configKey]: null
                              };
                            } else {
                              data[index].diamond_type = {
                                ...data[index].diamond_type,
                                [configKey]: Diamond_type.Natural
                              };
                            }
                            setMasterData({ ...masterData, head_side_color_clarity_master: data });
                          }} />
                        </td><td align='center'>
                          <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).labGrown} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).labGrown)} checked={value.diamond_type && value.diamond_type[configKey] === Diamond_type.Lab_grown ? true : false} onChange={(e) => {
                            const data = [...masterData.head_side_color_clarity_master];
                            if (value.diamond_type && value.diamond_type[configKey] === Diamond_type.Lab_grown) {
                              data[index].diamond_type = {
                                ...data[index].diamond_type,
                                [configKey]: null
                              };
                            } else {
                              data[index].diamond_type = {
                                ...data[index].diamond_type,
                                [configKey]: Diamond_type.Lab_grown
                              };
                            }
                            setMasterData({ ...masterData, head_side_color_clarity_master: data });
                          }} />
                        </td><td align='center'>
                          <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).both} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).both)} checked={value.diamond_type && value.diamond_type[configKey] === Diamond_type.Both ? true : false} onChange={(e) => {
                            const data = [...masterData.head_side_color_clarity_master];
                            if (value.diamond_type && value.diamond_type[configKey] === Diamond_type.Both) {
                              data[index].diamond_type = {
                                ...data[index].diamond_type,
                                [configKey]: null
                              };
                            } else {
                              data[index].diamond_type = {
                                ...data[index].diamond_type,
                                [configKey]: Diamond_type.Both
                              };
                            }
                            setMasterData({ ...masterData, head_side_color_clarity_master: data });
                          }} />
                        </td>
                      </tr>;
                    })}
                  </table>
                </Box>
                <div style={{ display: 'flex', justifyContent: 'end', marginTop: 10 }}>
                  <WebButton
                    isLoading={isLoader}

                    variant="contained"
                    disabled={isDisabled}
                    fontColor={COLORS.white}
                    onClick={() => handleSave({ head_side_color_clarity_master: filterData(masterData?.head_side_color_clarity_master, ['id_color', 'id_clarity', 'diamond_type', 'is_default']) })}>
                    Save
                  </WebButton>
                </div>
              </>}
              {selectedBtn === 8 && <>
                <Box style={tableBox}>
                  <table style={{ width: '100%' }}>
                    <tr>
                      <th align='center' style={thStyle}></th>
                      <th align='center' style={thStyle}>Active</th>
                      <th align='center' style={thStyle}>Default</th>
                    </tr>
                    {masterData?.stone_master?.map((value: any, index: any) => <tr key={value?.id}>
                      <td align='center' style={{ textAlign: 'left' }}>
                        {value?.name}
                      </td>
                      <td align='center'>
                        <Checkbox disabled={isDisabled} checked={value[configValue] === '1' ? true : false} onChange={(e) => {
                          const data = [...masterData.stone_master];
                          if (e.target.checked) {
                            data[index][configValue] = "1";
                          } else {
                            data[index][configValue] = "0";
                          }
                          setMasterData({ ...masterData, stone_master: data });
                        }} />
                      </td>
                      <td align='center'>
                        <Radio disabled={isDisabled} size='small' checked={value.is_default?.[configKey] === true} onChange={() => {
                          const data = [...masterData.stone_master];
                          data.forEach((item: any) => { item.is_default = { ...item.is_default, [configKey]: false }; });
                          data[index].is_default = { ...data[index].is_default, [configKey]: true };
                          setMasterData({ ...masterData, stone_master: data });
                        }} />
                      </td>
                    </tr>)}
                  </table>
                </Box>
                <div style={{ display: 'flex', justifyContent: 'end', marginTop: 10 }}>
                  <WebButton
                    isLoading={isLoader}
                    variant="contained"
                    disabled={isDisabled}
                    fontColor={COLORS.white}
                    onClick={() => handleSave({ stone_master: filterData(masterData?.stone_master, ['id', 'is_default']) })}>
                    Save
                  </WebButton>
                </div>
              </>}
              {selectedBtn === 9 && <>
                <Box sx={{ ...tableBox, overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderSpacing: '6px 4px' }}>
                    <tr>
                      <th align='center' style={{ ...thStyle, position: 'sticky', left: 0, zIndex: 3 }}></th>
                      <th align='center' style={thStyle}>Active</th>
                      <th align='center' style={thStyle}>Default</th>
                      {masterData?.stone_master?.filter((t: any) => t[configValue] === "1").map((t: any) => {
                        return <th key={t?.id} align="center" style={thStyle}>{t.name}</th>;
                      })}
                      <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).natural)}>Natural</th>
                      <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).labGrown)}>Lab Grown</th>
                      <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).both)}>Both</th>
                      <th align="center" style={thStyle}>Sort Order</th>
                    </tr>
                    {masterData?.diamond_cuts?.map((value: any, index: any) => <tr key={value?.id}>
                      <td align='center' style={{ textAlign: 'left', position: 'sticky', left: 0, backgroundColor: 'white', zIndex: 1 }}>
                        {value?.value}
                      </td>
                      <td align='center'>
                        <Checkbox disabled={isDisabled} checked={value[configValue] === '1' ? true : false} onChange={(e) => {
                          const data = [...masterData.diamond_cuts];
                          if (e.target.checked) {
                            data[index][configValue] = "1";
                          } else {
                            data[index][configValue] = "0";
                          }
                          setMasterData({ ...masterData, diamond_cuts: data });
                        }} />
                      </td>
                      <td align='center'>
                        <Radio disabled={isDisabled} size='small' checked={value.is_default?.[configKey] === true} onChange={() => {
                          const data = [...masterData.diamond_cuts];
                          data.forEach((item: any) => { item.is_default = { ...item.is_default, [configKey]: false }; });
                          data[index].is_default = { ...data[index].is_default, [configKey]: true };
                          setMasterData({ ...masterData, diamond_cuts: data });
                        }} />
                      </td>
                      {masterData?.stone_master?.filter((t: any) => t[configValue] === "1").map((t: any) => {
                        return <td align='center' key={t?.id}>
                          <Checkbox disabled={isDisabled} checked={value.stone_id && value.stone_id[configKey]?.includes(t.id)} onChange={(e) => {
                            const data = [...masterData.diamond_cuts];
                            if (e.target.checked) {
                              const stoneIds = data[index].stone_id && data[index].stone_id[configKey] || [];
                              data[index].stone_id = {
                                ...data[index].stone_id,
                                [configKey]: [...stoneIds, t.id]
                              };
                            } else {
                              const stoneIndex = data[index].stone_id[configKey].indexOf(t.id);
                              data[index].stone_id[configKey].splice(stoneIndex, 1);
                            }
                            setMasterData({ ...masterData, diamond_cuts: data });
                          }} />
                        </td>;
                      })}
                      <td align='center'>
                        <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).natural} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).natural)} checked={value.diamond_type && value.diamond_type[configKey] === Diamond_type.Natural ? true : false} onChange={(e) => {
                          const data = [...masterData.diamond_cuts];
                          if (value.diamond_type && value.diamond_type[configKey] === Diamond_type.Natural) {
                            data[index].diamond_type = {
                              ...data[index].diamond_type,
                              [configKey]: null
                            };
                          } else {
                            data[index].diamond_type = {
                              ...data[index].diamond_type,
                              [configKey]: Diamond_type.Natural
                            };
                          }
                          setMasterData({ ...masterData, diamond_cuts: data });
                        }} />
                      </td>
                      <td align='center'>
                        <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).labGrown} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).labGrown)} checked={value.diamond_type && value.diamond_type[configKey] === Diamond_type.Lab_grown ? true : false} onChange={(e) => {
                          const data = [...masterData.diamond_cuts];
                          if (value.diamond_type && value.diamond_type[configKey] === Diamond_type.Lab_grown) {
                            data[index].diamond_type = {
                              ...data[index].diamond_type,
                              [configKey]: null
                            };
                          } else {
                            data[index].diamond_type = {
                              ...data[index].diamond_type,
                              [configKey]: Diamond_type.Lab_grown
                            };
                          }
                          setMasterData({ ...masterData, diamond_cuts: data });
                        }} />
                      </td>
                      <td align='center'>
                        <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).both} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).both)} checked={value.diamond_type && value.diamond_type[configKey] === Diamond_type.Both ? true : false} onChange={(e) => {
                          const data = [...masterData.diamond_cuts];
                          if (value.diamond_type && value.diamond_type[configKey] === Diamond_type.Both) {
                            data[index].diamond_type = {
                              ...data[index].diamond_type,
                              [configKey]: null
                            };
                          } else {
                            data[index].diamond_type = {
                              ...data[index].diamond_type,
                              [configKey]: Diamond_type.Both
                            };
                          }
                          setMasterData({ ...masterData, diamond_cuts: data });
                        }} />
                      </td>
                      <td align='center'>
                        <TextField disabled={isDisabled} size='small' type="number" value={value.sort_order && value.sort_order[configKey] ? value.sort_order[configKey] : ''} onChange={(e) => {
                          const data = [...masterData.diamond_cuts];
                          data[index].sort_order = {
                            ...data[index].sort_order,
                            [configKey]: parseInt(e.target.value)
                          };
                          setMasterData({ ...masterData, diamond_cuts: data });
                        }} />
                      </td>
                    </tr>)}
                  </table>
                </Box>
                <div style={{ display: 'flex', justifyContent: 'end', marginTop: 10 }}>
                  <WebButton
                    isLoading={isLoader}
                    variant="contained"
                    disabled={isDisabled}
                    fontColor={COLORS.white}
                    onClick={() => handleSave({ cut_master: filterData(masterData?.diamond_cuts, ['id', 'sort_order', 'diamond_type', 'stone_id','is_default']) })}>
                    Save
                  </WebButton>
                </div>
              </>}
              {selectedBtn === 10 && <>
                <Box sx={{ ...tableBox, overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderSpacing: '6px 4px' }}>
                    <tr>
                      <th align='center' style={{ ...thStyle, position: 'sticky', left: 0, zIndex: 3 }}></th>
                      <th align='center' style={thStyle}>Active</th>
                      <th align='center' style={thStyle}>Default</th>
                      {masterData?.stone_master?.filter((t: any) => t[configValue] === "1").map((t: any) => {
                        return <th key={t?.id} align="center" style={thStyle}>{t.name}</th>;
                      })}
                      <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).natural)}>Natural</th>
                      <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).labGrown)}>Lab Grown</th>
                      <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).both)}>Both</th>
                      <th align="center" style={thStyle}>Sort Order</th>
                    </tr>
                    {masterData?.head_diamond_cuts?.map((value: any, index: any) => <tr key={value?.id}>
                      <td align='center' style={{ textAlign: 'left', position: 'sticky', left: 0, backgroundColor: 'white', zIndex: 1 }}>
                        {value?.value}
                      </td>
                      <td align='center'>
                        <Checkbox disabled={isDisabled} checked={value[configValue] === '1' ? true : false} onChange={(e) => {
                          const data = [...masterData.head_diamond_cuts];
                          if (e.target.checked) {
                            data[index][configValue] = "1";
                          } else {
                            data[index][configValue] = "0";
                          }
                          setMasterData({ ...masterData, head_diamond_cuts: data });
                        }} />
                      </td>
                      <td align='center'>
                        <Radio disabled={isDisabled} size='small' checked={value.is_default?.[configKey] === true} onChange={() => {
                          const data = [...masterData.head_diamond_cuts];
                          data.forEach((item: any) => { item.is_default = { ...item.is_default, [configKey]: false }; });
                          data[index].is_default = { ...data[index].is_default, [configKey]: true };
                          setMasterData({ ...masterData, head_diamond_cuts: data });
                        }} />
                      </td>
                      {masterData?.stone_master?.filter((t: any) => t[configValue] === "1").map((t: any) => {
                        return <td align='center' key={t?.id}>
                          <Checkbox disabled={isDisabled} checked={value.stone_id_head && value.stone_id_head[configKey]?.includes(t.id)} onChange={(e) => {
                            const data = [...masterData.head_diamond_cuts];
                            if (e.target.checked) {
                              const stoneIds = data[index].stone_id_head && data[index].stone_id_head[configKey] || [];
                              data[index].stone_id_head = {
                                ...data[index].stone_id_head,
                                [configKey]: [...stoneIds, t.id]
                              };
                            } else {
                              const stoneIndex = data[index].stone_id_head[configKey].indexOf(t.id);
                              data[index].stone_id_head[configKey].splice(stoneIndex, 1);
                            }
                            setMasterData({ ...masterData, head_diamond_cuts: data });
                          }} />
                        </td>;
                      })}
                      <td align='center'>
                        <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).natural} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).natural)} checked={value.diamond_type_head && value.diamond_type_head[configKey] === Diamond_type.Natural ? true : false} onChange={(e) => {
                          const data = [...masterData.head_diamond_cuts];
                          data[index].diamond_type_head = {
                            ...data[index].diamond_type_head,
                            [configKey]: value.diamond_type_head && value.diamond_type_head[configKey] === Diamond_type.Natural ? null : Diamond_type.Natural
                          };
                          setMasterData({ ...masterData, head_diamond_cuts: data });
                        }} />
                      </td>
                      <td align='center'>
                        <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).labGrown} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).labGrown)} checked={value.diamond_type_head && value.diamond_type_head[configKey] === Diamond_type.Lab_grown ? true : false} onChange={(e) => {
                          const data = [...masterData.head_diamond_cuts];
                          data[index].diamond_type_head = {
                            ...data[index].diamond_type_head,
                            [configKey]: value.diamond_type_head && value.diamond_type_head[configKey] === Diamond_type.Lab_grown ? null : Diamond_type.Lab_grown
                          };
                          setMasterData({ ...masterData, head_diamond_cuts: data });
                        }} />
                      </td>
                      <td align='center'>
                        <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).both} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).both)} checked={value.diamond_type_head && value.diamond_type_head[configKey] === Diamond_type.Both ? true : false} onChange={(e) => {
                          const data = [...masterData.head_diamond_cuts];
                          data[index].diamond_type_head = {
                            ...data[index].diamond_type_head,
                            [configKey]: value.diamond_type_head && value.diamond_type_head[configKey] === Diamond_type.Both ? null : Diamond_type.Both
                          };
                          setMasterData({ ...masterData, head_diamond_cuts: data });
                        }} />
                      </td>
                      <td align='center'>
                        <TextField disabled={isDisabled} size='small' type="number" value={value.sort_order_head && value.sort_order_head[configKey] ? value.sort_order_head[configKey] : ''} onChange={(e) => {
                          const data = [...masterData.head_diamond_cuts];
                          data[index].sort_order_head = {
                            ...data[index].sort_order_head,
                            [configKey]: parseInt(e.target.value)
                          };
                          setMasterData({ ...masterData, head_diamond_cuts: data });
                        }} />
                      </td>
                    </tr>)}
                  </table>
                </Box>
                <div style={{ display: 'flex', justifyContent: 'end', marginTop: 10 }}>
                  <WebButton
                    isLoading={isLoader}
                    variant="contained"
                    disabled={isDisabled}
                    fontColor={COLORS.white}
                    onClick={() => handleSave({
                      head_diamond_cuts: masterData?.head_diamond_cuts
                        ?.filter((item: any) => `${item[configValue]}` === '1')
                        ?.map((item: any) => ({
                          id: item?.id,
                          sort_order: item?.sort_order_head?.[configKey],
                          diamond_type: item?.diamond_type_head?.[configKey],
                          stone_id: item?.stone_id_head?.[configKey],
                          is_default: item?.is_default?.[configKey] === true,
                        }))
                    })}>
                    Save
                  </WebButton>
                </div>
              </>}
              {selectedBtn === 11 && CONFIGURATOR_MANAGE_KEY.EternityBandConfigurator === configKey ?
                <>
                  <Box style={{ ...tableBox, overflowX: 'auto' }}>
                    <table style={{ width: '100%' }}>
                      <tr>
                        <th align='center' style={thStyle}></th>
                        <th align='center' style={thStyle}>Active</th>
                        <th align='center' style={thStyle}>Default</th>
                        {masterData?.diamond_shape?.filter((t: any) => t[configValue] === "1").map((t: any) => {
                          return <th key={t?.id} align="center" style={thStyle}>{t.name}</th>;
                        })}
                        {masterData?.metal_master?.filter((t: any) => t[configValue] === "1").map((t: any) => {
                          return <th key={t?.id} align="center" style={thStyle}>{t.name}</th>;
                        })}
                        <th align='center' style={thStyle}>Sort Order</th>
                      </tr>
                      {masterData?.side_setting_master?.map((value: any, index: any) => (
                        <Fragment key={value?.id}>
                          <tr>
                            <td align='center' style={{ textAlign: 'left' }}>
                              {value?.name}
                            </td>
                            <td align='center'>
                              <Checkbox disabled={isDisabled} checked={value[configValue] === '1' ? true : false} onChange={(e) => {
                                const data = [...masterData.side_setting_master];
                                if (e.target.checked) {
                                  data[index][configValue] = "1";
                                } else {
                                  data[index][configValue] = "0";
                                  setSideSettingErrors(prev => { const next = new Set(prev); next.delete(data[index].id); return next; })
                                }
                                setMasterData({ ...masterData, side_setting_master: data });
                              }} />
                            </td>
                            <td align='center'>
                              <Radio disabled={isDisabled} size='small' checked={value.is_default?.[configKey] === true} onChange={() => {
                                const data = [...masterData.side_setting_master];
                                data.forEach((item: any) => { item.is_default = { ...item.is_default, [configKey]: false }; });
                                data[index].is_default = { ...data[index].is_default, [configKey]: true };
                                setMasterData({ ...masterData, side_setting_master: data });
                              }} />
                            </td>
                            {masterData?.diamond_shape?.filter((t: any) => t[configValue] === "1").map((t: any) => {
                              return <td align='center' key={t?.id}>
                                <Checkbox disabled={isDisabled} checked={value.diamond_shape && value.diamond_shape[configKey]?.includes(t.id)} onChange={(e) => {
                                  const data = [...masterData.side_setting_master];
                                  if (e.target.checked) {
                                    const size = data[index].diamond_shape && data[index].diamond_shape[configKey] || [];
                                    data[index].diamond_shape = {
                                      [configKey]: [...size, t.id]
                                    };
                                  } else {
                                    const size = data[index].diamond_shape[configKey].indexOf(t.id);
                                    data[index].diamond_shape[configKey].splice(size, 1);
                                  }
                                  setMasterData({ ...masterData, side_setting_master: data });
                                }} />
                              </td>;
                            })}
                            {masterData?.metal_master?.filter((t: any) => t[configValue] === "1").map((t: any) => {
                              return <td align='center' key={t?.id}>
                                <Checkbox disabled={isDisabled} checked={value.metal_master && value.metal_master[configKey]?.includes(t.id)} onChange={(e) => {
                                  const data = [...masterData.side_setting_master];
                                  if (e.target.checked) {
                                    const metals = data[index].metal_master && data[index].metal_master[configKey] || [];
                                    data[index].metal_master = {
                                      [configKey]: [...metals, t.id]
                                    };
                                  } else {
                                    const pos = data[index].metal_master[configKey].indexOf(t.id);
                                    data[index].metal_master[configKey].splice(pos, 1);
                                  }
                                  setSideSettingErrors(prev => { const next = new Set(prev); next.delete(data[index].id); return next; })
                                  setMasterData({ ...masterData, side_setting_master: data });
                                }} />
                              </td>;
                            })}
                            <td align='center'>
                              <TextField disabled={isDisabled} size='small' type="number" value={value.sort_order && value.sort_order[configKey] ? value.sort_order[configKey] : ''} onChange={(e) => {
                                const data = [...masterData.side_setting_master];
                                data[index].sort_order = {
                                  ...data[index].sort_order,
                                  [configKey]: parseInt(e.target.value)
                                };
                                setMasterData({ ...masterData, side_setting_master: data });
                              }} />
                            </td>
                          </tr>
                          {sideSettingErrors.has(value.id) && (
                            <tr key={`error-${value.id}`}>
                              <td colSpan={100} style={{ color: '#d32f2f', fontSize: 12, padding: '2px 8px' }}>
                                Please select at least one Metal for this active Side Setting.
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      ))}
                    </table>
                  </Box>
                  <div style={{ display: 'flex', justifyContent: 'end', marginTop: 10 }}>
                    <WebButton
                      isLoading={isLoader}
                      variant="contained"
                      disabled={isDisabled}
                      fontColor={COLORS.white}
                      onClick={() => {
                        if (!validateSideSettingMetals()) return
                        handleSave({ side_setting_master: filterData(masterData?.side_setting_master, ['id', 'sort_order', 'diamond_shape', 'metal_master', 'is_default']) })
                      }}>
                      Save
                    </WebButton>
                  </div>
                </>
                :
                selectedBtn === 11 && CONFIGURATOR_MANAGE_KEY.BraceletConfigurator === configKey ?
                  <>
                    <Box sx={{ ...tableBox, overflowX: 'auto' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                          <tr>
                            <th style={{ ...thStyle, position: 'sticky', left: 0, zIndex: 3, backgroundColor: '#f4f4f4', padding: '10px', border: '1px solid #ddd', minWidth: '150px' }} align='center'>Setting</th>
                            <th style={{ ...thStyle, backgroundColor: '#f4f4f4', padding: '10px', border: '1px solid #ddd', minWidth: '90px' }} align='center'>Default</th>
                            <th style={{ ...thStyle, backgroundColor: '#f4f4f4', padding: '10px', border: '1px solid #ddd', minWidth: '90px' }} align='center'>Active</th>
                            <th style={{ ...thStyle, position: 'sticky', left: '150px', zIndex: 3, backgroundColor: '#f4f4f4', padding: '10px', border: '1px solid #ddd', minWidth: '100px' }} align='center'>Sort Order</th>
                            {masterData?.diamond_shape?.filter((t: any) => t[configValue] === "1").map((t: any) => {
                              return <th key={t?.id} align="center" style={{ ...thStyle, minWidth: '150px', padding: '10px', border: '1px solid #ddd' }}>{t.name}</th>;
                            })}
                            {masterData?.metal_master?.filter((t: any) => t[configValue] === "1").map((t: any) => {
                              return <th key={t?.id} align="center" style={{ ...thStyle, minWidth: '120px', padding: '10px', border: '1px solid #ddd' }}>{t.name}</th>;
                            })}
                          </tr>
                        </thead>
                        <tbody>
                          {masterData?.side_setting_master?.map((setting: any) => {
                            const settingIndex = masterData.side_setting_master.findIndex((s: any) => s.id === setting.id);

                            return (
                              <Fragment key={setting.id}>
                              <tr>
                                <td style={{ position: 'sticky', left: 0, backgroundColor: "white", zIndex: 1, fontWeight: 'bold', padding: '10px', border: '1px solid #ddd', minWidth: '150px' }}>
                                  {setting.name}
                                </td>
                                <td align='center' style={{ border: '1px solid #ddd', padding: '10px' }}>
                                  <Radio disabled={isDisabled} size='small' checked={masterData.side_setting_master[settingIndex]?.is_default?.[configKey] === true} onChange={() => {
                                    const data = [...masterData.side_setting_master];
                                    data.forEach((item: any) => { item.is_default = { ...item.is_default, [configKey]: false }; });
                                    data[settingIndex].is_default = { ...data[settingIndex].is_default, [configKey]: true };
                                    setMasterData({ ...masterData, side_setting_master: data });
                                  }} />
                                </td>
                                <td align='center' style={{ border: '1px solid #ddd', padding: '10px' }}>
                                  <Checkbox disabled={isDisabled} checked={setting[configValue] === '1' ? true : false} onChange={(e) => {
                                    const data = [...masterData.side_setting_master];
                                    if (e.target.checked) {
                                      data[settingIndex][configValue] = "1";
                                    } else {
                                      data[settingIndex][configValue] = "0";
                                      setSideSettingErrors(prev => { const next = new Set(prev); next.delete(data[settingIndex].id); return next; })
                                    }
                                    setMasterData({ ...masterData, side_setting_master: data });
                                  }} />
                                </td>
                                <td style={{ position: 'sticky', left: '150px', backgroundColor: "white", zIndex: 1, padding: '10px', border: '1px solid #ddd', minWidth: '100px' }}>
                                  <TextField
                                    disabled={isDisabled}
                                    size='small'
                                    type="number"
                                    value={setting.sort_order && setting.sort_order[configKey] ? setting.sort_order[configKey] : ''}
                                    onChange={(e) => {
                                      const data = [...masterData.side_setting_master];
                                      data[settingIndex].sort_order = {
                                        ...data[settingIndex].sort_order,
                                        [configKey]: parseInt(e.target.value)
                                      };
                                      setMasterData({ ...masterData, side_setting_master: data });
                                    }}
                                  />
                                </td>
                                {masterData?.diamond_shape?.filter((t: any) => t[configValue] === "1").map((shape: any) => (
                                  <td key={shape.id} style={{ border: '1px solid #ddd', padding: '10px', verticalAlign: 'top' }}>
                                  <Box sx={{ display: 'flex', flexDirection: 'column', maxHeight: '200px', overflowY: 'auto' }}>
                                    {masterData?.diamond_carat_size?.filter((t: any) => t[configValue] === "1").map((carat: any) => {
                                      const settingIndex = masterData.side_setting_master.findIndex((s: any) => s.id === setting.id);
                                      const shapeSize = masterData.side_setting_master[settingIndex]?.shape_size?.[configKey] || [];
                                      const shapeEntry = shapeSize.find((s: any) => s.shape === shape.id);
                                      const isChecked = shapeEntry?.size?.includes(carat.id);

                                      return (
                                        <Box key={carat.id} sx={{ display: 'flex', alignItems: 'center', mb: 0.5 }}>
                                          <Checkbox
                                            size="small"
                                            sx={{ p: 0.5 }}
                                            checked={isChecked}
                                            onChange={(e) => {
                                              const data = [...masterData.side_setting_master];
                                              let currentShapeSize = [...(data[settingIndex].shape_size?.[configKey] || [])];
                                              const currentShapeEntryIndex = currentShapeSize.findIndex((s: any) => s.shape === shape.id);

                                              if (e.target.checked) {
                                                if (currentShapeEntryIndex === -1) {
                                                  currentShapeSize.push({ shape: shape.id, size: [carat.id] });
                                                } else {
                                                  if (!currentShapeSize[currentShapeEntryIndex].size.includes(carat.id)) {
                                                    currentShapeSize[currentShapeEntryIndex] = {
                                                      ...currentShapeSize[currentShapeEntryIndex],
                                                      size: [...currentShapeSize[currentShapeEntryIndex].size, carat.id]
                                                    };
                                                  }
                                                }
                                              } else {
                                                if (currentShapeEntryIndex !== -1) {
                                                  const newSize = currentShapeSize[currentShapeEntryIndex].size.filter((id: any) => id !== carat.id);
                                                  if (newSize.length === 0) {
                                                    currentShapeSize = currentShapeSize.filter((s: any, i: any) => i !== currentShapeEntryIndex);
                                                  } else {
                                                    currentShapeSize[currentShapeEntryIndex] = {
                                                      ...currentShapeSize[currentShapeEntryIndex],
                                                      size: newSize
                                                    };
                                                  }
                                                }
                                              }

                                              data[settingIndex].shape_size = {
                                                ...data[settingIndex].shape_size,
                                                [configKey]: currentShapeSize
                                              };
                                              setMasterData({ ...masterData, side_setting_master: data });
                                            }}
                                          />
                                          <Typography sx={{ fontSize: '12px' }}>{carat.value}</Typography>
                                        </Box>
                                      );
                                    })}
                                  </Box>
                                </td>
                              ))}
                                {masterData?.metal_master?.filter((t: any) => t[configValue] === "1").map((metal: any) => (
                                  <td key={metal.id} align='center' style={{ border: '1px solid #ddd', padding: '10px' }}>
                                    <Checkbox
                                      disabled={isDisabled}
                                      checked={masterData.side_setting_master[settingIndex]?.metal_master && masterData.side_setting_master[settingIndex].metal_master[configKey]?.includes(metal.id)}
                                      onChange={(e) => {
                                        const data = [...masterData.side_setting_master];
                                        if (e.target.checked) {
                                          const metals = data[settingIndex].metal_master && data[settingIndex].metal_master[configKey] || [];
                                          data[settingIndex].metal_master = {
                                            [configKey]: [...metals, metal.id]
                                          };
                                        } else {
                                          const pos = data[settingIndex].metal_master[configKey].indexOf(metal.id);
                                          data[settingIndex].metal_master[configKey].splice(pos, 1);
                                        }
                                        setSideSettingErrors(prev => { const next = new Set(prev); next.delete(data[settingIndex].id); return next; })
                                        setMasterData({ ...masterData, side_setting_master: data });
                                      }}
                                    />
                                  </td>
                                ))}
                              </tr>
                              {sideSettingErrors.has(setting.id) && (
                                <tr key={`error-${setting.id}`}>
                                  <td colSpan={100} style={{ color: '#d32f2f', fontSize: 12, padding: '2px 8px' }}>
                                    Please select at least one Metal for this active Side Setting.
                                  </td>
                                </tr>
                              )}
                              </Fragment>
                            );
                          })}
                        </tbody>
                      </table>
                    </Box>
                    <div style={{ display: 'flex', justifyContent: 'end', marginTop: 10 }}>
                      <WebButton
                        isLoading={isLoader}
                        variant="contained"
                        disabled={isDisabled}
                        fontColor={COLORS.white}
                        onClick={() => {
                          if (!validateSideSettingMetals()) return
                          handleSave({ side_setting_master: filterData(masterData?.side_setting_master, ['id', 'sort_order', 'shape_size', 'metal_master', 'is_default']) })
                        }}>
                        Save
                      </WebButton>
                    </div>
                  </>
                  : selectedBtn === 11 &&
                  <>
                    <Box style={{ ...tableBox, overflowX: 'auto' }}>
                      <table style={{ width: '100%' }}>
                        <tr>
                          <th align='center' style={thStyle}></th>
                          <th align='center' style={thStyle}>Active</th>
                          <th align='center' style={thStyle}>Default</th>
                          {masterData?.metal_master?.filter((t: any) => t[configValue] === "1").map((t: any) => {
                            return <th key={t?.id} align="center" style={thStyle}>{t.name}</th>;
                          })}
                          <th align='center' style={thStyle}>Sort Order</th>
                        </tr>
                        {masterData?.side_setting_master?.map((value: any, index: any) => (
                          <Fragment key={value?.id}>
                            <tr>
                              <td align='center' style={{ textAlign: 'left' }}>
                                {value?.name}
                              </td>
                              <td align='center'>
                                <Checkbox disabled={isDisabled} checked={value[configValue] === '1' ? true : false} onChange={(e) => {
                                  const data = [...masterData.side_setting_master];
                                  if (e.target.checked) {
                                    data[index][configValue] = "1";
                                  } else {
                                    data[index][configValue] = "0";
                                    setSideSettingErrors(prev => { const next = new Set(prev); next.delete(data[index].id); return next; })
                                  }
                                  setMasterData({ ...masterData, side_setting_master: data });
                                }} />
                              </td>
                              <td align='center'>
                                <Radio disabled={isDisabled} size='small' checked={value.is_default?.[configKey] === true} onChange={() => {
                                  const data = [...masterData.side_setting_master];
                                  data.forEach((item: any) => { item.is_default = { ...item.is_default, [configKey]: false }; });
                                  data[index].is_default = { ...data[index].is_default, [configKey]: true };
                                  setMasterData({ ...masterData, side_setting_master: data });
                                }} />
                              </td>
                              {masterData?.metal_master?.filter((t: any) => t[configValue] === "1").map((t: any) => {
                                return <td align='center' key={t?.id}>
                                  <Checkbox disabled={isDisabled} checked={value.metal_master && value.metal_master[configKey]?.includes(t.id)} onChange={(e) => {
                                    const data = [...masterData.side_setting_master];
                                    if (e.target.checked) {
                                      const metals = data[index].metal_master && data[index].metal_master[configKey] || [];
                                      data[index].metal_master = {
                                        [configKey]: [...metals, t.id]
                                      };
                                    } else {
                                      const pos = data[index].metal_master[configKey].indexOf(t.id);
                                      data[index].metal_master[configKey].splice(pos, 1);
                                    }
                                    setSideSettingErrors(prev => { const next = new Set(prev); next.delete(data[index].id); return next; })
                                    setMasterData({ ...masterData, side_setting_master: data });
                                  }} />
                                </td>;
                              })}
                              <td align='center'>
                                <TextField disabled={isDisabled} size='small' type="number" value={value.sort_order && value.sort_order[configKey] ? value.sort_order[configKey] : ''} onChange={(e) => {
                                  const data = [...masterData.side_setting_master];
                                  data[index].sort_order = {
                                    ...data[index].sort_order,
                                    [configKey]: parseInt(e.target.value)
                                  };
                                  setMasterData({ ...masterData, side_setting_master: data });
                                }} />
                              </td>
                            </tr>
                            {sideSettingErrors.has(value.id) && (
                              <tr>
                                <td colSpan={100} style={{ color: '#d32f2f', fontSize: 12, padding: '2px 8px' }}>
                                  Please select at least one Metal for this active Side Setting.
                                </td>
                              </tr>
                            )}
                          </Fragment>
                        ))}
                      </table>
                    </Box>
                    <div style={{ display: 'flex', justifyContent: 'end', marginTop: 10 }}>
                      <WebButton
                        isLoading={isLoader}
                        variant="contained"
                        disabled={isDisabled}
                        fontColor={COLORS.white}
                        onClick={() => {
                          if (!validateSideSettingMetals()) return
                          handleSave({ side_setting_master: filterData(masterData?.side_setting_master, ['id', 'sort_order', 'metal_master', 'is_default']) })
                        }}>
                        Save
                      </WebButton>
                    </div>
                  </>}
              {selectedBtn === 12 && <>
                <Box style={tableBox}>
                  <table style={{ width: '100%', height: "100%" }}>
                    <thead>
                      <tr>
                        <th style={thStyle} align='center'></th>
                        <th style={thStyle} align='center'>Active</th>
                        <th style={thStyle} align='center'>Default</th>
                        <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).natural)}>Natural</th>
                        <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).labGrown)}>Lab Grown</th>
                        <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).both)}>Both</th>
                      </tr>
                    </thead>
                    {masterData?.diamond_carat_size?.map((value: any, index: any) => {
                      return <tr key={value?.id}>
                        <td align='center' style={{ textAlign: 'left' }}>
                          {value?.value}
                        </td>
                        <td align='center'>
                          <Checkbox disabled={isDisabled} checked={value[configValue] === '1' ? true : false} onChange={(e) => {
                            const data = [...masterData.diamond_carat_size];
                            if (e.target.checked) {
                              data[index][configValue] = '1';
                            } else {
                              data[index][configValue] = '0';
                            }
                            setMasterData({ ...masterData, diamond_carat_size: data });
                          }} />
                        </td>
                        <td align='center'>
                          <Radio disabled={isDisabled} size='small' checked={value.is_default?.[configKey] === true} onChange={() => {
                            const data = [...masterData.diamond_carat_size];
                            data.forEach((item: any) => { item.is_default = { ...item.is_default, [configKey]: false }; });
                            data[index].is_default = { ...data[index].is_default, [configKey]: true };
                            setMasterData({ ...masterData, diamond_carat_size: data });
                          }} />
                        </td>
                        <td align='center'>
                          <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).natural} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).natural)} checked={value.diamond_type && value.diamond_type[configKey] === Diamond_type.Natural ? true : false} onChange={(e) => {
                            const data = [...masterData.diamond_carat_size];
                            if (value.diamond_type && value.diamond_type[configKey] === Diamond_type.Natural) {
                              data[index].diamond_type = {
                                ...data[index].diamond_type,
                                [configKey]: null
                              };
                            } else {
                              data[index].diamond_type = {
                                ...data[index].diamond_type,
                                [configKey]: Diamond_type.Natural
                              };
                            }
                            setMasterData({ ...masterData, diamond_carat_size: data });
                          }} />
                        </td><td align='center'>
                          <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).labGrown} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).labGrown)} checked={value.diamond_type && value.diamond_type[configKey] === Diamond_type.Lab_grown ? true : false} onChange={(e) => {
                            const data = [...masterData.diamond_carat_size];
                            if (value.diamond_type && value.diamond_type[configKey] === Diamond_type.Lab_grown) {
                              data[index].diamond_type = {
                                ...data[index].diamond_type,
                                [configKey]: null
                              };
                            } else {
                              data[index].diamond_type = {
                                ...data[index].diamond_type,
                                [configKey]: Diamond_type.Lab_grown
                              };
                            }
                            setMasterData({ ...masterData, diamond_carat_size: data });
                          }} />
                        </td><td align='center'>
                          <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).both} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).both)} checked={value.diamond_type && value.diamond_type[configKey] === Diamond_type.Both ? true : false} onChange={(e) => {
                            const data = [...masterData.diamond_carat_size];
                            if (value.diamond_type && value.diamond_type[configKey] === Diamond_type.Both) {
                              data[index].diamond_type = {
                                ...data[index].diamond_type,
                                [configKey]: null
                              };
                            } else {
                              data[index].diamond_type = {
                                ...data[index].diamond_type,
                                [configKey]: Diamond_type.Both
                              };
                            }
                            setMasterData({ ...masterData, diamond_carat_size: data });
                          }} />
                        </td>
                      </tr>;
                    })}
                  </table>
                </Box>
                <div style={{ display: 'flex', justifyContent: 'end', marginTop: 10 }}>
                  <WebButton
                    isLoading={isLoader}
                    variant="contained"
                    disabled={isDisabled}
                    fontColor={COLORS.white}
                    onClick={() => handleSave({ diamond_carat_size_master: filterData(masterData?.diamond_carat_size, ['id', 'diamond_type', 'is_default']) })}>
                    Save
                  </WebButton>
                </div>
              </>}
              {selectedBtn === 13 && <>
                <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 2 }}>
                  {sideSettingData?.map((t: any, index: any) => {
                    return (
                      <Grid item xs={12} lg={4} sm={6} md={3} key={index} >
                        <Label12SemiBold  sx={{mt:2,mb:1}}>
                            {t?.name}
                            <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                              ({`${imageMsg}: 300 x 300`})
                            </span>
                        </Label12SemiBold>
                        <SingleImageUpload
                          isOnlyImage={true}
                          onDrop={(file: any) => {
                            setSideSettingData((prev: any[]) =>
                              prev.map((item, i) =>
                                i === index
                                  ? {
                                    ...item,
                                    image: file,
                                    image_path: item?.image_path
                                  }
                                  : item
                              )
                            );
                          }}
                          setImageShow={setImageShow}
                          imageFile={t.image_path}
                          setIsDeletedImage={(val: any) => {
                            setSideSettingData((prev: any[]) =>
                              prev.map((item: any, i: any) => {
                                if (i === index) {
                                  return {
                                    ...item,
                                    image: item?.image,
                                    image_deleted: val === '1' ? '1' : '0',
                                    image_path: item?.image_path
                                  };
                                }

                                return item;
                              })
                            );
                          }}
                          required={false}
                          removeimage={'1'}
                          type='config_side_setting'
                        />
                      </Grid>
                    )
                  }
                  )}
                </Grid>
                <div style={{ display: 'flex', justifyContent: 'end', marginTop: 10 }}>
                  <WebButton
                    isLoading={loader}
                    variant="contained"
                    disabled={isDisabled}
                    fontColor={COLORS.white}
                    onClick={() => updateSideSettingImageList()}>
                    Save
                  </WebButton>
                </div>
              </>}
              {selectedBtn === 14 && <>
                <Box sx={tableBox}>
                  <table style={{ width: '100%' }}>
                    <tr>
                      <th align='center' style={thStyle}></th>
                      <th align='center' style={thStyle}>Active</th>
                      <th align='center' style={thStyle}>Default</th>
                      {masterData?.side_setting_master?.filter((t: any) => t[configValue] === "1").map((t: any) => {
                        return <th key={t?.id} align="center" style={thStyle}>{t.name}</th>;
                      })}
                      <th align="center" style={thStyle}>Sort Order</th>
                    </tr>
                    {masterData?.shank_master?.map((value: any, index: any) => <tr key={value?.id}>
                      <td align='center' style={{ textAlign: 'left', position: 'sticky', left: 0, backgroundColor: 'white', zIndex: 1 }}>
                        {value?.name}
                      </td>
                      <td align='center'>
                        <Checkbox disabled={isDisabled} checked={value[configValue] === '1' ? true : false} onChange={(e) => {
                          const data = [...masterData.shank_master];
                          if (e.target.checked) {
                            data[index][configValue] = "1";
                          } else {
                            data[index][configValue] = "0";
                          }
                          setMasterData({ ...masterData, shank_master: data });
                        }} />
                      </td>
                      <td align='center'>
                        <Radio disabled={isDisabled} size='small' checked={value.is_default?.[configKey] === true} onChange={() => {
                          const data = [...masterData.shank_master];
                          data.forEach((item: any) => { item.is_default = { ...item.is_default, [configKey]: false }; });
                          data[index].is_default = { ...data[index].is_default, [configKey]: true };
                          setMasterData({ ...masterData, shank_master: data });
                        }} />
                      </td>
                      {masterData?.side_setting_master?.filter((t: any) => t[configValue] === "1").map((t: any) => {
                        return <td align='center' key={t?.id}>
                          <Checkbox disabled={isDisabled} checked={value.side_setting && value.side_setting[configKey]?.includes(t.id)} onChange={(e) => {
                            const data = [...masterData.shank_master];
                            if (e.target.checked) {
                              const size = data[index].side_setting && data[index].side_setting[configKey] || [];
                              data[index].side_setting = {
                                [configKey]: [...size, t.id]
                              };
                            } else {
                              const size = data[index].side_setting[configKey].indexOf(t.id);
                              data[index].side_setting[configKey].splice(size, 1);
                            }
                            setMasterData({ ...masterData, shank_master: data });
                          }} />
                        </td>;
                      })}
                      <td align='center'>
                        <TextField disabled={isDisabled} size='small' type="number" value={value.sort_order && value.sort_order[configKey] ? value.sort_order[configKey] : ''} onChange={(e) => {
                          const data = [...masterData.shank_master];
                          data[index].sort_order = {
                            ...data[index].sort_order,
                            [configKey]: parseInt(e.target.value)
                          };
                          setMasterData({ ...masterData, shank_master: data });
                        }} />
                      </td>
                    </tr>)}
                  </table>
                </Box>
                <div style={{ display: 'flex', justifyContent: 'end', marginTop: 10 }}>
                  <WebButton
                    isLoading={isLoader}
                    variant="contained"
                    disabled={isDisabled}
                    fontColor={COLORS.white}
                    isLoader={loader}
                    onClick={() => handleSave({ shank_master: filterData(masterData?.shank_master, ['id', 'sort_order', 'side_setting', 'is_default']) })}>
                    Save
                  </WebButton>
                </div>
              </>}
              {selectedBtn === 15 && <>
                <Box sx={tableBox}>
                  <table style={{ width: '100%' }}>
                    <thead>
                      <tr>
                        <th align='center' style={thStyle}></th>
                        <th align='center' style={thStyle}>Active</th>
                        <th align='center' style={thStyle}>Default</th>
                        {masterData?.diamond_carat_size?.filter((t: any) => t[configValue] === "1").map((t: any) => {
                          return <th key={t?.id} align="center" style={thStyle}>{t.value}</th>;
                        })}
                        {masterData?.diamond_shape?.filter((t: any) => t[configValue] === "1").map((t: any) => {
                          return <th key={t?.id} align="center" style={thStyle}>{t.name}</th>;
                        })}
                        <th align="center" style={{ ...thStyle }}>Sort Order</th>
                      </tr>
                    </thead>
                    {masterData?.head_master?.map((value: any, index: any) => <tr key={value?.id}>
                      <td align='center' style={{ textAlign: 'left', position: 'sticky', left: 0, backgroundColor: 'white', zIndex: 1 }}>
                        {value?.name}
                      </td>
                      <td align='center'>
                        <Checkbox checked={value[configValue] === '1' ? true : false} onChange={(e) => {
                          const data = [...masterData.head_master];
                          if (e.target.checked) {
                            data[index][configValue] = "1";
                          } else {
                            data[index][configValue] = "0";
                          }
                          setMasterData({ ...masterData, head_master: data });
                        }} />
                      </td>
                      <td align='center'>
                        <Radio disabled={isDisabled} size='small' checked={value.is_default?.[configKey] === true} onChange={() => {
                          const data = [...masterData.head_master];
                          data.forEach((item: any) => { item.is_default = { ...item.is_default, [configKey]: false }; });
                          data[index].is_default = { ...data[index].is_default, [configKey]: true };
                          setMasterData({ ...masterData, head_master: data });
                        }} />
                      </td>
                      {masterData?.diamond_carat_size?.filter((t: any) => t[configValue] === "1").map((t: any) => {
                        return <td align='center' key={t?.id}>
                          <Checkbox disabled={isDisabled} checked={value.diamond_size && value.diamond_size[configKey]?.includes(t.id)} onChange={(e) => {
                            const data = [...masterData.head_master];
                            if (e.target.checked) {
                              const size = data[index].diamond_size && data[index].diamond_size[configKey] || [];
                              data[index].diamond_size = {
                                [configKey]: [...size, t.id]
                              };
                            } else {
                              const size = data[index].diamond_size[configKey].indexOf(t.id);
                              data[index].diamond_size[configKey].splice(size, 1);
                            }
                            setMasterData({ ...masterData, head_master: data });
                          }} />
                        </td>;
                      })}
                      {masterData?.diamond_shape?.filter((t: any) => t[configValue] === "1").map((t: any) => {
                        return <td align='center' key={t?.id}>
                          <Checkbox disabled={isDisabled} checked={value.diamond_shape && value.diamond_shape[configKey]?.includes(t.id)} onChange={(e) => {
                            const data = [...masterData.head_master];
                            if (e.target.checked) {
                              const size = data[index].diamond_shape && data[index].diamond_shape[configKey] || [];
                              data[index].diamond_shape = {
                                [configKey]: [...size, t.id]
                              };
                            } else {
                              const size = data[index].diamond_shape[configKey].indexOf(t.id);
                              data[index].diamond_shape[configKey].splice(size, 1);
                            }
                            setMasterData({ ...masterData, head_master: data });
                          }} />
                        </td>;
                      })}
                      <td align='center'>
                        <TextField disabled={isDisabled} size='small' type="number" value={value.sort_order && value.sort_order[configKey] ? value.sort_order[configKey] : ''} onChange={(e) => {
                          const data = [...masterData.head_master];
                          data[index].sort_order = {
                            ...data[index].sort_order,
                            [configKey]: parseInt(e.target.value)
                          };
                          setMasterData({ ...masterData, head_master: data });
                        }} />
                      </td>
                    </tr>)}
                  </table>
                </Box>

                <div style={{ display: 'flex', justifyContent: 'end', marginTop: 10 }}>
                  <WebButton
                    isLoading={isLoader}
                    variant="contained"
                    disabled={isDisabled}
                    fontColor={COLORS.white}
                    onClick={() => handleSave({ head_master: filterData(masterData?.head_master, ['id', 'sort_order', 'diamond_type', 'diamond_size', 'diamond_shape', 'is_default']) })}>
                    Save
                  </WebButton>
                </div>
              </>}
              {selectedBtn === 16 && <>
                <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 2 }}>
                  {headImageUpload?.map((t: any, index: any) => {
                    return (
                      <Grid item xs={12} lg={4} sm={6} md={3} key={index} >
                        <Label12SemiBold  sx={{mt:2,mb:1}}>
                            {t?.name}
                            <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                              ({`${imageMsg}: 300 x 300`})
                            </span>
                        </Label12SemiBold>
                        <SingleImageUpload
                          isOnlyImage={true}
                          onDrop={(file: any) => {
                            setHeadImageUpload((prev: any[]) =>
                              prev.map((item, i) =>
                                i === index
                                  ? {
                                    ...item,
                                    image: file,
                                    image_path: item?.image_path
                                  }
                                  : item
                              )
                            );
                          }}
                          setImageShow={setImageShow}
                          imageFile={t.image_path}
                          setIsDeletedImage={(val: any) => {
                            setHeadImageUpload((prev: any[]) =>
                              prev.map((item: any, i: any) => {
                                if (i === index) {
                                  return {
                                    ...item,
                                    image: item?.image,
                                    image_deleted: val === '1' ? '1' : '0',
                                    image_path: item?.image_path
                                  };
                                }

                                return item;
                              })
                            );
                          }}
                          required={false}
                          removeimage={'1'}
                          type='config_side_setting'
                        />
                      </Grid>
                    )
                  }
                  )}
                </Grid>
                <div style={{ display: 'flex', justifyContent: 'end', marginTop: 10 }}>
                  <WebButton
                    isLoading={loader}
                    variant="contained"
                    disabled={isDisabled}
                    fontColor={COLORS.white}
                    onClick={() => updateHeadImageList()}>
                    Save
                  </WebButton>
                </div>
              </>}
              {selectedBtn === 17 && <>
                <Box style={tableBox}>
                  <table style={{ width: '100%' }}>
                    <tr>
                      <th align='center' style={thStyle}></th>
                      <th align='center' style={thStyle}>Active</th>
                      <th align='center' style={thStyle}>Default</th>
                      <th align='center' style={thStyle}>Sort Order</th>

                    </tr>
                    {masterData?.stud_back_master?.map((value: any, index: any) => <tr key={value?.id}>
                      <td align='center' style={{ textAlign: 'left' }}>
                        {value?.name}
                      </td>
                      <td align='center'>
                        <Checkbox disabled={isDisabled} checked={value[configValue] === '1' ? true : false} onChange={(e) => {
                          const data = [...masterData?.stud_back_master];
                          if (e.target.checked) {
                            data[index][configValue] = "1";
                          } else {
                            data[index][configValue] = "0";
                          }
                          setMasterData({ ...masterData, stud_back_master: data });
                        }} />
                      </td>
                      <td align='center'>
                        <Radio disabled={isDisabled} size='small' checked={value.is_default?.[configKey] === true} onChange={() => {
                          const data = [...masterData.stud_back_master];
                          data.forEach((item: any) => { item.is_default = { ...item.is_default, [configKey]: false }; });
                          data[index].is_default = { ...data[index].is_default, [configKey]: true };
                          setMasterData({ ...masterData, stud_back_master: data });
                        }} />
                      </td>

                      <td align='center'>
                        <TextField disabled={isDisabled} size='small' type="number" value={value?.sort_order && value?.sort_order[configKey] ? value?.sort_order[configKey] : ''} onChange={(e) => {
                          const data = [...masterData?.stud_back_master];
                          data[index].sort_order = {
                            ...data[index]?.sort_order,
                            [configKey]: parseInt(e.target.value)
                          };
                          setMasterData({ ...masterData, stud_back_master: data });
                        }} />
                      </td>
                    </tr>)}
                  </table>
                </Box>
                <div style={{ display: 'flex', justifyContent: 'end', marginTop: 10 }}>
                  <WebButton
                    isLoading={isLoader}
                    variant="contained"
                    disabled={isDisabled}
                    fontColor={COLORS.white}
                    onClick={() => handleSave({ stud_back_master: filterData(masterData?.stud_back_master, ['id', 'sort_order', 'is_default']) })}>
                    Save
                  </WebButton>
                </div>
              </>}
              {selectedBtn === 18 && <>
                <Box sx={tableBox}>
                  <table style={{ width: '100%' }}>
                    <thead>
                      <tr>
                        <th align='center' style={thStyle}></th>
                        <th align='center' style={thStyle}>Active</th>
                        <th align='center' style={thStyle}>Default</th>
                        {masterData?.stud_back_master?.filter((t: any) => t[configValue] === "1")?.map((t: any) => {

                          return <th key={t?.id} align="center" style={thStyle}>{t?.name}</th>;
                        })}

                        <th align="center" style={{ ...thStyle }}>Sort Order</th>
                      </tr>
                    </thead>
                    {masterData?.stud_push_master?.map((value: any, index: any) => <tr key={value?.id}>
                      <td align='center' style={{ textAlign: 'left', position: 'sticky', left: 0, backgroundColor: 'white', zIndex: 1 }}>
                        {value?.name}
                      </td>
                      <td align='center'>
                        <Checkbox checked={value[configValue] === '1' ? true : false} onChange={(e) => {
                          const data = [...masterData.stud_push_master];
                          if (e.target.checked) {
                            data[index][configValue] = "1";
                          } else {
                            data[index][configValue] = "0";
                          }
                          setMasterData({ ...masterData, stud_push_master: data });
                        }} />
                      </td>
                      <td align='center'>
                        <Radio disabled={isDisabled} size='small' checked={value.is_default?.[configKey] === true} onChange={() => {
                          const data = [...masterData.stud_push_master];
                          data.forEach((item: any) => { item.is_default = { ...item.is_default, [configKey]: false }; });
                          data[index].is_default = { ...data[index].is_default, [configKey]: true };
                          setMasterData({ ...masterData, stud_push_master: data });
                        }} />
                      </td>
                      {masterData?.stud_back_master?.filter((t: any) => t[configValue] === "1").map((t: any) => {
                        return <td align='center' key={t?.id}>
                          <Checkbox disabled={isDisabled} checked={value?.back_type_id && value?.back_type_id[configKey]?.includes(t?.id)} onChange={(e) => {
                            const data = [...masterData?.stud_push_master];
                            if (e.target.checked) {
                              const pushList = data[index]?.back_type_id && data[index].back_type_id[configKey] || [];
                              data[index].back_type_id = {
                                [configKey]: [...pushList, t.id]
                              };
                            } else {
                              const pushList = data[index].back_type_id[configKey].indexOf(t.id);
                              data[index].back_type_id[configKey].splice(pushList, 1);
                            }
                            setMasterData({ ...masterData, stud_push_master: data });
                          }} />
                        </td>;
                      })}
                      <td align='center'>
                        <TextField disabled={isDisabled} size='small' type="number" value={value?.sort_order && value?.sort_order[configKey] ? value?.sort_order[configKey] : ''} onChange={(e) => {
                          const data = [...masterData?.stud_push_master];
                          data[index].sort_order = {
                            ...data[index]?.sort_order,
                            [configKey]: parseInt(e.target.value)
                          };
                          setMasterData({ ...masterData, stud_push_master: data });
                        }} />
                      </td>
                    </tr>)}
                  </table>
                </Box>

                <div style={{ display: 'flex', justifyContent: 'end', marginTop: 10 }}>
                  <WebButton
                    isLoading={isLoader}
                    variant="contained"
                    disabled={isDisabled}
                    fontColor={COLORS.white}
                    onClick={() => handleSave({ stud_push_master: filterData(masterData?.stud_push_master, ['id', 'sort_order', 'back_type_id', 'is_default']) })}>
                    Save
                  </WebButton>
                </div>
              </>}
              {selectedBtn === 19 && <>
                <Box sx={tableBox}>
                  <table style={{ width: '100%' }}>
                    <tr>
                      <th align='center' style={thStyle}></th>
                      <th align='center' style={thStyle}>Active</th>
                      <th align='center' style={thStyle}>Center Default</th>
                      {showSideStoneType && <th align='center' style={thStyle}>Side Default</th>}
                      {isThreeStone && <th align='center' style={thStyle}>Head Default</th>}
                      {showSideStoneType &&diamondType?.map((t: any) => {
                        return <th key={t?.id} align="center" style={thStyle}>{t.name}</th>;
                      })}
                      <th align="center" style={thStyle}>Sort Order</th>
                    </tr>
                    {masterData?.stone_type_master?.map((value: any, index: any) => <tr key={value?.id}>
                      <td align='center' style={{ textAlign: 'left', position: 'sticky', left: 0, backgroundColor: 'white', zIndex: 1 }}>
                        {value?.diamond_name}
                      </td>
                      <td align='center'>
                        <Checkbox disabled={isDisabled} checked={value[configValue] === '1' ? true : false} onChange={(e) => {
                          const data = [...masterData.stone_type_master];
                          if (e.target.checked) {
                            data[index][configValue] = "1";
                          } else {
                            data[index][configValue] = "0";
                          }
                          setMasterData({ ...masterData, stone_type_master: data });
                        }} />
                      </td>
                      <td align='center'>
                        <Radio disabled={isDisabled} size='small' checked={value.is_default?.[configKey] === true} onChange={() => {
                          const data = [...masterData.stone_type_master];
                          data.forEach((item: any) => { item.is_default = { ...item.is_default, [configKey]: false }; });
                          data[index].is_default = { ...data[index].is_default, [configKey]: true };
                          setMasterData({ ...masterData, stone_type_master: data });
                        }} />
                      </td>
                      {showSideStoneType && <td align='center'>
                        <Radio disabled={isDisabled} size='small' checked={value.is_default_side?.[configKey] === true} onChange={() => {
                          const data = [...masterData.stone_type_master];
                          data.forEach((item: any) => { item.is_default_side = { ...item.is_default_side, [configKey]: false }; });
                          data[index].is_default_side = { ...data[index].is_default_side, [configKey]: true };
                          setMasterData({ ...masterData, stone_type_master: data });
                        }} />
                      </td>}
                      {isThreeStone && <td align='center'>
                        <Radio disabled={isDisabled} size='small' checked={value.is_default_head?.[configKey] === true} onChange={() => {
                          const data = [...masterData.stone_type_master];
                          data.forEach((item: any) => { item.is_default_head = { ...item.is_default_head, [configKey]: false }; });
                          data[index].is_default_head = { ...data[index].is_default_head, [configKey]: true };
                          setMasterData({ ...masterData, stone_type_master: data });
                        }} />
                      </td>}
                      {showSideStoneType &&diamondType?.map((t: any) => {
                        return <td align='center' key={t?.id}>
                          <Checkbox disabled={isDisabled} checked={value.stone_type && value.stone_type[configKey]?.includes(t.id)} onChange={(e) => {
                            const data = [...masterData.stone_type_master];
                            if (e.target.checked) {
                              const tone = data[index].stone_type && data[index].stone_type[configKey] || [];
                              data[index].stone_type = {
                                [configKey]: [...tone, t.id]
                              };
                            } else {
                              const size = data[index].stone_type[configKey].indexOf(t.id);
                              data[index].stone_type[configKey].splice(size, 1);
                            }
                            setMasterData({ ...masterData, stone_type_master: data });
                          }} />
                        </td>;
                      })}
                      <td align='center'>
                        <TextField disabled={isDisabled} size='small' type="number" value={value.sort_order && value.sort_order[configKey] ? value.sort_order[configKey] : ''} onChange={(e) => {
                          const data = [...masterData.stone_type_master];
                          data[index].sort_order = {
                            ...data[index].sort_order,
                            [configKey]: parseInt(e.target.value)
                          };
                          setMasterData({ ...masterData, stone_type_master: data });
                        }} />
                      </td>
                    </tr>)}
                  </table>
                </Box>
                <div style={{ display: 'flex', justifyContent: 'end', marginTop: 10 }}>
                  <WebButton
                    isLoading={isLoader}
                    variant="contained"
                    disabled={isDisabled}
                    fontColor={COLORS.white}
                    isLoader={loader}
                    onClick={() => handleSave({ stone_type_master: filterData(masterData?.stone_type_master, ['id', 'sort_order', 'stone_type', 'is_default', 'is_default_side', ...(isThreeStone ? ['is_default_head'] : [])]) })}>
                    Save
                  </WebButton>
                </div>
              </>}
              {selectedBtn === 20 && showSideDiamondCut && <>
                <Box sx={{ ...tableBox, overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderSpacing: '6px 4px' }}>
                    <tr>
                      <th align='center' style={{ ...thStyle, position: 'sticky', left: 0, zIndex: 3 }}></th>
                      <th align='center' style={thStyle}>Active</th>
                      <th align='center' style={thStyle}>Default</th>
                      <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).natural)}>Natural</th>
                      <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).labGrown)}>Lab Grown</th>
                      <th align='center' style={disabledOptionTextStyle(getStoneTypeCheckboxDisabled(null).both)}>Both</th>
                      <th align="center" style={thStyle}>Sort Order</th>
                    </tr>
                    {masterData?.side_diamond_cuts?.map((value: any, index: any) => <tr key={value?.id}>
                      <td align='center' style={{ textAlign: 'left', position: 'sticky', left: 0, backgroundColor: 'white', zIndex: 1 }}>
                        {value?.value}
                      </td>
                      <td align='center'>
                        <Checkbox disabled={isDisabled} checked={value[configValue] === '1' ? true : false} onChange={(e) => {
                          const data = [...masterData.side_diamond_cuts];
                          if (e.target.checked) {
                            data[index][configValue] = "1";
                          } else {
                            data[index][configValue] = "0";
                          }
                          setMasterData({ ...masterData, side_diamond_cuts: data });
                        }} />
                      </td>
                      <td align='center'>
                        <Radio disabled={isDisabled} size='small' checked={value.is_default?.[configKey] === true} onChange={() => {
                          const data = [...masterData.side_diamond_cuts];
                          data.forEach((item: any) => { item.is_default = { ...item.is_default, [configKey]: false }; });
                          data[index].is_default = { ...data[index].is_default, [configKey]: true };
                          setMasterData({ ...masterData, side_diamond_cuts: data });
                        }} />
                      </td>
                      <td align='center'>
                        <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).natural} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).natural)} checked={value.diamond_type_side && value.diamond_type_side[configKey] === Diamond_type.Natural ? true : false} onChange={(e) => {
                          const data = [...masterData.side_diamond_cuts];
                          data[index].diamond_type_side = {
                            ...data[index].diamond_type_side,
                            [configKey]: value.diamond_type_side && value.diamond_type_side[configKey] === Diamond_type.Natural ? null : Diamond_type.Natural
                          };
                          setMasterData({ ...masterData, side_diamond_cuts: data });
                        }} />
                      </td>
                      <td align='center'>
                        <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).labGrown} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).labGrown)} checked={value.diamond_type_side && value.diamond_type_side[configKey] === Diamond_type.Lab_grown ? true : false} onChange={(e) => {
                          const data = [...masterData.side_diamond_cuts];
                          data[index].diamond_type_side = {
                            ...data[index].diamond_type_side,
                            [configKey]: value.diamond_type_side && value.diamond_type_side[configKey] === Diamond_type.Lab_grown ? null : Diamond_type.Lab_grown
                          };
                          setMasterData({ ...masterData, side_diamond_cuts: data });
                        }} />
                      </td>
                      <td align='center'>
                        <Checkbox disabled={isDisabled || getStoneTypeCheckboxDisabled(value).both} sx={disabledCheckboxSx(isDisabled || getStoneTypeCheckboxDisabled(value).both)} checked={value.diamond_type_side && value.diamond_type_side[configKey] === Diamond_type.Both ? true : false} onChange={(e) => {
                          const data = [...masterData.side_diamond_cuts];
                          data[index].diamond_type_side = {
                            ...data[index].diamond_type_side,
                            [configKey]: value.diamond_type_side && value.diamond_type_side[configKey] === Diamond_type.Both ? null : Diamond_type.Both
                          };
                          setMasterData({ ...masterData, side_diamond_cuts: data });
                        }} />
                      </td>
                      <td align='center'>
                        <TextField disabled={isDisabled} size='small' type="number" value={value.sort_order_side && value.sort_order_side[configKey] ? value.sort_order_side[configKey] : ''} onChange={(e) => {
                          const data = [...masterData.side_diamond_cuts];
                          data[index].sort_order_side = {
                            ...data[index].sort_order_side,
                            [configKey]: parseInt(e.target.value)
                          };
                          setMasterData({ ...masterData, side_diamond_cuts: data });
                        }} />
                      </td>
                    </tr>)}
                  </table>
                </Box>
                <div style={{ display: 'flex', justifyContent: 'end', marginTop: 10 }}>
                  <WebButton
                    isLoading={isLoader}
                    variant="contained"
                    disabled={isDisabled}
                    fontColor={COLORS.white}
                    onClick={() => handleSave({
                      side_diamond_cuts: masterData?.side_diamond_cuts
                        ?.filter((item: any) => `${item[configValue]}` === '1')
                        ?.map((item: any) => ({
                          id: item?.id,
                          sort_order: item?.sort_order_side?.[configKey],
                          diamond_type: item?.diamond_type_side?.[configKey],
                          stone_id: item?.stone_id_side?.[configKey],
                          is_default:item?.is_default?.[configKey]
                        }))
                    })}>
                    Save
                  </WebButton>
                </div>
              </>}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </>
  )
}

export default ConfigSetting

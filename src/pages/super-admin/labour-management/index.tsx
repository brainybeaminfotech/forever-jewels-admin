import { Box, Card, CardContent, Grid, TextField, Typography, Button, Divider } from "@mui/material";
import { useForm } from "react-hook-form";
import { useContext, useEffect, useState } from "react";
import { Icon } from "@iconify/react";
import { ADD_LABOUR_CHARGE, ADD_PRODUCT_DROPDOWN_LIST_ADD_PRODUCT, CHANGE_CHARGE_STATUS, DELETE_LABOUR_CHARGE, EDIT_LABOUR_CHARGE, GET_LABOUR_CHARGE, GOLD_KT_MASTER_SETTING } from "src/services/AdminServices";
import { appErrors } from "src/AppConstants";
import toast from "react-hot-toast";
import { CompanyInfoContext } from "src/context/company_info";
import { ChargeType } from "src/data/enum";
import DeleteDataModel from "src/customComponents/delete-model";
import { set } from "nprogress";

const LabourManagementPage = () => {
    const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm();
  const [selectedMetal, setSelectedMetal] = useState<any>(null);
  const [selectedKarat, setSelectedKarat] = useState<any>(null);
  const [chargeLogic, setChargeLogic] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('chargeLogic') || ChargeType.Fixed;
    }
    return ChargeType.Fixed;
  });
  const [metalData, setMetalData] = useState<any>(null);
  const [metalKarat, setMetalKarat] = useState<any>(null);
  const [labourChargeData, setLabourChargeData] = useState<any>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState<boolean>(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [editorOpen, setEditorOpen] = useState<boolean>(false);
  const [editorKaratData, setEditorKaratData] = useState<any>(null);
  const [isFieldDisabled, setIsFieldDisabled] = useState<boolean>(false);

  // ********** Context and constants **********

    const { companyInfo } = useContext(CompanyInfoContext)

    const karatValueFromContext = companyInfo?.web_setting?.metal_karat_value || null;

    const goldId = companyInfo?.web_setting?.metal_gold_id;
    const defaultCurrency = companyInfo?.default_currency?.symbol
    // ********** Dropdown Data API Call **********

    const getAllDropDownData = async () => {
      try {
        const data = await ADD_PRODUCT_DROPDOWN_LIST_ADD_PRODUCT();
        const sortedData = [...data?.data?.metal_list].sort((a, b) => {
         
          // If names are equal, sort by id
          if (a?.id < b?.id) return -1;
          if (a?.id > b?.id) return 1;
          
          return 0;
        });
        setMetalData(sortedData);
        
        const savedMetalId = typeof window !== 'undefined' ? sessionStorage.getItem('selectedMetalId') : null;
        const restoredMetal = savedMetalId ? sortedData.find((m: any) => m.id.toString() === savedMetalId) : null;
        setSelectedMetal(restoredMetal || sortedData?.[0]);

        const sortDataMetalKarat = [...data?.data?.metal_karat].sort((a, b) => {
         
          // If names are equal, sort by id
          if (a?.id < b?.id) return -1;
          if (a?.id > b?.id) return 1;

          return 0;
        });

        setMetalKarat(sortDataMetalKarat)
        setSelectedKarat(sortDataMetalKarat?.[0]);
      } catch (e: any) {
        toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
      }
    }

    // ********** Labour Charge Data API Call **********

    const getLabourChargeData = async () => {
      try {
        const data = await GET_LABOUR_CHARGE();
        setLabourChargeData(data?.data);
      } catch (e: any) {
        toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
      }
    }

    // ********** Add Labour Charge API Call **********

    const addLabourChargeData = async (data:any) => {
      const payload: any = {
        id_metal: selectedMetal?.id,
        charge_type: chargeLogic,
        value: data?.labourValue
      };
      if (selectedMetal?.id === goldId) {
        payload.id_karat = selectedKarat?.id;
      }

      try {
        const data = await ADD_LABOUR_CHARGE(payload)
        if (data?.code === 200) {
          toast.success('Labour charge added successfully')
          getLabourChargeData()
          reset()
        } else {
          toast.error(data?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }
      } catch (e: any) {
        toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    }

    // ********** Edit Karat Rules **********

    const editLabourChargeData = async (data:any) => {
      const payload: any = {
        id_metal: selectedMetal?.id,
        charge_type: editorKaratData?.charge_type,
        value: data?.labourValue
      };
      if (selectedMetal?.id === goldId) {
        payload.id_karat = editorKaratData?.id_karat;
      }

      try {
        const data = await EDIT_LABOUR_CHARGE(editorKaratData?.id, payload)
        if (data?.code === 200) {
          toast.success('Labour charge updated successfully')
          getLabourChargeData()
          reset()
          setEditorOpen(false);
            setSelectedKarat(metalKarat?.[0])
        } else {
          toast.error(data?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }
      } catch (e: any) {
        toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    }

    const handleEditKaratRules = (karat:any) => {
      setEditorOpen(true);
      setEditorKaratData(karat);
      setSelectedKarat(metalKarat?.find((k: any) => k?.id === karat?.id_karat));
      setChargeLogic(karat?.charge_type);
      setSelectedMetal(metalData?.find((m: any) => m?.id === karat?.id_metal));
      setValue('labourValue', karat?.value);
      setIsFieldDisabled(false);
    }

    // ********** Delete Karat Rules **********

    const deleteLabourCharge = async () => {
      try{
        const data = await DELETE_LABOUR_CHARGE(deleteId);
        if (data?.code === 200) {
          toast.success('Labour charge deleted successfully')
          getLabourChargeData()
          setDeleteDialogOpen(false);
        } else {
          toast.error(data?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }
      } catch (e: any) {
        toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    }

    const handleDeleteKaratRules = (rules:any) => {
      setDeleteDialogOpen(true);
      setDeleteId(rules?.id);
    }

    //********** Change Charge Type API Call **********

    const handleChargeTypeChange = async (chargeType: string) => {
      const isMetalPresent = labourChargeData?.some((rule: any) => rule?.id_metal === selectedMetal?.id);
      if (!isMetalPresent) return;

      try {
        const data = await CHANGE_CHARGE_STATUS(chargeType, selectedMetal?.id);
        if (data?.code === 200) {
          getLabourChargeData()
        } else {
          toast.error(data?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
        }
      } catch (e: any) {
        toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      }
    }


    // ********** Form Submit Handler **********

    const handleOnSubmit = (data:any) => {
      if (editorOpen) {
        editLabourChargeData(data);
      } else {
        addLabourChargeData(data);
      }
    }

    // ********** useEffect **********

    useEffect(() => {
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('chargeLogic', chargeLogic);
        if (selectedMetal?.id) {
          sessionStorage.setItem('selectedMetalId', selectedMetal.id.toString());
        }
      }
    }, [chargeLogic, selectedMetal]);

    useEffect(() => {
      if (selectedMetal && labourChargeData) {
        let existingRule = null;
        if (selectedMetal.id === goldId) {
          if (selectedKarat) {
            existingRule = labourChargeData.find(
              (rule: any) => rule.id_metal === selectedMetal.id && rule.id_karat === selectedKarat.id && rule.charge_type === ChargeType.PerGram
            );
          }
        } else {
          existingRule = labourChargeData.find(
            (rule: any) => rule.id_metal === selectedMetal.id && rule.charge_type === ChargeType.PerGram
          );
        }

        if (existingRule && !editorOpen) {
          setValue('labourValue', existingRule.value);
          setIsFieldDisabled(true);
        } else if (!editorOpen) {
          setValue('labourValue', '');
          setIsFieldDisabled(false);
        }
      }
    }, [selectedMetal, selectedKarat, labourChargeData, editorOpen]);


    useEffect(() => {
      getAllDropDownData();
      getLabourChargeData();
    }, []);


    useEffect(() => {
      if(labourChargeData && selectedMetal) {
        const existingRule = labourChargeData?.find(
          (rule: any) => rule?.id_metal === selectedMetal?.id
        );

        if (existingRule) {
          setChargeLogic(existingRule?.charge_type);
        }
      }
    },[labourChargeData, selectedMetal]);

  return (
    <Box>
      <Card sx={{ borderRadius: 3, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
        <CardContent sx={{ p: { xs: 3, md: 5 } }}>
          <Typography sx={{ mb: 5, fontWeight: 600, fontSize: '23px', fontFamily:'Montserrat' }}>Labour Management</Typography>

          {/* Step 01: Select Metal */}
          <Box sx={{ mb: 5 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
              {/* <Icon icon="mdi:crown" style={{ color: '#000', fontSize: '18px' }} /> */}
              <Typography
                variant='subtitle2'
                sx={{ fontWeight: 600, textTransform: 'uppercase', fontSize: '11px', letterSpacing: 1, fontFamily: 'Montserrat' }}
              >
                Select Metal
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              {metalData?.map((metal: any) => (
                <Button
                  key={metal?.id}
                  disabled={editorOpen}
                  variant={selectedMetal?.id === metal?.id ? 'contained' : 'outlined'}
                  onClick={() => setSelectedMetal(metal)}
                  sx={{
                    backgroundColor: selectedMetal?.id === metal?.id ? '#000' : 'transparent',
                    color: selectedMetal?.id === metal?.id ? '#fff' : '#000',
                    border: '1px solid #ddd',
                    borderRadius: 2,
                    px: 4,
                    py: 1,
                    textTransform: 'uppercase',
                    fontWeight: 600,
                    '&:hover': {
                      backgroundColor: selectedMetal?.id === metal?.id ? '#000' : '#f5f5f5'
                    },
                    fontFamily: 'Montserrat'
                  }}
                >
                  {metal?.name}
                </Button>
              ))}
            </Box>
          </Box>

          <Grid container spacing={4}>
            {/* Step 02: Karat / Purity */}
            <Grid item xs={12} md={8}>
              {selectedMetal?.id === goldId && (
                <Box>
                  <Typography
                    variant='subtitle2'
                    sx={{ mb: 2.5, fontWeight: 600, textTransform: 'uppercase', fontSize: '11px', letterSpacing: 1, fontFamily: 'Montserrat' }}
                  >
                    Karat / Purity
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                    {metalKarat?.map((karat: any) => (
                      <Button
                        key={karat.id}
                        variant={selectedKarat?.id === karat?.id ? 'contained' : 'outlined'}
                        onClick={() => setSelectedKarat(karat)}
                        disabled={editorOpen}
                        sx={{
                          backgroundColor: selectedKarat?.id === karat?.id ? '#000' : 'transparent',
                          color: selectedKarat?.id === karat?.id ? '#fff' : '#000',
                          border: '1px solid #ddd',
                          borderRadius: 2,
                          px: 3,
                          py: 1,
                          minWidth: '80px',
                          textTransform: 'uppercase',
                          fontWeight: 600,
                          '&:hover': {
                            backgroundColor: selectedKarat?.id === karat?.id ? '#000' : '#f5f5f5'
                          },
                          fontFamily: 'Montserrat'
                        }}
                      >
                        {karat?.name}
                        {karatValueFromContext ? karatValueFromContext : ''}
                      </Button>
                    ))}
                  </Box>
                </Box>
              )}
            </Grid>

            {/* Step 03: Charge Logic */}
            <Grid item xs={12} md={4}>
              <Typography
                variant='subtitle2'
                sx={{ mb: 2.5, fontWeight: 600, textTransform: 'uppercase', fontSize: '11px', letterSpacing: 1, fontFamily: 'Montserrat' }}
              >
                Charge Logic for {selectedMetal?.name}
              </Typography>
              <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <Button
                  disabled={editorOpen}
                  variant={chargeLogic === ChargeType.Fixed ? 'contained' : 'outlined'}
                  onClick={() => {
                    setChargeLogic(ChargeType.Fixed)
                    handleChargeTypeChange(ChargeType.Fixed)
                  }}
                  sx={{
                    backgroundColor: chargeLogic === ChargeType.Fixed ? '#000' : 'transparent',
                    color: chargeLogic === ChargeType.Fixed ? '#fff' : '#000',
                    border: '1px solid #ddd',
                    borderRadius: 2,
                    px: 3,
                    py: 1,
                    flex: 1,
                    textTransform: 'uppercase',
                    fontWeight: 600,
                    '&:hover': {
                      backgroundColor: chargeLogic === ChargeType.Fixed ? '#000' : '#f5f5f5'
                    },
                    fontFamily: 'Montserrat'
                  }}
                >
                  Fixed
                </Button>
                <Button
                disabled={editorOpen}
                  variant={chargeLogic === ChargeType.PerGram ? 'contained' : 'outlined'}
                  onClick={() => {
                    setChargeLogic(ChargeType.PerGram)
                  handleChargeTypeChange(ChargeType.PerGram)
                  }}
                  sx={{
                    backgroundColor: chargeLogic === ChargeType.PerGram ? '#000' : 'transparent',
                    color: chargeLogic === ChargeType.PerGram ? '#fff' : '#000',
                    border: '1px solid #ddd',
                    borderRadius: 2,
                    px: 3,
                    py: 1,
                    flex: 1,
                    textTransform: 'uppercase',
                    fontWeight: 600,
                    '&:hover': {
                      backgroundColor: chargeLogic === ChargeType.PerGram ? '#000' : '#f5f5f5'
                    },
                    fontFamily: 'Montserrat'
                  }}
                >
                  Per Gram
                </Button>
              </Box>
            </Grid>
          </Grid>

          {/* Conditional Rendering based on Charge Logic */}
          {chargeLogic === ChargeType.PerGram ? (
            <>
              {/* Step 04: Assign Value - For Per Gram */}
              <Box sx={{ mt: 6 }}>
                <Typography
                  variant='subtitle2'
                  sx={{ mb: 3, fontWeight: 600, textTransform: 'uppercase', fontSize: '11px', letterSpacing: 1, fontFamily: 'Montserrat' }}
                >
                  Assign Value
                </Typography>
                <Box
                  sx={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 2, alignItems: 'start', width: '100%' }}
                >
                  <form onSubmit={handleSubmit(handleOnSubmit)} style={{ display: 'flex', width: '100%', gap: 8 }}>
                      <TextField
                      size='small'
                      type='number'
                      disabled={isFieldDisabled}
                      inputProps={{ min: 0, step: 'any', pattern: '[0-9]*' }}
                      placeholder='00.00'
                      sx={{
                        width: '100%',
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                          backgroundColor: isFieldDisabled ? '#f0f0f0' : '#f5f5f5',
                          fontFamily: 'Montserrat'
                        },
                        '& .MuiFormHelperText-root': {
                          fontFamily: 'Montserrat'
                        }
                      }}
                      InputProps={{
                        startAdornment: (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: 1 }}>
                           <Typography sx={{ color: '#B8860B', fontSize: '18px', fontWeight: 600, fontFamily: 'Montserrat' }}>{defaultCurrency}</Typography>
                          </Box>
                        )
                      }}
                      {...register('labourValue', {
                        required: 'Value is required',
                        pattern: {
                          value: /^\d+(\.\d{1,2})?$/,
                          message: 'Only numbers allowed'
                        },
                        validate: (value:any) => value > 0 || 'Value must be greater than 0'
                      })}
                      error={!!errors.labourValue}
                      helperText={(errors.labourValue?.message as string) || ''}
                    />
                    <Box sx={{ display: 'flex', gap: 2 }}>
                      <Button
                        type='submit'
                        variant='contained'
                        disabled={isFieldDisabled && !editorOpen}
                        sx={{
                          backgroundColor: '#000',
                          color: '#fff',
                          px: 4,
                          borderRadius: 2,
                          textTransform: 'none',
                          fontWeight: 600,
                          whiteSpace: 'nowrap',
                          height: '40px',
                          alignSelf: 'start',
                          mt: errors.labourValue ? '0px' : '0px',
                          '&:hover': {
                            backgroundColor: '#333'
                          },
                          fontFamily: 'Montserrat'
                        }}
                      >
                        {editorOpen ? 'Edit Rule' : '+ Add Rule'}
                      </Button>
                        <Button
                          type='button'
                          variant='outlined'
                          sx={{
                            color: '#000',
                            borderRadius: 2,
                            textTransform: 'none',
                            fontWeight: 600,
                            whiteSpace: 'nowrap',
                            height: '40px',
                            alignSelf: 'start',
                            ml: 2,
                            fontFamily: 'Montserrat'
                          }}
                          onClick={() => {
                            setSelectedKarat(metalKarat?.[0]);
                            reset();
                            setEditorOpen(false);
                          }}
                        >
                          Cancel
                        </Button>
                    </Box>
                  </form>
                </Box>
              </Box>

              {/* Display Cards for Per Gram */}
              {selectedMetal?.id === goldId ? (
                <Grid container spacing={3} sx={{ mt: 5 }}>

                  {/* Gold */}

                  {metalKarat?.map((karat: any) => {
                    const rules =
                      labourChargeData?.filter(
                        (rule: any) =>
                          rule?.id_metal === selectedMetal?.id &&
                          rule?.id_karat === karat.id &&
                          rule?.charge_type === ChargeType.PerGram
                      ) || []

                    return (
                      <Grid item xs={12} sm={6} md={4} key={karat.id}>
                        <Card sx={{ 
                          borderRadius: 2, 
                          border: selectedKarat?.id === karat.id ? '1px solid #717171ff' : '1px solid #e0e0e0', 
                          height: '100%',
                          transition: 'border 0.2s ease-in-out'
                        }}>
                          <CardContent sx={{ p: 3 }}>
                            <Box
                              sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}
                            >
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Icon icon='mdi:gold' style={{ color: '#B8860B', fontSize: '20px' }} />
                                <Typography variant='body2' sx={{ fontWeight: 600, fontFamily: 'Montserrat' }}>
                                  {karat?.name}{karatValueFromContext && karatValueFromContext} {selectedMetal?.name?.toUpperCase()}
                                </Typography>
                              </Box>
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography
                                  variant='caption'
                                  sx={{ color: '#666', backgroundColor: '#f5f5f5', px: 2, py: 0.5, borderRadius: 1, fontFamily: 'Montserrat' }}
                                >
                                  {rules.length} RULE
                                </Typography>
                                {rules.length > 0 && (
                                  <>
                                    <Button
                                      size='small'
                                      variant='text'
                                      sx={{ minWidth: 0, px: 0.5, py: 0.5 }}
                                      onClick={() => handleEditKaratRules(rules?.[0])}
                                    >
                                      <Icon icon='mdi:pencil-outline' style={{ fontSize: '18px', color: '#666' }} />
                                    </Button>
                                    <Button
                                      size='small'
                                      variant='text'
                                      color='error'
                                      sx={{ minWidth: 0, px: 0.5, py: 0.5 }}
                                      onClick={() => handleDeleteKaratRules(rules?.[0])}
                                    >
                                      <Icon icon='mdi:delete-outline' style={{ fontSize: '18px', color: '#d32f2f' }} />
                                    </Button>
                                  </>
                                )}
                              </Box>
                            </Box>
                            <Divider sx={{ my: 2 }} />
                            {rules.length > 0 ? (
                              rules.map((rule: any) => (
                                <Box
                                  key={rule?.id}
                                  sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}
                                >
                                  <Box>
                                    <Typography variant='h5' sx={{ fontWeight: 700, fontFamily: 'Montserrat' }}>
                                      {defaultCurrency}{rule?.value}
                                    </Typography>
                                    <Typography
                                      variant='caption'
                                      sx={{ color: '#666', textTransform: 'uppercase', mt: 0.5, display: 'block', fontFamily: 'Montserrat' }}
                                    >
                                      Per Gram Rate
                                    </Typography>
                                  </Box>
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    <Typography variant='caption' sx={{ color: '#666', mr: 2, fontFamily: 'Montserrat' }}>
                                      GRAM
                                    </Typography>
                                  </Box>
                                </Box>
                              ))
                            ) : (
                              <Typography
                                variant='caption'
                                sx={{
                                  color: '#999',
                                  fontStyle: 'italic',
                                  textAlign: 'center',
                                  display: 'block',
                                  py: 3,
                                  fontFamily: 'Montserrat'
                                }}
                              >
                                NO RULES CONFIGURED
                              </Typography>
                            )}
                          </CardContent>
                        </Card>
                      </Grid>
                    )
                  })}
                </Grid>
              ) : (
                <Grid container spacing={3} sx={{ mt: 5 }}>

                  {/* Silver and Platinum */}

                  <Grid item xs={12} sm={6} md={4}>
                    <Card sx={{ 
                      borderRadius: 2, 
                      border: '1px solid #717171ff', 
                      height: '100%' 
                    }}>
                      <CardContent sx={{ p: 3 }}>
                          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Icon icon='mdi:gold' style={{ color: '#B8860B', fontSize: '20px' }} />
                              <Typography variant='body2' sx={{ fontWeight: 600, fontFamily: 'Montserrat' }}>
                                {selectedMetal?.name?.toUpperCase()}
                              </Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography
                                variant='caption'
                                sx={{ color: '#666', backgroundColor: '#f5f5f5', px: 2, py: 0.5, borderRadius: 1, fontFamily: 'Montserrat' }}
                              >
                                {
                                  labourChargeData?.filter(
                                    (rule: any) =>
                                      rule?.id_metal === selectedMetal?.id && rule?.charge_type === ChargeType.PerGram
                                  ).length
                                }{' '}
                                RULE
                              </Typography>
                              {labourChargeData?.filter(
                                (rule: any) =>
                                  rule?.id_metal === selectedMetal?.id && rule?.charge_type === ChargeType.PerGram
                              ).length > 0 && (
                                <>
                                  <Button
                                    size='small'
                                    variant='text'
                                    sx={{ minWidth: 0, px: 0.5, py: 0.5 }}
                                    onClick={() => handleEditKaratRules(labourChargeData?.find(
                                      (rule: any) =>
                                        rule?.id_metal === selectedMetal?.id && rule?.charge_type === ChargeType.PerGram
                                    ))}
                                  >
                                    <Icon icon='mdi:pencil-outline' style={{ fontSize: '18px', color: '#666' }} />
                                  </Button>
                                  <Button
                                    size='small'
                                    variant='text'
                                    color='error'
                                    sx={{ minWidth: 0, px: 0.5, py: 0.5 }}
                                    onClick={() => handleDeleteKaratRules(labourChargeData?.find(
                                      (rule: any) =>
                                        rule?.id_metal === selectedMetal?.id && rule?.charge_type === ChargeType.PerGram
                                    ))}
                                  >
                                    <Icon icon='mdi:delete-outline' style={{ fontSize: '18px', color: '#d32f2f' }} />
                                  </Button>
                                </>
                              )}
                            </Box>
                          </Box>
                        <Divider sx={{ my: 2 }} />
                        {labourChargeData?.filter(
                          (rule: any) =>
                            rule?.id_metal === selectedMetal?.id && rule?.charge_type === ChargeType.PerGram
                        ).length > 0 ? (
                          labourChargeData
                            ?.filter(
                              (rule: any) =>
                                rule?.id_metal === selectedMetal?.id && rule?.charge_type === ChargeType.PerGram
                            )
                            .map((rule: any) => (
                              <Box
                                key={rule?.id}
                                sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}
                              >
                                <Box>
                                  <Typography variant='h5' sx={{ fontWeight: 700, fontFamily: 'Montserrat' }}>
                                    {defaultCurrency}{rule?.value}
                                  </Typography>
                                  <Typography
                                    variant='caption'
                                    sx={{ color: '#666', textTransform: 'uppercase', mt: 0.5, display: 'block', fontFamily: 'Montserrat' }}
                                  >
                                    Per Gram Rate
                                  </Typography>
                                </Box>
                                <Typography variant='caption' sx={{ color: '#666', fontFamily: 'Montserrat' }}>
                                  GRAM
                                </Typography>
                              </Box>
                            ))
                        ) : (
                          <Typography
                            variant='caption'
                            sx={{ color: '#999', fontStyle: 'italic', textAlign: 'center', display: 'block', py: 3, fontFamily: 'Montserrat' }}
                          >
                            NO RULES CONFIGURED
                          </Typography>
                        )}
                      </CardContent>
                    </Card>
                  </Grid>
                </Grid>
              )}
            </>
          ) : (
            <>
              <Box
                sx={{
                  mt: 8,
                  textAlign: 'center',
                  py: 8,
                  px: { xs: 3, md: 6 },
                  backgroundColor: '#fafafa',
                  borderRadius: 3,
                  border: '1px dashed #d0d0d0'
                }}
              >
                <Icon
                  icon='mdi:clock-outline'
                  style={{
                    color: '#B8860B',
                    fontSize: '48px',
                    marginBottom: '24px'
                  }}
                />
                <Typography
                  variant='body1'
                  sx={{
                    color: '#666',
                    fontStyle: 'italic',
                    maxWidth: '700px',
                    mx: 'auto',
                    lineHeight: 1.8,
                    fontSize: { xs: '13px', md: '15px' },
                    fontFamily: 'Montserrat'
                  }}
                >
                  "Labour for <strong style={{ color: '#B8860B' }}>GOLD</strong> will be extracted from individual
                  Product Details as a fixed calculation."
                </Typography>
              </Box>
            </>
          )}
        </CardContent>
      </Card>

      <DeleteDataModel showModel={deleteDialogOpen} toggle={(show: any) => setDeleteDialogOpen(show)} onClick={deleteLabourCharge} />
    </Box>
  )
}

export default LabourManagementPage;
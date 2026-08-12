import { Card, CardHeader, Divider, FormControlLabel, Grid, IconButton, Paper, Radio, RadioGroup, Switch, TextField, Tooltip, Typography } from "@mui/material"
import { useContext, useEffect, useRef, useState } from "react"
import { toast } from "react-hot-toast"
import { appErrors } from "src/AppConstants"
import TccInput from "src/customComponents/Form-Elements/inputField"
import { ADD_EDIT_METAL_MARGIN, FETCH_METAL_PRICE, GET_METAL_MARGIN_DETAILS, GOLD_KT_MASTER_SETTING, KARAT_RATE_LIST } from "src/services/AdminServices"
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import { useRouter } from 'next/router'
import { usePermissions } from "src/customComponents/IsDisabled"
import WebButton from "src/componets/Button"
import MetalRate from "src/componets/Icons/MetalRate"
import { CompanyInfoContext } from "src/context/company_info"
import { Controller, useFieldArray, useForm } from "react-hook-form"
import { yupResolver } from "@hookform/resolvers/yup"
import * as yup from "yup";
import TccSelect from "src/customComponents/Form-Elements/select"
import { Label14SemiBold } from "src/componets/typography"
import { Icon } from "@iconify/react"
import { InputFieldWrapper } from "src/customComponents/Form-Elements/inputField/input-field-wrapper"
import { formatCurrencyAmount } from "src/componets/consts"
import HelpButton from "src/componets/HelpButton"

const metals = [
  { id: 1, name: "Gold" },
  { id: 2, name: "Silver" },
  { id: 3, name: "Platinum" },
];

const providers = [
  { id: 'mcx', name: "MCX" },
  { id: 'lbma', name: "LBMA" },
  { id: 'kitco', name: "Kitco" },
];

const marginTypes = [
  { id: 'percentage', name: 'Percentage (%)' },
  { id: 'flat', name: 'Fixed Price' },
];

// Validation schema
const schema = yup.object().shape({
  metal: yup.number().required("Metal is required"),
  autoUpdate: yup.boolean(),
  provider: yup
    .string()
    .transform((value, originalValue) => originalValue === '' ? undefined : value)
    .when("autoUpdate", {
      is: true,
      then: s => s.required("Provider is required"),
      otherwise: s => s.notRequired()
    }),
  // apiKey: yup.string().when("autoUpdate", {
  //   is: true,
  //   then: s => s.required("API Key is required"),
  //   otherwise: s => s.notRequired()
  // }),
  // apiUrl: yup.string()
  //   .when("autoUpdate", {
  //     is: true,
  //     then: s => s.required("API URL is required").url("Enter a valid URL"),
  //     otherwise: s => s.notRequired()
  //   }),
  // apiSecret: yup.string().when("autoUpdate", {
  //   is: true,
  //   then: s => s.required("API Secret is required"),
  //   otherwise: s => s.notRequired()
  // }),
  manualRate: yup.string().when("autoUpdate", {
    is: false,
    then: s => s.required("Manual Metal Rate is required"),
    otherwise: s => s.notRequired()
  }),
  // manualRate: yup.string().when("autoUpdate", {
  //   is: false,
  //   then: s => s.required("Manual Metal Rate is required"),
  //   otherwise: s => s.notRequired()
  // }),
  unit: yup.string().required("Unit is required"),
  slabRules: yup.string().required("Slab rule is required"),
  slabs: yup.array().when('slabRules', {
    is: 'range-wise',
    then: yup.array().of(
      yup.object().shape({
        start: yup
          .mixed()
          .test('min-valid', 'Min Range must be a number', function (value) {
            const { end, type, value: val } = this.parent;
            const allBlank =
              (value === "" || value === null) &&
              (end === "" || end === null) &&
              (type === "" || type === null) &&
              (val === "" || val === null);
            if (allBlank) return true;
            if (value === "" || value === null) return true;

            return !isNaN(Number(value));
          }),

        end: yup
          .mixed()
          .test('max-valid', 'Max Range must be a number', function (value) {
            const { start, type, value: val } = this.parent;
            const allBlank =
              (value === "" || value === null) &&
              (start === "" || start === null) &&
              (type === "" || type === null) &&
              (val === "" || val === null);
            if (allBlank) return true;
            if (value === "" || value === null) return true;

return !isNaN(Number(value));
          })
          .test('min-less-than-max', 'Max must be greater than Min', function (value) {
            const { start } = this.parent;
            if (
              value !== "" && value !== null &&
              start !== "" && start !== null &&
              !isNaN(Number(start)) && !isNaN(Number(value))
            ) {
              return Number(value) > Number(start);
            }

return true;
          }),

        type: yup
          .mixed()
          .test('required-if-any', 'Margin Type is required', function (value) {
            const { start, end, value: val } = this.parent;
            const allBlank =
              (value === "" || value === null) &&
              (start === "" || start === null) &&
              (end === "" || end === null) &&
              (val === "" || val === null);
            if (allBlank) return true;

return value !== "" && value !== null;
          }),

        value: yup
          .mixed()
          .test('required-if-any', 'Value is required', function (value) {
            const { start, end, type } = this.parent;
            const allBlank =
              (value === "" || value === null) &&
              (start === "" || start === null) &&
              (end === "" || end === null) &&
              (type === "" || type === null);
            if (allBlank) return true;

return value !== "" && value !== null;
          })
          .test('is-number', 'Value must be a number', function (value) {
            if (value === "" || value === null) return true;

return !isNaN(Number(value));
          }),
      })
    )
      .test('no-overlap', 'Ranges must not overlap or duplicate.', function (slabs) {
        if (!slabs) return true;
        const ranges = slabs
          .map((s, idx) => ({
            idx,
            start: Number(s.start),
            end: Number(s.end)
          }))
          .filter(s => !isNaN(s.start) && !isNaN(s.end));
        for (let i = 0; i < ranges.length; i++) {
          for (let j = i + 1; j < ranges.length; j++) {
            // Check for overlap
            if (
              ranges[i].end >= ranges[j].start &&
              ranges[j].end >= ranges[i].start
            ) {
              return this.createError({
                path: `slabs.${j}.start`,
                message: 'Ranges must not overlap or duplicate.',
              });
            }
          }
        }

return true;
      }),
    otherwise: yup.array().notRequired()
  }),
  selectType: yup
    .mixed()
    .test('required-if-any', 'Margin Type is required', function (value) {
      const { marginValue } = this.parent;
      if ((value === "" || value === null) && (marginValue === "" || marginValue === null)) {
        return true;
      }

return value !== "" && value !== null;
    })
    .when("slabRules", {
      is: "overall",
      then: s => s.required("Margin Type is required"),
      otherwise: s => s.notRequired()
    }),

  marginValue: yup
    .mixed()
    .test('required-if-any', 'Margin Value is required', function (value) {
      const { selectType } = this.parent;
      if ((value === "" || value === null) && (selectType === "" || selectType === null)) {
        return true;
      }

return value !== "" && value !== null;
    })
    .test('is-number', 'Margin Value must be a number', function (value) {
      if (value === "" || value === null) return true;

return !isNaN(Number(value));
    })
    .when("slabRules", {
      is: "overall",
      then: s => s.required("Margin Value is required"),
      otherwise: s => s.notRequired()
    }),
});

const MetalRateSetting = () => {

  // ---- Hook ----
  const { companyInfo } = useContext(CompanyInfoContext)

  //

  const [goldToneId, setGoldToneId] = useState<any>()
  const [silverToneId, setSilverToneId] = useState<any>()
  const [platinumToneId, setPlatinumToneId] = useState<any>()

  const [karatRate, setKaratRate] = useState<any>()
  const [metalSelectedValue, setMetalSelectedValue] = useState<any>(goldToneId)
  const [metalData, setMetalData] = useState<any>([])
  const [metalName, setMetalName] = useState<any>("Gold")
  const [units, setUnits] = useState<any>('')
  const [metalRateData, setMetalRateData] = useState<any>()
  const [fetchedBaseRate, setFetchedBaseRate] = useState<number | null>(null)
  const [isFetchingPrice, setIsFetchingPrice] = useState(false)
  const savedRatesRef = useRef<Record<string, string>>({})
  const savedUnitsRef = useRef<Record<string, string>>({})

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    getValues,
    clearErrors,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      metal: metals[0].id,
      autoUpdate: false,
      provider: "",
      apiKey: "",
      apiSecret: "",
      apiUrl: "",
      manualRate: "",
      unit: "per_gram",
      slabRules: "range-wise",
      selectType: "",
      marginValue: "",
      slabs: [{ start: "", end: "", type: "", value: "" }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "slabs"
  });

  const autoUpdate = watch("autoUpdate");
  const slabRules = watch("slabRules");
  const unit = watch("unit");
  const selectType = watch("selectType");
  const provider = watch("provider");
  const manualRate = watch("manualRate");

  useEffect(() => {
    if (!autoUpdate) {
      setFetchedBaseRate(null);
    }
  }, [autoUpdate]);

  const getDisplayBaseRate = (itemRate: any) => {
    if (autoUpdate && fetchedBaseRate !== null) {
      return fetchedBaseRate;
    }
    if (!autoUpdate && manualRate) {
      return manualRate;
    }

    return itemRate;
  };

  const handleAutoUpdateToggle = (isAutoUpdate: boolean, onChange: (value: boolean) => void) => {
    onChange(isAutoUpdate);
    const metalKey = String(metalSelectedValue);
    if (isAutoUpdate) {
      const currentManualRate = getValues("manualRate");
      const currentUnit = getValues("unit");
      if (currentManualRate) {
        savedRatesRef.current[metalKey] = String(currentManualRate);
      }
      if (currentUnit) {
        savedUnitsRef.current[metalKey] = currentUnit;
      }
      const existingRate = metalRateData?.is_rate_auto_update && metalRateData?.metal_rate
        ? Number(metalRateData.metal_rate)
        : null;
      setFetchedBaseRate(existingRate);
      setValue("manualRate", existingRate !== null ? String(existingRate) : "");
      setValue("provider", metalRateData?.rate_update_third_party_provider || "");
      const isSilverOrPlatinumMetal =
        parseInt(metalSelectedValue) === parseInt(silverToneId) ||
        parseInt(metalSelectedValue) === parseInt(platinumToneId);
      if (isSilverOrPlatinumMetal) {
        setValue("unit", "per_gram");
        setUnits("Gm");
      } else {
        setValue("unit", "per_ounce");
        setUnits("gm");
      }
      clearErrors("manualRate");
    } else {
      setFetchedBaseRate(null);
      const restoredRate = savedRatesRef.current[metalKey] || "";
      const restoredUnit = savedUnitsRef.current[metalKey] || "per_gram";
      setValue("manualRate", restoredRate);
      setValue("unit", restoredUnit);
      setUnits(restoredUnit === "per_gram" ? "Gm" : "gm");
      setValue("provider", "");
    }
  };


  useEffect(() => {
    setGoldToneId(companyInfo?.web_setting?.metal_gold_id)
    setSilverToneId(companyInfo?.web_setting?.metal_silver_id)
    setPlatinumToneId(companyInfo?.web_setting?.metal_platinum_id)
  }, [companyInfo])

  const masterApi = async () => {
    try {
      const data = await GOLD_KT_MASTER_SETTING();
      setMetalData(data.data)
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }

  useEffect(() => {
    masterApi()
  }, []);

  useEffect(() => {
    setMetalSelectedValue(goldToneId)
  }, [goldToneId])

  // ---- Karat Rate Api ---- //
  const karatRateGetApi = async (metal_id: any) => {
    try {
      const data = await KARAT_RATE_LIST(metal_id);
      if (data.code === 200 || data.code === "200") {
        setKaratRate(data.data)
      } else {

        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  useEffect(() => {
    if (metalSelectedValue){
      karatRateGetApi(metalSelectedValue)
    }
  }, [metalSelectedValue])

  // ******** Get Unit Type ********

  const getById = async (id: any) => {
    try {
      const data = await GET_METAL_MARGIN_DETAILS(id);
      if (data?.code === 200 || data?.code === "200") {
        const metalMarginData = data?.data[0]
        setMetalRateData(metalMarginData)
        setValue("metal", metalMarginData?.id || metals[0].id);
        setValue("autoUpdate", metalMarginData?.is_rate_auto_update || false);
        setValue("provider", metalMarginData?.rate_update_third_party_provider || "");
        setValue("apiKey", metalMarginData?.api_key || "");
        setValue("apiSecret", metalMarginData?.api_secret || "");
        setValue("apiUrl", metalMarginData?.api_url || "");
        const metalKey = String(id);
        if (!metalMarginData?.is_rate_auto_update) {
          const rate = metalMarginData?.metal_rate ? String(metalMarginData.metal_rate) : "";
          const unitVal = metalMarginData?.unit_type || "per_gram";
          setValue("manualRate", rate);
          savedRatesRef.current[metalKey] = rate;
          savedUnitsRef.current[metalKey] = unitVal;
          setFetchedBaseRate(null);
        } else {
          const savedRate = metalMarginData?.metal_rate ? String(metalMarginData.metal_rate) : "";
          setValue("manualRate", savedRate);
          setFetchedBaseRate(savedRate ? Number(savedRate) : null);
        }
        const isSilverOrPlatinumMetal =
          parseInt(id) === parseInt(silverToneId) ||
          parseInt(id) === parseInt(platinumToneId);
        const unitVal = isSilverOrPlatinumMetal
          ? "per_gram"
          : metalMarginData?.is_rate_auto_update
            ? "per_ounce"
            : (metalMarginData?.unit_type || "per_gram");
        setValue("unit", unitVal);
        setUnits(unitVal === "per_gram" ? "Gm" : "gm");

        if (metalMarginData?.margins?.length === 0) {
          setValue("slabRules", "range-wise");
          setValue("slabs", [{ start: "", end: "", type: "", value: "" }]);
        } else {
          if (metalMarginData?.margins?.find((t: any) => t.margin_apply_type === 'all') !== undefined) {
            setValue("slabRules", "overall");
            setValue("selectType", metalMarginData?.margins?.[0]?.margin_type || "");
            setValue("marginValue", metalMarginData?.margins?.[0]?.margin_value || "");
          } else {
            setValue("slabRules", "range-wise");
            setValue("slabs", metalMarginData?.margins?.map((t: any) => {
              return { start: t.min_metal_weight || "", end: t.max_metal_weight || "", type: t.margin_type || "", value: t.margin_value || "" }
            }) || []);
          }
        }

      } else {
        return toast.error(data?.data?.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
        position: "top-right"
      });
    }

return false;
  }

  useEffect(() => {
    if (metalSelectedValue) {
      getById(metalSelectedValue)
    }
  }, [metalSelectedValue])

  // ********* Update API Call *********

  const getMargins = (data: any) => {
    if (data?.slabRules === "overall") {
      if (
        !data?.selectType ||
        !data?.marginValue ||
        data?.selectType === "" ||
        data?.marginValue === ""
      ) {
        return undefined;
      }

      return [{
        margin_type: data?.selectType,
        margin_value: String(data?.marginValue)
      }];
    }
    if (data?.slabRules === "range-wise") {
      const validSlabs = data?.slabs?.filter(
        (item: any) =>
          item?.start !== "" && item?.start !== null ||
          item?.end !== "" && item?.end !== null ||
          item?.type !== "" && item?.type !== null ||
          item?.value !== "" && item?.value !== null
      );
      if (!validSlabs?.length) {
        return undefined;
      }

      return validSlabs.map((item: any) => ({
        margin_type: item?.type,
        margin_value: String(item?.value),
        ...(item?.start !== "" && item?.start !== null && { min_metal_weight: String(item?.start) }),
        ...(item?.end !== "" && item?.end !== null && { max_metal_weight: String(item?.end) }),
      }));
    }

    return undefined;
  };

  const metalMarginAddApi = async (data: any) => {
    if (data.autoUpdate && fetchedBaseRate == null) {
      return toast.error("Please fetch metal rate before saving");
    }

    const metalRate = data.autoUpdate
      ? String(fetchedBaseRate)
      : (data.manualRate ? String(data.manualRate) : null);

    const payload:any = {
      "is_rate_auto_update": data.autoUpdate,
      "metal_rate": metalRate,
      'api_url': data.autoUpdate && data?.apiUrl ? data.apiUrl : null,
      "api_key": data.autoUpdate && data?.apiKey ? data.apiKey : null,
      "api_secret": data.autoUpdate && data?.apiSecret ? data.apiSecret : null,
      "rate_update_third_party_provider": data.autoUpdate ? data.provider : null,
      "unit_type": data?.unit,
    }

    const margins: any = getMargins(data);
    if (margins) {
      payload.margins = margins;
    }

    try {
      const data = await ADD_EDIT_METAL_MARGIN(payload, Number(metalSelectedValue));
      if (data?.code === 200) {
        toast.success("Metal Management data submitted!");
        getById(metalSelectedValue);
      } else {
        toast.error(data?.data?.data?.map((t: any) => t.msg).join(", "));
      }
    } catch (err: any) {
      toast.error(err?.data?.message || "Something went wrong");
    }
  }

  useEffect(() => {
    if (metalSelectedValue) {
      setValue("metal", Number(metalSelectedValue) || metals[0].id);
    }
  }, [metalSelectedValue])

  const onSubmit = (data: any) => {
    metalMarginAddApi(data);
  };

  const handleMetalSelected = (e: any) => {
   setMetalName(e?.name)
    setMetalSelectedValue(e?.id)
    setFetchedBaseRate(null)
  }

  const handleFetchMetalPrice = async () => {
    if (!provider) {
      return toast.error("Please select a provider");
    }
    if (!metalSelectedValue) {
      return toast.error("Please select a metal");
    }

    setIsFetchingPrice(true);
    try {
      const data = await FETCH_METAL_PRICE(Number(metalSelectedValue), {
        is_rate_auto_update: true,
        rate_update_third_party_provider: provider,
      });
      if (data?.code === 200 || data?.code === "200") {
        const askPrice = data?.data?.askPrice;
        if (askPrice !== undefined && askPrice !== null) {
          setFetchedBaseRate(Number(askPrice));
          setValue("manualRate", String(askPrice));
          const isSilverOrPlatinumMetal =
            parseInt(metalSelectedValue) === parseInt(silverToneId) ||
            parseInt(metalSelectedValue) === parseInt(platinumToneId);
          const fetchedUnit = isSilverOrPlatinumMetal ? "per_gram" : (data?.data?.unit || "per_gram");
          setValue("unit", fetchedUnit);
          setUnits(fetchedUnit === "per_gram" ? "Gm" : "gm");
          toast.success("Metal price fetched successfully");
        } else {
          toast.error("Unable to fetch metal price");
        }
      } else {
        toast.error(data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    } finally {
      setIsFetchingPrice(false);
    }
  };

  const router = useRouter()
  const currentpath = router.pathname

  const { isDisabledEdit } = usePermissions(currentpath);

  const isGoldInMetalData = metalData.some((item: any) => parseInt(item?.id) === parseInt(metalSelectedValue?.id));
  const isSilverInMetalData = metalData.some((item: any) => parseInt(item?.id) === parseInt(metalSelectedValue?.id));
  const isPlatinumInMetalData = metalData.some((item: any) => parseInt(item?.id) === parseInt(metalSelectedValue?.id));

  const filteredMetalData = isGoldInMetalData && isSilverInMetalData && isPlatinumInMetalData ? metalData
    : metalData.filter((item: any) => Number(item?.id) === Number(goldToneId) || Number(item?.id) === Number(silverToneId) || Number(item?.id) === Number(platinumToneId));

  const isSilverOrPlatinum =
    parseInt(metalSelectedValue) === parseInt(silverToneId) ||
    parseInt(metalSelectedValue) === parseInt(platinumToneId);

  return (
    <Grid container spacing={0}>
      <CardHeader sx={{ width: '100%' }}
        title={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <MetalRate />
              <span>Metal Rate Settings</span>
            </Box>
        }
        action={<HelpButton href="https://tcc-web-document.vercel.app/docs/settings/margin-cost-center/metal-margin" />}
      />
      <Grid item xs={12}>

        <Card>
          <Box sx={{ mt: 6 }}>
            {[...filteredMetalData]
              .sort((a: any, b: any) => Number(a.id) - Number(b.id))
              .map((item: any) => (
                <Button
                  sx={{ ml: 5, mr: 4, borderRadius: '12px', width: '10%', height: '35px' }}
                  variant={parseInt(metalSelectedValue) == parseInt(item?.id) ? 'contained' : 'outlined'}
                  key={item?.id}
                  id={item?.id}
                  onClick={(e) => handleMetalSelected(item)}>
                  {item?.name}
                </Button>
              ))
            }
          </Box>

          <form onSubmit={handleSubmit(onSubmit)} style={{ padding: '24px' }}>
            <Grid container spacing={3}>

              {/* Auto Update Switch */}
              <Grid item xs={12} sx={{ mb: 2 }}>
                <Box display="flex" alignItems="center" >
                  <Label14SemiBold>Auto Update</Label14SemiBold>
                  <Controller
                    name="autoUpdate"
                    control={control}
                    render={({ field }) => (
                      <Switch
                        checked={field.value}
                        onChange={(e) => handleAutoUpdateToggle(e.target.checked, field.onChange)}
                      />
                    )}
                  />
                </Box>
              </Grid>

              {/* Unit Selection */}
              <Grid item xs={12}>
                <Label14SemiBold mb={1}>Unit Selection</Label14SemiBold>
                <Controller
                  name="unit"
                  control={control}
                  render={({ field }) => (
                    <RadioGroup
                      row
                      value={field.value}
                      onChange={field.onChange}
                    >
                      {(!autoUpdate || isSilverOrPlatinum) && (
                        <FormControlLabel value="per_gram" control={<Radio />} label={<Typography sx={{ fontSize: '13px', fontWeight: 500 }}>Per Gram</Typography>} />
                      )}
                      {!isSilverOrPlatinum && (autoUpdate || metalSelectedValue === goldToneId) && (
                        <FormControlLabel value="per_ounce" control={<Radio />} label={<Typography sx={{ fontSize: '13px', fontWeight: 500 }}>Per Ounce</Typography>} />
                      )}
                    </RadioGroup>
                  )}
                />
                {errors.unit && <Typography color="error" variant="caption">{errors.unit.message}</Typography>}
              </Grid>

              {/* Metal Rate Section */}
              <Grid item xs={12}>
                {autoUpdate && (
                  <Grid container spacing={3} alignItems="flex-end" sx={{ mb: 2 }}>
                    <Grid item xs={12} md={3}>
                      <Controller
                        name="provider"
                        control={control}
                        render={({ field }) => (
                          <TccSelect
                            fullWidth
                            inputLabel="Select Provider"
                            label='Select Provider'
                            value={field.value}
                            id='controlled-select'
                            onChange={(value) => {
                              field.onChange(value);
                              setFetchedBaseRate(null);
                              setValue("manualRate", "");
                            }}
                            title='name'
                            Options={providers}
                            error={Boolean(errors.provider)}
                          />
                        )}
                      />
                      {errors.provider && <Typography color="error" variant="caption">{errors.provider.message}</Typography>}
                    </Grid>
                    <Grid item xs={12} md={3}>
                      <WebButton
                        variant="contained"
                        onClick={handleFetchMetalPrice}
                        isLoading={isFetchingPrice}
                        disabled={!provider || isDisabledEdit}
                        startIcon={<Icon icon="mdi:refresh" />}
                      >
                        Fetch
                      </WebButton>
                    </Grid>
                  </Grid>
                )}
                <Controller
                  name="manualRate"
                  control={control}
                  render={({ field }) => (
                    <TccInput
                      fullWidth
                      size="small"
                      label={`${metalName.charAt(0).toUpperCase() + metalName.slice(1)} Metal Rate`}
                      {...field}
                      disabled={autoUpdate}
                      error={Boolean(errors.manualRate)}
                      sx={{ mt: 1, ...(autoUpdate && { '& .MuiInputBase-input': { cursor: 'not-allowed' } }) }}
                    />
                  )}
                />
                {errors.manualRate && <Typography color="error" variant="caption">{errors.manualRate.message}</Typography>}
              </Grid>

              {/* Slab Section */}
              <Grid item xs={12}>
                <Label14SemiBold my={3}>Slab Rules</Label14SemiBold>
                <Grid item xs={12} sx={{ mb: 2 }}>
                  <Controller
                    name="slabRules"
                    control={control}
                    render={({ field }) => (
                      <RadioGroup
                        row
                        value={field.value}
                        onChange={field.onChange}
                      >
                        <FormControlLabel value="range-wise" control={<Radio />} label={<Typography sx={{ fontSize: '13px', fontWeight: 500 }}>Range-wise Margin</Typography>} />
                        <FormControlLabel value="overall" control={<Radio />} label={<Typography sx={{ fontSize: '13px', fontWeight: 500 }}>Overall Margin</Typography>} />
                      </RadioGroup>
                    )}
                  />
                </Grid>
                {errors.slabRules && <Typography color="error" variant="caption">{errors.slabRules.message}</Typography>}
                {slabRules === "range-wise" && (
                  <>
                    {(fields.length === 0
                      ? [{ start: "", end: "", type: "", value: "" }]
                      : fields
                    ).map((slab:any, idx:number) => {
                      return (
                        <Grid container spacing={2} key={slab.id || idx} alignItems="flex-start" sx={{ mb: 3 }}>
                          <Grid item xs={3}>
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                              <Controller
                                name={`slabs.${idx}.start`}
                                control={control}
                                render={({ field }) => (
                                  <TccInput
                                    fullWidth
                                    size="small"
                                    type="number"
                                    error={Boolean(errors.slabs?.[idx]?.start)}
                                    onInvalid={(e: any) => e.preventDefault()}
                                    label={`Min Range (${unit === "per_gram" ? "gm" : "gm"})`}
                                    {...field}
                                  />
                                )}
                              />
                              {errors.slabs?.[idx]?.start && (
                                <Typography color="error" variant="caption">{errors.slabs?.[idx]?.start?.message}</Typography>
                              )}
                            </Box>
                          </Grid>
                          <Grid item xs={3}>
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                              <Controller
                                name={`slabs.${idx}.end`}
                                control={control}
                                render={({ field }) => (
                                  <TccInput
                                    fullWidth
                                    size="small"
                                    type="number"
                                    error={Boolean(errors.slabs?.[idx]?.end)}
                                    onInvalid={(e: any) => e.preventDefault()}
                                    {...field}
                                    label={`Max Range (${unit === "per_gram" ? "gm" : "gm"})`}
                                  />
                                )}
                              />
                              {errors.slabs?.[idx]?.end && (
                                <Typography color="error" variant="caption">{errors.slabs?.[idx]?.end?.message}</Typography>
                              )}
                            </Box>
                          </Grid>
                          <Grid item xs={3}>
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                              <Controller
                                name={`slabs.${idx}.type`}
                                control={control}
                                render={({ field }) => (
                                  <TccSelect
                                    fullWidth
                                    inputLabel="Select Margin Type"
                                    label='Select Margin Type'
                                    value={field.value}
                                    id='controlled-select'
                                    onChange={field.onChange}
                                    title='name'
                                    Options={marginTypes}
                                    error={Boolean(errors.slabs?.[idx]?.type)}
                                  />
                                )}
                              />
                              {errors.slabs?.[idx]?.type && (
                                <Typography color="error" variant="caption">
                                  {typeof errors.slabs?.[idx]?.type === "object" && "message" in (errors.slabs?.[idx]?.type as object)
                                    ? String((errors.slabs?.[idx]?.type as any).message)
                                    : String(errors.slabs?.[idx]?.type)}
                                </Typography>
                              )}
                            </Box>
                          </Grid>
                          <Grid item xs={2}>
                            <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                              <Controller
                                name={`slabs.${idx}.value`}
                                control={control}
                                render={({ field }) => (
                                  <TccInput
                                    fullWidth
                                    size="small"
                                    {...field}
                                    label="Value"
                                    error={Boolean(errors.slabs?.[idx]?.value)}
                                  />
                                )}
                              />
                              {errors.slabs?.[idx]?.value && (
                                <Typography color="error" variant="caption">{errors.slabs?.[idx]?.value?.message}</Typography>
                              )}
                            </Box>
                          </Grid>
                          <Grid item xs={1} sx={{ mt: 4 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', height: '100%' }}>
                              <IconButton onClick={() => {
                                remove(idx);
                              }}>
                                <Icon icon="material-symbols:delete-outline" color="#EA5455" />
                              </IconButton>
                            </Box>
                          </Grid>
                        </Grid>
                      );
                    })}
                    <Button
                      variant="outlined"
                      size="small"
                      sx={{ mt: 1 }}
                      startIcon={<Icon icon="material-symbols:add" />}
                      onClick={() => append({ start: "", end: "", type: "", value: "" })}
                    >
                      Add
                    </Button>
                  </>
                )}

                {/* Default Margin */}
                {slabRules === 'overall' && (
                  <Grid container spacing={2} alignItems="flex-start" sx={{ mb: 1 }}>
                    <Grid item xs={4}>
                      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        <Controller
                          name="selectType"
                          control={control}
                          render={({ field }) => (
                            <TccSelect
                              fullWidth
                              inputLabel="Select Margin Type"
                              label='Select Margin Type'
                              value={field.value}
                              id='controlled-select'
                              onChange={field.onChange}
                              title='name'
                              Options={marginTypes}
                              error={Boolean(errors.selectType)}
                            />
                          )}
                        />
                        {errors.selectType && (
                          <Typography color="error" variant="caption">{errors.selectType.message}</Typography>
                        )}
                      </Box>
                    </Grid>
                    <Grid item xs={4}>
                      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                        <InputFieldWrapper label="Margin Value">
                          <Controller
                            name="marginValue"
                            control={control}
                            render={({ field }) => (
                              <TextField
                                fullWidth
                                size="small"
                                {...field}
                                InputProps={{
                                  endAdornment: <Typography sx={{ ml: 1 }}>{selectType === "percentage" ? "%" : "$"}</Typography>
                                }}
                                error={Boolean(errors.marginValue)}
                              />
                            )}
                          />
                        </InputFieldWrapper>
                        {errors.marginValue && (
                          <Typography color="error" variant="caption">{errors.marginValue.message}</Typography>
                        )}
                      </Box>
                    </Grid>
                    <Grid item xs={4}>
                        <Tooltip title="Reset margin value" placement="top">
                      <IconButton sx={{mt:6}} onClick={() =>{
                        setValue("selectType", "")
                        setValue("marginValue", "")
                      }}>
                        <Icon icon="subway:round-arrow-1" color="#EA5455" fontSize="large"/>
                      </IconButton>
                      </Tooltip>
                      </Grid>
                  </Grid>
                )}

              </Grid>
              {/* Save Button */}
              <Grid item xs={12} sx={{ textAlign: 'right', mt: 4 }}>
                <WebButton fontColor='black' variant='outlined' color='secondary' sx={{ mr: 2 }}>Cancel</WebButton>
                <WebButton variant="contained" type="submit">Save</WebButton>
              </Grid>
            </Grid>
          </form>

          {parseInt(metalSelectedValue) === parseInt(goldToneId) && (
            <Box sx={{ mt: 4, mb: 6, mx: 2 }}>
              {karatRate?.map((group:any) => (
                <Box key={group?.id} sx={{ mb: 6 }}>

                  {/* === Margin Group Summary (Clean, Tabular Look) === */}
                  {group?.id !== 0 && (
                    <Box
                    sx={{fontSize: 17, fontWeight: 700, color: '#333', mb: 2}}
                    >
                    {(() => {
                      const min = group?.min_metal_weight;
                      const max = group?.max_metal_weight;
                      let rangeLabel = null;
                      if (min !== null && min !== undefined && max !== null && max !== undefined) {
                        rangeLabel = (
                          <>
                            <span style={{marginLeft: 12, marginRight: 12, color: '#ca8a04', fontWeight: 500, fontSize: 15}}>
                              <Icon icon="mdi:arrow-down-bold-circle" style={{verticalAlign: 'middle', marginRight: 4}} />
                              <span style={{color:'#555'}}>Min Range :</span> <b>{min}</b>
                            </span>
                            <span style={{marginRight: 12, color: '#ca8a04', fontWeight: 500, fontSize: 15}}>
                              <Icon icon="mdi:arrow-up-bold-circle" style={{verticalAlign: 'middle', marginRight: 4}} />
                              <span style={{color:'#555'}}>Max Range :</span> <b>{max}</b>
                            </span>
                          </>
                        );
                      } else if (min !== null && min !== undefined) {
                        rangeLabel = (
                          <span style={{marginLeft: 12, color: '#ca8a04', fontWeight: 500, fontSize: 15}}>
                            <Icon icon="mdi:arrow-down-bold-circle" style={{verticalAlign: 'middle', marginRight: 4}} />
                            <span style={{color:'#555'}}>Min:</span> <b>{min}</b>
                          </span>
                        );
                      }
                      if (group?.margin_type === 'flat') {
                        return <>{'Fixed'} ({companyInfo?.default_currency?.symbol})  Margin Calculations {rangeLabel}</>;
                      } else {
                        return <>{'Percentage'} (%) Margin Calculations  {rangeLabel} </>;
                      }
                    })()}

                     <Divider sx={{ my: 1 }} />
                    </Box>
                  )}

                  <Grid container spacing={3} sx={{ mt: 2 }}>
                    {group?.karat_list?.map((item: any, idx: number) => (
                      <Grid item xs={12} sm={6} md={3}  key={item?.id ?? idx}>
                        <Card
                          sx={{
                            p: 2,
                            borderRadius: 3,
                            boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
                            border: '1px solid #e0e0e0',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            bgcolor: '#fafcff',
                            transition: 'all 0.2s',
                            '&:hover': {
                              border: '1.5px solid #8c6d1f',
                              boxShadow: '0 6px 18px rgba(140,109,31,0.08)',
                            },
                          }}
                        >
                          <Typography sx={{ fontWeight: 700, mb: 1 , color:'#ca8a04'}}>
                            {item?.slug} Gold
                            <Typography component="span" variant="caption" sx={{ color: '#a1884f', ml: 0.5 }}>
                              / {units}
                            </Typography>
                          </Typography>
                          <Grid container spacing={1} sx={{ mb: 1 }}>
                            {/* Base Rate */}
                            <Grid item xs={6}>
                              <Box sx={{ bgcolor: '#f5f5f5', p: 1, borderRadius: 1 }}>
                                <Typography variant="caption" sx={{ color: '#7b809a', fontWeight: 500 }}>Base Rate</Typography>
                                <Typography variant="subtitle2" sx={{ color: '#222', fontWeight: 700 }}>
                                  {(() => {
                                    const baseRate = getDisplayBaseRate(item?.metal_rate);
                                    return baseRate ? formatCurrencyAmount(baseRate, companyInfo?.default_currency, '') : '-';
                                  })()}
                                </Typography>
                              </Box>
                            </Grid>
                            {/* Margin Type/Value */}
                            <Grid item xs={6}>
                              <Box sx={{ bgcolor: '#f5f5f5', p: 1, borderRadius: 1 }}>
                                <Typography variant="caption" sx={{ color: '#7b809a', fontWeight: 500 }}>
                                  {group?.margin_type === 'flat' ? 'Fixed' : 'Percentage'}
                                </Typography>
                                <Typography variant="subtitle2" sx={{ color: '#222', fontWeight: 700 }}>
                                  {group?.margin_type === 'flat'
                                    ? group?.margin_value ? formatCurrencyAmount(group?.margin_value, companyInfo?.default_currency, '') : '-'
                                    : group?.margin_value ? `${group?.margin_value} %` : '-'}
                                </Typography>
                              </Box>
                            </Grid>
                          </Grid>
                          {/* Final Rate (with Margin) */}
                          <Box sx={{  p: 2, borderRadius: 2, width: '100%', mt: 1, mb: 0.5, border: '1px solid #c8e6c9' }}>
                            <Typography sx={{ color: '#4e3d00', fontWeight: 600, mb: 0.5, fontSize: 14 }}>
                             {metalRateData?.margins?.length === 0 ? 'Final Rate' : 'Final Rate (with Margin)'}
                            </Typography>
                            <Typography sx={{ color: '#4e3d00', fontWeight: 700 }}>
                              {item?.karat_rate_with_margin !== null && !isNaN(Number(item?.karat_rate_with_margin))
                                ? formatCurrencyAmount(Number(item?.karat_rate_with_margin).toFixed(2), companyInfo?.default_currency, '')
                                : '-'}
                            </Typography>
                          </Box>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                </Box>
              ))}
            </Box>
          )}

          {(parseInt(metalSelectedValue) === parseInt(silverToneId) || parseInt(metalSelectedValue) === parseInt(platinumToneId)) && (
            <>{metalRateData?.margins?.length !== 0 && <Grid container spacing={2} sx={{ mt: 4, mb: 6}}>
              {karatRate?.map((group: any) => (
                <Grid item xs={12} sm={6} md={3}  key={group?.id} sx={{ mb: 6 }} >
                    <Box sx={{  mt: 2 }}>
                      {group?.karat_list?.map((item: any, idx: number) => (
                        <Card
                          key={item?.id}
                          sx={{
                            p: 2,
                            borderRadius: 3,
                            boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
                            border: '1px solid #e0e0e0',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-start',
                            bgcolor: '#fafcff',
                            transition: 'all 0.2s',
                            '&:hover': {
                              border: '1.5px solid #8c6d1f',
                              boxShadow: '0 6px 18px rgba(140,109,31,0.08)',
                            },
                          }}
                        >
                          {/* Weight Range */}
                          <Typography variant="caption" sx={{ color: '#7b809a', fontWeight: 600, mb: 0.5 }}>
                            WEIGHT RANGE (UNITS)
                          </Typography>
                          <Typography  sx={{ color: 'black', fontWeight: 700, mb: 1 }}>
                            {group?.min_metal_weight !== null && group?.max_metal_weight !== null
                              ? `${group?.min_metal_weight} - ${group?.max_metal_weight}`
                              : "All Over"}
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 2, mb: 1, width: '100%' }}>
                            {/* Base Rate */}
                            <Box sx={{ bgcolor: '#f5f5f5', p: 1, borderRadius: 1, flex: 1 }}>
                              <Typography variant="caption" sx={{ color: '#7b809a', fontWeight: 500 }}>Base Rate</Typography>
                              <Typography variant="subtitle2" sx={{ color: '#222', fontWeight: 700 }}>
                                {(() => {
                                  const baseRate = getDisplayBaseRate(item?.metal_rate);
                                  return baseRate ? formatCurrencyAmount(baseRate, companyInfo?.default_currency, '') : '-';
                                })()}
                              </Typography>
                            </Box>
                            {/* Margin Type/Value */}
                            <Box sx={{ bgcolor: '#f5f5f5', p: 1, borderRadius: 1, flex: 1 }}>
                              <Typography variant="caption" sx={{ color: '#7b809a', fontWeight: 500 }}>
                                {group?.margin_type === 'flat' ? 'Fixed' : 'Percentage'}
                              </Typography>
                              <Typography variant="subtitle2" sx={{ color: '#222', fontWeight: 700 }}>
                                {group?.margin_type === 'flat'
                                  ? group?.margin_value ? formatCurrencyAmount(group?.margin_value, companyInfo?.default_currency, '') : '-'
                                  : group?.margin_value ? `${group?.margin_value} %` : '-'}
                              </Typography>
                            </Box>
                          </Box>
                          {/* Final Rate (with Margin) */}
                         <Box sx={{  p: 2, borderRadius: 2, width: '100%', mt: 1, mb: 0.5, border: '1px solid #c8e6c9' }}>
                            <Typography sx={{ color: '#4e3d00', fontWeight: 600, mb: 0.5, fontSize: 14 }}>
                              Final Rate (with Margin)
                            </Typography>
                            <Typography sx={{ color: '#4e3d00', fontWeight: 700 }}>
                              {item?.karat_rate_with_margin !== null && !isNaN(Number(item?.karat_rate_with_margin))
                                ? formatCurrencyAmount(Number(item?.karat_rate_with_margin).toFixed(2), companyInfo?.default_currency, '')
                                : '-'}
                            </Typography>
                          </Box>
                        </Card>
                      ))}
                    </Box>
                </Grid>
              ))}
            </Grid>
            }
            </>
          )}
        </Card>
      </Grid>
    </Grid>
  )
}

export default MetalRateSetting
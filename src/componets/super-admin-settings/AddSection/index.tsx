import { yupResolver } from "@hookform/resolvers/yup";
import React, { useContext, useEffect, useMemo, useState, useRef, useCallback } from "react";
import { Controller, useForm, useFieldArray } from "react-hook-form";
import { REQUIRED_ERROR } from "src/utils/constant";
import { errorMessage, getSuperAdmin, getWebSetting, replaceErrorString } from "src/utils/helper";
import * as yup from "yup";
import MobileStepper from '@mui/material/MobileStepper';
import { useTheme } from '@mui/material/styles';
import { KeyboardArrowLeft, KeyboardArrowRight } from "@mui/icons-material";
import { imageMsg, SECTION_NAME, SectionName } from "src/data/enum";
import { ADD_SECTION_THEME, EDIT_SECTION_THEME, SELECT_THEME } from "src/services/AdminServices";
import toast from "react-hot-toast";
import Select, { SelectChangeEvent } from "@mui/material/Select";
import Box from "@mui/material/Box";
import DialogTitle from '@mui/material/DialogTitle';
import Grid from "@mui/material/Grid";
import FormControl from "@mui/material/FormControl";
import TextField from "@mui/material/TextField";
import Checkbox from "@mui/material/Checkbox";
import TccInput from "src/customComponents/Form-Elements/inputField";
import { Autocomplete, Dialog, DialogActions, DialogContent, DialogContentText, FormHelperText, IconButton, MenuItem, Paper, Switch, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, Typography } from "@mui/material";
import { InputFieldWrapper } from "src/customComponents/Form-Elements/inputField/input-field-wrapper";
import SingleImageUpload from "src/customComponents/Form-Elements/file-upload/single-image-ulpoad-2.0";
import DeleteIcon from '@mui/icons-material/Delete';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import Image from "next/image";
import { appErrors } from "src/AppConstants";
import CloseIcon from '@mui/icons-material/Close';
import WebButton from "src/componets/Button";
import { CompanyInfoContext } from "src/context/company_info";
import { Label12SemiBold } from "src/componets/typography";
import { isNotNilOrBlank } from "src/componets/consts";
import { Icon } from "@iconify/react";
import * as XLSX from "xlsx";
import { exportHeadersToExcel } from "src/utils/sharedFunction";
interface SectionFormValues {
  name: string;
  key: string;
  description: string;
  image: File | null;
  section_type: string;
  fields: {
    id?: number;
    key: string;
    value: string;
    image: File | null;
    link: string;
    is_changeable: boolean;
    order?: string;
    visibility?: string;
  }[];
}

interface NewAttributeDraft {
  order: string;
  key: string;
  value: string;
  visibility: string;
}

const EMPTY_ATTRIBUTE_DRAFT: NewAttributeDraft = { order: '', key: '', value: '', visibility: '' };

const schema = yup.object().shape({
  order: yup.number().optional(),
  visibility: yup.string().optional(),
  name: yup.string().required(replaceErrorString("Section Name", REQUIRED_ERROR)),
  description: yup.string().required(replaceErrorString("Section Description", REQUIRED_ERROR)),
  key: yup.string().required(replaceErrorString("Section Key", REQUIRED_ERROR)),
  image: yup
    .mixed()
    .test("fileOrString", "Image is required", (value) => {
      if (!value) return false;
      if (typeof value === "string" && value.trim() !== "") return true;
      if (value instanceof File) return true;

      return false;
    }),

  section_type: yup.string().required(replaceErrorString("Section Type", REQUIRED_ERROR)),
  fields: yup.array().of(
    yup.object().shape({
      key: yup.string().required("Key is required"),
      value: yup.string(),
      link: yup.string(),
      is_changeable: yup.boolean(),
    })
  ),
});

interface AttributeRowProps {
  index: number;
  top: number;
  rowHeight: number;
  register: any;
  rowError: any;
  hasOrder: boolean;
  hasVisibility: boolean;
  canEditAll: boolean;
  isClientSpecific: boolean;
  canDelete: boolean;
  isChecked: boolean;
  imagePreview: File | string | null;
  fieldImageValue: any;
  isHovered: boolean;
  imageBaseUrl?: string;
  onCheckedChange: (index: number, checked: boolean) => void;
  onImageChange: (index: number, event: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveImage: (index: number) => void;
  onHoverEnter: (index: number) => void;
  onHoverLeave: () => void;
  onRemoveRow: (index: number) => void;
}

const AttributeRow = React.memo(function AttributeRow({
  index,
  top,
  rowHeight,
  register,
  rowError,
  hasOrder,
  hasVisibility,
  canEditAll,
  isClientSpecific,
  canDelete,
  isChecked,
  imagePreview,
  fieldImageValue,
  isHovered,
  imageBaseUrl,
  onCheckedChange,
  onImageChange,
  onRemoveImage,
  onHoverEnter,
  onHoverLeave,
  onRemoveRow,
}: AttributeRowProps) {
  return (
    <Grid
      container
      sx={{
        position: 'absolute', top: 0, left: 0, width: '100%', height: rowHeight, alignItems: 'center', margin: 0,
        transform: `translateY(${top}px)`, willChange: 'transform',
      }}
    >
      {canEditAll && !isClientSpecific && (
        <Grid item xs={0.6} sx={{ px: 1 }}>
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: "100%" }}>
            <Checkbox
              checked={isChecked === true}
              onChange={(e) => onCheckedChange(index, e.target.checked)}
            />
          </Box>
        </Grid>
      )}
      <Grid item xs={1.5} sx={{ px: 1 }}>
        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "75px", width: "75px", mx: "auto", background: '#ECEBEB', borderRadius: 1, padding: 1, position: 'relative' }}
          onMouseEnter={() => onHoverEnter(index)}
          onMouseLeave={onHoverLeave}>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => onImageChange(index, e)}
            id={`upload-button-${index}`}
            style={{ display: "none" }}
          />
          {!imagePreview &&
            <label htmlFor={`upload-button-${index}`} style={{ height: "100%" }}>
              <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%" }}>
                <WebButton component={"span"} variant="text" sx={{ width: "100%", height: "100%" }} size="small">
                  <Image src="/images/svg/upload-icon.svg" height={70} alt="upload" width={60} />
                </WebButton>
              </Box>
            </label>
          }
          {imagePreview &&
            <label htmlFor={`upload-button-${index}`} style={{ cursor: "pointer", height: "100%" }}>
              <img
                src={
                  imagePreview instanceof Blob
                    ? URL.createObjectURL(imagePreview as any)
                    : typeof fieldImageValue === "string"
                      ? `${imageBaseUrl}${fieldImageValue}`
                      : ""
                }
                alt="Preview"
                style={{ objectFit: "contain", width: "100%", height: "100%" }}
              />
            </label>
          }
          {imagePreview && isHovered &&
            <Box sx={{
              position: 'absolute',
              width: '74px',
              height: '74px',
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
                onClick={() => onRemoveImage(index)}
              >
                <CloseIcon />
              </IconButton>
            </Box>
          }
        </Box>
      </Grid>
      {hasOrder && (
        <Grid item xs={1.5} sx={{ px: 1 }}>
          <InputFieldWrapper label="Order">
            <TextField size="small" sx={{ width: "100%" }} {...register(`fields.${index}.order`)} error={!!rowError?.order} helperText={rowError?.order?.message} />
          </InputFieldWrapper>
        </Grid>
      )}
      <Grid item xs={hasOrder && hasVisibility ? 2 : 3} sx={{ px: 1 }}>
        <InputFieldWrapper label="Key">
          <TextField size="small" sx={{ width: "100%" }} disabled={isClientSpecific === true ? true : !canEditAll} {...register(`fields.${index}.key`)} error={!!rowError?.key} helperText={rowError?.key?.message} />
        </InputFieldWrapper>
      </Grid>
      <Grid item xs={hasOrder && hasVisibility ? (isClientSpecific === true || !canEditAll ? 3 : 2) : 3} sx={{ px: 1 }}>
        <InputFieldWrapper label="Value">
          <TextField size="small" sx={{ width: "100%" }} {...register(`fields.${index}.value`)} error={!!rowError?.value} helperText={rowError?.value?.message} />
        </InputFieldWrapper>
      </Grid>
      <Grid item xs={hasOrder && hasVisibility ? 2 : 3} sx={{ px: 1 }}>
        <InputFieldWrapper label="Link">
          <TextField size="small" sx={{ width: "100%" }} {...register(`fields.${index}.link`)} error={!!rowError?.link} helperText={rowError?.link?.message} />
        </InputFieldWrapper>
      </Grid>
      {hasVisibility && (
        <Grid item xs={1.5} sx={{ px: 1 }}>
          <InputFieldWrapper label="Visibility">
            <TextField size="small" sx={{ width: "100%" }} {...register(`fields.${index}.visibility`)} error={!!rowError?.visibility} helperText={rowError?.visibility?.message} />
          </InputFieldWrapper>
        </Grid>
      )}
      {canDelete && (
        <Grid item xs={hasOrder && hasVisibility ? 0.4 : 0.5} sx={{ px: 1 }}>
          <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%", width: "100%", mx: "auto", mt: '15px' }}>
            <DeleteIcon color="error" sx={{ cursor: "pointer" }} onClick={() => onRemoveRow(index)} />
          </Box>
        </Grid>
      )}
    </Grid>
  );
});

AttributeRow.displayName = 'AttributeRow';

const AddSection = ({ handleClose, editData, activeSection = "General Setting", add = false, sectionType }: { handleClose: (string?: string) => void, editData?: any, activeSection?: string, add?: boolean, sectionType?: string }) => {
  const { control, handleSubmit, setValue, register, formState: { errors }, trigger, watch, reset } = useForm<SectionFormValues>({
    resolver: yupResolver(schema),
    defaultValues: {
      name: "",
      key: "",
      description: "",
      image: null,
      section_type: (SectionName[activeSection as keyof typeof SectionName] || SECTION_NAME.HEADER) as string,
      fields: [],
    },
  });
  const { companyInfo } = useContext(CompanyInfoContext)

  const { fields, append, insert, remove } = useFieldArray({
    control,
    name: "fields",
  });
  
  const theme = useTheme();

  const fieldData = watch("fields");

  const hasOrder = (sectionType || watch("section_type")) === SECTION_NAME.CONFIGURATOR || (sectionType || watch("section_type")) === SECTION_NAME.CONFIGURATOR_BUTTONS;
  const hasVisibility = (sectionType || watch("section_type")) === SECTION_NAME.CONFIGURATOR || (sectionType || watch("section_type")) === SECTION_NAME.CONFIGURATOR_BUTTONS;

  const steps = [
    {
      label: editData ? 'Edit section' : 'Add section',
      description: "",
      color: "primary",
      isSwitch: false
    },
    {
      label: companyInfo?.is_theme_update ? 'Add / Edit section attributes' : 'Edit section attributes',
      description: companyInfo?.is_theme_update ? "Note: Select checkbox if attribute is changeable" : "",
      color: "error",
      isSwitch: Boolean(companyInfo?.is_theme_update)
    },
  ];
  const maxSteps = steps.length;

  const [imagePreview, setImagePreview] = useState<(File | null)[]>([]);
  const [changeable, setChangeable] = useState<(boolean)[]>([]);
  const [hoveredIndex, setHoveredIndex] = useState<number>(-1);
  const [activeStep, setActiveStep] = useState((companyInfo?.is_theme_update || add) ? 0 : 1);
  const [section, setSection] = useState<string>((SectionName[activeSection as keyof typeof SectionName] || SECTION_NAME.HEADER) as string);
  const [sectionsData, setSectionsData] = useState<Record<string, { data: SectionFormValues; step: number }>>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isClientSpecific, setIsClientSpecific] = useState(false)
  const [showAddMore, setShowAddMore] = useState(false);

  // --- Virtual scrolling + search state and logic for fields ---
  // Fixed per-row height (px). Rows have uniform height regardless of content since the 75x75
  // image box is always the tallest element, so a plain fixed-size window (no measurement) is safe.
  const ROW_HEIGHT = 120;
  const BASE_OVERSCAN = 10; // rows rendered above/below the viewport at rest
  const MAX_OVERSCAN = 30; // upper bound so a fast fling can't blow up the DOM node count
  const VELOCITY_OVERSCAN_PX_PER_MS = 1.5; // extra px of pre-rendered buffer per px/ms of scroll speed
  const LIST_VIEWPORT_HEIGHT = 600; // fallback; the real value is measured from the container at scroll time

  const [attributeSearch, setAttributeSearch] = useState('');
  const [scrollTop, setScrollTop] = useState(0);
  const fieldsContainerRef = useRef<HTMLDivElement | null>(null);
  const latestScrollTopRef = useRef(0);
  const scrollRafRef = useRef<number | null>(null);
  const viewportHeightRef = useRef(LIST_VIEWPORT_HEIGHT);
  const lastScrollSampleRef = useRef({ top: 0, time: 0 });

  const scrollVelocityRef = useRef(0);

  const filteredFieldIndices = useMemo(() => {
    const term = attributeSearch.trim().toLowerCase();
    const indices = (fieldData ?? []).map((_, i) => i);
    if (!term) return indices;

    return indices.filter((i) => {
      const key = String(fieldData?.[i]?.key ?? '').toLowerCase();
      const value = String(fieldData?.[i]?.value ?? '').toLowerCase();

      return key.includes(term) || value.includes(term);
    });
  }, [fieldData, attributeSearch]);

  const virtualRange = useMemo(() => {
    const total = filteredFieldIndices.length;
    const speed = Math.abs(scrollVelocityRef.current);
    const extraRows = Math.min(MAX_OVERSCAN - BASE_OVERSCAN, Math.ceil((speed * VELOCITY_OVERSCAN_PX_PER_MS) / ROW_HEIGHT));
    const overscanAbove = BASE_OVERSCAN + (scrollVelocityRef.current < 0 ? extraRows : 0);
    const overscanBelow = BASE_OVERSCAN + (scrollVelocityRef.current > 0 ? extraRows : 0);
    const viewportHeight = viewportHeightRef.current;

    const start = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - overscanAbove);
    const end = Math.min(total, Math.ceil((scrollTop + viewportHeight) / ROW_HEIGHT) + overscanBelow);

    return { start, end };
  }, [scrollTop, filteredFieldIndices.length]);

  const visibleFieldIndices = useMemo(
    () => filteredFieldIndices.slice(virtualRange.start, virtualRange.end),
    [filteredFieldIndices, virtualRange]
  );

  const totalListHeight = filteredFieldIndices.length * ROW_HEIGHT;

  const handleFieldsScroll = useCallback(() => {
    const container = fieldsContainerRef.current;
    if (!container) return;
    latestScrollTopRef.current = container.scrollTop;
    viewportHeightRef.current = container.clientHeight || LIST_VIEWPORT_HEIGHT;
    if (scrollRafRef.current !== null) return;

    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const top = latestScrollTopRef.current;
      const now = performance.now();
      const last = lastScrollSampleRef.current;
      const dt = Math.max(now - last.time, 1);
      if (last.time !== 0) {
        const instantVelocity = (top - last.top) / dt;
        // Light smoothing so one jumpy sample (e.g. a scrollbar-track click) doesn't overreact.
        scrollVelocityRef.current = scrollVelocityRef.current * 0.5 + instantVelocity * 0.5;
      }
      lastScrollSampleRef.current = { top, time: now };
      setScrollTop(top);
    });
  }, []);

  useEffect(() => {
    setScrollTop(0);
    scrollVelocityRef.current = 0;
    lastScrollSampleRef.current = { top: 0, time: 0 };
    fieldsContainerRef.current?.scrollTo({ top: 0 });
  }, [attributeSearch]);

  useEffect(() => {
    return () => {
      if (scrollRafRef.current !== null) cancelAnimationFrame(scrollRafRef.current);
    };
  }, []);

  // --- Add Attribute modal state ---
  const [isAddAttributeOpen, setIsAddAttributeOpen] = useState(false);
  const [newAttributeDraft, setNewAttributeDraft] = useState<NewAttributeDraft>(EMPTY_ATTRIBUTE_DRAFT);
  const [newAttributeErrors, setNewAttributeErrors] = useState<Partial<Record<keyof NewAttributeDraft, string>>>({});
  const [isSavingAttribute, setIsSavingAttribute] = useState(false);

  // --- Bulk Import modal state ---
  const [isBulkImportOpen, setIsBulkImportOpen] = useState(false);
  const [bulkImportFile, setBulkImportFile] = useState<File | null>(null);
  const [isBulkImporting, setIsBulkImporting] = useState(false);
  const [bulkImportErrors, setBulkImportErrors] = useState<{ row: string; field: string; message: string }[]>([]);
  const bulkImportInputRef = useRef<HTMLInputElement | null>(null);

  const existingAttributeKeys = useMemo(
    () => new Set((fieldData ?? []).map((f) => String(f?.key ?? '').trim().toLowerCase())),
    [fieldData]
  );

  const webSetting = getWebSetting();

  // api
  const addSectionApi = async (section_type: string, payload: any) => {
    try {
      const data = await ADD_SECTION_THEME(section_type, payload);

      if (data.code === 200 || data.code === '200') {
        let selectedSection;
        for (const key in SectionName) {
          if (SectionName.hasOwnProperty(key)) {
            if (String(SectionName[key as keyof typeof SectionName]) === section) {
              selectedSection = key;
            }
          }
        }
        handleClose(selectedSection);
        setIsLoading(false);

        return toast.success(data.message);
      } else {
        setIsLoading(false);

        return toast.error(errorMessage(data));
      }
    } catch (error: any) {
      setIsLoading(false);

      return toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }

  const editSectionApi = async (id: number, payload: any) => {
    try {
      const section = await EDIT_SECTION_THEME(id.toString(), payload);
      if (section.code === 200 || section.code === '200') {
        handleClose();
        setIsLoading(false);

        return toast.success(section.message);
      } else {
        setIsLoading(false);

        return toast.error(errorMessage(section));
      }
    } catch (error: any) {
      setIsLoading(false);

      return toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }

  const editAttributeClientWise = async (id: number, payload: any) => {
    try {
      const section = await SELECT_THEME(id, payload);
      if (section.code === 200 || section.code === '200') {
        handleClose();
        setIsLoading(false);

        return toast.success(section.message);
      } else {
        setIsLoading(false);

        return toast.error(errorMessage(section));
      }
    } catch (error: any) {
      setIsLoading(false);

      return toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }

  // use effect
  useEffect(() => {
    if (editData) {
      setValue("name", editData.name);
      setValue("key", editData.key);
      setValue("description", editData.description);
      setValue("image", editData?.image_path);
      setValue("section_type", editData.section_type);
      setSection(editData.section_type);
    }
  }, [editData])

  useEffect(() => {
    if(isClientSpecific === true){
      const field = editData?.attributes?.map((item: any) => (
        {
          id: item?.id ?? 0,
          key: item?.key_value ?? "",
          value: item.value ?? "",
          image: item.image_path ?? "",
          link: item?.link ?? "",
          is_changeable: item?.is_changeable === "1",
          order: item?.order ?? "",
          visibility: item?.visibility ?? "",
          showData: item?.is_changeable === "1" ? true : false
        }
      ))

      setTimeout(() => {
        setValue("fields", field?.filter((item: any) => item.showData === true) ?? []);
      }, 500)
    }else{
      const field = editData?.attributes?.map((item: any) => (
        {
          id: item?.id ?? 0,
          key: item?.key_value ?? "",
          value: item.value ?? "",
          image: item.image_path ?? "",
          link: item?.link ?? "",
          is_changeable: item?.is_changeable === "1",
          order: item?.order ?? "",
          visibility: item?.visibility ?? "",
        }
      ))

      if (companyInfo?.is_theme_update) {
        setValue("fields", field);
      } else {
        setValue("fields", field?.filter((item: any) => item.is_changeable === true));
      }
    }
  },[isClientSpecific])
  
  useEffect(() => {
    if (fields?.length > 0) {
      setImagePreview((prev) => {
        if (prev.length !== fields?.length) {
          return fields?.map((field) => field?.image);
        }

        return prev;
      });
      setChangeable((prev) => {
        if (prev.length !== fields?.length) {
          return fields?.map((field) => field?.is_changeable);
        }

        return prev;
      });
    } else {
      setImagePreview([]);
      setChangeable([]);
    }
  }, [fields.length]);

  // Stable (useCallback) so they can be handed to every AttributeRow without defeating its memoization.
  const handleImageChange = useCallback((index: number, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setValue(`fields.${index}.image`, file, { shouldValidate: true, shouldDirty: true });
      setImagePreview((prev) => {
        const updated = [...prev];
        updated[index] = file;

        return updated;
      });

      event.target.value = '';
    }
  }, [setValue]);

  const handleRemoveImage = useCallback((index: number) => {
    setValue(`fields.${index}.image`, null, { shouldValidate: true, shouldDirty: true });
    setImagePreview((prev) => {
      const updated = [...prev];
      updated[index] = null;

      return updated;
    });

    const inputElement = document.getElementById(`upload-button-${index}`) as HTMLInputElement;
    if (inputElement) {
      inputElement.value = '';
    }
  }, [setValue]);

  const handleCheckedChange = useCallback((index: number, checked: boolean) => {
    setValue(`fields.${index}.is_changeable`, checked);
    setChangeable((prev) => {
      const updated = [...prev];
      updated[index] = checked;

      return updated;
    });
  }, [setValue]);

  const handleRemoveRow = useCallback((index: number) => {
    remove(index);
  }, [remove]);

  const handleHoverEnter = useCallback((index: number) => {
    setHoveredIndex(index);
  }, []);

  const handleHoverLeave = useCallback(() => {
    setHoveredIndex(-1);
  }, []);

  const onSubmit = (data: SectionFormValues) => {
    setIsLoading(true);
    const sectionForm = new FormData();
    sectionForm.append("name", data.name);
    sectionForm.append("key", data.key);
    sectionForm.append("description", data.description);

    if (data.image && typeof data.image !== "string") {
      sectionForm.append("image", data.image);
    }

    let fieldsToSend = data.fields;
    if (isClientSpecific) {
      fieldsToSend = data.fields.filter((field: any) => field.is_changeable === true);
    }
    if (fieldsToSend?.length > 0) {
      fieldsToSend?.forEach((field: any, index: number) => {
        field.id && sectionForm.append(`attributes[${index}][id]`, field.id.toString());
        const normalizedKey = String(field.key ?? '').replace(/\s+/g, '');
        sectionForm.append(`attributes[${index}][key_value]`, normalizedKey);
        sectionForm.append(`attributes[${index}][value]`, field.value);
        sectionForm.append(`attributes[${index}][link]`, field.link);
        if (isNotNilOrBlank(field.order)) {
          sectionForm.append(`attributes[${index}][order]`, field.order);
        }
        sectionForm.append(`attributes[${index}][visibility]`, String(field?.visibility ?? '').trim());
        if (field.image && typeof field.image !== "string") {
          sectionForm.append(`attributes[${index}][image]`, field.image);
        }
        sectionForm.append(`attributes[${index}][is_changeable]`, field.is_changeable ? '1' : '0');
      });
    }

    if (editData) {
      if (companyInfo?.is_theme_update) {
        if (isClientSpecific === true) {
          editAttributeClientWise(editData?.id, sectionForm)
        } else {
          editSectionApi(editData?.id, sectionForm)
        }
      } else {
        editAttributeClientWise(editData?.id, sectionForm)
      }
    } else {
      addSectionApi(section, sectionForm)
    }

  };

  const handleNext = async () => {
    let isValid = false;

    if (activeStep === 0) {
      isValid = await trigger(["name", "key", "description", "image"]);
    } else if (activeStep === 1) {
      if (fields.length > 0) {
        isValid = await trigger("fields");
      } else {
        isValid = true;
      }
    }

    if (isValid) {
      if (activeStep === maxSteps - 1) {
        handleSubmit(onSubmit)();
      } else {
        setActiveStep((prevActiveStep) => prevActiveStep + 1);
      }
    }
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
  };

  const handleChange = (event: SelectChangeEvent) => {
    const newSection = event.target.value;

    setSectionsData((prev) => ({
      ...prev,
      [section]: { data: watch(), step: activeStep }
    }));

    setImagePreview([])

    if (sectionsData[newSection]) {
      setActiveStep(sectionsData[newSection].step);
      reset({
        ...sectionsData[newSection].data,
      });
    } else {
      setActiveStep(0);
      reset({
        name: "",
        key: "",
        description: "",
        image: null,
        fields: []
      });
    }

    setSection(newSection);
  };

  const getSectionOptionLabel = (option: keyof typeof SECTION_NAME) =>
    SECTION_NAME[option]
      .replaceAll("_", " ")
      .toLowerCase()
      .replace(/(^|\s)\S/g, l => l.toUpperCase());

  const handleAddMore = () => {
    const container = fieldsContainerRef.current;
    const wasAtBottom = container ? container.scrollTop + container.clientHeight >= container.scrollHeight - 50 : false;

    append({ key: "", value: "", link: "", image: null, is_changeable: false, id: 0 });

    if (wasAtBottom) {
      // Double-rAF: wait for the new row to be committed to the DOM (growing scrollHeight) before reading it.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          fieldsContainerRef.current?.scrollTo({
            top: fieldsContainerRef.current.scrollHeight,
            behavior: 'smooth',
          });
        });
      });
    }
  };

  // "+Add more" only makes sense once every already-loaded row is in view: either the list fits
  // entirely within the viewport, or the user has scrolled all the way to the bottom of it.
  useEffect(() => {
    const container = fieldsContainerRef.current;
    if (!container || !companyInfo?.is_theme_update || attributeSearch) {
      setShowAddMore(false);

      return;
    }
    const atBottom = container.scrollHeight <= container.clientHeight
      || container.scrollTop + container.clientHeight >= container.scrollHeight - 50;
    setShowAddMore(atBottom);
  }, [scrollTop, filteredFieldIndices.length, companyInfo?.is_theme_update, attributeSearch]);

  const openAddAttributeModal = () => {
    setNewAttributeDraft(EMPTY_ATTRIBUTE_DRAFT);
    setNewAttributeErrors({});
    setIsAddAttributeOpen(true);
  };

  const closeAddAttributeModal = () => {
    if (isSavingAttribute) return;
    setIsAddAttributeOpen(false);
  };

  const sanitizeOrderInput = (value: string) => {
    const digitsAndDots = value.replace(/[^0-9.]/g, '');
    const firstDotIndex = digitsAndDots.indexOf('.');
    if (firstDotIndex === -1) return digitsAndDots;

    return digitsAndDots.slice(0, firstDotIndex + 1) + digitsAndDots.slice(firstDotIndex + 1).replace(/\./g, '');
  };

  const validateNewAttribute = (draft: NewAttributeDraft) => {
    const errs: Partial<Record<keyof NewAttributeDraft, string>> = {};

    if (!draft.key.trim()) {
      errs.key = 'Key is required';
    } else if (existingAttributeKeys.has(draft.key.trim().toLowerCase())) {
      errs.key = 'This key already exists';
    }
    if (!draft.value.trim()) errs.value = 'Value is required';
    if (hasVisibility && !draft.visibility.trim()) errs.visibility = 'Visibility is required';

    return errs;
  };

  const updateNewAttributeField = (field: keyof NewAttributeDraft, value: string) => {
    const updated = { ...newAttributeDraft, [field]: value };
    setNewAttributeDraft(updated);

    setNewAttributeErrors((prevErrors) => {
      if (Object.keys(prevErrors).length === 0) return prevErrors;

      const freshErrors = validateNewAttribute(updated);
      const nextErrors: Partial<Record<keyof NewAttributeDraft, string>> = {};
      (Object.keys(prevErrors) as (keyof NewAttributeDraft)[]).forEach((key) => {
        if (freshErrors[key]) nextErrors[key] = freshErrors[key];
      });

      return nextErrors;
    });
  };

  const handleSaveNewAttribute = () => {
    const errs = validateNewAttribute(newAttributeDraft);
    if (Object.keys(errs).length > 0) {
      setNewAttributeErrors(errs);

      return;
    }

    setIsSavingAttribute(true);

    requestAnimationFrame(() => {
      insert(0, {
        id: 0,
        key: newAttributeDraft.key.trim(),
        value: newAttributeDraft.value,
        link: '',
        image: null,
        is_changeable: false,
        order: newAttributeDraft.order,
        visibility: newAttributeDraft.visibility,
      });

      setAttributeSearch('');
      setIsSavingAttribute(false);
      setIsAddAttributeOpen(false);
      toast.success('Attribute added');

      requestAnimationFrame(() => {
        fieldsContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  };

  // --- Bulk Import ---
  const BULK_IMPORT_COLUMNS = ['order', 'key', 'value', 'link', 'visibility', 'is_changeable'] as const;

  const normalizeHeader = (header: string) => header.trim().toLowerCase().replace(/[\s_-]+/g, '');

  const HEADER_ALIASES: Record<string, string> = {
    keyvalue: 'key',
    ischangeable: 'is_changeable',
  };

  const mapBulkImportRow = (raw: Record<string, any>) => {
    const mapped: Record<string, string> = {};
    Object.keys(raw).forEach((header) => {
      const normalized = normalizeHeader(header);
      const canonical = HEADER_ALIASES[normalized] ?? normalized;
      if ((BULK_IMPORT_COLUMNS as readonly string[]).includes(canonical)) {
        mapped[canonical] = String(raw[header] ?? '').trim();
      }
    });

    return mapped;
  };

  const normalizeVisibilityValue = (value: string) => {
    const normalized = value.trim().toLowerCase();
    if (normalized === 'both') return 'Both';
    if (normalized === 'true') return 'true';
    if (normalized === 'false') return 'false';

    return value.trim();
  };

  const parseIsChangeableValue = (value: string | undefined) => {
    if (!value) return false;
    const normalized = value.trim().toLowerCase();

    return normalized === '1' || normalized === 'true';
  };

  const validateBulkImportRow = (row: Record<string, string>, seenKeys: Set<string>) => {
    if (row.order && !/^\d+(\.\d+)?$/.test(row.order.trim())) {
      return { field: 'Order', message: 'Order must contain numbers only' };
    }
    if (!row.key) return { field: 'Key', message: 'Key is required' };

    const normalizedKey = row.key.toLowerCase();
    if (existingAttributeKeys.has(normalizedKey) || seenKeys.has(normalizedKey)) {
      return { field: 'Key', message: 'Duplicate key' };
    }
    if (!row.value) return { field: 'Value', message: 'Value is required' };
    if (hasVisibility) {
      if (!row.visibility) return { field: 'Visibility', message: 'Visibility is required' };
    }

    return null;
  };

  const isExcelFile = (file: File) => /\.xlsx$/i.test(file.name);

  const parseBulkImportFile = (file: File): Promise<Record<string, any>[]> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const workbook = XLSX.read(event.target?.result, { type: 'array' });
          const sheet = workbook.Sheets[workbook.SheetNames[0]];
          resolve(XLSX.utils.sheet_to_json<Record<string, any>>(sheet, { defval: '' }));
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsArrayBuffer(file);
    });
  };

  const openBulkImportModal = () => {
    setBulkImportFile(null);
    setBulkImportErrors([]);
    setIsBulkImportOpen(true);
  };

  const closeBulkImportModal = () => {
    if (isBulkImporting) return;
    setIsBulkImportOpen(false);
    setBulkImportFile(null);
    setBulkImportErrors([]);
  };

  const handleBulkImportFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    if (!isExcelFile(file)) {
      toast.error('Only Excel (.xlsx) files are supported for bulk import');
      setBulkImportFile(null);

      return;
    }

    setBulkImportFile(file);
    setBulkImportErrors([]);
  };

  const handleBulkImportSubmit = async () => {
    if (!bulkImportFile) return;

    if (!isExcelFile(bulkImportFile)) {
      toast.error('Only Excel (.xlsx) files are supported for bulk import');

      return;
    }

    setIsBulkImporting(true);
    setBulkImportErrors([]);

    try {
      const rawRows = await parseBulkImportFile(bulkImportFile);

      if (rawRows.length === 0) {
        toast.error('The uploaded file has no rows to import');

        return;
      }

      const seenKeys = new Set<string>();
      const validRows: any[] = [];
      const errors: { row: string; field: string; message: string }[] = [];

      rawRows.forEach((raw, i) => {
        const row = mapBulkImportRow(raw);
        const isBlankRow = !row.key && !row.value && !row.order && !row.visibility && !row.link && !row.is_changeable;
        if (isBlankRow) return;

        const rowLabel = String(i + 2); // +1 for 0-index, +1 for the header row

        const error = validateBulkImportRow(row, seenKeys);
        if (error) {
          errors.push({ row: rowLabel, field: error.field, message: error.message });

          return;
        }

        seenKeys.add(row.key.toLowerCase());
        validRows.push({
          id: 0,
          key: row.key,
          value: row.value,
          link: row.link ?? '',
          image: null,
          is_changeable: parseIsChangeableValue(row.is_changeable),
          order: row.order ?? '',
          visibility: hasVisibility ? normalizeVisibilityValue(row.visibility) : '',
        });
      });

      if (validRows.length === 0 && errors.length === 0) {
        toast.error('The uploaded file does not match the required template. Please download and use the sample file');
      }

      setBulkImportErrors(errors);

      if (errors.length > 0) {
        const preview = errors.slice(0, 3).map((e) => `Row ${e.row}: ${e.message}`).join('; ');
        toast.error(`${errors.length} row${errors.length === 1 ? '' : 's'} contain errors. Fix them and re-upload — no rows were imported. ${preview}${errors.length > 3 ? '…' : ''}`);

        return;
      }

      if (validRows.length > 0) {
        insert(0, validRows);
        setAttributeSearch('');
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            fieldsContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
          });
        });
        toast.success(`${validRows.length} attribute${validRows.length === 1 ? '' : 's'} imported — review and click Submit/Edit to save`);

        setIsBulkImportOpen(false);
        setBulkImportFile(null);
      }
    } catch (err: any) {
      toast.error(err?.message || 'Could not read the file. Please upload a valid Excel (.xlsx) file.');
    } finally {
      setIsBulkImporting(false);
    }
  };

  return (
    <Box sx={{ flexGrow: 1, overflowX: 'hidden', maxWidth: '100%', display: 'flex', flexDirection: 'column', minHeight: 0, maxHeight: '100%' }}>
      <Box
        sx={{
          display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between',
          gap: 2, flexShrink: 0, pr: 3,
        }}
      >
        <DialogTitle sx={{ pb: 0 }}>{steps[activeStep].label}</DialogTitle>
       
      </Box>
      <Box sx={{ pl: 6, flexShrink: 0 }}>
        <DialogContentText fontWeight={600} color={steps[activeStep].color}>{steps[activeStep].description}</DialogContentText>
        {steps[activeStep]?.isSwitch === true  && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <span style={{display:'flex', alignItems:'center'}}>Client Specific Update
              <Tooltip  title="Turn ON for client-specific updates. Turn OFF for global updates—existing client overrides won’t be changed.">
                <span style={{ display: 'inline-flex', alignItems: 'center', marginLeft: 4, marginRight: 1 }}>
                  <Icon icon="material-symbols:info-outline-rounded" style={{ fontSize: 18, cursor: 'pointer' }} />
                </span>
              </Tooltip>
              :</span>
            <Switch
              checked={isClientSpecific}
              onChange={e => {
                setIsClientSpecific(e.target.checked)
                setScrollTop(0)
                fieldsContainerRef.current?.scrollTo({ top: 0 })
              }}
            />
          </Box>
        )}
         {hasVisibility && activeStep === 1 && (fieldData?.length > 0 || companyInfo?.is_theme_update || add ) && (
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
            {fieldData?.length > 0 && (
              <TextField
                size="small"
                placeholder="Search by key or value"
                value={attributeSearch}
                onChange={(e) => setAttributeSearch(e.target.value)}
                sx={{ width: "66%" }}
              />
            )}
            {(companyInfo?.is_theme_update || add) && (
              <WebButton
                variant="outlined"
                sx={{ whiteSpace: 'nowrap', px: 1.5, minWidth: 'auto', backgroundColor: 'black', '&:hover': { backgroundColor: 'black' } }}
                disabled={isClientSpecific}
                onClick={openBulkImportModal}
                startIcon={<UploadFileIcon htmlColor="white" fontSize="small" />}
              >
                Bulk Import
              </WebButton>
            )}
            {(companyInfo?.is_theme_update || add) && (
              <WebButton
                sx={{
                  backgroundColor: 'black', whiteSpace: 'nowrap', px: 1.5, minWidth: 'auto',
                  '&:hover': { backgroundColor: 'black' },
                }}
                fontColor="white"
                disabled={isClientSpecific}
                onClick={openAddAttributeModal}
              >
                + Add Attribute
              </WebButton>
            )}
          </Box>
        )}
      </Box>
      <DialogContent
        ref={fieldsContainerRef}
        onScroll={handleFieldsScroll}
        sx={{ p: 0, overflowX: 'hidden', minHeight: 0 }}
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          {activeStep === 0 &&
            <Box sx={{ p: 4 }}>
              <Box sx={{ height: "fit-content" }}>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <FormControl fullWidth sx={{ height: "fit-content" }}>
                      <Controller
                        name="section_type"
                        control={control}
                        render={({ field }) => (

                          <InputFieldWrapper label="Select Section">
                            <Autocomplete
                              options={Object.keys(SECTION_NAME) as Array<keyof typeof SECTION_NAME>}
                              getOptionLabel={getSectionOptionLabel}
                              value={Object.keys(SECTION_NAME).find((key) => SECTION_NAME[key as keyof typeof SECTION_NAME] === section) as keyof typeof SECTION_NAME ?? undefined}
                              onChange={(_, newValue) => {
                                if (newValue) {
                                  const newSection = SECTION_NAME[newValue];
                                  handleChange({ target: { value: newSection } } as SelectChangeEvent);
                                  field.onChange(newSection);
                                }
                              }}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  size="small"
                                  fullWidth
                                  disabled={Boolean(editData)}
                                  sx={{ textTransform: "capitalize" }}
                                />
                              )}
                              disableClearable
                              disabled={Boolean(editData)}
                            />
                          </InputFieldWrapper>
                        )}
                      />
                      {errors.section_type && <FormHelperText sx={{ color: 'error.main' }}>{errors.section_type.message}</FormHelperText>}
                    </FormControl>
                  </Grid>
                  <Grid item xs={12}>
                    <FormControl fullWidth>
                      <Label12SemiBold>
                        Add Image <span style={{ color: 'red' }}> *</span>
                        <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                          ({`${imageMsg}: 500 x 500`})
                        </span>
                      </Label12SemiBold>
                      <Controller
                        name='image'
                        control={control}
                        rules={{
                          required: {
                            value: true,
                            message: replaceErrorString("Section image", REQUIRED_ERROR)
                          }
                        }}
                        render={({ field }: any) => {
                          return (
                            <SingleImageUpload
                              onDrop={(file: any) => {
                                field.onChange(file)
                              }}
                              setImageShow={(e: any) => field.onChange(e)}
                              imageFile={typeof field.value === "string" ? field.value : null}
                              imageShow={field.value}
                              error={errors.image?.message}
                              required={true}
                              removeimage={"1"}
                            />
                          )
                        }}
                      />
                    </FormControl>
                  </Grid>
                  <Grid item xs={6}>
                    <FormControl fullWidth sx={{ height: "fit-content" }}>
                      <Controller
                        name="name"
                        control={control}
                        render={({ field }) => (
                          <TccInput
                            fullWidth
                            label='Section Name'
                            size='small'
                            type="text"
                            error={Boolean(errors.name)}
                            {...field}
                          />
                        )}
                      />
                      {errors.name && <FormHelperText sx={{ color: 'error.main' }}>{errors.name.message}</FormHelperText>}
                    </FormControl>
                  </Grid>
                  <Grid item xs={6}>
                    <FormControl fullWidth sx={{ height: "fit-content" }}>
                      <Controller
                        name="key"
                        control={control}
                        render={({ field }) => (
                          <TccInput
                            fullWidth
                            label='Section Key'
                            size='small'
                            type="text"
                            error={Boolean(errors.key)}
                            {...field}
                          />
                        )}
                      />
                      {errors.key && <FormHelperText sx={{ color: 'error.main' }}>{errors.key.message}</FormHelperText>}
                    </FormControl>
                  </Grid>
                  <Grid item xs={12}>
                    <FormControl fullWidth>
                      <Controller
                        name="description"
                        control={control}
                        render={({ field }) => (
                          <TccInput
                            fullWidth
                            label='Section Description'
                            size='small'
                            type="text"
                            error={Boolean(errors.description)}
                            multiline
                            rows={4}
                            {...field}
                          />
                        )}
                      />
                      {errors.description && <FormHelperText sx={{ color: 'error.main' }}>{errors.description.message}</FormHelperText>}
                    </FormControl>
                  </Grid>
                </Grid>
              </Box>
            </Box>}
          {activeStep === 1 && (
            <Box sx={{ p: 4 }}>

              {fieldData?.length > 0 && (
                <Box sx={{ position: 'relative' }}>
                  {visibleFieldIndices.length === 0 && (
                    <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
                      No attributes match &quot;{attributeSearch}&quot;
                    </Box>
                  )}
                  
                  <Box sx={{ position: 'relative', height: totalListHeight }}>
                    {visibleFieldIndices.map((index, i) => (
                      <AttributeRow
                        key={fields[index]?.id ?? index}
                        index={index}
                        top={(virtualRange.start + i) * ROW_HEIGHT}
                        rowHeight={ROW_HEIGHT}
                        register={register}
                        rowError={errors.fields?.[index]}
                        hasOrder={hasOrder}
                        hasVisibility={hasVisibility}
                        canEditAll={Boolean(companyInfo?.is_theme_update || add)}
                        isClientSpecific={isClientSpecific}
                        canDelete={Boolean(companyInfo?.is_theme_update === true && isClientSpecific !== true)}
                        isChecked={changeable[index] === true}
                        imagePreview={imagePreview[index]}
                        fieldImageValue={fields[index]?.image}
                        isHovered={hoveredIndex === index}
                        imageBaseUrl={webSetting?.image_base_url}
                        onCheckedChange={handleCheckedChange}
                        onImageChange={handleImageChange}
                        onRemoveImage={handleRemoveImage}
                        onHoverEnter={handleHoverEnter}
                        onHoverLeave={handleHoverLeave}
                        onRemoveRow={handleRemoveRow}
                      />
                    ))}
                  </Box>
                  {(companyInfo?.is_theme_update || add) && showAddMore && (
                    <WebButton disabled={isClientSpecific} fontColor="black" onClick={handleAddMore}>
                      + Add more
                    </WebButton>
                  )}
                </Box>
              )}
              
              {<Box sx={{ display: 'flex', gap: 2, justifyContent: 'center' }}>
                {(companyInfo?.is_theme_update || add) ? <>
                  {fields?.length === 0 &&
                    <WebButton sx={{ backgroundColor: 'black' }} disabled={isClientSpecific} onClick={() => append({ key: "", value: "", link: "", image: null, is_changeable: false, id:0 })}>
                      Add Attribute
                    </WebButton>}</> : <>{fields?.length === 0 && "There is no attribute to edit"}</>
                }
              </Box>}
            </Box>
          )}
        </form>
      </DialogContent>
      <Dialog open={isAddAttributeOpen} onClose={closeAddAttributeModal} maxWidth="xs" fullWidth>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 3, pt: 3, pb: 1 }}>
          <Typography variant="h6" fontWeight={700}>Add Attribute</Typography>
          <IconButton onClick={closeAddAttributeModal} aria-label="close" size="small" disabled={isSavingAttribute}>
            <CloseIcon />
          </IconButton>
        </Box>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, pt: 1 }}>
          {hasOrder && (
            <FormControl fullWidth>
              <Label12SemiBold>Order</Label12SemiBold>
              <TextField
                size="small"
                placeholder="Enter order (e.g. 1, 0.1, 1.1)"
                value={newAttributeDraft.order}
                onChange={(e) => updateNewAttributeField('order', sanitizeOrderInput(e.target.value))}
                inputProps={{ inputMode: 'decimal', pattern: '[0-9]*\\.?[0-9]*' }}
                error={!!newAttributeErrors.order}
                helperText={newAttributeErrors.order}
                disabled={isSavingAttribute}
              />
            </FormControl>
          )}

          <FormControl fullWidth>
            <Label12SemiBold>Key <span style={{ color: 'red' }}>*</span></Label12SemiBold>
            <TextField
              size="small"
              placeholder="Enter key"
              value={newAttributeDraft.key}
              onChange={(e) => updateNewAttributeField('key', e.target.value)}
              error={!!newAttributeErrors.key}
              helperText={newAttributeErrors.key}
              disabled={isSavingAttribute}
            />
          </FormControl>

          <FormControl fullWidth>
            <Label12SemiBold>Value <span style={{ color: 'red' }}>*</span></Label12SemiBold>
            <TextField
              size="small"
              placeholder="Enter value"
              value={newAttributeDraft.value}
              onChange={(e) => updateNewAttributeField('value', e.target.value)}
              error={!!newAttributeErrors.value}
              helperText={newAttributeErrors.value}
              disabled={isSavingAttribute}
            />
          </FormControl>

          {hasVisibility && (
            <FormControl fullWidth error={!!newAttributeErrors.visibility}>
              <Label12SemiBold>Visibility <span style={{ color: 'red' }}>*</span></Label12SemiBold>
              <TextField
                size="small"
                placeholder="Enter Visibility"
                value={newAttributeDraft.visibility}
                onChange={(e) => updateNewAttributeField('visibility', e.target.value)}
                error={!!newAttributeErrors.visibility}
                helperText={newAttributeErrors.visibility}
                disabled={isSavingAttribute}
              />
            </FormControl>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, pt: 1 }}>
          <WebButton onClick={closeAddAttributeModal} sx={{ minWidth: 88, backgroundColor: 'gray', '&:hover': { backgroundColor: 'darkgray' } }} disabled={isSavingAttribute}>Cancel</WebButton>
          <WebButton sx={{ backgroundColor: 'black', minWidth: 88 ,'&:hover': {
                backgroundColor: "black",
              }}} fontColor="white" onClick={handleSaveNewAttribute} disabled={isSavingAttribute}>
            {isSavingAttribute ? <span className='loader-style'></span> : 'Save'}
          </WebButton>
        </DialogActions>
      </Dialog>
      <Dialog open={isBulkImportOpen} onClose={closeBulkImportModal} maxWidth="xs" fullWidth>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', px: 3, pt: 3, pb: 1 }}>
          <Typography variant="h6" fontWeight={700}>Bulk Import Attributes</Typography>
          <IconButton onClick={closeBulkImportModal} aria-label="close" size="small" disabled={isBulkImporting}>
            <CloseIcon />
          </IconButton>
        </Box>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          <a
            href="https://docs.google.com/spreadsheets/d/1L-Y4euNJ4TfJKkfDk6ienlRIphGSeNH1MC1GiHvoayQ/export?format=xlsx"
            download
            target="_blank"
            rel="noopener noreferrer"
          >
            Download Sample File
          </a>
          <Box
            onClick={() => bulkImportInputRef.current?.click()}
            sx={{
              border: '1px dashed gray', borderRadius: 1, p: 3, textAlign: 'center',
              cursor: isBulkImporting ? 'default' : 'pointer', bgcolor: 'background.paper',
            }}
          >
            <input
              ref={bulkImportInputRef}
              type="file"
              accept=".xlsx"
              style={{ display: 'none' }}
              onChange={handleBulkImportFileChange}
              disabled={isBulkImporting}
            />
            <Typography variant="body2">
              {bulkImportFile ? bulkImportFile.name : 'Click to select an Excel (.xlsx) file'}
            </Typography>
          </Box>
          {bulkImportErrors.length > 0 && (
            <TableContainer component={Paper} sx={{ maxHeight: 240 }}>
              <Table stickyHeader size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Row No.</TableCell>
                    <TableCell>Field</TableCell>
                    <TableCell>Issue</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {bulkImportErrors.map((e, i) => (
                    <TableRow key={i}>
                      <TableCell>{e.row}</TableCell>
                      <TableCell>{e.field}</TableCell>
                      <TableCell>{e.message}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, pt: 1 }}>
          <WebButton onClick={closeBulkImportModal} disabled={isBulkImporting} sx={{ backgroundColor: 'gray', '&:hover': { backgroundColor: 'darkgray' } }}>Cancel</WebButton>
          <WebButton
            sx={{ backgroundColor: 'black', minWidth: 88, '&:hover': { backgroundColor: 'black' } }}
            fontColor="white"
            onClick={handleBulkImportSubmit}
            disabled={isBulkImporting || !bulkImportFile}
          >
            {isBulkImporting ? <span className='loader-style'></span> : 'Import'}
          </WebButton>
        </DialogActions>
      </Dialog>
      <MobileStepper
        variant="progress"
        steps={maxSteps}
        position="static"
        activeStep={activeStep}
        sx={{
          flexShrink: 0,
          "& .MuiLinearProgress-root": {
            display: "none"
          }
        }}
        nextButton={
          <WebButton
            onClick={() => {
              handleNext();
            }}
            color={"primary"}
            variant={activeStep === maxSteps - 1 ? "contained" : "text"}
            disabled={isLoading}
            sx={{
              backgroundColor: "black",
              ml: "auto",
              '&:hover': {
                backgroundColor: "black",
              },
            }}
            fontColor={"white"}
            endIcon={theme.direction === 'rtl' ? (
              <KeyboardArrowLeft sx={{ color: "white" }} />
            ) : (
              <KeyboardArrowRight sx={{ color: "white" }} />
            )}
          >
            {isLoading ? (<span className='loader-style'></span>) : (
              <>
                {activeStep === maxSteps - 1 ? (<>{editData ? "Edit" : "Submit"}</>) : (<>
                  Next
                </>
                )}
              </>
            )}
          </WebButton>
        }
        backButton={
          (companyInfo?.is_theme_update || add) && <WebButton onClick={handleBack}
            sx={{
              backgroundColor: activeStep === 0 || isLoading ? "gray" : "black"
            }}
            disabled={activeStep === 0 || isLoading}
            startIcon={theme.direction === 'rtl' ? (
              <KeyboardArrowRight sx={{ color: "white" }} />
            ) : (
              <KeyboardArrowLeft sx={{ color: "white" }} />
            )}
            fontColor={"white"}
          >
            Back
          </WebButton>
        }
      />
    </Box>
  );
};

export default AddSection;

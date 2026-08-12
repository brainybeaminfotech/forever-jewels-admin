import { Box, Card, FormControl, IconButton, Stack, Switch, TextField } from "@mui/material";
import { useEffect, useRef, useState } from "react"
import { Icon } from "@iconify/react"
import toast from "react-hot-toast";
import { appErrors } from "src/AppConstants";
import { ICommonPagination } from "src/data/interface";
import { TEMPLATE_TWO_HOME_ABOUT_MARKETING_SECTION_DELETE, TEMPLATE_TWO_HOME_ABOUT_MARKETING_SECTION_EDIT, TEMPLATE_TWO_HOME_ABOUT_MARKETING_SECTION_GET_ALL, TEMPLATE_TWO_HOME_ABOUT_MARKETING_SECTION_STATUS } from "src/services/AdminServices";
import DeleteDataModel from "src/customComponents/delete-model";
import { Controller, useForm } from "react-hook-form";
import { Label14SemiBold, Label20SemiBold } from "../typography";
import WebButton from "../Button";
import { Check, CloudUpload } from "@mui/icons-material";
import { getWebSetting } from "src/utils/helper";
import { useRouter } from "next/router";
import { usePermissions } from "src/customComponents/IsDisabled";

const AboutUsOurExpertiseSection = () => {
  // ---- constants ----
  const webSetting = getWebSetting();
  const router = useRouter()
  const currentPath = router.pathname
  const { isDisabledAdd, isDisabledEdit, isDisabledDel } = usePermissions(currentPath)
  const [getAllData, setGetAllData] = useState([{
    id: '',
    title: '',
    sub_heading: '',
    sort_order: '',
    button_label: '',
    link: '',
    description: '',
    imageFile: '',
    getImageShow: '',
    is_active: false,
    id_image: ''
  }])
  const [id, setId] = useState('')
  const [showModel, setShowModel] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [updatedIndex, setUpdatedIndex] = useState<number | null>(null);

  const {
    control,
    setValue,
    clearErrors,
    reset,
    trigger,
    getValues,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues: {
      items: [{ sort_order: '', title: '', sub_heading: '' }]
    }
  })

  const handleChange = (index: any, field: any, value: any, is_file: boolean) => {
    if (is_file) {
      const file = value.target.files[0];
      if (file) {
        const previewUrl = URL.createObjectURL(file);
        const updatedItems: any = [...getAllData];
        updatedItems[index] = {
          ...updatedItems[index],
          imageFile: previewUrl,
          getImageShow: '',
          uploadedFile: file
        };
        setGetAllData(updatedItems);
        setUpdatedIndex(index);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    } else {
      const updatedItems: any = [...getAllData];
      updatedItems[index][field] = value;
      setGetAllData(updatedItems);
      setUpdatedIndex(index);
    }

    // track the changed index
  };

  // Get All API
  const getAllBannerDataApi = async (bPagination: ICommonPagination) => {
    try {
      const data = await TEMPLATE_TWO_HOME_ABOUT_MARKETING_SECTION_GET_ALL(bPagination);
      if (data.code === 200 || data.code === "200") {
        const finalData: any[] = []
        data?.data.map((item: any, index: any) => {
          setValue(`items.${index}.title`, item?.name || '');
          setValue(`items.${index}.sort_order`, item?.sort_order || '');
          const data = {
            id: item?.id,
            title: item?.name,
            sort_order: item?.sort_order,
            button_label: item?.button_name,
            sub_heading: item?.content,
            link: item?.target_url,
            getImageShow: item?.image_path,
            is_active: item?.is_active === "1" ? true : false,
            id_image: item?.id_image
          }
          finalData?.push(data)
        })
        setGetAllData(finalData)
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)

    }
  }

  useEffect(() => {
    getAllBannerDataApi({ no_pagination: 1 })
  }, [])

  // Edit API
  const editBannerDataApi = async () => {
    const formData = new FormData()
    getAllData?.forEach((data: any, index: number) => {
      if (data?.id !== '') {
        formData.append(`banners[${index}][id]`, data?.id);
      }
      formData.append(`banners[${index}][title]`, data?.title || '');
      formData.append(`banners[${index}][content]`, data?.sub_heading || '');
      formData.append(`banners[${index}][is_active]`, data?.is_active === true ? "1" : "0");
      formData.append(`banners[${index}][sort_order]`, data?.sort_order);
      if (data?.uploadedFile) {
        formData.append(`banners[${index}][file]`, data?.uploadedFile || '');
      } else if (data?.id_image) {
        formData.append(`banners[${index}][id_image]`, data?.id_image);
      }
    });

    try {
      const data = await TEMPLATE_TWO_HOME_ABOUT_MARKETING_SECTION_EDIT(formData)
      if (data.code === 200 || data.code === "200") {
        getAllBannerDataApi({ no_pagination: 1 })
        toast.success(data.message)
      } else {
        toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
    }

    return false
  }

  // Status API
  const activeStatusDataApi = async (checked: boolean, id: any) => {

    const payload = {
      "id": id,
      "is_active": checked ? '1' : '0',
    }
    try {
      const datas = await TEMPLATE_TWO_HOME_ABOUT_MARKETING_SECTION_STATUS(payload)
      if (datas.code === 200 || datas.code === "200") {
        toast.success("Successfully updated")
        getAllBannerDataApi({ no_pagination: 1 })

        return true
      } else {
      }
    } catch (error) {
      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  // Delete API
  const deleteBannerDataApi = async () => {
    const payload = {
      "id": id
    }
    try {
      const data = await TEMPLATE_TWO_HOME_ABOUT_MARKETING_SECTION_DELETE(payload);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setShowModel(!showModel)
        getAllBannerDataApi({ no_pagination: 1 })
      } else {
        toast.error(data.message)
      }
    } catch (error) {
    }
  }

  const handleAddRow = () => {
    const newRow = {
      id: '',
      title: '',
      sub_heading: '',
      button_label: '',
      link: '',
      description: '',
      sort_order: '',
      imageFile: '',
      getImageShow: '',
      is_active: true,
    };

    const updated: any = [...getAllData, newRow];
    setGetAllData(updated);
    setValue('items', updated);
  };

  const handleDeleteRow = (index: any) => {
    setValue(`items.${index}.title`, '');
    setValue(`items.${index}.sort_order`, '');
    const updated = [...getAllData];
    updated.splice(index, 1);
    setGetAllData(updated);
  };

  const onSubmit = async (data: any, index: any) => {
    editBannerDataApi()
  }

  return (
    <Box sx={{ marginTop: '25px' }}>
      <Card sx={{ padding: '25px' }}>
        <Box sx={{ marginBottom: '10px' }}>
          <Label20SemiBold sx={{ color: 'black', mb: '20px', mt: '25px' }}>Our expertise</Label20SemiBold>
        </Box>
        {/* Heading Row */}
        <form>
          {getAllData.map((item: any, index: any) => (
            <>
              <Box sx={{ p: 2 }} key={item.id}>
                <Stack direction="row" spacing={8} alignItems="flex-start">
                  <Box>
                    <Label14SemiBold sx={{ color: '#161616', mb: 1 }}>
                      Sort Order
                    </Label14SemiBold>
                    <FormControl fullWidth error={!!errors?.items?.[index]?.sort_order}>
                      <Controller
                        control={control}
                        name={`items.${index}.sort_order` as const}
                        rules={{ required: 'Sort order is required' }}
                        render={({ field }) => (
                          <TextField
                            disabled={item.id ? isDisabledEdit : isDisabledAdd}
                            {...field}
                            sx={{ width: '100px' }}
                            variant="outlined"
                            type="number"
                            size="small"
                            onChange={(e) => {
                              handleChange(index, 'sort_order', e.target.value, false)
                              field.onChange(e.target.value)
                              clearErrors(`items.${index}.sort_order` as const);
                            }}
                            error={!!errors?.items?.[index]?.sort_order}
                            helperText={errors?.items?.[index]?.sort_order?.message || " "}
                          />
                        )}
                      />
                    </FormControl>
                  </Box>
                  <Box>
                    <Label14SemiBold sx={{ color: '#161616', mb: 1 }}>
                      Image
                    </Label14SemiBold>
                    <Box width={50} height={50} sx={{
                      borderRadius: "50%",
                      padding: 'auto',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      border: '2px solid #E8E8E8'
                    }}>

                      {item?.imageFile || item?.getImageShow ?
                        <IconButton color="primary" component="label"
                          disabled={item.id ? isDisabledEdit : isDisabledAdd}
                        >
                          <img
                            src={item?.imageFile ? item?.imageFile : `${webSetting?.image_base_url}${item?.getImageShow}`}
                            style={{
                              width: "50px",
                              height: "50px",
                              borderRadius: "50%",
                              border: '2px solid #E8E8E8',
                              cursor: "pointer",
                            }}
                          />
                          <input hidden type="file"
                            accept="image/*"
                            ref={fileInputRef}
                            onChange={(e: any) => handleChange(index, 'imageFile', e, true)} />
                        </IconButton>

                        :
                        <IconButton color="primary" component="label" disabled={item.id ? isDisabledEdit : isDisabledAdd}
                        >
                          <CloudUpload />
                          <input hidden type="file"
                            accept="image/*"
                            ref={fileInputRef}
                            onChange={(e: any) => handleChange(index, 'imageFile', e, true)} />
                        </IconButton>
                      }

                      <input hidden type="file"
                        accept="image/*"
                        ref={fileInputRef}
                        onChange={(e: any) => handleChange(index, 'imageFile', e, true)} />
                    </Box>
                  </Box>

                  <Box>
                    <Label14SemiBold sx={{ color: '#161616', mb: 1 }}>
                      Title
                    </Label14SemiBold>
                    <FormControl fullWidth error={!!errors?.items?.[index]?.title}>
                      <Controller
                        control={control}
                        name={`items.${index}.title` as const}
                        rules={{ required: 'Title is required' }}
                        render={({ field }) => (
                          <TextField
                            disabled={item.id ? isDisabledEdit : isDisabledAdd}
                            size="small"
                            {...field}
                            variant="outlined"
                            onChange={(e) => {
                              handleChange(index, 'title', e.target.value, false)
                              field.onChange(e.target.value)
                              clearErrors(`items.${index}.title` as const);
                            }}
                            error={!!errors?.items?.[index]?.title}
                            helperText={errors?.items?.[index]?.title?.message}
                          />
                        )}
                      />
                    </FormControl>
                  </Box>
                  <Box sx={{ flexGrow: 1, }}>
                    <Label14SemiBold sx={{ color: '#161616', mb: 1 }}>
                      Sub Heading
                    </Label14SemiBold>
                    <FormControl sx={{ width: '100%' }}>
                      <Controller
                        control={control}
                        name={`items.${index}.sub_heading` as const}
                        rules={{ required: false }}
                        render={({ field }) => (
                          <TextField
                            disabled={item.id ? isDisabledEdit : isDisabledAdd}
                            size="small"
                            variant="outlined"
                            fullWidth
                            {...field}
                            value={item.sub_heading}
                            onChange={(e) => {
                              handleChange(index, 'sub_heading', e.target.value, false)
                              field.onChange(e.target.value)
                              clearErrors(`items.${index}.sub_heading` as const);
                            }}
                          />
                        )}
                      />

                    </FormControl>
                    {/* <TextField
                      disabled={item.id ? isDisabledEdit : isDisabledAdd}
                      size="small"
                      variant="outlined"
                      fullWidth
                      value={item.sub_heading}
                      onChange={(e) => {
                        field.onChange(e.target.value)
                        handleChange(index, 'sub_heading', e.target.value, false)
                      }
                      }
                    /> */}
                  </Box>

                  <Box>
                    <Label14SemiBold sx={{ color: '#161616', mb: 1 }}>
                      Status
                    </Label14SemiBold>
                    <Switch

                      checked={item.is_active}
                      disabled={!item.id || isDisabledEdit}
                      onChange={(e, check) => {
                        handleChange(index, 'is_active', check, false)
                        activeStatusDataApi(check, item.id)
                      }}
                    />
                  </Box>


                  <Box>
                    <Label14SemiBold sx={{ color: '#161616', mb: 1 }}>
                      Action
                    </Label14SemiBold>
                    <Box display={'flex'}>
                      <Box>
                        <IconButton color="error"
                          disabled={item.id ? isDisabledDel : false}
                          onClick={() => {
                            if (item?.id) {
                              setId(item?.id)
                              setShowModel(!showModel)
                            } else {
                              handleDeleteRow(index)
                            }

                          }}
                        >
                          <Icon icon='tabler:trash' fontSize='1.3rem' color='#B00101' />
                        </IconButton>
                      </Box>
                      {/* <WebButton type="button"
                        disabled={item.id ? isDisabledEdit : isDisabledAdd}
                        onClick={() => onSubmit(index)}
                      >
                        <Check sx={{ color: 'gray' }} />
                      </WebButton> */}
                    </Box>
                  </Box>
                </Stack>
              </Box>
            </>
          ))}
        </form>
        <Box>
          <WebButton
            disabled={isDisabledAdd}
            sx={{ cursor: 'pointer' }}
            onClick={handleAddRow}
          >
            <span style={{ borderBottom: '1px solid black', color: "black" }} >  + Add Another</span>
          </WebButton>

        </Box>

        <Box sx={{ padding: '8px', display: 'flex', justifyContent: 'flex-end', }}>
          <WebButton variant='contained' onClick={handleSubmit(onSubmit)} >Save</WebButton>
        </Box>

        <DeleteDataModel showModel={showModel} toggle={(show: any) => setShowModel(show)} onClick={deleteBannerDataApi} />
      </Card>
    </Box >
  )
}
export default AboutUsOurExpertiseSection

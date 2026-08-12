// ** MUI Imports
import { Box, Card, Divider, FormControl, FormControlLabel, FormHelperText, Grid, IconButton, Switch, TextField, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react"
import { Icon } from "@iconify/react"
import toast from "react-hot-toast";
import { appErrors, FIELD_REQUIRED } from "src/AppConstants";
import SingleImageUpload from "src/customComponents/Form-Elements/file-upload/single-image-upload";
import { ICommonPagination } from "src/data/interface";
import { ADD_HOME_ABOUT_SECTION, DELETE_HOME_ABOUT_SECTION, EDIT_HOME_ABOUT_SECTION, GET_ALL_HOME_ABOUT_SECTION, GET_MAIN_HOME_ABOUT_SECTION, MAIN_CONTENT_HOME_ABOUT_EDIT, STATUS_UPDATE_HOME_ABOUT_SECTION } from "src/services/AdminServices";
import DeleteDataModel from "src/customComponents/delete-model";
import Editor from "src/@core/components/custom-ckeditor";
import TccInput from "src/customComponents/Form-Elements/inputField";
import { Controller, useForm } from "react-hook-form";
import { Body1SemiBold, Label14Medium, Label20SemiBold } from "../typography";
import WebButton from "../Button";
import { getWebSetting } from "src/utils/helper";
import { useRouter } from "next/router";
import { usePermissions } from "src/customComponents/IsDisabled";
import { imageMsg } from "src/data/enum";

const HomeAboutSection = () => {
  // ---- Constants ----
  const webSetting = getWebSetting();
  const router = useRouter()
  const currentpath = router.pathname
  const { isDisabledAdd, isDisabledEdit, isDisabledDel } = usePermissions(currentpath)
  const [bannerSectionValue, setBannerSectionValue] = useState([
    {
      id: '',
      title: '',
      sub_heading: '',
      button_label: '',
      description: '',
      imageFile: '',
      getImageShow: '',
      removeImage: '0',
      is_active: false,
      button_color: '#000',
      button_text_color: '#000',
      sort_order: '',
      is_button_transparent: '',
      button_hover_color: '#000',
      button_text_hover_color: '#000',
    }
  ])
  const [isAddOrDeleteMode, setIsAddOrDeleteMode] = useState(false)
  const [id, setId] = useState('')
  const [selectedValue, setSelectedValue] = useState<any>();
  const [showModel, setShowModel] = useState(false)
  const [isLoader, setIsLoader] = useState(false)
  const [sortTitle, setSortTitle] = useState('');
  const [mainTitle, setMainTitle] = useState("")
  const [mainContent, setMainContent] = useState("")
  const [mainContentDataId, setMainContentDataId] = useState("")

  const defaultValues = {
    image: '',
    title: '',

    // sort_order: ''
  }

  const {
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues
  })

  // Main Content All DATA API
  const getAllMainHomeAboutDataApi = async () => {

    try {
      const data = await GET_MAIN_HOME_ABOUT_SECTION();
      if (data?.code === 200 || data?.code === "200") {
        setSortTitle(data?.data[0]?.sort_title)
        setMainContent(data?.data[0]?.content)
        setMainTitle(data?.data[0]?.title)
        setMainContentDataId(data?.data[0]?.id)

      } else {
        return toast.error(data?.message);
      }
    } catch (error) {
      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
    finally {
      //  setIsLoading(false)

    }
  }

  useEffect(() => {
    getAllMainHomeAboutDataApi()
  }, [])

  // Add Banner Section API
  const addBannerApi = async (data: any) => {
    setIsLoader(true);
    const formData = new FormData();

    // Helper function to append only if value exists
    const appendIfExists = (key: string, value: any) => {
      if (value !== undefined && value !== null && value !== '') {
        formData.append(key, value);
      }
    };

    appendIfExists("image", selectedValue?.imageFile);
    appendIfExists("title", data?.title);
    appendIfExists("target_link", selectedValue?.link);
    appendIfExists("content", selectedValue?.description);
    appendIfExists("button_name", selectedValue?.button_label);

    // appendIfExists("sort_order", data?.sort_order);
    // appendIfExists("button_color", selectedValue?.button_color || "#000");
    // appendIfExists("button_text_color", selectedValue?.button_text_color || "#000");
    // appendIfExists("button_hover_color", selectedValue?.button_hover_color || "#000");
    // appendIfExists("button_hover_text_color", selectedValue?.button_text_hover_color || "#000");
    // formData.append("is_button_transparent", selectedValue?.is_button_transparent ? "1" : "0");

    try {
      const data = await ADD_HOME_ABOUT_SECTION(formData);
      if (data.code === 200 || data.code === "200") {
        getAllBannerDataApi({ no_pagination: 1 });
        setIsAddOrDeleteMode(true)
        toast.success(data.message);
      } else {
        toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    } finally {
      setIsLoader(false);
    }

    return false;
  };


  // Get Banner section API
  const getAllBannerDataApi = async (bPagination: ICommonPagination) => {
    try {
      const data = await GET_ALL_HOME_ABOUT_SECTION(bPagination);
      if (data.code === 200 || data.code === "200") {
        const finalData: any[] = []
        data?.data?.result?.map((item: any, index: any) => {
          const data = {
            id: item?.id,
            title: item?.title,
            sub_heading: item?.target_link,
            button_label: item?.button_name,
            description: item?.content,
            getImageShow: item?.image_path,
            is_active: item?.is_active === "1" ? true : false,
            button_color: item?.button_color ? item?.button_color : '#000',
            button_text_color: item?.button_text_color ? item?.button_text_color : '#000',
            sort_order: item?.sort_order ? item?.sort_order : '',
            is_button_transparent: item?.is_button_transparent,
            button_hover_color: item?.button_hover_color ? item?.button_hover_color : '#000',
            button_text_hover_color: item?.button_hover_text_color ? item?.button_hover_text_color : '#000',
          }
          finalData?.push(data)
        })
        if (isAddOrDeleteMode) {
          setSelectedValue({
            id: data?.data?.result[0]?.id,
            title: data?.data?.result[0]?.title,
            sub_heading: data?.data?.result[0]?.target_link === "undefined" ? '' : data?.data?.result[0]?.target_link,
            button_label: data?.data?.result[0]?.button_name === "undefined" ? '' : data?.data?.result[0]?.button_name,
            description: data?.data?.result[0]?.content === "undefined" ? '' : data?.data?.result[0]?.content,
            getImageShow: data?.data?.result[0]?.image_path,
            is_active: data?.data?.result[0]?.is_active === "1" ? true : false,
            button_color: data?.data?.result[0]?.button_color === "undefined" ? '#000' : data?.data?.result[0]?.button_color,
            button_text_color: data?.data?.result[0]?.button_text_color === "undefined" ? '#000' : data?.data?.result[0]?.button_text_color,
            sort_order: data?.data?.result[0]?.sort_order ? data?.data?.result[0]?.sort_order : '',
            is_button_transparent: data?.data?.result[0]?.is_button_transparent,
            button_hover_color: data?.data?.result[0]?.button_hover_color === "undefined" ? '#000' : data?.data?.result[0]?.button_hover_color,
            button_text_hover_color: data?.data?.result[0]?.button_hover_text_color === "undefined" ? '#000' : data?.data?.result[0]?.button_hover_text_color,
          })
          setValue("title", data?.data?.result[0]?.title)

          // setValue("sort_order", data?.data?.result[0]?.sort_order)
        }
        setBannerSectionValue(finalData)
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

  useEffect(() => {
    if (selectedValue?.id === '' || selectedValue === undefined) {
      setValue("title", bannerSectionValue[0]?.title)

      // setValue("sort_order", bannerSectionValue[0]?.sort_order)
      setSelectedValue({
        id: bannerSectionValue[0]?.id,
        title: bannerSectionValue[0]?.title,
        button_label: bannerSectionValue[0]?.button_label === "undefined" ? '' : bannerSectionValue[0]?.button_label,
        description: bannerSectionValue[0]?.description === "undefined" ? '' : bannerSectionValue[0]?.description,
        sub_heading: bannerSectionValue[0]?.sub_heading === "undefined" ? '' : bannerSectionValue[0]?.sub_heading,
        imageFile: bannerSectionValue[0]?.imageFile,
        getImageShow: bannerSectionValue[0]?.getImageShow,
        removeImage: '0',
        is_active: bannerSectionValue[0]?.is_active,
        button_color: bannerSectionValue[0]?.button_color === "undefined" ? '#000' : bannerSectionValue[0]?.button_color,
        button_text_color: bannerSectionValue[0]?.button_text_color === "undefined" ? '#000' : bannerSectionValue[0]?.button_text_color,
        sort_order: bannerSectionValue[0]?.sort_order,
        is_button_transparent: bannerSectionValue[0]?.is_button_transparent,
        button_hover_color: bannerSectionValue[0]?.button_hover_color === "undefined" ? '#000' : bannerSectionValue[0]?.button_hover_color,
        button_text_hover_color: bannerSectionValue[0]?.button_text_hover_color === "undefined" ? '#000' : bannerSectionValue[0]?.button_text_hover_color,
      })
    }
  }, [bannerSectionValue, selectedValue])

  // Edit Banner section  API
  const editBannerDataApi = async (data: any) => {
    setIsLoader(true);
    const formData = new FormData();

    // Helper: append if value exists
    const appendIfExists = (key: string, value: any) => {
      if (value !== undefined && value !== null) {
        formData.append(key, value);
      }
    };

    appendIfExists("id", selectedValue?.id);
    appendIfExists("image", selectedValue?.imageFile);
    appendIfExists("title", data?.title);
    appendIfExists("target_link", selectedValue?.link);
    appendIfExists("content", selectedValue?.description);
    appendIfExists("button_name", selectedValue?.button_label);

    // appendIfExists("sort_order", data?.sort_order);
    // appendIfExists("button_color", selectedValue?.button_color);
    // appendIfExists("button_text_color", selectedValue?.button_text_color);
    // appendIfExists("button_hover_color", selectedValue?.button_hover_color);
    // appendIfExists("button_hover_text_color", selectedValue?.button_text_hover_color);

    // // Always append this (boolean case)
    // formData.append("is_button_transparent", selectedValue?.is_button_transparent);

    try {
      const data = await EDIT_HOME_ABOUT_SECTION(formData);
      if (data.code === 200 || data.code === "200") {
        getAllBannerDataApi({ no_pagination: 1 });
        toast.success(data.message);
      } else {
        toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    } finally {
      setIsLoader(false);
    }

    return false;
  };

  const editMainContentData = async () => {
    const payload = {
      "id": mainContentDataId || "0",
      "sort_title": sortTitle,
      "title": mainTitle,
      "content": mainContent,
    }
    try {
      const datas = await MAIN_CONTENT_HOME_ABOUT_EDIT(payload)

      if (datas.code === 200 || datas.code === "200") {
        toast.success("Successfully updated")

        // getAllHomeAboutDataApi(pagination)
        getAllMainHomeAboutDataApi()

        return true
      } else {

      }
    } catch (error) {
      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

  }

  // Banner section status API
  const activeStatusDataApi = async (checked: boolean) => {
    const payload = {
      "id": selectedValue?.id,
      "is_active": checked ? '1' : '0',
    }
    try {
      const datas = await STATUS_UPDATE_HOME_ABOUT_SECTION(payload)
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

  // Banner section Delete API
  const deleteBannerDataApi = async () => {
    const payload = {
      "id": id
    }
    try {
      const data = await DELETE_HOME_ABOUT_SECTION(payload);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setIsAddOrDeleteMode(true)
        setShowModel(!showModel)
        setSelectedValue({})
        getAllBannerDataApi({ no_pagination: 1 })
      } else {
        toast.error(data.message)
      }
    } catch (error) {
    }
  }
  const colorInputRef = useRef<HTMLInputElement>(null);
  const handleColorCircleClick = () => {
    if (colorInputRef.current) {
      colorInputRef.current.click();
    }
  };

  const colorSettingData = [
    {
      label: 'Button Color',
      value: selectedValue?.button_color,
      setValue: (value: any) => setSelectedValue((prev: any) => ({
        ...prev,
        button_color: value
      }))
    },
    {
      label: 'Button Text Color',
      value: selectedValue?.button_text_color,
      setValue: (value: any) => setSelectedValue((prev: any) => ({
        ...prev,
        button_text_color: value
      }))
    },
    {
      label: 'Button Hover Color',
      value: selectedValue?.button_hover_color,
      setValue: (value: any) => setSelectedValue((prev: any) => ({
        ...prev,
        button_hover_color: value
      }))
    },
    {
      label: 'Button Text Hover Color',
      value: selectedValue?.button_text_hover_color,
      setValue: (value: any) => setSelectedValue((prev: any) => ({
        ...prev,
        button_text_hover_color: value
      }))
    },
  ];

  const handleEditorChange = (editor: any) => {
    const data = editor
    setSelectedValue((prev: any) => ({
      ...prev,
      description: data,
    }))
  }

  const onSubmit = (data: any) => {
    if (selectedValue?.id) {
      editBannerDataApi(data)
    } else {
      addBannerApi(data)
    }
  }

  return (
    <Box sx={{ marginTop: '25px' }}>
      <Card sx={{ padding: '25px' }}>
        <Box sx={{ marginBottom: '10px' }}>
          <Label20SemiBold sx={{ color: 'black', mb: '20px', mt: '25px' }}> About Us Section </Label20SemiBold>
        </Box>
        <form onSubmit={handleSubmit(onSubmit)}>
          {selectedValue?.id && <Box sx={{ display: 'flex', justifyContent: 'end', alignItems: 'center' }}>
            <FormControlLabel sx={{ mt: 2 }} control={<Switch checked={selectedValue?.is_active} disabled={isDisabledEdit} onChange={(e, check) => {
              activeStatusDataApi(check)
              setSelectedValue((prev: any) => ({
                ...prev,
                is_active: check
              }))
            }} size="medium" color='primary' />} label='Active / Inactive' />
          </Box>}
          {/* <Box sx={{ marginBottom: '10px' }}>
            <Body1SemiBold sx={{ color: 'black', mb: '10px', mt: '40px' }}> Main Content Form </Body1SemiBold>
          </Box>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Box my={2}>
                   <Label14Medium sx={{ color: '#161616' }}>Title
                  </Label14Medium>
                <TccInput
                  fullWidth
                  value={mainTitle}
                  onChange={(e: any) => setMainTitle(e.target.value)}
                  disabled={isDisabledEdit}

                />
              </Box>
            </Grid>
            <Grid item xs={6}>
              <Box my={2}>
                 <Label14Medium sx={{ color: '#161616' }}>Sort Title
                  </Label14Medium>
                <TccInput
                  fullWidth
                  value={sortTitle}
                  onChange={(e: any) => setSortTitle(e.target.value)}
                  disabled={isDisabledEdit}
                />
              </Box>
            </Grid>
            <Grid item xs={12}>
              <Box my={2} >
                <Label14Medium sx={{ color: '#161616' }}>Main Content
                </Label14Medium>
                <TccInput
                  fullWidth
                  rows={4}
                  multiline
                  value={mainContent}
                  onChange={(e: any) => setMainContent(e.target.value)}
                  disabled={isDisabledEdit}

                />
              </Box>
            </Grid>
          </Grid> */}
          {/* <Box sx={{ display: 'flex', justifyContent: 'end' }}>
            <WebButton disabled={isDisabledEdit} variant='contained' sx={{ ml: 4, my: 6 }} onClick={editMainContentData}>
              SAVE
            </WebButton>
          </Box> */}
          <Divider />
          <Grid
            mt={10}
            container
            rowSpacing={1}
            columnSpacing={{ xs: 5 }}
            alignItems="flex-start"
          >
            <Grid item xs={4} sx={{ height: '100%' }}>
              <Box sx={{ height: '100%' }}>
                {selectedValue?.imageFile || selectedValue?.getImageShow ?
                  <Box style={{ position: 'relative' }}>
                    <img
                      src={selectedValue?.imageFile ? URL.createObjectURL(selectedValue?.imageFile as any) : `${webSetting?.image_base_url}${selectedValue?.getImageShow}`}
                      style={{
                        width: '100%',
                        height: '310px',
                        display: 'block',
                        objectFit: 'cover',
                      }}
                    />
                    <IconButton
                      disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                      onClick={() => {
                        setSelectedValue((prev: any) => ({
                          ...prev,
                          imageFile: '',
                          getImageShow: ''
                        }))
                      }}
                      style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        backgroundColor: '#fff',
                        border: '1px solid #ddd',
                        borderRadius: '50%',
                        width: '40px',
                        height: '40px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                        transition: 'background-color 0.3s, transform 0.3s',
                      }}
                    >
                      <Icon icon='tabler:trash' fontSize='1rem' color='#B00101' />
                    </IconButton>
                  </Box>
                  :
                  <FormControl fullWidth sx={{ mb: 4 }}>
                  <Label14Medium sx={{ color: '#161616' }}>Upload Image
                    <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                        ({`${imageMsg}: 50 x 50`})
                        
                    </span>
                    <span style={{ color: 'red' }}> *</span>
                  </Label14Medium>
                    <Controller
                      name='image'
                      control={control}
                      rules={{ required: true }}
                      render={({ field }: any) => (
                        <SingleImageUpload
                          disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                          onDrop={(file: any) => {
                            setSelectedValue((prev: any) => ({
                              ...prev,
                              imageFile: file,
                            }))
                          }}
                          removeimage={!selectedValue?.imageFile ? 1 : 0}
                          error={errors.image}
                          required={true}
                        />
                      )}
                    />
                  </FormControl>
                }
              </Box>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: 'repeat(1, 1fr)',
                    sm: 'repeat(2, 1fr)',
                    md: 'repeat(2, 1fr)',
                    lg: 'repeat(2, 1fr)',
                  },
                  gap: 3,
                  mt: 4,
                  mr: 3,
                }}
              >
                {bannerSectionValue?.map((t: any, index: any) => (
                  <Box key={index} sx={{ position: 'relative' }}>
                    <Box
                      sx={{
                        border: t?.id === selectedValue?.id ? '3px solid rgb(194, 194, 194)' : '',
                        width: '100%',
                        height: '90px',
                      }}
                    >
                      <img
                        src={
                          t?.imageFile
                            ? URL.createObjectURL(t?.imageFile as any)
                            : `${webSetting?.image_base_url}${t.getImageShow}`
                        }
                        alt="template"
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          cursor: 'pointer',
                          display: 'block',
                        }}
                        onClick={() => {
                          reset()
                          setIsAddOrDeleteMode(false)
                          const findObject: any = bannerSectionValue.find((item: any) => item?.id === t?.id);
                          setValue('title', findObject?.title);

                          // setValue('sort_order', findObject?.sort_order);
                          setSelectedValue({
                            id: findObject?.id,
                            title: findObject?.title,
                            button_label: findObject?.button_label === 'undefined' ? '' : findObject?.button_label,
                            description: findObject?.description === 'undefined' ? '' : findObject?.description,
                            link: findObject?.sub_heading === 'undefined' ? '' : findObject?.sub_heading,
                            imageFile: findObject?.imageFile,
                            getImageShow: findObject?.getImageShow,
                            removeImage: '0',
                            is_active: findObject?.is_active === "undefined" ? '' : findObject?.is_active,
                            button_color: findObject?.button_color === 'undefined' ? '#000000' : findObject?.button_color,
                            button_text_color: findObject?.button_text_color === 'undefined' ? '#000000' : findObject?.button_text_color,
                            sort_order: findObject?.sort_order,
                            is_button_transparent: findObject?.is_button_transparent,
                            button_hover_color: findObject?.button_hover_color === 'undefined' ? '#000000' : findObject?.button_hover_color,
                            button_text_hover_color: findObject?.button_text_hover_color === 'undefined' ? '#000000' : findObject?.button_text_hover_color,
                          });
                          setId(t?.id);
                        }}
                      />
                    </Box>
                    <IconButton
                      disabled={isDisabledDel}
                      onClick={() => {
                        setId(t?.id);
                        setShowModel(!showModel);
                      }}
                      sx={{
                        position: 'absolute',
                        top: -10,
                        right: -10,
                        backgroundColor: '#fff',
                        border: '1px solid #ddd',
                        borderRadius: '50%',
                        width: '26px',
                        height: '26px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                        zIndex: 2,
                      }}
                    >
                      <Icon icon="tabler:x" fontSize="1.2rem" color="#B00101" />
                    </IconButton>
                  </Box>
                ))}

                {bannerSectionValue.length <3 && (
                  <Box
                    sx={{
                      background: '#E8E8E8',
                      width: '100%',
                      height: '90px',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      cursor: 'pointer',
                    }}
                    onClick={() => {
                      reset();
                      setSelectedValue({});
                    }}
                  >
                    <Icon icon="tabler:plus" fontSize="2rem" color="#BEBEBE" />
                  </Box>
                )}
              </Box>
            </Grid>
            <Grid item xs={8} sx={{ height: '100%' }}>
              <Grid container spacing={1} >
                {/* <Grid item xs={5} md={3} sx={{ mb: 2 }}>
                  <Label14Medium sx={{ color: '#161616' }}>Sort order
                    <span style={{ color: 'red' }}> *</span>
                  </Label14Medium>
                  <FormControl fullWidth>
                    <Controller
                      name='sort_order'
                      control={control}
                      rules={{ required: true }}
                      render={({ field }: any) => (
                        <TccInput
                          disabled={isDisabledAdd || isDisabledEdit}
                          fullWidth
                          size='small'
                          type="number"
                          value={selectedValue?.sort_order || ""}
                          onChange={(event: any) => setSelectedValue((prev: any) => ({
                            ...prev,
                            sort_order: event.target.value,
                          }))
                          }
                          error={Boolean(errors.sort_order && errors.sort_order)}
                          {...field}
                        />
                      )}
                    />
                    {errors.sort_order && <FormHelperText sx={{ color: 'error.main' }}>Sort order is required</FormHelperText>}
                  </FormControl>
                </Grid> */}
                <Grid container spacing={2} >
                    <Grid item xs={12} md={6}>
                      <Label14Medium sx={{ color: '#161616', mb: 1 }}>
                        Title/Heading<span style={{ color: 'red' }}> *</span>
                      </Label14Medium>
                      <FormControl fullWidth>
                        <Controller
                          name='title'
                          control={control}
                          rules={{ required: true }}
                          render={({ field }: any) => (
                            <TccInput
                              fullWidth
                              disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                              size='small'
                              value={selectedValue?.title || ""}
                              onChange={(event: any) => setSelectedValue((prev: any) => ({
                                ...prev,
                                title: event.target.value,
                              }))}
                              error={Boolean(errors.title && errors.title)}
                              {...field}
                            />
                          )}
                        />
                        {errors.title && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Label14Medium sx={{ color: '#161616', mb: 1 }}>Sub Title</Label14Medium>
                      <TccInput
                        disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                        fullWidth
                        size='small'
                        value={selectedValue?.button_label || ""}
                        onChange={(event: any) => setSelectedValue((prev: any) => ({
                          ...prev,
                          button_label: event.target.value,
                        }))}
                      />
                    </Grid>
                  </Grid>
                {/* <Grid item xs={6} lg={6} md={6}>
                  <Typography variant='h6' sx={{ fontSize: '14px !important', color: '#161616' }}>Link</Typography>
                  <TextField
                    disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                    sx={{ mb: 2 }}
                    fullWidth
                    size='small'
                    value={selectedValue?.link || ""}
                    onChange={(event: any) => setSelectedValue((prev: any) => ({
                      ...prev,
                      link: event.target.value,
                    }))}
                  />
                </Grid> */}
                {/* <Grid item xs={12}>
                  <Box sx={{ mb: 2 }}>
                    <Label14Medium sx={{ color: '#161616' }}>Description</Label14Medium>
                    <Editor
                      disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                      onChange={(value: any) => {
                        handleEditorChange(value)
                      }}
                      value={selectedValue?.description || ""}
                      label={"Description"}

                    // validate={setLongDesValidation}
                    />
                  </Box>
                </Grid> */}
                {/* <Grid item xs={12} lg={12} md={12} sx={{ mb: 4 }}>
                  <FormControlLabel control={<Switch checked={selectedValue?.is_button_transparent} onChange={(e, check) => {
                    setSelectedValue((prevState: any) => ({ ...prevState, is_button_transparent: check }))
                  }} size="medium" color='primary' />} label='Button Transparent' />
                </Grid> */}
                {/* {colorSettingData?.map((item: any) => (
                  // eslint-disable-next-line react/jsx-key
                  <Grid item xs={6} mb={4}>
                    <Box>
                      <Label14Medium sx={{ color: '#161616' }}>
                        {item?.label}
                      </Label14Medium>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                        <Box
                          onClick={handleColorCircleClick}
                          style={{
                            width: "40px",
                            height: "40px",
                            borderRadius: "50%",
                            border: '2px solid #E8E8E8',
                            cursor: "pointer",
                            backgroundColor: item?.value,
                            position: 'relative',
                            flexShrink: 0
                          }}
                        >
                          <input
                            disabled={isDisabledAdd || isDisabledEdit}
                            id="colorInput"
                            type="color"
                            style={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              opacity: 0,
                              cursor: 'pointer'
                            }}
                            value={item?.value}
                            onChange={(event: any) => item?.setValue(event.target.value)}
                          />
                        </Box>
                        <Box sx={{ flexGrow: 1 }}>
                          <TccInput
                            disabled={isDisabledAdd || isDisabledEdit}
                            fullWidth
                            type="text"
                            sx={{ width: '100%' }}
                            value={item?.value}
                            onChange={(event: any) => item?.setValue(event.target.value)}
                          />
                        </Box>
                      </Box>
                    </Box>
                  </Grid>
                ))} */}
              </Grid>

            </Grid>
          </Grid>
          <Box sx={{ display: 'flex', justifyContent: 'end' }}>
            <WebButton isLoading={isLoader}
              disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
              type='submit' variant='contained'
            >
              <span style={{ marginLeft: '4px', fontSize: '14px !important' }}>
                {selectedValue?.id ? 'Save' : 'Submit'}
              </span>
            </WebButton>
          </Box>
          <DeleteDataModel showModel={showModel} toggle={(show: any) => setShowModel(show)} onClick={deleteBannerDataApi} />
        </form>
      </Card >
    </Box >
  )
}
export default HomeAboutSection

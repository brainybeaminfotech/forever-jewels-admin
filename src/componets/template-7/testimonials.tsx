// ** MUI Imports
import { CardContent, CardHeader, Grid, Card, Drawer, FormControl, TextField, FormHelperText, Rating } from '@mui/material'
import { ChangeEvent, useEffect, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import Box from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { Controller, useForm } from 'react-hook-form'
import { appErrors, decryptRequestData, FIELD_REQUIRED, SEARCH_DELAY_TIME } from 'src/AppConstants'
import { TEMPLATE_SEVEN_TESTIMONIALS_DETAIL_DELETE, TEMPLATE_SEVEN_TESTIMONIALS_DETAIL_EDIT, TEMPLATE_SEVEN_TESTIMONIALS_DETAILS, TEMPLATE_SEVEN_TESTIMONIALS_DETAILS_PATCH, TEMPLATE_SEVEN_TESTIMONIALS_DETAILS_POST, TEMPLATE_SEVEN_TESTIMONIALS_GET, TEMPLATE_SEVEN_TESTIMONIALS_POST, TESTIMONIAL_ADD, TESTIMONIAL_DELETE, TESTIMONIAL_EDIT, TESTIMONIAL_GET_ALL, TESTIMONIAL_STATUS } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { ICommonPagination } from 'src/data/interface'
import { createPagination } from 'src/utils/sharedFunction'
import DeleteDataModel from 'src/customComponents/delete-model'
import WebButton from 'src/componets/Button'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import { useRouter } from 'next/router'
import { usePermissions } from 'src/customComponents/IsDisabled'
import GetPermissions from 'src/services/GetPermissions'

const Testimonials = () => {

  let timer: any;
  const [searchFilter, setSearchFilter] = useState()
  const [drawerAction, setDrawerAction] = useState(false)
  const [testimonialName, setTestimonialName] = useState('')
  const [testimonialId, setTestimonialId] = useState('')
  const [rating, setRating] = useState(0)
  const [testimonialDesignation, setTestimonialDesignation] = useState('')
  const [imageShow, setImageShow] = useState("")
  const [testimonialPagination, setTestimonialPagination] = useState({ ...createPagination(), search_text: "" })
  const [testimonialResult, setTestimonialResult] = useState([])
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [showModel, setShowModel] = useState(false);
  const [removeimage, setRemoveImage] = useState("0")
  const [textAreaValue, setTextAreaValue] = useState<string>('')
  const [isLoader, setIsLoader] = useState(false)
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const [formData, setFormData] = useState({
    title: "",
    sub_title: "",
  });
  const router = useRouter()
  const currentpath = router.pathname
  const { isDisabledAdd, isDisabledEdit, isDisabledDel } = usePermissions(currentpath)
  const permissions = GetPermissions(currentpath)
  const toggleAddTestimonialDrawer = () => {
    if (drawerAction == false) {
      setRemoveImage("1")
    } else {
      setRemoveImage("0")
    }
    setDrawerAction(!drawerAction)
  }

  const defaultValues = {
    testimonialName: testimonialName,
    testimonialDesignation: testimonialDesignation,
    sub_description: rating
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

  const handleTestimonialChange = (event: ChangeEvent<HTMLInputElement>) => {
    setTextAreaValue(event.target.value)
  }
  const editOnClickHandler = async (data: any) => {
    setValue("testimonialName", data.title)
    setValue("testimonialDesignation", data.sub_title)
    setValue('sub_description', Number(data?.sub_description))
    setTextAreaValue(data.description)
    setDialogTitle('Edit');
    setTestimonialId(data.id)
    toggleAddTestimonialDrawer();
  }
  const deleteOnClickHandler = async (data: any) => {
    setTestimonialId(data.id)
    setShowModel(!showModel)
  }
  const clearFormDataHandler = () => {
    reset()
    setImageShow('')
    setTextAreaValue('')
  }

  /////////////////// ADD API //////////////////////

  const addApi = async (data: any) => {
    setIsLoader(true)

    const payload = {
      "title": data.testimonialName,
      "sub_title": data.testimonialDesignation,
      "description": textAreaValue,
      "sub_description": data.sub_description
    }

    try {
      const data = await TEMPLATE_SEVEN_TESTIMONIALS_DETAILS_POST(payload);
      if (data.code === 200 || data.code === "200") {
        toggleAddTestimonialDrawer();
        toast.success(data.message);
        getAllApi(testimonialPagination);
        clearFormDataHandler();

        getTestimonial({ no_pagination: 1 })

      } else {
        toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    } finally {
      setIsLoader(false)
    }

    return false;
  }

  //////////////////////// GET API ////////////////////////

  const getAllApi = async (mbPagination: ICommonPagination) => {
    setIsLoadingNew(true)
    try {
      const data = await TEMPLATE_SEVEN_TESTIMONIALS_DETAILS(mbPagination);
      if (data.code === 200 || data.code === "200") {
        setTestimonialPagination(data.data.pagination)
        setTestimonialResult(data.data.result)
      } else {
        toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
    finally {
      setIsLoadingNew(false)

    }

    return false;
  }

  const handleChangePerPageRows = (perPageRows: any) => {
    getAllApi({ ...testimonialPagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getAllApi({ ...testimonialPagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })
  }
  const searchBusinessUser = async () => {
    if (timer) {
      clearTimeout(timer);
    }

    timer = setTimeout(() => {
      getAllApi({ ...testimonialPagination, current_page: 1, search_text: searchFilter });
    }, SEARCH_DELAY_TIME);
  }

  useEffect(() => {
    if(searchFilter){
       searchBusinessUser();
    }
  }, [searchFilter]);

  ////////////////////////// EDIT API ////////////////////////////

  const editApi = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    formData.append("id", testimonialId)
    formData.append("title", data?.testimonialName)
    formData.append("sub_title", data?.testimonialDesignation)
    formData.append("description", textAreaValue)
    formData.append('sub_description', data?.sub_description)
    try {
      const data = await TEMPLATE_SEVEN_TESTIMONIALS_DETAIL_EDIT(formData, testimonialId);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        toggleAddTestimonialDrawer();
        clearFormDataHandler();
        getAllApi(testimonialPagination);
      } else {
        toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    } finally {
      setIsLoader(false)
    }

    return false;
  }
  const getTestimonial = async (mbPaginaiton: ICommonPagination) => {
    try {
      const response = await TEMPLATE_SEVEN_TESTIMONIALS_GET(mbPaginaiton);
      if (response?.code === '200' || response?.code === 200) {
        const data = response?.data?.result || response?.data
        if (Array.isArray(data) && data.length > 0) {
          const { title, sub_title } = data[0];
          setFormData({
            title: title,
            sub_title: sub_title,
          });
        } else {
          setFormData({
            title: '',
            sub_title: '',
          });
        }
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  };

  useEffect(() => {
    getTestimonial(testimonialPagination);
  }, []);

  const handleChange = (e: any) => {

    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  ///////////////////// DELETE API //////////////////

  const toggleModel = (showData: any) => {
    setShowModel(showData)
  }

  const deleteApi = async () => {
    const payload = {
      "id": testimonialId,
    };
    try {
      const data = await TEMPLATE_SEVEN_TESTIMONIALS_DETAIL_DELETE(testimonialId);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setShowModel(!showModel);
        getAllApi(testimonialPagination);
      } else {
        toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
  }

  //////////////////// STATUS API //////////////////

  const statusApi = async (checked: boolean, row: any) => {
    const payload = {
      "id": row.id,
      "is_active": checked ? '1' : '0',
    };
    try {
      const data = await TEMPLATE_SEVEN_TESTIMONIALS_DETAILS_PATCH(payload, row.id);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        getAllApi(testimonialPagination);
      } else {
        toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
  }

  const column = [
    {
      width: 100,

      headerName: 'Action',
      field: 'action',
      edit: "edit",
      deleted: 'deleted',
      editOnClick: editOnClickHandler,
      deletedOnClick: deleteOnClickHandler,
      nameAction: permissions
    },

    {
      width: 160,
      sortable: false,
      value: 'title',
      headerName: 'name',
      field: 'person_name',
      text: 'text'
    },
    {
      width: 150,
      sortable: false,
      value: 'sub_title',
      headerName: 'Designation',
      field: 'designation',
      text: 'text'
    },
    {
      width: 160,
      sortable: false,

      value: 'description',
      headerName: 'Content',
      field: 'text',
      text: 'text'
    },
    {
      width: 160,
      sortable: false,
      value: 'sub_description',
      headerName: 'rating',
      field: 'rating',
      rating: 'rating',
    },
    {
      width: 150,
      sortable: false,
      headerName: 'Status',
      field: 'Status',
      chips: 'chips',
      value: 'is_active'
    },
    {
      width: 100,
      sortable: false,
      headerName: 'status',
      field: 'is_active',
      switch: 'switch',
      value: 'is_active',
      SwitchonChange: statusApi,
      nameAction: permissions

    },

  ]

  const onSubmit = (data: any) => {
    if (dialogTitle === 'Add') {
      addApi(data)
    } else {
      editApi(data)
    }
  }
  const handleSubmitHeading = async () => {
    setIsLoader(true);
    try {
      const response = await TEMPLATE_SEVEN_TESTIMONIALS_POST(formData);
      if (response.code === 200 || response.code === "200") {
        toast.success(response.message);
        getTestimonial({ no_pagination: 1 })
      } else {
        toast.error(response.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    } finally {
      setIsLoader(false);
    }

    return false;
  };

  return (
    <Box sx={{ marginTop: '25px' }}>

      <Grid container spacing={6}>
        <Grid item xs={12}>
          <Card >
            <CardHeader title='Testimonials '>

            </CardHeader>
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <InputFieldWrapper label="Title"
                  >
                    <TextField
                      disabled={isDisabledAdd}
                      name="title"
                      fullWidth
                      variant="outlined"
                      size="small"
                      value={formData.title}
                      onChange={handleChange}
                    />
                  </InputFieldWrapper>

                </Grid>
                <Grid item xs={12} sm={6}>
                  <InputFieldWrapper label="Subtitle ">
                    <TextField
                      disabled={isDisabledAdd}
                      name="sub_title"
                      fullWidth
                      variant="outlined"
                      size="small"
                      value={formData.sub_title}
                      onChange={handleChange}
                    />
                  </InputFieldWrapper>

                </Grid>
                <Grid item xs={12} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <WebButton isLoading={isLoader} disabled={isDisabledAdd} variant="contained" color="primary" onClick={handleSubmitHeading}>
                    Submit
                  </WebButton>
                </Grid>
              </Grid>
            </CardContent>

            <Box>

              <TCCTableHeader isButton value={searchFilter}
                permissions={permissions}
                onChange={(e: any) => {
                  setSearchFilter(e.target.value)
                  if (e.target.value === "") {
                    getAllApi({ ...testimonialPagination, current_page: 1, search_text: searchFilter });
                  }
                }
                }
                toggle={() => {
                  toggleAddTestimonialDrawer()
                  setDialogTitle('Add')
                  clearFormDataHandler()
                }}
                ButtonName='Add Testimonial'
              />

            </Box>
            <TccDataTable
              isLoading={isLoadingNew}
              column={column}
              rows={testimonialResult}
              handleSortChanges={handleChangeSortBy}
              pageSize={parseInt(testimonialPagination.per_page_rows.toString())}
              rowCount={testimonialPagination.total_items}
              page={testimonialPagination.current_page - 1}
              onPageChange={handleChangePerPageRows}
              iconTitle='Testimonial'
            />
          </Card>
        </Grid>
        <Drawer
          open={drawerAction}
          anchor='right'
          variant='temporary'
          onClose={toggleAddTestimonialDrawer}
          ModalProps={{ keepMounted: true }}
          sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: '60%' } } }}
        >
          <DrawerHeader
            title={`${dialogTitle} Testimonial`}
            onClick={() => {
              clearFormDataHandler()
              toggleAddTestimonialDrawer()
            }}
            tabBar
          />

          <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
            <form onSubmit={handleSubmit(onSubmit)}>
              <FormControl fullWidth sx={{ mb: 4 }}>
                <Controller
                  name='testimonialName'
                  control={control}
                  rules={{ required: true }}
                  render={({ field }: any) => (
                    <TccInput
                      fullWidth
                      autoFocus
                      size='small'
                      value={testimonialName}
                      label='Name'
                      onChange={(e: any) => setTestimonialName(e.target.value)}
                      error={Boolean(errors.testimonialName)}
                      {...field}
                    />
                  )}
                />
                {errors.testimonialName && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
              </FormControl>
              <FormControl fullWidth sx={{ mb: 4 }}>
                <Controller
                  name='testimonialDesignation'
                  control={control}
                  rules={{ required: true }}
                  render={({ field }: any) => (
                    <TccInput
                      fullWidth
                      autoFocus
                      size='small'
                      value={testimonialDesignation}
                      label='Designations'
                      onChange={(e: any) => setTestimonialDesignation(e.target.value)}
                      error={Boolean(errors.testimonialDesignation)}
                      {...field}
                    />
                  )}
                />
                {errors.testimonialDesignation && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
              </FormControl>
              <FormControl fullWidth sx={{ mb: 4 }}>
                <Controller
                  name="sub_description"
                  control={control}
                  rules={{ required: false }}
                  render={({ field }) => (
                    <>
                      <InputFieldWrapper label='rating'>
                        <Rating
                          value={Number(field.value) || 0}
                          onChange={(_, newValue) => field.onChange(newValue)}
                          precision={0.5}
                        />
                      </InputFieldWrapper>

                    </>
                  )}
                />
                {errors.sub_description && (
                  <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>
                )}
              </FormControl>

              <TccInput
                fullWidth
                sx={{ mb: 4 }}
                autoFocus
                value={textAreaValue}
                onChange={handleTestimonialChange}

                // size='small'
                rows={4}
                multiline label='Content'
                id='textarea-outlined-static'
              />


              <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
                <WebButton isLoading={isLoader} variant='contained' sx={{ mr: 3 }} type='submit'>

                  {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

                </WebButton>
                <WebButton variant='outlined' fontColor='black' color='secondary' onClick={toggleAddTestimonialDrawer}>
                  Cancel
                </WebButton>
              </Box>
            </form>
          </Box>
        </Drawer>
        <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={deleteApi} />
      </Grid >
    </Box>
  )
}

export default Testimonials

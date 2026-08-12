// ** MUI Imports
import { Icon } from '@iconify/react'
import { CardContent, CardHeader, Grid, Card, Typography, Button, FormControl, TextField, FormHelperText, Box, Autocomplete, Chip } from '@mui/material'
import { forwardRef, useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { appErrors, FIELD_REQUIRED } from 'src/AppConstants'
import { ADD_BLOG, BLOG_CATEGORY_GET_ALL, EDIT_BLOG, GET_BY_ID_BLOG } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import Router, { useRouter } from 'next/router'
import TccSelect from 'src/customComponents/Form-Elements/select'
import { format } from 'date-fns'
import DatePickerWrapper from 'src/customComponents/Form-Elements/styles/data-picker'
import moment from 'moment'
import SingleImageUpload from 'src/customComponents/Form-Elements/file-upload/single-image-upload'
import Editor from 'src/@core/components/custom-ckeditor'
import { ICommonPagination } from 'src/data/interface'
import WebButton from 'src/componets/Button'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import CustomDatePickerSingle from 'src/customComponents/Form-Elements/single-date-picker'
import * as yup from "yup";
import { yupResolver } from '@hookform/resolvers/yup'
import { Label12SemiBold } from 'src/componets/typography'
import { imageMsg } from 'src/data/enum'
import { backButtonStyle } from 'src/componets/consts'
interface PickerProps {
  label?: string
  start: Date | number
}

const statusType = [
  {
    id: 2,
    name: "published",
  },
  {
    id: 1,
    name: "unpublished"
  }
]
const CustomTextField = forwardRef(({ value, onClick }: any, ref: any) => (
  <InputFieldWrapper label='Select Date'>
    <TextField
      size='small'
      fullWidth
      value={value}
      onClick={onClick}
      ref={ref}
      inputProps={{ readOnly: true }}
    />
  </InputFieldWrapper>
));
const AddBlog = () => {
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [author, setAuthor] = useState('')
  const [metakeyword, setMetaKeyword] = useState('')
  const [metadescription, setMetaDescription] = useState('')
  const [testid, setTestId] = useState(0);
  const [imageFile, setImageFile] = useState<string>()
  const [bannerimageFile, setBannerImageFile] = useState<string>()
  const [imageShow, setImageShow] = useState("")
  const [bannerimageshow, setBannerImageShow] = useState<string>()
  const [editerData, setEditerData] = useState("")
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [statusTypeData, setStatusTypeData] = useState<any>('')
  const [publishDate, setPublishDate] = useState<any>(new Date())
  const [isLoading, setIsLoading] = useState(false)
  const [isBannerLoading, setBannerIsLoading] = useState(false)
  const [isDeletedImage, setIsDeletedImage] = useState("0")
  const [categoryPagination, setCategoryPagination] = useState({ no_pagination: 1 })
  const [categoryData, setCategoryData] = useState([])
  const [categoryValue, setCategoryValue] = useState<any>('')
  const [sortDescription, setSortDescription] = useState('')
  const [isLoader, setIsLoader] = useState(false)
  const [loadDatePicker, setLoadDatePicker] = useState(false)
  const [openPicker, setOpenPicker] = useState<boolean>(false);

  const router = useRouter();
  const { id } = router.query;

  const schema = yup.object().shape({
    title: yup.string().required("Title is required"),
    slug: yup.string().required("Slug is required"),
    author: yup.string().required("Author is required"),
    metatitle: yup.string().required("Meta Title is required"),
    metadescription: yup.string().required("Meta Description is required"),
    metakeyword: yup
      .array()
      .min(1, 'Meta Keywords is required'),
    image: yup.string().required("Image is required"),
    blogCategory: yup.string().required("Category is required"),
    longDescription: yup
      .string()
      .test(
        "maxLength",
        "Long Description must not exceed 300,000 characters.",
        value => {
          if (!value) return true;
          const plainText = value.replace(/<[^>]+>/g, '').trim();

          return plainText.length <= 300000;
        }
      ),
  });

  const defaultValues = {
    title: title,
    slug: slug,
    author: author,
    metatitle: '',
    metadescription: '',
    metakeyword: [],
    image: '',
    blogCategory: categoryValue,
    longDescription: editerData
  };

  const deafultDateData = () => {
    setPublishDate(new Date())
  }

  useEffect(() => {
    if (bannerimageshow === null || bannerimageshow === undefined) {
      setBannerIsLoading(false)
    }
  }, [bannerimageshow])

  const CustomInput = forwardRef((props: PickerProps, ref) => {
    const publishDate = props.start !== null ? `${format(props.start, 'dd/MM/yyyy')}` : null

    const value = `${publishDate !== null ? publishDate : ''}`

    return <TccInput

      sx={{ mb: 4 }}
      size='small'
      fullWidth
      inputRef={ref}
      label={props.label || ''} {...props}
      value={value}
    />
  })
  const {
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { errors }
  } = useForm({
    defaultValues,
    resolver: yupResolver(schema)
  })

  const clearFormDataHandler = () => {
    reset()
    setEditerData('')
  }

  // ----- Get Category API -----

  const categoryGetAllApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await BLOG_CATEGORY_GET_ALL(mbPagination);
      if (data.code === 200 || data.code === "200") {
        setCategoryData(data.data)
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)

    }
  }

  useEffect(() => {
    categoryGetAllApi({ ...categoryPagination, no_pagination: 1 });
  }, []);

  /////////////////////// GETBYID API ///////////////////////
  const getByIdData = async (data: any) => {
    const payload = {
      "id": data,
    };
    try {
      const data = await GET_BY_ID_BLOG(payload);
      if (data.code === 200 || data.code === "200") {
        setTestId(data?.data?.id);
        setValue('title', data?.data?.name)
        setValue('slug', data?.data?.slug)
        setValue("blogCategory", data?.data?.id_category)
        setEditerData(data?.data?.description)
        setSortDescription(data?.data?.sort_des)
        setValue('author', data?.data?.author)
        setValue('metatitle', data?.data?.meta_title)
        setValue(
          'metakeyword',
          typeof data?.data?.meta_keywords === 'string'
            ? (
          data?.data?.meta_keywords.trim().startsWith('[')
            ? JSON.parse(data?.data?.meta_keywords)
            : data?.data?.meta_keywords
                .split(',')
                .map((item: string) => item.trim())
                .filter((item: string) => item)
              )
            : Array.isArray(data?.data?.meta_keywords)
              ? data?.data?.meta_keywords
              : []
        )
        setValue('metadescription', data?.data?.meta_description)
        setStatusTypeData(Number(data?.data?.is_status))
        setImageShow(data?.data?.image_path);
        setIsLoading(true)
        if (data?.data?.banner_image_path !== null) {
          setBannerIsLoading(true)
        } else {
          setBannerIsLoading(false)
        }
        setValue("image", data?.data?.image_path)
        setImageFile(data?.data?.image_path)
        setPublishDate(new Date(data?.data?.publish_date))
        setLoadDatePicker(true);
        setBannerImageShow(data?.data?.banner_image_path);
        setTestId(data?.data?.id);
      } else {
        return toast.error(data?.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;

  }

  useEffect(() => {

    const blogId: string = id as string
    if (blogId != undefined) {
      setDialogTitle('Edit')
      getByIdData(blogId)
    } else {
      setDialogTitle('Add')
      deafultDateData()
      setIsLoading(false)
      setLoadDatePicker(true)
      setBannerIsLoading(false)
    }
    setTestId(parseInt(blogId))

  }, [router.isReady])

  /////////////////////// ADD API ///////////////////////

  const addApi = async (data: any) => {
    setIsLoader(true)

    const formData = new FormData()
    formData.append("images", imageFile || "")
    formData.append("banner_image", bannerimageFile || "")
    formData.append("name", data.title)
    formData.append("slug", data.slug)
    formData.append("description", editerData)
    formData.append("sort_des", sortDescription)
    formData.append("author", data.author)
    formData.append("meta_title", data.metatitle)
    formData.append("meta_description", data.metadescription)
    formData.append("meta_keywords", JSON.stringify(data.metakeyword))
    formData.append("is_status", statusTypeData || "")
    formData.append("id_category", data.blogCategory)
    formData.append("publish_date", moment(publishDate).format("YYYY-MM-DD"))

    try {
      const data = await ADD_BLOG(formData);
      if (data.code === 200 || data.code === "200") {
        Router.push({ pathname: "/frontend/blog/blog-list" })
        toast.success(data.message);
        clearFormDataHandler();
      }
      else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    } finally {
      setIsLoader(false)
    }

    return false;
  }

  /////////////////////// EDIT API ///////////////////////


  const editApi = async (data: any) => {
    setIsLoader(true)
    const formData: any = new FormData()
    formData.append("images", imageFile || "")
    formData.append("id", testid)
    formData.append("banner_image", bannerimageFile || "")
    formData.append("banner_image_delete", isDeletedImage)
    formData.append("meta_title", data.metatitle)
    formData.append("sort_des", sortDescription)
    formData.append("meta_description", data.metadescription)
    formData.append("meta_keywords", JSON.stringify(data.metakeyword))
    formData.append("name", data.title)
    formData.append("slug", data.slug)
    formData.append("description", editerData)
    formData.append("author", data.author)
    formData.append("is_status", statusTypeData || "")
    formData.append("id_category", data.blogCategory)
    formData.append("publish_date", moment(publishDate).format("YYYY-MM-DD"))

    try {
      const data = await EDIT_BLOG(formData);
      if (data.code === 200 || data.code === "200") {
        Router.push({ pathname: "/frontend/blog/blog-list" })
        toast.success(data.message);
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    } finally {
      setIsLoader(false)
    }

    return false;
  }

  const onSubmit = (data: any) => {
    if (dialogTitle === 'Add') {
      addApi(data)

    } else {
      editApi(data)

    }
  }

  const handleEditorChange = (editor: any) => {
    const data = editor
    setEditerData(data)
  }

  const plainText = editerData.replace(/<[^>]+>/g, '').trim();

  return (
    <>
      <Box sx={{ mb: 2 }}>
        <WebButton
          sx={backButtonStyle}
          fontColor='black'
          startIcon={<Icon icon='material-symbols:arrow-back-rounded' />
          } variant='contained' onClick={() => Router.back()}>
          Back
        </WebButton>
      </Box>
      <Card>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent>
            <CardHeader sx={{ mt: -5, ml: -5 }} title={`${dialogTitle} Blog`}></CardHeader>
            <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
              <Grid item xs={6}>
                <FormControl fullWidth sx={{ mb: 4 }}>
                  <Controller
                    name='metatitle'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }: any) => (
                      <TccInput
                        fullWidth
                        size='small'
                        value={field.value}
                        label='Meta Title'
                        onChange={(e: any) => {
                          field.onChange(e.target.value)
                        }}
                        error={Boolean(errors.metatitle)}
                        {...field}
                      />
                    )}
                  />
                  {errors.metatitle && <FormHelperText sx={{ color: 'error.main' }}>{errors?.metatitle?.message}</FormHelperText>}
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth sx={{ mb: 4 }}>
                  <Controller
                    name='metakeyword'
                    control={control}
                    rules={{ required: 'Meta Keywords is required' }}
                    render={({ field }: any) => (
                      <InputFieldWrapper label='Meta Keywords'>
                        <Autocomplete
                          multiple
                          disabled={dialogTitle?.toLowerCase() === 'view'}
                          size='small'
                          freeSolo
                          options={[]}
                          value={field.value ?? []}
                          onChange={(event, newValue) => {
                            field.onChange(Array.isArray(newValue) ? newValue : []);
                          }}
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              paddingTop: '4px !important',
                              paddingBottom: '4px !important',
                            },
                            '& .MuiAutocomplete-inputRoot[class*="MuiOutlinedInput-root"]': {
                              paddingTop: '4px !important',
                              paddingBottom: '4px !important',
                            },
                            '& .MuiAutocomplete-input': {
                              padding: '4px 4px !important',
                            },
                          }}
                          renderTags={(value: readonly string[], getTagProps) =>
                            value?.map((option: string, index: number) => (
                              <Chip
                                size="small"
                                variant="outlined"
                                label={option}
                                {...getTagProps({ index })}
                                key={index}
                              />
                            ))
                          }
                          renderInput={(params) => (
                            <TextField {...params} variant="outlined" size="small" error={Boolean(errors.metakeyword)} />
                          )}
                        />
                      </InputFieldWrapper>
                    )}
                  />
                  {errors.metakeyword && (
                    <FormHelperText sx={{ color: 'error.main' }}>
                      {errors.metakeyword.message}
                    </FormHelperText>
                  )}
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth sx={{ mb: 4 }}>
                  <Controller
                    name='metadescription'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }: any) => (
                      <TccInput
                        fullWidth
                        size='small'
                        value={field.value}
                        label='Meta Description'
                        onChange={(e: any) => {
                          field.onChange(e.target.value)
                        }}
                        error={Boolean(errors.metadescription)}
                        {...field}
                      />
                    )}
                  />
                  {errors.metadescription && <FormHelperText sx={{ color: 'error.main' }}>{errors?.metadescription?.message}</FormHelperText>}
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <DatePickerWrapper>
                  {loadDatePicker && (
                    <InputFieldWrapper label='Publish Date'>
                      <CustomDatePickerSingle
                        value={publishDate}
                        onChange={(date: Date | null) => {
                          if (date) setPublishDate(date);
                        }}
                        open={openPicker}
                        onOpen={() => setOpenPicker(true)}
                        onClose={() => setOpenPicker(false)}
                      />
                    </InputFieldWrapper>
                  )
                  }
                </DatePickerWrapper>
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth sx={{ mb: 4 }}>
                  <Controller
                    name='title'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }: any) => (
                      <TccInput
                        fullWidth
                        size='small'
                        value={title}
                        label='Blog Title'
                        onChange={(e: any) => setTitle(e.target.value)}
                        error={Boolean(errors.title)}
                        {...field}
                      />
                    )}
                  />
                  {errors.title && <FormHelperText sx={{ color: 'error.main' }}>{errors?.title?.message}</FormHelperText>}
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth sx={{ mb: 4 }}>
                  <Controller
                    name='slug'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }: any) => (
                      <TccInput
                        fullWidth
                        size='small'
                        value={slug}
                        label='Slug'
                        onChange={(e: any) => setSlug(e.target.value)}
                        error={Boolean(errors.slug)}
                        {...field}
                      />
                    )}
                  />
                  {errors.slug && <FormHelperText sx={{ color: 'error.main' }}>{errors?.slug?.message}</FormHelperText>}
                </FormControl>
              </Grid>
              <Grid item xs={4}>
                <FormControl fullWidth sx={{ mb: 4 }}>
                  <Controller
                    name='author'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }: any) => (
                      <TccInput
                        fullWidth
                        size='small'
                        value={author}
                        label='Author Name'
                        onChange={(e: any) => setAuthor(e.target.value)}
                        error={Boolean(errors.author)}
                        {...field}
                      />
                    )}
                  />
                  {errors.author && <FormHelperText sx={{ color: 'error.main' }}>{errors?.author?.message}</FormHelperText>}
                </FormControl>
              </Grid>
              <Grid item xs={4}>
                <FormControl fullWidth sx={{ mb: 4 }}>
                  <Controller
                    name='blogCategory'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }: any) => (
                      <TccSelect
                        fullWidth
                        size='small'
                        inputLabel="Select Category"
                        label='Select Category'
                        id='controlled-select'
                        value={categoryValue}
                        onChange={(e: any) => setCategoryValue(e.target.value)}
                        title='name'
                        Options={categoryData}
                        {...field}
                        error={Boolean(errors.blogCategory)}
                      />
                    )}
                  />
                  {errors.blogCategory && <FormHelperText sx={{ color: 'error.main' }}> {String(errors.blogCategory.message)}</FormHelperText>}
                </FormControl>
              </Grid>
              <Grid item xs={4}>
                <TccSelect
                  fullWidth
                  size='small'
                  inputLabel="Select Status"
                  label='Select Status'
                  id='controlled-select'
                  value={statusTypeData}
                  onChange={(e: any) => setStatusTypeData(e.target.value)}
                  title='name'
                  Options={statusType}
                />
              </Grid>
              <Grid item xs={12}>
                <TccInput

                  fullWidth
                  size='small'
                  type='text'
                  label='Short Description'
                  value={sortDescription}
                  onChange={(e: any) => setSortDescription(e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <Controller
                  name="longDescription"
                  control={control}
                  defaultValue=""
                  render={({ field }) => (<InputFieldWrapper label='Long Description' >
                    <Editor
                      {...field}
                      onChange={(value: any) => {
                        field.onChange(value);
                        handleEditorChange?.(value);
                      }}
                      value={editerData}
                      label={"Description"}
                    />
                    {errors.longDescription && (
                      <FormHelperText sx={{ color: 'error.main' }}>
                        {errors.longDescription.message}
                      </FormHelperText>
                    )}
                  </InputFieldWrapper>
                  )}
                />
              </Grid>
              <Grid item xs={6}>

                <FormControl fullWidth sx={{ mb: 4 }}>
                  <Label12SemiBold sx={{ mt: 4, mb: 1 }}>
                    Image
                    <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                      ({`${imageMsg}: 500 x 500`})
                    </span>
                  </Label12SemiBold>
                  <Controller
                    name='image'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }: any) => (
                      <SingleImageUpload
                        onDrop={(file: any) => {
                          setImageFile(file)
                          field.onChange(file)
                        }}

                        setImageShow={setImageShow}
                        imageFile={imageShow}
                        error={errors.image}
                        isLoading={isLoading}
                        required={true}
                        removeimage="1"
                      />
                    )}
                  />
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <Label12SemiBold sx={{ mt: 4, mb: 1 }}>
                  Banner Image
                  <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                    ({`${imageMsg}: 1680 x 300`})
                  </span>
                </Label12SemiBold>
                <SingleImageUpload
                  onDrop={(file: any) => {
                    setBannerImageFile(file)
                  }}
                  setImageShow={setBannerImageShow}
                  setIsDeletedImage={setIsDeletedImage}
                  imageFile={bannerimageshow}
                  error={undefined}
                  required={false}
                  isLoading={isBannerLoading}
                  removeimage="1"
                />
              </Grid>

              <Grid item xs={12} sm={12} sx={{ display: "flex", justifyContent: "end", mt: 4 }}>
                <WebButton isLoading={isLoader} variant='contained' sx={{ mr: 3 }} type="submit">

                  {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

                </WebButton>
              </Grid>
            </Grid>
          </CardContent>
        </form>
      </Card>
    </>
  )
}
export default AddBlog
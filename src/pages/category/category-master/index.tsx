// ** MUI Imports
import { Button, Card, CardContent, Checkbox, Box, FormControl, FormControlLabel, FormHelperText, Grid, Switch, TextField, Typography, SelectChangeEvent, Autocomplete, CardHeader } from "@mui/material"
import { alpha, styled } from '@mui/material/styles'
import MuiTreeView, { TreeViewProps } from '@mui/lab/TreeView'
import TreeItem from '@mui/lab/TreeItem'

import TccSelect from "src/customComponents/Form-Elements/select"
import { ChangeEvent, useEffect, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { appErrors, FIELD_REQUIRED } from "src/AppConstants"
import { toast } from "react-hot-toast"
import { ADD_CATEGORY, ADD_PRODUCT_DROPDOWN_LIST, ADD_PRODUCT_DROPDOWN_LIST_COLLECTION_CATEGORY, DELETE_CATEGORY, EDIT_CATEGORY, GET_ALL_CATEGORY, SEARCHABLE_CATEGORY, STATUS_UPDATE_CATEGORY } from "src/services/AdminServices"
import TccInput from "src/customComponents/Form-Elements/inputField"
import DeleteDataModel from "src/customComponents/delete-model"
import SingleImageUpload from "src/customComponents/Form-Elements/file-upload/single-image-upload"
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import { Icon } from "@iconify/react"
import { usePermissions } from "src/customComponents/IsDisabled"
import WebButton from "src/componets/Button"
import { InputFieldWrapper } from "src/customComponents/Form-Elements/inputField/input-field-wrapper"
import CategoryIcon from "src/componets/Icons/Category"
import { Label12SemiBold } from "src/componets/typography"
import { imageMsg } from "src/data/enum"
import HelpButton from "src/componets/HelpButton"
const TreeView = styled(MuiTreeView)<TreeViewProps>(({ theme }) => ({
  Height: 264,

  '& .MuiTreeItem-iconContainer .close': {
    opacity: 0.3

  },
  '& .MuiTreeItem-group': {
    marginLeft: 15,
    paddingLeft: 18,
    borderLeft: alpha(theme.palette.text.primary, 0.4)
  }
}))

const CategoryMaster = () => {

  const [parentCategoryList, setParentCategoryList] = useState([])
  const [parentCategoryId, setParentCategoryId] = useState<string>('')
  const [categoryName, setCategoryName] = useState("")
  const [categorySlug, setCategorySlug] = useState("")
  const [settingStyleChecked, setSettingStyleChecked] = useState<boolean>(false)
  const [sizeChecked, setSizeChecked] = useState<boolean>(false)
  const [lengthChecked, setLengthChecked] = useState<boolean>(false)
  const [status, setStatus] = useState<boolean>(true)
  const [categoryList, setCategoryList] = useState([])
  const [imageFile, setImageFile] = useState('')
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add');
  const [categoryId, setCategoryId] = useState("")
  const [showModel, setShowModel] = useState(false)
  const [removeimage, setRemoveImage] = useState("0")
  const [imageShow, setImageShow] = useState("")
  const [itemSize, setItemSize] = useState([])
  const [itemLength, setItemLength] = useState([])
  const [itemSizeList, setItemSizeList] = useState([])
  const [itemLengthList, setItemLengthList] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [isDeletedImage, setIsDeletedImage] = useState("0")
  const [isLoader, setIsLoader] = useState(false)
  const handleChange = (event: SelectChangeEvent) => {
    setParentCategoryId(event.target.value as string)
  }
  const defaultValues = {
    categoryName,
    categorySlug,
    imageFile: imageFile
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

  const editOnClickHandler = async (data: any) => {
    if (data.image_path !== null) {
      setIsLoading(true)
    } else {
      setIsLoading(false)
    }
    setRemoveImage("1")
    setDialogTitle("Edit")
    setCategoryId(data.id)
    setImageShow(data.image_path)
    setValue("categoryName", data.category_name)
    setValue("categorySlug", data.slug)
    setParentCategoryId(data.parent_id)
    setSettingStyleChecked(data.is_setting_style == "1" ? true : false)
    setSizeChecked(data.is_size == "1" ? true : false)
    setLengthChecked(data.is_length == "1" ? true : false)
    const item_size = itemSizeList.filter((t: any) => {
      if (data.id_size.indexOf(parseInt(t.id)) >= 0) return t;
    })
    setItemSize(item_size)
    const item_length = itemLengthList.filter((t: any) => {
      if (data.id_length.indexOf(parseInt(t.id)) >= 0) return t;
    })
    setItemLength(item_length)
    setStatus(data.is_active == "1" ? true : false)
  }

  const deleteOnclickHandler = () => {
    setShowModel(!showModel)
  }

  const clearFormData = () => {
    reset()
    setRemoveImage("0")
    setCategoryId("")
    setParentCategoryId('')
    setImageShow("")
    setImageFile('')
    setDialogTitle("Add")
    setItemSize([])
    setItemLength([])
    setValue("categoryName", "")
    setValue("categorySlug", "")
    setSizeChecked(false)
    setLengthChecked(false)
    setSettingStyleChecked(false)
  }

  useEffect(() => {
    if (removeimage === '0' && !imageFile) {
      setRemoveImage('1')
    }
  }, [removeimage, imageFile])

  useEffect(() => {
    if (imageShow === null || imageShow === "") {
      setIsLoading(false)
    }
  }, [imageShow])

  useEffect(() => {
    if (imageFile?.length !== 0) {
      setIsDeletedImage("0")
    }
  }, [imageFile])

  // **  DropdownData Api

  const getAllDropDownData = async () => {

    try {
      const data = await ADD_PRODUCT_DROPDOWN_LIST_COLLECTION_CATEGORY();
      if (data.code === 200 || data.code === "200") {
        setItemSizeList(data.data.item_size)
        setItemLengthList(data.data.item_length)
        const finalData: any = []
        for (const value of data.data.categoryList) {
          if (value.parent_id !== null) {
            const findParentCategory = data.data.categoryList.find((item: any) => item.id === value.parent_id)
            if (findParentCategory && findParentCategory.parent_id !== null) {
              const data: any = {
                id: value.id, category_name: `${findParentCategory.parent_category_name} > ${value.parent_category_name} > ${value.category_name}  `, id_length: value?.id_length,
                id_size: value.id_size, image_path: value.image_path, is_length: value.is_length, is_searchable: value?.is_searchable,
                is_setting_style: value.is_setting_style,
                is_size: value.is_size, parent_id: value.parent_id, position: value?.position,
                slug: value.slug
              }
              finalData.push(data)
            } else {
              const data: any = {
                id: value.id, category_name: `${value.parent_category_name} > ${value.category_name} `, id_length: value?.id_length,
                id_size: value.id_size, image_path: value.image_path, is_length: value.is_length, is_searchable: value?.is_searchable,
                is_setting_style: value.is_setting_style,
                is_size: value.is_size, parent_id: value.parent_id, position: value?.position,
                slug: value.slug
              }
              finalData.push(data)
            }
          } else {
            const data: any = {
              id: value.id, category_name: value.category_name, id_length: value?.id_length,
              id_size: value.id_size, image_path: value.image_path, is_length: value.is_length, is_searchable: value?.is_searchable,
              is_setting_style: value.is_setting_style,
              is_size: value.is_size, parent_id: value.parent_id, position: value?.position,
              slug: value.slug
            }
            finalData.push(data)
          }
        }
        setParentCategoryList(finalData)
      }
      else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false;
  }
  useEffect(() => {
    getAllDropDownData()
  }, [])

  // ** List API

  const getAllCategoryList = async () => {

    try {
      const data = await GET_ALL_CATEGORY();
      if (data.code === 200 || data.code === "200") {
        setCategoryList(data.data)
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  // ** Add Categogy Api

  const addCategoryData = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    formData.append("image", imageFile || "")
    formData.append("name", data.categoryName)
    formData.append("slug", data.categorySlug)
    formData.append("is_setting_style", settingStyleChecked ? '1' : '0')
    formData.append("is_size", sizeChecked ? '1' : '0')
    formData.append("is_length", lengthChecked ? '1' : '0')
    sizeChecked && itemSize.map((value: any, index) => formData.append(`id_size[${index}]`, value.id || ""))
    lengthChecked && itemLength.map((value: any, index) => formData.append(`id_length[${index}]`, value.id || ""))
    { parentCategoryId == '' ? '' : formData.append("parent_id", parentCategoryId) }

    try {
      const data = await ADD_CATEGORY(formData)
      if (data.code === 200 || data.code === "200") {
        clearFormData();
        toast.success(data.message)
        getAllDropDownData()
        getAllCategoryList()

      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setIsLoader(false)
    }

    return false
  }

  // ** edit Categogy Api
  const editCategoryData = async (data: any) => {
    setIsLoader(true)
    const formData = new FormData()
    formData.append("image", imageFile || '')
    formData.append("id", categoryId)
    formData.append("name", data.categoryName)
    formData.append("slug", data.categorySlug)
    formData.append("is_setting_style", settingStyleChecked ? '1' : '0')
    formData.append("is_size", sizeChecked ? '1' : '0')
    formData.append("is_length", lengthChecked ? '1' : '0')
    formData.append("image_delete", isDeletedImage)
    itemSize.map((value: any, index) => formData.append(`id_size[${index}]`, value?.id || ""))
    itemLength.map((value: any, index) => formData.append(`id_length[${index}]`, value?.id || ""))
    parentCategoryId && formData.append("parent_id", parentCategoryId)

    try {
      const data = await EDIT_CATEGORY(formData)
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message)
        setDialogTitle("Add")
        getAllCategoryList()
        getAllDropDownData()
        clearFormData()
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setIsLoader(false)
    }

    return false
  }

  // ** status update

  const activeStatusDataApi = async (checked: boolean) => {
    const payload = {
      id: categoryId,
      is_active: checked == true ? '1' : '0'
    }

    try {
      const datas = await STATUS_UPDATE_CATEGORY(payload)

      if (datas.code === 200 || datas.code === "200") {
        toast.success("Successfully updated")
        getAllCategoryList()

        return true
      } else {

      }
    } catch (error: any) {

      return toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  // ** Searchable update

  const searchableDataUpdate = async (checked: boolean) => {
    const payload = {
      id: categoryId,
      is_searchable: checked == true ? '1' : '0',
    }
    try {
      const datas = await SEARCHABLE_CATEGORY(payload)

      if (datas.code === 200 || datas.code === "200") {
        toast.success("Successfully updated")
        getAllCategoryList()

        return true
      } else {
        return toast.error(datas.message)
      }
    } catch (error: any) {

      return toast.error(error?.datas?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  // ** delete Data

  const deleteDataApi = async () => {

    const payload = {
      id: categoryId
    }
    try {
      const data = await DELETE_CATEGORY(payload);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setShowModel(!showModel)
        getAllDropDownData()
        clearFormData()
        getAllCategoryList()
      } else {
        setShowModel(!showModel)
        
        return toast.error(data.message)
      }
    } catch (error: any) {
      setShowModel(!showModel)

      return toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)

    }
  }

  useEffect(() => {
    getAllCategoryList()
  }, [])

  const onsubmit = (data: any) => {
    if (dialogTitle === 'Add') {
      addCategoryData(data)
    } else {
      editCategoryData(data)
    }
  }
  const router = useRouter()
  const currentpath = router.pathname

  const permissions = GetPermissions(currentpath)
  const { isDisabledAdd, isDisabledEdit, isDisabledView } = usePermissions(currentpath);

  return (
    <>
      <CardHeader
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <CategoryIcon />
            <span>Category Master</span>
          </Box>
        }
        action={
          <HelpButton href="https://tcc-web-document.vercel.app/docs/product-managment/category" />
        }
      />
      <Grid container gridRow={1} spacing={6}>
        <Grid item xs={12} md={6} lg={6}>

          <Card>
            <CardContent>

              <TreeView
                defaultExpanded={['1']}
                sx={{ marginBottom: 10 }}
                defaultExpandIcon={<Icon icon="tabler:square-plus" />
                }
                defaultCollapseIcon={<Icon icon='tabler:square-minus' width={24} height={24} />}
                defaultEndIcon={<Icon icon='tabler:square-x' className='close' width={24} height={24} />}
              >
                {categoryList.filter(((t: any) => t.parent_id === null)).map((category: any, index) => (
                  <>
                    <TreeItem key={category.id} nodeId={category.id} label={category.category_name} sx={{ marginBottom: 2 }}
                      onClick={() => {
                        clearFormData()
                        editOnClickHandler(category)
                      }}
                    >
                      {categoryList.filter(((t: any) => t.parent_id === category.id)).map((subcategory: any, index) => (

                        <TreeItem key={subcategory.id} nodeId={subcategory.id} label={subcategory.category_name}
                          onClick={() => {
                            clearFormData()
                            editOnClickHandler(subcategory)
                          }}
                        >
                          {categoryList.filter(((t: any) => t.parent_id === subcategory.id)).map((subsubcategory: any, index) => (

                            <TreeItem key={subsubcategory.id} nodeId={subsubcategory.id} label={subsubcategory.category_name}
                              onClick={() => {
                                clearFormData()
                                editOnClickHandler(subsubcategory)
                              }}
                            />
                          ))}

                        </ TreeItem>

                      ))}

                    </TreeItem>

                  </>

                ))}
              </TreeView>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={6} lg={6}>
          <Card>
            <CardContent>
              <Typography variant='h6' color='black' sx={{ mb: 4, display: 'flex', justifyContent: 'center' }} className="MuiCardHeader-title">{`${dialogTitle} Category`}</Typography>
              <form onSubmit={handleSubmit(onsubmit)}>
                {dialogTitle === 'Edit' && <TccInput
                  value={categoryId}
                  fullWidth
                  label="category Id"
                  disabled
                  sx={{ mb: 4 }}
                />}
                <TccSelect
                  sx={{ mb: 4 }}
                  fullWidth
                  inputLabel="Select parent category"
                  label='Select parent category'
                  value={parentCategoryId}
                  id='controlled-select'
                  onChange={handleChange}
                  disabled={isDisabledEdit}
                  title='category_name'

                  Options={parentCategoryList}
                />

                <FormControl fullWidth sx={{ mb: 4 }}>
                  <Controller
                    name='categoryName'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }: any) => (
                      <TccInput
                        fullWidth
                        size='small'
                        value={categoryName}
                        disabled={isDisabledEdit}

                        label='Category Name'
                        onChange={(e: any) => setCategoryName(e.target.value)}
                        error={Boolean(errors.categoryName)}
                        {...field}
                      />
                    )}
                  />
                  {errors.categoryName && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
                </FormControl>
                <FormControl fullWidth sx={{ mb: 4 }}>
                  <Controller
                    name='categorySlug'
                    control={control}
                    rules={{ required: true }}
                    render={({ field }: any) => (
                      <TccInput
                        fullWidth
                        size='small'
                        value={categorySlug}
                        label='Slug'
                        disabled={isDisabledEdit}


                        onChange={(e: any) => setCategorySlug(e.target.value)}
                        error={Boolean(errors.categorySlug)}
                        {...field}
                      />
                    )}
                  />
                  {errors.categorySlug && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
                </FormControl>
                <Label12SemiBold>
                  Upload Image <span style={{ color: 'red' }}> *</span>
                <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                                ({`${imageMsg}: 300 x 300`})
                              </span>
                </Label12SemiBold>
                <SingleImageUpload
                  onDrop={(file: any) => {
                    setImageFile(file)
                  }}

                  disabled={isDisabledEdit}
                  isLoading={isLoading}
                  setIsDeletedImage={setIsDeletedImage}
                  setImageShow={setImageShow}
                  imageFile={imageShow}
                  error={undefined}
                  required={false}
                  removeimage={removeimage}
                />
                <FormControlLabel
                  label='Setting Style'
                  disabled={isDisabledEdit}
                  control={<Checkbox

                    checked={settingStyleChecked} onChange={(event, check) => {
                      setSettingStyleChecked(check)
                    }} name='controlled' />}

                />
                <FormControlLabel
                  label='Size'
                  disabled={isDisabledEdit}

                  control={<Checkbox checked={sizeChecked} onChange={(event, check) => {
                    setSizeChecked(check)
                  }} name='controlled' />}
                />
                <FormControlLabel
                  label='Length'
                  disabled={isDisabledEdit}
                  control={<Checkbox checked={lengthChecked} onChange={(event, check) => {
                    setLengthChecked(check)
                  }} name='controlled' />}
                />
                {sizeChecked === true ? <Autocomplete disabled={isDisabledEdit}
                  fullWidth
                  multiple
                  options={itemSizeList}
                  value={itemSize}
                  onChange={(event, newItem: any) => {
                    setItemSize(newItem)
                  }}
                  filterSelectedOptions
                  size='small'
                  id='autocomplete-multiple-outlined'
                  getOptionLabel={(option: any) => option.size}
                  renderInput={(params: any) =>

                    <InputFieldWrapper label='Select size'>
                      <TextField
                        {...params} />
                    </InputFieldWrapper>}
                /> : <></>}
                {lengthChecked === true ? <Autocomplete disabled={isDisabledEdit}
                  sx={{ mt: 4 }}
                  fullWidth
                  multiple
                  options={itemLengthList}
                  value={itemLength}
                  onChange={(event, newItem: any) => {
                    setItemLength(newItem)
                  }}
                  filterSelectedOptions
                  size='small'
                  id='autocomplete-multiple-outlined'
                  getOptionLabel={(option: any) => option.length}
                  renderInput={(params: any) =>
                    <InputFieldWrapper label='Select Length'>
                      <TextField
                        {...params} />
                    </InputFieldWrapper>
                  }
                /> : <></>}
                {dialogTitle === 'Edit' && <Box>
                  <FormControlLabel control={<Switch disabled={isDisabledEdit} checked={status} onChange={(e, check) => {
                    setStatus(check)
                    activeStatusDataApi(check)
                  }} size="medium" color='success' />} label='Status' /> <br />
                </Box>
                }
                <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
                  <WebButton isLoading={isLoader} disabled={isDisabledEdit} variant='contained' sx={{ mr: 3, mt: 2 }} type="submit" >

                    SAVE

                  </WebButton>
                  {dialogTitle === "Edit" && <>
                    <WebButton disabled={isDisabledEdit} variant='contained' color="error" sx={{ mr: 3, mt: 2 }} type='button' onClick={deleteOnclickHandler}>
                      DELETE
                    </WebButton>

                  </>
                  }
                  <WebButton variant='contained' sx={{ mr: 3, mt: 2 }} type="submit" onClick={(e: any) => {
                    e.preventDefault()
                    clearFormData()
                  }}>
                    CANCEL
                  </WebButton>

                </Box>

              </form>
            </CardContent>
          </Card>
        </Grid>
        <DeleteDataModel showModel={showModel} toggle={(show: any) => setShowModel(show)} onClick={deleteDataApi} />

      </Grid>
    </>
  )
}

export default CategoryMaster

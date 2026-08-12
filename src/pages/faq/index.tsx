import TabContext from "@mui/lab/TabContext"
import TabList from "@mui/lab/TabList"
import { Box, Button, Card, CardContent, FormControl, FormHelperText, Grid, Tab, TextField, Typography } from "@mui/material"
import { SyntheticEvent, useEffect, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "react-hot-toast"
import Editor from "src/@core/components/custom-ckeditor"
import { appErrors, FIELD_REQUIRED } from "src/AppConstants"
import TccDataTable from "src/customComponents/data-table/table"
import DeleteDataModel from "src/customComponents/delete-model"
import TccInput from "src/customComponents/Form-Elements/inputField"
import TccSelect from "src/customComponents/Form-Elements/select"
import { ICommonPagination } from "src/data/interface"
import { FAQ_ADD, FAQ_CATEGORY_ADD, FAQ_CATEGORY_DELETE, FAQ_CATEGORY_EDIT, FAQ_CATEGORY_GET_ALL, FAQ_CATEGORY_STATUS, FAQ_DELETE, FAQ_EDIT, FAQ_GET_ALL, FAQ_STATUS } from "src/services/AdminServices"
import { createPagination } from "src/utils/sharedFunction"
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import { usePermissions } from "src/customComponents/IsDisabled"
import WebButton from "src/componets/Button"
import HelpButton from "src/componets/HelpButton"
import CardHeader from "@mui/material/CardHeader"
import { Icon } from "@iconify/react"
const Faq = () => {
  // ** States
  const [tabValue, setTabValue] = useState<string>('1')

  // ** FAQ
  const [questions, setQuestions] = useState('')
  const [sortOrder, setSortOrder] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [editorData, setEditorData] = useState('')
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" })
  const [result, setResult] = useState([])
  const [showModel, setShowModel] = useState(false);
  const [id, setId] = useState('');
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add');
  const [desError, setDesError] = useState("")
  const [titleError, setTitleError] = useState("")
  const [isLoadingNew, setIsLoadingNew] = useState(true)

  const [desLength, setDesLength] = useState<any>()
  const [isLoader, setIsLoader] = useState(false)

  // ** FAQ Category
  const [categoryName, setCategoryName] = useState('')
  const [categorySortOrder, setCategorySortOrder] = useState('')
  const [categoryData, setCategoryData] = useState([])
  const [categoryPagination, setCategoryPagination] = useState({ ...createPagination(), search_text: "" })
  const [showCategoryModel, setShowCategoryModel] = useState(false);
  const [idCategory, setIdCategory] = useState('')
  const [categoryDialogTitle, setCategoryDialogTitle] = useState<'Add' | 'Edit'>('Add');
  const [isLoaderCategory, setIsLoaderCategory] = useState(false)

  // ----- Use Form Hook ----

  const defaultValues = {
    categoryName: '',
    categorySortOrder: ''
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

  // ----- Handle Change -----

  const handleTabChange = (event: SyntheticEvent, newValue: string) => {
    setTabValue(newValue)
  }

  const handleEditorChange = (editor: any) => {
    const data = editor
    setEditorData(data)
  }

  // ----- Function's -----
  const editOnClickHandler = async (data: any) => {
    scrollTop()
    setCategoryId(data?.id_parent)
    setQuestions(data?.question)
    if (data?.sort_order !== null) {
      setSortOrder(data?.sort_order)
    } else {
      setSortOrder('')
    }
    setEditorData(data.answer.props.dangerouslySetInnerHTML.__html)
    setId(data?.id);
    setDialogTitle("Edit")
  }

  const categoryEditOnClickHandler = async (data: any) => {
    scrollTop()
    setValue("categoryName", data.category_name)
    setValue("categorySortOrder", data.sort_order)
    setIdCategory(data.id);
    setCategoryDialogTitle("Edit")
  }

  const deleteOnClickHandler = async (data: any) => {
    setId(data.id)
    setShowModel(!showModel)
    setCategoryId('')
    setSortOrder('')
    setQuestions('')
    setEditorData('')
    setDialogTitle("Add")
  }

  const categoryDeleteOnClickHandler = async (data: any) => {
    setIdCategory(data.id)
    reset()
    setShowCategoryModel(!showCategoryModel)
    setCategoryDialogTitle("Add")
  }


  // ----- Get Category API -----

  const categoryGetAllApi = async (bPagination: ICommonPagination) => {
    try {
      const data = await FAQ_CATEGORY_GET_ALL(bPagination);
      if (data.code === 200 || data.code === "200") {
        setCategoryData(data.data.result)
        setCategoryPagination(data.data.pagination)
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)

    }
    finally {
      setIsLoadingNew(false)
    }
  }

  useEffect(() => {
    categoryGetAllApi(categoryPagination);
  }, []);

  const handleCategoryChangePerPageRows = (perPageRows: any) => {
    categoryGetAllApi({ ...categoryPagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleCategoryChangeSortBy = (orderSort: any) => {
    categoryGetAllApi({ ...categoryPagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })
  }

  // ----- Add Category API -----

  const categoryAddApi = async (data: any) => {
    setIsLoaderCategory(true)
    const payload = {
      "category_name": data.categoryName,
      "sort_order": data.categorySortOrder ? data.categorySortOrder : null,
    };
    try {
      const data = await FAQ_CATEGORY_ADD(payload);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        categoryGetAllApi(pagination);
        reset()
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    } finally {
      setIsLoaderCategory(false)
    }
    
return false;
  }

  // ----- Edit Category API -----

  const categoryEditApi = async (data: any) => {
    setIsLoaderCategory(true)
    const payload = {
      "category_name": data.categoryName,
      "sort_order": data.categorySortOrder ? data.categorySortOrder : null,
    };
    try {
      const data = await FAQ_CATEGORY_EDIT(idCategory, payload);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        categoryGetAllApi(pagination);
        reset()
        setCategoryDialogTitle("Add")
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    } finally {
      setIsLoaderCategory(false)
    }
    
return false;
  }

  // ----- Delete Category API -----

  const categoryToggleModel = (showdata: any) => {
    setShowCategoryModel(showdata)
  }

  const categoryDeleteApi = async () => {
    try {
      const data = await FAQ_CATEGORY_DELETE(idCategory);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setShowCategoryModel(!showCategoryModel);
        categoryGetAllApi(pagination);
      } else {
        setShowCategoryModel(!showCategoryModel);

        return toast.error(data.message);
      }
    } catch (e: any) {
      setShowCategoryModel(!showCategoryModel);
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
  }

  // ----- Status Category API -----

  const categoryStatusApi = async (checked: boolean, row: any) => {
    try {
      const data = await FAQ_CATEGORY_STATUS(row.id);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        categoryGetAllApi(pagination);
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
    
return false;
  }



  // ----- Get FAQ API -----
  const getAllApi = async (bPagination: ICommonPagination) => {
    try {
      const data = await FAQ_GET_ALL(bPagination);
      if (data.code === 200 || data.code === "200") {
        const finalData: any = []
        data.data.result.map((value: any, index: any) => {
          const data: any = {
            id: value.id, question: value.question, answer: <div dangerouslySetInnerHTML={{ __html: value.answer }} />,
            category_name: value.category_name, sort_order: value.sort_order,
            id_parent: value.id_parent, is_active: value.is_active
          }
          finalData.push(data)
        })
        setResult(finalData)
        setPagination(data.data.pagination)
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)

    }
    finally {
      setIsLoadingNew(false)
    }
  }

  const scrollTop = () => {
    window.scrollTo(0, 0);
  }

  useEffect(() => {
    getAllApi(pagination);
  }, []);

  const handleChangePerPageRows = (perPageRows: any) => {
    getAllApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getAllApi({ ...pagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })
  }

  // ----- Add FAQ API -----

  const addApi = async () => {
    setIsLoader(true)
    const payload = {
      "question": questions,
      "answer": editorData,
      "sort_order": sortOrder ? sortOrder : null,
      "id_category": categoryId
    };
    try {
      const data = await FAQ_ADD(payload);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setCategoryId('')
        setQuestions('')
        setEditorData('')
        setDesError('')
        setSortOrder('')
        await getAllApi(pagination);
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

  // ----- Edit FAQ API -----

  const editApi = async () => {
    setIsLoader(true)
    const payload = {
      "question": questions,
      "answer": editorData,
      "sort_order": sortOrder ? sortOrder : null,
      "id_category": categoryId
    };
    try {
      const data = await FAQ_EDIT(id, payload);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        getAllApi(pagination);
        setCategoryId('')
        setQuestions('')
        setEditorData('')
        setSortOrder('')
        setDialogTitle("Add")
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

  // ----- Delete FAQ API -----

  const toggleModel = (showdata: any) => {
    setShowModel(showdata)
  }

  const deleteApi = async () => {
    try {
      const data = await FAQ_DELETE(id);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setShowModel(!showModel);
        getAllApi(pagination);
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
  }

  // ----- Status FAQ API -----

  const statusApi = async (checked: boolean, row: any) => {
    try {
      const data = await FAQ_STATUS(row.id);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        getAllApi(pagination);
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
    
return false;
  }

  const router = useRouter()
  const currentpath = router.pathname

  const permissions = GetPermissions(currentpath)
  const { isDisabledAdd, isDisabledEdit, isDisabledView } = usePermissions(currentpath);

  // ----- FAQ  Column Array -----
  const column = [
    {
      width: 100,
      headerName: 'Action',
      field: 'action',
      edit: "edit",
      editOnClick: editOnClickHandler,
      nameAction: permissions,

      deleted: 'deleted',
      deletedOnClick: deleteOnClickHandler,
    },
    {
      width: 180,
      value: 'question',
      headerName: 'question',
      field: 'question',
      text1: 'text'
    },
    {
      width: 180,
      value: 'answer',
      headerName: 'answer',
      field: 'answer',
      editOnClick: editOnClickHandler,
      editortext: 'editortext'
    },
    {
      width: 150,
      value: 'category_name',
      headerName: 'category',
      field: 'category_name',
      text: 'text'
    },
    {
      width: 150,
      headerName: 'status',
      field: 'active',
      status: 'status',
      value: 'is_active',
    },
    {
      width: 100,
      headerName: 'status',
      field: 'is_active',
      switch: 'switch',
      value: 'is_active',
      nameAction: permissions,

      SwitchonChange: statusApi

    },



  ]

  // ----- Category Column Array -----


  const categoryColumn = [
    {
      width: 150,
      headerName: 'Action',
      field: 'action',
      edit: "edit",
      editOnClick: categoryEditOnClickHandler,
      deleted: 'deleted',
      nameAction: permissions,
      deletedOnClick: categoryDeleteOnClickHandler,
    },

    {
      width: 180,
      value: 'category_name',
      headerName: 'category',
      field: 'category_name',
      text: 'text'
    },
    {
      width: 180,
      headerName: 'status',
      field: 'active',
      status: 'status',
      value: 'is_active',
    },
    {
      width: 100,
      headerName: 'status',
      field: 'is_active',
      switch: 'switch',
      value: 'is_active',
      nameAction: permissions,
      SwitchonChange: categoryStatusApi

    },


  ]

  const onFaqSubmit = () => {
    if (dialogTitle === 'Add') {
      if (editorData === "" || questions === "") {
        setTitleError(`${FIELD_REQUIRED}`)
        setDesError(`${FIELD_REQUIRED}`)
      } else {
        addApi()
        setDesError('')
        setTitleError('')
      }
    } else {
      if (editorData === "" || questions === "") {
        setTitleError(`${FIELD_REQUIRED}`)
        setDesError(`${FIELD_REQUIRED}`)
      } else {
        editApi()
        setDesError('')
        setTitleError('')
      }
    }
  }

  const onSubmit = (data: any) => {
    if (dialogTitle === 'Add') {
      categoryAddApi(data)
    } else {
      categoryEditApi(data)
    }
  }

  return (
    <Card>
      <CardHeader
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Icon icon="tabler:message-question" width={20} height={20} />
            FAQ
          </Box>
        }
        action={<HelpButton href="https://tcc-web-document.vercel.app/docs/enquiry-management/faq" />}
      />
      <CardContent>
        <TabContext value={tabValue}>
          <TabList onChange={handleTabChange} aria-label='nav tabs example' sx={{ mt: 1, mb: 6 }}>
            <Tab
              value='1'
              label='FAQS'
              onClick={(e: any) => e.preventDefault()}
            />
            <Tab
              value='2'
              label='FAQS Categories'
              onClick={(e: any) => e.preventDefault()}
            />
          </TabList>
        </TabContext>
        {tabValue === '1' ?
          <>
            <Typography variant='h6' color='#33303cde' sx={{ mb: 4, display: 'flex', justifyContent: 'left', ml: 3 }} className="MuiCardHeader-title">{`${dialogTitle} FAQ`}</Typography>
            <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
              <Grid item xs={5} sm={5.5} sx={{ m: 3 }}>
                <TccInput
                  fullWidth
                  value={questions}
                  disabled={isDisabledEdit}
                  label='Question'
                  error={titleError && !questions ? true : false}
                  onChange={(e: any) => {
                    if (e.target.value) {
                      setTitleError('')
                    } else {
                      setTitleError(`${FIELD_REQUIRED}`)
                    }
                    setQuestions(e.target.value)

                  }}
                />
                {titleError && !questions && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
                <Box sx={{ mt: 5 }}>
                  <Editor disabled={isDisabledEdit}

                    onChange={(value: any) => {
                      handleEditorChange(value)
                      if (value) {
                        setDesError('')
                      }
                    }}
                    value={editorData}
                    label={"Descrption"}

                  />
                </Box>
                {desError !== '' && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
              </Grid>
              <Grid item xs={5} sm={5.5} sx={{ m: 3 }}>
                <TccInput
                  fullWidth
                  type="number"
                  value={sortOrder}
                  label='Sort Order'
                  disabled={isDisabledEdit}
                  onChange={(e: any) => setSortOrder(e.target.value)}
                />
                <Box sx={{ mt: 5 }}>
                  <TccSelect
                    fullWidth
                    disabled={isDisabledEdit}
                    inputLabel='Select Category'
                    label='Select Category'
                    value={categoryId}
                    id='controlled-select'
                    onChange={(event: any) => setCategoryId(event.target.value)}
                    title='category_name'
                    Options={categoryData}
                  />
                </Box>
                <Box sx={{ mt: 5 }}>
                  <WebButton isLoading={isLoader} disabled={isDisabledEdit} variant='contained' sx={{ mr: 3 }} type="submit" onClick={onFaqSubmit}
                  >

                    {dialogTitle === "Add" ? "SUBMIT" : "EDIT"}

                  </WebButton>
                  <WebButton variant='contained' sx={{ mr: 3 }} type="button"
                    onClick={() => {
                      setDialogTitle("Add")
                      setQuestions('')
                      setEditorData('')
                      setCategoryId('')
                      setTitleError('')
                      setDesError('')
                      setSortOrder('')
                    }}
                  >
                    CANCEL
                  </WebButton>
                </Box>
              </Grid>
              <Grid item xs={12} sm={12} sx={{ m: 3 }}>
                <TccDataTable
                  isLoading={isLoadingNew}
                  column={column}
                  rows={result}
                  handleSortChanges={handleChangeSortBy}
                  pageSize={parseInt(pagination.per_page_rows.toString())}
                  rowCount={pagination.total_items}
                  page={pagination.current_page - 1}
                  onPageChange={handleChangePerPageRows}
                  iconTitle='FAQ'
                />
              </Grid>
              <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={deleteApi} />
            </Grid>
          </>
          : <>
            <Typography variant='h6' color='#33303cde' sx={{ mb: 4, display: 'flex', justifyContent: 'left', ml: 3 }} className="MuiCardHeader-title">{`${categoryDialogTitle} FAQ Category`}</Typography>
            <form onSubmit={handleSubmit(onSubmit)}>
              <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
                <Grid item xs={4.5} sm={3.5} sx={{ ml: 3 }}>
                  <FormControl fullWidth>
                    <Controller
                      name='categoryName'
                      control={control}
                      rules={{ required: true }}
                      render={({ field }: any) => (
                        <TccInput
                          fullWidth
                          disabled={isDisabledEdit}

                          size='small'
                          value={categoryName}
                          label='Category'
                          onChange={(e: any) => setCategoryName(e.target.value)}
                          error={Boolean(errors.categoryName)}
                          {...field}
                        />
                      )}
                    />
                    {errors.categoryName && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
                  </FormControl>
                </Grid>
                <Grid item xs={4.5} sm={3.5} sx={{ ml: 3 }} >
                  <FormControl fullWidth>
                    <Controller
                      name='categorySortOrder'
                      control={control}
                      rules={{ required: true }}
                      render={({ field }: any) => (
                        <TccInput
                          fullWidth
                          disabled={isDisabledEdit}
                          type='number'
                          value={categorySortOrder || null}
                          label='Sort Order'
                          onChange={(e: any) => setCategorySortOrder(e.target.value)}
                          error={Boolean(errors.categorySortOrder)}
                          {...field}
                        />
                      )}
                    />
                    {errors.categorySortOrder && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
                  </FormControl>
                </Grid>
                <Grid item xs={3.5} sm={3.5} sx={{ ml: 3 }}>
                  <WebButton isLoading={isLoader} variant='contained' type="submit" disabled={isDisabledEdit}>

                    {categoryDialogTitle === "Add" ? 'SUBMIT' : 'EDIT'}

                  </WebButton>
                  <WebButton variant='contained' type="button" sx={{ ml: 3 }}
                    onClick={() => {
                      setCategoryDialogTitle("Add")
                      reset()
                    }}
                  >
                    CANCEL
                  </WebButton>
                </Grid>
                <Grid item xs={12} sm={12} sx={{ m: 3 }}>
                  <TccDataTable
                    isLoading={isLoadingNew}
                    column={categoryColumn}
                    rows={categoryData}
                    handleSortChanges={handleCategoryChangeSortBy}
                    pageSize={parseInt(categoryPagination.per_page_rows.toString())}
                    rowCount={categoryPagination.total_items}
                    page={categoryPagination.current_page - 1}
                    onPageChange={handleCategoryChangePerPageRows}
                    iconTitle='Category'
                  />
                </Grid>
                <DeleteDataModel showModel={showCategoryModel} toggle={categoryToggleModel} onClick={categoryDeleteApi} />
              </Grid>
            </form>
          </>}
      </CardContent>
    </Card >
  )
}
export default Faq

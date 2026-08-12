// ** MUI Imports
import { CardContent, Grid, Card, Typography, Button, FormControl, TextField, FormHelperText, Tab } from '@mui/material'
import { SyntheticEvent, useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import Box from '@mui/material/Box'
import { appErrors, FIELD_REQUIRED, SEARCH_DELAY_TIME } from 'src/AppConstants'
import { createPagination } from 'src/utils/sharedFunction'
import { BLOG_CATEGORY_ADD, BLOG_CATEGORY_DELETE, BLOG_CATEGORY_EDIT, BLOG_CATEGORY_GET_ALL, BLOG_CATEGORY_STATUS, DELETE_BLOG, GET_ALL_BLOG, IS_DEAFULT_BLOG_STATUS } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { ICommonPagination } from 'src/data/interface'
import DeleteDataModel from 'src/customComponents/delete-model'
import Router from 'next/router'
import TabContext from '@mui/lab/TabContext'
import TabList from '@mui/lab/TabList'
import { Controller, useForm } from 'react-hook-form'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import WebButton from 'src/componets/Button'
import HelpButton from 'src/componets/HelpButton'
import CardHeader from '@mui/material/CardHeader'
import { Icon } from '@iconify/react'
const Blog = () => {

  let timer: any;
  const [searchFilter, setSearchFilter] = useState()
  const [id, setId] = useState('');
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" })
  const [result, setResult] = useState([])
  const [showModel, setShowModel] = useState(false);
  const [tabValue, setTabValue] = useState<string>('1')

  // ----- Blog Category ----

  const [categoryDialogTitle, setCategoryDialogTitle] = useState<'Add' | 'Edit'>('Add');
  const [categoryName, setCategoryName] = useState('')
  const [categorySortOrder, setCategorySortOrder] = useState('')
  const [categoryData, setCategoryData] = useState([])
  const [categoryPagination, setCategoryPagination] = useState({ ...createPagination(), search_text: "" })
  const [showCategoryModel, setShowCategoryModel] = useState(false);
  const [idCategory, setIdCategory] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()
  const timerRef = useRef<NodeJS.Timeout | null>(null);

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

  const scrollTop = () => {
    window.scrollTo(0, 0);
  }
  const handleTabChange = (event: SyntheticEvent, newValue: string) => {
    setTabValue(newValue)
  }

  // ----- Blog handler ----

  const editOnClickHandler = async (data: any) => {
    Router.push({ pathname: "/frontend/blog/blog-add", query: { id: data.id } })
  }

  const deleteOnClickHandler = async (data: any) => {
    setId(data.id)
    setShowModel(!showModel)
  }

  // ----- Blog Category handler ----
  const categoryEditOnClickHandler = async (data: any) => {
    scrollTop()
    setValue("categoryName", data.name)
    setValue("categorySortOrder", data.sort_order)
    setIdCategory(data.id);
    setCategoryDialogTitle("Edit")
  }

  const categoryDeleteOnClickHandler = async (data: any) => {
    setIdCategory(data.id)
    reset()
    setShowCategoryModel(!showCategoryModel)
    setCategoryDialogTitle("Add")
  }

  // ----- GET API -----

  const getAllApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await GET_ALL_BLOG(mbPagination);
      if (data.code === 200 || data.code === "200") {
        setPagination(data.data.pagination)
        const finalData: any = []
        data.data.result.map((value: any, index: any) => {
          const data: any = {
            id: value.id, author: value.author, banner_image_path: value.banner_image_path, category_name: value.category_name,
            category_slug: value.category_slug, description: value.description, id_category: value.id_category, image_path: value.image_path,
            is_default: value.is_default, is_status: value.is_status === "2" ? "published" : "unpublished", meta_description: value.meta_description, meta_keywords: value.meta_keywords,
            meta_title: value.meta_title, name: value.name, publish_date: value.publish_date, slug: value.slug,
          }
          finalData.push(data)
        })
        setResult(finalData)
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
    finally {
      setIsLoading(false)
    }

    return false;
  }

  useEffect(() => {
    const pageFromQuery = parseInt(router.query.page as string) || 1
    const perPageRowQuery = parseInt(router.query.per_page_rows as string) || 50
    setPagination(prev => ({ ...prev, current_page: pageFromQuery, per_page_rows: perPageRowQuery }))
    // eslint-disable-next-line
  }, [router.query])

  const handleChangePerPageRows = (perPageRows: any) => {
    const newPage = perPageRows.page + 1
    const perPageRow = perPageRows.pageSize
    router.replace({
      pathname: router.pathname,
      query: { ...router.query, page: newPage, per_page_rows: perPageRow }
    }, undefined, { shallow: true })
    getAllApi({ ...pagination, per_page_rows: perPageRow, current_page: newPage })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getAllApi({ ...pagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })
  }
  const searchBusinessUser = async () => {
    getAllApi({
      ...pagination,
      current_page: 1,
      search_text: searchFilter,
    });
  };

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    if (searchFilter) {
      timerRef.current = setTimeout(() => {
        searchBusinessUser();
      }, SEARCH_DELAY_TIME);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [searchFilter]);


  // ----- DELETE API -----

  const toggleModel = (showdata: any) => {
    setShowModel(showdata)
  }

  const deleteApi = async () => {
    const payload = {
      "id": id,
    };

    try {
      const data = await DELETE_BLOG(payload);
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

  // ----- is_deafult status API -----

  const statusApi = async (checked: boolean, row: any) => {
    try {
      if (row.is_default !== '1') {
        const data = await IS_DEAFULT_BLOG_STATUS(row.id);
        if (data.code === 200 || data.code === "200") {
          toast.success(data.message);
          getAllApi(pagination);
        } else {
          return toast.error(data.message);
        }
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
  }
  const currentpath = router.pathname

  const permissions = GetPermissions(currentpath)

  // ---- Blog Column ----
  const column = [
    {
      width: 100,
      headerName: 'Action',
      field: 'action',
      edit: "edit",
      editOnClick: editOnClickHandler,
      deleted: 'deleted',
      nameAction: permissions,
      deletedOnClick: deleteOnClickHandler,
    },
    {
      width: 100,
      headerName: 'Image',
      field: 'image_path',
      avatars: 'Banner Image',
      value: 'image_path'
    },
    {
      width: 380,
      value: 'name',
      headerName: 'Blog Title',
      field: 'name',
      text: 'text'
    },
    {
      width: 150,
      value: 'is_status',
      headerName: 'status',
      field: 'is_status',
      text: 'text'
    },
    {
      width: 180,
      headerName: 'deafult blog',
      field: 'is_default',
      switch: 'switch',
      value: 'is_default',
      nameAction: permissions,
      SwitchonChange: statusApi
    },

  ]

  // ----- Get Category API -----

  const categoryGetAllApi = async (bPagination: ICommonPagination) => {
    try {
      const data = await BLOG_CATEGORY_GET_ALL(bPagination);
      if (data.code === 200 || data.code === "200") {
        setCategoryData(data.data.result)
        setCategoryPagination(data.data.pagination)
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)

    }
  }

  const handleCategoryChangePerPageRows = (perPageRows: any) => {
    categoryGetAllApi({ ...categoryPagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleCategoryChangeSortBy = (orderSort: any) => {
    categoryGetAllApi({ ...categoryPagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })
  }

  // ----- Add Category API -----

  const categoryAddApi = async (data: any) => {
    const payload = {
      "name": data.categoryName,
      "sort_order": data.categorySortOrder
    };
    try {
      const data = await BLOG_CATEGORY_ADD(payload);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        categoryGetAllApi(pagination);
        reset()
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
  }

  // ----- Edit Category API -----

  const categoryEditApi = async (data: any) => {
    const payload = {
      "name": data.categoryName,
      "sort_order": data.categorySortOrder
    };
    try {
      const data = await BLOG_CATEGORY_EDIT(idCategory, payload);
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
    }

    return false;
  }

  // ----- Delete Category API -----

  const categoryToggleModel = (showdata: any) => {
    setShowCategoryModel(showdata)
  }

  const categoryDeleteApi = async () => {
    try {
      const data = await BLOG_CATEGORY_DELETE(idCategory);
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
      const data = await BLOG_CATEGORY_STATUS(row.id);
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

  // ----- Category Column Array -----

  const categoryColumn = [
    {
      width: 100,
      headerName: 'Action',
      field: 'action',
      edit: "edit",
      editOnClick: categoryEditOnClickHandler,
      deleted: 'deleted',
      deletedOnClick: categoryDeleteOnClickHandler,
    },
    {
      width: 350,
      value: 'name',
      headerName: 'category',
      field: 'name',
      text: 'text'
    },
    {
      width: 280,
      value: 'slug',
      headerName: 'slug',
      field: 'slug',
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
      SwitchonChange: categoryStatusApi
    },



  ]
  const onSubmit = (data: any) => {
    if (categoryDialogTitle === 'Add') {
      categoryAddApi(data)
    } else {
      categoryEditApi(data)
    }
  }

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader
            title={
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Icon icon="tabler:news" width={20} height={20} />
                Blog
              </Box>
            }
            action={<HelpButton href="https://tcc-web-document.vercel.app/docs/frontend-management/blog" />}
          />
          <CardContent>
            <TabContext value={tabValue}>
              <TabList onChange={handleTabChange} aria-label='nav tabs example' sx={{ mt: 1, mb: 6 }}>
                <Tab
                  value='1'
                  label='Blog'
                  onClick={(e: any) => e.preventDefault()}
                />
                <Tab
                  value='2'
                  label='Blog Category'
                  onClick={(e: any) => e.preventDefault()}
                />
              </TabList>
            </TabContext>
          </CardContent>
          {tabValue === '1' ?
            <>
              <Box sx={{ mt: -4 }}>
                <TCCTableHeader isButton value={searchFilter}
                  onChange={(e: any) => {
                    setSearchFilter(e.target.value)
                    if (e.target.value === "") {
                      getAllApi({
                        ...pagination,
                        current_page: 1,
                        search_text: e.target.value,
                      });
                    }
                  }}
                  toggle={() => {
                    Router.push("/frontend/blog/blog-add")
                  }}
                  ButtonName='Add Blog'
                  permissions={permissions}
                />

              </Box>
              <Box sx={{ width: '100%' }}>
                <TccDataTable
                  isLoading={isLoading}
                  column={column}
                  rows={result}
                  handleSortChanges={handleChangeSortBy}
                  pageSize={parseInt(router.query.per_page_rows as string) || parseInt(pagination.per_page_rows.toString())}
                  rowCount={pagination.total_items}
                  page={(parseInt(router.query.page as string) || pagination.current_page || 1) - 1}
                  onPageChange={handleChangePerPageRows}
                  iconTitle='Blog'
                />
              </Box>
            </>
            :
            <>
              <Typography variant='h6' color='#33303cde' sx={{ mb: 4, display: 'flex', justifyContent: 'left', ml: 6 }} className="MuiCardHeader-title">{`${categoryDialogTitle} Blog Category`}</Typography>
              <form onSubmit={handleSubmit(onSubmit)}>
                <Grid container rowSpacing={1} columnSpacing={{ xs: 1, sm: 2, md: 3 }}>
                  <Grid item xs={4.5} sm={3.5} sx={{ ml: 6 }}>
                    <FormControl fullWidth>
                      <Controller
                        name='categoryName'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }: any) => (
                          <TccInput

                            fullWidth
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
                  <Grid item xs={4.5} sm={3.5} sx={{ ml: 2 }}>
                    <FormControl fullWidth>
                      <Controller
                        name='categorySortOrder'
                        control={control}
                        rules={{ required: true }}
                        render={({ field }: any) => (
                          <TccInput
                            fullWidth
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
                  <Grid item xs={3.5} sm={3.5} sx={{ ml: 3, display: 'flex', alignItems: 'flex-end' }}>
                    <WebButton
                      variant='contained'
                      type="submit"
                      sx={{
                        height: '40px',
                        minWidth: '100px'
                      }}
                    >
                      {categoryDialogTitle === "Add" ? 'SUBMIT' : 'EDIT'}
                    </WebButton>

                    <WebButton
                      variant='contained'
                      type="button"
                      sx={{
                        ml: 3,
                        height: '40px',
                        minWidth: '100px'
                      }}
                      onClick={() => {
                        setCategoryDialogTitle("Add");
                        reset();
                      }}
                    >
                      CANCEL
                    </WebButton>
                  </Grid>

                  <Grid item xs={12} sm={12} sx={{ mt: 3, mb: 3 }}>
                    <TccDataTable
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
        </Card>
      </Grid>

      <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={deleteApi} />
    </Grid >
  )
}

export default Blog

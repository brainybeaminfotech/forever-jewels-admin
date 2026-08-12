// ** MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import CardHeader from '@mui/material/CardHeader'
import { ChangeEvent, useContext, useEffect, useRef, useState } from 'react'
import { Box, Button, Divider } from '@mui/material'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import { ICommonPagination } from 'src/data/interface'
import {
  ADD_ARRIVAL_TAG,
  ARRIVAL_TAG_DELETE,
  ASSIGN_ARRIVAL_TAG,
  DELETE_PRODUCT_API,
  EXPORT_DYNAMIC_PRODUCT,
  EXPORT_VARIANT_PRODUCT,
  FEATURE_STATUS_UPDATE_PRODUCT,
  GET_ALL_PRODUCT_LIST,
  GET_ARRIVAL_TAG,
  MULTI_DELETE_PRODUCT,
  MULTI_UPDATE_STATUS_PRODUCT,
  STATUS_ARRIVAL_TAG,
  STATUS_UPDATE_PRODUCT,
  TRENDING_STATUS_UPDATE_PRODUCT
} from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { appErrors, SEARCH_DELAY_TIME } from 'src/AppConstants'
import { createPagination, exportToExcel } from 'src/utils/sharedFunction'
import DeleteDataModel from 'src/customComponents/delete-model'
import Router, { useRouter } from 'next/router'
import { Icon } from '@iconify/react'
import GetPermissions from 'src/services/GetPermissions'
import WebButton from 'src/componets/Button'
import { getCompanyKey } from 'src/utils/helper'
import { ProductType } from 'src/data/enum'
import { CompanyInfoContext } from 'src/context/company_info'
import NewArrivalDialog from 'src/customComponents/new-arrival-dialog'
import HelpButton from 'src/componets/HelpButton'

const ProductList = () => {

  const router = useRouter()

  //  ---- Constants ---- //
  const companyKey = getCompanyKey();
 
 const { companyInfo } = useContext(CompanyInfoContext)

 const imageURL = companyInfo?.web_setting?.image_base_url;

  let timer: any
  const [searchFilter, setSearchFilter] = useState('')
  const [searchValue, setSearchValue] = useState('')
  const [selectedProduct, setSelectedProduct] = useState<any[]>([])
  const [productList, setProductList] = useState([])
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: '' })
  const [showModel, setShowModel] = useState(false)
  const [open, setOpen] = useState(false)
  const [productId, setProductId] = useState()
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const [isLoading, setIsLoading] = useState(false);
  const [newArrivalDialogOpen, setNewArrivalDialogOpen] = useState(false)
  const [newArrivalDeleteOpen, setNewArrivalDeleteOpen] = useState(false)
  const [allArrivalTag, setAllArrivalTag] = useState<any>()

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const editOnClickHandler = (data: any) => {
    if (Number(data.product_type) === 1) {
      Router.push({ pathname: '/product/all-products/add-products/', query: { id: data.id } })
    } else if (Number(data?.is_choose_setting) === 1 && Number(data?.product_type) === 2) {
      Router.push({ pathname: '/product/all-products/add-choose-settings-product/', query: { id: data.id } })
    } else if (Number(data.product_type) === 2) {
      Router.push({ pathname: '/product/all-products/add-product-variant/', query: { id: data.id } })
    } else {
      Router.push({ pathname: '/product/all-products/add-products/', query: { id: data.id } })
    }
  }

  const viewOnClickHandler = (data: any) => {
    if (Number(data.product_type) === 1) {
      Router.push({ pathname: '/product/all-products/add-products/', query: { id: data.id, action: 'view' } })
    } else if (Number(data?.is_choose_setting) === 1 && Number(data?.product_type) === 2) {
      Router.push({ pathname: '/product/all-products/add-choose-settings-product/', query: { id: data.id, action: 'view' } })
    } else if (Number(data.product_type) === 2) {
      Router.push({ pathname: '/product/all-products/add-product-variant/', query: { id: data.id, action: 'view' } })
    }
  }

  /////////////////// List API ///////////////////

  const getAllProductList = async (mbPagination: ICommonPagination) => {
    setIsLoading(true);
    try {
      const data = await GET_ALL_PRODUCT_LIST(mbPagination)
      if (data.code === 200 || data.code === '200') {

        const allDataList = data?.data?.result?.map((item: any) => ({
          ...item,
          product_tag: item?.product_tag === null ? '0' : "1",
          productType:
            item?.product_type === ProductType?.NormalProduct || item?.product_type === ProductType?.catalogProduct
              ? "Normal Product"
              : (item?.product_type === ProductType?.VariantProduct) && item?.is_choose_setting === ProductType?.WithChooseSettingProduct
                ? "Setting Product"
                : item?.product_type === ProductType?.VariantProduct
                  ? "Variant Product"
                  : ""
        }));

        setProductList(allDataList);

        setPagination(data.data.pagination)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
    finally {
      setIsLoadingNew(false)
    }
    setIsLoading(false);
  }

  const handleChangePerPageRows = (perPageRows: any) => {
    const newPage = perPageRows.page + 1
    const perPageRow = perPageRows.pageSize
    const currentPage = parseInt(router.query.page as string) || pagination.current_page || 1
    const currentPerPage = parseInt(router.query.per_page_rows as string) || pagination.per_page_rows || 50

    if (newPage !== currentPage || perPageRow !== currentPerPage) {
      router.replace({
        pathname: router.pathname,
        query: { ...router.query, page: newPage, per_page_rows: perPageRow }
      }, undefined, { shallow: true })
    }
  }

  const handleChangeSortBy = (orderSort: any) => {
    getAllProductList({
      ...pagination,
      sort_by: orderSort == undefined ? 'id' : orderSort.map((t: any) => t.field),
      order_by: orderSort == undefined ? 'DESC' : orderSort.map((t: any) => t.sort)
    })
  }

 useEffect(() => {
   const timeoutId = setTimeout(() => {
     setSearchValue(searchFilter)
   }, 500)

   return () => clearTimeout(timeoutId)
 }, [searchFilter, 100])

 const searchProducts = async () => {
   if (timer) {
     clearTimeout(timer)
   }

   timer = setTimeout(() => {
     const currentPage = parseInt(router.query.page as string) || pagination.current_page || 1
     if (currentPage !== 1) {
       router.replace(
         {
           pathname: router.pathname,
           query: { ...router.query, page: 1 }
         },
         undefined,
         { shallow: true }
       )
     } else {
       getAllProductList({ ...pagination, current_page: 1, search_text: searchValue })
     }
     setPagination(prev => ({ ...prev, current_page: 1, search_text: searchValue }))
   }, SEARCH_DELAY_TIME)
 }

 useEffect(() => {
   if (searchValue) {
     searchProducts()
   }
 }, [searchValue])

    useEffect(() => {
    const pageFromQuery = parseInt(router.query.page as string) || 1
    const perPageRowsFromQuery = parseInt(router.query.per_page_rows as string) || pagination.per_page_rows || 50

    getAllProductList({ ...pagination, current_page: pageFromQuery, per_page_rows: perPageRowsFromQuery, search_text: searchValue })
    setPagination(prev => ({ ...prev, current_page: pageFromQuery, per_page_rows: perPageRowsFromQuery }))
    // eslint-disable-next-line
  }, [router.query.page, router.query.per_page_rows])


  /////////////////// STATUS API ///////////////////

  const activeStatusDataApi = async (checked: boolean, row: any) => {
    const payload = {
      id_product: row.id,
      is_active: checked ? '1' : '0'
    }
    try {
      const datas = await STATUS_UPDATE_PRODUCT(payload)

      if (datas.code === 200 || datas.code === '200') {
        toast.success('Successfully updated')
        getAllProductList(pagination)

        return true
      } else {
      }
    } catch (error) {
      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  const featureproductStatusDataApi = async (checked: boolean, row: any) => {
    const payload = {
      id_product: row.id,
      is_featured: checked ? '1' : '0'
    }
    try {
      const datas = await FEATURE_STATUS_UPDATE_PRODUCT(payload)

      if (datas.code === 200 || datas.code === '200') {
        toast.success('Successfully updated')
        getAllProductList(pagination)

        return true
      } else {
      }
    } catch (error) {
      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  const trendingproductStatusDataApi = async (checked: boolean, row: any) => {
    const payload = {
      id_product: row.id,
      is_trending: checked ? '1' : '0'
    }
    try {
      const datas = await TRENDING_STATUS_UPDATE_PRODUCT(payload)

      if (datas.code === 200 || datas.code === '200') {
        toast.success('Successfully updated')
        getAllProductList(pagination)

        return true
      } else {
      }
    } catch (error) {
      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  /////////////////// DELETE API ///////////////////

  const deleteOnclickHandler = (data: any) => {
    setProductId(data.id)
    setShowModel(!showModel)
  }

  const deleteProductApi = async () => {
    const payload = {
      id: productId
    }
    try {
      const data = await DELETE_PRODUCT_API(payload)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        setShowModel(!showModel)
        getAllProductList(pagination)
      } else {
        setShowModel(!showModel)
        toast.error(data.message)
      }
    } catch (error: any) {
      setShowModel(!showModel)
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  const deleteMUltiProduct = async () => {
    const payload = {
      product_sku: selectedProduct.map(product => product.sku)
    }
    try {
      const data = await MULTI_DELETE_PRODUCT(payload)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        setOpen(false)
        getAllProductList(pagination)
      } else {
        toast.error(data.message)
      }
    } catch (error) { }
  }

  const updateMultiStatus = async (status: string) => {
    const payload = {
      product_sku: selectedProduct.map(product => product.sku),
      is_active: status
    }
    try {
      const data = await MULTI_UPDATE_STATUS_PRODUCT(payload)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        getAllProductList(pagination)
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  const imagesUploadOnClick = (data: any) => {
    Router.push({ pathname: '/product/image-upload', query: { id: data.id } })
  }

  const handleNewArrivalClick = () => {
    setNewArrivalDialogOpen(true)
  }

  // ********** GET ARRIVAL TAG API ********** //

  const getArrivalTagApi = async () => {
    try {
      const data = await GET_ARRIVAL_TAG()
      if (data.code === 200 || data.code === '200') {
        setAllArrivalTag(data?.data?.[0])
      } else {
        toast.error(data.message)
        return []
      }
    } catch (error) {
      toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      return []
    }
  }

  useEffect(() => {
      getArrivalTagApi()
  }, [])

  // ********** Status Update Handler for Arrival Tag ********** //

  const handleArrivalTagStatusChange = async (id:number, isEnabled: boolean) => {
    const payload = {
      is_active: isEnabled ? '1' : '0'
    }
    try {
      const data = await STATUS_ARRIVAL_TAG(id, payload)
      if (data.code === 200 || data.code === '200') {
        return true
      } else {
        toast.error(data.message)
        return false
      }
    } catch (error) {
      toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      return false
    }
  }

  // ********** Add New Arrival Tag Handler ********** //

  const handleNewArrivalSave = async (payload: any) => {
    setIsLoading(true);

    const payloadAssign = {
      name: payload.name,
      default_duration_days: payload.default_duration_days,
      slug: payload.slug,
    }

    if(allArrivalTag?.id){
      handleArrivalTagStatusChange(allArrivalTag?.id, payload.is_active)
    }

    try {
      const data = await ADD_ARRIVAL_TAG(payloadAssign)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        getAllProductList(pagination)
        setNewArrivalDialogOpen(false)
        getArrivalTagApi()
        return true
      } else {
        toast.error(data.message)
        return false
      }
    } catch (error) {
      toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      return false
    }finally {
      setIsLoading(false);
    }
  }

  // ******* Assign Arrival Tag to Products Handler ******* //
  const handleAssignArrivalTag = async (data:any, row:any) => {
    const payload = {
      product_ids: [row?.id],
      tag_id: allArrivalTag?.id,
      is_active: data ? '1' : '0'
    }
    try {
      const data = await ASSIGN_ARRIVAL_TAG(payload)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        getAllProductList(pagination)
        return true
      }
      else {
        toast.error(data.message)
        return false
      }
    } catch (error) {
      toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      return false
    }
  }

  // ******* Assign Multiple Arrival Tag to Products Handler ******* //
  const handleMultipleAssignArrivalTag = async (data: any) => {
    const payload = {
      product_ids: selectedProduct?.map((product: any) => product?.id),
      tag_id: allArrivalTag?.id,
      is_active: data
    }
    try {
      const data = await ASSIGN_ARRIVAL_TAG(payload)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        getAllProductList(pagination)
        return true
      }
      else {
        toast.error(data.message)
        return false
      }
    } catch (error) {
      toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      return false
    }
  }

  // ******* Delete Arrival Tag Handler ******* //
   const deleteArrivalTag = async () => {
    try {
      const data = await ARRIVAL_TAG_DELETE(allArrivalTag?.id)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        getArrivalTagApi()
        setNewArrivalDeleteOpen(false)
        setNewArrivalDialogOpen(false)
        getAllProductList(pagination)
      } else {
        setNewArrivalDeleteOpen(false)
        setNewArrivalDialogOpen(false)
        toast.error(data.message)
      }
    } catch (error: any) {
      setNewArrivalDeleteOpen(false)
      setNewArrivalDialogOpen(false)
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  const currentpath = router.pathname
  const permissions = GetPermissions(currentpath)

  // ---- Export excel sheet ---- //
  
  const handleDynamicProductExportClick = async () => {
    try {
      const data = await EXPORT_DYNAMIC_PRODUCT();
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
      }else {
        toast.error(data.message);
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
      throw error;
    }
  }

  const handleVariantProductExportClick = async () => {
    try {
      const data = await EXPORT_VARIANT_PRODUCT()
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
      } else {
        toast.error(data.message);
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
      throw error
    }
  }
  
  const column = [
    {
      width: 150,
      value: 'action',
      headerName: 'action',
      field: 'action',
      view: 'view',
      edit: 'edit',
      deleted: 'deleted',
      deletedOnClick: deleteOnclickHandler,
      imageUpload: 'imageUpload',
      imageUploadOnClick: imagesUploadOnClick,
      editOnClick: editOnClickHandler,
      nameAction: permissions,
      viewOnClick: viewOnClickHandler
    },
    {
      width: 100,
      value: 'image_path',
      headerName: 'Image',
      field: 'image_path',
      imageTwo: 'avatars',
    },
    {
      width: 350,
      value: 'name',
      headerName: 'name',
      field: 'name',
      text: 'text'
    },
    {
      width: 150,
      value: 'parent_sku',
      headerName: 'parent sku',
      field: 'parent_sku',
      text: 'text'
    },
    {
      width: 150,
      value: 'sku',
      headerName: 'sku',
      field: 'sku',
      text: 'text'
    },
    {
      width: 150,
      value: 'productType',
      headerName: 'Product Type',
      field: 'product_type',
      text: 'text'
    },
    {
      width: 150,
      value: 'category_name',
      headerName: 'Category Name',
      field: 'category_name',
      text: 'text'
    },
    {
      value: 'pricing_popup',
      headerName: 'Pricing',
      field: 'pricing_popup',
      width: 180,
      sortable: false
    },
    {
      width: 150,
      headerName: 'status',
      field: 'active',
      status: 'status',
      value: 'is_active',
    },
    {
      width: 150,
      value: 'is_active',
      headerName: 'Status',
      field: 'is_active',
      switch: 'switch',
      nameAction: permissions,
      SwitchonChange: activeStatusDataApi
    },
    {
      width: 100,
      value: 'is_trending',
      headerName: companyKey === 'SIGNI' ? 'Is Favorite' : 'Is Trending',
      field: 'is_trending',
      switch: 'switch',
      nameAction: permissions,
      SwitchonChange: trendingproductStatusDataApi
    },
    {
      width: 150,
      value: 'product_tag',
      headerName: 'Arrival Status',
      field: 'product_tag',
      switch: 'switch',
      nameAction: permissions,
      sortable: false,
      disabled: allArrivalTag === undefined || allArrivalTag?.is_active === '0' ? true : false,
      SwitchonChange: handleAssignArrivalTag
    },
  ]

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
         <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
        <CardHeader title="Product List" />

        <Box sx={{ display: 'flex', gap: 2, mr: 4 }}>
              <Box sx={{ ml: 'auto' }}>
                <HelpButton href="https://tcc-web-document.vercel.app/docs/product-managment/product/normal-variant-product" />
              </Box>

          <WebButton
            variant="contained"
            onClick={handleNewArrivalClick}
          >
            Add New Arrival
          </WebButton>
        </Box>
        </Box>
          <Divider />

          <TCCTableHeader
            value={searchFilter}
            isProductButton
            onChange={(e: any) => {
              setSearchFilter(e.target.value)
              if (e.target.value === "") {
                getAllProductList({
                  ...pagination,
                  current_page: 1,
                  search_text: e.target.value,
                });
              }
            }}
            variantProductClick={() => {
              Router.push('/product/all-products/add-product-variant')
            }}
            normalProductClick={() => {
              Router.push('/product/all-products/add-products')
            }}
            chooseSettingsProductClick={() => {
              Router.push('/product/all-products/add-choose-settings-product')
            }}
            onDynamicExportClick={handleDynamicProductExportClick}
            onVariantExportClick={handleVariantProductExportClick}
            permissions={permissions}
          />
          <Box sx={{ width: '100%' }}>
            {selectedProduct.length > 0 && (
              <Box sx={{ display: 'flex', gap: '1rem', alignItems: 'center', mx: 4, mb: 4 }}>
                <WebButton startIcon={<Icon icon='hugeicons:delete-03' style={{ marginRight: '5px', fontSize: '20px' }} />}
                  variant='outlined'
                  size='medium'
                  fontColor='red'
                  onClick={() => {
                    setOpen(true)
                  }}
                  color='error'
                >
                  DELETE
                </WebButton>
                <WebButton
                  variant='outlined'
                  startIcon={<Icon icon='mingcute:switch-fill' style={{ marginRight: '5px', fontSize: '1.5rem' }} />}
                  size='medium'
                  fontColor='black'
                  onClick={() => {
                    updateMultiStatus('1')
                  }}
                  color='primary'
                >
                  Enable
                </WebButton>
                <WebButton
                  variant='outlined'
                  size='medium'
                  onClick={() => {
                    updateMultiStatus('0')
                  }}
                  color='primary'
                  fontColor='black'
                  startIcon={<Icon icon='mingcute:switch-fill' style={{ marginRight: '5px', fontSize: '1.5rem' }} />}
                >
                  Disable
                </WebButton>
                <WebButton
                  variant='outlined'
                  size='medium'
                  onClick={() => {
                    handleMultipleAssignArrivalTag('1')
                  }}
                  color='primary'
                  fontColor='black'
                  disabled={allArrivalTag === undefined || allArrivalTag?.is_active === '0' ? true : false}
                  startIcon={<Icon icon='mingcute:switch-fill' style={{ marginRight: '5px', fontSize: '1.5rem' }} />}
                >
                  Arrival Enable
                </WebButton>
                <WebButton
                  variant='outlined'
                  size='medium'
                  onClick={() => {
                    handleMultipleAssignArrivalTag('0')
                  }}
                  color='primary'
                  fontColor='black'
                  disabled={allArrivalTag === undefined || allArrivalTag?.is_active === '0' ? true : false}
                  startIcon={<Icon icon='mingcute:switch-fill' style={{ marginRight: '5px', fontSize: '1.5rem' }} />}
                >
                  Arrival Disable
                </WebButton>
              </Box>
            )}
            <TccDataTable
              isLoading={isLoadingNew || isLoading}
              column={column}
              rows={productList}
              handleSortChanges={handleChangeSortBy}
              pageSize={parseInt((router.query.per_page_rows as string) || pagination.per_page_rows?.toString() || '50')}
              rowCount={pagination.total_items}
              page={((parseInt(router.query.page as string) || pagination.current_page || 1) - 1)}
              onPageChange={handleChangePerPageRows}
              iconTitle='Product'
              checkboxSelection={true}
              onRowSelect={(data: any) => {
                setSelectedProduct(data)
              }}
            />
          </Box>
        </Card>
      </Grid>
      <NewArrivalDialog
        open={newArrivalDialogOpen}
        arrivalTagData={allArrivalTag ? allArrivalTag : null}
        onClose={() => setNewArrivalDialogOpen(false)}
        selectedProducts={selectedProduct}
        onSave={async (data: any) => { await handleNewArrivalSave(data); }}
        onDelete={async () => {
          if(allArrivalTag?.id){
            setNewArrivalDeleteOpen(true);            
          }
        }}
        loading={isLoading}
      />
      <DeleteDataModel showModel={showModel} toggle={(show: any) => setShowModel(show)} onClick={deleteProductApi} />
      <DeleteDataModel showModel={open} toggle={(show: any) => setOpen(show)} onClick={deleteMUltiProduct} />
      <DeleteDataModel showModel={newArrivalDeleteOpen} toggle={(show: any) => setNewArrivalDeleteOpen(show)} onClick={deleteArrivalTag} />
    </Grid>
  )
}

export default ProductList

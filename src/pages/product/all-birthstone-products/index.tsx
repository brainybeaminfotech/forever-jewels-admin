// ** MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import CardHeader from '@mui/material/CardHeader'
import { ChangeEvent, useEffect, useRef, useState } from 'react'
import { Box, Divider, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import { ICommonPagination } from 'src/data/interface'
import { BIRTHSTONE_BULK_UPLOAD, DELETE_BIRTHSTONE_PRODUCT_API, DELETE_PRODUCT_API, FEATURE_STATUS_UPDATE_BIRTHSTONE_PRODUCT, FEATURE_STATUS_UPDATE_PRODUCT, GET_ALL_BIRTHSTONE_PRODUCTS, GET_ALL_PRODUCT_LIST, SAMPLE_FILE_DOWNLOAD, STATUS_UPDATE_BIRTHSTONE_PRODUCT, STATUS_UPDATE_PRODUCT, TRENDING_STATUS_UPDATE_BIRTHSTONE_PRODUCT, TRENDING_STATUS_UPDATE_PRODUCT } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { appErrors, SEARCH_DELAY_TIME } from 'src/AppConstants'
import { createPagination, exportHeadersToExcel } from 'src/utils/sharedFunction'
import DeleteDataModel from 'src/customComponents/delete-model'
import Router, { useRouter } from 'next/router'
import GetPermissions from 'src/services/GetPermissions'
import { sampleFileType } from 'src/data/enum'
import HelpButton from 'src/componets/HelpButton'
const BirthStoneProductList = () => {

  const router = useRouter()

  let timer: any;
  const [searchFilter, setSearchFilter] = useState('')
  const [checked, setChecked] = useState<boolean>(true)
  const [productList, setProductList] = useState([])
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" })
  const [showModel, setShowModel] = useState(false)
  const [productId, setProductId] = useState()
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const [isLoading, setIsLoading] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [file, setFile] = useState<File>()
  const [loading, setLoading] = useState<boolean>()
  const [bulkErrorMessage, setBulkErrorMessage] = useState([])

  useEffect(() => {
    const pageFromQuery = parseInt(router.query.page as string) || 1
    const perPageRowQuery = parseInt(router.query.per_page_rows as string) || 50
    setPagination((prev: any) => ({ ...prev, current_page: pageFromQuery, per_page_rows: perPageRowQuery }))
    // eslint-disable-next-line
  }, [router.query])


  const editOnClickHandler = (data: any) => {
    Router.push({ pathname: "/product/add-birthstone-products/", query: { id: data.id } })
  }

  const viewOnClickHandler = (data: any) => {
    Router.push({ pathname: "/product/add-birthstone-products/", query: { id: data.id, action: "view" } })
  }

  /////////////////// List API ///////////////////

  const getAllProductList = async (mbPagination: ICommonPagination) => {
    setIsLoading(true);
    try {
      const data = await GET_ALL_BIRTHSTONE_PRODUCTS(mbPagination);
      if (data.code === 200 || data.code === "200") {
        setProductList(data.data.result);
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
    setIsLoading(false);
  }

  const handleChangePerPageRows = (perPageRows: any) => {
    const newPage = perPageRows.page + 1
    const perPageRow = perPageRows.pageSize
    router.replace({
      pathname: router.pathname,
      query: { ...router.query, page: newPage, per_page_rows: perPageRow }
    }, undefined, { shallow: true })
    getAllProductList({ ...pagination, per_page_rows: perPageRow, current_page: newPage })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getAllProductList({
      ...pagination,
      sort_by: orderSort == undefined ? 'id' : orderSort.map((t: any) => t.field),
      order_by: orderSort == undefined ? 'DESC' : orderSort.map((t: any) => t.sort)
    })
  }
  const searchBusinessUser = async () => {
    if (timer) {
      clearTimeout(timer);
    }

    timer = setTimeout(() => {
      getAllProductList({ ...pagination, current_page: 1, search_text: searchFilter });
    }, SEARCH_DELAY_TIME);
  }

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
  }, [searchFilter])

  /////////////////// STATUS API ///////////////////

  const activeStatusDataApi = async (checked: boolean, row: any) => {
    const payload = {
      "id_product": row.id,
      "is_active": checked ? '1' : '0',
    }
    try {
      const datas = await STATUS_UPDATE_BIRTHSTONE_PRODUCT(payload)

      if (datas.code === 200 || datas.code === "200") {
        toast.success("Successfully updated")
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
      "id_product": row.id,
      "is_featured": checked ? '1' : '0',
    }
    try {
      const datas = await FEATURE_STATUS_UPDATE_BIRTHSTONE_PRODUCT(payload)

      if (datas.code === 200 || datas.code === "200") {
        toast.success("Successfully updated")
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
      "id_product": row.id,
      "is_trending": checked ? '1' : '0',
    }
    try {
      const datas = await TRENDING_STATUS_UPDATE_BIRTHSTONE_PRODUCT(payload)

      if (datas.code === 200 || datas.code === "200") {
        toast.success("Successfully updated")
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
      "id": productId
    }
    try {
      const data = await DELETE_BIRTHSTONE_PRODUCT_API(payload);
      if (data.code === 200 || data.code === "200") {
        getAllProductList(pagination)
        toast.success(data.message);
        setShowModel(!showModel)
      } else {
        toast.error(data.message)
      }
    } catch (error) {

    }
  }

  //   ************* BULK UPLOAD API *************

  const bulkUploadApi = async () => {
    const formData: any = new FormData()
    formData.append("config_csv", file || "")

    try {
      setLoading(true)
      const data = await BIRTHSTONE_BULK_UPLOAD(formData);
      if (data.code === 200 || data.code === "200") {
        toast.success(data?.message);
        getAllProductList(pagination)
        setFile(undefined)
        setBulkErrorMessage([])
      } else {
        toast.error(data?.message);
        setFile(undefined)
        
        return toast.error(data?.data?.map((t: any) => t?.error_message));
      }
    } catch (e: any) {
      setLoading(false)
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
      setFile(undefined)
      setBulkErrorMessage(e?.data?.data)
    }
    setLoading(false)

    return false;
  }

  // ************* SAMPLE FILE DOWNLOAD  *****************
  const onButtonClick = async () => {
    try {
      const response = await SAMPLE_FILE_DOWNLOAD(sampleFileType?.BirthStoneProduct);

      if (!response || (response.code !== 200 && response.code !== '200')) {
        throw new Error("Failed to fetch the file");
      }

      const headers = await response.data;

      if (Array.isArray(headers) && headers.length > 0) {
        exportHeadersToExcel(headers, "Sample_birthstone_product_file");
      } else {
        throw new Error("Invalid or empty headers");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to download sample file");
    }
  };

  const currentpath = router.pathname

  const permissions = GetPermissions(currentpath)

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
      editOnClick: editOnClickHandler,
      nameAction: permissions,
      viewOnClick: viewOnClickHandler,
    },
    {
      width: 100,
      value: 'image_path',
      headerName: 'Image',
      field: 'image_path',
      avatars: 'avatars',
    },
    {
      width: 450,
      value: 'name',
      headerName: 'name',
      field: 'name',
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
      value: 'category_name',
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
      value: "is_active",
      headerName: 'Status',
      field: 'is_active',
      switch: 'switch',
      nameAction: permissions,
      SwitchonChange: activeStatusDataApi
    },

  ]

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
        <Grid container spacing={4}>
  <Grid item xs={12}>
    <CardHeader
      title="Product List"
      action={
        <HelpButton href="https://tcc-web-document.vercel.app/docs/product-managment/product/Birthstone-Product" />
      }
    />
  </Grid>
</Grid>
          <Divider />

          {bulkErrorMessage != null && bulkErrorMessage.length > 0 ?
            <Grid item xs={12} sm={12} mt={2}>
              <TableContainer component={Paper} sx={{ maxHeight: 350 }}>
                <Table stickyHeader aria-label='sticky table'>
                  <TableHead>
                    <TableRow>
                      <TableCell align='center'>Product Details.</TableCell>
                      <TableCell align='center'>Error Message</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {bulkErrorMessage && bulkErrorMessage.map((t: any, index: any) =>
                      <TableRow key={"ERR_" + index}>
                        <TableCell align='center' >
                          {t?.row_id && `Row Id :  ${t?.row_id}`}
                          {t?.product_name && `Product Name :  ${t?.product_name}`}
                          {t?.style_no && ` Style No :  ${t?.style_no}`}
                        </TableCell>
                        <TableCell align='center' >
                          {t.error_message}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Grid>
            : <></>}

          <TCCTableHeader value={searchFilter}
            addButtonAndBulkUpload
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
            toggle={() => {
              Router.push("/product/add-birthstone-products")
            }}
            permissions={permissions}
            ButtonName='Add Birthstone Product'
            fileDownload={onButtonClick}
            uploadFileName={file?.name}
            onChangeUpload={(event: any) => setFile(event.target.files[0])}
            uploadOnClick={bulkUploadApi}
             loading={loading}
          />
          <Box sx={{ width: '100%' }}>
            <TccDataTable
              isLoading={isLoadingNew || isLoading}
              column={column}
              rows={productList}
              handleSortChanges={handleChangeSortBy}
              pageSize={parseInt(router.query.per_page_rows as string) || parseInt(pagination.per_page_rows.toString())}
              rowCount={pagination.total_items}
              page={(parseInt(router.query.page as string) || pagination.current_page) - 1}
              onPageChange={handleChangePerPageRows}
              iconTitle='Product'
            />
          </Box>
        </Card>
      </Grid>
      <DeleteDataModel showModel={showModel} toggle={(show: any) => setShowModel(show)} onClick={deleteProductApi} />

    </Grid>
  )
}

export default BirthStoneProductList

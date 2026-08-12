// ** MUI Imports
import { Divider, CardHeader, Grid, Card, TableContainer, Paper, Table, TableHead, TableRow, TableCell, TableBody } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import Box from '@mui/material/Box'
import { appErrors, configProductPath, SEARCH_DELAY_TIME } from 'src/AppConstants'
import { createPagination, exportHeadersToExcel } from 'src/utils/sharedFunction'
import { toast } from 'react-hot-toast'
import { ICommonPagination } from 'src/data/interface'
import DeleteDataModel from 'src/customComponents/delete-model'
import { BULK_EDIT_ETERNITY_BAND_PRODUCT, CONFIG_PRODUCT, CONFIG_PRODUCT_DELETE, ETERNITY_CONFIG_PRODUCT, EXPORT_ETERNITY_BAND_CONFIG_PRODUCT, GET_ALL_ETERNITY_BAND_PRODUCT, SAMPLE_FILE_DOWNLOAD } from 'src/services/AdminServices'
import Router from 'next/router'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import { getWebSetting } from 'src/utils/helper'
import HelpButton from 'src/componets/HelpButton'


const EternityBandConfigurator = () => {

  // ---- Constants ----
  const webSetting = getWebSetting();
  const router = useRouter()
  let timer: any;
  const [searchFilter, setSearchFilter] = useState()
  const [drawerAction, setDrawerAction] = useState(false)
  const [id, setId] = useState('')
  const [file, setFile] = useState<File>()
  const [bulkEditFile, setBulkEditFile] = useState<File>()
  const [bulkEditLoading, setBulkEditLoading] = useState<boolean>()
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" })
  const [result, setResult] = useState([])
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [showModel, setShowModel] = useState(false);
  const [bulkErrorMessage, setBulkErrorMessage] = useState([])
  const [loading, setLoading] = useState<boolean>()
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const karatData = webSetting?.metal_karat_value
  const toggleAddConfigutorDrawer = () => setDrawerAction(!drawerAction)

  const viewOnClickHandler = (data: any) => {
    Router.push({ pathname: "/product/eternity-band-cofigurator-detail", query: { id: data?.id } })
  }

  /* demo file download */

  // const URL = `${configProductPath}`

  // const onButtonClick = () => {
  //   fetch(URL).then(response => {
  //     response.blob().then(blob => {
  //       const fileURL = window.URL.createObjectURL(blob);
  //       const alink = document.createElement('a');
  //       alink.href = fileURL;
  //       alink.download = 'CONFIG_PRODUCT_BULK_UPLOAD.xlsx';
  //       alink.click();
  //     })
  //   })
  // }

  const type = 'ETERNITY_BAND_CONFIGURATOR'
  const onButtonClick = async () => {
    try {
      const response = await SAMPLE_FILE_DOWNLOAD(type);

      if (!response || (response.code !== 200 && response.code !== '200')) {
        throw new Error("Failed to fetch the file");
      }

      const headers = await response.data;

      if (Array.isArray(headers) && headers.length > 0) {
        exportHeadersToExcel(headers, "sample_eternity_band_configurator");
      } else {
        throw new Error("Invalid or empty headers");
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to download sample file");
    }
  };

  const deleteOnClickHandler = async (data: any) => {
    setId(data.id)
    setShowModel(!showModel)
  }

  ///////////////////// GET API ///////////////////////

  const getAllApi = async (mbPagination: ICommonPagination) => {
    setIsLoadingNew(true);

    try {
      const data = await GET_ALL_ETERNITY_BAND_PRODUCT(mbPagination);

      if (data?.code === 200 || data?.code === "200") {
        setPagination(data?.data?.pagination);

        const productList = data?.data?.productList || [];

        const productData = productList?.map((item: any) => ({
          id: item?.id,
          product_title: item?.product_title?.replace("ct", `${karatData}`) || '',
          sku: item.sku,
          center_Diamond_shape: item?.diamond_shape_name,
          center_diamond_carat: item?.diamond_carat_size,
          center_diamond_clarity: item?.diamond_clarity_value,
          center_diamond_color: item?.diamond_color_name,
          center_diamond_cut: item?.diamond_cut_value
        }));

        setResult(productData);
      } else {
        toast.error(data?.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
      console.error("Error fetching eternity band configurator data:", e);
    } finally {
      setIsLoadingNew(false);
    }

    return false;
  };

  // useEffect(() => {
  //   const pageFromQuery = parseInt(router.query.page as string) || 1
  //   const perPageRowQuery = parseInt(router.query.per_page_rows as string) || 50
  //   getAllApi({ ...pagination, current_page: pageFromQuery, per_page_rows: perPageRowQuery })
  //   setPagination(prev => ({ ...prev, current_page: pageFromQuery, per_page_rows: perPageRowQuery }))
  //   // eslint-disable-next-line
  // }, [router.query])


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

    if(searchFilter){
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

  /////////////////////// BULK UPLOAD API ///////////////////////

  const bulkUploadApi = async () => {
    const formData: any = new FormData()
    formData.append("config_csv", file || "")

    try {
      setLoading(true)
      const data = await ETERNITY_CONFIG_PRODUCT(formData);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        getAllApi(pagination)
        setFile(undefined)
        setBulkErrorMessage([])
      } else {
        toast.error(data.message);
        setFile(undefined)

        return toast.error(data.data.map((t: any) => t.error_message));
      }
    } catch (e: any) {
      setLoading(false)
      setFile(undefined)
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
      setBulkErrorMessage(e?.data?.data)
    }
    setLoading(false)

    return false;
  }

  /////////////////////// BULK EDIT API ///////////////////////

  const bulkEditUploadHandler = (event: any) => {
    const selectedFile = event.target.files[0]
    if (!selectedFile) return
    setBulkEditFile(selectedFile)
  }

  const bulkEditApplyApi = async () => {
    if (!bulkEditFile) return
    const formData: any = new FormData()
    formData.append("config_csv", bulkEditFile)
    try {
      setBulkEditLoading(true)
      const data = await BULK_EDIT_ETERNITY_BAND_PRODUCT(formData);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        getAllApi(pagination)
        setBulkEditFile(undefined)
        setBulkErrorMessage([])
      } else {
        toast.error(data?.message);
        setBulkEditFile(undefined)
        return toast.error(data?.data?.map((t: any) => t?.error_message));
      }
    } catch (e: any) {
      setBulkEditLoading(false)
      setBulkEditFile(undefined)
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
      setBulkErrorMessage(e?.data?.data)
    }
    setBulkEditLoading(false)

    return false;
  }

  const applyChangesHandler = () => {
    if (bulkEditFile) {
      bulkEditApplyApi()
    } else {
      bulkUploadApi()
    }
  }

    // ******* EXPORT API ******* //

  const allProductExportHandler = async () => {
    try {
      const data = await EXPORT_ETERNITY_BAND_CONFIG_PRODUCT()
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

  /////////////////////// DELETE API ///////////////////////

  const toggleModel = (showdata: any) => {
    setShowModel(showdata)
  }

  const deleteApi = async () => {
    const payload = {
      "id_product": parseInt(id),
    };

    try {
      const data = await CONFIG_PRODUCT_DELETE(payload);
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
  const currentpath = router.pathname

  const permissions = GetPermissions(currentpath)
  const column = [
    {
      width: 100,

      headerName: 'Action',
      field: 'action',
      view: 'view',
      viewOnClick: viewOnClickHandler,
      nameAction: permissions,
      deleted: 'deleted',
      deletedOnClick: deleteOnClickHandler,
    },
    {
      width: 180,

      value: 'product_title',
      headerName: 'Product Name',
      field: 'product_title',
      text: 'text'
    },
    {
      width: 180,

      value: 'sku',
      headerName: 'Product SKU',
      field: 'sku',
      text: 'text'
    },
    {
      width: 100,

      value: 'center_Diamond_shape',
      headerName: 'Diamond Shape',
      field: 'diamond_shape_name',
      text: 'text'
    },
    {
      width: 100,

      value: 'center_diamond_carat',
      headerName: 'Diamond Carat',
      field: 'diamond_carat_size',
      text: 'text'
    },
    {
      width: 100,

      value: 'center_diamond_color',
      headerName: 'Diamond Color',
      field: 'diamond_color_name',
      text: 'text'
    },
    {
      width: 100,

      value: 'center_diamond_clarity',
      headerName: 'Diamond Clarity',
      field: 'diamond_clarity_value',
      text: 'text'
    },
    {
      width: 100,

      value: 'center_diamond_cut',
      headerName: 'Diamond Cut',
      field: 'diamond_cut_value',
      text: 'text'

    },



  ]

  return (
    <Grid container spacing={6}>
      {bulkErrorMessage != null && bulkErrorMessage.length > 0 ?
        <Grid item xs={12} sm={12}>
          <TableContainer component={Paper} sx={{ maxHeight: 350 }}>
            <Table stickyHeader aria-label='sticky table'>
              <TableHead>
                <TableRow>
                  <TableCell align='center'>Row Id / Product Style No.</TableCell>
                  <TableCell align='center'>Error Message</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {bulkErrorMessage && bulkErrorMessage.map((t: any, index: any) =>
                  <TableRow key={"ERR_" + index}>
                    <TableCell align='center' >
                      {t?.row_id && `Row Id :  ${t?.row_id}`}
                      {t?.head_no && `Head No :  ${t?.head_no}`}
                      {t?.shank_no && `Shank No :  ${t?.shank_no}`}
                      {t?.band_no && `Band No:  ${t?.band_no}`}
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
      <Grid item xs={12}>
        <Card>
          <CardHeader title='Eternity Band Configurator Product' action={
              <HelpButton href="https://tcc-web-document.vercel.app/docs/product-managment/product/Eternity-configurators" />
            }></CardHeader>
          <Divider />
          <Box>
            <TCCTableHeader configButton value={searchFilter}
              fileDownload={onButtonClick}
              uploadFileName={file?.name}
              onChange={(e: any) => {
                setSearchFilter(e.target.value)
                if(e.target.value === ""){
                  getAllApi({
                    ...pagination,
                    current_page: 1,
                    search_text: e.target.value,
                  });
                }
              }}
              onChangeUpload={(event: any) => setFile(event.target.files[0])}
              uploadOnClick={applyChangesHandler}
              loading={bulkEditFile ? bulkEditLoading : loading}
              permission={permissions}
              onBulkEditUpload={bulkEditUploadHandler}
              bulkEditFileName={bulkEditFile?.name}
              productExportButton={true}
              productExport={allProductExportHandler}
            />
          </Box>
          <Box sx={{ width: '100%' }}>
            <TccDataTable
              isLoading={isLoadingNew}
              column={column}
              rows={result}
              handleSortChanges={handleChangeSortBy}
              pageSize={parseInt(router.query.per_page_rows as string) || parseInt(pagination.per_page_rows.toString())}
              rowCount={pagination.total_items}
              page={(parseInt(router.query.page as string) || pagination.current_page || 1) - 1}
              onPageChange={handleChangePerPageRows}
              iconTitle='Configutor'
            />
          </Box>
        </Card>
      </Grid>
      <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={deleteApi} />
    </Grid>
  )
}

export default EternityBandConfigurator;

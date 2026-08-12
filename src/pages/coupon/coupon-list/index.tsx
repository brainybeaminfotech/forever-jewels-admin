// ** MUI Imports
import { Divider, CardHeader, Grid, Card } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import Box from '@mui/material/Box'
import { appErrors, SEARCH_DELAY_TIME } from 'src/AppConstants'
import { createPagination } from 'src/utils/sharedFunction'
import { DELETE_COUPON, GET_ALL_COUPON, STATUS_COUPON } from 'src/services/AdminServices'
import { toast } from 'react-hot-toast'
import { ICommonPagination } from 'src/data/interface'
import DeleteDataModel from 'src/customComponents/delete-model'
import Router from 'next/router'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
const CouponList = () => {

  const discountType = [
    { title: 'Fixed Amount Discount', id: 1 },
    { title: 'Percentage Discount', id: 2 },
  ]

  let timer: any;
  const [searchFilter, setSearchFilter] = useState()
  const [id, setId] = useState('');
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" })
  const [result, setResult] = useState([])
  const [showModel, setShowModel] = useState(false);
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const router = useRouter()

  // ** EDIT ONCLICK HANDLER
  const editOnClickHandler = async (data: any) => {
    Router.push({ pathname: "/coupon/coupon-detail/", query: { id: data.id } })

  }

  useEffect(() => {
    const pageFromQuery = parseInt(router.query.page as string) || 1
    const perPageRowQuery = parseInt(router.query.per_page_rows as string) || 50
    setPagination(prev => ({ ...prev, current_page: pageFromQuery, per_page_rows: perPageRowQuery }))
    // eslint-disable-next-line
  }, [router.query])

  // ** DELETE ONCLICK HANDLER
  const deleteOnClickHandler = async (data: any) => {
    setId(data.id)
    setShowModel(!showModel)
  }

  // **  GET API CALL
  const getAllApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await GET_ALL_COUPON(mbPagination);
      if (data.code === 200 || data.code === "200") {
        setPagination(data.data.pagination)
        const finalData: any = []
        data.data.result.map((value: any, index: any) => {
          const data: any = {
            id: value.id, user_id: value?.user_id, coupon_code: value?.coupon_code,
            created_user_name: value?.created_user_name, description: value?.description,
            discount_amount: value?.discount_amount ? value?.discount_amount : value?.percentage_off, discount_type: value?.discount_type === "fixed_amount_discount" ? discountType[0]?.title : discountType[1]?.title,
            duration: value?.duration, end_date: value.end_date, is_active: value?.is_active, max_total_amount: value?.max_total_amount,
            maximum_discount_amount: value?.maximum_discount_amount, min_total_amount: value?.min_total_amount,
            name: value?.name, percentage_off: value?.percentage_off,
            start_date: value?.start_date, usage_limit: value?.usage_limit, user_limits: value?.user_limits,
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
      setIsLoadingNew(false)
    }

    return false;
  }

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

  // **  STATUS API
  const statusApi = async (checked: boolean, row: any) => {
    try {
      const datas = await STATUS_COUPON(row.id)
      if (datas.code === 200 || datas.code === "200") {
        toast.success("Successfully updated")
        getAllApi(pagination)

        return true
      } else {
        return toast.error(datas.message)
      }
    } catch (error) {
      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  // ** DELETE API CALL
  const toggleModel = (showdata: any) => {
    setShowModel(showdata)
  }

  const deleteApi = async () => {
    try {
      const data = await DELETE_COUPON(id);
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

  // ** TABLE DATA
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
      width: 150,
      value: 'name',
      headerName: 'Name',
      field: 'name',
      text: 'text'
    },
    {
      width: 150,
      value: 'coupon_code',
      headerName: 'Coupon Code',
      field: 'coupon_code',
      text: 'text'
    },
    {
      width: 100,
      value: 'discount_amount',
      headerName: 'Discount',
      field: 'discount_amount',
      text: 'text'
    },
    {
      width: 150,
      value: 'discount_type',
      headerName: 'Discount Type',
      field: 'discount_type',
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
      value: 'is_active',
      headerName: 'Status',
      field: 'is_active',
      switch: 'switch',
      nameAction: permissions,
      SwitchonChange: statusApi
    },

  ]

  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='Coupon'></CardHeader>
          <Divider />
          <Box>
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
                Router.push("/coupon/coupon-detail")
              }}
              permissions={permissions}
              ButtonName='Add Coupon'
            />

          </Box>
          <Box sx={{ width: '100%' }}>
            <TccDataTable
              isLoading={isLoadingNew}
              column={column}
              rows={result}
              handleSortChanges={handleChangeSortBy}
              pageSize={parseInt(pagination.per_page_rows.toString())}
              rowCount={pagination.total_items}
              page={pagination.current_page - 1}
              onPageChange={handleChangePerPageRows}
              iconTitle='Coupon'
            />
          </Box>
        </Card>
      </Grid>

      <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={deleteApi} />
    </Grid>
  )
}

export default CouponList

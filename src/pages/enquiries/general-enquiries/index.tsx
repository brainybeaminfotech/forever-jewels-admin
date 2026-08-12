// ** MUI Imports
import { CardContent, Divider, CardHeader, Grid, Card, Drawer, Button, Typography } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import Box from '@mui/material/Box'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { NextResponse } from 'next/dist/server/web/spec-extension/response'
import Router from 'next/router'
import { ICommonPagination } from 'src/data/interface'
import { createPagination } from 'src/utils/sharedFunction'
import { toast } from 'react-hot-toast'
import { SEARCH_DELAY_TIME, appErrors } from 'src/AppConstants'
import { GET_ALL_GENERAL_ENQUIRIES } from 'src/services/AdminServices'
import { string } from 'yup'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import Enquiries from 'src/componets/Icons/Enquires'
import { getCompanyKey } from 'src/utils/helper'
import HelpButton from 'src/componets/HelpButton'
const GeneralEnquirie = () => {

  //  ---- Constants ---- //
  const companyKey = getCompanyKey();

  let timer: any;
  const [searchFilter, setSearchFilter] = useState()
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" })
  const [pageSize, setPageSize] = useState(10)
  const [result, setResult] = useState([])
  const [enquiriedata, setEnquirieData] = useState({ first_name: '', last_name: '', email: '', phone_number: 0, message: '' })
  const [viewDrawerAction, setViewDrawerAction] = useState(false)
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const toggleViewDrawer = () => setViewDrawerAction(!viewDrawerAction)

  const viewOnClickHandler = (data: any) => {
    toggleViewDrawer()
    setEnquirieData(data)
  }


  /////////////////////// GET API ///////////////////////

  const getAllApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await GET_ALL_GENERAL_ENQUIRIES(mbPagination);
      if (data.code === 200 || data.code === "200") {
        setPagination(data.data.pagination)
        setResult(data.data.result)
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
    getAllApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleOnPageChange = (page: number) => {
    getAllApi({ ...pagination, current_page: page + 1 })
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

  const router = useRouter()
  const currentpath = router.pathname

  const permissions = GetPermissions(currentpath)
  const column = [
    {
      width: 100,
      value: 'action',
      headerName: 'action',
      field: 'action',
      view: 'view',
      viewOnClick: viewOnClickHandler,
      nameAction: permissions

    },
    {
      width: 150,
      value: 'first_name',
      headerName: 'name',
      field: 'first_name',
      text: 'text'
    },
    {
      width: 250,
      value: 'email',
      headerName: 'email',
      field: 'email',
      email: 'text'
    },
    {
      width: 150,
      value: 'phone_number',
      headerName: 'Phone Number',
      field: 'phone_number',
      text: 'text',
    },
    {
      width: 150,
      value: 'created_date',
      headerName: 'date',
      field: 'date',
      date: 'date'
    },
    {
      width: 150,
      value: 'message',
      headerName: 'Inquiries',
      field: 'message',
      text: 'text'
    },

  ]
  const columnTwo = [
    {
      width: 200,
      value: 'first_name',
      headerName: 'name',
      field: 'first_name',
      text: 'text'
    },
    {
      width: 300,
      value: 'email',
      headerName: 'email',
      field: 'email',
      email: 'text'
    },
    {
      width: 150,
      value: 'created_date',
      headerName: 'date',
      field: 'date',
      date: 'date'
    },
    {
      width: 350,
      value: 'message',
      headerName: 'Inquiries',
      field: 'message',
      text: 'text'
    },
    {
      width: 100,
      value: 'action',
      headerName: 'action',
      field: 'action',
      view: 'view',
      viewOnClick: viewOnClickHandler,
      nameAction: permissions

    },
  ]

  return (
    <Grid container spacing={0}>
      
      <Grid item xs={12}>
      <CardHeader
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Enquiries />
            <span>General Enquiries</span>
          </Box>
        }
        action={
          <HelpButton href="https://tcc-web-document.vercel.app/docs/enquiry-management/general-enquiries" />

        }
      />
        <Card>
          <TCCTableHeader value={searchFilter}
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
          />
          <Box sx={{ width: '100%' }}>
            <TccDataTable
              isLoading={isLoadingNew}
              column={companyKey === "SIGNI" ? columnTwo : column}
              rows={result}
              handleSortChanges={handleChangeSortBy}
              pageSize={parseInt(pagination.per_page_rows.toString())}
              rowCount={pagination.total_items}
              page={pagination.current_page - 1}
              onPageChange={handleChangePerPageRows}
            />
          </Box>
        </Card>
      </Grid>
      <Drawer
        open={viewDrawerAction}
        anchor='right'
        variant='temporary'
        onClose={toggleViewDrawer}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: '60%' } } }}
      >
        <DrawerHeader
          title='View Enquiries'
          onClick={toggleViewDrawer}
        />
        <Divider sx={{ my: '0 !important', mx: 6 }} />
        <CardContent sx={{ pb: 4 }}>
          <Typography variant='body2' sx={{ color: 'text.disabled', textTransform: 'uppercase' }}>
            Details
          </Typography>
          <Box sx={{ pt: 4 }}>

            <Box sx={{ display: 'flex', mb: 3 }}>
              <Typography sx={{ mr: 2, fontWeight: 500 }}>Name:</Typography>
              <Typography sx={{ color: 'text.secondary' }}>{enquiriedata.first_name}</Typography>
            </Box>
            <Box sx={{ display: 'flex', mb: 3 }}>
              <Typography sx={{ mr: 2, fontWeight: 500 }}>Email:</Typography>
              <Typography sx={{ color: 'text.secondary' }}>{enquiriedata.email}</Typography>
            </Box>

            <Box sx={{ display: 'flex', mb: 3 }}>
              <Typography sx={{ mr: 2, fontWeight: 500 }}>Enquiries:</Typography>
              <Typography sx={{ color: 'text.secondary' }}>{enquiriedata.message}</Typography>
            </Box>

          </Box>
        </CardContent>
      </Drawer>
    </Grid>
  )
}

export default GeneralEnquirie

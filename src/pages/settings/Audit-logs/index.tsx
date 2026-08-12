import { Box, Card, CardContent, CardHeader, Grid } from '@mui/material'
import React, { useState } from 'react'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import { GET_AUDIT_LOG } from 'src/services/AdminServices'
import TccDataTable from 'src/customComponents/data-table/table'
import { createPagination } from 'src/utils/sharedFunction'
import { ICommonAuditlogPagination } from 'src/data/interface'
import moment from 'moment'
import WebButton from 'src/componets/Button'
import AuditLog from 'src/componets/Icons/Auditlog'
import CustomDatePickerSingle from 'src/customComponents/Form-Elements/single-date-picker'
import HelpButton from 'src/componets/HelpButton'

const Index = () => {
  let timer: any;
  const [startDate, setStartDate] = useState<Date | null>(new Date());
  const [endDate, setEndDate] = useState<Date | null>(new Date());
  const [openPicker, setOpenPicker] = useState<'start' | 'end' | null>(null);
  const [result, setResult] = useState([])
  const [pagination, setPagination] = useState({ ...createPagination(), order_status: 0 })
  const [searchFilter, setSearchFilter] = useState('')
  const oldJson = result?.map((value: any) => value?.old_value_json)
  const [isLoadingNew, setIsLoadingNew] = useState(true)

  const column = [
    {
      value: 'activity_type',
      headerName: 'Activity Type',
      field: 'activity_type',
      width: 180,
    },
    {
      value: 'log_type',
      headerName: 'Resource Affected',
      field: 'log_type',
      width: 300,
    },
    {
      value: 'User',
      headerName: 'User',
      field: 'User',
      audit_user: "audit_user",
      width: 250,
    },
    {
      value: 'created_date',
      headerName: 'Time Stamp',
      field: 'created_date',
      timestamp: 'timestamp',
      width: 230,
      sortable: false
    },
    {
      value: 'change_logs',
      headerName: 'Change Logs',
      field: 'change_logs',
      width: 180,
      sortable: false
    },
  ]

  const handleChangePerPageRows = (perPageRows: any) => {
    GetAuditLogApit({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1, start_date: (moment(startDate).format('ddd MMM DD YYYY')), end_date: (moment(endDate).format('ddd MMM DD YYYY')) })
  }

  const GetAuditLogApit = async (mbPagination: ICommonAuditlogPagination) => {
    try {
      const response = await GET_AUDIT_LOG(mbPagination)
      if (response?.code === 200 || response?.code === '200') {
        const data = response?.data
        setPagination(data?.pagination)

        setResult(data?.rawResult)
      }
    } catch (error) {
    }
    finally {
      setIsLoadingNew(false)
    }
  }

  const searchAuditLogbyDate = () => {
    GetAuditLogApit({ ...pagination, start_date: (moment(startDate).format('ddd MMM DD YYYY')), end_date: (moment(endDate).format('ddd MMM DD YYYY')), search_text: searchFilter });
  }


  const ClearDates = () => {
    setStartDate(null)
    setEndDate(null)
    GetAuditLogApit(pagination)
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <CardHeader
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <AuditLog />
            <span>Audit Logs</span>
          </Box>
        }
        action={<HelpButton href="https://tcc-web-document.vercel.app/docs/settings/audit-log" />}
      />
      <Grid container spacing={6}>
        <Grid item xs={12}>
          <Card>

            <CardContent>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4
                }}
              >
                <Box sx={{ display: 'inline-flex', flexDirection: 'column' }}>
                  <InputFieldWrapper label="Start Date">
                    <CustomDatePickerSingle
                      value={startDate}
                      onChange={setStartDate}
                      open={openPicker === 'start'}
                      onOpen={() => setOpenPicker('start')}
                      onClose={() => setOpenPicker(null)}
                    />
                  </InputFieldWrapper>
                </Box>

                <Box sx={{ display: 'inline-flex', flexDirection: 'column' }}>
                  <InputFieldWrapper label="End Date">
                    <CustomDatePickerSingle
                      value={endDate}
                      onChange={setEndDate}
                      open={openPicker === 'end'}
                      onOpen={() => setOpenPicker('end')}
                      onClose={() => setOpenPicker(null)}
                    />
                  </InputFieldWrapper>
                </Box>

                <WebButton fontColor='black' variant="outlined" sx={{ height: 38, mt: 5 }} onClick={searchAuditLogbyDate}>
                  Search
                </WebButton>
                <WebButton fontColor='black' variant="outlined" sx={{ height: 38, mt: 5 }} onClick={ClearDates}>
                  Clear Dates
                </WebButton>
              </Box>
            </CardContent>
            <Box sx={{ width: '100%' }}>
              <TccDataTable
                isLoading={isLoadingNew}
                column={column}
                rows={result}
                rowCount={pagination.total_items}
                pageSize={parseInt(pagination.per_page_rows.toString())}
                page={pagination.current_page - 1}
                onPageChange={handleChangePerPageRows}
              />
            </Box>
          </Card>
        </Grid>
      </Grid>
    </LocalizationProvider>
  )
}

export default Index

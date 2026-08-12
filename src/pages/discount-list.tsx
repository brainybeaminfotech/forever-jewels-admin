import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import TccDataTable from 'src/customComponents/data-table/table'
import { GET_ALL_OFFER_AND_DISCOUNT } from 'src/services/AdminServices'
import { DELETE_OFFER_AND_DISCOUNT } from 'src/services/AdminServices'
import DeleteDataModel from 'src/customComponents/delete-model'
import { ICommonPagination } from 'src/data/interface'
import { createPagination } from 'src/utils/sharedFunction'
import moment from 'moment'
import { useUTCToLocal } from 'src/AppConstants'
import HelpButton from 'src/componets/HelpButton'

export default function DiscountListPage() {
  const router = useRouter()

  // State for API data and loading
  const [discounts, setDiscounts] = useState<any>([])
  const [loading, setLoading] = useState(false)
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: '' })
  const [page, setPage] = useState(1)
  const rowsPerPage = 10
  const [rowCount, setRowCount] = useState(0)
  const [showDeletePopup, setShowDeletePopup] = useState(false)
  const [deleteId, setDeleteId] = useState<string | number | null>(null)

  // Fetch discounts from API
  const fetchDiscounts = async (mbPagination: ICommonPagination) => {
    setLoading(true)
    try {
      const data = await GET_ALL_OFFER_AND_DISCOUNT(mbPagination)
      setPagination(data?.data?.pagination)

      const normalized = (data?.data?.result || []).map((item: any, idx: number) => {
        const [hours, minutes]: any = item?.start_time?.split(':')
        const startDate: any = `${moment(item?.start_date).format('YYYY-MM-DD')}`
        const startTime: any = `${hours}:${minutes}`
        let endDate: any = ''
        let endTime: any = ''
        if (item?.end_date && item?.end_time) {
          const [endHours, endMinutes]: any = item?.end_time?.split(':')
           endDate = `${moment(item?.end_date).format('YYYY-MM-DD')}`
           endTime = `${endHours}:${endMinutes}`
        }
        const formatDate = (dateStr: string) => {
          if (!dateStr) return ''
          const d = new Date(dateStr)

          return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString('en-GB')
        }
        const formatTime = (timeStr: string) => {
          if (!timeStr) return ''

          // If timeStr is a full datetime, extract time part
          const d = new Date(timeStr)
          if (!isNaN(d.getTime())) {
            return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })
          }

          // If timeStr is just HH:mm:ss, format manually
          const [h, m] = timeStr.split(':')
          if (h && m) {
            const hour = parseInt(h, 10)
            const minute = parseInt(m, 10)
            const ampm = hour >= 12 ? 'PM' : 'AM'
            const hour12 = hour % 12 || 12

            return `${hour12}:${m.toString().padStart(2, '0')} ${ampm}`
          }

          return timeStr
        }

        return {
          id: item.offer_id,
          code: item.code || item.coupon_code || '',
          type: item.type || item.discount_type || '',
          amount: item.amount || item.discount_amount || item.percentage_off || '',
          status: item.status || (item.is_active === 1 ? 'Active' : 'Inactive'),
          start_date_time :`${formatDate(item.start_date || '')} ${formatTime(item.start_time ||  '')}`.trim(),
          end_date_time :`${formatDate(item.end_date || '')} ${formatTime( item.end_time ||  '')}`.trim(),
          discount: item.discount_type === 'PercentageDiscount' ? `${item.discount} %` : item.discount,
          maximum_discount_amount: item.maximum_discount_amount || '',
          minimum_order_amount: item.minimum_order_amount || '',
          offer_name: item.offer_name,
          offer_type: item.offer_type
        }
      })
      setDiscounts(normalized)
      setRowCount(data?.data?.total || normalized.length)
    } catch (err) {
      setDiscounts([])
      setRowCount(0)
    } finally {
      setLoading(false)
    }
  }

  const paginatedDiscounts = discounts

  // Table columns for TccDataTable (reference: coupon-list)
  const columns = [
    {
      width: 120,
      headerName: 'Action',
      field: 'action',
      view: 'view',
      edit: 'edit',
      deleted: 'deleted',
      viewOnClick: (row: any) => handleView(row.id),
      deletedOnClick: (row: any) => handleDelete(row.id),
      editOnClick: (row: any) => handleEdit(row.id)
    },
    {
      width: 180,
      value: 'offer_name',
      headerName: 'Offer Name',
      field: 'offer_name',
      text: 'text'
    },
    {
      width: 120,
      value: 'discount',
      headerName: 'Discount',
      field: 'discount',
      text: 'text'
    },
    {
      width: 180,
      value: 'type',
      headerName: 'Type',
      field: 'type',
      text: 'text'
    },
    {
      width: 150,
      value: 'code',
      headerName: 'Code',
      field: 'code',
      text: 'text'
    },
    {
      width: 150,
      value: 'maximum_discount_amount',
      headerName: 'Max Discount Amount',
      field: 'maximum_discount_amount',
      text: 'text'
    },
    {
      width: 150,
      value: 'minimum_order_amount',
      headerName: 'Min Order Amount',
      field: 'minimum_order_amount',
      text: 'text'
    },
    {
      width: 100,
      value: 'amount',
      headerName: 'Amount',
      field: 'amount',
      text: 'text'
    },
    {
      width: 200,
      value: 'start_date_time',
      headerName: 'Start Date & Time',
      field: 'start_date',
      dateConvertUTC: 'dateConvertUTC',
    },
    {
      width: 200,
      value: 'end_date_time',
      headerName: 'End Date & Time',
      field: 'end_date',
      dateConvertUTC: 'dateConvertUTC',
    },
    {
      width: 150,
      value: 'offer_type',
      headerName: 'Offer Type',
      field: 'offer_type',
      text: 'text'
    }
  ]

  const handleAddDiscount = () => {
    router.push('/discount-configuration')
  }
  const handleChangePerPageRows = (perPageRows: any) => {
    fetchDiscounts({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  // Edit button hidden, so handler removed

  const handleDelete = (id: number) => {
    setDeleteId(id)
    setShowDeletePopup(true)
  }

  const handleDeleteConfirm = () => {
    if (!deleteId) return
    DELETE_OFFER_AND_DISCOUNT(deleteId)
      .then((res: any) => {
        setShowDeletePopup(false)
        setDeleteId(null)
        fetchDiscounts(pagination)
        setPage(1)
      })
      .catch((err: any) => {
        setShowDeletePopup(false)
        setDeleteId(null)

        // Optionally show error toast
        console.log('Error deleting discount:', err)
      })
  }

  const handleView = (id: number) => {
    router.push({
      pathname: '/discount-configuration',
      query: { id, action: 'view' }
    })
  }

  const handleEdit = (id: number) => {
    router.push({
      pathname: '/discount-configuration',
      query: { id, action: 'edit' }
    })
  }

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      <DeleteDataModel
        showModel={showDeletePopup}
        toggle={setShowDeletePopup}
        onClick={handleDeleteConfirm}
        loading={loading}
      />
    <Box sx={{ display: 'flex', alignItems: 'center', mb: 4 }}>
  <Typography variant="h5" fontWeight={700} sx={{ flex: 1 }}>
    Discount List
  </Typography>

  <Box sx={{ display: 'flex', gap: 4 }}>
    <HelpButton href="https://tcc-web-document.vercel.app/docs/product-managment/offer-discount" />

    <Button
      variant="contained"
      color="primary"
      onClick={handleAddDiscount}
    >
      + Add Discount
    </Button>
  </Box>
</Box>
      <Card sx={{ p: { xs: 1, md: 2 }, borderRadius: 3 }}>
        <TccDataTable
          column={columns}
          rows={discounts}
          pageSize={parseInt(pagination.per_page_rows.toString())}
          rowCount={pagination.total_items}
          page={pagination.current_page - 1}
          onPageChange={handleChangePerPageRows}
          iconTitle='Discount'
        />
      </Card>
    </Box>
  )
}

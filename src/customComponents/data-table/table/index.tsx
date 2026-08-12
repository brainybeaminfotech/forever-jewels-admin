// ** MUI Imports

import { Icon } from '@iconify/react'
import {
  Avatar,
  Box,
  Button,
  IconButton,
  InputLabel,
  MenuItem,
  Rating,
  Select,
  Switch,
  TextField,
  Tooltip,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider
} from '@mui/material'
import Grid from '@mui/material/Grid'
import moment from 'moment'
import React, { useEffect, useState } from 'react'
import CustomAvatar from 'src/@core/components/mui/avatar'
import CustomChip from 'src/@core/components/mui/chip'
import { CURRENCY_VALUE, DATEPICKER_DATE_FORMAT } from 'src/AppConfig'
import { DataGrid } from '@mui/x-data-grid'
import StatusBadge from 'src/customComponents/Status-Badge'
import NewDeleteIcon from 'src/componets/Icons/NewDelete'
import NewEditIcon from 'src/componets/Icons/NewEditIcon'
import NewViewIcon from 'src/componets/Icons/NewViewIcon'
import Addimageicon from 'src/componets/Icons/AddImageIcon'
import DownloadIcon from 'src/componets/Icons/DownloadIcon'
import { getWebSetting } from 'src/utils/helper'
import { LogsType, LogsActivityType } from 'src/data/enum'
import { Label14SemiBold, Label16SemiBold } from 'src/componets/typography'
import TablePopupDialog from 'src/customComponents/Table-popup'
import { toast } from 'react-hot-toast'

const TccDataTable = ({
  label,
  defaultValue,
  inputLabel,
  Options,
  onChange,
  value,
  fullWidth,
  sx,
  title,
  disabled,
  InputProps,
  rows,
  index,
  column,
  onChangepage,
  rowHeight,
  pageSize,
  iconTitle,
  rowCount,
  page,
  onPageChange,
  paginationMode,
  handleSortChanges,
  autoWidth,
  checkboxSelection = false,
  onRowSelect,
  isLoading,
  pagination
}: any) => {
  // ---- Constants ----
  const webSetting = getWebSetting()

  // const [logsData, setLogsData] = React.useState<any>([])
  const [paginationModels, setPaginationModel] = useState<any>({
    pageSize: pageSize,
    page: page
  })
  const [editText, setEditText] = useState<number>(-1)
  const [editTextValue, setEditTextValue] = useState<string>()
  const [image, setImage] = useState('')
  const [popupImage, setPopupImage] = useState<string | null>(null)
  const [popupPosition, setPopupPosition] = useState<{ x: number; y: number } | null>(null)
  const [isDetailsPopupOpen, setIsDetailsPopupOpen] = useState(false)
  const [modelType, setModelType] = useState('')
  const [selectedRowData, setSelectedRowData] = useState<any>(null)
  const imagePath = webSetting?.image_base_url
  const orderStatus2: any = {
    1: { title: 'Pending', color: '#F5FAFF', textColor: '#161616' },
    2: { title: 'Confirmed', color: '#28C76F29', textColor: '#28C76F' },
    3: { title: 'Processing', color: '#ff9800', textColor: '#ffffff' },
    4: { title: 'Out For Delivery', color: '#2196f3', textColor: '#ffffff' },
    5: { title: 'Delivered', color: '#28C76F29', textColor: '#28C76F' },
    6: { title: 'Returned', color: '	#ff9800', textColor: '#ffffff' },
    7: { title: 'Failed', color: '#FFE0E0', textColor: '#B00101' },
    8: { title: 'Cancelled', color: '#FFE0E0', textColor: '#B00101' }
  }
  const paymentStatusList2: any = {
    0: { title: 'Pending', color: '#FFE0E0', textColor: '#B00101' },
    1: { title: 'Paid', color: '#28C76F29', textColor: '#28C76F' },
    2: { title: 'Failed', color: '#FFE0E0', textColor: '#B00101' }
  }


  const columns = column.map((rows: any) => {
    return {
      flex: rows.flex,
      headerName: rows.headerName,
      field: rows.field,
      width: rows.width,
      sortable:
        rows.field === 'action' || rows.field === 'is_active' || rows.field === 'active' || rows.field === 'image_path'
          ? false
          : rows.sortable ?? true,
      renderCell: ({ row }: any) => {
        let logsData: any = []

        const isLogsField = rows.field === 'change_logs'
        if (isLogsField) {
          const data = row[rows.value]?.data
          logsData =
            data &&
            Object?.entries(data).map(([key, value]: any) => {
              return `${key} : ${value.oldValue === null ? 'Null' : value.oldValue} → ${value.newValue}`
            })
        }

        const logsDataList = logsData?.map((item: any, index: number) => {
          return <li key={index}>{item}</li>
        })

        return (
          <div itemID={row.id} style={{ width: '100%' }}>
            {rows.dateConvertUTC && (
              <>
                <Typography
                  noWrap
                  sx={{
                    fontSize: 13,
                    fontWeight: 400,
                    letterSpacing: '0.7px',
                    color: '#161616',
                    textTransform: 'capitalize'
                  }}
                >
                  {row[rows.value]
                    ? moment.utc(row[rows.value], 'DD/MM/YYYY h:mm A').local().format('DD/MM/YYYY h:mm A')
                    : '-'}
                </Typography>
              </>
            )}

            {rows.hoverText && (
              <Tooltip title={row[rows.hoverValue]}>
                <Typography noWrap sx={{ fontWeight: 400, color: 'text.secondary', textTransform: 'capitalize' }}>
                  {row[rows.value]}
                </Typography>
              </Tooltip>
            )}
            {rows.amount && (
              <Tooltip title={row[rows.value]}>
                <Typography
                  noWrap
                  sx={{
                    fontSize: 13,
                    fontWeight: 400,
                    letterSpacing: '0.7px',
                    color: '#161616',
                    textTransform: 'capitalize'
                  }}
                >
                  {row[rows.value] ? row[rows.value]?.toFixed(2) : '-'}
                </Typography>
              </Tooltip>
            )}
            {rows.text && (
              <Tooltip title={row[rows.value]}>
                <Typography
                  noWrap
                  sx={{
                    fontSize: 13,
                    fontWeight: 400,
                    letterSpacing: '0.7px',
                    color: '#161616',
                    textTransform: 'capitalize'
                  }}
                >
                  {row[rows.value] ? row[rows.value] : '-'}
                </Typography>
              </Tooltip>
            )}
            {rows.audit_user && (
              <Tooltip title={row[rows.value]?.username || '-'}>
                <Typography
                  noWrap
                  sx={{
                    fontSize: 13,
                    fontWeight: 400,
                    letterSpacing: '0.7px',
                    color: '#161616',
                    textTransform: 'capitalize'
                  }}
                >
                  {row[rows.value]?.username ? row[rows.value]?.username : '-'}
                </Typography>
              </Tooltip>
            )}

            {rows.number && (
              <Tooltip title={row[rows.value]}>
                <Typography
                  noWrap
                  sx={{
                    fontSize: 13,
                    fontWeight: 400,
                    letterSpacing: '0.7px',
                    color: '#161616',
                    textTransform: 'capitalize'
                  }}
                >
                  {row[rows.value]}
                </Typography>
              </Tooltip>
            )}
            {rows.field === 'activity_type' && (
              <Tooltip title={LogsActivityType[row[rows.value]]}>
                <Typography
                  noWrap
                  sx={{
                    fontSize: 13,
                    fontWeight: 600,
                    letterSpacing: '1px',
                    color: '#161616',
                    textTransform: 'capitalize'
                  }}
                >
                  {row[rows.value] ? LogsActivityType[row[rows.value]] : '-'}
                </Typography>
              </Tooltip>
            )}
            {rows.field === 'pop-up' && (
              <Tooltip placement='right' title={logsDataList}>
                <Typography
                  noWrap
                  sx={{
                    fontSize: 13,
                    fontWeight: 400,
                    letterSpacing: '0.7px',
                    color: '#161616',
                    textTransform: 'capitalize',
                    cursor: 'pointer',
                    '&:hover': {
                      textDecoration: 'underline'
                    }
                  }}
                  onClick={() => {
                    setSelectedRowData(row)
                    setIsDetailsPopupOpen(true)
                  }}
                >
                  View Details
                </Typography>
              </Tooltip>
            )}

            {rows.field === 'change_logs' && (
              <Tooltip placement='right' title={logsDataList}>
                <Typography
                  noWrap
                  sx={{
                    fontSize: 13,
                    fontWeight: 400,
                    letterSpacing: '0.7px',
                    color: '#161616',
                    textTransform: 'capitalize',
                    cursor: 'pointer',
                    '&:hover': {
                      textDecoration: 'underline'
                    }
                  }}
                  onClick={() => {
                    setSelectedRowData(row)
                    setIsDetailsPopupOpen(true)
                    setModelType('audit-log')
                  }}
                >
                  View Details
                </Typography>
              </Tooltip>
            )}
            {rows.field === 'pricing_popup' && (
              <Typography
                noWrap
                sx={{
                  fontSize: 13,
                  fontWeight: 400,
                  letterSpacing: '0.7px',
                  color: '#161616',
                  textTransform: 'capitalize',
                  cursor: 'pointer',
                  '&:hover': {
                    textDecoration: 'underline'
                  }
                }}
                onClick={() => {
                  setSelectedRowData(row)
                  setIsDetailsPopupOpen(true)
                }}
              >
                View Details
              </Typography>
            )}
            {rows.field === 'log_type' && (
              <Tooltip title={LogsType[row[rows.value]]}>
                <Typography
                  noWrap
                  sx={{
                    fontSize: 13,
                    fontWeight: 400,
                    letterSpacing: '0.7px',
                    color: '#161616',
                    textTransform: 'capitalize'
                  }}
                >
                  {row[rows.value] ? row[rows.value] : ''}
                </Typography>
              </Tooltip>
            )}
            {rows.text1 && (
              <Tooltip title={row[rows.value]}>
                <Typography
                  className='wrap-table-row'
                  sx={{
                    fontSize: 13,
                    letterSpacing: '0.7px',
                    fontWeight: 400,
                    color: '#161616',
                    textTransform: 'capitalize',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                >
                  {row[rows.value] ? row[rows.value] : '-'}
                </Typography>
              </Tooltip>
            )}
            {rows.editortext && (
              <Typography sx={{ fontWeight: 400, color: 'text.secondary', cursor: 'pointer' }}>
                <span style={{ borderBottom: '1px solid gray' }} onClick={() => rows.editOnClick(row)}>
                  Show Answer
                </span>
              </Typography>
            )}
            {rows.email && (
              <Tooltip title={row[rows.value]}>
                <Typography noWrap sx={{ fontSize: 13, letterSpacing: '0.7px', fontWeight: 400, color: '#161616' }}>
                  {row[rows.value] ? row[rows.value] : '-'}
                </Typography>
              </Tooltip>
            )}
            {rows.GuestAccount && (
              <StatusBadge
                status={row[rows.value] ? 'No' : 'Yes'}
                bgColor={row[rows.value] ? '#FFE0E0' : '#28C76F29'}
                textColor={row[rows.value] ? '#B00101' : '#28C76F'}
                sx={{ fontSize: '13px', fontWeight: 500 }}
              />
            )}
            {rows.date && (
              <Typography
                noWrap
                sx={{
                  fontSize: 13,
                  letterSpacing: '0.7px',
                  fontWeight: 400,
                  color: '#161616',
                  textTransform: 'capitalize'
                }}
              >
                {moment(row[rows.value]).format(DATEPICKER_DATE_FORMAT)}
              </Typography>
            )}
            {rows.timestamp && (
              <Tooltip title={row[rows.value] ? moment(row[rows.value]).format('DD MMM YYYY, hh:mm A') : '-'}>
                <Typography
                  noWrap
                  sx={{
                    fontSize: 13,
                    letterSpacing: '0.7px',
                    fontWeight: 400,
                    color: '#161616',
                    textTransform: 'capitalize'
                  }}
                >
                  {row[rows.value] ? moment(row[rows.value]).format('DD MMM YYYY, hh:mm A') : '-'}
                </Typography>
              </Tooltip>
            )}

            {rows.price && (
              <Typography noWrap sx={{ fontWeight: 500, color: 'text.secondary', textTransform: 'capitalize' }}>
                {row?.currency_symbol_placement === 'left'
                  ? row?.currency_symbol + ' ' + row[rows?.value]
                  : row[rows?.value] + ' ' + row?.currency_symbol}
              </Typography>
            )}

            {rows.avatars && (
              <>
                {row[rows.value]?.split('.').pop() === 'mp4' || row[rows.value]?.split('.').pop() === 'MP4' ? (
                  <video
                    style={{ marginRight: 4, width: 35, height: 35 }}
                    src={row[rows.value] ? `${imagePath}${row[rows.value]}` : '/images/product-gif.gif'}
                    onMouseEnter={e => {
                      setImage(row[rows.value] ? `${imagePath}${row[rows.value]}` : '/images/product-gif.gif')
                      const rect = (e.target as HTMLElement).getBoundingClientRect()
                      setPopupImage(row[rows.value] ? `${imagePath}${row[rows.value]}` : '/images/product-gif.gif')
                      setPopupPosition({ x: rect.left, y: rect.top })
                    }}
                    onMouseLeave={() => {
                      setImage('')
                      setPopupImage(null)
                      setPopupPosition(null)
                    }}
                    className='image-zoom-list'
                  />
                ) : (
                  <CustomAvatar
                    skin='light'
                    sx={{ mr: 4, width: 35, height: 35 }}
                    src={row[rows.value] ? `${imagePath}${row[rows.value]}` : '/images/product-gif.gif'}
                    onMouseEnter={e => {
                      setImage(row[rows.value] ? `${imagePath}${row[rows.value]}` : '/images/product-gif.gif')
                      const rect = (e.target as HTMLElement).getBoundingClientRect()
                      setPopupImage(row[rows.value] ? `${imagePath}${row[rows.value]}` : '/images/product-gif.gif')
                      setPopupPosition({ x: rect.left, y: rect.top })
                    }}
                    onMouseLeave={() => {
                      setImage('')
                      setPopupImage(null)
                      setPopupPosition(null)
                    }}
                    className='image-zoom-list'
                  />
                )}
              </>
            )}
            {rows.avatars_fill_outline && <img className='avtar-style' src={`${imagePath}${row[rows.value]}`} />}
            {rows.imageWithUrl && (
              <CustomAvatar
                skin='light'
                sx={{ mr: 4, width: 30, height: 30 }}
                src={`${row[rows.value]}`}
                className='image-hover'
              />
            )}
            {rows.imageTwo && (
              <CustomAvatar
                skin='light'
                onMouseEnter={e => {
                  setImage(row[rows.value] ? `${imagePath}${row[rows.value]}` : '/images/product-gif.gif')
                  const rect = (e.target as HTMLElement).getBoundingClientRect()
                  setPopupImage(row[rows.value] ? `${imagePath}${row[rows.value]}` : '/images/product-gif.gif')
                  setPopupPosition({ x: rect.left, y: rect.top })
                }}
                onMouseLeave={() => {
                  setImage('')
                  setPopupImage(null)
                  setPopupPosition(null)
                }}
                sx={{ mr: 4, width: 35, height: 35 }}
                src={row[rows.value] ? `${imagePath}${row[rows.value]}` : '/images/product-gif.gif'}
                className='image-zoom-list'
              />
            )}
            {rows.chips && (
              <CustomChip
                rounded
                skin='light'
                size='small'
                label={row[rows.value] === '1' ? 'Active' : 'Inactive'}
                color={row[rows.value] === '1' ? 'success' : 'error'}
                sx={{ textTransform: 'capitalize' }}
              />
            )}
            {rows.gatewayChips && (
              <>
                {(() => {
                  const rawValue = row[rows.value]
                  const gateways: string[] = Array.isArray(rawValue)
                    ? rawValue
                    : typeof rawValue === 'string' && rawValue.length
                    ? rawValue.split(',').map((g: string) => g.trim())
                    : []
                  const gatewayColorMap: any = { stripe: 'info', cashfree: 'success' }

                  return gateways.length ? (
                    gateways.map((gateway: string) => (
                      <CustomChip
                        key={gateway}
                        rounded
                        skin='light'
                        size='small'
                        label={gateway}
                        color={gatewayColorMap[gateway?.toLowerCase()] || 'secondary'}
                        sx={{ textTransform: 'capitalize', mr: '5px' }}
                      />
                    ))
                  ) : (
                    '-'
                  )
                })()}
              </>
            )}
            {rows.config_chips && (
              <>
                {row[rows.is_config] === '1' ||
                row[rows.is_band] === '1' ||
                row[rows.is_bracelet] === '1' ||
                row[rows.is_earring] === '1' ||
                row[rows.is_pendant] === '1' ||
                row[rows.is_three_stone] === '1' ? (
                  <>
                    {row[rows.is_config] === '1' && (
                      <CustomChip
                        rounded
                        skin='light'
                        size='small'
                        label={row[rows.is_config] === '1' ? 'R' : ''}
                        color={'primary'}
                        sx={{ textTransform: 'capitalize', mr: '5px' }}
                      />
                    )}
                    {row[rows.is_band] === '1' && (
                      <CustomChip
                        rounded
                        skin='light'
                        size='small'
                        label={row[rows.is_band] === '1' ? 'B' : ''}
                        color={'warning'}
                        sx={{ textTransform: 'capitalize', mr: '5px' }}
                      />
                    )}
                    {row[rows.is_bracelet] === '1' && (
                      <CustomChip
                        rounded
                        skin='light'
                        size='small'
                        label={row[rows.is_bracelet] === '1' ? 'BR' : ''}
                        color={'error'}
                        sx={{ textTransform: 'capitalize', mr: '5px' }}
                      />
                    )}
                    {row[rows.is_earring] === '1' && (
                      <CustomChip
                        rounded
                        skin='light'
                        size='small'
                        label={row[rows.is_earring] === '1' ? 'ER' : ''}
                        color={'success'}
                        sx={{ textTransform: 'capitalize', mr: '5px' }}
                      />
                    )}
                    {row[rows.is_pendant] === '1' && (
                      <CustomChip
                        rounded
                        skin='light'
                        size='small'
                        label={row[rows.is_pendant] === '1' ? 'P' : ''}
                        color={'info'}
                        sx={{ textTransform: 'capitalize', mr: '5px' }}
                      />
                    )}
                    {row[rows.is_three_stone] === '1' && (
                      <CustomChip
                        rounded
                        skin='light'
                        size='small'
                        label={row[rows.is_three_stone] === '1' ? 'T' : ''}
                        color={'secondary'}
                        sx={{ textTransform: 'capitalize', mr: '5px' }}
                      />
                    )}
                  </>
                ) : (
                  '-'
                )}
              </>
            )}
            {rows.order_status_chip && (
              <StatusBadge
                status={orderStatus2[row.order_status]?.title}
                bgColor={orderStatus2[row.order_status]?.color}
                textColor={orderStatus2[row.order_status]?.textColor}
              />
            )}
            {rows.payment_status_chip && (
              <StatusBadge
                rounded
                skin='light'
                size='small'
                status={paymentStatusList2[row.payment_status]?.title}
                bgColor={paymentStatusList2[row.payment_status]?.color}
                textColor={paymentStatusList2[row.payment_status]?.textColor}
                sx={{ textTransform: 'capitalize' }}
              />
            )}
            {rows.switch && (
              <Tooltip title='Enable/Disable'>
                <Switch
                  checked={row[rows.value] === '1'}
                  onChange={(event, checked) => rows.SwitchonChange(checked, row)}
                  disabled={
                    rows?.disabled === true ||
                    (rows.nameAction ? !rows.nameAction.some((action: any) => action?.name_action === 'Edit') : false)
                  }

                  // disabled={!row.name_action?.some(action => action.name_action === "Edit")} // Disable if "Edit" is not in the array
                />
              </Tooltip>
            )}
            {rows.status && (
              <Tooltip title='Active/Inactive'>
                <StatusBadge
                  status={row[rows.value] === '1' ? 'Active' : 'Inactive'}
                  bgColor={row[rows.value] == '1' ? '#28C76F29' : '#FFE0E0'}
                  textColor={row[rows.value] == '1' ? '#28C76F' : '#B00101'}
                ></StatusBadge>
              </Tooltip>
            )}
            {rows.statusChip &&
              (() => {
                const rawValue = row[rows.colorValue || rows.value]
                const style = rows.statusColorMap?.[rawValue] || { bgColor: '#F1F0F2', textColor: '#6E6B7B' }

                return (
                  <StatusBadge status={row[rows.value] || '-'} bgColor={style.bgColor} textColor={style.textColor} />
                )
              })()}

            {rows.view && (
              <Tooltip title='View Details'>
                <IconButton
                  size='small'
                  sx={{ color: 'text.secondary' }}
                  onClick={() => rows.viewOnClick(row)}
                  // disabled={!rows.nameAction?.some(action => action.name_action === "View")} // Enable only if "Edit" exists in nameAction array
                  disabled={
                    rows.nameAction ? !rows.nameAction.some((action: any) => action?.name_action === 'View') : false
                  }
                >
                  <NewViewIcon />
                </IconButton>
              </Tooltip>
            )}
            {rows.edit && (
              <Tooltip title={`Edit ${iconTitle}`}>
                <IconButton
                  size='small'
                  sx={{ color: 'text.secondary' }}
                  onClick={() => {
                    rows.editOnClick(row)
                  }}
                  disabled={
                    (rows.nameAction
                      ? !rows.nameAction.some((action: any) => action?.name_action === 'Edit')
                      : false) || rows?.permission?.includes('isDisabledEdit')
                  }
                >
                  <NewEditIcon />
                </IconButton>
              </Tooltip>
            )}

            {row?.is_default !== '1' && rows.deleted && (
              <Tooltip title={`Delete ${iconTitle}`}>
                <IconButton
                  size='small'
                  sx={{ color: 'text.secondary' }}
                  onClick={() => rows.deletedOnClick(row)}
                  disabled={
                    (rows.nameAction
                      ? !rows.nameAction.some((action: any) => action?.name_action === 'Delete')
                      : false) || rows?.permission?.includes('isDisabledDel')
                  }
                >
                  <NewDeleteIcon />
                </IconButton>
              </Tooltip>
            )}

            {rows.download && (
              <IconButton size='small' sx={{ color: 'text.secondary' }} onClick={() => rows.downloadOnClick(row)}>
                <DownloadIcon />
              </IconButton>
            )}
            {rows.paymentLink && (
              <Tooltip title='Generate Payment Link'>
                <IconButton size='small' sx={{ color: 'text.secondary' }} onClick={() => rows.paymentLinkOnClick(row)}>
                  <Icon icon='tabler:link' />
                </IconButton>
              </Tooltip>
            )}
            {rows.cancelSubscription && (
              <Tooltip
                title={
                  rows.cancelTooltipField
                    ? row[rows.cancelTooltipField] ||
                      (row[rows.value] === '1' ? 'Cancel Subscription' : 'Subscription Already Cancelled')
                    : row[rows.value] === '1'
                    ? 'Cancel Subscription'
                    : 'Subscription Already Cancelled'
                }
              >
                <span>
                  <IconButton
                    size='small'
                    sx={{ color: 'error.main' }}
                    disabled={row[rows.value] !== '1'}
                    onClick={() => rows.cancelSubscriptionOnClick(row)}
                  >
                    <Icon icon='tabler:ban' />
                  </IconButton>
                </span>
              </Tooltip>
            )}
            {rows.updateSubscription && (
              <Tooltip title='Upgrade / Downgrade Subscription'>
                <IconButton
                  size='small'
                  sx={{ color: 'text.secondary' }}
                  onClick={() => rows.updateSubscriptionOnClick(row)}
                >
                  <Icon icon='tabler:arrows-exchange' />
                </IconButton>
              </Tooltip>
            )}
            {rows.link &&
              (row[rows.value] ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%', minWidth: 0 }}>
                  <Tooltip title={row[rows.value]}>
                    <a
                      href={row[rows.value]}
                      target='_blank'
                      rel='noopener noreferrer'
                      style={{
                        color: '#1976d2',
                        textDecoration: 'underline',
                        fontSize: 13,
                        display: 'block',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        minWidth: 0,
                        flex: 1
                      }}
                    >
                      {row[rows.value]}
                    </a>
                  </Tooltip>
                  <Tooltip title='Copy link'>
                    <IconButton
                      size='small'
                      sx={{ color: 'text.secondary', flexShrink: 0 }}
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(row[rows.value])
                          toast.success('Link copied to clipboard')
                        } catch (e) {
                          toast.error('Unable to copy link')
                        }
                      }}
                    >
                      <Icon icon='tabler:copy' fontSize='1.05rem' />
                    </IconButton>
                  </Tooltip>
                </Box>
              ) : (
                <Typography noWrap sx={{ fontSize: 13, color: 'text.disabled' }}>
                  -
                </Typography>
              ))}
            {rows.dropdown && (
              <>
                <InputLabel id='demo-simple-select-outlined-label'>{inputLabel}</InputLabel>
                <Select
                  style={{ height: '35px' }}
                  fullWidth={fullWidth}
                  label={label}
                  defaultValue={defaultValue}
                  id='demo-simple-select-outlined'
                  labelId='demo-simple-select-outlined-label'
                  value={row[rows.value]}
                  disabled={disabled}
                  onChange={e => rows.onChange(e, row)}
                  inputProps={{ readOnly: InputProps }}
                >
                  {rows.Options?.map((option: any) => (
                    <MenuItem key={option.id} value={option.id}>
                      {option.title}
                    </MenuItem>
                  ))}
                </Select>
              </>
            )}
            {rows.imageUpload && (
              <Tooltip title={`Images`}>
                <IconButton size='small' sx={{ color: 'text.secondary' }} onClick={() => rows.imageUploadOnClick(row)}>
                  <Addimageicon />
                </IconButton>
              </Tooltip>
            )}
            {rows.rating && (
              <Rating
                readOnly
                defaultValue={Number(row[rows.value])}
                value={Number(row[rows.value])}
                precision={0.5}
                key={Number(row[rows.value])}
                name='read-only'
              />
            )}
            {rows.gustName && (
              <div>
                {row[rows.value] ? (
                  <Tooltip title={row[rows.value]}>
                    <Typography
                      className='wrap-table-row'
                      noWrap
                      sx={{
                        fontSize: 13,
                        letterSpacing: '0.7px',
                        fontWeight: 400,
                        color: '#161616',
                        textTransform: 'capitalize'
                      }}
                    >
                      {row[rows.value]}
                    </Typography>
                  </Tooltip>
                ) : (
                  <Tooltip title={row[rows.value2]}>
                    <Typography
                      noWrap
                      className='wrap-table-row'
                      sx={{
                        fontSize: 13,
                        letterSpacing: '0.7px',
                        fontWeight: 400,
                        color: '#161616',
                        textTransform: 'capitalize'
                      }}
                    >
                      {row[rows.value2]}
                    </Typography>
                  </Tooltip>
                )}
              </div>
            )}
            {rows.gustEmail && (
              <div>
                {row[rows.value] ? (
                  <Tooltip title={row[rows.value]}>
                    <Typography
                      className='wrap-table-row'
                      noWrap
                      sx={{
                        fontSize: 13,
                        letterSpacing: '0.7px',
                        fontWeight: 400,
                        color: '#161616',
                        textTransform: 'capitalize'
                      }}
                    >
                      {row[rows.value]}
                    </Typography>
                  </Tooltip>
                ) : (
                  <div style={{ display: 'flex' }}>
                    <Tooltip title={row[rows.value2]}>
                      <Typography
                        className='wrap-table-row'
                        noWrap
                        sx={{
                          fontSize: 13,
                          letterSpacing: '0.7px',
                          fontWeight: 400,
                          color: '#161616',
                          textTransform: 'capitalize'
                        }}
                      >
                        {row[rows.value2]}
                      </Typography>
                    </Tooltip>
                  </div>
                )}
              </div>
            )}
            {rows.textField && (
              <div>
                {editText === row.id ? (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                    <TextField
                      size='small'
                      value={editTextValue ?? row[rows.value]}
                      autoFocus
                      sx={{ ':focus-visible': { outline: 'none' }, ':focus': { outline: 'none' } }}
                      onChange={e => setEditTextValue(e.target.value)}
                      onKeyDown={e => e.stopPropagation()}
                    />
                    <Box
                      sx={{ cursor: 'pointer' }}
                      onClick={e => {
                        e.stopPropagation()
                        rows.onTextShave(row, editTextValue ?? row[rows.value])
                        setEditText(-1)
                        setEditTextValue(undefined)
                      }}
                    >
                      ✔️
                    </Box>
                    <Box
                      sx={{ cursor: 'pointer' }}
                      onClick={e => {
                        e.stopPropagation()
                        setEditText(-1)
                        setEditTextValue(undefined)
                      }}
                    >
                      ❌
                    </Box>
                  </Box>
                ) : (
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                    <Tooltip onClick={() => setEditText(row.id)} title={row[rows.value]}>
                      <Typography
                        noWrap
                        sx={{
                          fontSize: 13,
                          fontWeight: 400,
                          letterSpacing: '0.7px',
                          color: '#161616',
                          textTransform: 'capitalize'
                        }}
                      >
                        {row[rows.value] ? row[rows.value] : '-'}
                      </Typography>
                    </Tooltip>
                    <Box
                      sx={{ cursor: 'pointer' }}
                      onClick={e => {
                        e.stopPropagation()
                        setEditText(row.id)
                      }}
                    >
                      ✏️
                    </Box>
                  </Box>
                )}
              </div>
            )}
          </div>
        )
      }
    }
  })

  const handleSelectedData = (data: any) => {
    const selectedData = rows.filter((t: any) => {
      return data.includes(t.id)
    })
    if (onRowSelect) {
      onRowSelect(selectedData)
    }
  }

  useEffect(() => {
    if (onPageChange) {
      onPageChange(paginationModels)
    }
  }, [paginationModels])

  return (
    <Grid item xs={12}>
      <div style={{ height: '60vh', width: '100%' }}>
        <DataGrid
          disableRowSelectionOnClick
          loading={isLoading}
          disableColumnFilter={true}
          rowHeight={rowHeight ? rowHeight : 50}
          rows={rows}
          columns={columns}
          pageSizeOptions={[
            { value: 25, label: '25' },
            { value: 50, label: '50' },
            { value: 75, label: '75' },
            { value: 100, label: '100' }
          ]}
          disableVirtualization
          rowCount={rowCount}
          onSortModelChange={handleSortChanges}
          paginationMode='server'
          paginationModel={{ page: page, pageSize: pageSize }}
          onPaginationModelChange={setPaginationModel}
          checkboxSelection={checkboxSelection}
          onRowSelectionModelChange={e => {
            handleSelectedData(e)
          }}
          sx={{
            height: '100%',
            '& .MuiDataGrid-cell': {
              display: 'flex',
              alignItems: 'center'
            },
            '& .MuiDataGrid-container--top [role=row], & .MuiDataGrid-container--bottom [role=row]': {
              backgroundColor: '#F5FAFF!important',
              color: '#161616'
            },
            '& .MuiDataGrid-sortIcon': {
              color: '#B00101 !important'
            },
            '& .MuiDataGrid-virtualScroller': {
              scrollbarWidth: 'none',
              msOverflowStyle: 'none'
            },
            '& .MuiDataGrid-virtualScroller::-webkit-scrollbar': {
              display: 'none'
            },
            '& .MuiDataGrid-footerContainer': {
              display: pagination === 'false' ? 'none' : undefined
            }
          }}
        />

        {popupImage && popupPosition && (
          <img
            src={popupImage}
            alt=''
            className='image-popup-animate'
            style={{
              position: 'fixed',
              left: popupPosition.x - 10 + 17,
              top: popupPosition.y - 260,
              width: 240,
              height: 240,
              zIndex: 9999,
              background: '#fff',
              boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
              borderRadius: 8,
              animation: 'zoomInImage 0.3s forwards'
            }}
          />
        )}

        {/* Details Popup Dialog  custom components*/}
        <TablePopupDialog
          open={isDetailsPopupOpen}
          onClose={() => setIsDetailsPopupOpen(false)}
          selectedRowData={selectedRowData}
          LogsActivityType={LogsActivityType}
          LogsType={LogsType}
          modelType={modelType}
        />
      </div>
    </Grid>
  )
}

export default TccDataTable

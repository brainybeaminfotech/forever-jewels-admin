import { Box, Card, CardHeader, Divider, Grid } from '@mui/material'
import React, { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { appErrors, DEFAULT_STATUS_CODE_SUCCESS, looseDiamondSampleFile, SEARCH_DELAY_TIME } from 'src/AppConstants'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import { ICommonPagination } from 'src/data/interface'
import { LOOSE_DIAMOND_DELETE, LOOSE_DIAMOND_LIST, LOOSE_DIAMOND_SYNC, STATUS_LOOSE_DIAMOND } from 'src/services/AdminServices'
import { createPagination, exportToExcel } from 'src/utils/sharedFunction'
import Router from 'next/router'
import LooseDiamonds from 'src/componets/Icons/LooseDiamond'
import DeleteDataModel from 'src/customComponents/delete-model'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import HelpButton from 'src/componets/HelpButton'
const LooseDiamond = () => {

  //** constant
  const URL = `${looseDiamondSampleFile}`

  //** state

  let timer: any
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" })
  const [result, setResult] = useState<any[]>([])
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const [searchFilter, setSearchFilter] = useState('')
  const [searchValue, setSearchValue] = useState('')
  const [showModel, setShowModel] = useState(false)
  const [rowId, setRowId] = useState<any>()
  const [syncLoading, setSyncLoading] = useState(false)

  const timerRef = useRef<NodeJS.Timeout | null>(null);


  //**  Fetch Loose Diamond List
  const fetchLooseDiamondList = async (mbPagination: ICommonPagination): Promise<void> => {
    try {
      const data = await LOOSE_DIAMOND_LIST(mbPagination);
      if (data?.code === DEFAULT_STATUS_CODE_SUCCESS) {
        setPagination(data?.data?.pagination)
        setResult(data?.data?.result)
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    }
    finally {
      setIsLoadingNew(false)
    }
  }

  //** Export Loose Diamond List in Excel format
  const handleLooseDiamondExport = async () => {
    try {
      const data = await LOOSE_DIAMOND_LIST({ no_pagination: 1 });
      if (data?.code === DEFAULT_STATUS_CODE_SUCCESS) {
        const exportData = data?.data.map((t: any) => {
          return {
            stock: t?.stock_id ?? '',
            availability: t?.availability ?? '',
            shape: t?.shape ?? '',
            weight: t?.weight ?? '',
            color: t?.color ?? '',
            clarity: t?.clarity ?? '',
            mm_size: t?.mm_size ?? '',
            seive_size: t?.seive_size ?? '',
            cut_grade: t?.cut_grade ?? '',
            off_RAP: t?.off_RAP ?? '',
            polish: t?.polish ?? '',
            symmetry: t?.symmetry ?? '',
            fluorescence_intensity: t?.fluorescence_intensity ?? '',
            fluorescence_color: t?.fluorescence_color ?? '',
            measurements: t?.measurements ?? '',
            lab: t?.lab ?? '',
            certificate: t?.certificate ?? '',
            treatment: t?.treatment ?? '',
            fancy_color: t?.fancy_color ?? '',
            fancy_color_intensity: t?.fancy_color_intensity ?? '',
            fancy_color_overtone: t?.fancy_color_overtone ?? '',
            depth_per: t?.depth_per ?? '',
            table_per: t?.table_per ?? '',
            girdle_thin: t?.girdle_thin ?? '',
            girdle_thick: t?.girdle_thick ?? '',
            girdle_per: t?.girdle_per ?? '',
            girdle_condition: t?.girdle_condition ?? '',
            culet_size: t?.culet_size ?? '',
            culet_condition: t?.culet_condition ?? '',
            crown_height: t?.crown_height ?? '',
            pavilion_depth: t?.pavilion_depth ?? '',
            pavilion_angle: t?.pavilion_angle ?? '',
            laser_inscription: t?.laser_inscription ?? '',
            cert_comment: t?.cert_comment ?? '',
            sort_description: t?.sort_description ?? '',
            long_description: t?.long_description ?? '',
            country: t?.country ?? '',
            state: t?.state ?? '',
            city: t?.city ?? '',
            time_to_location: t?.time_to_location ?? '',
            In_matched_pair_separable: t?.in_matched_pair_separable ?? '',
            pair_stock: t?.pair_stock ?? '',
            parcel_stone: t?.parcel_stone ?? '',
            image_link: t?.image_link ?? '',
            video_link: t?.video_link ?? '',
            sari_loupe: t?.sari_loupe ?? '',
            trade_show: t?.trade_show ?? '',
            key_of_symbols: t?.key_of_symbols ?? '',
            shade: t?.shade ?? '',
            star_length: t?.star_length ?? '',
            center_inclusion: t?.center_inclusion ?? '',
            black_inclusion: t?.black_inclusion ?? '',
            member_comment: t?.member_comment ?? '',
            report_issue_date: t?.report_issue_date ?? '',
            report_type: t?.report_type ?? '',
            lab_location: t?.lab_location ?? '',
            brand: t?.brand ?? '',
            milky: t?.milky ?? '',
            eye_clean: t?.eye_clean ?? '',
            H_A: t?.h_a ?? '',
            BGM: t?.bgm ?? '',
            growth_type: t?.growth_type ?? '',
            total_price: t?.total_price ?? '',
            price_ct: t?.price_ct ?? '',
            quantity: t?.quantity ?? '',
          }
        })
        exportToExcel(exportData, "LOOSE_DIAMOND_LIST")
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    }
    finally {
      setIsLoadingNew(false)
    }
  }

  //** Deletes a loose diamond
  const deleteLooseDiamond = async () => {
    try {
      const data = await LOOSE_DIAMOND_DELETE(rowId)
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        // If the deletion is successful, show a success toast and fetch the list of loose diamonds again
        toast.success(data?.message)
        setShowModel(!showModel)
        fetchLooseDiamondList({ ...pagination })
      }
    } catch (error) {
      // If there is an error, throw it
      throw error
    }
  }

  //** Edit a loose diamond
  const editOnClickHandler = async (data: any) => {
    const encodedId = Buffer?.from(data?.id?.toString(), 'utf-8').toString(
      'base64',
    )
    Router.push({ pathname: '/product/loose-diamond-products/add-diamond', query: { id: encodedId } })
  }

  //** View a loose diamond
  const viewOnClickHandler = (data: any) => {
    const encodedId = Buffer?.from(data?.id?.toString(), 'utf-8').toString(
      'base64',
    )
    Router.push({ pathname: '/product/loose-diamond-products/diamond-detail', query: { id: encodedId } })
  }

  //** Handles the sorting of the table
  const handleChangeSortBy = (orderSort: any) => {
    // If the order sort is undefined, set the sort by to id and the order by to ASC.
    // Otherwise, set the sort by to the field and the order by to the sort.
    fetchLooseDiamondList({
      ...pagination,
      sort_by: orderSort == undefined ? 'id' : orderSort.map((t: any) => t.field),
      order_by: orderSort == undefined ? 'ASC' : orderSort.map((t: any) => t.sort)
    })
  }

  const handleChangePerPageRows = (perPageRows: any) => {
    fetchLooseDiamondList({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const searchBusinessUser = async () => {
    fetchLooseDiamondList({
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

  useEffect(() => {
    fetchLooseDiamondList({ ...pagination });
  }, []);

  const deletedOnClickHandler = (row: any) => {
    setRowId(row?.id)
    setShowModel(!showModel)
  }

  const activeStatusDataApi = async (checked: boolean, row: any) => {
    try {
      const datas = await STATUS_LOOSE_DIAMOND(row.id)
      if (datas.code === 200 || datas.code === '200') {
        toast.success('Successfully updated')
        fetchLooseDiamondList({ ...pagination })

        return true
      } else {
      }
    } catch (error) {
      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  const syncApiCall = async () => {
    setSyncLoading(true)
    try {
      const data = await LOOSE_DIAMOND_SYNC();
      if (data?.code === DEFAULT_STATUS_CODE_SUCCESS) {
        toast.success(data?.message)
        fetchLooseDiamondList({ ...pagination })
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    }
    finally {
      setSyncLoading(false)
    }
  }

  const router = useRouter()
  const currentpath = router.pathname
  const permissions = GetPermissions(currentpath)

  //** Table column 
  const column = [
    {
      width: 100,
      value: 'action',
      headerName: 'action',
      field: 'action',
      view: 'view',
      edit: 'edit',
      deleted: 'deleted',
      sortable: false,
      nameAction: permissions,
      editOnClick: editOnClickHandler,
      viewOnClick: viewOnClickHandler,
      deletedOnClick: deletedOnClickHandler
    },
    {
      width: 150,
      value: 'certificate',
      headerName: 'Certificate',
      field: 'certificate',
      text: 'text'
    },
    {
      width: 150,
      value: 'stone_type',
      headerName: 'Stone Type',
      field: 'stone_type',
      text: 'text'
    },
    {
      width: 100,
      value: 'shape',
      headerName: 'Stone shape',
      field: 'shape',
      text: 'text'
    },

    {
      width: 100,
      value: 'weight',
      headerName: 'Stone weight',
      field: 'weight',
      text: 'text'
    },

    {
      width: 100,
      value: 'clarity',
      headerName: 'Clarity',
      field: 'clarity',
      text: 'text'
    },

    {
      width: 100,
      value: 'color',
      headerName: 'Color',
      field: 'color',
      text: 'text'
    },
    {
      width: 100,
      value: 'cut_grade',
      headerName: 'Cut',
      field: 'cut_grade',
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
      width: 150,
      value: 'is_active',
      headerName: 'Status',
      field: 'is_active',
      switch: 'switch',
      nameAction: permissions,
      SwitchonChange: activeStatusDataApi
    },
  ]

  return (
    <Box>
      <Grid>
        <Card>
        <Box display="flex" alignItems="center">
  <CardHeader
    sx={{ width: '100%' }}
    title={
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <LooseDiamonds />
        <span>Loose Diamonds</span>
      </Box>
    }
    action={
      <HelpButton href="https://tcc-web-document.vercel.app/docs/product-managment/loose-diamonds/loose-diamonds" />
    }
  />
</Box>

          <Divider />
          <Box>
            <TCCTableHeader value={searchFilter}
              onChange={(e: any) => {
                setSearchFilter(e.target.value)
                if (e.target.value === "") {
                  fetchLooseDiamondList({
                    ...pagination,
                    current_page: 1,
                    search_text: e.target.value,
                  });
                }
              }}
              isButton
              isSync
              isExcel
              IsSyncButtonName='Sync'
              syncApiCall={syncApiCall}
              syncLoading={syncLoading}
              permissions={permissions}
              fileDownload={handleLooseDiamondExport}
              ButtonName='Add Loose Diamond'
              toggle={() => {
                Router.push({ pathname: '/product/loose-diamond-products/add-diamond' })
              }}
            />
          </Box>
          <Box sx={{ width: '100%' }}>
            <TccDataTable
              isLoading={isLoadingNew}
              column={column}
              rows={result || []}
              handleSortChanges={handleChangeSortBy}
              pageSize={parseInt(pagination?.per_page_rows.toString())}
              rowCount={pagination?.total_items}
              page={pagination?.current_page - 1}
              onPageChange={handleChangePerPageRows}
              iconTitle='Loose Diamond'
            />
          </Box>
        </Card>
      </Grid>
      <DeleteDataModel showModel={showModel} toggle={(show: any) => setShowModel(show)} onClick={deleteLooseDiamond} />
    </Box>
  )
}

export default LooseDiamond

// ** MUI Imports
import { Divider, CardHeader, Grid, Card, Box, Drawer, CardContent, Typography, } from '@mui/material'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'react-hot-toast'
import { LIVE_URL } from 'src/AppConfig'
import { All_PRODUCT_TYPE, SEARCH_DELAY_TIME, appErrors } from 'src/AppConstants'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import { ICommonPagination } from 'src/data/interface'
import { GEMSTONES_DROPDOWN, GEMSTONES_DROPDOWN_WISHLIST, GET_ALL_WISHLIST } from 'src/services/AdminServices'
import { createPagination } from 'src/utils/sharedFunction'
import CustomAvatar from 'src/@core/components/mui/avatar'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import Wishlist from 'src/componets/Icons/Wishlist'
import { getWebSetting } from 'src/utils/helper'
import HelpButton from 'src/componets/HelpButton'

const WishlistProduct = () => {

  // ---- Constants ----
  const webSetting = getWebSetting();

  let timer: any;
  const [searchFilter, setSearchFilter] = useState()
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" })
  const [result, setResult] = useState<{
    id: number, user_name: string, user_email: string, user_phone_numer: string, title: string, sku: string,
    product_image: string, Metal_tone: string, band_metal_tone: string, head_metal_tone: string, price: string,
    product_length: string, product_size: string, shank_metal_tone: string, is_band: any, product_details: {}, product_type: any
  }[]>([]);
  const [viewDrawerAction, setViewDrawerAction] = useState(false)
  const [wishlistData, setWishListData] = useState<any>()
  const [gemstoneData, setGemstoneData] = useState([])
  const [finalStoneData, setFinalStoneData] = useState([])
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const router = useRouter()
  const currentpath = router.pathname
  const permissions = GetPermissions(currentpath)
  const karatData = webSetting?.metal_karat_value
  const toggleViewDrawer = () => setViewDrawerAction(!viewDrawerAction)

  const viewOnClickHandler = (data: any) => {
    toggleViewDrawer()
    setWishListData(data)
  }

  /////////////////////// GET API ///////////////////////

  const getAllApi = async (mbPagination: ICommonPagination) => {
    try {
      const data = await GET_ALL_WISHLIST(mbPagination);
      if (data.code === 200 || data.code === "200") {
        setPagination(data.data.pagination)
        const wishlistData = [];
        for (const item of data.data.result) {
          wishlistData.push({
            id: item.id, user_id: item.user_id, user_name: item.user_name, user_email: item.user_email,
            user_phone_numer: item?.user_phone_number, title: item?.product_details?.product_name ?? item.product_title?.replace("ct", `${karatData}`), sku: item?.product_details?.SKU ?? item.product_sku,
            product_image: item?.product_image, price: item?.product_price && item?.product_price.toFixed(2),
            Metal_tone: item?.product_metal_tone?.name, band_metal_tone: item?.product_band_metal_tone?.name, head_metal_tone: item?.product_head_metal_tone?.name,
            product_length: item?.product_length?.length, product_size: item?.product_size, shank_metal_tone: item?.product_shank_metal_tone?.name,
            is_band: item?.is_band, product_details: item?.product_details, product_type: item?.product_type, product_karat: item?.product_karat?.slug, product_metal: item?.product_metal?.name
          });
        }
        setResult(wishlistData);
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors?.UNKNOWN_ERROR_TRY_AGAIN);
    }
    finally {
      setIsLoadingNew(false)
    }

    return false;
  }

  const getGemstoneListApi = async () => {
    try {
      const data = await GEMSTONES_DROPDOWN_WISHLIST();
      if (data.code === 200 || data.code === "200") {
        setGemstoneData(data?.data)
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
  }
  useEffect(() => {
    getGemstoneListApi()
  }, []);

  useEffect(() => {
    const finalData: any = []
    if (wishlistData?.product_details.gemstone) {
      for (const value of wishlistData?.product_details?.gemstone) {
        const data = gemstoneData?.find((t: any) => t.id == value?.stone)
        finalData.push(data)
      }
      setFinalStoneData(finalData)
    }
  }, [gemstoneData, wishlistData])

  const handleChangePerPageRows = (perPageRows: any) => {
    getAllApi({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  const handleChangeSortBy = (orderSort: any) => {
    getAllApi({ ...pagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })
  }
  const searchBusinessUser = async () => {
    if (timer) {
      clearTimeout(timer);
    }

    timer = setTimeout(() => {
      getAllApi({ ...pagination, current_page: 1, search_text: searchFilter });
    }, SEARCH_DELAY_TIME);
  }

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    if (searchFilter) {
      timerRef.current = setTimeout(() => {
        getAllApi({ ...pagination, current_page: 1, search_text: searchFilter });
      }, SEARCH_DELAY_TIME);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [searchFilter]);

  const column = [
    {
      width: 100,

      value: 'action',
      headerName: 'action',
      field: 'action',
      view: 'view',
      nameAction: permissions,
      viewOnClick: viewOnClickHandler
    },
    {
      width: 250,

      value: 'user_name',
      headerName: 'User Name',
      field: 'user_name',
      text: 'text'
    },
    {
      width: 400,

      value: 'title',
      headerName: 'Product name',
      field: 'title',
      text: 'text',
      sortable: false
    },
    {
      width: 400,

      value: 'sku',
      headerName: 'product SKU',
      field: 'sku',
      text: 'text',
      sortable: false
    },
    {
      width: 100,

      value: 'price',
      headerName: 'Price',
      field: 'Price',
      text: 'text',
      sortable: false
    },

  ]

  return (
    <Grid container spacing={0}>
     
      <Grid item xs={12}>
      <CardHeader
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Wishlist />
            <span>Wishlist Products</span>
          </Box>
        }
        action={
          <HelpButton href="https://tcc-web-document.vercel.app/docs/sales-funnel/wishlist-products" />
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
              column={column}
              rows={result}
              handleSortChanges={handleChangeSortBy}
              pageSize={parseInt(pagination.per_page_rows.toString())}
              rowCount={pagination.total_items}
              page={pagination.current_page - 1}
              onPageChange={handleChangePerPageRows}
              iconTitle={'Product'}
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
        sx={{ '& .MuiDrawer-paper': { width: { xs: 950, sm: 950, md: 950, lg: 950 } } }}
      >
        <DrawerHeader
          title='View Wishlist Data'
          onClick={toggleViewDrawer}
        />

        <Box sx={{ display: 'flex' }}>
          <CardContent sx={{ display: 'flex', alignItems: 'center', flexDirection: 'column' }}>
            <CustomAvatar
              src={wishlistData?.product_image !== null ? `${webSetting?.image_base_url}${wishlistData?.product_image}` : '/images/product-gif.gif'}
              variant='rounded'
              alt='review image'
              sx={{ width: 200, height: 300, mb: 4 }}
            />
          </CardContent>
          <CardContent sx={{ pb: 4 }}>
            <Typography variant='body2' sx={{ color: 'text.disabled', textTransform: 'uppercase' }}>
              Product Details
            </Typography>
            <Box sx={{ pt: 4 }}>
              {wishlistData?.product_type === All_PRODUCT_TYPE?.Config_Ring_product ?
                <Box sx={{ display: 'flex', mb: 3 }}>
                  <Typography sx={{ mr: 2, fontWeight: 500 }}>Title:</Typography>
                  <Typography sx={{ color: 'text.secondary' }}>{wishlistData?.title?.replace("ct", `${karatData}`)}</Typography>
                </Box>
                :
                <Box sx={{ display: 'flex', mb: 3 }}>
                  <Typography sx={{ mr: 2, fontWeight: 500 }}>Title:</Typography>
                  <Typography sx={{ color: 'text.secondary' }}>{wishlistData?.title}</Typography>
                </Box>}
              <Box sx={{ display: 'flex', mb: 3 }}>
                <Typography sx={{ mr: 2, fontWeight: 500 }}>SKU:</Typography>
                <Typography sx={{ color: 'text.secondary' }}>{wishlistData?.sku}</Typography>
              </Box>

              {wishlistData?.product_size?.size &&
                <Box sx={{ display: 'flex', mb: 3 }}>
                  <Typography sx={{ mr: 2, fontWeight: 500 }}>Size:</Typography>
                  <Typography sx={{ color: 'text.secondary' }}>{wishlistData?.product_size?.size}</Typography>
                </Box>
              }
              {wishlistData?.product_length &&
                <Box sx={{ display: 'flex', mb: 3 }}>
                  <Typography sx={{ mr: 2, fontWeight: 500 }}>Length:</Typography>
                  <Typography sx={{ color: 'text.secondary' }}>{wishlistData?.product_length}</Typography>
                </Box>
              }
              {wishlistData?.product_karat &&
                <Box sx={{ display: 'flex', mb: 3 }}>
                  <Typography sx={{ mr: 2, fontWeight: 500 }}>Karat:</Typography>
                  <Typography sx={{ color: 'text.secondary' }}>{wishlistData?.product_karat}</Typography>
                </Box>
              }
              {wishlistData?.product_metal &&
                <Box sx={{ display: 'flex', mb: 3 }}>
                  <Typography sx={{ mr: 2, fontWeight: 500 }}>Metal:</Typography>
                  <Typography sx={{ color: 'text.secondary' }}>{wishlistData?.product_metal}</Typography>
                </Box>
              }
              {wishlistData?.Metal_tone &&
                <Box sx={{ display: 'flex', mb: 3 }}>
                  <Typography sx={{ mr: 2, fontWeight: 500 }}>Metal Tone:</Typography>
                  <Typography sx={{ color: 'text.secondary' }}>{wishlistData?.Metal_tone}</Typography>
                </Box>
              }
              {wishlistData?.head_metal_tone &&
                <Box sx={{ display: 'flex', mb: 3 }}>
                  <Typography sx={{ mr: 2, fontWeight: 500 }}>Head Tone:</Typography>
                  <Typography sx={{ color: 'text.secondary' }}>{wishlistData?.head_metal_tone}</Typography>
                </Box>
              }
              {wishlistData?.shank_metal_tone &&
                <Box sx={{ display: 'flex', mb: 3 }}>
                  <Typography sx={{ mr: 2, fontWeight: 500 }}>Shank Tone:</Typography>
                  <Typography sx={{ color: 'text.secondary' }}>{wishlistData?.shank_metal_tone}</Typography>
                </Box>
              }
              {wishlistData?.band_metal_tone &&
                <Box sx={{ display: 'flex', mb: 3 }}>
                  <Typography sx={{ mr: 2, fontWeight: 500 }}>Band Tone:</Typography>
                  <Typography sx={{ color: 'text.secondary' }}>{wishlistData?.band_metal_tone}</Typography>
                </Box>
              }
              {wishlistData?.product_details?.gemstone?.length > 0 &&
                <Box sx={{ display: 'flex', mb: 3 }}>
                  <Typography sx={{ mr: 2, fontWeight: 500 }}>Gemstone:</Typography>
                  <Box>
                    {finalStoneData.map((value: any, index: any) =>
                      <Typography sx={{ color: 'text.secondary' }}>
                        Stone{" "}{index + 1} : {value?.name}
                      </Typography>
                    )}
                  </Box>

                </Box>
              }
              {wishlistData?.product_type === All_PRODUCT_TYPE?.BirthStone_product &&
                <>
                  {wishlistData?.product_details?.engraving &&
                    <Box sx={{ mb: 3, display: 'flex' }}>
                      <Typography sx={{ mr: 2, fontWeight: 500 }}>Engraving:</Typography>
                      <Box>
                        {wishlistData?.product_details?.engraving.map((t: any, index: any) =>
                          <Typography sx={{ color: 'text.secondary' }}>Text{" "}{index + 1} : {t?.text} , Engraving{" "}{index + 1} : {t?.value}</Typography>
                        )}
                      </Box>
                    </Box>
                  }
                </>
              }
              {wishlistData?.product_type === All_PRODUCT_TYPE?.Config_Ring_product &&
                <>
                  {wishlistData?.product_details?.engraving &&
                    <Box sx={{ display: 'flex', mb: 3 }}>
                      <Typography sx={{ mr: 2, fontWeight: 500 }}>Engraving:</Typography>
                      <Typography sx={{ color: 'text.secondary' }}>{wishlistData?.product_details?.engraving}</Typography>
                    </Box>}
                </>
              }
              {wishlistData?.product_details?.font_style &&
                <Box sx={{ display: 'flex', mb: 3 }}>
                  <Typography sx={{ mr: 2, fontWeight: 500 }}>Font Style:</Typography>
                  <Typography sx={{ color: 'text.secondary' }}>{wishlistData?.product_details?.font_style}</Typography>
                </Box>
              }
            </Box>
          </CardContent>
        </Box>
        <Box>
          <CardContent sx={{ pb: 4, width: '350px' }}>
            <Typography variant='body2' sx={{ color: 'text.disabled', textTransform: 'uppercase' }}>
              User Details
            </Typography>
            <Box sx={{ pt: 4, width: 300 }}>
              <Box sx={{ display: 'flex', mb: 3 }}>
                <Typography sx={{ mr: 2, fontWeight: 500 }}>User Name:</Typography>
                <Typography sx={{ color: 'text.secondary' }}>{wishlistData?.user_name ? wishlistData?.user_name : '-'}</Typography>
              </Box>

              <Box sx={{ display: 'flex', mb: 3 }}>
                <Typography sx={{ mr: 2, fontWeight: 500 }}>Email:</Typography>
                <Typography sx={{ color: 'text.secondary' }}>{wishlistData?.user_email ? wishlistData?.user_email : '-'}</Typography>
              </Box>

              <Box sx={{ display: 'flex', mb: 3 }}>
                <Typography sx={{ mr: 2, fontWeight: 500 }}>Phone Number:</Typography>
                <Typography sx={{ color: 'text.secondary' }}>{wishlistData?.user_phone_numer ? wishlistData?.user_phone_numer : '-'}</Typography>
              </Box>
            </Box>
          </CardContent>
        </Box>
      </Drawer>
    </Grid >
  )
}

export default WishlistProduct

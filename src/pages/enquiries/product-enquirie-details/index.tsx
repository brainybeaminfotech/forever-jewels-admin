import { Icon } from "@iconify/react"
import { Box, Card, Divider, Grid, Typography } from "@mui/material"
import { useRouter } from "next/router"
import { useEffect, useState } from "react"
import { toast } from "react-hot-toast"
import { useSettings } from "src/@core/hooks/useSettings"
import { All_PRODUCT_TYPE, appErrors } from "src/AppConstants"
import WebButton from "src/componets/Button"
import { PRODUCT_INQUIRIES_DETAIL } from "src/services/AdminServices"
import { getWebSetting } from "src/utils/helper"

type User = {
    full_name: string,
    email: string,
    product_id: number,
    contact_number: string,
    message: string,
    admin_action: number,
    admin_comments: string,
    product_name: string,
    product_sku: string,
    metal: string,
    Karat: number,
    Metal_tone: string,
    product_size: number,
    product_length: number,
    product_image: any,
    product_sort_description: string,
    diamond_shape: string,
    diamond_color: string,
    diamond_clarity: string,
    diamond_weight: string,
    head_metal_tone: string,
    band_metal_tone: string,
    head_style: string,
    engraving_with_names: any,
    shank_metal_tone: any,
    font_style: string,
    shank_setting: string,
    product_json: any,
    design_type: any,
    product_type:any
}

const ProductEnquirieDetails = () => {

    const [productEnquirieDetail, setProductEnquirieDetail] = useState<Partial<User>>({})

    const router = useRouter();
    const { id } = router.query;
    const webSetting = getWebSetting();

    const route = useRouter()
    const {
        settings: direction
    } = useSettings()

    /////////////////////// PRODUCT-INQUIRIES-DETAIL API ///////////////////////
    const productInquiriesData = async (id: number) => {
        const payload = {
            "id": id,
        };
        try {
            const data = await PRODUCT_INQUIRIES_DETAIL(payload);
            if (data.code === 200 || data.code === "200") {
                setProductEnquirieDetail(data.data.inquiriesDetails)
            } else {
                return toast.error(data.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
        }

        return false;
    }

    useEffect(() => {
        const productInquirieId: string = id as string
        if (productInquirieId != undefined) {
            productInquiriesData(parseInt(productInquirieId));
        }
    }, [router.isReady])
    
return (
        <>
            <WebButton startIcon={<Icon icon='material-symbols:arrow-back-rounded' />} variant='contained' sx={{ mr: 3, mb: 4, '& svg': { mr: 2 } }} onClick={() => route.back()}>
                Back
            </WebButton>
            <Grid container spacing={3}>
                {/* Left: Product Info Card */}
                <Grid item xs={12} md={5}>
                    <Card sx={{ minHeight: 420, display: 'flex', flexDirection: 'column', alignItems: 'center', p: 3 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 2 }}>
                            <Box sx={{ width: 100, height: 100, borderRadius: '50%', bgcolor: '#e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2, overflow: 'hidden' }}>
                                <img
                                    src={`${webSetting?.image_base_url}${productEnquirieDetail?.product_image}`}
                                    alt="Product"
                                    style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
                                />
                            </Box>
                            <Typography variant='h6' sx={{ mb: 1, fontWeight: 700, textAlign: 'center', lineHeight: 1.2 }}>
                                {productEnquirieDetail?.product_json?.product_name ?? productEnquirieDetail?.product_name ?? '-'}
                            </Typography>
                        </Box>
                        <Divider sx={{ width: '100%', mb: 2 }} />
                        <Box sx={{ width: '100%' }}>
                            <Typography sx={{ fontWeight: 700, color: 'primary.main', mb: 4, mt: 2, fontSize: 14 }}>PRODUCT DETAILS</Typography>
                            {[
                                { label: 'SKU', value: productEnquirieDetail?.product_json?.SKU ?? productEnquirieDetail?.product_sku },
                                { label: 'Product ID', value: productEnquirieDetail?.product_id },
                                { label: 'Description', value: productEnquirieDetail?.product_sort_description }
                            ].map((item, idx) => (
                                <Box key={idx} sx={{ display: 'flex', alignItems: 'center' }}>
                                    <Typography sx={{ fontWeight: 500, color: 'primary.main', minWidth: 120, fontSize: 13, mr: 2, my: 1 }}>{item?.label}:</Typography>
                                    <Typography sx={{ color: 'secondary.main', fontSize: 13, my: 1, wordBreak:'break-all', whiteSpace:'normal' }}>{item?.value ?? '-'}</Typography>
                                </Box>
                            ))}
                        </Box>
                        {productEnquirieDetail?.product_json?.store_number && productEnquirieDetail?.product_json?.sales_associate && <Box sx={{ width: '100%' }}>
                            <Typography sx={{ fontWeight: 700, color: 'primary.main', mb: 4, mt: 2, fontSize: 14 }}>STORE DETAILS</Typography>
                            {[
                                { label: 'Store Number', value: productEnquirieDetail?.product_json?.store_number },
                                { label: 'Sales Associate', value: productEnquirieDetail?.product_json?.sales_associate },
                            ].map((item, idx) => (
                                <Box key={idx} sx={{ display: 'flex', alignItems: 'center' }}>
                                    <Typography sx={{ fontWeight: 500, color: 'primary.main', minWidth: 120, fontSize: 13, mr: 2, my: 1 }}>{item?.label}:</Typography>
                                    <Typography sx={{ color: 'secondary.main', fontSize: 13, my: 1 }}>{item?.value ?? '-'}</Typography>
                                </Box>
                            ))}
                        </Box>}
                    </Card>
                </Grid>
                {/* Top-right: User Details */}
                <Grid item xs={12} md={7}>
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={12}>
                            <Card sx={{ p: 3 }}>
                                <Typography sx={{ fontWeight: 700, color: 'primary.main', mb: 4, mt: 2, fontSize: 14 }}>USER DETAILS</Typography>
                                {[
                                    { label: 'Full Name', value: productEnquirieDetail?.full_name },
                                    { label: 'Email', value: productEnquirieDetail?.email },
                                    { label: 'Contact', value: productEnquirieDetail?.contact_number?.includes('undefined') || /^\+\d+\s*$/.test(String(productEnquirieDetail?.contact_number)) ? '-' : productEnquirieDetail?.contact_number },
                                    { label: 'Message', value: productEnquirieDetail?.message }
                                ].map((item: any, idx: number) => (
                                    <Box key={idx} sx={{ display: 'flex', minWidth: 140, alignItems: 'center' }}>
                                        <Typography sx={{ fontWeight: 500, color: 'primary.main', minWidth: 120, fontSize: 13, mr: 2, my: 1 }}>{item?.label} :</Typography>
                                        <Typography sx={{ color: 'secondary.main', fontSize: 13, my: 1 }}>{item?.value ?? '-'}</Typography>
                                    </Box>
                                ))}
                            </Card>
                        </Grid>
                        <Grid item xs={12} md={12}>
                            <Card sx={{ minHeight: 180, display: 'flex', flexDirection: 'column', justifyContent: 'center', p: 3, mt: 3 }}>
                                {/* Diamond Details Section */}
                                {(() => {
                                    let stoneValue: any = '-';
                                    if (productEnquirieDetail?.product_json?.stone) {
                                        try {
                                            const stoneObj = JSON.parse(productEnquirieDetail.product_json.stone);
                                            if (stoneObj && typeof stoneObj === 'object') {
                                                stoneValue = Object.values(stoneObj).filter(Boolean).join(', ');
                                            }
                                        } catch (e: any) {
                                            stoneValue = '-';
                                        }
                                    }
                                    const diamondFields = [
                                        { label: 'Stone Name', value: productEnquirieDetail?.product_json?.stone_name || '-' },
                                        { label: 'Stone Type', value: productEnquirieDetail?.product_json?.stone_type || '-' },
                                        { label: 'Gemstone Type', value: productEnquirieDetail?.product_json?.gemstone_type || '-' },
                                        { label: 'Diamond Shape', value: productEnquirieDetail?.diamond_shape },
                                        { label: 'Diamond Color', value: productEnquirieDetail?.diamond_color },
                                        { label: 'Diamond Clarity', value: productEnquirieDetail?.diamond_clarity },
                                        { label: 'Diamond Weight', value: productEnquirieDetail?.product_json?.stone_weight && productEnquirieDetail?.product_json?.stone_weight !== "undefined" ? `${productEnquirieDetail?.product_json?.stone_weight} ct` : '-' },
                                        { label: 'Design Type', value: productEnquirieDetail?.design_type || '-' },
                                        { label: 'Setting Type', value: productEnquirieDetail?.product_json?.setting_style || '-' },
                                        { label: 'Side Stone Name', value: productEnquirieDetail?.product_json?.side_stone_name || '-' },
                                        { label: 'Side Stone Type', value: productEnquirieDetail?.product_json?.side_stone_type || '-' },
                                        
                                        { label: 'Stone', value: stoneValue }

                                    ].filter(Boolean);
                                    const visibleDiamondFields = diamondFields.filter(item => item?.value !== undefined && item?.value !== "undefined" && item?.value !== null && item?.value !== '' && item?.value !== '-');

                                    // Metal details logic
                                    let engravingValue: any = '';
                                    if (productEnquirieDetail?.engraving_with_names) {
                                        try {
                                            const engravingObj = JSON.parse(productEnquirieDetail?.engraving_with_names);
                                            if (engravingObj && typeof engravingObj === 'object') {
                                                engravingValue = Object.values(engravingObj).filter(Boolean).join(', ');
                                            }
                                        } catch (e: any) {
                                            engravingValue = '';
                                        }
                                    }
                                    const metalFields = [
                                        { label: 'Metal', value: productEnquirieDetail?.metal },
                                        { label: 'Metal Tone', value: productEnquirieDetail?.Metal_tone },
                                        { label: 'Head Metal Tone', value: productEnquirieDetail?.head_metal_tone },
                                        { label: 'Band Metal Tone', value: productEnquirieDetail?.band_metal_tone },
                                        { label: 'Head Style', value: productEnquirieDetail?.head_style },
                                       
                                        { label: 'Product Size', value: productEnquirieDetail?.product_size },
                                        productEnquirieDetail?.product_length ? { label: 'Product Length', value: productEnquirieDetail?.product_length } : null,
                                        { label: 'Karat', value: productEnquirieDetail?.Karat ? `${productEnquirieDetail?.Karat} K` : '-' },
                                        { label: 'Shank Metal Tone', value: productEnquirieDetail?.shank_metal_tone },

                                        (
                                            productEnquirieDetail?.product_type === All_PRODUCT_TYPE.Product ||
                                            productEnquirieDetail?.product_type === All_PRODUCT_TYPE.Config_Ring_product
                                        )
                                            ? { label: 'Shank Setting', value: productEnquirieDetail?.shank_setting }
                                            : { label: 'Style', value: productEnquirieDetail?.shank_setting },
                                        { label: 'Font Style', value: productEnquirieDetail?.font_style || '-' },
                                        { label: 'Engraving', value: engravingValue || '-' },
                                    ].filter(Boolean);
                                    const visibleMetalFields = metalFields.filter(item => item?.value !== undefined && item?.value !== "undefined" && item?.value !== null && item?.value !== '' && item?.value !== '-');

                                    // Layout: if diamond details exist, show both in md=6, else metal is md=12
                                    return (
                                        <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-start', width: '100%' }}>
                                            {visibleDiamondFields.length > 0 && (
                                                <Box sx={{ flex: 1, pr: 2 }}>
                                                    <Typography sx={{ fontWeight: 700, color: 'primary.main', mb: 2, mt: 2, fontSize: 14 }}>DIAMOND DETAILS</Typography>
                                                    <Box sx={{ mb: 3 }}>
                                                        {visibleDiamondFields.map((item: any, idx: number) => (
                                                            <Box key={idx} sx={{ display: 'flex', alignItems: 'center' }}>
                                                                <Typography sx={{ fontWeight: 500, color: 'primary.main', minWidth: 140, fontSize: 13, mr: 2, my: 1 }}>{item?.label} :</Typography>
                                                                <Typography sx={{ color: 'secondary.main', fontSize: 13, my: 1 }}>{item?.value}</Typography>
                                                            </Box>
                                                        ))}
                                                    </Box>
                                                </Box>
                                            )}
                                            <Box sx={{ flex: 1 }}>
                                                <Typography sx={{ fontWeight: 700, color: 'primary.main', mb: 2, mt: visibleDiamondFields.length > 0 ? 2 : 0, fontSize: 14 }}>METAL DETAILS</Typography>
                                                <Box>
                                                    {visibleMetalFields.map((item: any, idx: number) => (
                                                        <Box key={idx} sx={{ display: 'flex', alignItems: 'center' }}>
                                                            <Typography sx={{ fontWeight: 500, color: 'primary.main', minWidth: 140, fontSize: 13, mr: 2, my: 1 }}>{item?.label} :</Typography>
                                                            <Typography sx={{ color: 'secondary.main', fontSize: 13, my: 1 }}>{item?.value}</Typography>
                                                        </Box>
                                                    ))}
                                                </Box>
                                            </Box>
                                        </Box>
                                    );
                                })()}
                            </Card>
                        </Grid>
                    </Grid>
                </Grid>
            </Grid>
        </>
    )
}

export default ProductEnquirieDetails
import React, { useEffect, useState } from "react";
import {
    Box,
    Card,
    CardContent,
    Grid,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Table,
    TableBody,
    TableCell,
    TableRow,
    Button,
    CircularProgress,
} from "@mui/material";
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useRouter } from "next/router";
import { LOOSE_DIAMOND_DETAIL } from "src/services/AdminServices";
import toast from "react-hot-toast";
import { COLORS, DEFAULT_STATUS_CODE_SUCCESS } from "src/AppConstants";
import WebButton from "src/componets/Button";
import { Label12Regular, Label16Medium, Label20Medium, PrimaryLabel } from "src/componets/typography";

const DiamondDetailPage: React.FC = () => {

    //** state
    const [expanded, setExpanded] = React.useState<string | false>(false);
    const [decodedId, setDecodedId] = useState<any>()
    const [stockDetail, setStockDetail] = useState<any>()
    const [loading, setLoading] = useState<boolean>(false);
    const [copied, setCopied] = useState<any>({});

    const [selectedMedia, setSelectedMedia] = useState({
        type: "image",
        src: stockDetail?.image_link,
    });

    //** const 
    const route = useRouter()
    const { id }: any = route.query

    const handleRedirect = () => {
        // Redirect to the loose diamond products page
        route.push('/product/loose-diamond-products')
    }

    //** Function to get a loose diamond stock by id
    const getStock = async (decodedId: string): Promise<boolean> => {
        setLoading(true);
        try {
            const data = await LOOSE_DIAMOND_DETAIL(decodedId);
            if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
                setStockDetail(data?.data);
            } else {
                toast.error(data?.message);
            }
        } catch (e: any) {
            toast.error(e?.data?.message);
        } finally {
            setLoading(false);
        }

        return false;
    };

    //** Handles the accordion change event.
    const handleAccordionChange = (panel: string) => (
        event: React.SyntheticEvent,
        isExpanded: boolean
    ) => {
        // Set the expanded panel to the clicked panel, or collapse if already expanded
        setExpanded(isExpanded ? panel : false);
    };

    //** Handles the thumbnail click event.
    const handleThumbnailClick = (type: string, src: string) => {
        setSelectedMedia({ type, src });
    };

    //** Handles the copy button click event.
    const handleCopy = (url: string, key: any) => {
        if (url) {
            // Copy the URL to the user's clipboard
            navigator.clipboard.writeText(url).then(() => {
                // Update the copied status in the state
                setCopied({ [key]: true });
                // Reset the copied status after 2 seconds
                setTimeout(() => setCopied({ [key]: false }), 2000);
            });
        }
    };

    //** useEffect
    useEffect(() => {
        if (id) {
            const decoded = Buffer.from(id as string, 'base64').toString(
                'utf-8',
            )
            setDecodedId(decoded)
        }
    }, [id])

    useEffect(() => {
        if (decodedId) {
            getStock(decodedId);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [decodedId])

    useEffect(() => {
        if (stockDetail) {
            setSelectedMedia({
                type: "image",
                src: stockDetail?.image_link
            })
        }
    }, [stockDetail])

    if (loading) {
        return (
            <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                minHeight="100vh"
            >
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            <Box
                sx={{
                    background: 'white',
                    rowGap: 2,
                    columnGap: 4,
                    borderRadius: "8px",
                    paddingLeft: 5,
                    paddingRight: 3,
                    marginBottom: 4,
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    boxShadow: "0 4px 12px rgba(0, 0, 0, 0.05)",
                }}
            >
                <Label20Medium sx={{ color: '#161616', my: 5 }}>
                    Diamond Detail
                </Label20Medium>
                <h3 style={{ color: '#161616', fontWeight: 600 }}></h3>
                <WebButton
                    onClick={handleRedirect}
                    variant="contained"
                    sx={{ '& svg': { mr: 2 }, padding: '8px 16px' }}
                >
                    Diamond List
                </WebButton>
            </Box>

            <Grid container spacing={3}>
                <Grid item xs={12} md={6} lg={4}>
                    <Card>
                        <CardContent>
                            <Box
                                textAlign="center"
                                sx={{
                                    width: "100%",
                                    maxWidth: "400px",
                                    maxHeight: "500px",
                                    height: {
                                        xs: "auto",
                                        sm: "500px",
                                        md: "500px",
                                        lg: "375px",
                                        xl: "500px",
                                    },
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    backgroundColor: "white",
                                    overflow: "hidden",
                                    borderRadius: "8px",
                                    margin: "0 auto",
                                }}
                            >
                                {selectedMedia.type === "image" ? (
                                    <img
                                        src={selectedMedia.src ? selectedMedia.src : '/images/looseDiamondImage.gif'}
                                        alt="image"
                                        style={{
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "contain",
                                        }}
                                    />
                                ) : (
                                    <iframe
                                        src={selectedMedia.src}
                                        style={{
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "contain",
                                        }}
                                    />
                                )}
                            </Box>

                            <Box display="flex" justifyContent="center" mt={2} gap={1}>

                                <img
                                    src={stockDetail?.image_link ? stockDetail?.image_link : '/images/looseDiamondImage.gif'}
                                    alt="thumb-image"
                                    style={{
                                        width: "50px",
                                        height: "45px",
                                        borderRadius: "8px",
                                        cursor: "pointer",
                                        border: "1px solid #ddd",
                                    }}
                                    onClick={() =>
                                        handleThumbnailClick(
                                            "image",
                                            stockDetail?.image_link ? stockDetail?.image_link : '/images/looseDiamondImage.gif')
                                    }
                                />

                                {stockDetail?.video_link &&
                                    <img
                                        alt="360"
                                        src='/images/360.png'
                                        style={{
                                            padding: '7px',
                                            width: "80px",
                                            height: "45px",
                                            borderRadius: "8px",
                                            cursor: "pointer",
                                            border: "1px solid #ddd",
                                            background: 'white'
                                        }}
                                        onClick={() =>
                                            handleThumbnailClick(
                                                "video",
                                                stockDetail?.video_link
                                            )}
                                    />
                                }
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={6} lg={8}>
                    <Box>
                        <Box
                            sx={{
                                width: "100%",
                                color: "#BC5181",
                                borderRadius: '10px',
                                padding: "5px 20px 0px 20px",
                                textAlign: "left",
                            }}
                        >
                            <Label20Medium variant="h5" sx={{ color: '#161616' }}>
                                {stockDetail?.weight} ct {stockDetail?.shape} {stockDetail?.color} {stockDetail?.fancy_color_intensity} Diamond
                            </Label20Medium>
                        </Box>
                        <Table sx={{ marginTop: 3 }}>
                            <TableBody>
                                {[
                                    ["Stone", stockDetail?.stone ? stockDetail?.stone : '-'],
                                    ["Stone Type", stockDetail?.stone_type ? stockDetail?.stone_type === "1" ? "Natural" : "Labgrown" : '-'],
                                    ["Shape", stockDetail?.shape ? stockDetail?.shape : '-'],
                                    ["Color", stockDetail?.color ? stockDetail?.color : '-'],
                                    ["Color Intensity", stockDetail?.fancy_color_intensity ? stockDetail?.fancy_color_intensity : '-'],
                                    ["Clarity", stockDetail?.clarity ? stockDetail?.clarity : '-'],
                                    ["Lab", stockDetail?.lab ? stockDetail?.lab : '-'],
                                    ["Availability", stockDetail?.availability ? stockDetail?.availability : '-'],
                                    ["Polish", stockDetail?.polish ? stockDetail?.polish : '-'],
                                    ["Symmetry", stockDetail?.symmetry ? stockDetail?.symmetry : '-'],
                                    ["Fluorescence Intensity", stockDetail?.fluorescence_intensity ? stockDetail?.fluorescence_intensity : '-'],
                                ].map(([key, value], index) => (
                                    <TableRow
                                        key={key}
                                        sx={{
                                            backgroundColor: index % 2 === 0 ? "white" : "#f9f9f9",
                                        }}
                                    >
                                        <TableCell
                                            sx={{
                                                fontWeight: "bold",
                                                borderBottom: "none",
                                                borderTopLeftRadius: 8,
                                                borderBottomLeftRadius: 8,
                                            }}
                                        >
                                            {key}
                                        </TableCell>
                                        <TableCell
                                            align="right"
                                            sx={{
                                                borderBottom: "none",
                                                borderTopRightRadius: 8,
                                                borderBottomRightRadius: 8,
                                            }}
                                        >
                                            {value}
                                        </TableCell>
                                    </TableRow>

                                ))}
                            </TableBody>
                        </Table>
                    </Box>
                    <Box sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 2,
                    }}>
                        <Box
                            sx={{
                                mt: 4,
                                display: "flex",
                                justifyContent: "start",
                                alignItems: "center",
                                flexWrap: "wrap",
                                gap: 2,
                            }}
                        >
                            <Box
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    padding: "4px 16px",
                                    borderRadius: "8px",
                                    backgroundColor: "white",
                                    textAlign: "center",
                                    flexWrap: "wrap",
                                }}
                            >
                                <Label20Medium
                                    sx={{
                                        marginRight: "8px",
                                        color: "grey.700",
                                        whiteSpace: "nowrap",
                                    }}
                                >
                                    Price Per Carat:
                                </Label20Medium>
                                <Label20Medium
                                    color="primary"
                                    sx={{ display: "inline-block" }}
                                >
                                    ${stockDetail?.total_price}
                                </Label20Medium>
                            </Box>
                        </Box>
                        <Box sx={{
                            mt: 4,
                            display: 'flex',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: 2,
                        }}>

                            {(stockDetail?.image_link || stockDetail?.video_link || stockDetail?.certificate_url) && (
                                <Label16Medium
                                    sx={{
                                        mr: 2,
                                        whiteSpace: "nowrap",
                                    }}
                                >
                                    Copy Url Links:
                                </Label16Medium>
                            )}

                            {stockDetail?.image_link &&
                                <WebButton
                                    onClick={() => handleCopy(stockDetail?.image_link, 'image')}
                                    variant="outlined"
                                    fontColor={COLORS.black}
                                    sx={{ flex: '1 1 auto', minWidth: 100 }}
                                >
                                    {copied.image ? 'Link Copied' : 'Image URL'}
                                </WebButton>
                            }

                            {stockDetail?.video_link &&
                                <WebButton
                                    onClick={() => handleCopy(stockDetail?.video_link, 'video')}
                                    sx={{ mx: 2, flex: '1 1 auto', minWidth: 100 }}
                                    fontColor={COLORS.black}
                                    variant="outlined"
                                >
                                    {copied.video ? 'Link Copied' : 'Video URL'}
                                </WebButton>
                            }

                            {stockDetail?.certificate_url &&
                                <WebButton
                                    onClick={() => handleCopy(stockDetail?.certificate_url, 'certificate')}
                                    variant="outlined"
                                    fontColor={COLORS.black}
                                    sx={{ flex: '1 1 auto', minWidth: 100 }}
                                >
                                    {copied.certificate ? 'Link Copied' : 'Certificate URL'}
                                </WebButton>
                            }

                        </Box>
                    </Box>

                </Grid>
            </Grid>

            <Grid container mt={10} spacing={6}>
                <Grid item xs={12} md={6}>
                    <Table
                        sx={{
                            marginTop: 3,
                            boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                            borderRadius: 2,
                            overflow: "hidden",
                        }}
                    >
                        <TableBody>
                            {[
                                ["Stock ID", stockDetail?.stock_id ? stockDetail?.stock_id : '-'],
                                ["Quantity", stockDetail?.quantity ? stockDetail?.quantity : '-'],
                                ["Table Value", stockDetail?.table_per ? stockDetail?.table_per : '-'],

                                ["Certificate", stockDetail?.certificate ? stockDetail?.certificate : '-'],
                                ["Certificate Url", stockDetail?.certificate_url ? stockDetail?.certificate_url : '-'],

                                ["Culet Size", stockDetail?.culet_size ? stockDetail?.culet_size : '-'],

                                ["Sort Description", stockDetail?.sort_description ? stockDetail?.sort_description : '-'],
                                ["Weight", stockDetail?.weight ? stockDetail?.weight : '-'],

                                ["Country", stockDetail?.country ? stockDetail?.country : '-'],
                                ["State", stockDetail?.state ? stockDetail?.state : '-'],
                                ["City", stockDetail?.city ? stockDetail?.city : '-'],
                                ["Cut Grade", stockDetail?.cut_grade ? stockDetail?.cut_grade : '-'],
                            ].map(([key, value], index) => (
                                <TableRow
                                    key={key}
                                    sx={{
                                        backgroundColor: index % 2 === 0 ? "#f9f9f9" : "white",
                                        "&:last-child td, &:last-child th": { border: 0 },
                                    }}
                                >
                                    <TableCell
                                        sx={{
                                            fontWeight: "bold",
                                            padding: "12px 16px",
                                            borderBottom: "1px solid #e0e0e0",
                                            display: "flex",
                                            justifyContent: "space-between",
                                        }}
                                    >
                                        <span>{key}</span>
                                        <span>{value}</span>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>

                </Grid>
                <Grid item xs={12} md={6} lg={6}>
                    <Table
                        sx={{
                            marginTop: 3,
                            boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                            borderRadius: 2,
                            overflow: "hidden",
                        }}
                    >
                        <TableBody>
                            {[
                                ["Depth Value", stockDetail?.depth_per ? stockDetail?.depth_per : '-'],
                                ["Fancy Color", stockDetail?.fancy_color ? stockDetail?.fancy_color : '-'],
                                ["Fancy Color Overtone", stockDetail?.fancy_color_overtone ? stockDetail?.fancy_color_overtone : '-'],
                                ["Fluorescence Color", stockDetail?.fluorescence_color ? stockDetail?.fluorescence_color : '-'],

                                ["Girdle Per", stockDetail?.girdle_per ? stockDetail?.girdle_per : '-'],
                                ["Growth Type", stockDetail?.growth_type ? stockDetail?.growth_type : '-'],

                                ["In Matched Pair Separable", stockDetail?.in_matched_pair_separable ? stockDetail?.in_matched_pair_separable : '-'],

                                ["Long Description", stockDetail?.long_description ? stockDetail?.long_description : '-'],
                                ["Measurements", stockDetail?.measurements ? stockDetail?.measurements : '-'],
                                ["MM Size", stockDetail?.mm_size ? stockDetail?.mm_size : '-'],

                                ["Pair Stock", stockDetail?.pair_stock ? stockDetail?.pair_stock : '-'],

                                ["Seive Size", stockDetail?.seive_size ? stockDetail?.seive_size : '-'],
                            ].map(([key, value], index) => (
                                <TableRow
                                    key={key}
                                    sx={{
                                        backgroundColor: index % 2 === 0 ? "#f9f9f9" : "white",
                                        "&:last-child td, &:last-child th": { border: 0 },
                                    }}
                                >
                                    <TableCell
                                        sx={{
                                            fontWeight: "bold",
                                            padding: "12px 16px",
                                            borderBottom: "1px solid #e0e0e0",
                                            display: "flex",
                                            justifyContent: "space-between",
                                        }}
                                    >
                                        <span>{key}</span>
                                        <span>{value}</span>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>

                </Grid>
            </Grid>
        </Box>
    );
};

export default DiamondDetailPage;

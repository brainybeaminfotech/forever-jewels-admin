import { Icon } from "@iconify/react"
import { Button, Card, CardContent, CardHeader, Divider, Grid, IconButton, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Typography } from "@mui/material"
import { Box } from "@mui/system"
import Router, { useRouter } from "next/router"
import React, { Fragment, use, useEffect, useState } from "react"
import { toast } from "react-hot-toast"
import { appErrors } from "src/AppConstants"
import WebButton from "src/componets/Button"
import TccSelect from "src/customComponents/Form-Elements/select"
import DeleteDataModel from "src/customComponents/delete-model"
import { IMAGE_UPLOAD_TYPE, MetalTones } from "src/data/enum"
import { GET_BY_ID_PRODUCTS, GET_BY_ID_PRODUCTS_SHOW_IMAGE, PRODUCT_IMAGE_DELETE } from "src/services/AdminServices"
import { getWebSetting } from "src/utils/helper"


const productTypeList = [
  {
    id: 1,
    name: "Product Image",
  },
  {
    id: 2,
    name: "Other Image"
  },

  // {
  //     id: 3,
  //     name: "360 Images",
  // },
  {
    id: 4,
    name: "Video",
  },
  {
    id: 5,
    name: "Glb File",
  }
]

const ShowProductImageUpload = (data: any) => {
  // ---- Constants ----
  const webSetting = getWebSetting();

  const [metalToneList, setMetalToneList] = useState<any[]>([])
  const [ismetalToneNull, setIsMetalToneNull] = useState(false)
  const [productImagesList, setProductImagesList] = useState<any[]>([])
  const [displayImagesList, setDisplayImagesList] = useState<any[]>([])
  const [metalTone, setMetalTone] = useState('')
  const [productType, setProductType] = useState<any>('')
  const [mainProductId, setmainProductId] = useState()
  const [productId, setProductId] = useState(0)
  const [showModel, setShowModel] = useState(false);
  const [imageId, setImageId] = useState()
  const [isDeleted, setIsDeleted] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { id } = router.query

  const deleteOnClickHandler = async (data: any) => {
    setImageId(data)
    setShowModel(!showModel)
  }

  /////////////////////// DELETE API ///////////////////////

  const toggleModel = (showdata: any) => {
    setShowModel(showdata)
  }

  const imageDeleteApi = async (data: any) => {
    setLoading(true)
    const newFile = [...productImagesList]
    newFile.splice(newFile.indexOf(data), 1)

    const payload = {
      "id_product": mainProductId,
      "id": imageId,
    }
    try {
      const data = await PRODUCT_IMAGE_DELETE(payload);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setShowModel(!showModel)
        getByIdProductData(productId)
        setIsDeleted(true)
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
    finally {
      setLoading(false)
    }

    return false;
  }

  ////////////////// GETBYID API //////////////////

  const getByIdProductData = async (id: number) => {
    const data = await GET_BY_ID_PRODUCTS_SHOW_IMAGE(id);
    if (data.code === 200 || data.code === "200") {
      setmainProductId(data.data.findProduct.id);
      setProductImagesList(data.data.findProduct.product_images)
      const productImages = data?.data?.findProduct?.product_images || [];
      const isAnyMetalToneNull = productImages.some((image:any)=> parseInt(image?.image_type) !== productTypeList.find((item: any) => item.name === "Glb File")?.id && (image?.id_metal_tone === null || image?.id_metal_tone === undefined));
      setIsMetalToneNull(isAnyMetalToneNull)
      if (!metalTone) {
        if (isAnyMetalToneNull) {
          const metalToneList = data?.data?.metal_tone || [];

          const mergeGroupCodes = [MetalTones.WG, MetalTones.Silver, MetalTones.Platinum];

          const mergeGroupItems = metalToneList.filter((item: any) => {
            const match = mergeGroupCodes.includes(item.sort_code);
            return match;
          });

          const remainingItems = metalToneList.filter((item: any) =>
            !mergeGroupCodes.includes(item.sort_code)
          );

          let finalList = [...remainingItems];

          if (mergeGroupItems.length > 0) {
            // Sort mergeGroupItems according to mergeGroupCodes order
            const sortedMergeItems = mergeGroupCodes
              .map(code => mergeGroupItems.find((item: any) => item.sort_code === code))
              .filter(Boolean);

            const mergedName = sortedMergeItems
              .map((item: any) => item.name)
              .join(" / ");

            const mergedGroup = {
              id: "merged-wg-group",
              name: mergedName,
              sort_code: "merged_wg",
              isMerged: true,
              items: mergeGroupItems,
            };
            finalList.unshift(mergedGroup);
          } 
          setMetalToneList(finalList);
        } else {
          setMetalToneList(data.data.metal_tone);
        }
      }
    
    }
  }

  useEffect(() => {
    if (metalToneList?.length !== 0) {
      setMetalTone(metalToneList[0]?.id)
    }
  }, [metalToneList])

  useEffect(() => {
    let productImages: any[] = [];

    if (parseInt(productType) === parseInt(IMAGE_UPLOAD_TYPE?.glbUpload)) {
      // GLB files are not tone-specific — filter only by image_type
      productImages = productImagesList.filter(
        (t: any) => parseInt(t.image_type) === parseInt(IMAGE_UPLOAD_TYPE?.glbUpload)
      );
      setDisplayImagesList(productImages);
    } else if (productType !== "" && metalTone !== "") {
      productImages = productImagesList.filter((t: any) => {
        if (ismetalToneNull) {
          const isSameType = parseInt(t.image_type) === parseInt(productType);
          let hasMatchingTone = false;

          // If metalTone is merged group, show images with null id_metal_tone
          if (metalTone === "merged-wg-group") {
            hasMatchingTone = t.id_metal_tone === null || t.id_metal_tone === undefined;
          } else {
            hasMatchingTone = parseInt(t.id_metal_tone) === parseInt(metalTone);
          }

          return isSameType && hasMatchingTone;
        } else {
          return (
            parseInt(t.image_type) === parseInt(productType) &&
            parseInt(t.id_metal_tone) === parseInt(metalTone)
          );
        }
      });
      setDisplayImagesList(productImages);
    } else {
      // Only reset to empty if we're not in a valid state
      if (productType !== "" || metalTone !== "") {
        setDisplayImagesList([]);
      }
    }
  }, [productType, metalTone, isDeleted, productImagesList, ismetalToneNull]);

  useEffect(() => {
    const productDetailId = router.asPath.split("/?id=")[1]
    if (productDetailId != undefined) {
      setProductId(parseInt(productDetailId))
      if (productDetailId) {
        getByIdProductData(parseInt(productDetailId))
      }
    }
  }, [router.isReady])

  useEffect(() => {
    if (metalTone !== "" && productTypeList?.length !== 0) {
      setProductType(productTypeList[0]?.id)
    }

  }, [productTypeList, metalTone])

  useEffect(() => {
    if (metalToneList?.length === 0) {
      setDisplayImagesList(productImagesList)

    }
  }, [productImagesList])

  return (
    <Fragment>
      <WebButton variant='contained' sx={{ ml: 5, mb: 4, '& svg': { mr: 2 } }} onClick={() => Router.push('/product/all-products')}>
        Back
      </WebButton>
      <Grid container spacing={6}>
        <Grid item xs={12} md={12} lg={12} sx={{ ml: 5 }}>
          <Card>
            <CardContent>
              {metalToneList?.length !== 0 && <Box sx={{ display: 'flex' }}>
                <Grid xs={12} md={12} lg={6} sx={{ mr: 4 }}>
                  <TccSelect
                    fullWidth
                    size='small'
                    inputLabel="Select product Tone"
                    label='Selete product Tone'
                    id='controlled-select'
                    value={metalTone}
                    onChange={(e: any) => {
                      setMetalTone(e.target.value)
                      if (parseInt(productType) === parseInt(IMAGE_UPLOAD_TYPE?.glbUpload)) {
                        setProductType('')
                      }
                    }}
                    title='name'
                    Options={metalToneList}
                  />
                </Grid>
                <Grid xs={12} md={12} lg={6} sx={{ mr: 4 }}>
                  <TccSelect
                    fullWidth
                    size='small'
                    inputLabel="Select Image Type"
                    label='Selete Image type'
                    id='controlled-select'
                    value={productType}
                    onChange={(e: any) => {
                      setProductType(e.target.value)
                      if (e.target.value === 5) {
                        setMetalTone('')
                      } else if (e.target.value === "") {
                        setMetalTone(metalToneList[0]?.id)
                      }
                    }}
                    title='name'
                    Options={metalToneList?.length === 0 ? [] : productTypeList}
                  />
                </Grid>
              </Box>}
              <Box sx={{ mt: 5 }}>
                {displayImagesList.length === 0 ? (
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      py: 6,
                      color: "text.secondary",
                      opacity: 0.7,
                    }}
                  >
                    <Icon icon="tabler:photo-off" fontSize={48} />
                    <Typography variant="h6" sx={{ mt: 2 }}>
                      No Data Found
                    </Typography>
                  </Box>
                ) : (
                  <List component="nav" aria-label="main mailbox">
                    {displayImagesList.map((value: any) => {

                      return (
                        <Card
                          key={value.id}
                          sx={{
                            mb: 2,
                            borderRadius: 2,
                            boxShadow: 2,
                            transition: "box-shadow 0.2s",
                            "&:hover": { boxShadow: 6 },
                          }}
                        >
                          <ListItem
                            disablePadding
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              px: 2,
                              py: 1,
                            }}
                          >
                            {parseInt(productType) !== parseInt(IMAGE_UPLOAD_TYPE?.glbUpload) && <Box sx={{ mr: 3, display: "flex", alignItems: "center" }}>
                              {value.image_type !== 4 ? (
                                <img
                                  src={`${webSetting?.image_base_url}${value.image_path}`}
                                  height={56}
                                  width={56}
                                  style={{ borderRadius: 8, objectFit: "cover" }}
                                  alt="product"
                                />
                              ) : (
                                <video
                                  src={`${webSetting?.image_base_url}${value.image_path}`}
                                  height={56}
                                  width={56}
                                  style={{ borderRadius: 8, objectFit: "cover" }}
                                  controls
                                />
                              )}
                            </Box>}
                            <ListItemText
                              primary={value.image_path}
                              primaryTypographyProps={{ sx: { fontWeight: 500, p: parseInt(productType) === parseInt(IMAGE_UPLOAD_TYPE?.glbUpload) ? 4 : undefined } }}
                              sx={{ ml: 2 }}
                            />
                            <IconButton
                              color="error"
                              sx={{ ml: "auto" }}
                              onClick={() => deleteOnClickHandler(value.id)}
                            >
                              <Icon icon="tabler:x" fontSize={22} />
                            </IconButton>
                          </ListItem>
                        </Card>
                      )
                    })}
                  </List>
                )}
              </Box>
              <DeleteDataModel loading={loading} showModel={showModel} toggle={toggleModel} onClick={imageDeleteApi} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

    </Fragment >
  )
}

export default ShowProductImageUpload

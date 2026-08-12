import { Icon } from "@iconify/react"
import { Card, CardContent, FormHelperText, Grid } from "@mui/material"
import { Box } from "@mui/system"
import Router, { useRouter } from "next/router"
import { Fragment, useEffect, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "react-hot-toast"
import { appErrors, encryptResponesData } from "src/AppConstants"
import WebButton from "src/componets/Button"
import { Label12SemiBold } from "src/componets/typography"
import GlbFileUpload from "src/customComponents/Form-Elements/file-upload/glbFile-upload"
import TccMultipleImageUpload from "src/customComponents/Form-Elements/file-upload/image-upload"
import TccMultipleVideoUpload from "src/customComponents/Form-Elements/file-upload/videoFile-upload"
import TccSelect from "src/customComponents/Form-Elements/select"
import { IMAGE_UPLOAD_TYPE, imageMsg, MetalTones } from "src/data/enum"
import { ADD_PRODUCT_IMAGES, GET_BY_ID_PRODUCTS_IMAGE_UPLOAD, METAL_TONE_DROPDOWN_LIST } from "src/services/AdminServices"


const ProductImageUpload = (data: any) => {
  const [metalToneList, setMetalToneList] = useState<any[]>([])
  const [metalToneData, setMetalToneData] = useState<any>(null)
  const [metalAllData, setMetalAllData] = useState([])
    const [ismetalToneNull, setIsMetalToneNull] = useState(false)
  
  // const [metalToneValue, setMetalToneValue] = useState('')
  const [productId, setProductId] = useState(0)
  const [roatedImageRemoveImage, setRoatedImageRemoveImage] = useState("0")
  const [featureRemoveImage, setFeatureRemoveImage] = useState("0")
  const [otherRemoveImage, setOtherRemoveImage] = useState("0")
  const [videoRemoveImage, setVideoRemoveImage] = useState("0")
  const [imageFile, setImageFile] = useState<any>(null)
  const [imageShow, setImageShow] = useState("")
  const [removeimage, setRemoveImage] = useState("0")
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [allProductImage, setAllProductImage] = useState([])

  const router = useRouter()
  const { id } = router.query

  const {
    control,
    handleSubmit,
    setValue,
    clearErrors: imageClearErrors,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      metalToneValue: "",
      featuredImage: null,
      productImage: null,
      productVideo: null,
    },
  });


  const {
    control: glbControl,
    handleSubmit: handleSubmitGlb,
    clearErrors,
    setValue: setGlbValue,
    formState: { errors: glbErrors },
  } = useForm({
    defaultValues: {
      glbFile: null
    },
  });

  const getByIdProductData = async (id: number) => {
    const data = await GET_BY_ID_PRODUCTS_IMAGE_UPLOAD(id);
    if (data.code === 200 || data.code === "200") {
      setAllProductImage(data?.data?.findProduct?.product_images?.filter((t: any) => t?.image_type === 1))
      const options = data?.data?.metal_tone?.map((t: any) => ({
        name: t?.name,
        id: t?.id
      }));
      const productImages = data?.data?.findProduct?.product_images || [];
      const isAnyMetalToneNull = productImages.some((image:any)=> image?.id_metal_tone === null || image?.id_metal_tone === undefined);
      setIsMetalToneNull(isAnyMetalToneNull)

      // setMetalAllData(options)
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
      
                let finalList:any = [...remainingItems];
      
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
                setMetalAllData(finalList);
              } else {
                setMetalAllData(data.data.metal_tone);
              }
      const metalTone: any[] = []
      if (data.data.metal_tone.length === 0) {
        metalTone.push({
          metalToneValue: '',
        })
      } else {
        data.data.metal_tone.map((t: any) => {
          metalTone.push({
            ...t,
            metalToneValue: t.id,
          })
        })
      }
      setMetalToneList(metalTone)
    }
  }

  const getMetalToneList = async (id: number) => {

    const payload = {
      product_id: id
    }
    try {
      const data = await METAL_TONE_DROPDOWN_LIST(payload);
      if (data.code === 200 || data.code === "200") {
        if (data.data && data.data.length > 0) {
          const metalTone: any[] = []
          data.data.map((t: any) => {
            metalTone.push({
              ...t,
              metalToneValue: "",
              is_deleted: "0"
            })
          })
          setMetalToneList(metalTone)
        }

      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  useEffect(() => {
    const productDetailId: string = router.asPath.split("/?id=")[1]
    if (productDetailId != undefined) {
      setProductId(parseInt(productDetailId))
      getByIdProductData(parseInt(productDetailId))
      getMetalToneList(parseInt(productDetailId))

    }
  }, [router.isReady])

  const productImagesAdd = async () => {

    const images = [
      { type: metalToneData?.imageData?.type, image: metalToneData?.imageData?.image },
      { type: metalToneData?.featuredImage?.type, image: metalToneData?.featuredImage?.image },
      { type: metalToneData?.rotedImage?.type, image: metalToneData?.rotedImage?.image },
      { type: metalToneData?.productVideo?.type, image: metalToneData?.productVideo?.image },
    ];
    const formData = new FormData()

    formData.append("id_product", productId.toString())
    // Convert merged-wg-group to null for backend
    const metalToneValue = metalToneData?.metalToneValue === "merged-wg-group" ? null : metalToneData?.metalToneValue;
    formData.append("id_metal_tone", metalToneValue !== undefined ? metalToneValue : null)
    let imgIndex = 0;
    for (let i = 0; i < images.length; i++) {
      const group = images[i];
      if (
        group?.type === undefined ||
        group?.image == null ||
        (Array.isArray(group.image) && group.image.length === 0)
      ) {
        continue;
      }
      if (Array.isArray(group.image)) {
        for (const img of group.image) {
          if (img) {
            formData.append(`images[${imgIndex}].type`, group.type.toString());
            formData.append(`images[${imgIndex}].image`, img);
            imgIndex++;
          }
        }
      } else {
        formData.append(`images[${imgIndex}].type`, group.type.toString());
        formData.append(`images[${imgIndex}].image`, group.image);
        imgIndex++;
      }
    }


    setImageLoading(true)

    try {
      const data = await ADD_PRODUCT_IMAGES(formData);
      if (data.code === 200 || data.code === "200") {
        setOtherRemoveImage("1");
        setFeatureRemoveImage("1");
        setRoatedImageRemoveImage("1");
        reset()
        setVideoRemoveImage("1");
        toast.success('success')
        setMetalToneData(null);
      }
      else {
        toast.error(data?.data?.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
    setImageLoading(false)

    return false;
  }

  // ** GLB UPLOAD
  const productGlbUpload = async () => {
    const formData = new FormData()
    formData.append("id_product", productId.toString())
    formData.append("images[0].type", IMAGE_UPLOAD_TYPE?.glbUpload)
    formData.append("images[0].image", imageFile || "")
    setLoading(true)
    try {
      const data = await ADD_PRODUCT_IMAGES(formData);
      if (data.code === 200 || data.code === "200") {
        clearErrors("glbFile");
        setGlbValue("glbFile", null);
        setImageFile(null);
        setRemoveImage("1")
        setLoading(false)

        return (toast.success(data.message))
      }
      else {
        toast.error(data?.data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    setLoading(false)

    return false;
  }

  const alreadyUploaded =
    allProductImage?.filter(
      (t: any) => {
        // If merged group is selected, check for images with null id_metal_tone
        if (metalToneData?.metalToneValue === "merged-wg-group") {
          return t?.id_metal_tone === null || t?.id_metal_tone === undefined;
        }
        return t?.id_metal_tone === metalToneData?.metalToneValue;
      }
    )?.length > 0;

  useEffect(() => {
    if (alreadyUploaded) {
      imageClearErrors('productImage')
    }
  }, [alreadyUploaded])


  return (
    <Fragment>
      <WebButton startIcon={<Icon icon='material-symbols:arrow-back-rounded' />
      } variant='contained' sx={{ ml: 5, mb: 4, '& svg': { mr: 2 } }} onClick={() => Router.back()}>
        Back
      </WebButton>
      <Box sx={{ display: "flex", justifyContent: "end" }}>
        <WebButton variant='contained' sx={{ mt: -13, mb: 4, '& svg': { mr: 2 } }} onClick={(data: any) => Router.push({ pathname: "/product/show-image-upload", query: { id: id } })}>
          View / Delete
        </WebButton>
      </Box>
      <Grid container spacing={6}>
        <>
          <Grid item xs={12} md={12} lg={12} sx={{ ml: 5 }}>
            <Card >
              <CardContent>
                <Grid container spacing={6}>
                  <Grid item xs={12} md={12} lg={12}>
                    <Controller
                      name="glbFile"
                      control={glbControl}
                      rules={{ required: "GLB file is required" }}
                      render={({ field }) => (
                        <GlbFileUpload
                          imageFile={imageShow}
                          onDrop={(file: any) => {
                            if (file?.length !== 0) {
                              field.onChange(file);
                              setImageFile(file);
                            } else {
                              setGlbValue('glbFile', null)
                            }
                          }}
                          onClick={removeimage}
                          onRemoveData={setRemoveImage}
                          error={!!glbErrors.glbFile}
                          helperText={glbErrors?.glbFile?.message}
                        />
                      )}
                    />
                    {glbErrors.glbFile && (
                      <FormHelperText sx={{ color: 'error.main' }}>{glbErrors.glbFile.message}</FormHelperText>
                    )}
                  </Grid>
                </Grid>
                <Box sx={{ display: "flex", justifyContent: "end" }}>
                  <WebButton variant='contained' sx={{ mt: 8 }} isLoading={loading} onClick={handleSubmitGlb((data:any) => productGlbUpload())}>
                    SAVE
                  </WebButton>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={12} lg={12} sx={{ ml: 5 }}>
            <Card>
              <CardContent>
                <form onSubmit={handleSubmit(productImagesAdd)}>
                  {/* <Box sx={{ display: 'flex' }}>
                    {metalAllData?.length !== 0 && <Grid xs={6} md={12} lg={6} sx={{ mr: 4 }}>
                      <Controller
                        name="metalToneValue"
                        control={control}
                        rules={{ required: metalAllData?.length > 0 ? "Metal Tone is required" : "" }}
                        render={({ field }: any) => (
                          <TccSelect
                            label='Select Product Metal Tone'
                            fullWidth
                            size='small'
                            inputLabel='Select product Tone'
                            value={metalToneData?.metalToneValue === undefined ? "" : metalToneData?.metalToneValue}
                            onChange={(e: any) => {
                              field.onChange(e.target.value);
                              setMetalToneData({
                                ...metalToneData,
                                metalToneValue: e.target.value,
                              });
                            }}
                            Options={metalAllData}
                            title='name'
                            error={!!errors.metalToneValue}
                            helperText={errors?.metalToneValue?.message}
                          />
                        )}
                      />
                      {errors?.metalToneValue && <FormHelperText sx={{ color: 'error.main' }}>{errors?.metalToneValue?.message}</FormHelperText>}
                    </Grid>}
                    <Grid xs={6} md={12} lg={6} mb={3}>
                      <Label12SemiBold>
                        Video Upload
                        <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                          ({`${imageMsg}: 500 x 500`})
                        </span>
                      </Label12SemiBold>
                      <TccMultipleVideoUpload
                        onDrop={(data: any) => {
                          if (data !== undefined) {
                            setMetalToneData({
                              ...metalToneData,
                              productVideo: { type: IMAGE_UPLOAD_TYPE?.videoUpload, image: data },
                            });
                          }
                        }}
                        onClick={videoRemoveImage}
                        onRemoveData={setVideoRemoveImage}
                      />
                    </Grid>
                  </Box> */}

                  <Box>
                    <Grid container spacing={6}>

                      {metalAllData?.length !== 0 && <Grid xs={6} md={12} lg={6} item>
                        <Controller
                          name="metalToneValue"
                          control={control}
                          rules={{ required: metalAllData?.length > 0 ? "Metal Tone is required" : "" }}
                          render={({ field }: any) => (
                            <TccSelect
                              label='Select Product Metal Tone'
                              fullWidth
                              size='small'
                              inputLabel='Select product Tone'
                              value={metalToneData?.metalToneValue === undefined ? "" : metalToneData?.metalToneValue}
                              onChange={(e: any) => {
                                field.onChange(e.target.value);
                                setMetalToneData({
                                  ...metalToneData,
                                  metalToneValue: e.target.value,
                                });
                              }}
                              Options={metalAllData}
                              title='name'
                              error={!!errors.metalToneValue}
                              helperText={errors?.metalToneValue?.message}
                            />
                          )}
                        />
                        {errors?.metalToneValue && <FormHelperText sx={{ color: 'error.main' }}>{errors?.metalToneValue?.message}</FormHelperText>}
                      </Grid>}

                      <Grid xs={6} md={12} lg={6} item>
                        <Label12SemiBold>
                          Video Upload
                          <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                            ({`${imageMsg}: 500 x 500`})
                          </span>
                        </Label12SemiBold>
                        <TccMultipleVideoUpload
                          onDrop={(data: any) => {
                            if (data !== undefined) {
                              setMetalToneData({
                                ...metalToneData,
                                productVideo: { type: IMAGE_UPLOAD_TYPE?.videoUpload, image: data },
                              });
                            }
                          }}
                          onClick={videoRemoveImage}
                          onRemoveData={setVideoRemoveImage}
                        />
                      </Grid>

                      <Grid item xs={12} md={6} lg={6}>
                        <Label12SemiBold>
                          Other Image Upload
                          <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                            ({`${imageMsg}: 500 x 500`})
                          </span>
                        </Label12SemiBold>
                        <TccMultipleImageUpload
                          onDrop={(data: any) => {
                            if (data !== undefined) {
                              setMetalToneData({
                                ...metalToneData,
                                imageData: { type: IMAGE_UPLOAD_TYPE?.otherImage, image: data },
                              });
                            }
                          }}
                          onClick={otherRemoveImage}
                          onRemoveData={setOtherRemoveImage}
                        />
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <Label12SemiBold >
                          Product Image Upload <span style={{ color: 'red' }}> *</span>
                          <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                            ({`${imageMsg}: 500 x 500`})
                          </span>
                        </Label12SemiBold>
                        <Controller
                          name="productImage"
                          control={control}
                          rules={{
                            validate: (value: any) => {

                              if (alreadyUploaded) return true;

                              return value?.length > 0 || "Product Image is required";
                            },
                          }}
                          render={({ field }: any) => (
                            < TccMultipleImageUpload
                              onDrop={(data: any) => {


                                if (data?.length === 0) {
                                  setValue('productImage', null)
                                }

                                if (data && data.length > 0) {
                                  const isValid = data.every((file: File) => file.size <= 5 * 1024 * 1024); // 5 MB
                                  if (!isValid) {
                                    toast.error('File size must be less than 5 MB')

                                    return;
                                  }

                                  setMetalToneData({
                                    ...metalToneData,
                                    featuredImage: {
                                      type: IMAGE_UPLOAD_TYPE?.productImage,
                                      image: data,
                                    },
                                  });


                                  field.onChange(data);
                                }
                              }}
                              onClick={featureRemoveImage}
                              onRemoveData={setFeatureRemoveImage}
                              error={!!errors.productImage}
                              helperText={errors?.productImage?.message}
                            />
                          )}
                        />
                        {errors?.productImage && <FormHelperText sx={{ color: 'error.main' }}>{errors?.productImage?.message}</FormHelperText>}
                      </Grid>

                    </Grid>
                  </Box>

                  <Box sx={{ display: "flex", justifyContent: "end" }}>
                    <WebButton
                      variant='contained'
                      sx={{ mt: 8 }}
                      isLoading={imageLoading}
                      type='submit'
                    >
                      SAVE
                    </WebButton>
                  </Box>
                </form>
              </CardContent>
            </Card>
          </Grid>

        </>
      </Grid>
    </Fragment >
  )
}

export default ProductImageUpload

// ** React Imports
import { ChangeEvent, useContext, useEffect, useState } from 'react'

// ** MUI Imports
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import TextField from '@mui/material/TextField'
import CardContent from '@mui/material/CardContent'

// ** Third Party Imports
import toast from 'react-hot-toast'

// ** Icon Imports
import { Icon } from '@iconify/react'

// ** Styled Component
import TccInput from 'src/customComponents/Form-Elements/inputField'
import { Autocomplete, Checkbox, Chip, CircularProgress, FormControl, FormControlLabel, FormGroup, FormHelperText, FormLabel, Paper, Radio, RadioGroup, Switch, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material'
import {
  ADD_PRODUCT_DETAILS,
  ADD_PRODUCT_DROPDOWN_LIST_ADD_PRODUCT,
  EDIT_PRODUCT_DETAILS,
  GET_BY_ID_PRODUCTS,
  KARAT_RATE_LIST_ADD,
  PRODUCT_SKU_LIST_ADD_PRODUCT
} from 'src/services/AdminServices'
import { appErrors } from 'src/AppConstants'
import Router, { useRouter } from 'next/router'

import Editor from 'src/@core/components/custom-ckeditor'
import { Label16SemiBold } from 'src/componets/typography'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import { ProductIcon } from 'src/componets/Icons/productIcon'
import WebButton from 'src/componets/Button'
import TCCAutoComplete from 'src/customComponents/Form-Elements/auto-complete'
import { CompanyInfoContext } from 'src/context/company_info'
import { ChargeType, DiamondDetailsType } from 'src/data/enum'
import { formatMetaTag } from 'src/componets/consts'

const genderData: any = [
  {
    id: 1,
    name: 'Male'
  },
  {
    id: 2,
    name: 'Female'
  },
  {
    id: 3,
    name: 'Unisex'
  }
]

const ProductAdd = () => {
  // ---- Hook ----
  const { companyInfo } = useContext(CompanyInfoContext)
  const goldToneId = companyInfo?.web_setting?.metal_gold_id
  const silverToneId = companyInfo?.web_setting?.metal_silver_id
  const platinumToneId = companyInfo?.web_setting?.metal_platinum_id

  // ** States
  let productSizeLenghtFilter: any
  const [productId, setProductId] = useState(0)
  const [count, setCount] = useState(1)
  const [inputFields, setInputFields] = useState<any>([
    {
      category: null,
      subCategory: null,
      subSubCategory: null,
      categoryList: [],
      subCategoryList: [],
      subSubCategoryList: [],
      id: 0,
      isDeleted: 0
    }
  ])
  const [inputCenterDimandFields, setInputCenterDimandFields] = useState([
    {
      stone: null,
      stone_shape: null,
      stone_mm_size: null,
      stone_color: null,
      stone_clarity: null,
      stone_cut: null,
      stone_weight: 0,
      stone_count: 0,
      Stone_type: 1,
      stone_setting: null,
      rate: 0,
      price: 0,
      id: 0,
      is_band: false,
      is_deleted: "0",
    },
  ])
  const [centerDiamondAllData, setCenterDiamondAllData] = useState<any>([])
  const [inputSideDimandFields, setInputSideDimandFields] = useState([
    {
      stone: null,
      stone_shape: null,
      stone_mm_size: null,
      stone_color: null,
      stone_clarity: null,
      stone_cut: null,
      stone_weight: 0,
      stone_count: 0,
      Stone_type: 2,
      stone_setting: null,
      rate: 0,
      price: 0,
      id: 0,
      is_band: false,
      is_deleted: '0',
    }
  ])
  const [sideDiamondAllData, setSideDiamondAllData] = useState<any>([])
  const [centerDiamondChecked, setCenterDiamondChecked] = useState<boolean>(false)
  const [sideDiamondChecked, setSideDiamondChecked] = useState<boolean>(false)

  const [inputFieldGoldMetal, setInputFieldGoldMetal] = useState<
    {
      karat: null
      id_karat: null
      tone: any[]
      price: ''
      rate: 0
      id: 0
      metal_weight: null
      band_metal_weight: any
      metal_tone: []
      is_deleted: '0'
      quantity: '',
      retail_price: ''
      compare_price: '',
      labour_charge: 0
      band_labour_charge: any
    }[]
  >([])

  const [inputFieldSilverMetal, setInputFieldSilverMetal] = useState<any[]>([
    {
      tone: [],
      price: '',
      rate: 0,
      id: 0,
      metal_tone: [],
      metal_weight: null,
      band_metal_weight: null,
      quantity: '',
      is_deleted: '0',
      retail_price: '',
      compare_price: '',
      labour_charge: 0,
      band_labour_charge: 0
    }
  ])

  const [inputFieldPlatinumMetal, setInputFieldPlatinumMetal] = useState<any[]>([
    {
      tone: [],
      price: '',
      rate: 0,
      id: 0,
      metal_tone: [],
      quantity: '',
      metal_weight: null,
      band_metal_weight: null,
      is_deleted: '0',
      retail_price: '',
      compare_price: '',
      labour_charge: 0,
      band_labour_charge: 0
    }
  ])
  const [productName, setProductName] = useState('')
  const [productSKU, setProductSKU] = useState<string>('')
  const [productSortDes, setProductSortDes] = useState('')
  const [productCertificate, setProductCertificate] = useState('')
  const [infoEditerData, setInfoEditerData] = useState("")
  const [editerData, setEditerData] = useState("")
  const [keywordsList, setKeywordsList] = useState([])
  const [keyword, setKeyword] = useState<{ id: null; name: '' }[]>([])
  const [gender, setGender] = useState<{ id: null; name: '' }[]>([])
  const [settingTypeList, setSettingTypeList] = useState([])
  const [settingType, setSettingType] = useState<{ id: null; name: '' }[]>([])
  const [itemSizeList, setItemSizeList] = useState([])
  const [itemSizeListDropdown, setItemSizeListDropdown] = useState([])
  const [itemLengthListDropdown, setItemLengthListDropdown] = useState([])

  const [itemSize, setItemSize] = useState<{ id: null; size: '' }[]>([])
  const [itemLengthList, setItemLengthList] = useState([])
  const [itemLength, setItemLength] = useState<{ id: null; length: '' }[]>([])
  const [metalGroupList, setMetalGroupList] = useState([])
  const [diamondGroupList, setDiamondGroupList] = useState([])
  const [metalToneList, setMetalToneList] = useState([])
  const [silverToneList, setSilverToneList] = useState<any>([])
  const [paltinumToneList, setPaltinumToneList] = useState<any>([])
  const [categorysList, setCategorysList] = useState<any>([])
  const [stoneList, setStoneList] = useState([])
  const [stoneShapeList, setStoneShapeList] = useState<any>([])
  const [stoneColor, setStoneColor] = useState([])
  const [stoneClarity, setStoneClarity] = useState([])
  const [stoneCuts, setStoneCuts] = useState([])
  const [metalKaratList, setMetalKaratList] = useState<any>([])
  const [stoneMMSize, setStoneMMSize] = useState([])
  const [findingCharge, setFindingCharge] = useState<string>('')
  const [otherCharge, setOtherCharge] = useState<string>('')
  const [checked, setChecked] = useState<any>({})
  const [category, setCategory] = useState<any>()
  const [discountType, setDiscountType] = useState<string>('')
  const [discountValue, setDiscountValue] = useState<any>()
  const [isDisabled, setIsDisabled] = useState(false)
  const [errorKeyWord, setErrorKeyWord] = useState(false)
  const [formErrorData, setFormErrorData] = useState({
    errors: {
      title: '',
      sku: '',
      longDescription: '',
      keyWordError: [],
      categoryError: ''
    }
  })
  const [longDesValidation, setLongDesValidation] = useState<any>()
  const [customizationChecked, setCustomizationChecked] = useState(false)
  const [skuList, setSkuList] = useState<any>()
  const [selectSkuData, setSelectSkuData] = useState({ id: '', sku: '' })
  const [selectSkuId, setSelectSkuId] = useState<any>()
  const [diamondGroupError, setDiamondGroupError] = useState<any>([])
  const [sideDiamondGroupError, setSideDiamondGroupError] = useState<any>([])
  const [error, setError] = useState<any>([])

  const [collectionList, setCollectionList] = useState([])
  const [collectionName, setCollectionName] = useState<{ id: null, name: "" }[]>([])
  const [quntityTrackChecked, setQuntityTrackChecked] = useState<boolean>(true)
  const [quntityValue, setQuntityValue] = useState("")

  // ** Metal detail level switches
  const [isSingle, setIsSingle] = useState<boolean>(false)
  const [is3dProduct, setIs3dProduct] = useState<boolean>(false)
  const [isBand, setIsBand] = useState<boolean>(false)

  // ** Setting diamond shapes/sizes (shown only for 3d products)
  const [settingDiamondData, setSettingDiamondData] = useState<{ shape: any; size: any }>({ shape: null, size: null })
  const [caratSizeList, setCaratSizeList] = useState<any[]>([])
  const [karatRate, setKaratRate] = useState<any>([])
  const [loader, setLoader] = useState<boolean>(false)
  const [seoData, setSeoData] = useState<any>({
    title: '',
    description: '',
    keywords: []
  })

  const [goldTouched, setGoldTouched] = useState<{ [key: number]: { tone?: boolean; metal_weight?: boolean } }>({});
  const [submitAttempted, setSubmitAttempted] = useState(false)
  const [noMetalSelectedError, setNoMetalSelectedError] = useState(false)
  const [selectedMetalId, setSelectedMetalId] = useState<any>(goldToneId);
  const [metalToneId, setMetalToneId] = useState<any>({});
  const [metalToneAllList, setMetalToneAllList] = useState<any>([])
  const [labourChargeData, setLabourChargeData] = useState<any>({})

  useEffect(() => {
    const findTextLength = editerData?.replace(/<\/?[^>]+(>|$)/g, "");
    setLongDesValidation(findTextLength?.length);
  }, [editerData])

  const [dataLoad, setDataLoad] = useState(true)

  const router = useRouter()

  const { id, action }: any = router.query
  const { viewid } = router.query

  const handleChecked = (id: any) => (e: any) => {
    const { checked } = e.target
    setSelectedMetalId(id);
    setChecked((values: any) => ({
      ...values,
      [id]: checked
    }))
    if (checked) setNoMetalSelectedError(false)

    const updateItem = (item: any, metalId: number) => {
      if (metalId) {
        if (id === goldToneId) {
          if (item?.id === 0) {
            return {
              ...item,
              tone: [],
              quantity: quntityValue ? quntityValue : null,
              metal_weight: null,
              band_metal_weight: null
            };
          } else {
            return {
              ...item,
              is_deleted: checked ? "0" : "1"
            };
          }
        }

        if (id === silverToneId || id === platinumToneId) {
          if (item?.id === 0) {
            return {
              ...item,
              quantity: quntityValue ? quntityValue : null,
              metal_weight: null,
              band_metal_weight: null
            };
          } else {
            return {
              ...item,
              is_deleted: checked ? "0" : "1"
            };
          }

        }

      }

      return item;
    };

    if (id === goldToneId) {
      setInputFieldGoldMetal((prev: any[]) =>
        prev?.map((item: any) => updateItem(item, goldToneId))
      );
    }

    if (id === silverToneId) {
      setInputFieldSilverMetal((prev: any[]) =>
        prev?.map((item: any) => updateItem(item, silverToneId))
      );
    }

    if (id === platinumToneId) {
      setInputFieldPlatinumMetal((prev: any[]) =>
        prev?.map((item) => updateItem(item, platinumToneId))
      );
    }

  }

  productSizeLenghtFilter = categorysList?.find((t: any) => t?.id === inputFields[0]?.category?.id)

  useEffect(() => {
    if (inputSideDimandFields?.filter((t: any) => t?.is_deleted === '0')?.length === 0) {
      setSideDiamondChecked(false)
    }
  }, [inputSideDimandFields])

  const addSideDimandFields = () => {
    const newfield = {
      stone: null,
      stone_shape: null,
      stone_mm_size: null,
      stone_color: null,
      stone_clarity: null,
      stone_cut: null,
      Stone_weight: 0,
      stone_count: 0,
      Stone_type: 2,
      stone_setting: null,
      rate: 0,
      price: 0,
      id: 0,
      is_deleted: '0',
    }
    const data: any = [...inputSideDimandFields, newfield]
    setInputSideDimandFields(data)
    setCount(data.length)
  }

  const getDynamicSizeList = (
    categoryList: any[],
    itemSizeList: any[],
    filterObj: { id_category?: number; id_sub_category?: number; id_sub_sub_category?: number }
  ) => {
    let selectedCategoryObj: any = null;
    if (filterObj?.id_sub_sub_category) {
      selectedCategoryObj = categoryList?.find(
        (t: any) => t?.id_sub_sub_category === filterObj?.id_sub_sub_category || t?.id === filterObj?.id_sub_sub_category
      );
    }
    if (!selectedCategoryObj && filterObj?.id_sub_category) {
      selectedCategoryObj = categoryList?.find(
        (t: any) => t?.id_sub_category === filterObj?.id_sub_category || t?.id === filterObj?.id_sub_category
      );
    }
    if (!selectedCategoryObj && filterObj?.id_category) {
      selectedCategoryObj = categoryList?.find(
        (t: any) => t?.id_category === filterObj?.id_category || t?.id === filterObj?.id_category
      );
    }
    const sizeList: any[] = [];
    if (selectedCategoryObj && selectedCategoryObj.id_size) {
      for (const list of selectedCategoryObj.id_size) {
        const sizeData: any = itemSizeList?.find((t: any) => t?.id == parseInt(list));
        if (sizeData) {
          sizeList?.push({ id: sizeData.id, size: sizeData.size });
        }
      }
    }

return sizeList;
  };

  const getDynamicLengthList = (
    categoryList: any[],
    itemLengthList: any[],
    filterObj: { id_category?: number; id_sub_category?: number; id_sub_sub_category?: number }
  ) => {
    let selectedCategoryObj: any = null;

    if (filterObj?.id_sub_sub_category) {
      selectedCategoryObj = categoryList?.find(
        (t: any) =>
          t?.id_sub_sub_category === filterObj?.id_sub_sub_category ||
          t?.id === filterObj?.id_sub_sub_category
      );
    }

    if (!selectedCategoryObj && filterObj?.id_sub_category) {
      selectedCategoryObj = categoryList?.find(
        (t: any) =>
          t?.id_sub_category === filterObj?.id_sub_category ||
          t?.id === filterObj?.id_sub_category
      );
    }

    if (!selectedCategoryObj && filterObj?.id_category) {
      selectedCategoryObj = categoryList?.find(
        (t: any) =>
          t?.id_category === filterObj?.id_category ||
          t?.id === filterObj?.id_category
      );
    }

    const lengthList: any[] = [];

    if (selectedCategoryObj && selectedCategoryObj.id_length) {
      for (const list of selectedCategoryObj.id_length) {
        const lengthData: any = itemLengthList?.find((t: any) => t?.id == parseInt(list));
        if (lengthData) {
          lengthList.push({ id: lengthData.id, length: lengthData.length });
        }
      }
    }

    return lengthList;
  };



  const getByIdProductData = async (dropDownData: any, productDetailId: string) => {
    try {
      const data = await GET_BY_ID_PRODUCTS(parseInt(productDetailId))
      if (data.code === 200 || data.code === '200') {
        setSeoData({
          title: data?.data?.findProduct?.meta_title || '',
          description: data?.data?.findProduct?.meta_description || '',
          keywords: formatMetaTag(data?.data?.findProduct?.meta_tag || '[]')
        })
        setProductId(data?.data?.findProduct?.id)
        setProductName(data?.data?.findProduct?.name)
        setProductSKU(data?.data?.findProduct?.sku)
        setProductSortDes(data?.data?.findProduct?.sort_description)
        setEditerData(data?.data?.findProduct?.long_description)
        setProductCertificate(data?.data?.findProduct?.certificate)
        setInfoEditerData(data?.data?.findProduct?.additional_detail)
        setFindingCharge(data?.data?.findProduct?.finding_charge)
        setOtherCharge(data?.data?.findProduct?.other_charge)
        setDiscountType(data?.data?.findProduct?.discount_type)
        setSelectSkuId(data?.data?.findProduct?.parent_id)
        setQuntityTrackChecked(data?.data?.findProduct?.is_quantity_track)
        setQuntityValue(data?.data?.findProduct?.quantity === null ? 0 : data?.data?.findProduct?.quantity)
        setCustomizationChecked(data?.data?.findProduct?.is_customization === "1" ? true : false)

        setIsSingle(data?.data?.findProduct?.is_single === "1" || data?.data?.findProduct?.is_single === 1)
        setIs3dProduct(data?.data?.findProduct?.is_3d_product === "1" || data?.data?.findProduct?.is_3d_product === 1 || data?.data?.findProduct?.is_3d_product === true)
        setIsBand(data?.data?.findProduct?.is_band === "1" || data?.data?.findProduct?.is_band === 1)

        if (data?.data?.findProduct?.discount_type === 1) {
          setDiscountValue(data?.data?.findProduct?.discount_value * 100)
        } else {
          setDiscountValue(data?.data?.findProduct?.discount_value)
        }
        const tags = dropDownData?.keyWords?.filter((t: any) => {
          if (data?.data?.findProduct?.tag.indexOf(parseInt(t.id)) >= 0) return t
        })
        setKeyword(tags)

        // Pre-fill setting diamond shapes & sizes (3d products)
        const settingShapes = dropDownData?.stone_shape?.filter((t: any) =>
          data?.data?.findProduct?.setting_diamond_shapes?.indexOf(parseInt(t.id)) >= 0
        )
        const settingSizes = dropDownData?.carat_size?.filter((t: any) =>
          data?.data?.findProduct?.setting_diamond_sizes?.indexOf(parseInt(t.id)) >= 0
        )
        setSettingDiamondData({ shape: settingShapes?.[0] || null, size: settingSizes?.[0] || null })

        const genderDatas: any = genderData?.filter((t: any) => {
          if (data?.data?.findProduct?.gender.indexOf(parseInt(t.id)) >= 0) return t
        })
        setGender(genderDatas)
        const collectionData = dropDownData?.collection?.filter((t: any) => {
          if (data?.data?.findProduct?.id_collection.indexOf(parseInt(t.id)) >= 0) return t;
        });
        setCollectionName(collectionData)
        const setting_style_type = dropDownData?.setting_type_list?.filter((t: any) => {
          if (data?.data?.findProduct?.setting_style_type.indexOf(parseInt(t.id)) >= 0) return t
        })

        setSettingType(setting_style_type)

        const categoryData = dropDownData?.categoryList?.find(
          (t: any) => t?.id == parseInt(data?.data?.findProduct?.product_categories[0]?.id_category)
        )
        setCategory(categoryData)

        if (categoryData?.id_size?.length > 0) {

          const filterObj = {
            id_category: data?.data?.findProduct?.product_categories[0]?.id_category,
            id_sub_category: data?.data?.findProduct?.product_categories[0]?.id_sub_category,
            id_sub_sub_category: data?.data?.findProduct?.product_categories[0]?.id_sub_sub_category
          };

          const sizeList = getDynamicSizeList(
            dropDownData?.categoryList,
            dropDownData?.item_size,
            filterObj
          );


          const item_size = dropDownData?.item_size?.filter((t: any) => {
            if (data?.data?.findProduct?.size.indexOf(parseInt(t.id)) >= 0) return t
          })

          const filteredSizeList = sizeList?.filter((t: any) =>
            item_size?.some((d: any) => d?.id === t?.id)
          );

          setItemSize(filteredSizeList)

          const filteredData = sizeList?.filter((item1: any) =>
            !filteredSizeList?.some((item2: any) => item1?.id === item2?.id)
          );

          const allSizes: any = [
            ...filteredSizeList,
            ...filteredData?.filter(
              (item: any) => !filteredSizeList?.some((selected: any) => selected?.id === item?.id)
            ),
          ];

          setItemSizeListDropdown(allSizes);
        }

        if (categoryData?.id_length?.length > 0) {
          const filterObj = {
            id_category: data?.data?.findProduct?.product_categories[0]?.id_category,
            id_sub_category: data?.data?.findProduct?.product_categories[0]?.id_sub_category,
            id_sub_sub_category: data?.data?.findProduct?.product_categories[0]?.id_sub_sub_category
          };

          const lengthList = getDynamicLengthList(
            dropDownData?.categoryList,
            dropDownData?.item_length,
            filterObj
          );

          const item_length = dropDownData?.item_length?.filter((t: any) => {
            if (data?.data?.findProduct?.length.indexOf(parseInt(t.id)) >= 0) return t;
          });

          const filteredLengthList = lengthList?.filter((t: any) =>
            item_length?.some((d: any) => d?.id === t?.id)
          );

          setItemLength(filteredLengthList);

          const filteredData = lengthList?.filter((item1: any) =>
            !filteredLengthList?.some((item2: any) => item1?.id === item2?.id)
          );

          const allLengths: any = [
            ...filteredLengthList,
            ...filteredData?.filter(
              (item: any) => !filteredLengthList?.some((selected: any) => selected?.id === item?.id)
            ),
          ];

          setItemLengthListDropdown(allLengths);
        }

        const arrCategories: any[] = []
        data?.data?.findProduct?.product_categories?.map((value: any) => {
          const categoryList = dropDownData?.categoryList
          let subCategoryList = []
          let subSubCategoryList = []
          if (value?.id_sub_sub_category) {
            subCategoryList = categoryList?.filter((t: any) => parseInt(t.parent_id) === parseInt(value?.id_category))
            subSubCategoryList = categoryList?.filter(
              (t: any) => parseInt(t.parent_id) === parseInt(value?.id_sub_category)
            )
          } else {
            subCategoryList = categoryList?.filter((t: any) => parseInt(t?.parent_id) === parseInt(value?.id_category))
          }

          const data = {
            category: categoryList?.find((item: any) => item?.id === value?.id_category),
            subCategory: categoryList?.find((item: any) => item?.id === value?.id_sub_category),
            subSubCategory: categoryList?.find((item: any) => item?.id === value?.id_sub_sub_category),
            categoryList: categoryList,
            subCategoryList: subCategoryList,
            subSubCategoryList: subSubCategoryList,
            id: value?.id,
            isDeleted: 0
          }
          arrCategories.push(data)
        })

        setInputFields(arrCategories)

        //Gold Calculations

        let checkedValues: any = {}

        const metalList = dropDownData?.metal_list;
        const goldMetalRate = metalList?.find((m: any) => parseInt(m?.id) === 1)?.metal_rate;

        const metalKarat = dropDownData?.metal_karat || [];
        const metalTone = dropDownData?.metal_tone || [];
        let arrMetalKarat: any[] = [];


        const productPMO = data?.data?.findProduct?.PMO || [];

        metalKarat.forEach((karatItem: any) => {
          const karatId = parseInt(karatItem?.id);
          const karatValue = karatItem?.name;

          const matchedPMO = productPMO.find((item: any) => parseInt(item?.id_karat) === karatId);
          if (matchedPMO) {
            const id_metal_tone = matchedPMO?.metal_tone ? (matchedPMO?.metal_tone as number[]) : [];
            const idMetalTonesNumber = id_metal_tone?.map((t: any) => parseInt(t));

            const selectedMetalTones = metalTone?.filter((r: any) =>
              idMetalTonesNumber?.includes(parseInt(r.id))
            );

            arrMetalKarat.push({
              karat: karatValue,
              id_karat: matchedPMO?.id_karat,
              tone: selectedMetalTones,
              price: '',
              rate: karatRate?.find((item: any) => item?.id === matchedPMO?.id_karat)?.karat_rate,
              id: matchedPMO?.id,
              metal_weight: matchedPMO?.metal_weight,
              band_metal_weight: matchedPMO?.band_metal_weight,
              metal_tone: metalTone,
              retail_price: matchedPMO?.retail_price,
              compare_price: matchedPMO?.compare_price,
              quantity: matchedPMO?.quantity ?? 0,
              labour_charge: Number(matchedPMO?.labour_charge) ?? 0,
              band_labour_charge: Number(matchedPMO?.band_labour_charge) ?? 0
            });
          } else {
            arrMetalKarat.push({
              karat: karatValue,
              id_karat: karatItem?.id,
              tone: [],
              price: '',
              rate: karatRate?.find((item: any) => item?.id === karatItem?.id)?.karat_rate,
              id: 0,
              metal_weight: null,
              band_metal_weight: null,
              metal_tone: null,
              retail_price: null,
              compare_price: null,
              quantity: data?.data?.findProduct?.quantity ? data?.data?.findProduct?.quantity : 0,
              labour_charge: 0,
              band_labour_charge: 0
            });
          }
        });

        if (arrMetalKarat.length > 0) {
           setMetalToneId((prev: any) => ({
            ...prev,
            gold: goldToneId,
          }));

          setInputFieldGoldMetal(arrMetalKarat);
        }

        //Silver Metal

        arrMetalKarat = []
        const silverRateFindData: any = metalList?.find(
          (value: any) => value?.name === 'silver' || value?.name === 'Silver'
        )


        const silverRate = silverRateFindData ? silverRateFindData.metal_rate : ''

        data?.data?.findProduct?.PMO?.filter((t: any) => t.id_metal === silverToneId)?.map((value: any) => {

          const selectedMetalTones = metalList?.filter((r: any) => r?.id === silverToneId)

          const data = {
            karat: '',
            id_karat: value?.id_karat,
            tone: selectedMetalTones.length !== 0 ? selectedMetalTones : metalList?.filter((m: any) => parseInt(m?.id) == silverToneId),
            price: '',
            rate: silverRate,
            id: value?.id,
            metal_weight: value?.metal_weight,
            band_metal_weight: value?.band_metal_weight,

            // metal_tone: metalTone,
            retail_price: value?.retail_price,
            compare_price: value?.compare_price,
            quantity: value?.quantity === null ? 0 : value?.quantity,
            labour_charge: Number(value?.labour_charge) ?? 0,
            band_labour_charge: Number(value?.band_labour_charge) ?? 0
          }

          arrMetalKarat.push(data)
        })

        if (arrMetalKarat.length > 0) {
            setMetalToneId((prev: any) => ({
            ...prev,
            silver: silverToneId
          }));

          setInputFieldSilverMetal(arrMetalKarat)
        }

        //Platinum
        arrMetalKarat = []
        const platinumRateFindData: any = metalList?.find(
          (value: any) => value?.name === 'platinum' || value?.name === 'Platinum'
        )

        const platinumRate = platinumRateFindData ? platinumRateFindData?.metal_rate : ''

        data?.data?.findProduct?.PMO?.filter((t: any) => parseInt(t.id_metal) === platinumToneId)?.map((value: any) => {

        const selectedMetalTones = metalList?.filter((r: any) => r?.id === platinumToneId)

          const data = {
            karat: '',
            id_karat: value?.id_karat,
            tone: selectedMetalTones.length !== 0 ? selectedMetalTones : metalList?.filter((m: any) => parseInt(m?.id) == platinumToneId),
            price: '',
            rate: platinumRate,
            id: value?.id,
            metal_weight: value?.metal_weight,
            band_metal_weight: value?.band_metal_weight,

            // metal_tone: metalTone,
            retail_price: value?.retail_price,
            compare_price: value?.compare_price,
            quantity: value?.quantity === null ? 0 : value?.quantity,
            labour_charge: Number(value?.labour_charge) ?? 0,
            band_labour_charge: Number(value?.band_labour_charge) ?? 0
          }
          arrMetalKarat.push(data)
        })
        if (arrMetalKarat.length > 0) {
            setMetalToneId((prev: any) => ({
            ...prev,
            platinum: platinumToneId
          }));
          setInputFieldPlatinumMetal(arrMetalKarat)
        }
        if (metalList?.filter((data: any) => data?.id === goldToneId)?.length > 0) {
          if (data?.data?.findProduct?.PMO?.filter((t: any) => t?.id_metal === Number(goldToneId))?.length > 0) {
            checkedValues = {
              [goldToneId]: true
            }
          }
        }

        //Silver Metal

        if (metalList?.filter((data: any) => data?.id === silverToneId)?.length > 0) {
          if (data?.data?.findProduct?.PMO?.filter((t: any) => t?.id_metal === Number(silverToneId))?.length > 0) {
            checkedValues = {
              ...checkedValues,
              [silverToneId]: true
            }
          }
        }

        //Platinum

        if (metalList?.filter((data: any) => data?.id === platinumToneId)?.length > 0) {
          if (data?.data?.findProduct?.PMO?.filter((t: any) => t?.id_metal === Number(platinumToneId))?.length > 0) {
            checkedValues = {
              ...checkedValues,
              [platinumToneId]: true
            }
          }
        }

        setChecked(checkedValues)

        const centerDiamondGroupId = data?.data?.findProduct?.PDO?.find((value: any) => value?.id_type === DiamondDetailsType?.CenterDiamond)

        if (centerDiamondGroupId?.id_diamond_group) {
          setCenterDiamondChecked(true)
          const diamondGroupData = dropDownData?.diamond_master?.filter((t: any) => t?.id === centerDiamondGroupId?.id_diamond_group)
          const center_diamond_product = diamondGroupData?.map((value: any) => {
            const selectedRate = value?.rate || value?.synthetic_rate || ''
            const data = {
              diamondGroup: value?.id,
              stone: dropDownData?.stone?.find((item: any) => item?.id === value?.id_stone),
              Stone_type: centerDiamondGroupId?.id_type,
              stone_weight: centerDiamondGroupId?.weight,
              stone_cut: dropDownData?.stone_cut?.find((item: any) => item?.id === value?.id_cuts),
              stone_color: dropDownData?.stone_color?.find((item: any) => item?.id === value?.id_color),
              stone_mm_size: dropDownData?.MM_Size?.find((item: any) => item?.id === value?.id_mm_size),
              stone_clarity: dropDownData?.stone_clarity?.find((item: any) => item?.id === value?.id_clarity),
              stone_shape: dropDownData?.stone_shape?.find((item: any) => item?.id === value?.id_shape),
              stone_count: centerDiamondGroupId?.count,
              stone_setting: dropDownData?.setting_type_list?.find((item: any) => item?.id === centerDiamondGroupId?.id_setting),
              rate: selectedRate,
              price: '',
              id: centerDiamondGroupId?.id,
              is_deleted: '0',
              shapeList: []
            }

            return data
          })

          setInputCenterDimandFields(center_diamond_product)
          setCenterDiamondAllData(center_diamond_product)
        } else {
          const center_diamond_product = data?.data?.findProduct?.PDO?.filter((value: any) => value?.id_type === DiamondDetailsType?.CenterDiamond)?.map((value: any) => {
            setCenterDiamondChecked(true)
            const idStone = value?.id_stone ?? value?.rate?.id_stone;
            const idShape = value?.id_shape ?? value?.rate?.id_shape;
            const diamondRate = dropDownData?.diamond_master?.filter((t: any) =>
              t?.id_cuts == value?.rate?.id_cuts &&
              t?.id_clarity == value?.rate?.id_clarity &&
              t?.id_stone == idStone &&
              t?.id_shape == idShape &&
              t?.id_mm_size == value?.rate?.id_mm_size &&
              t?.id_color == value?.rate?.id_color &&
              (
                value?.id_type !== 1
                  ? t?.carat == value?.weight
                  : t?.min_carat_range <= value?.weight && t?.max_carat_range >= value?.weight
              )
            );
            const selectedRate = diamondRate.length > 0 ? diamondRate?.map((t: any) => t?.rate || t?.synthetic_rate)[0] : ''
            const data = {
              diamondGroup: value?.id_diamond_group,
              stone: dropDownData?.stone?.find((item: any) => item?.id === idStone),
              Stone_type: value?.id_type,
              stone_weight: value?.weight,
              stone_cut: dropDownData?.stone_cut?.find((item: any) => item?.id === (value?.rate?.id_cuts ?? null)),
              stone_color: dropDownData?.stone_color?.find((item: any) => item?.id === (value?.rate?.id_color ?? null)),
              stone_mm_size: dropDownData?.MM_Size?.find((item: any) => item?.id === (value?.rate?.id_mm_size ?? null)),
              stone_clarity: dropDownData?.stone_clarity?.find((item: any) => item?.id === (value?.rate?.id_clarity ?? null)),
              stone_shape: dropDownData?.stone_shape?.find((item: any) => item?.id === idShape),
              stone_count: value?.count,
              stone_setting: dropDownData?.setting_type_list?.find((item: any) => item?.id === value?.id_setting),
              rate: selectedRate,
              price: '',
              id: value?.id,
              is_band: value?.is_band ? true : false,
              is_deleted: '0',
              shapeList: []
            }

            return data
          })
          setInputCenterDimandFields(center_diamond_product)
          setCenterDiamondAllData(center_diamond_product)
        }

        const sideDiamondGroupId = data?.data?.findProduct?.PDO?.filter((value: any) => value?.id_type === DiamondDetailsType?.SideDiamond)

        const filteredDiamondGroups = sideDiamondGroupId?.map((item: any) => {
          const master = dropDownData?.diamond_master?.find((d: any) => d.id === item?.id_diamond_group);
          if (!master) return null;

          return {
            ...master,
            count: item?.count,
            id_type: item?.id_type,
            id_setting: item?.id_setting,
            weight: item?.weight,
            is_band: item?.is_band,
            diamondId: item?.id
          };
        }).filter(Boolean);

        if (filteredDiamondGroups?.length > 0) {
          const side_diamond_product = filteredDiamondGroups?.map((value: any) => {
            setSideDiamondChecked(true)

            const selectedRate = value?.rate || value?.synthetic_rate || ""
            const data = {
              diamondGroup: value?.id,
              stone: dropDownData?.stone?.find((item: any) => item?.id === value?.id_stone),
              Stone_type: value?.id_type,
              stone_weight: value?.weight,
              stone_cut: dropDownData?.stone_cut?.find((item: any) => item?.id === value?.id_cuts),
              stone_color: dropDownData?.stone_color?.find((item: any) => item?.id === value?.id_color),
              stone_mm_size: dropDownData?.MM_Size?.find((item: any) => item?.id === value?.id_mm_size),
              stone_clarity: dropDownData?.stone_clarity?.find((item: any) => item?.id === value?.id_clarity),
              stone_shape: dropDownData?.stone_shape?.find((item: any) => item?.id === value?.id_shape),
              stone_count: value?.count,
              stone_setting: dropDownData?.setting_type_list?.find((item: any) => item?.id === value?.id_setting),
              rate: selectedRate,
              price: '',
              id: value?.diamondId,
              is_band: value?.is_band ? true : false,
              is_deleted: '0',
              shapeList: []
            }

            return data
          })
          setInputSideDimandFields(side_diamond_product)
          setSideDiamondAllData(side_diamond_product)
        } else {
          const side_diamond_product = data?.data?.findProduct?.PDO?.filter((value: any) => value?.id_type === DiamondDetailsType?.SideDiamond)?.map((value: any) => {
            setSideDiamondChecked(true)
            const idStone = value?.id_stone ?? value?.rate?.id_stone;
            const idShape = value?.id_shape ?? value?.rate?.id_shape;
            const diamondRate = dropDownData?.diamond_master?.filter((t: any) =>
              t?.id_cuts == value?.rate?.id_cuts &&
              t?.id_clarity == value?.rate?.id_clarity &&
              t?.id_stone == idStone &&
              t?.id_shape == idShape &&
              t?.id_mm_size == value?.rate?.id_mm_size &&
              t?.id_color == value?.rate?.id_color &&
              (
                value?.id_type === 1
                  ? t?.carat == value?.weight
                  : t?.min_carat_range <= value?.weight && t?.max_carat_range >= value?.weight
              )
            );
            const selectedRate = diamondRate.length > 0 ? diamondRate?.map((t: any) => t.rate || t?.synthetic_rate)[0] : ''
            const data = {
              diamondGroup: value?.id_diamond_group,
              stone: dropDownData?.stone?.find((item: any) => item?.id === idStone),
              Stone_type: value?.id_type,
              stone_weight: value?.weight,
              stone_cut: dropDownData?.stone_cut?.find((item: any) => item?.id === (value?.rate?.id_cuts ?? null)),
              stone_color: dropDownData?.stone_color?.find((item: any) => item?.id === (value?.rate?.id_color ?? null)),
              stone_mm_size: dropDownData?.MM_Size?.find((item: any) => item?.id === (value?.rate?.id_mm_size ?? null)),
              stone_clarity: dropDownData?.stone_clarity?.find((item: any) => item?.id === (value?.rate?.id_clarity ?? null)),
              stone_shape: dropDownData?.stone_shape?.find((item: any) => item?.id === idShape),
              stone_count: value?.count,
              stone_setting: dropDownData?.setting_type_list?.find((item: any) => item?.id === value?.id_setting),
              rate: selectedRate,
              price: '',
              id: value?.id,
              is_band: value?.is_band ? true : false,
              is_deleted: '0',
              shapeList: []
            }

            return data
          })
          setInputSideDimandFields(side_diamond_product)
          setSideDiamondAllData(side_diamond_product)
        }


        setDataLoad(false)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }


  const getAllDropDownData = async () => {
    try {
      const data = await ADD_PRODUCT_DROPDOWN_LIST_ADD_PRODUCT()
      if (data.code === 200 || data.code === '200') {
        const categoryData = data?.data?.categoryList?.filter((t: any) => t.parent_id === null)
        setKeywordsList(data?.data?.keyWords)
        inputFields?.map((value: any) => (value.categoryList = categoryData))
        setCategorysList(data?.data?.categoryList)
        setCollectionList(data?.data?.collection)
        setSettingTypeList(data?.data?.setting_type_list)
        setItemLengthList(data?.data?.item_length)
        setItemSizeList(data?.data?.item_size)
        setItemSizeListDropdown(data?.data?.item_size)
        setItemLengthListDropdown(data?.data?.item_length)
        setMetalGroupList(data?.data?.metal_list)
        setDiamondGroupList(data?.data?.diamond_master)
        setMetalToneAllList(data?.data?.metal_tone)
        setMetalToneList(data?.data?.metal_tone?.filter((m: any) => parseInt(m?.id_metal) == goldToneId))
        setSilverToneList(data?.data?.metal_list?.filter((m: any) => parseInt(m?.id) == silverToneId))
        setPaltinumToneList(data?.data?.metal_list?.filter((m: any) => parseInt(m?.id) == platinumToneId))
        setStoneShapeList(data?.data?.stone_shape)
        setCaratSizeList(data?.data?.carat_size)
        const uniqueIdStones = [...new Set(data?.data?.diamond_master?.map((item: any) => item?.id_stone))];
        const finalData: any = []
        for (const item of uniqueIdStones?.filter((value: any) => value !== null)) {
          const stoneData = data?.data?.stone?.find((value: any) => value?.id === item)
          finalData.push(stoneData)
        }
        setStoneList(finalData?.filter((t: any) => t?.id !== undefined))
        setStoneMMSize(data?.data?.MM_Size)
        setStoneColor(data?.data?.stone_color)
        setStoneClarity(data?.data?.stone_clarity)
        setStoneCuts(data?.data?.stone_cut)
        setMetalKaratList(data?.data?.metal_karat)
        setLabourChargeData(data?.data?.labour_charge_type)

        if (id && id !== undefined) {
          getByIdProductData(data.data, id)
        }
        if (id === undefined) {
          setDataLoad(false)
        }
      } else {
        return toast?.error(data.message)
      }
    } catch (e: any) {
      toast?.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  useEffect(() => {
    setInputFieldGoldMetal((prev: any) => {
      if (Array.isArray(prev) && prev?.length === metalKaratList?.length) {
        return prev?.map((item: any, idx: number) => ({
          ...item,
          karat: metalKaratList[idx]?.name,
          id_karat: metalKaratList[idx]?.id,
          metal_tone: metalToneAllList
        }));
      } else {
        return metalKaratList?.map((value: any) => ({
          karat: value?.name,
          id_karat: value?.id,
          tone: [],
          price: '',
          rate: "",
          id: 0,
          metal_weight: null,
          band_metal_weight: null,
          metal_tone: metalToneAllList,
          retail_price: null,
          compare_price: null,
          labour_charge: 0,
          band_labour_charge: 0
        }))
      }
    })

    setInputFieldSilverMetal(prev =>
      prev.map(item => ({
        ...item,
        tone: metalGroupList?.filter((t: any) => parseInt(t?.id) === silverToneId)
      }))
    )

    setInputFieldPlatinumMetal(prev =>
      prev.map(item => ({
        ...item,
        tone: metalGroupList?.filter((t: any) => parseInt(t?.id) === platinumToneId)
      }))
    )
  }, [metalToneAllList, metalKaratList, karatRate, metalGroupList, inputFieldSilverMetal.length, inputFieldPlatinumMetal.length, inputFieldGoldMetal.length]);

  // Strips anything but digits and a single decimal point, so negative/non-numeric values can never be entered
  const sanitizeNonNegativeNumber = (value: any) => {
    if (value === null || value === undefined) return value
    let sanitized = value.replace(/[^0-9.]/g, '')
    const parts = sanitized.split('.')
    if (parts.length > 2) {
      sanitized = parts[0] + '.' + parts.slice(1).join('')
    }

    return sanitized
  }

  // Combined metal + band weight, used for rate/price only when a 3D product has band enabled
  const getEffectiveWeight = (item: any) => {
    const weight = parseFloat(item?.metal_weight)
    if (isNaN(weight)) return NaN
    if (is3dProduct && isBand) {
      const bandWeight = parseFloat(item?.band_metal_weight)
      if (!isNaN(bandWeight)) return weight + bandWeight
    }

return weight
  }

  const updateRate = () => {
    if (!Array.isArray(inputFieldGoldMetal) || !Array.isArray(karatRate)) return;

    // 🔹 Filter only gold-related slabs (request_id = 1)
    const goldRates = karatRate.filter((sl) => sl?.request_id === 1);

    const updatedGoldMetal = inputFieldGoldMetal.map((item: any) => {
      let rate = '';
      if (item?.id_karat && item?.metal_weight) {
        const weight = getEffectiveWeight(item);
        let slab;

        if (!isNaN(weight)) {
          slab = goldRates.find(
            (sl) =>
              sl?.min_metal_weight != null &&
              sl?.max_metal_weight != null &&
              weight >= sl?.min_metal_weight &&
              weight <= sl?.max_metal_weight
          );
        }

        // fallback
        if (!slab && goldRates.length > 0) {
          slab = goldRates[0];
        }

        if (slab && Array.isArray(slab?.karat_list)) {
          const karatObj = slab.karat_list.find(
            (k:any) => parseInt(k.id) === parseInt(item?.id_karat)
          );
          if (karatObj) {
            rate = karatObj.karat_rate_with_margin;
          }
        }
      }

return { ...item, rate };
    });

    const isChanged = updatedGoldMetal.some(
      (item, idx) => item?.rate !== inputFieldGoldMetal[idx]?.rate
    );
    if (isChanged) {
      setInputFieldGoldMetal(updatedGoldMetal);
    }
  };

  const updateRateSilver = () => {
    if (!Array.isArray(inputFieldSilverMetal) || !Array.isArray(karatRate)) return;

    const silverRates = karatRate.filter((sl) => sl?.request_id === 2);

    const updatedSilverMetal = inputFieldSilverMetal.map((item: any) => {
      let rate = '';

      if (item?.metal_weight) {
        const weight = getEffectiveWeight(item);
        let slab;

        if (!isNaN(weight)) {
          slab = silverRates.find(
            (sl) =>
              weight >= sl?.min_metal_weight &&
              weight <= sl?.max_metal_weight
          );
        }

        // fallback
        if (!slab && silverRates.length > 0) {
          slab = silverRates[0];
        }

        if (slab && Array.isArray(slab?.karat_list)) {
          const karatObj = slab.karat_list.find(
            (k: any) => k
          );
          if (karatObj) {
            rate = karatObj.karat_rate_with_margin;
          }
        }
      }

      return { ...item, rate };
    });

    const isChanged = updatedSilverMetal.some(
      (item, idx) => item?.rate !== inputFieldSilverMetal[idx]?.rate
    );

    if (isChanged) {
      setInputFieldSilverMetal(updatedSilverMetal);
    }
  };

  const updateRatePlatinum = () => {
    if (!Array.isArray(inputFieldPlatinumMetal) || !Array.isArray(karatRate)) return;

    const platinumRates = karatRate.filter((sl) => sl?.request_id === 3);

    const updatedPlatinumMetal = inputFieldPlatinumMetal.map((item:any) => {
      let rate = '';

      if (item?.metal_weight) {
        const weight = getEffectiveWeight(item);
        let slab;

        if (!isNaN(weight)) {
          slab = platinumRates.find(
            (sl) =>
              weight >= sl?.min_metal_weight &&
              weight <= sl?.max_metal_weight
          );
        }

        // fallback
        if (!slab && platinumRates.length > 0) {
          slab = platinumRates[0];
        }

        if (slab && Array.isArray(slab?.karat_list)) {
          const karatObj = slab.karat_list.find(
            (k:any) => k
          );
          if (karatObj) {
            rate = karatObj.karat_rate_with_margin;
          }
        }
      }

return { ...item, rate };
    });

    const isChanged = updatedPlatinumMetal.some(
      (item, idx) => item?.rate !== inputFieldPlatinumMetal[idx]?.rate
    );

    if (isChanged) {
      setInputFieldPlatinumMetal(updatedPlatinumMetal);
    }
  };

  // ---- SKU LIST API ---- //
  const dropDownApi = async () => {
    try {
      const data = await PRODUCT_SKU_LIST_ADD_PRODUCT()
      if (data.code === 200 || data.code === '200') {
        setSkuList(data.data)

      } else {
        return toast?.error(data.message)
      }
    } catch (e: any) {
      toast?.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }

  // ---- SKU LIST API ---- //
  const rateApi = async (id: any) => {
    try {
      const data = await KARAT_RATE_LIST_ADD(id);

      if (data.code === 200 || data.code === '200') {
        const updatedData = data.data.map((item: any) => ({
          ...item,
          request_id: id,
        }));
        setKaratRate((prev:any) => [...prev, ...updatedData]);
      } else {
        return toast?.error(data.message);
      }
    } catch (e: any) {
      toast?.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }

    return false;
  };

  useEffect(() => {
    if (inputFieldGoldMetal) {
      updateRate();
    }
  }, [inputFieldGoldMetal, is3dProduct, isBand]);

  useEffect(() => {
    if (inputFieldSilverMetal) {
      updateRateSilver();
    }
  }, [inputFieldSilverMetal, is3dProduct, isBand]);

  useEffect(() => {
    if (inputFieldPlatinumMetal) {
      updateRatePlatinum();
    }
  }, [inputFieldPlatinumMetal, is3dProduct, isBand]);

  useEffect(() => {
    if(selectedMetalId){
      rateApi(selectedMetalId)
    }
  }, [selectedMetalId])

  useEffect(() => {
      if(metalToneId?.gold){
        rateApi(metalToneId?.gold)
      }
  },[metalToneId.gold])

  useEffect(() => {
      if(metalToneId?.silver){
        rateApi(metalToneId?.silver)
      }
  },[metalToneId.silver])

  useEffect(() => {
      if(metalToneId?.platinum){
        rateApi(metalToneId?.platinum)
      }
  },[metalToneId.platinum])

  const quntityTrackHandleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setQuntityTrackChecked(event?.target?.checked)
  }

  useEffect(() => {
    if (category?.is_size === "0") {
      setItemSize([])
    } else {
      setItemLength([])
    }
  }, [category])

  useEffect(() => {
    dropDownApi()
  }, [])

  useEffect(() => {
    if (selectSkuId) {
      const data = skuList?.find((t: any) => t?.id == selectSkuId)
      setSelectSkuData(data)
    }
  }, [selectSkuId, skuList])

  useEffect(() => {
    const productDetailId: string = id as string
    if (productDetailId != undefined) {
      setProductId(parseInt(productDetailId))
    }
    getAllDropDownData()
  }, [router.isReady, companyInfo])


  useEffect(() => {
    const goldArrayData: any = inputFieldGoldMetal?.filter((value: any) => value?.tone.length !== 0 && value?.metal_weight)
    const silverArrayData: any = inputFieldSilverMetal?.filter(
      (value: any) => value?.tone.length !== 0 && value?.metal_weight
    )
    const platinumArrayData: any = inputFieldPlatinumMetal?.filter(
      (value: any) => value?.tone.length !== 0 && value?.metal_weight
    )
  }, [inputFieldGoldMetal, inputFieldSilverMetal, inputFieldPlatinumMetal])

  const addProductDetails = async () => {

    const cleanDiamondData = (fields: any[]) => {
      return fields
        ?.filter((value: any) => {
          const keysToCheck = [
            value?.stone?.id,
            value?.stone_shape?.id,
            value?.stone_weight,
            value?.stone_count,
            value?.stone_setting?.id,
            value?.stone_color?.id,
            value?.stone_clarity?.id,
            value?.stone_cut?.id,
            value?.stone_mm_size?.id
          ];

          const allEmpty = keysToCheck.every(val => val === null || val === undefined || val === 0);
          if (allEmpty) return false;

          return true;
        })
        ?.map((value: any) => ({
          id: value?.id,
          id_type: value?.Stone_type,
          id_setting: value?.stone_setting?.id,
          weight: value?.stone_weight,
          count: value?.stone_count,
          is_default: value?.default,
          id_stone: value?.stone?.id,
          id_shape: value?.stone_shape?.id,
          id_mm_size: value?.stone_mm_size?.id || null,
          id_color: value?.stone_color?.id || null,
          id_clarity: value?.stone_clarity?.id || null,
          id_cuts: value?.stone_cut?.id || null,
          is_band: isBand && value?.is_band ? true : false,
          is_deleted: value?.is_deleted
        }));
    };
    const goldMetalOptions = inputFieldGoldMetal
    ?.filter(value => value?.metal_weight !== null && value?.metal_weight !== "" && value?.metal_weight !== undefined)
      ?.map(value => ({
        id: value?.id,
        metal_weight: value?.metal_weight,
        band_metal_weight: value?.band_metal_weight || null,
        id_metal_tone: value?.tone?.map(t => t?.id),
        id_karat: value?.id_karat,
        quantity: Number(value?.quantity),
        id_metal: goldToneId,
        retail_price: value?.retail_price,
        compare_price: value?.compare_price,
        labour_charge: Number(value?.labour_charge) ?? 0,
        band_labour_charge: Number(value?.band_labour_charge) ?? 0,
      }))

    const silverMetalOptions = inputFieldSilverMetal
    ?.filter(value => value?.metal_weight !== null && value?.metal_weight !== "" && value?.metal_weight !== undefined)
      ?.map(value => ({
        id: value?.id,
        metal_weight: value?.metal_weight,
        band_metal_weight: value?.band_metal_weight || null,
        quantity: Number(value?.quantity),
        id_metal_tone: [],
        id_metal: silverToneId,
        retail_price: value?.retail_price,
        labour_charge: Number(value?.labour_charge) ?? 0,
        band_labour_charge: Number(value?.band_labour_charge) ?? 0,
      }))

    const platinumMetalOptions = inputFieldPlatinumMetal
    ?.filter(value => value?.metal_weight !== null && value?.metal_weight !== "" && value?.metal_weight !== undefined)
      ?.map(value => ({
        id: value?.id,
        metal_weight: value?.metal_weight || null,
        band_metal_weight: value?.band_metal_weight || null,
        quantity: Number(value?.quantity),
        id_metal_tone: [],
        id_metal: platinumToneId,
        retail_price: value?.retail_price || null,
        labour_charge: Number(value?.labour_charge) ?? 0,
        band_labour_charge: Number(value?.band_labour_charge) ?? 0,
      }))

    const payload = {
      id_product: 0,
      product_type: 1,
      parent_id: selectSkuData?.id || null,
      is_customization: customizationChecked ? "1" : "0",
      name: productName,
      sku: productSKU,
      sort_description: productSortDes,
      long_description: editerData,
      is_quantity_track: quntityTrackChecked ? "1" : "0",
      is_single: isSingle ? "1" : "0",
      is_3d_product: is3dProduct ? "1" : "0",
      is_band: isBand ? "1" : "0",
      setting_diamond_shapes: settingDiamondData?.shape?.id != null ? [settingDiamondData.shape.id] : [],
      setting_diamond_sizes: settingDiamondData?.size?.id != null ? [settingDiamondData.size.id] : [],
      tag: keyword?.map(id => id.id)[0] != null ? keyword?.map(id => id.id) : null,
      making_charge: 0,
      finding_charge: findingCharge === '' ? 0 : findingCharge,
      other_charge: otherCharge === '' ? 0 : otherCharge,
      certificate: productCertificate,
      additional_detail: infoEditerData,
      length: itemLength?.map(value => value?.id)[0] == null ? false : itemLength?.map(value => value?.id),
      collection: collectionName?.map(id => id.id)[0] != null ? collectionName?.map(id => id.id) : [],
      discount_type: discountType || null,
      discount_value: discountValue,
      settingStyleType: settingType?.map(id => id.id)[0] == null ? false : settingType?.map(id => id.id),
      size: itemSize?.map(value => value?.id)[0] == null ? false : itemSize?.map(value => value?.id),
      gender: gender?.map(id => id.id)[0] == null ? false : gender?.map(id => id.id),
      quantity: Number(quntityValue),

      product_categories: inputFields?.map((value: any) => {
        let data = {}
        if (value?.subCategory != null && value?.subSubCategory != null) {
          data = {
            id: value?.id,
            id_category: value?.category?.id,
            id_sub_category: value?.subCategory?.id,
            id_sub_sub_category: value?.subSubCategory?.id
          }
        } else if (value?.subCategory == null) {
          data = {
            id: value?.id,
            id_category: value?.category?.id
          }
        } else {
          if (value?.subSubCategory == null) {
            data = {
              id: value?.id,
              id_category: value?.category?.id,
              id_sub_category: value?.subCategory?.id
            }
          }
        }

        return data
      }),

      ...(goldMetalOptions.length > 0 && {
        product_Gold_metal_options: inputFieldGoldMetal?.map((value: any) => {
          const data = {
            id: value?.id,
            metal_weight: value?.metal_weight || null,
            band_metal_weight: value?.band_metal_weight || null,
            id_metal_tone: value?.tone?.map((t: any) => t?.id) || null,
            id_karat: value?.id_karat || null,
            quantity: Number(value?.quantity) || null,
            id_metal: goldToneId || null,
            retail_price: value?.retail_price || null,
            compare_price: value?.compare_price || null,
            labour_charge: Number(value?.labour_charge) ?? 0,
            band_labour_charge: Number(value?.band_labour_charge) ?? 0
          }

          return data
        })
      }),

      ...(silverMetalOptions.length > 0 && {
        product_silver_options: inputFieldSilverMetal?.map((value: any) => {
          const data = {
            id: value?.id,
            metal_weight: value?.metal_weight || null,
            band_metal_weight: value?.band_metal_weight || null,
            quantity: Number(value?.quantity),
            id_metal_tone: [],
            id_metal: silverToneId,
            retail_price: value?.retail_price || null,
             labour_charge: Number(value?.labour_charge) ?? 0,
            band_labour_charge: Number(value?.band_labour_charge) ?? 0
          }

          return data
        })
      }),

      ...(platinumMetalOptions.length > 0 && {
        product_platinum_options: inputFieldPlatinumMetal?.map((value: any) => {
          const data = {
            id: value?.id,
            metal_weight: value?.metal_weight || null,
            band_metal_weight: value?.band_metal_weight || null,
            quantity: Number(value?.quantity),
            id_metal_tone: [],
            id_metal: platinumToneId,
            retail_price: value?.retail_price || null,
             labour_charge: Number(value?.labour_charge) ?? 0,
            band_labour_charge: Number(value?.band_labour_charge) ?? 0
          }

          return data
        })
      }),

      'product_diamond_options': [
        ...cleanDiamondData(inputSideDimandFields),
        ...(cleanDiamondData(inputCenterDimandFields))
      ],
      meta_title: seoData?.title,
      meta_description: seoData?.description,
      meta_tag: JSON.stringify(seoData?.keywords),
    }

    setLoader(true)
    try {
      const data = await ADD_PRODUCT_DETAILS(payload)
      if (data.code === 200 || data.code === '200') {
        setProductId(data.data)
        toast?.success(data?.message)
        Router.push({ pathname: "/product/all-products" })
      } else {
        toast?.error(data?.data?.data?.[0]?.msg || data?.data?.message)
      }
    } catch (e: any) {
      toast?.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
    setLoader(false)

  }

  const editProductDetails = async () => {

    const cleanDiamondData = (fields: any[]) => {
      return fields
        ?.filter((value: any) => {
          const keysToCheck = [
            value?.stone?.id,
            value?.stone_shape?.id,
            value?.stone_weight,
            value?.stone_count,
            value?.stone_setting?.id,
            value?.stone_color?.id,
            value?.stone_clarity?.id,
            value?.stone_cut?.id,
            value?.stone_mm_size?.id
          ];

          const allEmpty = keysToCheck.every(val => val === null || val === undefined || val === 0);
          if (allEmpty) return false;

          return true;
        })
        ?.map((value: any) => ({
          id: value?.id,
          id_type: value?.Stone_type,
          id_setting: value?.stone_setting?.id,
          weight: value?.stone_weight,
          count: value?.stone_count,
          is_default: value?.default,
          id_stone: value?.stone?.id,
          id_shape: value?.stone_shape?.id,
          id_mm_size: value?.stone_mm_size?.id || null,
          id_color: value?.stone_color?.id || null,
          id_clarity: value?.stone_clarity?.id || null,
          id_cuts: value?.stone_cut?.id || null,
          is_band: isBand && value?.is_band ? true : false,
          is_deleted: value?.is_deleted
        }));
    };

    const goldMetalOptions = inputFieldGoldMetal
      ?.map(value => ({
        id: value?.id,
        metal_weight: value?.metal_weight,
        band_metal_weight: value?.band_metal_weight || null,
        id_metal_tone: value?.tone?.map(t => t?.id),
        id_karat: value?.id_karat,
        quantity: Number(value?.quantity),
        id_metal: goldToneId,
        retail_price: value?.retail_price,
        is_deleted: value?.metal_weight === null || value?.metal_weight === "" || value?.metal_weight === undefined ? 1 : 0,
        compare_price: value?.compare_price,
        labour_charge: Number(value?.labour_charge) ?? 0,
        band_labour_charge: Number(value?.band_labour_charge) ?? 0
      }))

    const silverMetalOptions = inputFieldSilverMetal
      ?.map(value => ({
        id: value?.id,
        metal_weight: value?.metal_weight,
        band_metal_weight: value?.band_metal_weight || null,
        quantity: Number(value?.quantity),
        id_metal_tone: [],
        id_metal: silverToneId,
        is_deleted: value?.metal_weight === null || value?.metal_weight === "" || value?.metal_weight === undefined ? 1 : 0,
        retail_price: value?.retail_price,
         labour_charge: Number(value?.labour_charge) ?? 0,
        band_labour_charge: Number(value?.band_labour_charge) ?? 0
      }))

    const platinumMetalOptions = inputFieldPlatinumMetal
      ?.map(value => ({
        id: value?.id,
        metal_weight: value?.metal_weight || null,
        band_metal_weight: value?.band_metal_weight || null,
        quantity: Number(value?.quantity),
        id_metal_tone: [],
        id_metal: platinumToneId,
        is_deleted: value?.metal_weight === null || value?.metal_weight === "" || value?.metal_weight === undefined ? 1 : 0,
        retail_price: value?.retail_price || null,
        labour_charge: Number(value?.labour_charge) ?? 0,
        band_labour_charge: Number(value?.band_labour_charge) ?? 0
      }))

    const payload = {
      id_product: productId,
      product_type: 1,
      parent_id: selectSkuData?.id || null,
      is_customization: customizationChecked ? "1" : "0",
      name: productName,
      sku: productSKU,
      sort_description: productSortDes,
      long_description: editerData,
      is_quantity_track: quntityTrackChecked ? "1" : "0",
      is_single: isSingle ? "1" : "0",
      is_3d_product: is3dProduct ? "1" : "0",
      is_band: isBand ? "1" : "0",
      setting_diamond_shapes: settingDiamondData?.shape?.id != null ? [settingDiamondData.shape.id] : [],
      setting_diamond_sizes: settingDiamondData?.size?.id != null ? [settingDiamondData.size.id] : [],
      tag: keyword?.map(id => id.id)[0] != null ? keyword?.map(id => id.id) : null,
      making_charge: 0,
      finding_charge: findingCharge === '' ? 0 : findingCharge,
      other_charge: otherCharge === '' ? 0 : otherCharge,
      certificate: productCertificate,
      additional_detail: infoEditerData,
      length: itemLength?.map(value => value?.id)[0] == null ? false : itemLength?.map(value => value?.id),
      collection: collectionName?.map(id => id.id)[0] != null ? collectionName?.map(id => id.id) : [],
      discount_type: discountType || null,
      discount_value: discountValue,
      settingStyleType: settingType?.map(id => id.id)[0] == null ? false : settingType?.map(id => id.id),
      size: itemSize?.map(value => value?.id)[0] == null ? false : itemSize?.map(value => value?.id),
      gender: gender?.map(id => id.id)[0] == null ? false : gender?.map(id => id.id),
      quantity: Number(quntityValue),
      product_categories: inputFields?.map((value: any) => {
        let data = {}
        if (value?.subCategory != null && value?.subSubCategory != null) {
          data = {
            id: value?.id,
            id_category: value?.category?.id,
            id_sub_category: value?.subCategory?.id,
            id_sub_sub_category: value?.subSubCategory?.id
          }
        } else if (value?.subCategory == null) {
          data = {
            id: value?.id,
            id_category: value?.category?.id
          }
        } else {
          if (value?.subSubCategory == null) {
            data = {
              id: value?.id,
              id_category: value?.category?.id,
              id_sub_category: value?.subCategory?.id
            }
          }
        }

        return data
      }),

      ...(goldMetalOptions.length > 0 && {
        product_Gold_metal_options: inputFieldGoldMetal?.map((value: any) => {
          const data = {
            id: value?.id,
            metal_weight: value?.metal_weight || null,
            band_metal_weight: value?.band_metal_weight || null,
            id_metal_tone: value?.tone?.map((t: any) => t?.id) || null,
            id_karat: value?.id_karat || null,
            quantity: Number(value?.quantity) || null,
            id_metal: goldToneId || null,
            retail_price: value?.retail_price || null,
            is_deleted: (!value?.metal_weight && value?.metal_weight !== 0) || checked[goldToneId] !== true ? 1 : 0,
            compare_price: value?.compare_price || null,
            labour_charge: Number(value?.labour_charge) ?? 0,
            band_labour_charge: Number(value?.band_labour_charge) ?? 0,
          }

          return data
        })
      }),

      ...(silverMetalOptions.length > 0 && {
        product_silver_options: inputFieldSilverMetal?.map((value: any) => {
          const data = {
            id: value?.id,
            metal_weight: value?.metal_weight || null,
            band_metal_weight: value?.band_metal_weight || null,
            quantity: Number(value?.quantity),
            id_metal_tone: [],
            id_metal: silverToneId,
            is_deleted: (!value?.metal_weight && value?.metal_weight !== 0) || checked[silverToneId] !== true ? 1 : 0,
            retail_price: value?.retail_price || null,
            labour_charge: Number(value?.labour_charge) ?? 0,
            band_labour_charge: Number(value?.band_labour_charge) ?? 0,
          }

          return data
        })
      }),

      ...(platinumMetalOptions.length > 0 && {
        product_platinum_options: inputFieldPlatinumMetal?.map((value: any) => {
          const data = {
            id: value?.id,
            metal_weight: value?.metal_weight || null,
            band_metal_weight: value?.band_metal_weight || null,
            quantity: Number(value?.quantity),
            id_metal_tone: [],
            id_metal: platinumToneId,
            is_deleted: (!value?.metal_weight && value?.metal_weight !== 0) || checked[platinumToneId] !== true ? 1 : 0,
            retail_price: value?.retail_price || null,
            labour_charge: Number(value?.labour_charge) ?? 0,
            band_labour_charge: Number(value?.band_labour_charge) ?? 0,
          }

          return data
        })
      }),

      'product_diamond_options': [
        ...cleanDiamondData(inputSideDimandFields),
        ...(cleanDiamondData(inputCenterDimandFields))
      ],
      meta_title: seoData?.title,
      meta_description: seoData?.description,
      meta_tag: JSON.stringify(seoData?.keywords),
    }

    setLoader(true)

    try {
      const data = await EDIT_PRODUCT_DETAILS(payload)
      if (data.code === 200 || data.code === '200') {
        setProductId(data.data)
        toast.success(data?.message)
        Router.push({ pathname: "/product/all-products" })
      } else {
        setLoader(false)
        toast.error(data?.data?.data[0]?.msg || data?.data?.message)

      }
    } catch (e: any) {
      setLoader(false)
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
    setLoader(false)
  }

  // Handle repited
  const addFields = () => {
    const categoryData = categorysList?.filter((t: any) => t?.parent_id === null)
    const newfield = {
      category: null,
      subCategory: null,
      subSubCategory: null,
      categoryList: categoryData,
      subCategoryList: [],
      subSubCategoryList: [],
      id: 0,
      isDeleted: 0
    }
    const data = [...inputFields, newfield]
    setInputFields(data)
    setCount(data.length)
  }

  const removeFields = (index: any) => {
    const data = [...inputFields]
    data.splice(index, 1)
    setInputFields(data)
  }

  const removeCenterDimandFields = (index: any) => {
    const data = [...inputCenterDimandFields]
    data.splice(index, 1)
    setInputCenterDimandFields(data)
  }

  const removeSideDimandFields = (data: any, index: any) => {
    setInputSideDimandFields(data)
  }

  useEffect(() => {
    if (action?.toLowerCase() === 'view') {
      setIsDisabled(true)
    } else {
      setIsDisabled(false)
    }
  }, [action])


  const handleEditorChange = (editor: any) => {
    const data = editor
    setEditerData(data)
  }

  const handleInfoEditorChange = (editor: any) => {
    const data = editor
    setInfoEditerData(data)
  }

  const validateBandMetalWeight = () => {
    if (!(is3dProduct && isBand)) return true;

    const isMissingBandWeight = (item: any) =>
      (!item?.band_metal_weight || item?.band_metal_weight === '');

    const hasMissingBandWeight =
      (checked[goldToneId] === true && inputFieldGoldMetal?.some((item: any) => {
        const toneEmpty = !item?.tone || item?.tone?.length === 0;
        
return !toneEmpty && isMissingBandWeight(item);
      })) ||
      (checked[silverToneId] === true && inputFieldSilverMetal?.some(isMissingBandWeight)) ||
      (checked[platinumToneId] === true && inputFieldPlatinumMetal?.some(isMissingBandWeight));

    return !hasMissingBandWeight;
  };

  const validateCenterDiamondFields = () => {
    const sideErrors: any = {
      stone: [],
      stone_shape: [],
      stone_weight: [],
      stone_count: []
    };

    inputCenterDimandFields?.forEach((item: any, index: number) => {
      if (item?.is_deleted === "0" || item?.is_deleted === 0) {
        sideErrors.stone[index] = !item?.stone ? "Stone is required" : "";
        sideErrors.stone_shape[index] = !item?.stone_shape ? "Shape is required" : "";
        sideErrors.stone_weight[index] = !item?.stone_weight ? "Stone weight is required" : "";
        sideErrors.stone_count[index] = !item?.stone_count ? "Stone count is required" : "";
      } else {
        sideErrors.stone[index] = "";
        sideErrors.stone_shape[index] = "";
        sideErrors.stone_weight[index] = "";
        sideErrors.stone_count[index] = "";
      }
    });

    setError((prev: any) => ({
      ...prev,
      centerDiamond: sideErrors
    }));

    return Object?.values(sideErrors)?.every((arr: any) =>
      arr?.every((err: any) => !err)
    );
  };

  const validateSideDiamondFields = () => {
    const sideErrors: any = {
      stone: [],
      stone_shape: [],
      stone_weight: [],
      stone_count: []
    };

    inputSideDimandFields?.forEach((item: any, index: number) => {
      if (item?.is_deleted === "0" || item?.is_deleted === 0) {
        sideErrors.stone[index] = !item?.stone ? "Stone is required" : "";
        sideErrors.stone_shape[index] = !item?.stone_shape ? "Shape is required" : "";
        sideErrors.stone_weight[index] = !item?.stone_weight ? "Stone weight is required" : "";
        sideErrors.stone_count[index] = !item?.stone_count ? "Stone count is required" : "";
      } else {
        sideErrors.stone[index] = "";
        sideErrors.stone_shape[index] = "";
        sideErrors.stone_weight[index] = "";
        sideErrors.stone_count[index] = "";
      }
    });

    setError((prev: any) => ({
      ...prev,
      sideDiamond: sideErrors
    }));

    return Object?.values(sideErrors)?.every((arr: any) =>
      arr.every((err: any) => !err)
    );
  };


  // **************** Center Diamond Switch Handle Change **************** //

  const centerDiamondHandleChange = (e: any) => {
    const isChecked = e.target.checked;
    setCenterDiamondChecked(isChecked);
    setError((prevErrors: any) => ({
      ...prevErrors,
      centerDiamond: null,
    }));

    if (e?.target?.checked === true) {
      if (id !== undefined || productId !== 0) {
        const validData = centerDiamondAllData?.filter((item: any) => item?.id !== 0) || [];

        if (validData.length > 0) {
          const updated = validData.map((item: any) => ({
            ...item,
            is_deleted: "0",
          }));
          setInputCenterDimandFields(updated);
        } else {
          setInputCenterDimandFields([
            {
              stone: null,
              stone_shape: null,
              stone_mm_size: null,
              stone_color: null,
              stone_clarity: null,
              stone_cut: null,
              stone_weight: 0,
              stone_count: 0,
              Stone_type: 1,
              stone_setting: null,
              rate: 0,
              price: 0,
              id: 0,
              is_band: false,
              is_deleted: "0",
            },
          ]);
        }
      } else {
        setInputCenterDimandFields(prev => {
          const hasValidData = prev && prev?.some((item: any) => item?.id !== 0);

          if (hasValidData) {
            return prev?.map((item: any) => ({ ...item, is_deleted: "0" }));
          }

          return [
            {
              stone: null,
              stone_shape: null,
              stone_mm_size: null,
              stone_color: null,
              stone_clarity: null,
              stone_cut: null,
              stone_weight: 0,
              stone_count: 0,
              Stone_type: 1,
              stone_setting: null,
              rate: 0,
              price: 0,
              id: 0,
              is_deleted: "0",
            },
          ];
        });
      }
    } else {
      setInputCenterDimandFields(prev => {
        const isAllEmpty = prev?.every((item: any) =>
          !item?.stone &&
          !item?.stone_shape &&
          !item?.stone_mm_size &&
          !item?.stone_color &&
          !item?.stone_clarity &&
          !item?.stone_cut &&
          !item?.stone_setting &&
          item?.rate === 0 &&
          item?.price === 0 &&
          item?.stone_weight === 0 &&
          item?.stone_count === 0
        );

        if (isAllEmpty) {
          return [];
        } else {
          return prev?.map((item: any) => ({ ...item, is_deleted: "1" })) || [];
        }
      });
    }

  };

  // **************** Side Diamond Switch Handle Change **************** //

  const sideDiamondHandleChange = (e: any) => {
    const isChecked = e.target.checked;
    setSideDiamondChecked(isChecked);

    setError((prevErrors: any) => ({
      ...prevErrors,
      sideDiamond: null,
    }));


    if (e?.target?.checked === true) {
      if (id !== undefined || productId !== 0) {
        const validData = sideDiamondAllData?.filter((item: any) => item?.id !== 0) || [];

        if (validData.length > 0) {
          const updated = validData.map((item: any) => ({
            ...item,
            is_deleted: "0",
          }));
          setInputSideDimandFields(updated);
        } else {
          setInputSideDimandFields([
            {
              stone: null,
              stone_shape: null,
              stone_mm_size: null,
              stone_color: null,
              stone_clarity: null,
              stone_cut: null,
              stone_weight: 0,
              stone_count: 0,
              Stone_type: 2,
              stone_setting: null,
              rate: 0,
              price: 0,
              id: 0,
              is_band: false,
              is_deleted: "0",
            },
          ]);
        }
      } else {
        setInputSideDimandFields(prev => {
          const hasValidData = prev && prev?.some((item: any) => item?.id !== 0);

          if (hasValidData) {
            return prev?.map((item: any) => ({ ...item, is_deleted: "0" }));
          }

          return [
            {
              stone: null,
              stone_shape: null,
              stone_mm_size: null,
              stone_color: null,
              stone_clarity: null,
              stone_cut: null,
              stone_weight: 0,
              stone_count: 0,
              Stone_type: 2,
              stone_setting: null,
              rate: 0,
              price: 0,
              id: 0,
              is_deleted: "0",
            },
          ];
        });
      }
    } else {
      setInputSideDimandFields(prev => {
        const isAllEmpty = prev?.every((item: any) =>
          !item?.stone &&
          !item?.stone_shape &&
          !item?.stone_mm_size &&
          !item?.stone_color &&
          !item?.stone_clarity &&
          !item?.stone_cut &&
          !item?.stone_setting &&
          item?.rate === 0 &&
          item?.price === 0 &&
          item?.stone_weight === 0 &&
          item?.stone_count === 0
        );

        if (isAllEmpty) {
          return [];
        } else {
          return prev?.map((item: any) => ({ ...item, is_deleted: "1" })) || [];
        }
      });
    }
  }

  const scrollToFirstError = () => {
    const findElementByContent = (text: string) => {
      const labels = document.querySelectorAll('label');
      for (const label of labels) {
        if (label.textContent?.includes(text)) {
          return label.closest('.MuiGrid-item') || label.parentElement;
        }
      }

      const errorElements = document.querySelectorAll('.MuiFormHelperText-root');
      for (const error of errorElements) {
        if (error.textContent?.includes(text)) {
          return error.closest('.MuiGrid-item') || error.parentElement;
        }
      }

      const wrappers = document.querySelectorAll('.MuiFormControl-root');
      for (const wrapper of wrappers) {
        if (wrapper.textContent?.includes(text)) {
          return wrapper.closest('.MuiGrid-item') || wrapper.parentElement;
        }
      }

      return null;
    };

    if (!productName && formErrorData?.errors?.title) {
      const element = findElementByContent('Product Title') ||
        document.querySelector('input[placeholder="Product Title"]') ||
        document.querySelector('input[type="text"]');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });

return;
      }
    }

    if (!productSKU && formErrorData?.errors?.sku) {
      const element = findElementByContent('Product SKU') ||
        document.querySelector('input[placeholder="ZC011AQA"]');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });

return;
      }
    }

    if ((longDesValidation < 20 || editerData === '') && formErrorData?.errors?.longDescription) {
      const element = findElementByContent('Product Long Description') ||
        document.querySelector('.ck-editor');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });

return;
      }
    }

    if (keyword.length === 0 && formErrorData?.errors?.keyWordError) {
      const element = findElementByContent('Tags') ||
        document.querySelector('#autocomplete-multiple-outlined') ||
        document.querySelector('[id="autocomplete-multiple-outlined"]') ||
        document.querySelector('.MuiAutocomplete-root');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });

return;
      }
    }

    if (!productSizeLenghtFilter && formErrorData?.errors?.categoryError) {
      const element = findElementByContent('Category') ||
        findElementByContent('Please Select Category');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });

return;
      }
    }

    const hasCenterDiamondErrors = centerDiamondChecked && error?.centerDiamond &&
      Object.values(error.centerDiamond).some((arr: any) =>
        Array.isArray(arr) && arr.some((err: any) => err && err.trim() !== '')
      );

    const hasSideDiamondErrors = sideDiamondChecked && error?.sideDiamond &&
      Object.values(error.sideDiamond).some((arr: any) =>
        Array.isArray(arr) && arr.some((err: any) => err && err.trim() !== '')
      );

    const hasDiamondGroupErrors = (diamondGroupError && diamondGroupError.some((err: string) => err && err.trim() !== '')) ||
      (sideDiamondGroupError && sideDiamondGroupError.some((err: string) => err && err.trim() !== ''));

    if (hasCenterDiamondErrors || hasSideDiamondErrors || hasDiamondGroupErrors) {

      let diamondErrorElement = null;

      const searchStrategies = [
        () => findElementByContent('Diamond Details'),
        () => findElementByContent('Center Diamond'),
        () => findElementByContent('Side Diamond'),
        () => document.querySelector('h1, h2, h3, h4, h5, h6')?.textContent?.includes('Diamond Details')
          ? document.querySelector('h1, h2, h3, h4, h5, h6') : null,
        () => document.querySelector('.MuiFormControlLabel-root')?.textContent?.includes('Diamond')
          ? document.querySelector('.MuiFormControlLabel-root') : null,
        () => document.querySelector('.MuiCard-root')?.textContent?.includes('Diamond')
          ? document.querySelector('.MuiCard-root') : null
      ];

      for (let i = 0; i < searchStrategies.length; i++) {
        try {
          diamondErrorElement = searchStrategies[i]();
          if (diamondErrorElement) {
            break;
          }
        } catch (error) {
          console.warn(`Search strategy ${i} failed:`, error);
        }
      }

      if (diamondErrorElement) {
        diamondErrorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });

return;
      }
    }

    const visibleErrors = Array.from(document.querySelectorAll('.MuiFormHelperText-root'))
      .filter((el: any) => {
        const text = el.textContent?.trim();
        const isVisible = el.offsetParent !== null;

return text && text !== '' && isVisible;
      });


    if (visibleErrors.length > 0) {
      visibleErrors[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const isAnyGoldTouched = Object.values(goldTouched).some(
    (row: any) => row.tone === true || row.metal_weight === true
  );

  const onSubmitForm = () => {
    let isValid = true;
    let hasAnyError = false;

    setSubmitAttempted(true);

    const isAnyMetalChecked = checked[goldToneId] === true || checked[silverToneId] === true || checked[platinumToneId] === true;
    if (!isAnyMetalChecked) {
      setNoMetalSelectedError(true);
      isValid = false;
      hasAnyError = true;
    } else {
      setNoMetalSelectedError(false);
    }

    const isMetalWeightMissing = (item: any) =>
      !item?.metal_weight || item?.metal_weight === '' || item?.metal_weight === null;
    const isBandWeightMissing = (item: any) =>
      !item?.band_metal_weight || item?.band_metal_weight === '';
    const hasInvalidMetalRows =
      (checked[goldToneId] === true && inputFieldGoldMetal?.some((item: any) => {
        const toneEmpty = !item?.tone || item?.tone?.length === 0;
        if (toneEmpty) return false;
        
return isMetalWeightMissing(item) || (is3dProduct && isBand && isBandWeightMissing(item));
      })) ||
      (checked[silverToneId] === true && inputFieldSilverMetal?.some((item: any) =>
        isMetalWeightMissing(item) || (is3dProduct && isBand && isBandWeightMissing(item))
      )) ||
      (checked[platinumToneId] === true && inputFieldPlatinumMetal?.some((item: any) =>
        isMetalWeightMissing(item) || (is3dProduct && isBand && isBandWeightMissing(item))
      ));
    if (hasInvalidMetalRows) {
      isValid = false;
      hasAnyError = true;
    }

    if (!validateBandMetalWeight()) {
      isValid = false;
      hasAnyError = true;
    }

    if (centerDiamondChecked) {
      const isCenterValid = validateCenterDiamondFields();
      if (!isCenterValid) {
        isValid = false;
        hasAnyError = true;
      }
    }

    if (sideDiamondChecked) {
      const isSideValid = validateSideDiamondFields();
      if (!isSideValid) {
        isValid = false;
        hasAnyError = true;
      }
    }

    if (id === undefined && productId === 0) {
      if (!productName || !productSKU || longDesValidation < 20 || editerData === '' || keyword.length === 0 || !productSizeLenghtFilter || hasAnyError) {
        const productNameError = productName?.trim() ? '' : 'Product name is required';
        const productSkuError = productSKU?.trim() ? '' : 'Product sku is required';
        const longDesError = longDesValidation >= 20 && editerData !== '' ? '' : 'Long description must be a 20 to 2000 characters!';
        const keyWordError = keyword.length !== 0 ? '' : 'Keyword is required';
        const categoryError = productSizeLenghtFilter ? '' : 'Category is required';

        if (keyword.length === 0) {
          setErrorKeyWord(true)
        }

        setFormErrorData((prevState: any) => ({
          ...prevState,
          errors: {
            title: productNameError,
            sku: productSkuError,
            longDescription: longDesError,
            keyWordError: keyWordError,
            categoryError: categoryError
          }
        }));

        // Use setTimeout to ensure DOM updates are complete
        setTimeout(() => {
          scrollToFirstError();
        }, 100);

        return;
      } else {
        if (isValid) {
          addProductDetails();
        }
      }
    } else {
      if (!productName || !productSKU || longDesValidation < 20 || editerData === '' || keyword.length === 0 || !productSizeLenghtFilter || hasAnyError) {
        const productNameError = productName?.trim() ? '' : 'Product name is required';
        const productSkuError = productSKU?.trim() ? '' : 'Product sku is required';
        const longDesError = longDesValidation >= 20 && editerData !== '' ? '' : 'Long description must be a 20 to 2000 characters!';
        const keyWordError = keyword.length !== 0 ? '' : 'Keyword is required';
        const categoryError = productSizeLenghtFilter ? '' : 'Category is required';

        if (keyword.length === 0) {
          setErrorKeyWord(true)
        }

        setFormErrorData((prevState: any) => ({
          ...prevState,
          errors: {
            title: productNameError,
            sku: productSkuError,
            longDescription: longDesError,
            keyWordError: keyWordError,
            categoryError: categoryError
          }
        }));

        // Use setTimeout to ensure DOM updates are complete
        setTimeout(() => {
          scrollToFirstError();
        }, 100);

        return;
      } else {
        if (isValid) {
          editProductDetails();
        }
      }
    }
  }

  const handleInputChange = (index: number, key: string, value: any, clearError: boolean) => {
    const updated = [...inputCenterDimandFields];
    updated[index] = { ...updated[index], [key]: value };

    setInputCenterDimandFields(updated);

    setError((prev: any) => ({
      ...prev,
      centerDiamond: {
        ...prev?.centerDiamond,
        [key]: (prev?.centerDiamond?.[key] || [])?.map((err: any, i: number) =>
          i === index ? "" : err
        )
      }
    }));
  };

  const handleSideDiamondInputChange = (
    index: number,
    key: string,
    value: any,
    clearError: boolean
  ) => {
    const updated = [...inputSideDimandFields];
    updated[index] = { ...updated[index], [key]: value };

    setInputSideDimandFields(updated);

    setError((prev: any) => ({
      ...prev,
      sideDiamond: {
        ...prev?.sideDiamond,
        [key]: (prev?.sideDiamond?.[key] || [])?.map((err: any, i: number) =>
          i === index ? "" : err
        )
      }
    }));

  };

  const productBasicDetails = () => {
    return (
      <>
        <Label16SemiBold sx={{ mb: 6 }}>Product Basic information</Label16SemiBold>
        <Grid container spacing={2}>
          {/* Parent SKU */}
          <Grid item xs={12} sm={4} sx={{ my: 3 }}>
            <TccInput
              InputProps={isDisabled}
              fullWidth
              label={
                <>
                  Product SKU<span style={{ color: 'red' }}> *</span>
                </>
              }
              value={productSKU}
              error={!productSKU && formErrorData?.errors?.sku ? true : false}
              onChange={(e: any) => setProductSKU(e.target.value)}
            />
            {!productSKU && formErrorData?.errors?.sku && (
              <FormHelperText sx={{ color: 'error.main' }}>{formErrorData?.errors?.sku}</FormHelperText>
            )}
          </Grid>
          {/* Child SKU */}
          <Grid item xs={12} sm={4} sx={{ my: 3 }}>
            <InputFieldWrapper label="Select Parent SKU">
              <TCCAutoComplete
                readOnly={isDisabled}
                fullWidth
                value={selectSkuData}
                onChange={(event: any, newValue: any) => {
                  setSelectSkuData(newValue)
                }}
                getOptionLabel={(option: any) => option?.sku || ''}
                id="controllable-states-demo"
                size='small'
                options={skuList || []}
                renderInput={(params: any) => <TextField {...params} />}
              />
            </InputFieldWrapper>
          </Grid>
          {/* Title */}
          <Grid item xs={12} sm={4} sx={{ my: 3 }}>
            <TccInput
              InputProps={isDisabled}
              fullWidth
              type='text'
              label={
                <>
                  Product Title<span style={{ color: 'red' }}> *</span>
                </>
              }
              value={productName}
              placeholder=''
              onChange={(e: any) => setProductName(e.target.value)}
              error={!productName && formErrorData?.errors?.title ? true : false}
            />
            {!productName && formErrorData?.errors?.title && (
              <FormHelperText sx={{ color: 'error.main' }}>{formErrorData?.errors?.title}</FormHelperText>
            )}
          </Grid>
          {/* Product Short Description */}
          <Grid item xs={12} sm={12} sx={{ my: 3 }}>
            <TccInput
              InputProps={isDisabled}
              fullWidth
              type='text'
              label='Product Short Description'
              value={productSortDes}
              placeholder=''
              onChange={(e: any) => {
                setProductSortDes(e.target.value)
              }}
            />
          </Grid>
          {/* Product Long Description */}
          <Grid item xs={12} sm={12} sx={{ my: 3 }}>
            <InputFieldWrapper
              label={
                <>
                  Product Long Description<span style={{ color: 'red' }}> *</span>
                </>
              }>
              <Editor
                disabled={action?.toLowerCase() === 'view' ? true : false}
                onChange={(value: any) => {
                  handleEditorChange(value)
                }}
                value={editerData || ''}
                label={"Long Description"}
                validate={setLongDesValidation}
              />
              {longDesValidation < 20 && formErrorData?.errors?.longDescription && <FormHelperText sx={{ color: 'error.main' }}>{formErrorData?.errors?.longDescription}</FormHelperText>}
            </InputFieldWrapper>
          </Grid>
          {/* Tags */}
          <Grid item xs={12} sm={12} sx={{ my: 3 }}>
            <InputFieldWrapper label={
              <>
                Tags<span style={{ color: 'red' }}> *</span>
              </>
            }>
              <TCCAutoComplete
                readOnly={isDisabled}
                fullWidth
                multiple={true}
                options={keywordsList}
                value={keyword}
                onChange={(event: any, newItem: any) => {
                  if (newItem?.length !== 0) {
                    setErrorKeyWord(false)
                  } else {
                    setErrorKeyWord(true)
                  }
                  setKeyword(newItem)
                }}
                filterSelectedOptions
                size='small'
                id='autocomplete-multiple-outlined'
                error={errorKeyWord}
                getOptionLabel={(option: any) => option.name || ''}
                renderInput={(params: any) => <TextField {...params} />}
              />
              {keyword.length === 0 && formErrorData?.errors?.keyWordError && (
                <FormHelperText sx={{ color: 'error.main' }}>{formErrorData?.errors?.keyWordError}</FormHelperText>
              )}
            </InputFieldWrapper>
          </Grid>
        </Grid>
      </>

    )
  }

  const ProductSpecification = () => {
    return (
      <>
        <Label16SemiBold sx={{ mb: 6 }}>Product Specification</Label16SemiBold>
        <Grid container spacing={2}>
          {/* Gender */}
          <Grid item xs={12} sm={6} sx={{ my: 3 }}>
            <InputFieldWrapper label="Gender">
              <TCCAutoComplete
                readOnly={isDisabled}
                fullWidth
                multiple
                options={genderData}
                value={gender}
                onChange={(event: any, newItem: any) => {
                  setGender(newItem)
                }}
                filterSelectedOptions
                size='small'
                id='autocomplete-multiple-outlined'
                getOptionLabel={(option: any) => option.name || ''}
                renderInput={(params: any) =>

                  <InputFieldWrapper>
                    <TextField {...params} />
                  </InputFieldWrapper>
                }
              />
            </InputFieldWrapper>
          </Grid>
          {/* Collection Name */}
          <Grid item xs={12} sm={6} sx={{ my: 3 }}>
            <InputFieldWrapper label="Collection Name">
              <TCCAutoComplete
                readOnly={isDisabled}
                fullWidth
                multiple
                options={collectionList}
                value={collectionName}
                onChange={(event: any, newItem: any) => {
                  setCollectionName(newItem)
                }}
                filterSelectedOptions
                size='small'
                id='autocomplete-multiple-outlined'
                getOptionLabel={(option: any) => option.name || ''}
                renderInput={(params: any) =>
                  <InputFieldWrapper>
                    <TextField {...params} />
                  </InputFieldWrapper>
                }
              />
            </InputFieldWrapper>
          </Grid>

          {
            inputFields?.map((input: any, index: any) => {
              return (
                <>
                  <Grid sx={{ my: 3 }} item xs={12} sm={action === "view" ? 4 : 3} key={'CAT_' + index}>
                    <InputFieldWrapper label={
                      <>
                        Category<span style={{ color: 'red' }}> *</span>
                      </>
                    }>
                    </InputFieldWrapper>
                    <TCCAutoComplete
                      readOnly={isDisabled}
                      fullWidth
                      options={categorysList?.filter((t: any) => t.parent_id == null)}
                      value={input.category || ''}
                      onChange={(e: any, newValue: any) => {
                        const data = [...inputFields]
                        data[index].category = newValue
                        const subCategoryData = categorysList?.filter((t: any) => t.parent_id === newValue?.id)
                        if (index === 0) {
                          const CategoryData: any = categorysList?.filter((t: any) => t.id === newValue?.id)
                          setCategory(CategoryData[0])

                          const sizeList: any = []
                          if (CategoryData[0]) {
                            for (const list of CategoryData[0]?.id_size) {
                              const filteredArray = itemSizeList?.filter((item: any) => !itemSize.some((value: any) => value?.id === item?.id));
                              const sizeData: any = filteredArray?.find((t: any) => t.id == parseInt(list))
                              if (sizeData) {
                                sizeList.push({ id: sizeData.id, size: sizeData.size })
                              }
                            }
                            setItemSizeListDropdown(sizeList)
                            const lengthList: any = []
                            for (const list of CategoryData[0].id_length) {
                              const filteredArray = itemLengthList?.filter((item: any) => !itemLength.some((value: any) => value?.id === item?.id));
                              const lengthData: any = filteredArray?.find((t: any) => t.id == parseInt(list))
                              if (lengthData) {
                                lengthList.push({ id: lengthData.id, length: lengthData.length })
                              }
                            }
                            setItemLengthListDropdown(lengthList)
                            if (lengthList !== 0) {
                              setItemLength([])
                            }
                          }
                        }
                        data[index].subCategoryList = subCategoryData
                        data[index].subCategory = null
                        data[index].subSubCategory = null
                        data[index].subSubCategoryList = []
                        setInputFields(data)
                      }}
                      size='small'
                      id='autocomplete-multiple-outlined'
                      error={productSizeLenghtFilter === undefined && formErrorData?.errors?.categoryError}
                      getOptionLabel={(option: any) => option.category_name || ''}
                      renderInput={(params: any) => <TccInput {...params} label="" />}
                    />
                    {productSizeLenghtFilter === undefined && formErrorData?.errors?.categoryError && (
                      <FormHelperText sx={{ color: 'error.main', mb: 4 }}>Please Select Category</FormHelperText>
                    )}
                  </Grid>
                  <Grid sx={{ my: 3 }} item xs={12} sm={action === "view" ? 4 : 3} key={'SUBCAT_' + index}>
                    <InputFieldWrapper label="Sub Category"></InputFieldWrapper>
                    <TCCAutoComplete
                      readOnly={isDisabled}
                      fullWidth
                      options={input.subCategoryList}
                      value={input.subCategory || ''}
                      onChange={(e: any, newValue: any) => {
                        setItemSize([])
                        setItemLength([])
                        const data: any = [...inputFields]
                        data[index].subCategory = newValue
                        const subSubCategoryData = categorysList?.filter((t: any) => t.parent_id === newValue?.id)
                        if (index === 0) {
                          let selectedCategoryObj: any = null
                          if (newValue) {
                            selectedCategoryObj = categorysList?.find((t: any) => t.id === newValue?.id)
                          } else if (data[index].category) {
                            selectedCategoryObj = categorysList?.find((t: any) => t.id === data[index].category?.id)
                          }
                          const sizeList: any = []
                          if (selectedCategoryObj && selectedCategoryObj.id_size) {
                            for (const list of selectedCategoryObj.id_size) {
                              const filteredArray = itemSizeList?.filter((item: any) => !itemSize.some((value: any) => value?.id === item?.id));
                              const sizeData: any = filteredArray?.find((t: any) => t.id == parseInt(list))
                              if (sizeData) {
                                sizeList.push({ id: sizeData.id, size: sizeData.size })
                              }
                            }
                            setItemSizeListDropdown(sizeList)
                          }

                          const lengthList: any = []
                          if (selectedCategoryObj && selectedCategoryObj.id_length) {
                            for (const list of selectedCategoryObj.id_length) {
                              const filteredArray = itemLengthList?.filter((item: any) => !itemLength.some((value: any) => value?.id === item?.id));
                              const lengthData: any = filteredArray?.find((t: any) => t.id == parseInt(list))
                              if (lengthData) {
                                lengthList.push({ id: lengthData.id, length: lengthData.length })
                              }
                            }
                            setItemLengthListDropdown(lengthList)
                          }
                        }
                        data[index].subSubCategoryList = subSubCategoryData
                        data[index].subSubCategory = null
                        setInputFields(data)
                      }}
                      size='small'
                      id='autocomplete-multiple-outlined'
                      getOptionLabel={(option: any) => option.category_name || ''}
                      renderInput={(params: any) => <TextField {...params} />}
                    />
                  </Grid>
                  <Grid sx={{ my: 3 }} item xs={12} sm={action === "view" ? 4 : 3} key={'SUBSUBCAT_' + index}>
                    <InputFieldWrapper label="Sub Sub Category"></InputFieldWrapper>
                    <TCCAutoComplete
                      readOnly={isDisabled}
                      fullWidth
                      options={input.subSubCategoryList}
                      value={input.subSubCategory || ''}
                      onChange={(e: any, newValue: any) => {
                        setItemSize([])
                        setItemLength([])
                        const data: any = [...inputFields]
                        data[index].subSubCategory = newValue

                        let selectedCategoryObj: any = null
                        if (newValue) {
                          selectedCategoryObj = categorysList?.find((t: any) => t?.id === newValue?.id)
                        } else if (data[index].subCategory) {
                          selectedCategoryObj = categorysList?.find((t: any) => t?.id === data[index].subCategory?.id)
                        } else if (data[index].category) {
                          selectedCategoryObj = categorysList?.find((t: any) => t?.id === data[index].category?.id)
                        }

                        if (index === 0) {
                          const sizeList: any = []
                          if (selectedCategoryObj && selectedCategoryObj.id_size) {
                            for (const list of selectedCategoryObj.id_size) {
                              const filteredArray = itemSizeList?.filter((item: any) => !itemSize.some((value: any) => value?.id === item?.id));
                              const sizeData: any = filteredArray?.find((t: any) => t?.id == parseInt(list))
                              if (sizeData) {
                                sizeList.push({ id: sizeData.id, size: sizeData.size })
                              }
                            }
                            setItemSizeListDropdown(sizeList)
                          }

                          const lengthList: any = []
                          if (selectedCategoryObj && selectedCategoryObj.id_length) {
                            for (const list of selectedCategoryObj.id_length) {
                              const filteredArray = itemLengthList?.filter((item: any) => !itemLength.some((value: any) => value?.id === item?.id));
                              const lengthData: any = filteredArray?.find((t: any) => t.id == parseInt(list))
                              if (lengthData) {
                                lengthList.push({ id: lengthData.id, length: lengthData.length })
                              }
                            }
                            setItemLengthListDropdown(lengthList)
                          }
                        }

                        setInputFields(data)
                      }}
                      filterSelectedOptions
                      size='small'
                      id='autocomplete-multiple-outlined'
                      getOptionLabel={(option: any) => option.category_name || ''}
                      renderInput={(params: any) => <TextField {...params} />}
                    />
                  </Grid>
                  {action === "view" ? <></> :
                    <>
                      <Grid item xs={12} sm={1.5} my={8}>
                        <WebButton
                          sx={{ height: '38px', width: '100%' }}
                          fontColor='black'
                          variant='outlined'
                          color='secondary'
                          disabled={isDisabled || inputFields?.length === 1 ? true : false}
                          onClick={() => removeFields(index)}>
                          -
                        </WebButton>
                      </Grid>
                      <Grid item xs={12} sm={1.5} my={8}>
                        <WebButton
                          sx={{ height: '38px', width: '100%' }}
                          variant='contained'
                          onClick={addFields}>
                          +
                        </WebButton>
                      </Grid>
                    </>
                  }
                </>
              )
            })
          }
        </Grid >

        <FormGroup row sx={{ mt: 4 }}>
          <FormControlLabel
            label='Single Product'
            control={
              <Switch
                disabled={action?.toLowerCase() === 'view' ? true : false}
                checked={isSingle}
                onChange={(e) => {
                  const checked = e.target.checked
                  setIsSingle(checked)
                  if (checked) setIs3dProduct(false)
                }}
              />
            }
          />
          <FormControlLabel
            label='3D Product'
            control={
              <Switch
                disabled={action?.toLowerCase() === 'view' ? true : false}
                checked={is3dProduct}
                onChange={(e) => {
                  const checked = e.target.checked
                  setIs3dProduct(checked)
                  if (checked) setIsSingle(false)
                }}
              />
            }
          />
        </FormGroup>

        {/* Setting Diamond Shapes & Sizes (only for 3d products) */}
        {is3dProduct && (
          <Grid container spacing={2} sx={{ mb: 4, mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <InputFieldWrapper label="Setting Diamond Shapes">
                <TCCAutoComplete
                  readOnly={isDisabled}
                  fullWidth
                  options={stoneShapeList}
                  value={settingDiamondData?.shape}
                  onChange={(event: any, newItem: any) => {
                    setSettingDiamondData((prev) => ({ ...prev, shape: newItem }))
                  }}
                  size="small"
                  id="autocomplete-setting-diamond-shape"
                  getOptionLabel={(option: any) => option.name || ''}
                  renderInput={(params: any) => <TextField {...params} />}
                />
              </InputFieldWrapper>
            </Grid>
            <Grid item xs={12} sm={6}>
              <InputFieldWrapper label="Setting Diamond Sizes">
                <TCCAutoComplete
                  readOnly={isDisabled}
                  fullWidth
                  options={caratSizeList}
                  value={settingDiamondData?.size}
                  onChange={(event: any, newItem: any) => {
                    setSettingDiamondData((prev) => ({ ...prev, size: newItem }))
                  }}
                  size="small"
                  id="autocomplete-setting-diamond-size"
                  getOptionLabel={(option: any) => option.name || ''}
                  renderInput={(params: any) => <TextField {...params} />}
                />
              </InputFieldWrapper>
            </Grid>
          </Grid>
        )}
      </>

    )
  }

  const OtherDetails = () => {
    return (
      <>
        <Label16SemiBold sx={{ mb: 6 }}>Other Details</Label16SemiBold>
        <FormControlLabel
          label='Quantity Track'
          control={<Checkbox disabled={isDisabled} checked={quntityTrackChecked} onChange={quntityTrackHandleChange} name='Add Variant' />}
        />
        <Grid container spacing={2}>
          {/* Quantity */}
          <Grid item sm={2} sx={{ my: 4 }}>
            <TccInput
              type='number'
              label='Quantity'
              value={quntityValue}
              onChange={(e: any) => {
                setQuntityValue(e.target.value)
                const goldData = inputFieldGoldMetal?.map((item: any) => {
                  return {
                    ...item,
                    quantity: e.target.value
                  };
                });
                setInputFieldGoldMetal(goldData)
                const silverData = inputFieldSilverMetal?.map((item: any) => {
                  return {
                    ...item,
                    quantity: e.target.value
                  };
                });
                setInputFieldSilverMetal(silverData)
                const platinumData = inputFieldPlatinumMetal?.map((item: any) => {
                  return {
                    ...item,
                    quantity: e.target.value
                  };
                });
                setInputFieldPlatinumMetal(platinumData)

              }}
              placeholder=''
            />
          </Grid>
          {/* Category */}
          {category && (category.is_setting_style === '1' || is3dProduct) && <Grid item xs={12} sm={4} sx={{ my: 4 }}>
            <InputFieldWrapper label="Setting Type">
              <TCCAutoComplete
                readOnly={isDisabled}
                fullWidth
                multiple
                options={settingTypeList}
                value={settingType}
                onChange={(event: any, newItem: any) => {
                  setSettingType(newItem)
                }}
                filterSelectedOptions
                size='small'
                id='autocomplete-multiple-outlined'
                getOptionLabel={(option: any) => option.name || ''}
                renderInput={(params: any) => <InputFieldWrapper>
                  <TextField {...params} />
                </InputFieldWrapper>}
              />
            </InputFieldWrapper>
          </Grid>}
          {/* Size Or Length */}
          <Grid item xs={12} sm={4} sx={{ my: 4 }}>
            {category && category.is_size === '1' ? (
              <InputFieldWrapper label="Select size">
                <TCCAutoComplete
                  readOnly={isDisabled}
                  sx={{ mb: 4 }}
                  fullWidth
                  multiple
                  options={itemSizeListDropdown}
                  value={itemSize}
                  onChange={(event: any, newItem: any) => {
                    setItemSize(newItem)
                  }}
                  filterSelectedOptions
                  size='small'
                  id='autocomplete-multiple-outlined'
                  getOptionLabel={(option: any) => option.size || ''}
                  renderInput={(params: any) => <InputFieldWrapper>
                    <TextField {...params} />
                  </InputFieldWrapper>}
                />
              </InputFieldWrapper>
            ) : (
              <InputFieldWrapper label="Select Length">
                <TCCAutoComplete
                  readOnly={isDisabled}
                  fullWidth
                  multiple
                  options={itemLengthListDropdown}
                  value={itemLength}
                  onChange={(event: any, newItem: any) => {
                    setItemLength(newItem)
                  }}
                  filterSelectedOptions
                  size='small'
                  id='autocomplete-multiple-outlined'
                  getOptionLabel={(option: any) => option.length || ''}
                  renderInput={(params: any) => <InputFieldWrapper>
                    <TextField {...params} />
                  </InputFieldWrapper>}
                />
              </InputFieldWrapper>
            )}
          </Grid>
        </Grid>
      </>

    )
  }

  const MetalDetails = () => {
    return (
      <>
        <Label16SemiBold sx={{ mb: 6 }}>Metal Details</Label16SemiBold>

        {is3dProduct && (
          <FormGroup row sx={{ mb: 4 }}>
            <FormControlLabel
              label='Is Band'
              control={
                <Switch
                  disabled={action?.toLowerCase() === 'view' ? true : false}
                  checked={isBand}
                  onChange={(e) => setIsBand(e.target.checked)}
                />
              }
            />
          </FormGroup>
        )}

        <FormGroup row>
          {metalGroupList?.map(({ id, name }: any) => (
            <div key={'ID_' + id}>
              <FormControlLabel
                label={name}
                control={
                  <Checkbox
                    disabled={action?.toLowerCase() === 'view' ? true : false}
                    checked={checked[id] ===  true ? true : false}
                    onChange={handleChecked(id)}
                    name={name}
                  />
                }
              />
            </div>
          ))}
        </FormGroup>
        {noMetalSelectedError && (
          <FormHelperText sx={{ color: 'error.main', mt: 1 }}>Please select at least one metal</FormHelperText>
        )}
        <Grid item xs={12} sm={12}>
          {checked[goldToneId as keyof typeof checked] === true && (
            <Box sx={{ my: 7 }}>
              <Label16SemiBold>Gold</Label16SemiBold>
              <TableContainer
                component={Paper}
                sx={{
                  '&::-webkit-scrollbar': {
                    width: 4,
                    height: 4
                  },
                  '&::-webkit-scrollbar-track': {
                    backgroundColor: 'white'
                  },
                  '&::-webkit-scrollbar-thumb': {
                    backgroundColor: '#dcdcdc',
                    borderRadius: 2
                  },
                  maxHeight: 350,
                }}
              >
                <Table stickyHeader aria-label='sticky table' sx={{ mt: 6 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell align='center'
                        sx={{
                          minWidth: 150,
                          backgroundColor: "#F5FAFF",
                          border: 0
                        }}>
                        Metal Karat
                      </TableCell>
                      <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        Metal Tone
                      </TableCell>
                      <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        Quantity
                      </TableCell>
                      <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        Metal Weight
                      </TableCell>
                      {is3dProduct && isBand && <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        Band Metal Weight
                      </TableCell>}
                      <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        {' '}
                        Rate
                      </TableCell>
                      <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        Price
                      </TableCell>
                      {labourChargeData?.[goldToneId] === ChargeType?.Fixed &&<TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        Labour charge
                      </TableCell>}
                      {is3dProduct && isBand && labourChargeData?.[goldToneId] === ChargeType?.Fixed && <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        Band Labour Charge
                      </TableCell>}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {inputFieldGoldMetal?.map((input: any, index: number) => {

                      let showWeightError = false;
                      let weightErrorMsg = "";

                      const isToneEmpty = !input?.tone || input?.tone?.length === 0;
                      const isWeightEmpty = !input?.metal_weight || input?.metal_weight === "" || input?.metal_weight === null;

                      if (!isToneEmpty && isWeightEmpty && submitAttempted) {
                        showWeightError = true;
                        weightErrorMsg = "Metal Weight is required";
                      }

                      const showBandWeightError = is3dProduct && isBand && submitAttempted &&
                        !isToneEmpty && (!input?.band_metal_weight || input?.band_metal_weight === '');

                      return (
                        <TableRow key={'GOLD_' + index}>
                          <TableCell>
                            <TccInput
                              sx={{ mb: showWeightError || showBandWeightError ? '22px' : 0 }}
                              fullWidth
                              disabled
                              type='text'
                              label='Metal Karat'
                              value={`${input.karat}KT`}
                              placeholder=''
                            />
                          </TableCell>

                          <TableCell>
                            <InputFieldWrapper label='Metal Tone'>
                              <TCCAutoComplete
                                sx={{ mb: showWeightError || showBandWeightError ? '22px' : 0 }}
                                readOnly={isDisabled}
                                fullWidth
                                multiple
                                options={metalToneList}
                                value={input.tone}
                                onChange={(event: any, newItem: any) => {
                                  const data = [...inputFieldGoldMetal]
                                  data[index].tone = newItem as any[]
                                  setInputFieldGoldMetal(data)
                                  setGoldTouched(prev => {
                                    const alreadyTouched = prev[index] || {}
                                    const update = { ...alreadyTouched }
                                    if (
                                      (!newItem || newItem?.length === 0) &&
                                      (!data[index].metal_weight || data[index].metal_weight === '')
                                    ) {
                                      update.tone = false
                                      update.metal_weight = false
                                    } else {
                                      update.tone = newItem && newItem?.length > 0 ? false : true
                                      if (
                                        newItem &&
                                        newItem?.length > 0 &&
                                        (!data[index].metal_weight || data[index].metal_weight === '')
                                      ) {
                                        update.metal_weight = prev[index]?.metal_weight || true
                                      }
                                    }

                                    return {
                                      ...prev,
                                      [index]: update
                                    }
                                  })
                                }}
                                filterSelectedOptions
                                size='small'
                                id='autocomplete-multiple-outlined'
                                getOptionLabel={(option: any) => option.name || ''}
                                renderInput={(params: any) => (
                                  <InputFieldWrapper>
                                    <TextField {...params} />
                                  </InputFieldWrapper>
                                )}
                              />
                            </InputFieldWrapper>
                          </TableCell>

                          <TableCell>
                            <TccInput
                              sx={{ mb: showWeightError || showBandWeightError ? '22px' : 0 }}
                              type='number'
                              label='Quantity'
                              InputProps={isDisabled}
                              value={input?.quantity}
                              onChange={(e: any) => {
                                const data = [...inputFieldGoldMetal]
                                data[index].quantity = sanitizeNonNegativeNumber(e.target.value)
                                setInputFieldGoldMetal(data)
                              }}
                              placeholder=''
                            />
                          </TableCell>

                          <TableCell>
                            <TccInput
                              sx={{ mb: showBandWeightError && !showWeightError ? '22px' : 0 }}
                              InputProps={isDisabled}
                              fullWidth
                              type='text'
                              label='Metal Weight'
                              value={input.metal_weight}
                              placeholder=''
                              error={showWeightError}
                              onChange={(e: any) => {
                                const sanitizedValue = sanitizeNonNegativeNumber(e.target.value)
                                const data = [...inputFieldGoldMetal]
                                data[index].metal_weight = sanitizedValue
                                setInputFieldGoldMetal(data)

                                setGoldTouched(prev => {
                                  const alreadyTouched = prev[index] || {}
                                  const update = { ...alreadyTouched }
                                  if (
                                    (!data[index].tone || data[index].tone.length === 0) &&
                                    (!sanitizedValue || sanitizedValue === '')
                                  ) {
                                    update.tone = false
                                    update.metal_weight = false
                                  } else {
                                    update.metal_weight = sanitizedValue && sanitizedValue !== '' ? false : true
                                    if (
                                      sanitizedValue &&
                                      sanitizedValue !== '' &&
                                      (!data[index].tone || data[index].tone.length === 0)
                                    ) {
                                      update.tone = true
                                    }
                                  }

                                  return {
                                    ...prev,
                                    [index]: update
                                  }
                                })
                                updateRate()
                              }}
                            />
                            {showWeightError && (
                              <FormHelperText sx={{ color: 'error.main' }}>{weightErrorMsg}</FormHelperText>
                            )}
                          </TableCell>

                          {is3dProduct && isBand && <TableCell>
                            <TccInput
                              sx={{ mb: showWeightError && !showBandWeightError ? '22px' : 0 }}
                              InputProps={isDisabled}
                              fullWidth
                              type='text'
                              label='Band Metal Weight'
                              value={input?.band_metal_weight || ''}
                              placeholder=''
                              error={showBandWeightError}
                              onChange={(e: any) => {
                                const data = [...inputFieldGoldMetal]
                                data[index].band_metal_weight = sanitizeNonNegativeNumber(e.target.value)
                                setInputFieldGoldMetal(data)
                              }}
                            />
                            {showBandWeightError && (
                              <FormHelperText sx={{ color: 'error.main' }}>Band Metal Weight is required</FormHelperText>
                            )}
                          </TableCell>}

                          <TableCell>
                            <TccInput
                              sx={{ mb: showWeightError || showBandWeightError ? '22px' : 0 }}
                              fullWidth
                              disabled
                              type='text'
                              label='Rate'
                              value={input.rate ? Number(input.rate).toFixed(2) : '00'}
                              placeholder=''
                            />
                          </TableCell>

                          <TableCell>
                            <TccInput
                              sx={{ mb: showWeightError || showBandWeightError ? '22px' : 0 }}
                              fullWidth
                              disabled
                              type='number'
                              label={is3dProduct && isBand ? 'Price (incl. band)' : 'Price'}
                              value={
                                input?.metal_weight === '' || input?.metal_weight === null
                                  ? '00.00'
                                  : input.metal_weight !== null && (getEffectiveWeight(input) * input.rate).toFixed(2)
                              }
                              placeholder=''
                            />
                          </TableCell>

                          {labourChargeData?.[goldToneId] === ChargeType?.Fixed &&<TableCell>
                            <TccInput
                              sx={{ mb: showWeightError || showBandWeightError ? '22px' : 0 }}
                              type='number'
                              label='Labour Charge'
                              InputProps={isDisabled}
                              value={input?.labour_charge ?? ''}
                              onChange={(e: any) => {
                                const data = [...inputFieldGoldMetal]
                                data[index].labour_charge = sanitizeNonNegativeNumber(e.target.value)
                                setInputFieldGoldMetal(data)
                              }}
                              placeholder=''
                            />
                          </TableCell>}
                          {is3dProduct && isBand && labourChargeData?.[goldToneId] === ChargeType?.Fixed && <TableCell>
                            <TccInput
                              sx={{ mb: showWeightError || showBandWeightError ? '22px' : 0 }}
                              type='number'
                              label='Band Labour Charge'
                              InputProps={isDisabled}
                              value={input?.band_labour_charge ?? ''}
                              onChange={(e: any) => {
                                const data = [...inputFieldGoldMetal]
                                data[index].band_labour_charge = sanitizeNonNegativeNumber(e.target.value)
                                setInputFieldGoldMetal(data)
                              }}
                              placeholder=''
                            />
                          </TableCell>}
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          )}
          {checked[silverToneId as keyof typeof checked] === true ? (
            <Box sx={{ my: 7 }}>
              <Label16SemiBold>Silver</Label16SemiBold>
              <TableContainer
                component={Paper}
                sx={{
                  '&::-webkit-scrollbar': {
                    width: 4,
                    height: 4
                  },
                  '&::-webkit-scrollbar-track': {
                    backgroundColor: 'white'
                  },
                  '&::-webkit-scrollbar-thumb': {
                    backgroundColor: '#dcdcdc',
                    borderRadius: 2
                  },
                  maxHeight: 350,
                }}
              >
                <Table stickyHeader aria-label='sticky table' sx={{ mt: 6 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0
                      }}>
                        Metal Tone
                      </TableCell>
                      <TableCell align='center' sx={{
                        minWidth: 150,
                        backgroundColor: "#F5FAFF",
                        border: 0
                      }}>
                        Quantity
                      </TableCell>
                      <TableCell align='center' sx={{
                        minWidth: 150,
                        backgroundColor: "#F5FAFF",
                        border: 0
                      }}>
                        Metal Weight
                      </TableCell>
                      {is3dProduct && isBand && <TableCell align='center' sx={{
                        minWidth: 220,
                        backgroundColor: "#F5FAFF",
                        border: 0
                      }}>
                        Band Metal Weight
                      </TableCell>}
                      <TableCell align='center' sx={{
                        minWidth: 150,
                        backgroundColor: "#F5FAFF",
                        border: 0
                      }}>
                        {' '}
                        Rate
                      </TableCell>
                      <TableCell align='center' sx={{
                        minWidth: 150,
                        backgroundColor: "#F5FAFF",
                        border: 0
                      }}>
                        Price
                      </TableCell>
                      {labourChargeData?.[silverToneId] === ChargeType?.Fixed && <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        Labour charge
                      </TableCell>}
                      {is3dProduct && isBand && labourChargeData?.[silverToneId] === ChargeType?.Fixed && <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        Band Labour Charge
                      </TableCell>}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {inputFieldSilverMetal?.map((input: any, index: number) => {

                      const isSilverWeightEmpty = !input?.metal_weight || input?.metal_weight === "" || input?.metal_weight === null;
                      const showSilverWeightError = isSilverWeightEmpty && submitAttempted;
                      const showSilverBandWeightError = is3dProduct && isBand && submitAttempted &&
                        (!input?.band_metal_weight || input?.band_metal_weight === '');

                      return (
                        <TableRow key={'SIL_' + index} sx={{ '& td': { verticalAlign: 'top' } }}>
                          <TableCell>
                            <InputFieldWrapper label="Metal Tone"></InputFieldWrapper>
                            <TCCAutoComplete
                              sx={{ mb: showSilverWeightError || showSilverBandWeightError ? '22px' : 0 }}
                              readOnly={isDisabled}
                              fullWidth
                              multiple
                              disabled
                              options={silverToneList}
                              value={input.tone}
                              onChange={(event: any, newItem: any) => {
                                const data: any = [...inputFieldSilverMetal]
                                data[index].tone = newItem
                                setInputFieldSilverMetal(data)
                              }}
                              filterSelectedOptions
                              size='small'
                              id='autocomplete-multiple-outlined'
                              getOptionLabel={(option: any) => option.name || ''}
                              renderInput={(params: any) => <InputFieldWrapper>
                                <TextField {...params} />
                              </InputFieldWrapper>}
                            />
                          </TableCell>
                          <TableCell>
                            <TccInput
                              sx={{ mb: showSilverWeightError || showSilverBandWeightError ? '22px' : 0 }}
                              fullWidth
                              type='number'
                              label='Quantity'
                              InputProps={isDisabled}
                              value={input?.quantity ? input?.quantity : ""}
                              onChange={(e: any) => {
                                const data = [...inputFieldSilverMetal]
                                data[index].quantity = sanitizeNonNegativeNumber(e.target.value)
                                setInputFieldSilverMetal(data)
                              }}
                              placeholder=''
                            />
                          </TableCell>
                          <TableCell>
                            <TccInput
                              InputProps={isDisabled}
                              fullWidth
                              type='text'
                              label='Metal Weight'
                              value={input.metal_weight}
                              placeholder=''
                              error={showSilverWeightError}
                              sx={{ minWidth: 160 }}
                              onChange={(event: any) => {

                                const data = [...inputFieldSilverMetal]
                                data[index].metal_weight = sanitizeNonNegativeNumber(event.target.value)
                                setInputFieldSilverMetal(data)
                                updateRateSilver()
                              }}
                            />
                            {showSilverWeightError && (
                              <FormHelperText sx={{ color: 'error.main' }}>Metal Weight is required</FormHelperText>
                            )}
                          </TableCell>
                          {is3dProduct && isBand && <TableCell>
                            <TccInput
                              InputProps={isDisabled}
                              sx={{ minWidth: 200 }}
                              fullWidth
                              type='text'
                              label='Band Metal Weight'
                              value={input?.band_metal_weight || ''}
                              placeholder=''
                              error={showSilverBandWeightError}
                              onChange={(event: any) => {
                                const data = [...inputFieldSilverMetal]
                                data[index].band_metal_weight = sanitizeNonNegativeNumber(event.target.value)
                                setInputFieldSilverMetal(data)
                              }}
                            />
                            {showSilverBandWeightError && (
                              <FormHelperText sx={{ color: 'error.main' }}>Band Metal Weight is required</FormHelperText>
                            )}
                          </TableCell>}
                          <TableCell>
                            <TccInput
                              sx={{ mb: showSilverWeightError || showSilverBandWeightError ? '22px' : 0 }}
                              fullWidth
                              disabled
                              type='text'
                              label='Rate'
                              value={input.rate}
                              placeholder=''
                            />
                          </TableCell>
                          <TableCell>
                            <TccInput
                              fullWidth
                              disabled
                              sx={{ mb: showSilverWeightError || showSilverBandWeightError ? '22px' : 0 }}
                              type='text'
                              label={is3dProduct && isBand ? 'Price (incl. band)' : 'Price'}
                              value={
                                input?.metal_weight === '' || input?.metal_weight === null
                                  ? '00.00'
                                  : input.metal_weight !== null && (getEffectiveWeight(input) * input.rate).toFixed(2)
                              }
                              placeholder=''
                            />
                          </TableCell>
                          {labourChargeData?.[silverToneId] === ChargeType?.Fixed && <TableCell>
                            <TccInput
                              type='number'
                              label='Labour charge'
                              sx={{ mb: showSilverBandWeightError && !showSilverWeightError ? '22px' : 0}}
                              InputProps={isDisabled}
                              value={input?.labour_charge ?? ''}
                              onChange={(e: any) => {
                                const data = [...inputFieldSilverMetal]
                                data[index].labour_charge = sanitizeNonNegativeNumber(e.target.value)
                                setInputFieldSilverMetal(data)
                              }}
                              placeholder=''
                            />
                          </TableCell>}
                          {is3dProduct && isBand && labourChargeData?.[silverToneId] === ChargeType?.Fixed && <TableCell>
                            <TccInput
                              type='number'
                              label='Band Labour Charge'
                              sx={{ mb: showSilverBandWeightError && !showSilverWeightError ? '22px' : 0}}
                              InputProps={isDisabled}
                              value={input?.band_labour_charge ?? ''}
                              onChange={(e: any) => {
                                const data = [...inputFieldSilverMetal]
                                data[index].band_labour_charge = sanitizeNonNegativeNumber(e.target.value)
                                setInputFieldSilverMetal(data)
                              }}
                              placeholder=''
                            />
                          </TableCell>}
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          ) : (
            ''
          )}
          {checked[platinumToneId as keyof typeof checked] === true ? (
            <Box sx={{ my: 7 }}>
              <Label16SemiBold>Platinum</Label16SemiBold>
              <TableContainer component={Paper} sx={{ maxHeight: 350 }}>
                <Table stickyHeader aria-label='sticky table' sx={{ mt: 6 }}>
                  <TableHead>
                    <TableRow>
                      <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0
                      }}>
                        Metal Tone
                      </TableCell>
                      <TableCell align='center' sx={{
                        minWidth: 150,
                        backgroundColor: "#F5FAFF",
                        border: 0
                      }}>
                        Quantity
                      </TableCell>
                      <TableCell align='center' sx={{
                        minWidth: 150,
                        backgroundColor: "#F5FAFF",
                        border: 0
                      }}>
                        Metal Weight
                      </TableCell>
                      {is3dProduct && isBand && <TableCell align='center' sx={{
                        minWidth: 220,
                        backgroundColor: "#F5FAFF",
                        border: 0
                      }}>
                        Band Metal Weight
                      </TableCell>}
                      <TableCell align='center' sx={{
                        minWidth: 150,
                        backgroundColor: "#F5FAFF",
                        border: 0
                      }}>
                        {' '}
                        Rate
                      </TableCell>
                      <TableCell align='center' sx={{
                        minWidth: 150,
                        backgroundColor: "#F5FAFF",
                        border: 0
                      }}>
                        Price
                      </TableCell>
                      {labourChargeData?.[platinumToneId] === ChargeType?.Fixed && <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        Labour charge
                      </TableCell>}
                      {is3dProduct && isBand && labourChargeData?.[platinumToneId] === ChargeType?.Fixed && <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        Band Labour Charge
                      </TableCell>}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {inputFieldPlatinumMetal?.map((input: any, index: number) => {
                      const isPlatinumWeightEmpty = !input?.metal_weight || input?.metal_weight === "" || input?.metal_weight === null;
                      const showPlatinumWeightError = isPlatinumWeightEmpty && submitAttempted;
                      const showPlatinumBandWeightError = is3dProduct && isBand && submitAttempted &&
                        (!input?.band_metal_weight || input?.band_metal_weight === '');

                      return (
                        <TableRow key={'PLT_' + index} sx={{ '& td': { verticalAlign: 'top' } }}>
                          <TableCell>
                            <InputFieldWrapper label="Metal Tone"></InputFieldWrapper>
                            <TCCAutoComplete
                              sx={{ mb: showPlatinumWeightError || showPlatinumBandWeightError ? '22px' : 0 }}
                              readOnly={isDisabled}
                              fullWidth
                              disabled
                              multiple
                              options={paltinumToneList}
                              value={input.tone}
                              onChange={(event: any, newItem: any) => {
                                const data: any = [...inputFieldPlatinumMetal]
                                data[index].tone = newItem
                                setInputFieldPlatinumMetal(data)
                              }}
                              filterSelectedOptions
                              size='small'
                              id='autocomplete-multiple-outlined'
                              getOptionLabel={(option: any) => option.name || ''}
                              renderInput={(params: any) => <InputFieldWrapper>
                                <TextField {...params} />
                              </InputFieldWrapper>}
                            />
                          </TableCell>
                          <TableCell>
                            <TccInput
                              sx={{ mb: showPlatinumWeightError || showPlatinumBandWeightError ? '22px' : 0 }}
                              fullWidth
                              type='number'
                              label='Quantity'
                              InputProps={isDisabled}
                              value={input?.quantity ? input?.quantity : ""}
                              onChange={(e: any) => {
                                const data = [...inputFieldPlatinumMetal]
                                data[index].quantity = sanitizeNonNegativeNumber(e.target.value)
                                setInputFieldPlatinumMetal(data)
                              }}
                              placeholder=''
                            />
                          </TableCell>
                          <TableCell>
                            <TccInput
                              InputProps={isDisabled}
                              fullWidth
                              type='text'
                              sx={{ minWidth: 160 }}
                              label='Metal Weight'
                              value={input.metal_weight}
                              error={showPlatinumWeightError}
                              onChange={(event: any) => {
                                const data = [...inputFieldPlatinumMetal]
                                data[index].metal_weight = sanitizeNonNegativeNumber(event.target.value)
                                setInputFieldPlatinumMetal(data)
                                updateRatePlatinum()
                              }}
                              placeholder=''
                            />
                            {showPlatinumWeightError && (
                              <FormHelperText sx={{ color: 'error.main' }}>Metal Weight is required</FormHelperText>
                            )}
                          </TableCell>

                          {is3dProduct && isBand && <TableCell>
                            <TccInput
                              InputProps={isDisabled}
                              fullWidth
                              type='text'
                              sx={{minWidth: 200 }}
                              label='Band Metal Weight'
                              value={input?.band_metal_weight || ''}
                              error={showPlatinumBandWeightError}
                              onChange={(event: any) => {
                                const data = [...inputFieldPlatinumMetal]
                                data[index].band_metal_weight = sanitizeNonNegativeNumber(event.target.value)
                                setInputFieldPlatinumMetal(data)
                              }}
                              placeholder=''
                            />
                            {showPlatinumBandWeightError && (
                              <FormHelperText sx={{ color: 'error.main' }}>Band Metal Weight is required</FormHelperText>
                            )}
                          </TableCell>}

                          <TableCell>
                            <TccInput
                              sx={{ mb: showPlatinumWeightError || showPlatinumBandWeightError ? '22px' : 0}}
                              fullWidth
                              disabled
                              type='text'
                              label='Rate'
                              value={input.rate}
                              placeholder=''
                            />
                          </TableCell>
                          <TableCell>
                            <TccInput
                              sx={{ mb: showPlatinumWeightError || showPlatinumBandWeightError ? '22px' : 0}}
                              fullWidth
                              disabled
                              type='text'
                              label={is3dProduct && isBand ? 'Price (incl. band)' : 'Price'}
                              value={
                                input?.metal_weight === '' || input?.metal_weight === null
                                  ? '00.00'
                                  : input.metal_weight !== null && (getEffectiveWeight(input) * input.rate).toFixed(2)
                              }
                              placeholder=''
                            />
                          </TableCell>
                          {labourChargeData?.[platinumToneId] === ChargeType?.Fixed && <TableCell>
                            <TccInput
                              type='number'
                              label='Labour charge'
                              InputProps={isDisabled}
                              value={input?.labour_charge ?? ''}
                              onChange={(e: any) => {
                                const data = [...inputFieldPlatinumMetal]
                                data[index].labour_charge = sanitizeNonNegativeNumber(e.target.value)
                                setInputFieldPlatinumMetal(data)
                              }}
                              placeholder=''
                            />
                          </TableCell>}
                          {is3dProduct && isBand && labourChargeData?.[platinumToneId] === ChargeType?.Fixed && <TableCell>
                            <TccInput
                              type='number'
                              label='Band Labour Charge'
                              InputProps={isDisabled}
                              value={input?.band_labour_charge ?? ''}
                              onChange={(e: any) => {
                                const data = [...inputFieldPlatinumMetal]
                                data[index].band_labour_charge = sanitizeNonNegativeNumber(e.target.value)
                                setInputFieldPlatinumMetal(data)
                              }}
                              placeholder=''
                            />
                          </TableCell>}
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </Box>
          ) : (
            ''
          )}

        </Grid>
      </>
    )
  }

  const AdditionalInfo = () => {
    return (
      <>
        <Label16SemiBold sx={{ mb: 6 }}>Additional Info</Label16SemiBold>
        {/* Additional Information */}

        <Grid container spacing={2}>
          <Grid item xs={12} sx={{ my: 3 }}>
            <InputFieldWrapper label="Additional Information">
              <Editor
                disabled={action?.toLowerCase() === 'view' ? true : false}
                onChange={(value: any) => {
                  handleInfoEditorChange(value)
                }}
                value={infoEditerData || ''}
                label={"Additional Information"}
                validate={setInfoEditerData}
              />
            </InputFieldWrapper>
          </Grid >

          {/* Certificate Link */}
          <Grid item xs={12} sx={{ my: 3 }}>
            <TccInput
              InputProps={isDisabled}
              fullWidth
              type='text'
              label='Certificate Link'
              value={productCertificate}
              placeholder='Certificate Link'
              onChange={(e: any) => setProductCertificate(e.target.value)}
            />
          </Grid>

          {/* Finding Charges */}
          <Grid item xs={6} sm={4} sx={{ my: 3 }}>
            <TccInput
              fullWidth
              InputProps={isDisabled}
              type='number'
              label='Finding Charge'
              value={findingCharge}
              placeholder='Finding Charge'
              onChange={(e: any) => setFindingCharge(e.target.value)}
            />
          </Grid>

          {/* Other Charges */}
          <Grid item xs={6} sm={4} sx={{ my: 3 }}>
            <TccInput
              fullWidth
              InputProps={isDisabled}
              type='number'
              label='Other Charge'
              value={otherCharge}
              placeholder='Other Charge'
              onChange={(e: any) => setOtherCharge(e.target.value)}
            />
          </Grid>

          {/* Customization */}
          <Grid item xs={12} sm={12}>
            <FormControlLabel
              label="Check this box to customize your product"
              control={
                <Checkbox
                  size='small'
                  disabled={action?.toLowerCase() === 'view' ? true : false}
                  checked={customizationChecked}
                  onChange={(event: React.ChangeEvent<HTMLInputElement>) => setCustomizationChecked(event.target.checked)}
                />
              }
            />
          </Grid>
        </Grid>

      </>
    )
  }

  const DiamondDetails = () => {
    return (
      <>
        <Label16SemiBold sx={{ mb: 6 }}>Diamond Details</Label16SemiBold>

        {/* Center Dimand */}
        <Box my={4}>
          <FormControlLabel
            control={<Switch disabled={isDisabled} checked={centerDiamondChecked} onChange={centerDiamondHandleChange} name='Center Diamond' />}
            label='Center Diamond'
          />
        </Box>

        {/* Center Dimand All Attribute */}
        <Grid container spacing={2}>
          {inputCenterDimandFields &&
            inputCenterDimandFields.length !== 0 &&
            inputCenterDimandFields
              ?.map((input: any, realIndex: number) => ({ input, realIndex }))
              ?.filter(({ input }: any) => input?.is_deleted === "0")
              ?.map(({ input, realIndex }: any, index: number) => {
                return (
                  <>
                    {centerDiamondChecked && (
                      <>
                        {/* Stone */}
                        <Grid item xs={12} sm={2} md={2}>
                          <InputFieldWrapper label="Stone"></InputFieldWrapper>
                          <Autocomplete
                            disabled={isDisabled}
                            options={stoneList}
                            value={input.stone}
                            onChange={(e: any, newValue: any) => handleInputChange(realIndex, 'stone', newValue, true)}
                            size='small'
                            id='autocomplete-multiple-outlined'
                            getOptionLabel={(option: any) => option?.name || ''}
                            renderInput={(params: any) => <TextField {...params}
                              error={!!error?.centerDiamond?.stone?.[realIndex]}
                              helperText={error?.centerDiamond?.stone?.[realIndex] || ''}
                            />}
                          />
                        </Grid>

                        {/* Shape */}
                        <Grid item xs={12} sm={2} md={2}>
                          <InputFieldWrapper label="Shape"></InputFieldWrapper>
                          <Autocomplete
                            readOnly={isDisabled}
                            options={stoneShapeList}
                            value={input.stone_shape}
                            onChange={(e: any, newValue: any) => handleInputChange(realIndex, 'stone_shape', newValue, true)}
                            size='small'
                            id='autocomplete-multiple-outlined'
                            getOptionLabel={(option: any) => option.name || ''}
                            renderInput={(params: any) => <TextField {...params}
                              error={!!error?.centerDiamond?.stone_shape?.[realIndex]}
                              helperText={error?.centerDiamond?.stone_shape?.[realIndex] || ''}
                            />}
                          />
                        </Grid>

                        {/* Stone Setting */}
                        <Grid item xs={12} sm={2} md={2}>
                          <InputFieldWrapper label="Stone Setting"></InputFieldWrapper>
                          <TCCAutoComplete
                            readOnly={isDisabled}
                            options={settingTypeList}
                            value={input.stone_setting}
                            onChange={(e: any, newValue: any) => handleInputChange(realIndex, 'stone_setting', newValue, false)}
                            size='small'
                            id='autocomplete-multiple-outlined'
                            getOptionLabel={(option: any) => option.name || ''}
                            renderInput={(params: any) => <TextField {...params} />}
                          />
                        </Grid>

                        {/* Stone Weight */}
                        <Grid item xs={12} sm={2} md={2}>
                          <InputFieldWrapper label="Stone Weight"></InputFieldWrapper>
                          <TccInput
                            InputProps={isDisabled}
                            disabled={input.Stone_type === 2}
                            fullWidth
                            type='number'
                            value={input.stone_weight || ""}
                            onChange={(e: any) => handleInputChange(realIndex, 'stone_weight', e.target.value, true)}
                            error={!!error?.centerDiamond?.stone_weight?.[realIndex]}

                          />
                          {error?.centerDiamond?.stone_weight?.[realIndex] && (
                            <FormHelperText sx={{ color: 'error.main' }}>
                              {error?.centerDiamond?.stone_weight?.[realIndex]}
                            </FormHelperText>
                          )}
                        </Grid>

                        {/* Stone Pieces */}
                        <Grid item xs={12} sm={2} md={2}>
                          <InputFieldWrapper label="Stone Pieces"></InputFieldWrapper>
                          <TccInput
                            InputProps={isDisabled}
                            disabled={input.Stone_type === 2}
                            fullWidth
                            type='number'
                            value={input.stone_count || ""}
                            onChange={(e: any) => handleInputChange(realIndex, 'stone_count', e.target.value, true)}
                            error={!!error?.centerDiamond?.stone_count?.[realIndex]}
                          />
                          {error?.centerDiamond?.stone_count?.[realIndex] && (
                            <FormHelperText sx={{ color: 'error.main' }}>
                              {error?.centerDiamond?.stone_count?.[realIndex]}
                            </FormHelperText>
                          )}
                        </Grid>

                      </>
                    )}
                  </>
                )
              })}
        </Grid>

        {/* Side Dimand */}
        <Box my={4}>
          <FormControlLabel
            control={<Switch disabled={isDisabled} checked={sideDiamondChecked === true ? true : false} onChange={sideDiamondHandleChange} />}
            label='Side Diamond'
          />
        </Box>


        {/* Side Dimand All Attribute */}
        {inputSideDimandFields &&
          inputSideDimandFields.length !== 0 &&
          inputSideDimandFields
            ?.map((input: any, realIndex: number) => ({ input, realIndex }))
            ?.filter(({ input }: any) => input?.is_deleted === "0")
            ?.map(({ input, realIndex }: any, index: number) => {
              return (
                <>
                  {sideDiamondChecked && (
                    <Grid container spacing={2}>
                      {/* is band */}
                      {is3dProduct && isBand && (<Grid item xs={12}>
                        <FormControl>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                            <FormLabel sx={{ fontSize: 16 }}>Is Band</FormLabel>
                            <RadioGroup
                              row
                              value={input?.is_band ? 'true' : 'false'}
                              onChange={(e: any) => handleSideDiamondInputChange(realIndex, 'is_band', e.target.value === 'true', false)}
                            >
                              <FormControlLabel value="true" control={<Radio disabled={isDisabled} />} label="Yes" />
                              <FormControlLabel value="false" control={<Radio disabled={isDisabled} />} label="No" />
                            </RadioGroup>
                          </Box>
                        </FormControl>
                      </Grid>)}

                      {/* Stone */}
                      <Grid item xs={12} sm={2} md={2}>
                        <InputFieldWrapper label="Stone"></InputFieldWrapper>
                        <Autocomplete
                          readOnly={isDisabled}
                          options={stoneList}
                          value={input.stone}
                          onChange={(e: any, newValue: any) => handleSideDiamondInputChange(realIndex, 'stone', newValue, true)}
                          size='small'
                          id='autocomplete-multiple-outlined'
                          getOptionLabel={(option: any) => option?.name || ''}
                          renderInput={(params: any) => <TextField {...params}
                            error={!!error?.sideDiamond?.stone?.[realIndex]}
                            helperText={error?.sideDiamond?.stone?.[realIndex] || ''} />}
                        />

                      </Grid>

                      {/* Shape */}
                      <Grid item xs={12} sm={2}>
                        <InputFieldWrapper label="Shape"></InputFieldWrapper>
                        <Autocomplete
                          readOnly={isDisabled}
                          options={stoneShapeList}
                          value={input?.stone_shape}
                          onChange={(e: any, newValue: any) => handleSideDiamondInputChange(realIndex, 'stone_shape', newValue, true)}
                          size='small'
                          id='autocomplete-multiple-outlined'
                          getOptionLabel={(option: any) => option.name || ''}
                          renderInput={(params: any) => <TextField {...params}
                            error={!!error?.sideDiamond?.stone_shape?.[realIndex]}
                            helperText={error?.sideDiamond?.stone_shape?.[realIndex] || ''} />}
                        />

                      </Grid>

                      {/* Stone setting  */}
                      <Grid item xs={12} sm={2}>
                        <InputFieldWrapper style={{ position: 'absolute' }} label="Stone Setting"></InputFieldWrapper>
                        <TCCAutoComplete
                          readOnly={isDisabled}
                          options={settingTypeList}
                          value={input?.stone_setting}
                          onChange={(e: any, newValue: any) => handleSideDiamondInputChange(realIndex, 'stone_setting', newValue, false)}
                          size='small'
                          id='autocomplete-multiple-outlined'
                          getOptionLabel={(option: any) => option?.name || ''}
                          renderInput={(params: any) => <TextField {...params} />}
                        />
                      </Grid>

                      {/* Stone Weight */}
                      <Grid item xs={12} sm={2}>
                        <InputFieldWrapper style={{ position: 'absolute' }} label="Stone Weight"></InputFieldWrapper>
                        <TccInput
                          InputProps={isDisabled}
                          fullWidth
                          type='number'
                          value={input.stone_weight || ""}
                          onChange={(e: any) => handleSideDiamondInputChange(realIndex, 'stone_weight', e?.target?.value, true)}
                          error={!!error?.sideDiamond?.stone_weight?.[realIndex]}
                        />
                        {error?.sideDiamond?.stone_weight?.[realIndex] && (
                          <FormHelperText sx={{ color: 'error.main' }}>
                            {error?.sideDiamond?.stone_weight?.[realIndex]}
                          </FormHelperText>
                        )}
                      </Grid>

                      {/* Stone Pieces */}
                      <Grid item xs={12} sm={2}>
                        <TccInput
                          InputProps={isDisabled}
                          fullWidth
                          type='number'
                          label='Stone Pieces'
                          value={input.stone_count || ""}
                          onChange={(e: any) => handleSideDiamondInputChange(realIndex, 'stone_count', e?.target?.value, true)}
                          error={!!error?.sideDiamond?.stone_count?.[realIndex]}

                        />
                        {error?.sideDiamond?.stone_count?.[realIndex] && (
                          <FormHelperText sx={{ color: 'error.main' }}>
                            {error?.sideDiamond?.stone_count?.[realIndex]}
                          </FormHelperText>
                        )}
                      </Grid>

                      {action === "view" ? <></> :
                        <>
                          <Grid item xs={12} sm={1} my={5}>
                            <WebButton
                              sx={{ height: '38px', width: '100%' }}
                              fontColor='black'
                              variant='outlined'
                              color='secondary'
                              disabled={isDisabled || !productId && inputSideDimandFields?.length === 1 ? true : false}
                              onClick={() => {
                                const data: any = [...inputSideDimandFields];
                                if (data[realIndex]?.id === 0) {
                                  const removedItem = data[realIndex];
                                  data.splice(realIndex, 1);
                                  removeSideDimandFields(data, removedItem);
                                } else {
                                  data[realIndex].is_deleted = 1;
                                  removeSideDimandFields(data, realIndex);
                                }
                              }}>
                              -
                            </WebButton>
                          </Grid>
                          <Grid item xs={12} sm={1} my={5}>
                            <WebButton
                              sx={{ height: '38px', width: '100%' }}
                              variant='contained'
                              onClick={addSideDimandFields}>
                              +
                            </WebButton>
                          </Grid>
                        </>}
                    </Grid>
                  )}
                </>
              )
            })}
      </>
    )
  }

  const ProductSeo = () => {
    return (
      <>
        <Label16SemiBold sx={{ mb: 6 }}>Product SEO</Label16SemiBold>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4} sx={{ my: 3 }}>
            <TccInput
              fullWidth
              InputProps={isDisabled}
              label='SEO Title'
              value={seoData?.title || ''}
              onChange={(e: any) =>
                setSeoData((prev: any) => ({ ...prev, title: e.target.value }))
              }
            />
          </Grid>
          <Grid item xs={12} sm={4} sx={{ my: 3 }}>
            <TccInput
              fullWidth
              InputProps={isDisabled}
              label='SEO Description'
              value={seoData?.description || ''}
              onChange={(e: any) =>
                setSeoData((prev: any) => ({ ...prev, description: e.target.value }))
              }
            />

          </Grid>
          <Grid item xs={12} sm={4} sx={{ my: 3 }}>
            <InputFieldWrapper label='SEO Keywords'>
              <Autocomplete
                multiple
                disabled={action?.toLowerCase() === 'view' ? true : false}
                size='small'
                freeSolo
                options={[]}
                value={seoData?.keywords ?? []}
                onChange={(event, newValue) => {
                  setSeoData((prev: any) => ({ ...prev, keywords: Array.isArray(newValue) ? newValue : [] }))
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    paddingTop: '4px !important',
                    paddingBottom: '4px !important',
                  },
                  '& .MuiAutocomplete-inputRoot[class*="MuiOutlinedInput-root"]': {
                    paddingTop: '4px !important',
                    paddingBottom: '4px !important',
                  },
                  '& .MuiAutocomplete-input': {
                    padding: '4px 4px !important',
                  },
                }}
                renderTags={(value: readonly string[], getTagProps) =>
                  value?.map((option: string, index: number) => (
                    <Chip
                      size="small"
                      variant="outlined"
                      label={option}
                      {...getTagProps({ index })}
                      key={index}
                    />
                  ))
                }
                renderInput={(params) => (
                  <TextField {...params} variant="outlined" size="small" />
                )}
              />
            </InputFieldWrapper>
          </Grid>
        </Grid>
      </>
    )
  }

  return (
    <>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        {/* Product Title  */}
        <Box sx={{ display: "flex", gap: 4, alignItems: "center" }}>
          <ProductIcon />
          {/* <OrderIcon /> */}
          <Label16SemiBold>
            PRODUCTS
          </Label16SemiBold>
        </Box>
        {/* Back Button */}
        <WebButton startIcon={<Icon icon='material-symbols:arrow-back-rounded' />} variant='contained' onClick={() => Router.back()}>
          Back
        </WebButton>
      </Box>

      {dataLoad ?
        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '95vh' }}>
          <CircularProgress />
        </Box>
        : <Box>


          {/************* Product Basic information *************/}
          <Card sx={{ my: 4 }}>
            <CardContent>{productBasicDetails()}</CardContent>
          </Card>

          {/************* Product Specification *************/}
          <Card sx={{ my: 4 }}>
            <CardContent>{ProductSpecification()}</CardContent>
          </Card>

          {/************* SEO *************/}
          <Card sx={{ my: 4 }}>
            <CardContent>{ProductSeo()}</CardContent>
          </Card>

          {/************* Other Details *************/}
          {category && (
            <Card sx={{ my: 4 }}>
              <CardContent>{OtherDetails()}</CardContent>
            </Card>
          )}

          {/************* Metal Details *************/}
          <Card sx={{ my: 4 }}>
            <CardContent>{MetalDetails()}</CardContent>
          </Card>

          {/************* Diamond  Details *************/}
          <Card sx={{ my: 4 }}>
            <CardContent>{DiamondDetails()}</CardContent>
          </Card>

          {/************* Additional Info *************/}
          <Card sx={{ my: 4 }}>
            <CardContent>{AdditionalInfo()}</CardContent>
          </Card>

          {action !== 'view' && <Box sx={{ width: '100%', display: 'flex', justifyContent: 'end' }}>
            <WebButton variant='contained' onClick={onSubmitForm} isLoading={loader}>
              Submit
            </WebButton>
          </Box>}

        </Box>}

    </>
  )
}

export default ProductAdd

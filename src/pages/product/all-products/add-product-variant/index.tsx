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
import { Autocomplete, CardHeader, Checkbox, Chip, CircularProgress, FormControlLabel, FormGroup, FormHelperText, FormLabel, MenuItem, Paper, Radio, RadioGroup, SelectChangeEvent, Switch, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material'
import TccSelect from 'src/customComponents/Form-Elements/select'
import { ADD_PRODUCT_DROPDOWN_LIST, ADD_PRODUCT_DROPDOWN_LIST_VARRIANT_PRODUCT, ADD_PRODUCT_MRTAL_DATA, EDIT_PRODUCT_DETAILS, EDIT_VARIANT_PRODUCT_DETAILS, GET_BY_ID_PRODUCTS, GET_BY_ID_PRODUCTS_VARRIANT, PRODUCT_SKU_LIST, PRODUCT_SKU_LIST_ADD_PRODUCT, PRODUCT_SKU_LIST_PRODUCT_VARRIANT } from 'src/services/AdminServices'
import { appErrors, STONE_TYPE } from 'src/AppConstants'
import Router, { useRouter } from 'next/router'

import { useForm } from 'react-hook-form'
import Editor from 'src/@core/components/custom-ckeditor'
import { Product_type } from 'src/data/enum'
import GetPermissions from 'src/services/GetPermissions'
import WebButton from 'src/componets/Button'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import { getWebSetting } from 'src/utils/helper'
import { Label16SemiBold } from 'src/componets/typography'
import TCCAutoComplete from 'src/customComponents/Form-Elements/auto-complete'
import { CompanyInfoContext } from 'src/context/company_info'
import { formatMetaTag } from 'src/componets/consts'

const genderData: any = [
  {
    id: 1,
    name: "Male",
  },
  {
    id: 2,
    name: "Female"
  },
  {
    id: 3,
    name: "Unisex"
  }
]

const EditProduct = () => {
  // ---- Constants ----
  const { companyInfo } = useContext(CompanyInfoContext)

  const goldToneId = companyInfo?.web_setting?.metal_gold_id
  const silverToneId = companyInfo?.web_setting?.metal_silver_id
  const platinumToneId = companyInfo?.web_setting?.metal_platinum_id

  // ** States
  const [productId, setProductId] = useState(0)
  const [count, setCount] = useState(1)
  const [inputFields, setInputFields] = useState<any>([{ c_id: 0, category: null, subCategory: null, subSubCategory: null, categoryList: [], subCategoryList: [], subSubCategoryList: [], id: 0, isDeleted: 0 }])
  const [inputFieldsDiamond, setInputFieldsDiamond] = useState<any>([{
    d_id: 0, default: '0', diamondGroup: null, Stone_type: null, stone_mm_size: null,
    Stone_weight: 0, stone_cut: null, stone_color: null, stone_clarity: null, stone_shape: null,
    stone: null, stone_count: 0, stone_setting: null,
    id: 0, is_deleted: "0"
  }])

  const [inputFieldGoldMetal, setInputFieldGoldMetal] = useState<{ karat: null, id_karat: null, tone: any[], price: '', rate: 0, id: 0, metal_weight: null, metal_tone: [], is_deleted: "0", retail_price: '', compare_price: '', quantity: '' }[]>([])
  const [inputFieldSilverMetal, setInputFieldSilverMetal] = useState([{ tone: [], side_dia_weight: '', side_dia_count: '', price: '', rate: 0, id: 0, metal_tone: [], metal_weight: null, is_deleted: "0", retail_price: '', compare_price: '', quantity: '' }])
  const [inputFieldPlatinumMetal, setInputFieldPlatinumMetal] = useState([{ tone: [], side_dia_weight: '', side_dia_count: '', price: '', rate: 0, id: 0, metal_tone: [], metal_weight: null, is_deleted: "0", retail_price: '', compare_price: '', quantity: '' }])
  const [productName, setProductName] = useState('')
  const [productSKU, setProductSKU] = useState<string>('')
  const [productSortDes, setProductSortDes] = useState('')
  const [certification, setCertification] = useState('')
  const [editerData, setEditerData] = useState("")
  const [additionalEditerData, setAdditionalEditerData] = useState<any>()
  const [keywordsList, setKeywordsList] = useState([])
  const [keyword, setKeyword] = useState<{ id: null, name: "" }[]>([])
  const [gender, setGender] = useState<{ id: null, name: "" }[]>([])
  const [settingTypeList, setSettingTypeList] = useState([])
  const [settingType, setSettingType] = useState<{ id: null, name: "" }[]>([])
  const [itemSizeList, setItemSizeList] = useState([])
  const [itemSize, setItemSize] = useState<{ id: null, size: "" }[]>([])
  const [itemLengthList, setItemLengthList] = useState([])
  const [itemLength, setItemLength] = useState<{ id: null, length: "" }[]>([])
  const [itemSizeListDropdown, setItemSizeListDropdown] = useState([])
  const [itemLengthListDropdown, setItemLengthListDropdown] = useState([])
  const [metalGroupList, setMetalGroupList] = useState<any[]>([])
  const [diamondGroupList, setDiamondGroupList] = useState([])
  const [metalToneList, setMetalToneList] = useState<any>([])
  const [silverToneList, setSilverToneList] = useState<any>([])
  const [paltinumToneList, setPaltinumToneList] = useState<any>([])
  const [categorysList, setCategorysList] = useState<any>([])
  const [stoneList, setStoneList] = useState([])
  const [stoneShapeList, setStoneShapeList] = useState([])
  const [stoneColor, setStoneColor] = useState([])
  const [stoneClarity, setStoneClarity] = useState([])
  const [stoneCuts, setStoneCuts] = useState([])
  const [metalKaratList, setMetalKaratList] = useState<any[]>([])
  const [stoneMMSize, setStoneMMSize] = useState([]);
  const [findingCharge, setFindingCharge] = useState<number>(0)
  const [otherCharge, setOtherCharge] = useState<number>(0)
  const [checked, setChecked] = useState<any>({})
  const [category, setCategory] = useState<any>()
  const [discountType, setDiscountType] = useState<string>('')
  const [discountValue, setDiscountValue] = useState<number>(0)
  const [isDisabled, setIsDisabled] = useState(false);

  const [variantChecked, setVariantChecked] = useState<boolean>(true)
  const [quntityTrackChecked, setQuntityTrackChecked] = useState<boolean>(true)
  const [quntityValue, setQuntityValue] = useState("")
  const [retailPriceValue, setRetailPriceValue] = useState("")
  const [comparePriceValue, setComparePriceValue] = useState("")
  const [metalWeightValue, setMetalWeightValue] = useState("")
  const [inputFieldVariant, setInputFieldVariant] = useState<any[]>([])
  const [brandList, setbrandList] = useState([])
  const [brandType, setBrandType] = useState<string>('')
  const [collectionList, setCollectionList] = useState([])
  const [collectionName, setCollectionName] = useState<{ id: null, name: "" }[]>([])
  const [withOutvariant, setWithOutVariant] = useState<any[]>([])
  const [finalInputVariant, setFinalInputVariant] = useState<any>([])
  const [finalVariantArrayData, setFinalVariantArrayData] = useState<any>([])
  const [errorKeyWord, setErrorKeyWord] = useState(false)
  const [longDesValidation, setLongDesValidation] = useState<any>()
  const [skuList, setSkuList] = useState<any>()
  const [productImage, setProductImage] = useState<any>()

  const [formErrorData, setFormErrorData] = useState({
    errors: {
      title: '',
      sku: '',
      longDescription: '',
      keyWordError: [],
      categoryError: '',
      quantity: '',
      retailPrice: '',
      comparePrice: '',
    }
  });

  const [centerDiamondChecked, setCenterDiamondChecked] = useState<boolean>(false)
  const [sideDiamondChecked, setSideDiamondChecked] = useState<boolean>(false)
  const [deleteSideDiamond, setDeleteSideDiamond] = useState<any>([])

  const [diamondGroupError, setDiamondGroupError] = useState<any>([])
  const [sideDiamondGroupError, setSideDiamondGroupError] = useState<any>([])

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
      is_deleted: "0",
    }
  ])

  const [inputCenterDimandFields, setInputCenterDimandFields] = useState([{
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
    is_deleted: "0"
  }
  ])
  const [centerDiamondAllData, setCenterDiamondAllData] = useState<any>([])
  const [sideDiamondAllData, setSideDiamondAllData] = useState<any>([])

  const [diamondListData, setDiamondListData] = useState({
    stoneList: [],
    shapeList: [],
    colorList: [],
    clarityList: [],
    cutList: [],
    mmSizeList: []
  })
  const [loader, setLoader] = useState(false)
  const [contentLoader, setContentLoader] = useState(false)
  const [seoData, setSeoData] = useState<any>({
    title: '',
    description: '',
    keywords: []
  })
  const [error, setError] = useState<any>([])
  const [sizeChange, setSizeChange] = useState(false)
  const [deleteMetalDetails, setDeleteMetalDetails] = useState([])

  const router = useRouter();
  const { id, action }: any = router.query;

  let productSizeLenghtFilter: any

  const defaultValues = {
    keyword: keyword,
  }

  const {
    control,
    formState: { errors }
  } = useForm({
    defaultValues,
  })

  const handleEditorChange = (editor: any) => {
    const data = editor
    setEditerData(data)
  }

  const handleInfoEditorChange = (editor: any) => {
    const data = editor
    setAdditionalEditerData(data)
  }

  const quntityTrackHandleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setQuntityTrackChecked(event.target.checked)
  }

  productSizeLenghtFilter = categorysList?.find((t: any) => t?.id === inputFields[0]?.category?.id)

  useEffect(() => {
    if (category?.is_size === "0") {
      setItemSize([])
    } else {
      setItemLength([])
    }
  }, [category])

  useEffect(() => {
    const productDetailId: string = id as string

    if (productDetailId != undefined) {
      setProductId(parseInt(productDetailId))
    }
    getAllDropDownData(productDetailId)
  }, [router.isReady, companyInfo])

  useEffect(() => {
    const findTextLength = editerData?.replace(/<\/?[^>]+(>|$)/g, "");  // Remove HTML tags
    setLongDesValidation(findTextLength?.length);
  }, [editerData])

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
      const data = await GET_BY_ID_PRODUCTS_VARRIANT(parseInt(productDetailId));
      if (data?.code === 200 || data?.code === "200") {
        setSeoData({
          title: data?.data?.findProduct?.meta_title || '',
          description: data?.data?.findProduct?.meta_description || '',
          keywords: formatMetaTag(data?.data?.findProduct?.meta_tag || '[]')
        })
        setProductId(data?.data?.findProduct?.id)
        setProductName(data?.data?.findProduct?.name)
        setProductSKU(data?.data?.findProduct?.sku)
        setProductSortDes(data?.data?.findProduct?.sort_description)
        setCertification(data?.data?.findProduct?.certificate)
        setEditerData(data?.data?.findProduct?.long_description)
        setAdditionalEditerData(data?.data?.findProduct?.additional_detail)
        setFindingCharge(data?.data?.findProduct?.finding_charge)
        setProductImage(data?.data?.findProduct?.product_images && data?.data?.findProduct?.product_images[0]?.image_path)
        setOtherCharge(data?.data?.findProduct?.other_charge)
        setDiscountType(data?.data?.findProduct?.discount_type)
        setItemSizeListDropdown(data?.data?.item_size)
        setItemLengthListDropdown(data?.data?.item_length)
        if (data?.data?.findProduct?.discount_type === 1) {
          setDiscountValue(data?.data?.findProduct?.discount_value * 100)
        } else {
          setDiscountValue(data?.data?.findProduct?.discount_value)
        }
        setBrandType(data?.data?.findProduct?.id_brand)
        setQuntityTrackChecked(data?.data?.findProduct?.is_quantity_track)
        setQuntityValue(data?.data?.findProduct?.quantity)
        setMetalWeightValue(data?.data?.findProduct?.PMO[0]?.metal_weight)
        setRetailPriceValue(data?.data?.findProduct?.retail_price)
        setComparePriceValue(data?.data?.findProduct?.compare_price)
        const collectionData = dropDownData?.collection?.filter((t: any) => {
          if (data?.data?.findProduct?.id_collection.indexOf(parseInt(t.id)) >= 0) return t;
        });
        setCollectionName(collectionData)

        const tags = dropDownData?.keyWords?.filter((t: any) => {
          if (data?.data?.findProduct?.tag.indexOf(parseInt(t.id)) >= 0) return t;
        });
        setKeyword(tags)

        const genderDatas: any = genderData?.filter((t: any) => {
          if (data?.data?.findProduct?.gender.indexOf(parseInt(t.id)) >= 0) return t;
        });
        setGender(genderDatas)

        const setting_style_type = dropDownData?.setting_type_list?.filter((t: any) => {
          if (data?.data?.findProduct?.setting_style_type.indexOf(parseInt(t.id)) >= 0) return t;
        });

        setSettingType(setting_style_type)

        const categoryData = dropDownData?.categoryList?.find(
          (t: any) => t.id == parseInt(data?.data?.findProduct?.product_categories[0]?.id_category)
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
            if (data?.data?.findProduct?.size.indexOf(parseInt(t?.id)) >= 0) return t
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
            if (data?.data?.findProduct?.length.indexOf(parseInt(t?.id)) >= 0) return t;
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
            subCategoryList = categoryList?.filter((t: any) => parseInt(t.parent_id) === parseInt(value.id_category))
            subSubCategoryList = categoryList?.filter(
              (t: any) => parseInt(t.parent_id) === parseInt(value.id_sub_category)
            )
          } else {
            subCategoryList = categoryList?.filter((t: any) => parseInt(t.parent_id) === parseInt(value.id_category))
          }

          const data = {
            category: categoryList?.find((item: any) => item?.id === value.id_category),
            subCategory: categoryList?.find((item: any) => item?.id === value.id_sub_category),
            subSubCategory: categoryList?.find((item: any) => item?.id === value.id_sub_sub_category),
            categoryList: categoryList,
            subCategoryList: subCategoryList,
            subSubCategoryList: subSubCategoryList,
            id: value.id,
            isDeleted: 0
          }
          arrCategories.push(data)
        })

        setInputFields(arrCategories)
        setFinalInputVariant(data?.data?.findProduct?.PMO)

        //Gold Calculations

        let checkedValues = {}

        if (dropDownData?.metal_list?.filter((t: any) => t?.id === Number(goldToneId))?.length > 0) {
          if (data?.data?.findProduct?.PMO?.filter((t: any) => t?.id_metal === Number(goldToneId))?.length > 0) {
            checkedValues = {
              [goldToneId]: true
            }
          }
        }

        //Silver Metal

        if (dropDownData?.metal_list?.filter((t: any) => t?.id === Number(silverToneId))?.length > 0) {
          if (data?.data?.findProduct?.PMO?.filter((t: any) => t?.id_metal === Number(silverToneId))?.length > 0) {
            checkedValues = {
              ...checkedValues,
              [silverToneId]: true
            }
          }
        }

        //Platinum

        if (dropDownData?.metal_list?.filter((t: any) => t?.id === Number(platinumToneId))?.length > 0) {
          if (data?.data?.findProduct?.PMO?.filter((t: any) => t?.id_metal === Number(platinumToneId))?.length > 0) {
            checkedValues = {
              ...checkedValues,
              [platinumToneId]: true
            }
          }
        }

        setChecked(checkedValues)

        const center_diamond_product = data?.data?.findProduct?.PDO?.filter((value: any) => value?.id_type === 1)?.map((value: any) => {
          setCenterDiamondChecked(true)
          const diamondRate = dropDownData.diamond_master?.filter((t: any) =>
            t?.id_cuts == value?.rate?.id_cuts &&
            t?.id_clarity == value?.rate?.id_clarity &&
            t?.id_stone == value?.rate?.id_stone &&
            t?.id_shape == value?.rate?.id_shape &&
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
            stone: dropDownData?.stone?.find((item: any) => item?.id === value?.id_stone),
            Stone_type: value?.id_type,
            stone_weight: value?.weight,
            stone_cut: dropDownData?.stone_cut?.find((item: any) => item?.id === value?.id_cut),
            stone_color: dropDownData?.stone_color?.find((item: any) => item?.id === value?.id_color),
            stone_mm_size: dropDownData?.MM_Size?.find((item: any) => item?.id === value?.id_mm_size),
            stone_clarity: dropDownData?.stone_clarity?.find((item: any) => item?.id === value?.id_clarity),
            stone_shape: dropDownData?.stone_shape?.find((item: any) => item?.id === value?.id_shape),
            stone_count: value?.count,
            stone_setting: dropDownData?.setting_type_list?.find((item: any) => item?.id === value?.id_setting),
            rate: selectedRate,
            price: '',
            id: value.id,
            is_deleted: '0',
            shapeList: []
          }

          return data
        })

        if (center_diamond_product.length > 0) {
          setInputCenterDimandFields(center_diamond_product)
          setCenterDiamondAllData(center_diamond_product)
        }

        const side_diamond_product = data?.data?.findProduct?.PDO?.filter((value: any) => value?.id_type === 2)?.map((value: any) => {
          setSideDiamondChecked(true)
          const diamondRate = dropDownData?.diamond_master?.filter(
            (t: any) =>
              t?.id_cuts == diamondListData?.cutList?.find((item: any) => item?.id === value?.id_cut) &&
                t.id_clarity == value?.id_clarity &&
                t.id_stone == value?.id_stone &&
                t.id_shape == value?.id_shape &&
                t.id_mm_size == value?.id_mm_size &&
                t.id_color == value?.id_color &&
                value?.id_type === 1 ? t?.carat == value?.weight : t.min_carat_range <= value?.weight &&
              t.max_carat_range >= value?.weight
          )
          const selectedRate = diamondRate.length > 0 ? diamondRate?.map((t: any) => t.rate)[0] : ''
          const data = {
            diamondGroup: value?.id_diamond_group,
            stone: dropDownData?.stone?.find((item: any) => item?.id === value?.id_stone),
            Stone_type: value?.id_type,
            stone_weight: value?.weight,
            stone_cut: dropDownData?.stone_cut?.find((item: any) => item?.id === value?.id_cut),
            stone_color: dropDownData?.stone_color?.find((item: any) => item?.id === value?.id_color),
            stone_mm_size: dropDownData?.MM_Size?.find((item: any) => item?.id === value?.id_mm_size),
            stone_clarity: dropDownData?.stone_clarity?.find((item: any) => item?.id === value?.id_clarity),
            stone_shape: dropDownData?.stone_shape?.find((item: any) => item?.id === value?.id_shape),
            stone_count: value?.count,
            stone_setting: dropDownData?.setting_type_list?.find((item: any) => item?.id === value?.id_setting),
            rate: selectedRate,
            price: '',
            id: value.id,
            is_deleted: '0',
            shapeList: []
          }

          return data
        })

        if (side_diamond_product.length > 0) {
          setInputSideDimandFields(side_diamond_product)
          setSideDiamondAllData(side_diamond_product)
        }
        setDeleteMetalDetails(data?.data?.findProduct?.PMO)
        setContentLoader(true)
      } else {
        return toast.error(data?.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  const getAllDropDownData = async (productDetailId: string) => {

    try {
      const data = await ADD_PRODUCT_DROPDOWN_LIST_VARRIANT_PRODUCT();
      if (data?.code === 200 || data?.code === "200") {
        const categoryData = data?.data?.categoryList?.filter((t: any) => t.parent_id === null)
        setKeywordsList(data?.data?.keyWords)
        setCollectionList(data?.data?.collection)
        setbrandList(data?.data?.brands)
        inputFields?.map((value: any) => value.categoryList = categoryData)
        setCategorysList(data?.data?.categoryList)
        setSettingTypeList(data?.data?.setting_type_list)
        setItemLengthList(data?.data?.item_length)
        setItemSizeList(data?.data?.item_size)
        setMetalGroupList(data?.data?.metal_list)
        setDiamondGroupList(data?.data?.diamond_master)
        setMetalToneList(data?.data?.metal_tone?.filter((m: any) => parseInt(m?.id_metal) == goldToneId))
        setSilverToneList(data?.data?.metal_list?.filter((m: any) => parseInt(m?.id) == silverToneId))
        setPaltinumToneList(data?.data?.metal_list?.filter((m: any) => parseInt(m?.id) == platinumToneId))
        setStoneShapeList(data?.data?.stone_shape)
        setStoneList(data?.data?.stone)
        setStoneMMSize(data?.data?.MM_Size)
        setStoneColor(data?.data?.stone_color)
        setStoneClarity(data?.data?.stone_clarity)
        setStoneCuts(data?.data?.stone_cut)
        setMetalKaratList(data?.data?.metal_karat)
        setDiamondListData((prev) => ({
          ...prev,
          stoneList: data?.data?.stone,
          shapeList: data?.data?.stone_shape,
          cutList: data?.data?.stone_cut,
          clarityList: data?.data?.stone_clarity,
          colorList: data?.data?.stone_color,
          mmSizeList: data?.data?.MM_Size
        }))

        const goldRateFindData: any = data?.data?.metal_list?.find((value: any) => value.name === "gold" || value.name === "Gold")
        const goldRate = goldRateFindData ? goldRateFindData?.metal_rate : ''

        const dataGold = [...inputFieldGoldMetal]
        inputFieldGoldMetal?.map((value: any, index) => {

          dataGold[index].rate = goldRate
          dataGold[index].metal_tone = data?.data?.metal_tone

        })

        setInputFieldGoldMetal(dataGold)

        const silverRateFindData: any = data?.data?.metal_list?.find((value: any) => value.name === "silver" || value.name === "Silver")
        const silverRate = silverRateFindData ? silverRateFindData?.metal_rate : ''

        const platinumRateFindData: any = data?.data?.metal_list?.find((value: any) => value.name === "platinum" || value.name === "Platinum")
        const platinumRate = platinumRateFindData ? platinumRateFindData?.metal_rate : ''

        const dataDisplay = [...inputFieldSilverMetal]

        inputFieldSilverMetal?.map((value: any, index) => {

          dataDisplay[index].rate = silverRate
          dataDisplay[index].metal_tone = silverToneList

        })
        setInputFieldSilverMetal(dataDisplay)

        const dataPlatinum = [...inputFieldPlatinumMetal]
        inputFieldPlatinumMetal?.map((value: any, index) => {

          dataPlatinum[index].rate = platinumRate
          dataPlatinum[index].metal_tone = paltinumToneList

        })
        setInputFieldPlatinumMetal(dataPlatinum)

        if (productDetailId && productDetailId != undefined) {
          getByIdProductData(data?.data, productDetailId)
        }

      } else {

        return toast.error(data?.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  // ---- SKU LIST API ---- //
  const dropDownApi = async () => {
    try {
      const data = await PRODUCT_SKU_LIST_PRODUCT_VARRIANT()
      if (data?.code === 200 || data?.code === '200') {
        setSkuList(data?.data)

      } else {
        return toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }

  useEffect(() => {
    dropDownApi()
  }, [])

  useEffect(() => {
    const combined = [
      ...inputFieldGoldMetal,
      ...inputFieldPlatinumMetal,
      ...inputFieldSilverMetal
    ];

    const uniqueMap = new Map();

    const filteredItems = combined?.filter((item: any) => {
      const key = `${item?.id_size || item?.id_length}_${item?.metal}_${item?.karat}_${item?.metal_tone?.id}`;

      if (uniqueMap.has(key)) return false;
      uniqueMap.set(key, true);

      if (item?.id === 0) {
        return item?.metal_weight !== null && item?.metal_weight !== '' && item?.retail_price !== null && item?.retail_price !== "";
      }

      return true;
    });

    if (filteredItems.length > 0) {
      const processedItems = filteredItems.map((item) => ({
        ...item,
        is_deleted: item?.is_deleted === "1" ? item?.is_deleted :
          item?.id !== 0 && (item?.metal_weight === null || item?.metal_weight === '')
            ? '1'
            : '0'
      }));

      const hasMetalWeight = processedItems.some(item =>
        item?.metal_weight !== null && item?.metal_weight !== ''
      );


      if (!hasMetalWeight) {
        const defaultData: any = {
          id: 0,
          id_size: null,
          id_length: null,
          id_metal: null,
          id_karat: null,
          metal: null,
          karat: null,
          size: null,
          length: null,
          metal_tone: null,
          id_metal_tone: null,
          quantity: quntityValue || null,
          metal_weight: null,
          side_dia_weight: null,
          side_dia_count: null,
          retail_price: retailPriceValue || null,
          compare_price: comparePriceValue || null,
          is_deleted: '0'
        };

        processedItems.push(defaultData);
      }

      setFinalVariantArrayData(processedItems);
}
  }, [inputFieldGoldMetal, inputFieldPlatinumMetal, inputFieldSilverMetal, quntityValue, retailPriceValue, comparePriceValue]);

  const addProductDetails = async () => {
    const diamondData = inputFieldsDiamond?.find((value: any) => value)
    if ((variantChecked == false && (!retailPriceValue || retailPriceValue == ""))) {
      toast.error("Please enter retail price")
    } else if (diamondData && diamondData?.Stone_type === 1) {
      const filterData = inputFieldsDiamond?.filter((value: any) => value?.Stone_type === 1).length
      if (filterData > 1) {
        toast.error("you can only enter the center diamond detail once per product")
      }
      else if ((diamondData?.stone_count === 0 || diamondData?.stone_count === '') && (diamondData?.Stone_weight === 0 || diamondData?.Stone_weight === '')) {
        toast.error("Please enter stone weight & stone count in diamond detail")
      } else if ((diamondData?.Stone_weight === 0) || (diamondData?.Stone_weight === '')) {
        toast.error("Please enter stone weight in diamond detail")
      } else if ((diamondData?.stone_count == 0) || (diamondData?.stone_count === '')) {
        toast.error("Please enter stone count in diamond detail")
      } else if (diamondData?.stone_count && diamondData?.Stone_weight) {
        setLoader(true)
        try {
          const payload1 = {
            "meta_title": seoData?.title,
            "meta_description": seoData?.description,
            "meta_tag": JSON.stringify(seoData?.keywords),
            "id_product": 0,
            "title": productName,
            "sku": productSKU,
            "certificate": certification,
            "additional_detail": additionalEditerData,
            "Short_Description": productSortDes,
            "long_description": editerData,
            "tag": keyword?.map((id) => id.id)[0] != null ? keyword?.map((id) => id.id) : null,
            "gender": gender?.map((id) => id.id)[0] == null ? false : gender?.map((id) => id.id),
            "id_brand": brandType ? brandType : null,
            "discount_type": discountType ? discountType : null,
            "discount_value": discountValue ? discountValue : null,
            "collection": collectionName?.map((id) => id.id)[0] != null ? collectionName?.map((id) => id.id) : [],
            product_categories: inputFields?.map((value: any) => {
              let data = {}
              if (value.subCategory != null && value.subSubCategory != null) {
                data = {
                  id: value?.id,
                  id_category: value?.category?.id,
                  id_sub_category: value.subCategory?.id,
                  id_sub_sub_category: value.subSubCategory?.id
                }
              } else if (value.subCategory == null) {
                data = {
                  id: value.id,
                  id_category: value?.category?.id
                }
              } else {
                if (value.subSubCategory == null) {
                  data = {
                    id: value.id,
                    id_category: value?.category?.id,
                    id_sub_category: value?.subCategory?.id
                  }
                }
              }

              return data
            }),
            "finding_charge": findingCharge ? findingCharge : 0,
            "other_charge": otherCharge ? otherCharge : 0
          }

          let payload = {}
          payload = {
            "is_quantity_track": quntityTrackChecked,
            "quantity": quntityValue && quntityValue != "" ? quntityValue : null,
            "retail_price": retailPriceValue && retailPriceValue != "" ? retailPriceValue : null,
            "compare_price": comparePriceValue && comparePriceValue != "" ? comparePriceValue : null,
            "settingStyleType": settingType?.map((id) => id.id)[0] == null ? false : settingType?.map((id) => id.id),
            "size": itemSize?.map((value) => value.id)[0] == null ? [] : itemSize?.map((value) => value.id),
            "product_type": Product_type.Two,
            "length": itemLength?.map((value) => value.id)[0] == null ? [] : itemLength?.map((value) => value.id),
            "product_metal_options": variantChecked === true ?
              finalVariantArrayData && finalVariantArrayData?.length > 0 ?
                finalVariantArrayData?.map((value: any) => {
                  const data: any = {
                    "id": value?.id,
                    "id_size": value?.id_size && value?.id_size != "" ? value?.id_size : null,
                    "id_length": value?.id_length && value?.id_length != "" ? value?.id_length : null,
                    "id_metal": value?.id_metal && value?.id_metal != "" ? value?.id_metal : null,
                    "id_karat": value?.id_karat && value?.id_karat != "" ? value?.id_karat : null,
                    "quantity": value?.quantity && value?.quantity != "" ? value?.quantity : null,
                    "side_dia_weight": value?.side_dia_weight && value?.side_dia_weight != "" ? value?.side_dia_weight : null,
                    "side_dia_count": value?.side_dia_count && value?.side_dia_count != "" ? value?.side_dia_count : null,
                    "id_metal_tone": value?.id_metal_tone && value?.id_metal_tone != "" ? value?.id_metal_tone : null,
                    "metal_weight": value?.metal_weight && value?.metal_weight != "" ? value?.metal_weight : null,
                    "retail_price": value?.retail_price && value?.retail_price != "" ? value?.retail_price : null,
                    "compare_price": value?.compare_price && value?.compare_price != "" ? value?.compare_price : null,
                    "is_deleted": "0"
                  }

                  return data
                }) :
                [
                  {
                    "id": 0,
                    "id_size": null,
                    "id_length": null,
                    "id_metal": null,
                    "id_karat": null,
                    "quantity": quntityValue && quntityValue != "" ? quntityValue : null,
                    "side_dia_weight": null,
                    "side_dia_count": null,
                    "id_metal_tone": null,
                    "metal_weight": metalWeightValue ? metalWeightValue : null,
                    "retail_price": retailPriceValue && retailPriceValue != "" ? retailPriceValue : null,
                    "compare_price": comparePriceValue && comparePriceValue != "" ? comparePriceValue : null,
                    "is_deleted": "0"
                  }
                ]
              : [
                {
                  "id": 0,
                  "id_size": null,
                  "id_length": null,
                  "id_metal": null,
                  "id_karat": null,
                  "quantity": quntityValue && quntityValue != "" ? quntityValue : null,
                  "side_dia_weight": null,
                  "side_dia_count": null,
                  "id_metal_tone": null,
                  "metal_weight": metalWeightValue ? metalWeightValue : null,
                  "retail_price": retailPriceValue && retailPriceValue != "" ? retailPriceValue : null,
                  "compare_price": comparePriceValue && comparePriceValue != "" ? comparePriceValue : null,
                  "is_deleted": "0"
                }
              ],

            "product_diamond_options": [
              ...(sideDiamondChecked ? inputSideDimandFields?.map((value: any) => ({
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
                is_deleted: value?.is_deleted
              })) : []),
              ...(centerDiamondChecked ? inputCenterDimandFields?.map((value: any) => ({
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
                is_deleted: value?.is_deleted
              })) : [])
            ],

          }

          const finalPayload = {
            ...payload1, ...payload
          }

          const data = await EDIT_VARIANT_PRODUCT_DETAILS(finalPayload);
          if (data?.code === 200 || data?.code === "200") {
            toast.success(data?.message)
            Router.push({ pathname: "/product/all-products" })
          } else {
            toast.error(data?.data?.data[0]?.msg || data?.data?.message)
          }

        }
        catch (e: any) {
          toast.error(e.data?.message);
        }

        setLoader(false)

        return false;
      }
    } else {
      setLoader(true)
      try {
        const payload1 = {
          "meta_title": seoData?.title,
          "meta_description": seoData?.description,
          "meta_tag": JSON.stringify(seoData?.keywords),
          "id_product": 0,
          "title": productName,
          "sku": productSKU,
          "certificate": certification,
          "additional_detail": additionalEditerData,
          "Short_Description": productSortDes,
          "long_description": editerData,
          "tag": keyword?.map((id) => id.id)[0] != null ? keyword?.map((id) => id.id) : null,
          "gender": gender?.map((id) => id.id)[0] == null ? false : gender?.map((id) => id.id),
          "id_brand": brandType ? brandType : null,
          "discount_type": discountType ? discountType : null,
          "discount_value": discountValue ? discountValue : null,
          "collection": collectionName?.map((id) => id.id)[0] != null ? collectionName?.map((id) => id.id) : [],
          product_categories: inputFields?.map((value: any) => {
            let data = {}
            if (value.subCategory != null && value.subSubCategory != null) {
              data = {
                id: value?.id,
                id_category: value?.category?.id,
                id_sub_category: value.subCategory?.id,
                id_sub_sub_category: value.subSubCategory?.id
              }
            } else if (value.subCategory == null) {
              data = {
                id: value.id,
                id_category: value?.category?.id
              }
            } else {
              if (value.subSubCategory == null) {
                data = {
                  id: value.id,
                  id_category: value?.category?.id,
                  id_sub_category: value?.subCategory?.id
                }
              }
            }

            return data
          }),
          "finding_charge": findingCharge ? findingCharge : 0,
          "other_charge": otherCharge ? otherCharge : 0
        }

        let payload = {}
        payload = {
          "is_quantity_track": quntityTrackChecked,
          "quantity": quntityValue && quntityValue != "" ? quntityValue : null,
          "retail_price": retailPriceValue && retailPriceValue != "" ? retailPriceValue : null,
          "compare_price": comparePriceValue && comparePriceValue != "" ? comparePriceValue : null,
          "settingStyleType": settingType?.map((id) => id.id)[0] == null ? false : settingType?.map((id) => id.id),
          "size": itemSize?.map((value) => value.id)[0] == null ? [] : itemSize?.map((value) => value.id),
          "product_type": Product_type.Two,
          "length": itemLength?.map((value) => value.id)[0] == null ? [] : itemLength?.map((value) => value.id),
          "product_metal_options": variantChecked === true ?
            finalVariantArrayData && finalVariantArrayData?.length > 0 ?
              finalVariantArrayData?.map((value: any) => {
                const data: any = {
                  "id": value?.id,
                  "id_size": value?.id_size && value?.id_size != "" ? value?.id_size : null,
                  "id_length": value?.id_length && value?.id_length != "" ? value?.id_length : null,
                  "id_metal": value?.id_metal && value?.id_metal != "" ? value?.id_metal : null,
                  "id_karat": value?.id_karat && value?.id_karat != "" ? value?.id_karat : null,
                  "quantity": value?.quantity && value?.quantity != "" ? value?.quantity : null,
                  "side_dia_weight": value?.side_dia_weight && value?.side_dia_weight != "" ? value?.side_dia_weight : null,
                  "side_dia_count": value?.side_dia_count && value?.side_dia_count != "" ? value?.side_dia_count : null,
                  "id_metal_tone": value?.id_metal_tone && value?.id_metal_tone != "" ? value?.id_metal_tone : null,
                  "metal_weight": value?.metal_weight && value?.metal_weight != "" ? value?.metal_weight : null,
                  "retail_price": value?.retail_price && value?.retail_price != "" ? value?.retail_price : null,
                  "compare_price": value?.compare_price && value?.compare_price != "" ? value?.compare_price : null,
                  "is_deleted": "0"
                }

                return data
              }) :
              [
                {
                  "id": 0,
                  "id_size": null,
                  "id_length": null,
                  "id_metal": null,
                  "id_karat": null,
                  "quantity": quntityValue && quntityValue != "" ? quntityValue : null,
                  "side_dia_weight": null,
                  "side_dia_count": null,
                  "id_metal_tone": null,
                  "metal_weight": metalWeightValue ? metalWeightValue : null,
                  "retail_price": retailPriceValue && retailPriceValue != "" ? retailPriceValue : null,
                  "compare_price": comparePriceValue && comparePriceValue != "" ? comparePriceValue : null,
                  "is_deleted": "0"
                }
              ]
            : [
              {
                "id": 0,
                "id_size": null,
                "id_length": null,
                "id_metal": null,
                "id_karat": null,
                "quantity": quntityValue && quntityValue != "" ? quntityValue : null,
                "side_dia_weight": null,
                "side_dia_count": null,
                "id_metal_tone": null,
                "metal_weight": metalWeightValue ? metalWeightValue : null,
                "retail_price": retailPriceValue && retailPriceValue != "" ? retailPriceValue : null,
                "compare_price": comparePriceValue && comparePriceValue != "" ? comparePriceValue : null,
                "is_deleted": "0"
              }
            ],

          "product_diamond_options": [
            ...(sideDiamondChecked ? inputSideDimandFields?.map((value: any) => ({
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
              is_deleted: value?.is_deleted
            })) : []),
            ...(centerDiamondChecked ? inputCenterDimandFields?.map((value: any) => ({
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
              is_deleted: value?.is_deleted
            })) : [])
          ],

        }

        const finalPayload = {
          ...payload1, ...payload
        }

        const data = await EDIT_VARIANT_PRODUCT_DETAILS(finalPayload);
        if (data?.code === 200 || data?.code === "200") {
          toast.success(data?.message)
          Router.push({ pathname: "/product/all-products" })
        } else {
          toast.error(data?.data?.data[0]?.msg || data?.data?.message)
        }

      }
      catch (e: any) {
        toast.error(e.data?.message);
      }

      setLoader(false)

      return false;
    }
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
          is_deleted: value?.is_deleted
        }));
    };

    const diamondData = inputFieldsDiamond?.find((value: any) => value)
    if (diamondData && diamondData?.Stone_type === 1) {
      const filterData = inputFieldsDiamond?.filter((value: any) => value?.Stone_type === 1 && value?.is_deleted == '0').length
      if (filterData > 1) {
        toast.error("you can only enter the center diamond detail once per product")
      }
      else if ((diamondData?.stone_count === 0 || diamondData?.stone_count === '') && (diamondData?.Stone_weight === 0 || diamondData?.Stone_weight === '') && (diamondData?.stone_count === null || diamondData?.stone_count === null)) {
        toast.error("Please enter stone weight & stone count in diamond detail")
      } else if ((diamondData?.Stone_weight === 0) || (diamondData?.Stone_weight === '') || (diamondData?.Stone_weight === null)) {
        toast.error("Please enter stone weight in diamond detail")
      } else if ((diamondData?.stone_count == 0) || (diamondData?.stone_count === '') || (diamondData?.stone_count === '')) {
        toast.error("Please enter stone count in diamond detail")
      } else if (diamondData?.stone_count && diamondData?.Stone_weight) {
        // setLoader(true)
        try {
          const metalDataDetail: any[] = inputFieldVariant?.map((value: any) => {
            if (variantChecked === true) {
              if (value.id !== 0 && ((value.metal_weight === '' || value.metal_weight === null) || (value.retail_price === '' || value.retail_price === null))) {
                const data = {
                  "id": value?.id,
                  "id_size": value?.id_size ? value?.id_size : null,
                  "id_length": value?.id_length ? value?.id_length : null,
                  "id_metal": value?.id_metal ? value?.id_metal : null,
                  "id_karat": value?.id_karat ? value?.id_karat : null,
                  "quantity": value?.quantity && value?.quantity != "" ? value?.quantity : null,
                  "side_dia_weight": value?.side_dia_weight ? value?.side_dia_weight : null,
                  "side_dia_count": value?.side_dia_count ? value?.side_dia_count : null,
                  "id_metal_tone": value?.id_metal_tone ? value?.id_metal_tone : null,
                  "metal_weight": value?.metal_weight,
                  "retail_price": value?.retail_price && value?.retail_price != "" ? value?.retail_price : null,
                  "compare_price": value?.compare_price && value?.compare_price != "" ? value?.compare_price : null,
                  "is_deleted": "1"
                }

                return data
              } else if (value.id === 0 && (value.metal_weight != null && value.metal_weight != '') && (value.retail_price != null && value.retail_price != '')) {
                const data = {
                  "id": value?.id,
                  "id_size": value?.id_size ? value?.id_size : null,
                  "id_length": value?.id_length ? value?.id_length : null,
                  "id_metal": value?.id_metal ? value?.id_metal : null,
                  "id_karat": value?.id_karat ? value?.id_karat : null,
                  "quantity": value?.quantity && value?.quantity != "" ? value?.quantity : null,
                  "side_dia_weight": value?.side_dia_weight ? value?.side_dia_weight : null,
                  "side_dia_count": value?.side_dia_count ? value?.side_dia_count : null,
                  "id_metal_tone": value?.id_metal_tone ? value?.id_metal_tone : null,
                  "metal_weight": value?.metal_weight ? value?.metal_weight : null,
                  "retail_price": value?.retail_price && value?.retail_price != "" ? value?.retail_price : null,
                  "compare_price": value?.compare_price && value?.compare_price != "" ? value?.compare_price : null,
                  "is_deleted": "0"
                }

                return data
              } else if (value.id !== 0 && (value.metal_weight !== '' || value.metal_weight !== null) || (value.retail_price !== '' || value.retail_price !== null)) {
                const data = {
                  "id": value?.id,
                  "id_size": value?.id_size ? value?.id_size : null,
                  "id_length": value?.id_length ? value?.id_length : null,
                  "id_metal": value?.id_metal ? value?.id_metal : null,
                  "id_karat": value?.id_karat ? value?.id_karat : null,
                  "quantity": value?.quantity && value?.quantity != "" ? value?.quantity : null,
                  "side_dia_weight": value?.side_dia_weight ? value?.side_dia_weight : null,
                  "side_dia_count": value?.side_dia_count ? value?.side_dia_count : null,
                  "id_metal_tone": value?.id_metal_tone ? value?.id_metal_tone : null,
                  "metal_weight": value?.metal_weight ? value?.metal_weight : null,
                  "retail_price": value?.retail_price && value?.retail_price != "" ? value?.retail_price : null,
                  "compare_price": value?.compare_price && value?.compare_price != "" ? value?.compare_price : null,
                  "is_deleted": "0"
                }

                return data
              }
            }
          })
          if (withOutvariant?.length === 1 && withOutvariant[0].id !== 0) {
            metalDataDetail.push({ ...withOutvariant[0], retail_price: retailPriceValue, compare_price: comparePriceValue, is_deleted: "1" })
          }
          const payload1 = {
            "id_product": productId,
            "title": productName,
            "sku": productSKU,
            "certificate": certification,
            "additional_detail": additionalEditerData,
            "Short_Description": productSortDes,
            "long_description": editerData,
            "tag": keyword?.map((id) => id.id)[0] != null ? keyword?.map((id) => id.id) : null,
            "gender": gender?.map((id) => id.id)[0] == null ? false : gender?.map((id) => id.id),
            "id_brand": brandType ? brandType : null,
            "discount_type": discountType,
            "discount_value": discountValue,
            "collection": collectionName?.map((id) => id.id)[0] != null ? collectionName?.map((id) => id.id) : [],
            product_categories: inputFields?.map((value: any) => {
              let data = {}
              if (value.subCategory != null && value.subSubCategory != null) {
                data = {
                  id: value?.id,
                  id_category: value?.category?.id,
                  id_sub_category: value.subCategory?.id,
                  id_sub_sub_category: value.subSubCategory?.id
                }
              } else if (value.subCategory == null) {
                data = {
                  id: value.id,
                  id_category: value?.category?.id
                }
              } else {
                if (value.subSubCategory == null) {
                  data = {
                    id: value.id,
                    id_category: value?.category?.id,
                    id_sub_category: value?.subCategory?.id
                  }
                }
              }

              return data
            }),
            "finding_charge": findingCharge ? findingCharge : 0,
            "other_charge": otherCharge ? otherCharge : 0
          }

          let payload = {}

          payload = {
            "meta_title": seoData?.title,
            "meta_description": seoData?.description,
            "meta_tag": JSON.stringify(seoData?.keywords),
            "is_quantity_track": quntityTrackChecked,
            "quantity": quntityValue && quntityValue != "" ? quntityValue : null,
            "retail_price": retailPriceValue,
            "compare_price": comparePriceValue,
            "settingStyleType": settingType?.map((id) => id.id)[0] == null ? false : settingType?.map((id) => id.id),
            "size": itemSize?.map((value) => value.id)[0] == null ? [] : itemSize?.map((value) => value.id),
            "product_type": Product_type.Two,
            "length": itemLength?.map((value) => value.id)[0] == null ? [] : itemLength?.map((value) => value.id),
            "product_metal_options":
              variantChecked === true
                ? [
                  ...finalVariantArrayData.map((value: any) => {
                    const isDeletedInOld = deleteMetalDetails?.some(
                      (d: any) => d?.id === value?.id
                    );

                    const shouldMarkDeleted =
                      finalVariantArrayData.length > 0 &&
                      value?.id_metal === 0 &&
                      isDeletedInOld;

                    return {
                      id: value?.id,
                      "id_size": value?.id_size && value?.id_size != "" ? value?.id_size : null,
                      "id_length": value?.id_length && value?.id_length != "" ? value?.id_length : null,
                      "id_metal": value?.id_metal && value?.id_metal != "" ? value?.id_metal : null,
                      "id_karat": value?.id_karat && value?.id_karat != "" ? value?.id_karat : null,
                      "quantity": value?.quantity && value?.quantity != "" ? value?.quantity : null,
                      "side_dia_weight": value?.side_dia_weight && value?.side_dia_weight != "" ? value?.side_dia_weight : null,
                      "side_dia_count": value?.side_dia_count && value?.side_dia_count != "" ? value?.side_dia_count : null,
                      "id_metal_tone": value?.id_metal_tone && value?.id_metal_tone != "" ? value?.id_metal_tone : null,
                      "metal_weight": value?.metal_weight && value?.metal_weight != "" ? value?.metal_weight : null,
                      "retail_price": value?.retail_price && value?.retail_price != "" ? value?.retail_price : null,
                      "compare_price": value?.compare_price && value?.compare_price != "" ? value?.compare_price : null,
                      is_deleted: shouldMarkDeleted
                        ? "1"
                        : value?.is_deleted ?? "0"
                    };
                  }),

                  ...deleteMetalDetails
                    ?.filter(
                      (deleted: any) =>
                        !finalVariantArrayData.some((active: any) => active?.id === deleted?.id)
                    )
                    .map((value: any) => ({
                      id: value?.id,
                      id_size: value?.id_size ?? null,
                      id_length: value?.id_length ?? null,
                      id_metal: value?.id_metal ?? null,
                      id_karat: value?.id_karat ?? null,
                      quantity: quntityValue ? Number(quntityValue) : value?.quantity !== "" ? value?.quantity : null,
                      side_dia_weight: value?.side_dia_weight ?? null,
                      side_dia_count: value?.side_dia_count ?? null,
                      id_metal_tone: value?.id_metal_tone && value?.id_metal_tone != "" ? value?.id_metal_tone : null,
                      metal_weight: value?.metal_weight ?? null,
                      retail_price: retailPriceValue ?  Number(retailPriceValue) :  value?.retail_price !== "" ? value?.retail_price : null,
                    compare_price: comparePriceValue ? Number(comparePriceValue) : value?.compare_price !== "" ? value?.compare_price : null,
                      is_deleted: finalVariantArrayData.length === 0 ? '0' : "1"
                    }))
                ]
                : [
                  {
                    id: 0,
                    id_size: null,
                    id_length: null,
                    id_metal: null,
                    id_karat: null,
                    quantity: quntityValue || null,
                    side_dia_weight: null,
                    side_dia_count: null,
                    id_metal_tone: null,
                    metal_weight: metalWeightValue ?? null,
                    retail_price: retailPriceValue || null,
                    compare_price: comparePriceValue || null,
                    is_deleted: "0"
                  }
                ],

            'product_diamond_options': [
              ...cleanDiamondData(inputSideDimandFields),
              ...(cleanDiamondData(inputCenterDimandFields))
            ],

          }

          const finalPayload = {
            ...payload1, ...payload
          }

          const data = await EDIT_VARIANT_PRODUCT_DETAILS(finalPayload);
          if (data?.code === 200 || data?.code === "200") {
            toast.success(data?.message)
            Router.push({ pathname: "/product/all-products" })
          } else {
            toast.error(data?.data?.data[0]?.msg || data?.data?.message)
          }

        }
        catch (e: any) {
          toast.error(e.data?.message);
        }

        setLoader(false)

        return false;
      }
    } else {
      // setLoader(true)
      try {
        const metalDataDetail: any[] = inputFieldVariant?.map((value: any) => {
          if (variantChecked === true) {
            if (value.id !== 0 && ((value.metal_weight === '' || value.metal_weight === null) || (value.retail_price === '' || value.retail_price === null))) {
              const data = {
                "id": value?.id,
                "id_size": value?.id_size ? value?.id_size : null,
                "id_length": value?.id_length ? value?.id_length : null,
                "id_metal": value?.id_metal ? value?.id_metal : null,
                "id_karat": value?.id_karat ? value?.id_karat : null,
                "quantity": value?.quantity && value?.quantity != "" ? value?.quantity : null,
                "side_dia_weight": value?.side_dia_weight ? value?.side_dia_weight : null,
                "side_dia_count": value?.side_dia_count ? value?.side_dia_count : null,
                "id_metal_tone": value?.id_metal_tone ? value?.id_metal_tone : null,
                "metal_weight": value?.metal_weight,
                "retail_price": value?.retail_price && value?.retail_price != "" ? value?.retail_price : null,
                "compare_price": value?.compare_price && value?.compare_price != "" ? value?.compare_price : null,
                "is_deleted": "1"
              }

              return data
            } else if (value.id === 0 && (value.metal_weight != null && value.metal_weight != '') && (value.retail_price != null && value.retail_price != '')) {
              const data = {
                "id": value?.id,
                "id_size": value?.id_size ? value?.id_size : null,
                "id_length": value?.id_length ? value?.id_length : null,
                "id_metal": value?.id_metal ? value?.id_metal : null,
                "id_karat": value?.id_karat ? value?.id_karat : null,
                "quantity": value?.quantity && value?.quantity != "" ? value?.quantity : null,
                "side_dia_weight": value?.side_dia_weight ? value?.side_dia_weight : null,
                "side_dia_count": value?.side_dia_count ? value?.side_dia_count : null,
                "id_metal_tone": value?.id_metal_tone ? value?.id_metal_tone : null,
                "metal_weight": value?.metal_weight ? value?.metal_weight : null,
                "retail_price": value?.retail_price && value?.retail_price != "" ? value?.retail_price : null,
                "compare_price": value?.compare_price && value?.compare_price != "" ? value?.compare_price : null,
                "is_deleted": "0"
              }

              return data
            } else if (value.id !== 0 && (value.metal_weight !== '' || value.metal_weight !== null) || (value.retail_price !== '' || value.retail_price !== null)) {
              const data = {
                "id": value?.id,
                "id_size": value?.id_size ? value?.id_size : null,
                "id_length": value?.id_length ? value?.id_length : null,
                "id_metal": value?.id_metal ? value?.id_metal : null,
                "id_karat": value?.id_karat ? value?.id_karat : null,
                "quantity": value?.quantity && value?.quantity != "" ? value?.quantity : null,
                "side_dia_weight": value?.side_dia_weight ? value?.side_dia_weight : null,
                "side_dia_count": value?.side_dia_count ? value?.side_dia_count : null,
                "id_metal_tone": value?.id_metal_tone ? value?.id_metal_tone : null,
                "metal_weight": value?.metal_weight ? value?.metal_weight : null,
                "retail_price": value?.retail_price && value?.retail_price != "" ? value?.retail_price : null,
                "compare_price": value?.compare_price && value?.compare_price != "" ? value?.compare_price : null,
                "is_deleted": value?.id === 0 ? "0" : "1"
              }

              return data
            }
          }
        })
        if (withOutvariant && withOutvariant.length === 1 && withOutvariant[0].id != 0) {
          metalDataDetail.push({ ...withOutvariant[0], is_deleted: "1" })
        }
        const payload1 = {
          "meta_title": seoData?.title,
          "meta_description": seoData?.description,
          "meta_tag": JSON.stringify(seoData?.keywords),
          "id_product": productId,
          "title": productName,
          "sku": productSKU,
          "Short_Description": productSortDes,
          "certificate": certification,
          "additional_detail": additionalEditerData,
          "long_description": editerData,
          "tag": keyword?.map((id) => id.id)[0] != null ? keyword?.map((id) => id.id) : null,
          "gender": gender?.map((id) => id.id)[0] == null ? false : gender?.map((id) => id.id),
          "id_brand": brandType ? brandType : null,
          "discount_type": discountType,
          "discount_value": discountValue,
          "collection": collectionName?.map((id) => id.id)[0] != null ? collectionName?.map((id) => id.id) : [],
          product_categories: inputFields?.map((value: any) => {
            let data = {}
            if (value.subCategory != null && value.subSubCategory != null) {
              data = {
                id: value?.id,
                id_category: value?.category?.id,
                id_sub_category: value.subCategory?.id,
                id_sub_sub_category: value.subSubCategory?.id
              }
            } else if (value.subCategory == null) {
              data = {
                id: value.id,
                id_category: value?.category?.id
              }
            } else {
              if (value.subSubCategory == null) {
                data = {
                  id: value.id,
                  id_category: value?.category?.id,
                  id_sub_category: value?.subCategory?.id
                }
              }
            }

            return data
          }),
          "finding_charge": findingCharge ? findingCharge : 0,
          "other_charge": otherCharge ? otherCharge : 0
        }

        let payload = {}

        payload = {
          "is_quantity_track": quntityTrackChecked,
          "quantity": quntityValue && quntityValue != "" ? quntityValue : null,
          "retail_price": retailPriceValue && retailPriceValue != "" ? retailPriceValue : null,
          "compare_price": comparePriceValue && comparePriceValue != "" ? comparePriceValue : null,
          "settingStyleType": settingType?.map((id) => id.id)[0] == null ? false : settingType?.map((id) => id.id),
          "size": itemSize?.map((value) => value.id)[0] == null ? [] : itemSize?.map((value) => value.id),
          "product_type": Product_type.Two,
          "length": itemLength?.map((value) => value.id)[0] == null ? [] : itemLength?.map((value) => value.id),
          "product_metal_options":
            variantChecked === true
              ? [
                ...finalVariantArrayData.map((value: any) => {
                  const isDeletedInOld = deleteMetalDetails?.some(
                    (d: any) => d?.id === value?.id
                  );

                  const shouldMarkDeleted =
                    finalVariantArrayData.length > 0 &&
                    value?.id_metal === 0 &&
                    isDeletedInOld;

                  return {
                    "id": value?.id,
                    "id_size": value?.id_size && value?.id_size != "" ? value?.id_size : null,
                    "id_length": value?.id_length && value?.id_length != "" ? value?.id_length : null,
                    "id_metal": value?.id_metal && value?.id_metal != "" ? value?.id_metal : null,
                    "id_karat": value?.id_karat && value?.id_karat != "" ? value?.id_karat : null,
                    "quantity": value?.quantity && value?.quantity != "" ? value?.quantity : null,
                    "side_dia_weight": value?.side_dia_weight && value?.side_dia_weight != "" ? value?.side_dia_weight : null,
                    "side_dia_count": value?.side_dia_count && value?.side_dia_count != "" ? value?.side_dia_count : null,
                    "id_metal_tone": value?.id_metal_tone && value?.id_metal_tone != "" ? value?.id_metal_tone : null,
                    "metal_weight": value?.metal_weight && value?.metal_weight != "" ? value?.metal_weight : null,
                    "retail_price": value?.retail_price && value?.retail_price != "" ? value?.retail_price : null,
                    "compare_price": value?.compare_price && value?.compare_price != "" ? value?.compare_price : null,
                    "is_deleted": shouldMarkDeleted
                      ? "1"
                      : value?.is_deleted ?? "0"
                  };
                }),

                ...deleteMetalDetails
                  ?.filter(
                    (deleted: any) =>
                      !finalVariantArrayData.some((active: any) => active?.id === deleted?.id)
                  )
                  .map((value: any) => ({
                    id: value?.id,
                    id_size: value?.id_size ?? null,
                    id_length: value?.id_length ?? null,
                    id_metal: value?.id_metal ?? null,
                    id_karat: value?.id_karat ?? null,
                    quantity: quntityValue ? Number(quntityValue) : value?.quantity !== "" ? value?.quantity : null,
                    side_dia_weight: value?.side_dia_weight ?? null,
                    side_dia_count: value?.side_dia_count ?? null,
                    id_metal_tone: value?.id_metal_tone && value?.id_metal_tone != "" ? value?.id_metal_tone : null,
                    metal_weight: value?.metal_weight ?? null,
                    retail_price: retailPriceValue ?  Number(retailPriceValue) :  value?.retail_price !== "" ? value?.retail_price : null,
                    compare_price: comparePriceValue ? Number(comparePriceValue) : value?.compare_price !== "" ? value?.compare_price : null,
                    is_deleted: finalVariantArrayData.length === 0 ? '0' : "1"
                  }))
              ]
              : [
                {
                  id: 0,
                  id_size: null,
                  id_length: null,
                  id_metal: null,
                  id_karat: null,
                  quantity: quntityValue || null,
                  side_dia_weight: null,
                  side_dia_count: null,
                  id_metal_tone: null,
                  metal_weight: metalWeightValue ?? null,
                  retail_price: retailPriceValue || null,
                  compare_price: comparePriceValue || null,
                  is_deleted: "0"
                }
              ],

          'product_diamond_options': [
            ...cleanDiamondData(inputSideDimandFields),
            ...(cleanDiamondData(inputCenterDimandFields))
          ],

        }

        const finalPayload = {
          ...payload1, ...payload
        }

        const data = await EDIT_VARIANT_PRODUCT_DETAILS(finalPayload);
        if (data?.code === 200 || data?.code === "200") {
          toast.success(data?.message)
          Router.push({ pathname: "/product/all-products" })
        } else {
          toast.error(data?.data?.data[0]?.msg || data?.data?.message)
        }

      }
      catch (e: any) {
        toast.error(e.data?.message);
      }
      setLoader(false)

      return false;
    }
  }

  // **************** Validate Center Diamond Fields **************** //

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
        // Keep index alignment without showing error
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

    // Check that all error arrays contain only empty strings
    return Object.values(sideErrors).every((arr: any) =>
      arr.every((err: any) => !err)
    );
  };

  // **************** Validate Side Diamond Fields **************** //

  const validateSideDiamondFields = () => {
    const sideErrors: any = {
      stone: [],
      stone_shape: [],
    };

    inputSideDimandFields?.forEach((item: any, index: number) => {
      if (item?.is_deleted === "0" || item?.is_deleted === 0) {
        sideErrors.stone[index] = !item?.stone ? "Stone is required" : "";
        sideErrors.stone_shape[index] = !item?.stone_shape ? "Shape is required" : "";
      } else {
        sideErrors.stone[index] = "";
        sideErrors.stone_shape[index] = "";
      }
    });

    setError((prev: any) => ({
      ...prev,
      sideDiamond: sideErrors
    }));

    return Object?.values(sideErrors)?.every((arr: any) =>
      arr?.every((err: any) => !err)
    );
  };

  // **************** Scroll Function **************** //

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

    const isQuantityInvalid = quntityTrackChecked && (!quntityValue || Number(quntityValue) <= 0);
    if (isQuantityInvalid && formErrorData?.errors?.quantity) {
      const element = findElementByContent('Quantity');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });

        return;
      }
    }

    if (!retailPriceValue && formErrorData?.errors?.retailPrice) {
      const element = findElementByContent('Final Retail Price');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });

        return;
      }
    }

    if (!comparePriceValue && formErrorData?.errors?.comparePrice) {
      const element = findElementByContent('Final Compare Price');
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

  // **************** Submit Form **************** //

  const onSubmitForm = () => {
    let isValid = true;

    if (centerDiamondChecked) {
      const isCenterValid = validateCenterDiamondFields();
      if (!isCenterValid) isValid = false;
    }

    if (sideDiamondChecked) {
      const isSideValid = validateSideDiamondFields();
      if (!isSideValid) isValid = false;
    }

    const isQuantityInvalid = quntityTrackChecked && (!quntityValue || Number(quntityValue) <= 0);

    if (id === undefined && productId === 0) {
      if (!productName || !productSKU || longDesValidation < 20 || editerData === '' || keyword.length === 0 || !productSizeLenghtFilter || isQuantityInvalid || !comparePriceValue || !retailPriceValue) {
        const productNameError = productName?.trim() ? '' : 'Product name is required';
        const productSkuError = productSKU?.trim() ? '' : 'Product sku is required';
        const longDesError = longDesValidation >= 20 && editerData !== '' ? '' : 'Long description must be a 20 to 2000 characters!';
        const keyWordError = keyword.length !== 0 ? '' : 'Keyword is required';
        const categoryError = productSizeLenghtFilter ? '' : 'Category is required';
        const quantityError = isQuantityInvalid ? 'Quantity is required' : '';
        const comparePriceError = !comparePriceValue ? 'Compare price is required' : '';
        const retailPriceError = !retailPriceValue ? 'Retail price is required' : '';

        if (keyword.length === 0) {
          setErrorKeyWord(true);
        }

        setFormErrorData((prevState: any) => ({
          ...prevState,
          errors: {
            title: productNameError,
            sku: productSkuError,
            longDescription: longDesError,
            keyWordError: keyWordError,
            categoryError: categoryError,
            quantity: quantityError,
            comparePrice: comparePriceError,
            retailPrice: retailPriceError
          }
        }));

        setTimeout(() => {
          scrollToFirstError();
        }, 100);

        return;
      } else {
        if (isValid) {
          addProductDetails();
        } else {
          setTimeout(() => {
            scrollToFirstError();
          }, 100);
        }
      }
    } else {
      if (!productName || !productSKU || longDesValidation < 20 || editerData === '' || keyword.length === 0 || !productSizeLenghtFilter || isQuantityInvalid || !comparePriceValue || !retailPriceValue) {
        const productNameError = productName?.trim() ? '' : 'Product name is required';
        const productSkuError = productSKU?.trim() ? '' : 'Product sku is required';
        const longDesError = longDesValidation >= 20 && editerData !== '' ? '' : 'Long description must be a 20 to 2000 characters!';
        const keyWordError = keyword.length !== 0 ? '' : 'Keyword is required';
        const categoryError = productSizeLenghtFilter ? '' : 'Category is required';
        const quantityError = isQuantityInvalid ? 'Quantity is required' : '';
        const comparePriceError = !comparePriceValue ? 'Compare price is required' : '';
        const retailPriceError = !retailPriceValue ? 'Retail price is required' : '';

        if (keyword.length === 0) {
          setErrorKeyWord(true);
        }

        setFormErrorData((prevState: any) => ({
          ...prevState,
          errors: {
            title: productNameError,
            sku: productSkuError,
            longDescription: longDesError,
            keyWordError: keyWordError,
            categoryError: categoryError,
            quantity: quantityError,
            comparePrice: comparePriceError,
            retailPrice: retailPriceError
          }
        }));

        setTimeout(() => {
          scrollToFirstError();
        }, 100);

        return;
      } else {
        if (isValid) {
          editProductDetails();
        } else {
          setTimeout(() => {
            scrollToFirstError();
          }, 100);
        }
      }
    }
  }

  // **************** Center Diamond Input Change **************** //

  const handleInputChange = (index: number, key: string, value: any, clearError: boolean) => {
    const updated: any = [...inputCenterDimandFields];
    updated[index] = { ...updated[index], [key]: value };

    const current = updated[index];

    const diamondRate: any = diamondGroupList?.filter(
      (t: any) =>
        t?.id_cuts == (current.stone_cut?.id || null) &&
        t.id_stone == current.stone?.id &&
        t.id_shape == current.stone_shape?.id &&
        t?.id_clarity == (current.stone_clarity?.id || null) &&
        t.id_color == (current.stone_color?.id || null) &&
        t.min_carat_range <= Number(current.stone_weight) &&
        t.max_carat_range >= Number(current.stone_weight)
    );

    const diamondRateBasedMMSize: any = diamondGroupList?.filter(
      (t: any) =>
        t.id_mm_size == current.stone_mm_size?.id &&
        t?.id_cuts == current.stone_cut &&
        t.id_stone == current.stone?.id &&
        t.id_shape == current.stone_shape?.id &&
        t?.id_clarity == (current.stone_clarity?.id || null) &&
        t.id_color == (current.stone_color?.id || null) &&
        t.min_carat_range <= Number(current.stone_weight) &&
        t.max_carat_range >= Number(current.stone_weight)
    );

    const rate: any = current.stone_mm_size?.id
      ? diamondRateBasedMMSize?.[0]?.rate || diamondRateBasedMMSize?.[0]?.synthetic_rate
      : diamondRate?.[0]?.rate || diamondRate?.[0]?.synthetic_rate;

    if (rate !== undefined) {
      updated[index].rate = rate;
    }

    setInputCenterDimandFields(updated);

    setError((prev: any) => ({
      ...prev,
      centerDiamond: {
        ...prev.centerDiamond,
        [key]: (prev.centerDiamond?.[key] || [])?.map((err: any, i: number) =>
          i === index ? "" : err
        )
      }
    }));
  };

  // **************** Side Diamond Input Change **************** //

  const handleSideDiamondInputChange = (
    index: number,
    key: string,
    value: any,
    clearError: boolean
  ) => {
    const updated = [...inputSideDimandFields];
    updated[index] = { ...updated[index], [key]: value };

    const current: any = updated[index];

    const diamondRate: any = diamondGroupList?.filter(
      (t: any) =>
        t?.id_cuts == (current.stone_cut?.id || null) &&
        t.id_stone == current.stone?.id &&
        t.id_shape == current.stone_shape?.id &&
        t?.id_clarity == (current.stone_clarity?.id || null) &&
        t.id_color == (current.stone_color?.id || null) &&
        t.min_carat_range <= Number(current.stone_weight) &&
        t.max_carat_range >= Number(current.stone_weight)
    );

    const diamondRateBasedMMSize: any = diamondGroupList?.filter(
      (t: any) =>
        t.id_mm_size == current.stone_mm_size?.id &&
        t?.id_cuts == current.stone_cut &&
        t.id_stone == current.stone?.id &&
        t.id_shape == current.stone_shape?.id &&
        t?.id_clarity == (current.stone_clarity?.id || null) &&
        t.id_color == (current.stone_color?.id || null) &&
        t.min_carat_range <= Number(current.stone_weight) &&
        t.max_carat_range >= Number(current.stone_weight)
    );

    const rate: any = current.stone_mm_size?.id
      ? diamondRateBasedMMSize?.[0]?.rate || diamondRateBasedMMSize?.[0]?.synthetic_rate
      : diamondRate?.[0]?.rate || diamondRate?.[0]?.synthetic_rate;

    if (rate !== undefined) {
      updated[index].rate = rate;
    }

    setInputSideDimandFields(updated);

    setError((prev: any) => ({
      ...prev,
      sideDiamond: {
        ...prev.sideDiamond,
        [key]: (prev.sideDiamond?.[key] || [])?.map((err: any, i: number) =>
          i === index ? "" : err
        )
      }
    }));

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
              is_deleted: "0",
            },
          ]);
        }
      } else {
        setInputCenterDimandFields(prev => {
          const hasValidData = prev && prev.some((item: any) => item?.id !== 0);

          if (hasValidData) {
            return prev.map((item: any) => ({ ...item, is_deleted: "0" }));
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
              is_deleted: "0",
            },
          ]);
        }
      } else {
        setInputSideDimandFields(prev => {
          const hasValidData = prev && prev.some((item: any) => item?.id !== 0);

          if (hasValidData) {
            return prev.map((item: any) => ({ ...item, is_deleted: "0" }));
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

  // **************** Handle repited
  const addFields = () => {
    const categoryData = categorysList?.filter((t: any) => t.parent_id === null)
    const newfield = { c_id: 0, category: null, subCategory: null, subSubCategory: null, categoryList: categoryData, subCategoryList: [], subSubCategoryList: [], id: 0, isDeleted: 0 }
    const data = [...inputFields, newfield]
    setInputFields(data)
    setCount(data?.length)
  }

  const removeFields = (index: any) => {
    const data = [...inputFields]
    data?.splice(index, 1)
    setInputFields(data)
  }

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
    setCount(data?.length)
  }

  const removeSideDimandFields = (updatedData: any[], index: any, removedItem: any = null) => {
    deleteSideDiamond.push(updatedData[index])
    setDeleteSideDiamond(deleteSideDiamond)
    setInputSideDimandFields(updatedData)
  };

  useEffect(() => {
    if (action?.toLowerCase() === 'view') {
      setIsDisabled(true)
    } else {
      setIsDisabled(false)
    }
  }, [action])

  // ***** SIZE/LENGTH/KARAT/METALTONE Combination

  useEffect(() => {
    const combinations: any = [];
    const metalArrayData: any = [];
    const updateMetalGroupList: any = metalGroupList?.find((t: any) => t?.id === goldToneId)

    for (let i: any = 0; i < metalKaratList.length; i++) {
      metalArrayData?.push({ ...metalGroupList[i], karat_id: metalKaratList[i]?.id, name: updateMetalGroupList?.name, karat: metalKaratList[i]?.name, metal_id: updateMetalGroupList?.id })
    }
    for (let i: any = 0; i < metalGroupList.length; i++) {
      if (updateMetalGroupList?.id !== metalGroupList[i]?.id) {
        metalArrayData?.push({ ...metalGroupList[i], metal_id: metalGroupList[i]?.id, karat_id: null, karat: null })
      }
    }
    for (let i: any = 0; i < metalArrayData?.length; i++) {
      metalArrayData[i].id = i + 1
    }

    if (itemSize) {
      for (const sizeData of itemSize) {
        for (const karatData of metalArrayData) {
          if (karatData?.karat_id) {
            for (const metalToneData of metalToneList) {
              const finalSizeData = finalInputVariant?.find((value: any) =>
                value.id_metal === karatData?.metal_id &&
                value.id_karat == karatData?.karat_id &&
                value.id_m_tone == metalToneData?.id &&
                value.id_size == sizeData?.id
              );

              combinations.push({
                id: finalSizeData?.id ?? 0,
                id_metal: finalSizeData?.id_metal ?? karatData?.metal_id,
                id_karat: karatData?.karat_id,
                id_size: sizeData?.id,
                size: sizeData,
                metal: karatData?.name,
                karat: karatData?.karat ?? karatData?.name,
                id_metal_tone: finalSizeData?.id_m_tone ?? metalToneData?.id,
                metal_tone: metalToneData,
                quantity: finalSizeData?.quantity ?? quntityValue,
                metal_weight: finalSizeData?.metal_weight ?? null,
                side_dia_weight: finalSizeData?.side_dia_weight ?? null,
                side_dia_count: finalSizeData?.side_dia_count ?? null,
                retail_price: finalSizeData?.retail_price ?? retailPriceValue,
                compare_price: finalSizeData?.compare_price ?? comparePriceValue
              });
            }
          } else if (karatData?.metal_id === parseInt(silverToneId)) {
            for (const metalToneData of silverToneList) {
              const finalSizeData = finalInputVariant?.find((value: any) =>
                value.id_metal === karatData?.metal_id &&
                value.id_karat == karatData?.karat_id &&
                value.id_m_tone == metalToneData?.id &&
                value.id_size == sizeData?.id
              );

              combinations.push({
                id: finalSizeData?.id ?? 0,
                id_metal: finalSizeData?.id_metal ?? karatData?.metal_id,
                id_karat: karatData?.karat_id,
                id_size: sizeData?.id,
                size: sizeData,
                metal: karatData?.name,
                karat: karatData?.karat ?? karatData?.name,
                id_metal_tone: finalSizeData?.id_m_tone ?? metalToneData?.id,
                metal_tone: metalToneData,
                quantity: finalSizeData?.quantity ?? quntityValue,
                metal_weight: finalSizeData?.metal_weight ?? null,
                side_dia_weight: finalSizeData?.side_dia_weight ?? null,
                side_dia_count: finalSizeData?.side_dia_count ?? null,
                retail_price: finalSizeData?.retail_price ?? retailPriceValue,
                compare_price: finalSizeData?.compare_price ?? comparePriceValue
              });
            }
          } else if (karatData?.metal_id === parseInt(platinumToneId)) {
            for (const metalToneData of paltinumToneList) {
              const finalSizeData = finalInputVariant?.find((value: any) =>
                value.id_metal === karatData?.metal_id &&
                value.id_karat == karatData?.karat_id &&
                value.id_m_tone == metalToneData?.id &&
                value.id_size == sizeData?.id
              );
              combinations.push({
                id: finalSizeData?.id ?? 0,
                id_metal: finalSizeData?.id_metal ?? karatData?.metal_id,
                id_karat: karatData?.karat_id,
                id_size: sizeData?.id,
                size: sizeData,
                metal: karatData?.name,
                karat: karatData?.karat ?? karatData?.name,
                id_metal_tone: finalSizeData?.id_m_tone ?? metalToneData?.id,
                metal_tone: metalToneData,
                quantity: finalSizeData?.quantity ?? quntityValue,
                metal_weight: finalSizeData?.metal_weight ?? null,
                side_dia_weight: finalSizeData?.side_dia_weight ?? null,
                side_dia_count: finalSizeData?.side_dia_count ?? null,
                retail_price: finalSizeData?.retail_price ?? retailPriceValue,
                compare_price: finalSizeData?.compare_price ?? comparePriceValue
              });
            }
          }
        }
      }
    }
    if (itemLength) {
      for (const lengthData of itemLength) {
        for (const karatData of metalArrayData) {
          if (karatData?.karat_id) {
            for (const metalToneData of metalToneList) {
              const finalLengthData = finalInputVariant?.find((value: any) => parseInt(value.id_metal) === karatData?.metal_id && value.id_karat == karatData?.karat_id && value.id_m_tone == metalToneData?.id && value.id_length == lengthData?.id)
              combinations.push({
                id: finalLengthData && finalLengthData != undefined && finalLengthData?.id ? finalLengthData?.id : 0,
                id_metal: finalLengthData && finalLengthData != undefined && finalLengthData?.id_metal ? finalLengthData?.id_metal : karatData?.metal_id,
                id_karat: karatData?.karat_id,
                id_length: lengthData?.id,
                length: lengthData,
                metal: karatData?.name,
                karat: karatData?.karat ? karatData?.karat : karatData?.name,
                id_metal_tone: finalLengthData && finalLengthData != undefined && finalLengthData?.id_m_tone ? finalLengthData?.id_m_tone : metalToneData?.id,
                metal_tone: metalToneData,
                quantity: finalLengthData && finalLengthData != undefined && finalLengthData?.quantity ? finalLengthData?.quantity : quntityValue,
                metal_weight: finalLengthData && finalLengthData != undefined && finalLengthData?.metal_weight ? finalLengthData?.metal_weight : null,
                side_dia_weight: finalLengthData && finalLengthData != undefined && finalLengthData?.side_dia_weight ? finalLengthData?.side_dia_weight : null,
                side_dia_count: finalLengthData && finalLengthData != undefined && finalLengthData?.side_dia_count ? finalLengthData?.side_dia_count : null,
                retail_price: finalLengthData && finalLengthData != undefined && finalLengthData?.retail_price ? finalLengthData?.retail_price : retailPriceValue,
                compare_price: finalLengthData && finalLengthData != undefined && finalLengthData?.compare_price ? finalLengthData?.compare_price : comparePriceValue
              })
            }
          } else if (karatData?.metal_id === parseInt(silverToneId)) {
            for (const metalToneData of silverToneList) {
              const finalLengthData = finalInputVariant?.find((value: any) => value.id_metal === karatData?.metal_id && value.id_karat == karatData?.karat_id && value.id_m_tone == metalToneData?.id && value.id_length == lengthData?.id)
              combinations.push({
                id: finalLengthData && finalLengthData != undefined && finalLengthData?.id ? finalLengthData?.id : 0,
                id_metal: finalLengthData && finalLengthData != undefined && finalLengthData?.id_metal ? finalLengthData?.id_metal : karatData?.metal_id,
                id_karat: karatData?.karat_id,
                id_length: lengthData?.id,
                length: lengthData,
                metal: karatData?.name,
                karat: karatData?.karat ? karatData?.karat : karatData?.name,
                id_metal_tone: finalLengthData && finalLengthData != undefined && finalLengthData?.id_m_tone ? finalLengthData?.id_m_tone : metalToneData?.id,
                metal_tone: metalToneData,
                quantity: finalLengthData && finalLengthData != undefined && finalLengthData?.quantity ? finalLengthData?.quantity : quntityValue,
                metal_weight: finalLengthData && finalLengthData != undefined && finalLengthData?.metal_weight ? finalLengthData?.metal_weight : null,
                side_dia_weight: finalLengthData && finalLengthData != undefined && finalLengthData?.side_dia_weight ? finalLengthData?.side_dia_weight : null,
                side_dia_count: finalLengthData && finalLengthData != undefined && finalLengthData?.side_dia_count ? finalLengthData?.side_dia_count : null,
                retail_price: finalLengthData && finalLengthData != undefined && finalLengthData?.retail_price ? finalLengthData?.retail_price : retailPriceValue,
                compare_price: finalLengthData && finalLengthData != undefined && finalLengthData?.compare_price ? finalLengthData?.compare_price : comparePriceValue
              });
            }
          } else if (karatData?.metal_id === parseInt(platinumToneId)) {
            for (const metalToneData of paltinumToneList) {
              const finalLengthData = finalInputVariant?.find((value: any) => value.id_metal === karatData?.metal_id && value.id_karat == karatData?.karat_id && value.id_m_tone == metalToneData?.id && value.id_length == lengthData?.id)
              combinations.push({
                id: finalLengthData && finalLengthData != undefined && finalLengthData?.id ? finalLengthData?.id : 0,
                id_metal: finalLengthData && finalLengthData != undefined && finalLengthData?.id_metal ? finalLengthData?.id_metal : karatData?.metal_id,
                id_karat: karatData?.karat_id,
                id_length: lengthData?.id,
                length: lengthData,
                metal: karatData?.name,
                karat: karatData?.karat ? karatData?.karat : karatData?.name,
                id_metal_tone: finalLengthData && finalLengthData != undefined && finalLengthData?.id_m_tone ? finalLengthData?.id_m_tone : metalToneData?.id,
                metal_tone: metalToneData,
                quantity: finalLengthData && finalLengthData != undefined && finalLengthData?.quantity ? finalLengthData?.quantity : quntityValue,
                metal_weight: finalLengthData && finalLengthData != undefined && finalLengthData?.metal_weight ? finalLengthData?.metal_weight : null,
                side_dia_weight: finalLengthData && finalLengthData != undefined && finalLengthData?.side_dia_weight ? finalLengthData?.side_dia_weight : null,
                side_dia_count: finalLengthData && finalLengthData != undefined && finalLengthData?.side_dia_count ? finalLengthData?.side_dia_count : null,
                retail_price: finalLengthData && finalLengthData != undefined && finalLengthData?.retail_price ? finalLengthData?.retail_price : retailPriceValue,
                compare_price: finalLengthData && finalLengthData != undefined && finalLengthData?.compare_price ? finalLengthData?.compare_price : comparePriceValue
              });
            }
          }
        }
      }
    }
    if (itemLength.length === 0 && itemSize.length === 0) {
      for (const karatData of metalArrayData) {
        if (karatData?.karat_id) {
          for (const metalToneData of metalToneList) {
            const finalData = finalInputVariant?.find((value: any) => value.id_metal == karatData?.metal_id && value.id_karat == karatData?.karat_id && value.id_m_tone == metalToneData?.id)
            combinations.push({
              id: finalData && finalData != undefined && finalData?.id ? finalData?.id : 0,
              id_metal: finalData && finalData != undefined && finalData?.id_metal ? finalData?.id_metal : karatData?.metal_id,
              id_karat: karatData?.karat_id,
              metal: karatData?.name,
              karat: karatData?.karat ? karatData?.karat : karatData?.name,
              id_metal_tone: finalData && finalData != undefined && finalData?.id_m_tone ? finalData?.id_m_tone : metalToneData?.id,
              metal_tone: metalToneData,
              quantity: finalData && finalData != undefined && finalData?.quantity ? finalData?.quantity : quntityValue,
              metal_weight: finalData && finalData != undefined && finalData?.metal_weight ? finalData?.metal_weight : null,
              side_dia_weight: finalData && finalData != undefined && finalData?.side_dia_weight ? finalData?.side_dia_weight : null,
              side_dia_count: finalData && finalData != undefined && finalData?.side_dia_count ? finalData?.side_dia_count : null,
              retail_price: finalData && finalData != undefined && finalData?.retail_price ? finalData?.retail_price : retailPriceValue,
              compare_price: finalData && finalData != undefined && finalData?.compare_price ? finalData?.compare_price : comparePriceValue
            });
          }
        } else if (karatData?.metal_id === parseInt(silverToneId)) {
          for (const metalToneData of silverToneList) {
            const finalData = finalInputVariant?.find((value: any) => value.id_metal == karatData?.metal_id && value.id_karat == karatData?.karat_id && value.id_m_tone == metalToneData?.id)
            combinations.push({
              id: finalData && finalData != undefined && finalData?.id ? finalData?.id : 0,
              id_metal: finalData && finalData != undefined && finalData?.id_metal ? finalData?.id_metal : karatData?.metal_id,
              id_karat: karatData?.karat_id,
              metal: karatData?.name,
              karat: karatData?.karat ? karatData?.karat : karatData?.name,
              id_metal_tone: finalData && finalData != undefined && finalData?.id_m_tone ? finalData?.id_m_tone : metalToneData?.id,
              metal_tone: metalToneData,
              quantity: finalData && finalData != undefined && finalData?.quantity ? finalData?.quantity : quntityValue,
              metal_weight: finalData && finalData != undefined && finalData?.metal_weight ? finalData?.metal_weight : null,
              side_dia_weight: finalData && finalData != undefined && finalData?.side_dia_weight ? finalData?.side_dia_weight : null,
              side_dia_count: finalData && finalData != undefined && finalData?.side_dia_count ? finalData?.side_dia_count : null,
              retail_price: finalData && finalData != undefined && finalData?.retail_price ? finalData?.retail_price : retailPriceValue,
              compare_price: finalData && finalData != undefined && finalData?.compare_price ? finalData?.compare_price : comparePriceValue
            });
          }
        } else if (karatData?.metal_id === parseInt(platinumToneId)) {
          for (const metalToneData of paltinumToneList) {
            const finalData = finalInputVariant?.find((value: any) => value.id_metal == karatData?.metal_id && value.id_karat == karatData?.karat_id && value.id_m_tone == metalToneData?.id)
            combinations.push({
              id: finalData && finalData != undefined && finalData?.id ? finalData?.id : 0,
              id_metal: finalData && finalData != undefined && finalData?.id_metal ? finalData?.id_metal : karatData?.metal_id,
              id_karat: karatData?.karat_id,
              metal: karatData?.name,
              karat: karatData?.karat ? karatData?.karat : karatData?.name,
              id_metal_tone: finalData && finalData != undefined && finalData?.id_m_tone ? finalData?.id_m_tone : metalToneData?.id,
              metal_tone: metalToneData,
              quantity: finalData && finalData != undefined && finalData?.quantity ? finalData?.quantity : quntityValue,
              metal_weight: finalData && finalData != undefined && finalData?.metal_weight ? finalData?.metal_weight : null,
              side_dia_weight: finalData && finalData != undefined && finalData?.side_dia_weight ? finalData?.side_dia_weight : null,
              side_dia_count: finalData && finalData != undefined && finalData?.side_dia_count ? finalData?.side_dia_count : null,
              retail_price: finalData && finalData != undefined && finalData?.retail_price ? finalData?.retail_price : retailPriceValue,
              compare_price: finalData && finalData != undefined && finalData?.compare_price ? finalData?.compare_price : comparePriceValue
            });
          }
        }
      }
    }

    setInputFieldVariant(combinations)

    // setInputFieldSilverMetal(combinations?.filter((t: any) => t?.metal === "Silver")?.map((d: any) => d))

    setInputFieldGoldMetal((prev) =>
      combinations
        .filter((t: any) => t?.metal === "Gold")
        .map((combo: any) => {
          let normalizedSize = combo.size;
          if (Array.isArray(combo.size)) {
            normalizedSize = combo.size.find((s: any) => s.id === combo.id_size) || combo.size[0];
          }
          const old: any = prev.find(
            (item: any) =>
              item.id_size === combo.id_size &&
              item.id_length === combo.id_length &&
              item.id_metal === combo.id_metal &&
              item.id_karat === combo.id_karat &&
              item.id_metal_tone === combo.id_metal_tone
          );

          if (old) {
            return {
              ...combo,
              size: normalizedSize,
              quantity: old.quantity || combo.quantity,
              metal_weight: old.metal_weight || combo.metal_weight,
              side_dia_weight: old.side_dia_weight || combo.side_dia_weight,
              side_dia_count: old.side_dia_count || combo.side_dia_count,
              retail_price: old.retail_price || combo.retail_price,
              compare_price: old.compare_price || combo.compare_price,
            };
          } else {
            return {
              ...combo,
              size: normalizedSize,
            };
          }
        })
    );

    setInputFieldSilverMetal((prev) =>
      combinations
        .filter((t: any) => t?.metal?.toLowerCase() === "silver")
        .map((combo: any) => {
          let normalizedSize = combo.size;
          if (Array.isArray(combo.size)) {
            normalizedSize = combo.size.find((s: any) => s.id === combo.id_size) || combo.size[0];
          }
          const old = prev.find(
            (item: any) =>
              item.id_size === combo.id_size &&
              item.id_length === combo.id_length &&
              item.id_metal === combo.id_metal &&
              item.id_karat === combo.id_karat &&
              item.id_metal_tone === combo.id_metal_tone
          );

          if (old) {
            return {
              ...combo,
              size: normalizedSize || [],
              quantity: old.quantity || combo.quantity,
              metal_weight: old.metal_weight || combo.metal_weight,
              side_dia_weight: old.side_dia_weight || combo.side_dia_weight,
              side_dia_count: old.side_dia_count || combo.side_dia_count,
              retail_price: old.retail_price || combo.retail_price,
              compare_price: old.compare_price || combo.compare_price,
            };
          } else {
            return {
              ...combo,
              size: normalizedSize || [],
            };
          }
        })
    );

    setInputFieldPlatinumMetal((prev) =>
      combinations
        .filter((t: any) => t?.metal?.toLowerCase() === "platinum")
        .map((combo: any) => {
          let normalizedSize = combo.size;
          if (Array.isArray(combo.size)) {
            normalizedSize = combo.size.find((s: any) => s.id === combo.id_size) || combo.size[0];
          }
          const old = prev.find(
            (item: any) =>
              item.id_size === combo.id_size &&
              item.id_length === combo.id_length &&
              item.id_metal === combo.id_metal &&
              item.id_karat === combo.id_karat &&
              item.id_metal_tone === combo.id_metal_tone
          );
          if (old) {
            return {
              ...combo,
              size: normalizedSize,
              quantity: old.quantity || combo.quantity,
              metal_weight: old.metal_weight || combo.metal_weight,
              side_dia_weight: old.side_dia_weight || combo.side_dia_weight,
              side_dia_count: old.side_dia_count || combo.side_dia_count,
              retail_price: old.retail_price || combo.retail_price,
              compare_price: old.compare_price || combo.compare_price,
            };
          } else {
            return {
              ...combo,
              size: normalizedSize,
            };
          }
        })
    );

    // setInputFieldPlatinumMetal(combinations?.filter((t: any) => t?.metal === "platinum")?.map((d: any) => d))

  }, [finalInputVariant, itemSize, metalKaratList, metalToneList, quntityValue, retailPriceValue, comparePriceValue, itemLength, metalGroupList, silverToneList, paltinumToneList,])

  const handleChecked = (id: any) => (e: any) => {

    const { checked } = e?.target;

    setChecked((values: any) => ({
      ...values,
      [id]: checked
    }));

    const updateItem = (item: any, metalId: number) => {
      if (item.id_metal === metalId) {
        if (item.id === 0) {
          return {
            ...item,
            quantity: checked ? (quntityValue ?? null) : null,
            metal_weight: null,
            side_dia_weight: null,
            side_dia_count: null,
            retail_price: checked ? (retailPriceValue ?? null) : null,
            compare_price: checked ? (comparePriceValue ?? null) : null
          };
        } else {
          return {
            ...item,
            is_deleted: checked ? "0" : "1"
          };
        }
      }

      return item;
    };

    // Update for all metals
    setInputFieldVariant((prev: any[]) =>
      prev.map((item) => updateItem(item, id))
    );

    if (id === goldToneId) {
      setInputFieldGoldMetal((prev: any[]) =>
        prev.map((item) => updateItem(item, goldToneId))
      );
    }

    if (id === silverToneId) {
      setInputFieldSilverMetal((prev: any[]) =>
        prev.map((item) => updateItem(item, silverToneId))
      );
    }

    if (id === platinumToneId) {
      setInputFieldPlatinumMetal((prev: any[]) =>
        prev.map((item) => updateItem(item, platinumToneId))
      );
    }
  };

  const currentpath = router.pathname

  const permissions = GetPermissions(currentpath)
  const isDisabled1 = Array.isArray(permissions) ? !permissions.some((permission: any) => permission.name_action === "Edit") : false;

  const productBasicDetails = () => {
    return (
      <>
        <Label16SemiBold sx={{ mb: 6 }}>Product Basic information</Label16SemiBold>
        <Grid container spacing={2}>
          {/* Parent SKU */}
          <Grid item xs={12} sm={6} sx={{ my: 3 }}>
            <TccInput
              InputProps={isDisabled}
              fullWidth
              placeholder='ZC011AQA'
              label={
                <>
                  Product SKU<span style={{ color: 'red' }}> *</span>
                </>
              }
              value={productSKU}
              error={!productSKU && formErrorData?.errors.sku ? true : false}
              onChange={(e: any) => setProductSKU(e?.target?.value)}
            />
            {!productSKU && formErrorData?.errors.sku && (
              <FormHelperText sx={{ color: 'error.main' }}>{formErrorData?.errors.sku}</FormHelperText>
            )}
          </Grid>

          {/* Title */}
          <Grid item xs={12} sm={6} sx={{ my: 3 }}>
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
              onChange={(e: any) => setProductName(e?.target?.value)}
              error={!productName && formErrorData?.errors.title ? true : false}
            />
            {!productName && formErrorData?.errors.title && (
              <FormHelperText sx={{ color: 'error.main' }}>{formErrorData?.errors.title}</FormHelperText>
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
                setProductSortDes(e?.target?.value)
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
                onChange={(value: any) => {
                  handleEditorChange(value)
                }}
                disabled={action?.toLowerCase() === 'view' ? true : false}
                value={editerData || ''}
                label={"Long Description"}
                validate={setLongDesValidation}
              />
              {longDesValidation < 20 && formErrorData?.errors.longDescription && <FormHelperText sx={{ color: 'error.main' }}>{formErrorData?.errors.longDescription}</FormHelperText>}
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
                options={keywordsList || []}
                value={keyword}
                onChange={(event: any, newItem: any) => {
                  if (newItem.length !== 0) {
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
              {keyword.length === 0 && formErrorData?.errors.keyWordError && (
                <FormHelperText sx={{ color: 'error.main' }}>{formErrorData?.errors.keyWordError}</FormHelperText>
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
          <Grid item xs={12} sm={4} sx={{ my: 3 }}>
            <InputFieldWrapper label="Gender">
              <TCCAutoComplete
                readOnly={isDisabled}
                fullWidth
                multiple
                options={genderData || []}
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

          {/* Brand */}
          <Grid item xs={12} sm={4} sx={{ my: 3 }}>
            <TccSelect
              fullWidth
              InputProps={isDisabled}
              inputLabel="Select Brand"
              label='Select Brand'
              value={brandType}
              id='controlled-select'
              onChange={(e: any) => setBrandType(e?.target?.value)}
              title='name'
              Options={brandList}
            />
          </Grid>

          {/* Collection Name */}
          <Grid item xs={12} sm={4} sx={{ my: 3 }}>
            <InputFieldWrapper label="Collection Name">
              <TCCAutoComplete
                readOnly={isDisabled}
                fullWidth
                multiple
                options={collectionList || []}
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
                      options={categorysList?.filter((t: any) => t.parent_id == null) || []}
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
                              const filteredArray = itemSizeList?.filter((item: any) => !itemSize.some((value: any) => value?.id === item.id));
                              const sizeData: any = filteredArray?.find((t: any) => t.id == parseInt(list))
                              if (sizeData) {
                                sizeList.push({ id: sizeData.id, size: sizeData.size })
                              }
                            }
                            setItemSizeListDropdown(sizeList)
                            const lengthList: any = []
                            for (const list of CategoryData[0].id_length) {
                              const filteredArray = itemLengthList?.filter((item: any) => !itemLength.some((value: any) => value?.id === item.id));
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
                      error={(productSizeLenghtFilter === undefined || productSizeLenghtFilter === null) && !!formErrorData?.errors?.categoryError}
                      getOptionLabel={(option: any) => option.category_name || ''}
                      renderInput={(params: any) => <TccInput {...params} label="" error={(productSizeLenghtFilter === undefined || productSizeLenghtFilter === null) && !!formErrorData?.errors?.categoryError} />}
                    />
                    {(productSizeLenghtFilter === undefined || productSizeLenghtFilter === null) && formErrorData?.errors?.categoryError && (
                      <FormHelperText sx={{ color: 'error.main', mb: 4 }}>{formErrorData?.errors?.categoryError}</FormHelperText>
                    )}
                  </Grid>
                  <Grid sx={{ my: 3 }} item xs={12} sm={action === "view" ? 4 : 3} key={'SUBCAT_' + index}>
                    <InputFieldWrapper label="Sub Category"></InputFieldWrapper>
                    <TCCAutoComplete
                      readOnly={isDisabled}
                      fullWidth
                      options={input.subCategoryList || []}
                      value={input.subCategory || ''}
                      onChange={(e: any, newValue: any) => {
                        setItemSize([])
                        setItemLength([])

                        const data: any = [...inputFields]
                        data[index].subCategory = newValue

                        const subSubCategoryData = categorysList?.filter(
                          (t: any) => t.parent_id === newValue?.id
                        )

                        if (index === 0) {
                          let selectedCategoryObj: any = null
                          if (newValue) {
                            selectedCategoryObj = categorysList?.find(
                              (t: any) => t.id === newValue?.id
                            )
                          } else if (data[index].category) {
                            selectedCategoryObj = categorysList?.find(
                              (t: any) => t.id === data[index].category?.id
                            )
                          }

                          const sizeList: any = []
                          const lengthList: any = []

                          if (selectedCategoryObj) {
                            if (selectedCategoryObj.id_size) {
                              for (const list of selectedCategoryObj.id_size) {
                                const filteredArray = itemSizeList?.filter(
                                  (item: any) => !itemSize.some((value: any) => value?.id === item.id)
                                )
                                const sizeData: any = filteredArray?.find(
                                  (t: any) => t.id == parseInt(list)
                                )
                                if (sizeData) {
                                  sizeList.push({ id: sizeData.id, size: sizeData.size })
                                }
                              }
                              setItemSizeListDropdown(sizeList)
                            }

                            if (selectedCategoryObj.id_length) {
                              for (const list of selectedCategoryObj.id_length) {
                                const filteredArray = itemLengthList?.filter(
                                  (item: any) => !itemLength.some((value: any) => value?.id === item.id)
                                )
                                const lengthData: any = filteredArray?.find(
                                  (t: any) => t.id == parseInt(list)
                                )
                                if (lengthData) {
                                  lengthList.push({ id: lengthData.id, length: lengthData.length })
                                }
                              }
                              setItemLengthListDropdown(lengthList)
                            }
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
                      options={input.subSubCategoryList || []}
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
                          if (selectedCategoryObj?.id_size) {
                            for (const list of selectedCategoryObj.id_size) {
                              const filteredArray = itemSizeList?.filter(
                                (item: any) => !itemSize.some((value: any) => value?.id === item.id)
                              )
                              const sizeData: any = filteredArray?.find(
                                (t: any) => t?.id == parseInt(list)
                              )
                              if (sizeData) {
                                sizeList.push({ id: sizeData.id, size: sizeData.size })
                              }
                            }
                            setItemSizeListDropdown(sizeList)
                          }

                          const lengthList: any = []
                          if (selectedCategoryObj?.id_length) {
                            for (const list of selectedCategoryObj.id_length) {
                              const filteredArray = itemLengthList?.filter(
                                (item: any) => !itemLength.some((value: any) => value?.id === item.id)
                              )
                              const lengthData: any = filteredArray?.find(
                                (t: any) => t?.id == parseInt(list)
                              )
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
          <Grid item xs={12} sm={3} sx={{ my: 3 }}>
            <TccInput
              fullWidth
              InputProps={isDisabled}
              type='number'
              label={
                <>
                  Quantity {quntityTrackChecked && <span style={{ color: 'red' }}> *</span>}
                </>
              }
              value={quntityValue}
              error={quntityTrackChecked && (!quntityValue || Number(quntityValue) <= 0) && !!formErrorData?.errors.quantity}
              onChange={(e: any) => {
                setQuntityValue(e?.target?.value)

                const goldData = inputFieldGoldMetal?.map((item: any) => {
                  return {
                    ...item,
                    quantity: e?.target?.value
                  };
                });
                setInputFieldGoldMetal(goldData)

                const silverData = inputFieldSilverMetal?.map((item: any) => {
                  return {
                    ...item,
                    quantity: e?.target?.value
                  };
                });

                setInputFieldSilverMetal(silverData)

                const platinumData = inputFieldPlatinumMetal?.map((item: any) => {
                  return {
                    ...item,
                    quantity: e?.target?.value
                  };
                });

                setInputFieldPlatinumMetal(platinumData)

              }}
              placeholder=''
            />
            {quntityTrackChecked && (!quntityValue || Number(quntityValue) <= 0) && formErrorData?.errors.quantity && (
              <FormHelperText sx={{ color: 'error.main' }}>
                {formErrorData.errors.quantity}
              </FormHelperText>
            )}
          </Grid>

          <Grid item xs={12} sm={3} sx={{ my: 3 }}>
            <TccInput
              type='number'
              InputProps={isDisabled}
              fullWidth
              label={
                <>
                  Final Retail Price<span style={{ color: 'red' }}> *</span>
                </>
              }
              value={retailPriceValue}
              error={!retailPriceValue && formErrorData?.errors.retailPrice ? true : false}
              onChange={(e: any) => {
                setRetailPriceValue(e?.target?.value)

                const goldData = inputFieldGoldMetal?.map((item: any) => {
                  return {
                    ...item,
                    retail_price: e?.target?.value
                  };
                });

                setInputFieldGoldMetal(goldData)
                const silverData = inputFieldSilverMetal?.map((item: any) => {
                  return {
                    ...item,
                    retail_price: e?.target?.value
                  };
                });
                setInputFieldSilverMetal(silverData)
                const platinumData = inputFieldPlatinumMetal?.map((item: any) => {
                  return {
                    ...item,
                    retail_price: e?.target?.value
                  };
                });
                setInputFieldPlatinumMetal(platinumData)
              }}
              placeholder=''
            />
            {!retailPriceValue && formErrorData?.errors.retailPrice && (
              <FormHelperText sx={{ color: 'error.main' }}>
                {formErrorData.errors.retailPrice}
              </FormHelperText>
            )}
          </Grid>

          <Grid item xs={12} sm={3} sx={{ my: 3 }}>
            <TccInput
              type='number'
              InputProps={isDisabled}
              label={
                <>
                  Final Compare Price<span style={{ color: 'red' }}> *</span>
                </>
              }
              fullWidth
              value={comparePriceValue}
              error={!comparePriceValue && formErrorData?.errors.comparePrice ? true : false}
              onChange={(e: any) => {
                setComparePriceValue(e?.target?.value)

                const goldData = inputFieldGoldMetal?.map((item: any) => {
                  return {
                    ...item,
                    compare_price: e?.target?.value
                  };
                });

                setInputFieldGoldMetal(goldData)
                const silverData = inputFieldSilverMetal?.map((item: any) => {
                  return {
                    ...item,
                    compare_price: e?.target?.value
                  };
                });
                setInputFieldSilverMetal(silverData)
                const platinumData = inputFieldPlatinumMetal?.map((item: any) => {
                  return {
                    ...item,
                    compare_price: e?.target?.value
                  };
                });
                setInputFieldPlatinumMetal(platinumData)
              }}
              placeholder=''
            />
            {!comparePriceValue && formErrorData?.errors.comparePrice && (
              <FormHelperText sx={{ color: 'error.main' }}>
                {formErrorData.errors.comparePrice}
              </FormHelperText>
            )}
          </Grid>

          <Grid item xs={12} sm={3} sx={{ my: 3 }}>
            {category && category.is_size === '1' ? (
              <InputFieldWrapper label="Select size">
                <TCCAutoComplete
                  readOnly={isDisabled}
                  sx={{ mb: 4 }}
                  fullWidth
                  multiple
                  options={itemSizeListDropdown || []}
                  value={itemSize}
                  onChange={(event: any, newItem: any) => {
                    setSizeChange(true)
                    setItemSize(newItem)
                    const goldData = inputFieldGoldMetal?.map((item: any) => {
                      return {
                        ...item,
                        size: newItem
                      };
                    });
                    setInputFieldGoldMetal(goldData)
                    const silverData = inputFieldSilverMetal?.map((item: any) => {
                      return {
                        ...item,
                        size: newItem
                      };
                    });
                    setInputFieldSilverMetal(silverData)
                    const platinumData = inputFieldPlatinumMetal?.map((item: any) => {
                      return {
                        ...item,
                        size: newItem
                      };
                    });
                    setInputFieldPlatinumMetal(platinumData)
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
                  options={itemLengthListDropdown || []}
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

          {category && category.is_setting_style === '1' && <Grid item xs={12} sm={3} sx={{ my: 4 }}>
            <InputFieldWrapper label="Setting Type">
              <TCCAutoComplete
                readOnly={isDisabled}
                fullWidth
                multiple
                options={settingTypeList || []}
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
                            options={stoneList || []}
                            value={input?.stone}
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
                            options={stoneShapeList || []}
                            value={input?.stone_shape}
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

                        {/* MM Size */}
                        <Grid item xs={12} sm={2} md={2}>
                          <InputFieldWrapper label="MM Size"></InputFieldWrapper>
                          <TCCAutoComplete
                            readOnly={isDisabled}
                            options={stoneMMSize || []}
                            value={input?.stone_mm_size}
                            onChange={(e: any, newValue: any) => handleInputChange(realIndex, 'stone_mm_size', newValue, true)}
                            size='small'
                            id='autocomplete-multiple-outlined'
                            getOptionLabel={(option: any) => option.value || ''}
                            renderInput={(params: any) => <TextField {...params} />}
                          />
                        </Grid>

                        {/* Color */}
                        <Grid item xs={12} sm={2} md={2}>
                          <InputFieldWrapper label="Color"></InputFieldWrapper>
                          <TCCAutoComplete
                            readOnly={isDisabled}
                            options={input?.colorList || stoneColor || []}
                            value={input?.stone_color}
                            onChange={(e: any, newValue: any) => handleInputChange(realIndex, 'stone_color', newValue, true)}

                            size='small'
                            id='autocomplete-multiple-outlined'
                            getOptionLabel={(option: any) => option.name || ''}
                            renderInput={(params: any) => <TextField {...params} />}
                          />
                        </Grid>

                        {/* Clarity */}
                        <Grid item xs={12} sm={2} md={2}>
                          <InputFieldWrapper label="Clarity"></InputFieldWrapper>
                          <TCCAutoComplete
                            readOnly={isDisabled}
                            options={stoneClarity || []}
                            value={input?.stone_clarity}
                            onChange={(e: any, newValue: any) => handleInputChange(realIndex, 'stone_clarity', newValue, true)}
                            size='small'
                            id='autocomplete-multiple-outlined'
                            getOptionLabel={(option: any) => option.name || ''}
                            renderInput={(params: any) => <TextField {...params} />}
                          />
                        </Grid>

                        {/* Cut */}
                        <Grid item xs={12} sm={2} md={2}>
                          <InputFieldWrapper label="Cut"></InputFieldWrapper>
                          <TCCAutoComplete
                            readOnly={isDisabled}
                            options={stoneCuts || []}
                            value={input?.stone_cut}
                            onChange={(e: any, newValue: any) => handleInputChange(realIndex, 'stone_cut', newValue, true)}
                            size='small'
                            id='autocomplete-multiple-outlined'
                            getOptionLabel={(option: any) => option.value || ''}
                            renderInput={(params: any) => <TextField {...params} />}
                          />
                        </Grid>

                        {/* Stone Setting */}
                        <Grid item xs={12} sm={2} md={2}>
                          <InputFieldWrapper label="Stone Setting"></InputFieldWrapper>
                          <TCCAutoComplete
                            readOnly={isDisabled}
                            options={settingTypeList || []}
                            value={input?.stone_setting}
                            onChange={(e: any, newValue: any) => handleInputChange(realIndex, 'stone_setting', newValue, true)}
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
                            disabled={input?.Stone_type === 2}
                            fullWidth
                            type='number'
                            value={input?.stone_weight || ""}
                            onChange={(e: any) => handleInputChange(realIndex, 'stone_weight', e?.target?.value, true)}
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
                            disabled={input?.Stone_type === 2}
                            fullWidth
                            type='number'
                            value={input?.stone_count || ""}
                            onChange={(e: any) => handleInputChange(realIndex, 'stone_count', e?.target?.value, true)}
                            error={!!error?.centerDiamond?.stone_count?.[realIndex]}

                          />
                          {error?.centerDiamond?.stone_count?.[realIndex] && (
                            <FormHelperText sx={{ color: 'error.main' }}>
                              {error?.centerDiamond?.stone_count?.[realIndex]}
                            </FormHelperText>
                          )}
                        </Grid>

                        {
                          diamondGroupError[realIndex] && (
                            <Grid item xs={12} sm={12} md={12} mt={2}>
                              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                <Icon icon='tabler:info-circle' color='#EA5455' />
                                <FormHelperText sx={{ color: 'error.main', position: 'absolute !important', fontSize: '12px !important', mx: 5 }}>
                                  {diamondGroupError[realIndex]}
                                </FormHelperText>
                              </Box>

                            </Grid>
                          )}
                      </>
                    )}
                  </>
                )
              })}
        </Grid>

        {/* Side Dimand */}
        <Box my={4}>
          <FormControlLabel
            control={<Switch disabled={isDisabled} checked={sideDiamondChecked} onChange={sideDiamondHandleChange} />}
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
                      {/* Stone */}
                      <Grid item xs={12} sm={2} md={2}>
                        <InputFieldWrapper label="Stone"></InputFieldWrapper>
                        <Autocomplete
                          readOnly={isDisabled}
                          options={stoneList || []}
                          value={input?.stone}
                          onChange={(e: any, newValue: any) => handleSideDiamondInputChange(realIndex, 'stone', newValue, true)}
                          size='small'
                          id='autocomplete-multiple-outlined'
                          getOptionLabel={(option: any) => option?.name || ''}
                          renderInput={(params: any) => <TextField {...params}
                            error={!!error?.sideDiamond?.stone?.[realIndex]}
                            helperText={error?.sideDiamond?.stone?.[realIndex] || ''}
                          />}
                        />
                      </Grid>

                      {/* Shape */}
                      <Grid item xs={12} sm={2}>
                        <InputFieldWrapper label="Shape"></InputFieldWrapper>
                        <Autocomplete
                          readOnly={isDisabled}
                          options={stoneShapeList || []}
                          value={input?.stone_shape}
                          onChange={(e: any, newValue: any) => handleSideDiamondInputChange(realIndex, 'stone_shape', newValue, true)}
                          size='small'
                          id='autocomplete-multiple-outlined'
                          getOptionLabel={(option: any) => option.name || ''}
                          renderInput={(params: any) => <TextField {...params}
                            error={!!error?.sideDiamond?.stone_shape?.[realIndex]}
                            helperText={error?.sideDiamond?.stone_shape?.[realIndex] || ''}
                          />}
                        />
                      </Grid>

                      {/* MM Size */}
                      <Grid item xs={12} sm={2}>
                        <InputFieldWrapper label="MM Size"></InputFieldWrapper>
                        <TCCAutoComplete
                          readOnly={isDisabled}
                          options={stoneMMSize || []}
                          value={input?.stone_mm_size}
                          onChange={(e: any, newValue: any) => handleSideDiamondInputChange(realIndex, 'stone_mm_size', newValue, false)}
                          size='small'
                          id='autocomplete-multiple-outlined'
                          getOptionLabel={(option: any) => option?.value || ''}
                          renderInput={(params: any) => <TextField {...params}

                          />}
                        />
                      </Grid>

                      {/* Color */}
                      <Grid item xs={12} sm={2}>
                        <InputFieldWrapper label="Color"></InputFieldWrapper>
                        <TCCAutoComplete
                          readOnly={isDisabled}
                          options={stoneColor || []}
                          value={input?.stone_color}
                          onChange={(e: any, newValue: any) => handleSideDiamondInputChange(realIndex, 'stone_color', newValue, false)}
                          size='small'
                          id='autocomplete-multiple-outlined'
                          getOptionLabel={(option: any) => option?.name || ''}
                          renderInput={(params: any) => <TextField {...params} />}
                        />
                      </Grid>

                      {/* Clarity */}
                      <Grid item xs={12} sm={2}>
                        <InputFieldWrapper label="Clarity"></InputFieldWrapper>
                        <TCCAutoComplete
                          readOnly={isDisabled}
                          options={stoneClarity}
                          value={input?.stone_clarity}
                          onChange={(e: any, newValue: any) => handleSideDiamondInputChange(realIndex, 'stone_clarity', newValue, false)}
                          size='small'
                          id='autocomplete-multiple-outlined'
                          getOptionLabel={(option: any) => option?.name || ''}
                          renderInput={(params: any) => <TextField {...params} />}
                        />
                      </Grid>

                      {/* Cut */}
                      <Grid item xs={12} sm={2}>
                        <InputFieldWrapper label="Cut"></InputFieldWrapper>
                        <TCCAutoComplete
                          readOnly={isDisabled}
                          options={stoneCuts}
                          value={input?.stone_cut}
                          onChange={(e: any, newValue: any) => handleSideDiamondInputChange(realIndex, 'stone_cut', newValue, false)}
                          size='small'
                          id='autocomplete-multiple-outlined'
                          getOptionLabel={(option: any) => option?.value || ''}
                          renderInput={(params: any) => <TextField {...params} />}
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

                      {action === "view" ? <></> :
                        <>
                          <Grid item xs={12} sm={1} my={5}>
                            <WebButton
                              sx={{ height: '38px', width: '100%' }}
                              fontColor='black'
                              variant='outlined'
                              color='secondary'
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
                              }}
                            >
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
                      {
                        sideDiamondGroupError[index] && (
                          <Grid item xs={12} sm={12} md={12} mt={2} mb={2}>
                            <Box sx={{ display: 'flex', alignItems: 'center' }}>
                              <Icon icon='tabler:info-circle' color='#EA5455' />
                              <FormHelperText sx={{ color: 'error.main', position: 'absolute !important', fontSize: '12px !important', mx: 5 }}>
                                {sideDiamondGroupError[index]}
                              </FormHelperText>
                            </Box>

                          </Grid>
                        )}
                    </Grid>
                  )}
                </>
              )
            })}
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
                onChange={(value: any) => {
                  handleInfoEditorChange(value)
                }}
                disabled={action?.toLowerCase() === 'view' ? true : false}
                value={additionalEditerData}
                label={"Additional Information"}
                validate={setAdditionalEditerData}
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
              value={certification}
              placeholder='Certificate Link'
              onChange={(e: any) => setCertification(e?.target?.value)}
            />
          </Grid>

          {/* Charges */}

          {/* Finding Charges */}
          <Grid item xs={6} sm={4} sx={{ my: 3 }}>
            <TccInput
              fullWidth
              InputProps={isDisabled}
              type='number'
              label='Finding Charge'
              value={findingCharge}
              placeholder='Finding Charge'
              onChange={(e: any) => setFindingCharge(e?.target?.value)}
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
              onChange={(e: any) => setOtherCharge(e?.target?.value)}
            />
          </Grid>

        </Grid>

      </>
    )
  }

  const MetalDetails = () => {
    return (
      <>
        <Label16SemiBold sx={{ mb: 6 }}>Metal Details</Label16SemiBold>
        <FormGroup row>
          {metalGroupList?.map(({ id, name }: any) => (
            <div key={'ID_' + id}>
              <FormControlLabel
                label={name}
                control={
                  <Checkbox
                    disabled={action?.toLowerCase() === 'view' ? true : false}
                    checked={checked[id] == true ? true : false}
                    onChange={handleChecked(id)}
                    name={name}
                  />
                }
              />
            </div>
          ))}
        </FormGroup>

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
                      {itemSize.length !== 0 && <TableCell align='center'
                        sx={{
                          minWidth: 150,
                          backgroundColor: "#F5FAFF",
                          border: 0
                        }}>
                        Size
                      </TableCell>}
                      {itemLength.length !== 0 && <TableCell align='center'
                        sx={{
                          minWidth: 150,
                          backgroundColor: "#F5FAFF",
                          border: 0
                        }}>
                        Length
                      </TableCell>}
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
                      <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        {' '}
                        Side Diamond Total Weight
                      </TableCell>
                      <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        Side Diamond Total Count
                      </TableCell>
                      <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        {' '}
                        Retail Price
                      </TableCell>
                      <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        Compare Price
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {inputFieldGoldMetal?.map((input: any, index: number) => {
                      return (
                        <TableRow key={'GOLD_' + index}>

                          {itemSize?.length !== 0 && <TableCell>
                            <TccInput
                              disabled
                              label='size'
                              value={input?.size?.size || ""}
                              placeholder=''
                            />
                          </TableCell>}

                          {itemLength?.length !== 0 && <TableCell>
                            <TccInput
                              disabled
                              label='Lenght'
                              value={input?.length?.length || ""}
                              placeholder=''
                            />
                          </TableCell>}

                          <TableCell>
                            <TccInput
                              disabled
                              label='karat'
                              value={input?.karat ? input?.karat : input?.karat?.name || ""}
                              placeholder=''
                            />
                          </TableCell>

                          <TableCell>
                            <TccInput
                              disabled
                              label='Metal Tone'
                              value={input?.metal_tone?.name ? input?.metal_tone?.name : input?.metal_tone?.name || ""}
                              placeholder=''
                            />
                          </TableCell>

                          <TableCell>
                            <TccInput
                              type='number'
                              label='Quantity'
                              InputProps={isDisabled}
                              value={input?.quantity || ""}
                              onChange={(e: any) => {
                                setInputFieldGoldMetal((prev: any) =>
                                  prev.map((item: any) =>
                                    item?.id_metal === input?.id_metal &&
                                      item?.id_karat === input?.id_karat &&
                                      item?.id_size === input?.id_size &&
                                      item?.id_length === input?.id_length &&
                                      item?.id_metal_tone === input?.id_metal_tone
                                      ? { ...item, quantity: e?.target?.value }
                                      : item
                                  )
                                );
                              }}
                              placeholder=''
                            />
                          </TableCell>

                          <TableCell>
                            <TccInput
                              type='text'
                              InputProps={isDisabled}
                              label='Metal Weight'
                              value={input?.metal_weight || ""}
                              onChange={(e: any) => {
                                setInputFieldGoldMetal((prev: any[]) =>
                                  prev.map((item: any) =>
                                    item?.id_metal === input?.id_metal &&
                                      item?.id_karat === input?.id_karat &&
                                      item?.id_size === input?.id_size &&
                                      item?.id_length === input?.id_length &&
                                      item?.id_metal_tone === input?.id_metal_tone
                                      ? { ...item, metal_weight: e?.target?.value }
                                      : item
                                  )
                                );
                              }}
                              placeholder=''
                            />
                          </TableCell>

                          <TableCell>
                            <TccInput
                              type='text'
                              InputProps={isDisabled}
                              label='Side Diamond Weight'
                              value={input?.side_dia_weight || ""}
                              onChange={(e: any) => {
                                setInputFieldGoldMetal((prev: any[]) =>
                                  prev.map((item: any) =>
                                    item?.id_metal === input?.id_metal &&
                                      item?.id_karat === input?.id_karat &&
                                      item?.id_size === input?.id_size &&
                                      item?.id_length === input?.id_length &&
                                      item?.id_metal_tone === input?.id_metal_tone
                                      ? { ...item, side_dia_weight: e?.target?.value }
                                      : item
                                  )
                                );
                              }}
                              placeholder=''
                            />
                          </TableCell>

                          <TableCell>
                            <TccInput
                              type='text'
                              InputProps={isDisabled}
                              label='Side Diamond Count'
                              value={input?.side_dia_count || ""}
                              onChange={(e: any) => {
                                setInputFieldGoldMetal((prev: any[]) =>
                                  prev.map((item: any) =>
                                    item?.id_metal === input?.id_metal &&
                                      item?.id_karat === input?.id_karat &&
                                      item?.id_size === input?.id_size &&
                                      item?.id_length === input?.id_length &&
                                      item?.id_metal_tone === input?.id_metal_tone
                                      ? { ...item, side_dia_count: e?.target?.value }
                                      : item
                                  )
                                );
                              }}
                              placeholder=''
                            />
                          </TableCell>

                          <TableCell>
                            <TccInput
                              type='number'
                              label='Retail Price'
                              InputProps={isDisabled}
                              value={input?.retail_price || ""}
                              onChange={(e: any) => {
                                setInputFieldGoldMetal((prev: any[]) =>
                                  prev.map((item: any) =>
                                    item?.id_metal === input?.id_metal &&
                                      item?.id_karat === input?.id_karat &&
                                      item?.id_size === input?.id_size &&
                                      item?.id_length === input?.id_length &&
                                      item?.id_metal_tone === input?.id_metal_tone
                                      ? { ...item, retail_price: e?.target?.value }
                                      : item
                                  )
                                );
                              }}
                              placeholder=''
                            />
                          </TableCell>

                          <TableCell>
                            <TccInput
                              type='number'
                              InputProps={isDisabled}
                              label='Compare price'
                              value={input?.compare_price || ""}
                              onChange={(e: any) => {
                                setInputFieldGoldMetal((prev: any[]) =>
                                  prev.map((item: any) =>
                                    item?.id_metal === input?.id_metal &&
                                      item?.id_karat === input?.id_karat &&
                                      item?.id_size === input?.id_size &&
                                      item?.id_length === input?.id_length &&
                                      item?.id_metal_tone === input?.id_metal_tone
                                      ? { ...item, compare_price: e?.target?.value }
                                      : item
                                  )
                                );
                              }}
                              placeholder=''
                            />
                          </TableCell>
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
                      {itemSize.length !== 0 && <TableCell align='center'
                        sx={{
                          minWidth: 150,
                          backgroundColor: "#F5FAFF",
                          border: 0
                        }}>
                        Size
                      </TableCell>}
                      {itemLength.length !== 0 && <TableCell align='center'
                        sx={{
                          minWidth: 150,
                          backgroundColor: "#F5FAFF",
                          border: 0
                        }}>
                        Length
                      </TableCell>}
                      <TableCell align='center'
                        sx={{
                          minWidth: 150,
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
                      <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        {' '}
                        Side Diamond Total Weight
                      </TableCell>
                      <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        Side Diamond Total Count
                      </TableCell>
                      <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        {' '}
                        Retail Price
                      </TableCell>
                      <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        Compare Price
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {inputFieldSilverMetal?.map((input: any, index: number) => {
                      return (
                        <TableRow key={'SIL_' + index}>
                          {itemSize?.length !== 0 && <TableCell>
                            <TccInput
                              disabled
                              label='size'
                              value={input?.size?.size || ""}
                              placeholder=''
                            />
                          </TableCell>}

                          {itemLength?.length !== 0 && <TableCell>
                            <TccInput
                              disabled
                              label='Lenght'
                              value={input?.length?.length || ""}
                              placeholder=''
                            />
                          </TableCell>}
                          <TableCell>
                            <TccInput
                              label='Metal Tone'
                              InputProps={isDisabled}
                              disabled={true}
                              value={input?.metal ? input?.metal : ""}
                              placeholder=''
                            />
                          </TableCell>
                          <TableCell>
                            <TccInput
                              type='number'
                              label='Quantity'
                              InputProps={isDisabled}
                              value={input?.quantity ? input?.quantity : ""}
                              onChange={(event: any) => {
                                const data = [...inputFieldSilverMetal]
                                data[index].quantity = event?.target?.value
                                setInputFieldSilverMetal(data)

                              }}
                              placeholder=''
                            />
                          </TableCell>
                          <TableCell>
                            <TccInput
                              type='text'
                              InputProps={isDisabled}
                              label='Metal Weight'
                              value={input?.metal_weight || ""}
                              onChange={(event: any) => {
                                const data = [...inputFieldSilverMetal]
                                data[index].metal_weight = event?.target?.value
                                setInputFieldSilverMetal(data)

                              }}
                              placeholder=''
                            />
                          </TableCell>
                          <TableCell>
                            <TccInput
                              type='text'
                              InputProps={isDisabled}
                              label='Side Diamond Weight'
                              value={input?.side_dia_weight || ""}
                              onChange={(event: any) => {
                                const data = [...inputFieldSilverMetal]
                                data[index].side_dia_weight = event?.target?.value
                                setInputFieldSilverMetal(data)
                              }}
                              placeholder=''
                            />
                          </TableCell>
                          <TableCell>
                            <TccInput
                              type='text'
                              InputProps={isDisabled}
                              label='Side Diamond Count'
                              value={input?.side_dia_count || ""}
                              onChange={(event: any) => {
                                const data = [...inputFieldSilverMetal]
                                data[index].side_dia_count = event?.target?.value
                                setInputFieldSilverMetal(data)
                              }}
                              placeholder=''
                            />
                          </TableCell>
                          <TableCell>
                            <TccInput
                              type='number'
                              label='Retail Price'
                              InputProps={isDisabled}
                              value={input?.retail_price || ""}
                              onChange={(event: any) => {
                                const data = [...inputFieldSilverMetal]
                                data[index].retail_price = event?.target?.value
                                setInputFieldSilverMetal(data)
                              }}
                              placeholder=''
                            />
                          </TableCell>
                          <TableCell>
                            <TccInput
                              type='number'
                              InputProps={isDisabled}
                              label='Compare price'
                              value={input?.compare_price || ""}
                              onChange={(event: any) => {
                                const data = [...inputFieldSilverMetal]
                                data[index].compare_price = event?.target?.value
                                setInputFieldSilverMetal(data)
                              }}
                              placeholder=''
                            />
                          </TableCell>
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
                      {itemSize.length !== 0 && <TableCell align='center'
                        sx={{
                          minWidth: 150,
                          backgroundColor: "#F5FAFF",
                          border: 0
                        }}>
                        Size
                      </TableCell>}
                      {itemLength.length !== 0 && <TableCell align='center'
                        sx={{
                          minWidth: 150,
                          backgroundColor: "#F5FAFF",
                          border: 0
                        }}>
                        Length
                      </TableCell>}
                      <TableCell align='center' sx={{
                        minWidth: 150,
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
                      <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        {' '}
                        Side Diamond Total Weight
                      </TableCell>
                      <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        Side Diamond Total Count
                      </TableCell>
                      <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        {' '}
                        Retail Price
                      </TableCell>
                      <TableCell align='center' sx={{
                        minWidth: 270,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        Compare Price
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {inputFieldPlatinumMetal?.map((input: any, index: number) => {
                      return (
                        <TableRow key={'PLT_' + index}>
                          {itemSize?.length !== 0 && <TableCell>
                            <TccInput
                              disabled
                              label='size'
                              value={input?.size?.size || ""}
                              placeholder=''
                            />
                          </TableCell>}

                          {itemLength?.length !== 0 && <TableCell>
                            <TccInput
                              disabled
                              label='Lenght'
                              value={input?.length?.length || ""}
                              placeholder=''
                            />
                          </TableCell>}
                          <TableCell>
                            <TccInput
                              disabled ={true}
                              label='Metal Tone'
                              InputProps={isDisabled}
                              value={input?.metal ? input?.metal : ""}
                              placeholder=''
                            />
                          </TableCell>
                          <TableCell>
                            <TccInput
                              type='number'
                              label='Quantity'
                              InputProps={isDisabled}
                              value={input?.quantity ? input?.quantity : ""}
                              onChange={(event: any) => {
                                const data = [...inputFieldPlatinumMetal]
                                data[index].quantity = event?.target?.value
                                setInputFieldPlatinumMetal(data)
                              }}
                              placeholder=''
                            />
                          </TableCell>
                          <TableCell>
                            <TccInput
                              type='text'
                              InputProps={isDisabled}
                              label='Metal Weight'
                              value={input?.metal_weight || ""}
                              onChange={(event: any) => {
                                const data = [...inputFieldPlatinumMetal]
                                data[index].metal_weight = event?.target?.value
                                setInputFieldPlatinumMetal(data)
                              }}
                              placeholder=''
                            />
                          </TableCell>
                          <TableCell>
                            <TccInput
                              type='text'
                              InputProps={isDisabled}
                              label='Side Diamond Weight'
                              value={input?.side_dia_weight || ""}
                              onChange={(event: any) => {
                                const data = [...inputFieldPlatinumMetal]
                                data[index].side_dia_weight = event?.target?.value
                                setInputFieldPlatinumMetal(data)
                              }}
                              placeholder=''
                            />
                          </TableCell>
                          <TableCell>
                            <TccInput
                              type='text'
                              InputProps={isDisabled}
                              label='Side Diamond Count'
                              value={input?.side_dia_count || ""}
                              onChange={(event: any) => {
                                const data = [...inputFieldPlatinumMetal]
                                data[index].side_dia_count = event?.target?.value
                                setInputFieldPlatinumMetal(data)
                              }}
                              placeholder=''
                            />
                          </TableCell>
                          <TableCell>
                            <TccInput
                              type='number'
                              label='Retail Price'
                              InputProps={isDisabled}
                              value={input?.retail_price || ""}
                              onChange={(event: any) => {
                                const data = [...inputFieldPlatinumMetal]
                                data[index].retail_price = event?.target?.value
                                setInputFieldPlatinumMetal(data)
                              }}
                              placeholder=''
                            />
                          </TableCell>
                          <TableCell>
                            <TccInput
                              type='number'
                              InputProps={isDisabled}
                              label='Compare price'
                              value={input?.compare_price || ""}
                              onChange={(event: any) => {
                                const data = [...inputFieldPlatinumMetal]
                                data[index].compare_price = event?.target?.value
                                setInputFieldPlatinumMetal(data)
                              }}
                              placeholder=''
                            />
                          </TableCell>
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

  const ProductSeo = () => {
    return (
      <>
        <Label16SemiBold sx={{ mb: 6 }}>Product SEO</Label16SemiBold>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4} sx={{ my: 3 }}>
            <TccInput
              InputProps={isDisabled}
              fullWidth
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
                disabled={action?.toLowerCase() === 'view' ? true : false}
                multiple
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
      <WebButton
        startIcon={<Icon icon='material-symbols:arrow-back-rounded' />}
        variant='contained'
        sx={{ mr: 3, mb: 4, '& svg': { mr: 2 } }}
        onClick={() => Router.back()}
      >
        Back
      </WebButton>

      {(productId ? contentLoader : true) ? (
        <>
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

          <Box sx={{ width: '100%', display: 'flex', justifyContent: 'end' }}>
            {action !== 'view' && <WebButton variant='contained' onClick={onSubmitForm} isLoading={loader}>
              Submit
            </WebButton>}
          </Box>
        </>
      ) : (
        <Box sx={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
          <CircularProgress />
        </Box>
      )}
    </>
  )
}

export default EditProduct
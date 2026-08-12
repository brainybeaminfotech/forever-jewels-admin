// ** React Imports
import { ChangeEvent, useContext, useEffect, useRef, useState } from 'react'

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
import { Autocomplete, Checkbox, Chip, CircularProgress, FormControl, FormControlLabel, FormGroup, FormHelperText, FormLabel, Paper, Radio, RadioGroup, Switch, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Button } from '@mui/material'
import TccSelect from 'src/customComponents/Form-Elements/select'
import { ADD_PRODUCT_DROPDOWN_LIST, EDIT_VARIANT_PRODUCT_DETAILS, GET_BY_ID_PRODUCTS, PRODUCT_SKU_LIST } from 'src/services/AdminServices'
import { appErrors } from 'src/AppConstants'
import Router, { useRouter } from 'next/router'

import { useForm } from 'react-hook-form'
import Editor from 'src/@core/components/custom-ckeditor'
import { Product_type, ChargeType } from 'src/data/enum'
import GetPermissions from 'src/services/GetPermissions'
import WebButton from 'src/componets/Button'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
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
  const [inputFields, setInputFields] = useState([{ c_id: 0, category: null, subCategory: null, subSubCategory: null, categoryList: [], subCategoryList: [], subSubCategoryList: [], id: 0, isDeleted: 0 }])
  const [inputFieldsGold, setInputFieldsGold] = useState([{ rate: '', default: '0', price: '', weight: '', metalGroup: "", id: 0, isDeleted: 0 }])
  const [inputFieldsDiamond, setInputFieldsDiamond] = useState<any>([{
    d_id: 0, default: '0', diamondGroup: null, Stone_type: null, stone_mm_size: null,
    Stone_weight: 0, stone_cut: null, stone_color: null, stone_clarity: null, stone_shape: null,
    stone: null, stone_count: 0, stone_setting: null,
    id: 0, is_deleted: "0"
  }])

  const [inputFieldGoldMetal, setInputFieldGoldMetal] = useState<any[]>([])
  const [inputFieldSilverMetal, setInputFieldSilverMetal] = useState<any[]>([{ tone: [], side_dia_weight: '', side_dia_count: '', price: '', rate: 0, id: 0, metal_tone: [], metal_weight: null, is_deleted: "0", retail_price: '', compare_price: '', quantity: '', center_diamond_price: '', labour_charge: 0 }])
  const [inputFieldPlatinumMetal, setInputFieldPlatinumMetal] = useState<any[]>([{ tone: [], side_dia_weight: '', side_dia_count: '', price: '', rate: 0, id: 0, metal_tone: [], metal_weight: null, is_deleted: "0", retail_price: '', compare_price: '', quantity: '', center_diamond_price: '', labour_charge: 0 }])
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
  const [categorysList, setCategorysList] = useState([])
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
  const [submitAttempted, setSubmitAttempted] = useState(false)
  const [noMetalSelectedError, setNoMetalSelectedError] = useState(false)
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
      centerDiamondDataError: '',
    }
  });
  const [isProductVariantSwitchEnabled, setIsProductVariantSwitchEnabled] = useState<boolean>(false) // For product variants switch
  const [labourChargeData, setLabourChargeData] = useState<any>({})
  const [productSizeLenghtFilter, setProductSizeLenghtFilter] = useState<any>("");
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
      is_deleted: '0',
    },
  ])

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

  const [centerDiamondData, setCenterDiamondData] = useState({
    shape: [] as { id: number | null; name: string }[],
    size: [] as { id: number | null; size: string }[],
  });
  const [caratSizeList, setCaratSizeList] = useState([]);
  const [isCenterDiamondShape, setIsCenterDiamondShape] = useState(false)
  const [error, setError] = useState<any>([])
  const [sizeChange, setSizeChange] = useState(false)
  const [deleteMetalDetails, setDeleteMetalDetails] = useState([])
  const [selectedGoldKarat, setSelectedGoldKarat] = useState<number | null>(null)

  const router = useRouter();
  const { id, action } = router.query;

  const inputRefs = useRef<{
    productName: HTMLInputElement | null;
    productSKU: HTMLInputElement | null;
    longDescription: HTMLDivElement | null;
    category: HTMLDivElement | null;
    keyword: HTMLDivElement | null;
    centerDiamond: HTMLDivElement | null;
  }>({
    productName: null,
    productSKU: null,
    longDescription: null,
    category: null,
    keyword: null,
    centerDiamond: null,
  });

  // Function to scroll to the first error field
  const scrollToFirstError = (errors: any) => {
    const errorFields: (keyof typeof inputRefs.current)[] = [];
    
    if (errors.title) errorFields.push('productName');
    if (errors.sku) errorFields.push('productSKU');
    if (errors.longDescription) errorFields.push('longDescription');
    if (errors.categoryError) errorFields.push('category');
    if (errors.keyWordError) errorFields.push('keyword');
    if (errors.centerDiamondDataError) errorFields.push('centerDiamond');
    
    if (errorFields.length > 0) {
      const firstErrorField = errorFields[0];
      const element = inputRefs.current[firstErrorField];
      
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          if (element instanceof HTMLInputElement) {
            element.focus();
          }
        }, 100);
      }
    }
  };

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

  const handleChecked = (id: any) => (e: any) => {
    const { checked } = e?.target;
    if (checked && id == goldToneId && metalKaratList?.length > 0 && !selectedGoldKarat) {
      setSelectedGoldKarat(metalKaratList[0]?.id)
    }
    setChecked((values: any) => ({
      ...values,
      [id]: checked
    }));
    if (checked) setNoMetalSelectedError(false)
  }

  useEffect(() => {
    if (metalKaratList?.length > 0 && !selectedGoldKarat) {
      setSelectedGoldKarat(metalKaratList[0]?.id)
    }
  }, [metalKaratList])

  const quntityTrackHandleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setQuntityTrackChecked(event.target.checked)
  }

  const categoryId = inputFields?.[0]?.category;

  useEffect(() => {
    if (categoryId && categorysList?.length) {
      setProductSizeLenghtFilter(categoryId);
    }
  }, [categoryId, categorysList]);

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
  }, [router.isReady, companyInfo?.web_setting])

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
      const data = await GET_BY_ID_PRODUCTS(parseInt(productDetailId));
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
        setIsProductVariantSwitchEnabled(data?.data?.findProduct?.is_single === "1" ? true : false)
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

        // if (data?.data?.findProduct?.PMO[0].id_metal === null) {
        //   setVariantChecked(false)
        //   setWithOutVariant([{
        //     id: data?.data?.findProduct?.PMO[0]?.id,
        //     id_metal: null,
        //     id_karat: null,
        //     id_size: null,
        //     id_length: null,
        //     quantity: data?.data?.findProduct?.PMO[0].quantity && data?.data?.findProduct?.PMO[0].quantity != "" ? data?.data?.findProduct?.PMO[0].quantity : null,
        //     side_dia_weight: null,
        //     side_dia_count: null,
        //     id_metal_tone: null,
        //     center_diamond_price: data?.data?.findProduct?.PMO[0]?.center_diamond_price?.toFixed(2) ?? null,
        //     metal_weight: data?.data?.findProduct?.PMO[0]?.metal_weight,
        //     retail_price: data?.data?.findProduct?.PMO[0]?.retail_price && data?.data?.findProduct?.PMO[0]?.retail_price != "" ? data?.data?.findProduct?.PMO[0]?.retail_price : null,
        //     compare_price: data?.data?.findProduct?.PMO[0]?.compare_price && data?.data?.findProduct?.PMO[0]?.compare_price != "" ? data?.data?.findProduct?.PMO[0]?.compare_price : null,
        //     is_deleted: "0"
        //   }])
        // } else {
        //   setVariantChecked(true)
        // }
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

        const centerDiamondShape = dropDownData?.stone_shape?.filter((t: any) => {
          if (data?.data?.findProduct?.setting_diamond_shapes.indexOf(parseInt(t.id)) >= 0) return t;
        });
        const centerDiamondSize = dropDownData?.carat_size?.filter((t: any) => {
          if (data?.data?.findProduct?.setting_diamond_sizes.indexOf(parseInt(t.id)) >= 0) return t;
        });
        setCenterDiamondData((prev) => ({ ...prev, shape: centerDiamondShape, size: centerDiamondSize }));

        const genderDatas: any = genderData?.filter((t: any) => {
          if (data?.data?.findProduct?.gender.indexOf(parseInt(t.id)) >= 0) return t;
        });
        setGender(genderDatas)

        const setting_style_type = dropDownData?.setting_type_list?.filter((t: any) => {
          if (data?.data?.findProduct?.setting_style_type.indexOf(parseInt(t.id)) >= 0) return t;
        });

        setSettingType(setting_style_type)

        const categoryData = dropDownData?.categoryList.find(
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
        data?.data?.findProduct?.product_categories.map((value: any) => {
          const categoryList = dropDownData?.categoryList
          let subCategoryList = []
          let subSubCategoryList = []
          if (value?.id_sub_sub_category) {
            subCategoryList = categoryList.filter((t: any) => parseInt(t.parent_id) === parseInt(value.id_category))
            subSubCategoryList = categoryList.filter(
              (t: any) => parseInt(t.parent_id) === parseInt(value.id_sub_category)
            )
          } else {
            subCategoryList = categoryList.filter((t: any) => parseInt(t.parent_id) === parseInt(value.id_category))
          }

          const data = {
            category: categoryList.find((item: any) => item?.id === value.id_category),
            subCategory: categoryList.find((item: any) => item?.id === value.id_sub_category),
            subSubCategory: categoryList.find((item: any) => item?.id === value.id_sub_sub_category),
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

        const center_diamond_product = data?.data?.findProduct?.PDO.filter((value: any) => value?.id_type === 1).map((value: any) => {
          setCenterDiamondChecked(true)
          const diamondRate = dropDownData?.diamond_master.filter(
            (t: any) =>
              t?.id_cuts == value?.id_cut &&
                t.id_clarity == value?.id_clarity &&
                t.id_stone == value?.id_stone &&
                t.id_shape == value?.id_shape &&
                t.id_mm_size == value?.id_mm_size &&
                t.id_color == value?.id_color &&
                value?.id_type === 1 ? t?.carat == value?.weight : t.min_carat_range <= value?.weight &&
              t.max_carat_range >= value?.weight
          )
          const selectedRate = diamondRate.length > 0 ? diamondRate.map((t: any) => t.rate)[0] : ''
          const data = {
            diamondGroup: value?.id_diamond_group,
            stone: dropDownData?.stone.find((item: any) => item?.id === value?.id_stone),
            Stone_type: value?.id_type,
            stone_weight: value?.weight,
            stone_cut: dropDownData?.stone_cut.find((item: any) => item?.id === value?.id_cut),
            stone_color: dropDownData?.stone_color.find((item: any) => item?.id === value?.id_color),
            stone_mm_size: dropDownData?.MM_Size.find((item: any) => item?.id === value?.id_mm_size),
            stone_clarity: dropDownData?.stone_clarity.find((item: any) => item?.id === value?.id_clarity),
            stone_shape: dropDownData?.stone_shape.find((item: any) => item?.id === value?.id_shape),
            stone_count: value?.count,
            stone_setting: dropDownData?.setting_type_list.find((item: any) => item?.id === value?.id_setting),
            rate: selectedRate,
            price: '',
            id: value.id,
            is_deleted: '0',
            shapeList: []
          }

          return data
        })
        setInputCenterDimandFields(center_diamond_product)

        const side_diamond_product = data?.data?.findProduct?.PDO.filter((value: any) => value?.id_type === 2).map((value: any) => {
          setSideDiamondChecked(true)
          const diamondRate = dropDownData?.diamond_master.filter(
            (t: any) =>
              t?.id_cuts == diamondListData?.cutList.find((item: any) => item?.id === value?.id_cut) &&
                t.id_clarity == value?.id_clarity &&
                t.id_stone == value?.id_stone &&
                t.id_shape == value?.id_shape &&
                t.id_mm_size == value?.id_mm_size &&
                t.id_color == value?.id_color &&
                value?.id_type === 1 ? t?.carat == value?.weight : t.min_carat_range <= value?.weight &&
              t.max_carat_range >= value?.weight
          )
          const selectedRate = diamondRate.length > 0 ? diamondRate.map((t: any) => t.rate)[0] : ''
          const data = {
            diamondGroup: value?.id_diamond_group,
            stone: dropDownData?.stone.find((item: any) => item?.id === value?.id_stone),
            Stone_type: value?.id_type,
            stone_weight: value?.weight,
            stone_cut: dropDownData?.stone_cut.find((item: any) => item?.id === value?.id_cut),
            stone_color: dropDownData?.stone_color.find((item: any) => item?.id === value?.id_color),
            stone_mm_size: dropDownData?.MM_Size.find((item: any) => item?.id === value?.id_mm_size),
            stone_clarity: dropDownData?.stone_clarity.find((item: any) => item?.id === value?.id_clarity),
            stone_shape: dropDownData?.stone_shape.find((item: any) => item?.id === value?.id_shape),
            stone_count: value?.count,
            stone_setting: dropDownData?.setting_type_list.find((item: any) => item?.id === value?.id_setting),
            rate: selectedRate,
            price: '',
            id: value.id,
            is_deleted: '0',
            shapeList: []
          }

          return data
        })
        setInputSideDimandFields(side_diamond_product)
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
      const data = await ADD_PRODUCT_DROPDOWN_LIST();
      if (data?.code === 200 || data?.code === "200") {
        const categoryData = data?.data?.categoryList.filter((t: any) => t.parent_id === null)
        setCaratSizeList(data?.data?.carat_size)
        setKeywordsList(data?.data?.keyWords)
        setCollectionList(data?.data?.collection)
        setbrandList(data?.data?.brands)
        inputFields.map((value) => value.categoryList = categoryData)
        setCategorysList(data?.data?.categoryList)
        setSettingTypeList(data?.data?.setting_type_list)
        setItemLengthList(data?.data?.item_length)
        setItemSizeList(data?.data?.item_size)
        setMetalGroupList(data?.data?.metal_list)
        setDiamondGroupList(data?.data?.diamond_master)
        setMetalToneList(data?.data?.metal_tone.filter((m: any) => Number(m?.id_metal) === Number(goldToneId)))
        setSilverToneList(data?.data?.metal_list.filter((m: any) => Number(m?.id) === Number(silverToneId)))
        setPaltinumToneList(data?.data?.metal_list.filter((m: any) => Number(m?.id) === Number(platinumToneId)))
        setStoneShapeList(data?.data?.stone_shape)
        setStoneList(data?.data?.stone)
        setStoneMMSize(data?.data?.MM_Size)
        setStoneColor(data?.data?.stone_color)
        setStoneClarity(data?.data?.stone_clarity)
        setStoneCuts(data?.data?.stone_cut)
        setMetalKaratList(data?.data?.metal_karat)
        setLabourChargeData(data?.data?.labour_charge_type)
        setDiamondListData((prev) => ({
          ...prev,
          stoneList: data?.data?.stone,
          shapeList: data?.data?.stone_shape,
          cutList: data?.data?.stone_cut,
          clarityList: data?.data?.stone_clarity,
          colorList: data?.data?.stone_color,
          mmSizeList: data?.data?.MM_Size
        }))

        const product_metal_gold = data?.data?.metal_karat.map((value: any) => {
          const gold = {
            karat: value.name,
            id_karat: value.id,
            tone: [],
            price: '',
            quantity: '',
            rate: ((data?.data?.metal_list[0].metal_rate / 31.104) * (value.name / 24)).toFixed(2), id: 0, metal_tone: data?.data?.metal_tone,
            metal_weight: null,
            labour_charge: 0,
            retail_price: null,
            compare_price: null
          }

          return gold
        })
        setInputFieldGoldMetal(product_metal_gold)
        const silverRateFindData: any = data?.data?.metal_list.find((value: any) => value.name === "silver" || value.name === "Silver")
        const silverRate = silverRateFindData ? silverRateFindData?.metal_rate : ''

        const platinumRateFindData: any = data?.data?.metal_list.find((value: any) => value.name === "platinum" || value.name === "Platinum")
        const platinumRate = platinumRateFindData ? platinumRateFindData?.metal_rate : ''

        const dataDisplay = [...inputFieldSilverMetal]

        inputFieldSilverMetal.map((value: any, index) => {

          dataDisplay[index].rate = silverRate
          dataDisplay[index].metal_tone = silverToneList

        })
        setInputFieldSilverMetal(dataDisplay)

        const dataPlatinum = [...inputFieldPlatinumMetal]
        inputFieldPlatinumMetal.map((value: any, index) => {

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
      const data = await PRODUCT_SKU_LIST()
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

    // Remove duplicates by unique key
    const uniqueMap = new Map();
    const filteredItems = combined.filter((item: any) => {
      const key = `${item?.id_size || item?.id_length}_${item?.id_metal}_${item?.id_karat}_${item?.id_metal_tone}`;
      if (uniqueMap.has(key)) return false;
      uniqueMap.set(key, true);

      // Only include items with valid metal_weight and retail_price for id === 0
      if (item?.id === 0) {
        return item?.metal_weight !== null && item?.metal_weight !== '' &&
          item?.retail_price !== null && item?.retail_price !== '';
      }
      
return true;
    });

    // Mark is_deleted for items missing metal_weight
    const processedItems = filteredItems.map((item: any) => ({
      ...item,
      is_deleted: item?.is_deleted === "1" ? item?.is_deleted :
        item?.id !== 0 && (item?.metal_weight === null || item?.metal_weight === '')
          ? '1'
          : '0'
    }));

    // Check if any item has metal_weight
    const hasMetalWeight = processedItems.some(item =>
      item?.metal_weight !== null && item?.metal_weight !== ''
    );

    // If no item has metal_weight, add a default row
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
        labour_charge: 0,
        side_dia_weight: null,
        side_dia_count: null,
        retail_price: retailPriceValue || null,
        compare_price: comparePriceValue || null,
        is_deleted: '0'
      };
      processedItems.push(defaultData);
    }


    setFinalVariantArrayData(processedItems);
  }, [inputFieldGoldMetal, inputFieldPlatinumMetal, inputFieldSilverMetal, quntityValue, retailPriceValue, comparePriceValue]);

  const addProductDetails = async () => {
    const diamondData = inputFieldsDiamond.find((value: any) => value)
    if (finalVariantArrayData?.length === 0) {
      toast.error("Metal Data is required")
    }
    else if ((variantChecked == false && (!retailPriceValue || retailPriceValue == ""))) {
      toast.error("Please enter retail price")
    }
    else if (diamondData && diamondData?.Stone_type === 1) {
      const filterData = inputFieldsDiamond.filter((value: any) => value?.Stone_type === 1).length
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
            "is_single": isProductVariantSwitchEnabled ? "1" : "0",
            "setting_diamond_shapes": centerDiamondData?.shape?.map((shape: any) => shape.id ?? null),
            "setting_diamond_sizes": centerDiamondData?.size.map((size: any) => size.id).filter((id: any) => id !== null),
            "tag": keyword.map((id) => id.id)[0] != null ? keyword.map((id) => id.id) : null,
            "gender": gender.map((id) => id.id)[0] == null ? false : gender.map((id) => id.id),
            "id_brand": brandType ? brandType : null,
            "discount_type": discountType ? discountType : null,
            "discount_value": discountValue ? discountValue : null,
            "collection": collectionName.map((id) => id.id)[0] != null ? collectionName.map((id) => id.id) : [],
            product_categories: inputFields.map((value: any) => {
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
            "making_charge": 0,
            "finding_charge": findingCharge ? findingCharge : 0,
            "other_charge": otherCharge ? otherCharge : 0
          }

          let payload = {}
          payload = {
            "is_quantity_track": quntityTrackChecked,
            "quantity": quntityValue && quntityValue != "" ? quntityValue : null,
            "retail_price": retailPriceValue && retailPriceValue != "" ? retailPriceValue : null,
            "compare_price": comparePriceValue && comparePriceValue != "" ? comparePriceValue : null,
            "settingStyleType": settingType.map((id) => id.id)[0] == null ? false : settingType.map((id) => id.id),
            "size": itemSize.map((value) => value.id)[0] == null ? [] : itemSize.map((value) => value.id),
            "product_type": Product_type.Two,
            "length": itemLength.map((value) => value.id)[0] == null ? [] : itemLength.map((value) => value.id),

            "product_metal_options": variantChecked === true ?
              finalVariantArrayData && finalVariantArrayData?.length > 0 ?
                finalVariantArrayData?.map((value: any) => {
                  const data: any = {
                    "id": value?.id,
                    "id_size": value?.id_size && value?.id_size !== "" ? value?.id_size : null,
                    "id_length": value?.id_length && value?.id_length !== "" ? value?.id_length : null,
                    "id_metal": value?.id_metal && value?.id_metal !== "" ? value?.id_metal : null,
                    "id_karat": value?.id_karat && value?.id_karat !== "" ? value?.id_karat : null,
                    "quantity": value?.quantity && value?.quantity !== "" ? value?.quantity : null,
                    "side_dia_weight": value?.side_dia_weight && value?.side_dia_weight !== "" ? value?.side_dia_weight : null,
                    "side_dia_count": value?.side_dia_count && value?.side_dia_count !== "" ? value?.side_dia_count : null,
                    "id_metal_tone": value?.id_metal_tone && value?.id_metal_tone !== "" ? value?.id_metal_tone : null,
                    "metal_weight": value?.metal_weight && value?.metal_weight !== "" ? value?.metal_weight : null,
                    "labour_charge": Number(value?.labour_charge) ?? 0,
                    "retail_price": value?.retail_price && value?.retail_price !== "" ? value?.retail_price : null,
                    "compare_price": value?.compare_price && value?.compare_price !== "" ? value?.compare_price : null,
                    "center_diamond_price": value?.center_diamond_price === "" ? 0 : value?.center_diamond_price?.trim(),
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
                    "labour_charge": 0,
                    "retail_price": retailPriceValue && retailPriceValue != "" ? retailPriceValue : null,
                    "compare_price": comparePriceValue && comparePriceValue != "" ? comparePriceValue : null,
                    "center_diamond_price": null,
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
                  "labour_charge": 0,
                  "retail_price": retailPriceValue && retailPriceValue != "" ? retailPriceValue : null,
                  "compare_price": comparePriceValue && comparePriceValue != "" ? comparePriceValue : null,
                  "center_diamond_price": null,
                  "is_deleted": "0"
                }
              ],

            "product_diamond_options": [
              ...(sideDiamondChecked ? inputSideDimandFields.map((value: any) => ({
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
              ...(centerDiamondChecked ? inputCenterDimandFields.map((value: any) => ({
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
            toast.error(data?.message);
          }

        }
        catch (e: any) {
          toast.error(e.data?.message);
        }

        setLoader(false)

        return false;
      }
    }
    else {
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
          "setting_diamond_shapes": centerDiamondData?.shape?.map((shape: any) => shape.id ?? null),
          "setting_diamond_sizes": centerDiamondData?.size?.map((size: any) => size.id).filter((id: any) => id !== null),
          "is_single": isProductVariantSwitchEnabled ? "1" : "0",
          "is_choose_setting": "1",
          "Short_Description": productSortDes,
          "long_description": editerData,
          "tag": keyword.map((id) => id.id)[0] != null ? keyword.map((id) => id.id) : null,
          "gender": gender.map((id) => id.id)[0] == null ? false : gender.map((id) => id.id),
          "id_brand": brandType ? brandType : null,
          "discount_type": discountType ? discountType : null,
          "discount_value": discountValue ? discountValue : null,
          "collection": collectionName.map((id) => id.id)[0] != null ? collectionName.map((id) => id.id) : [],
          product_categories: inputFields.map((value: any) => {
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
          "making_charge": 0,
          "finding_charge": findingCharge ? findingCharge : 0,
          "other_charge": otherCharge ? otherCharge : 0
        }

        let payload = {}
        payload = {
          "is_quantity_track": quntityTrackChecked,
          "quantity": quntityValue && quntityValue != "" ? quntityValue : null,
          "retail_price": retailPriceValue && retailPriceValue != "" ? retailPriceValue : null,
          "compare_price": comparePriceValue && comparePriceValue != "" ? comparePriceValue : null,
          "settingStyleType": settingType.map((id) => id.id)[0] == null ? false : settingType.map((id) => id.id),
          "size": itemSize.map((value) => value.id)[0] == null ? [] : itemSize.map((value) => value.id),
          "product_type": Product_type.Two,
          "length": itemLength.map((value) => value.id)[0] == null ? [] : itemLength.map((value) => value.id),
          "product_metal_options": variantChecked === true ?
            finalVariantArrayData && finalVariantArrayData?.length > 0 ?
              finalVariantArrayData?.map((value: any) => {
                const data: any = {
                  "id": value?.id,
                  "id_size": value?.id_size && value?.id_size !== "" ? value?.id_size : null,
                  "id_length": value?.id_length && value?.id_length !== "" ? value?.id_length : null,
                  "id_metal": value?.id_metal && value?.id_metal !== "" ? value?.id_metal : null,
                  "id_karat": value?.id_karat && value?.id_karat !== "" ? value?.id_karat : null,
                  "quantity": value?.quantity && value?.quantity !== "" ? value?.quantity : null,
                  "side_dia_weight": value?.side_dia_weight && value?.side_dia_weight !== "" ? value?.side_dia_weight : null,
                  "side_dia_count": value?.side_dia_count && value?.side_dia_count !== "" ? value?.side_dia_count : null,
                  "id_metal_tone": value?.id_metal_tone && value?.id_metal_tone !== "" ? value?.id_metal_tone : null,
                  "metal_weight": value?.metal_weight && value?.metal_weight !== "" ? value?.metal_weight : null,
                  "labour_charge": Number(value?.labour_charge) ?? 0,
                  "retail_price": value?.retail_price && value?.retail_price !== "" ? value?.retail_price : null,
                  "compare_price": value?.compare_price && value?.compare_price !== "" ? value?.compare_price : null,
                   "center_diamond_price": value?.center_diamond_price === "" ? 0 : value?.center_diamond_price?.trim(),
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
                  "labour_charge": 0,
                  "retail_price": retailPriceValue && retailPriceValue != "" ? retailPriceValue : null,
                  "compare_price": comparePriceValue && comparePriceValue != "" ? comparePriceValue : null,
                  "center_diamond_price": null,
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
                "labour_charge": 0,
                "retail_price": retailPriceValue && retailPriceValue != "" ? retailPriceValue : null,
                "compare_price": comparePriceValue && comparePriceValue != "" ? comparePriceValue : null,
                "center_diamond_price": null,
                "is_deleted": "0"
              }
            ],

          "product_diamond_options": [
            ...(sideDiamondChecked ? inputSideDimandFields.map((value: any) => ({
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
            ...(centerDiamondChecked ? inputCenterDimandFields.map((value: any) => ({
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
          toast?.error(data?.data?.data[0]?.msg || data?.data?.message)
        }
      } catch (e: any) {
        toast?.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
      }

    }
    setLoader(false)

    return false;

    // }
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
    const diamondData = inputFieldsDiamond.find((value: any) => value)
    if (variantChecked === true && finalVariantArrayData?.length === 0) {
      toast.error("Metal Data is required")
    } else if (diamondData && diamondData?.Stone_type === 1) {
      const filterData = inputFieldsDiamond.filter((value: any) => value?.Stone_type === 1 && value?.is_deleted == '0').length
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
        setLoader(true)
        try {
          const metalDataDetail: any[] = inputFieldVariant.map((value: any) => {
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
                  "labour_charge": Number(value?.labour_charge) ?? 0,
                  "retail_price": value?.retail_price && value?.retail_price != "" ? value?.retail_price : null,
                  "compare_price": value?.compare_price && value?.compare_price != "" ? value?.compare_price : null,
                   "center_diamond_price": value?.center_diamond_price === "" ? 0 : value?.center_diamond_price?.trim(),
                  "is_deleted": "1",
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
                  "labour_charge": Number(value?.labour_charge) ?? 0,
                  "retail_price": value?.retail_price && value?.retail_price != "" ? value?.retail_price : null,
                  "compare_price": value?.compare_price && value?.compare_price != "" ? value?.compare_price : null,
                   "center_diamond_price": value?.center_diamond_price === "" ? 0 : value?.center_diamond_price?.trim(),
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
                  "labour_charge": Number(value?.labour_charge) ?? 0,
                  "retail_price": value?.retail_price && value?.retail_price != "" ? value?.retail_price : null,
                  "compare_price": value?.compare_price && value?.compare_price != "" ? value?.compare_price : null,
                   "center_diamond_price": value?.center_diamond_price === "" ? 0 : value?.center_diamond_price?.trim(),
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
            "setting_diamond_shapes": centerDiamondData?.shape?.map((shape: any) => shape.id ?? null),
            "setting_diamond_sizes": centerDiamondData?.size?.map((size: any) => size.id ?? null),
            "is_single": isProductVariantSwitchEnabled ? "1" : "0",
            "is_choose_setting": "1",
            "Short_Description": productSortDes,
            "long_description": editerData,
            "tag": keyword.map((id) => id.id)[0] != null ? keyword.map((id) => id.id) : null,
            "gender": gender.map((id) => id.id)[0] == null ? false : gender.map((id) => id.id),
            "id_brand": brandType ? brandType : null,
            "discount_type": discountType,
            "discount_value": discountValue,
            "collection": collectionName.map((id) => id.id)[0] != null ? collectionName.map((id) => id.id) : [],
            product_categories: inputFields.map((value: any) => {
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
            "making_charge": 0,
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
            "settingStyleType": settingType.map((id) => id.id)[0] == null ? false : settingType.map((id) => id.id),
            "size": itemSize.map((value) => value.id)[0] == null ? [] : itemSize.map((value) => value.id),
            "product_type": Product_type.Two,
            "length": itemLength.map((value) => value.id)[0] == null ? [] : itemLength.map((value) => value.id),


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
                      "id_size": value?.id_size && value?.id_size !== "" ? value?.id_size : null,
                      "id_length": value?.id_length && value?.id_length !== "" ? value?.id_length : null,
                      "id_metal": value?.id_metal && value?.id_metal !== "" ? value?.id_metal : null,
                      "id_karat": value?.id_karat && value?.id_karat !== "" ? value?.id_karat : null,
                      "quantity": value?.quantity && value?.quantity !== "" ? value?.quantity : null,
                      "side_dia_weight": value?.side_dia_weight && value?.side_dia_weight !== "" ? value?.side_dia_weight : null,
                      "side_dia_count": value?.side_dia_count && value?.side_dia_count !== "" ? value?.side_dia_count : null,
                      "id_metal_tone": value?.id_metal_tone && value?.id_metal_tone !== "" ? value?.id_metal_tone : null,
                      "metal_weight": value?.metal_weight && value?.metal_weight !== "" ? value?.metal_weight : null,
                      "labour_charge": Number(value?.labour_charge) ?? 0,
                      "retail_price": value?.retail_price && value?.retail_price !== "" ? value?.retail_price : null,
                      "compare_price": value?.compare_price && value?.compare_price !== "" ? value?.compare_price : null,
                       "center_diamond_price": value?.center_diamond_price === "" ? 0 : value?.center_diamond_price?.trim(),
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
                      quantity: value?.quantity !== "" ? value?.quantity : null,
                      side_dia_weight: value?.side_dia_weight ?? null,
                      side_dia_count: value?.side_dia_count ?? null,
                      id_metal_tone: value?.id_metal_tone ?? null,
                      metal_weight: value?.metal_weight ?? null,
                      labour_charge: Number(value?.labour_charge) ?? 0,
                      retail_price: value?.retail_price !== "" ? value?.retail_price : null,
                      compare_price: value?.compare_price !== "" ? value?.compare_price : null,
                      is_deleted: finalVariantArrayData.length === 0 ? '0' : "1",
                       "center_diamond_price": value?.center_diamond_price === "" ? 0 : value?.center_diamond_price?.trim(),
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
                    is_deleted: "0",
                    "center_diamond_price": null,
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
            toast.error(data?.message);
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
        const metalDataDetail: any[] = inputFieldVariant.map((value: any) => {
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
                "labour_charge": Number(value?.labour_charge) ?? 0,
                "retail_price": value?.retail_price && value?.retail_price != "" ? value?.retail_price : null,
                "compare_price": value?.compare_price && value?.compare_price != "" ? value?.compare_price : null,
                 "center_diamond_price": value?.center_diamond_price === "" ? 0 : value?.center_diamond_price?.trim(),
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
                "labour_charge": Number(value?.labour_charge) ?? 0,
                "retail_price": value?.retail_price && value?.retail_price != "" ? value?.retail_price : null,
                "compare_price": value?.compare_price && value?.compare_price != "" ? value?.compare_price : null,
                 "center_diamond_price": value?.center_diamond_price === "" ? 0 : value?.center_diamond_price?.trim(),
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
                "labour_charge": Number(value?.labour_charge) ?? 0,
                "retail_price": value?.retail_price && value?.retail_price != "" ? value?.retail_price : null,
                "compare_price": value?.compare_price && value?.compare_price != "" ? value?.compare_price : null,
                 "center_diamond_price": value?.center_diamond_price === "" ? 0 : value?.center_diamond_price?.trim(),
                "is_deleted": checked?.[value?.id_metal] === true ? "0" : "1"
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
          "is_single": isProductVariantSwitchEnabled ? "1" : "0",
          "setting_diamond_shapes": centerDiamondData?.shape?.map((shape: any) => shape.id ?? null),
          "setting_diamond_sizes": centerDiamondData?.size?.map((size: any) => size.id ?? null),
          "tag": keyword.map((id) => id.id)[0] != null ? keyword.map((id) => id.id) : null,
          "gender": gender.map((id) => id.id)[0] == null ? false : gender.map((id) => id.id),
          "id_brand": brandType ? brandType : null,
          "discount_type": discountType,
          "discount_value": discountValue,
          "collection": collectionName.map((id) => id.id)[0] != null ? collectionName.map((id) => id.id) : [],
          product_categories: inputFields.map((value: any) => {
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
          "making_charge": 0,
          "finding_charge": findingCharge ? findingCharge : 0,
          "other_charge": otherCharge ? otherCharge : 0
        }

        let payload = {}

        payload = {
          "is_quantity_track": quntityTrackChecked,
          "quantity": quntityValue && quntityValue != "" ? quntityValue : null,
          "retail_price": retailPriceValue && retailPriceValue != "" ? retailPriceValue : null,
          "compare_price": comparePriceValue && comparePriceValue != "" ? comparePriceValue : null,
          "settingStyleType": settingType.map((id) => id.id)[0] == null ? false : settingType.map((id) => id.id),
          "size": itemSize.map((value) => value.id)[0] == null ? [] : itemSize.map((value) => value.id),
          "product_type": Product_type.Two,
          "length": itemLength.map((value) => value.id)[0] == null ? [] : itemLength.map((value) => value.id),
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
                    "id_size": value?.id_size && value?.id_size !== "" ? value?.id_size : null,
                    "id_length": value?.id_length && value?.id_length !== "" ? value?.id_length : null,
                    "id_metal": value?.id_metal && value?.id_metal !== "" ? value?.id_metal : null,
                    "id_karat": value?.id_karat && value?.id_karat !== "" ? value?.id_karat : null,
                    "quantity": value?.quantity && value?.quantity !== "" ? value?.quantity : null,
                    "side_dia_weight": value?.side_dia_weight && value?.side_dia_weight !== "" ? value?.side_dia_weight : null,
                    "side_dia_count": value?.side_dia_count && value?.side_dia_count !== "" ? value?.side_dia_count : null,
                    "id_metal_tone": value?.id_metal_tone && value?.id_metal_tone !== "" ? value?.id_metal_tone : null,
                    "metal_weight": value?.metal_weight && value?.metal_weight !== "" ? value?.metal_weight : null,
                    "labour_charge": Number(value?.labour_charge) ?? 0,
                    "retail_price": value?.retail_price && value?.retail_price !== "" ? value?.retail_price : null,
                    "compare_price": value?.compare_price && value?.compare_price !== "" ? value?.compare_price : null,
                     "center_diamond_price": value?.center_diamond_price === "" ? 0 : value?.center_diamond_price?.trim(),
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
                    "id_size": value?.id_size && value?.id_size !== "" ? value?.id_size : null,
                    "id_length": value?.id_length && value?.id_length !== "" ? value?.id_length : null,
                    "id_metal": value?.id_metal && value?.id_metal !== "" ? value?.id_metal : null,
                    "id_karat": value?.id_karat && value?.id_karat !== "" ? value?.id_karat : null,
                    "quantity": value?.quantity && value?.quantity !== "" ? value?.quantity : null,
                    "side_dia_weight": value?.side_dia_weight && value?.side_dia_weight !== "" ? value?.side_dia_weight : null,
                    "side_dia_count": value?.side_dia_count && value?.side_dia_count !== "" ? value?.side_dia_count : null,
                    "id_metal_tone": value?.id_metal_tone && value?.id_metal_tone !== "" ? value?.id_metal_tone : null,
                    "metal_weight": value?.metal_weight && value?.metal_weight !== "" ? value?.metal_weight : null,
                    "labour_charge": Number(value?.labour_charge) ?? 0,
                    "retail_price": value?.retail_price && value?.retail_price !== "" ? value?.retail_price : null,
                    "compare_price": value?.compare_price && value?.compare_price !== "" ? value?.compare_price : null,
                    is_deleted: finalVariantArrayData.length === 0 ? '0' : "1",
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
                  is_deleted: "0",
                  "center_diamond_price": null,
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
          toast.error(data?.message);
        }

      }
      catch (e: any) {
        toast.error(e.data?.message);
      }
      setLoader(false)

      return false;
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

  const onSubmitForm = () => {
    let isValid = true;

    setSubmitAttempted(true);



    if (centerDiamondChecked) {
      const isCenterValid = validateCenterDiamondFields();
      if (!isCenterValid) isValid = false;
    }

    if (sideDiamondChecked) {
      const isSideValid = validateSideDiamondFields();
      if (!isSideValid) isValid = false;
    }

    if (id === undefined && productId === 0) {
      if (!productName || !productSKU || longDesValidation < 20 || editerData === '' || keyword.length === 0 || !productSizeLenghtFilter) {
        const productNameError = productName?.trim() ? '' : 'Product name is required';
        const productSkuError = productSKU?.trim() ? '' : 'Product sku is required';
        const longDesError = longDesValidation >= 20 && editerData !== '' ? '' : 'Long description must be a 20 to 2000 characters!';
        const keyWordError = keyword.length !== 0 ? '' : 'Keyword is required';
        const centerDiamondDataError = centerDiamondData?.shape?.length === 0 ? 'Center diamond shapes is required' : '';
        const categoryError = productSizeLenghtFilter ? '' : 'Category is required';
        if (keyword.length === 0) {
          setErrorKeyWord(true)
        }
        if (centerDiamondData?.shape?.length === 0) {
          setIsCenterDiamondShape(true)
        }
        const newErrors = {
          title: productNameError,
          sku: productSkuError,
          longDescription: longDesError,
          keyWordError: keyWordError,
          categoryError: categoryError,
          centerDiamondDataError: centerDiamondDataError
        };
        setFormErrorData((prevState: any) => ({
          ...prevState,
          errors: newErrors
        }));
        scrollToFirstError(newErrors);
      } else {
        if (isValid) {
          addProductDetails();
        }

      }
    } else {
      if (!productName || !productSKU || longDesValidation < 20 || editerData === '' || keyword.length === 0 || !productSizeLenghtFilter || centerDiamondData?.shape?.length === 0) {
        const productNameError = productName?.trim() ? '' : 'Product name is required';
        const productSkuError = productSKU?.trim() ? '' : 'Product sku is required';
        const longDesError = longDesValidation >= 20 && editerData !== '' ? '' : 'Long description must be a 20 to 2000 characters!';
        const keyWordError = keyword.length !== 0 ? '' : 'Keyword is required';
        const categoryError = productSizeLenghtFilter ? '' : 'Category is required';
        const centerDiamondDataError = centerDiamondData?.shape?.length === 0 ? 'Center diamond shapes is required' : '';
        if (keyword.length === 0) {
          setErrorKeyWord(true)
        }
        if (centerDiamondData?.shape?.length === 0) {
          setIsCenterDiamondShape(true)
        }
        const newErrors = {
          title: productNameError,
          sku: productSkuError,
          longDescription: longDesError,
          keyWordError: keyWordError,
          categoryError: categoryError,
          centerDiamondDataError: centerDiamondDataError
        };
        setFormErrorData((prevState: any) => ({
          ...prevState,
          errors: newErrors
        }));
        scrollToFirstError(newErrors);
      } else {
        if (isValid) {
          editProductDetails();
        }
      }
    }
  }

  // Handle repited
  const addFields = () => {
    const categoryData = categorysList.filter((t: any) => t.parent_id === null)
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

  const centerDiamondHandleChange = (e: any) => {
    const isChecked = e.target.checked;
    setCenterDiamondChecked(isChecked);

    if (isChecked) {
      setDiamondGroupError([]);

      const restored = inputCenterDimandFields?.map((t: any) => ({
        ...t,
        is_deleted: "0",
      }));

      if (!restored || restored.length === 0) {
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
      } else {
        setInputCenterDimandFields(restored);
      }
    } else {
      setError((prevErrors: any) => ({
        ...prevErrors,
        centerDiamond: null,
      }));
      setDiamondGroupError([]);

      const updated = inputCenterDimandFields
        ?.map((t: any) => ({
          ...t,
          is_deleted: "1",
        }));

      setInputCenterDimandFields(updated);
    }
  }

  const sideDiamondHandleChange = (e: any) => {
    const isChecked = e.target.checked;
    setSideDiamondChecked(isChecked);

    if (isChecked) {
      setSideDiamondGroupError([]);

      const restored = inputSideDimandFields?.map((t: any) => ({
        ...t,
        is_deleted: "0",
      }));

      if (!restored || restored.length === 0) {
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
      } else {
        setInputSideDimandFields(restored);
      }
    } else {
      setError((prevErrors: any) => ({
        ...prevErrors,
        sideDiamond: null,
      }));
      setSideDiamondGroupError([]);

      const updated = inputSideDimandFields
        ?.map((t: any) => ({
          ...t,
          is_deleted: "1",
        }));

      setInputSideDimandFields(updated);
    }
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
    if (action == 'view') {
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

              // center_diamond_price: finalSizeData && finalSizeData != undefined && finalSizeData?.center_diamond_price ? finalSizeData?.center_diamond_price : null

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
                labour_charge: Number(finalSizeData?.labour_charge) ?? 0,
                side_dia_weight: finalSizeData?.side_dia_weight ?? null,
                side_dia_count: finalSizeData?.side_dia_count ?? null,
                retail_price: finalSizeData?.retail_price ?? retailPriceValue,
                compare_price: finalSizeData?.compare_price ?? comparePriceValue,
                center_diamond_price: finalSizeData?.center_diamond_price ?? null
              });
            }
          } else if (karatData?.metal_id === parseInt(silverToneId?.toString())) {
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
                labour_charge: Number(finalSizeData?.labour_charge) ?? 0,
                side_dia_weight: finalSizeData?.side_dia_weight ?? null,
                side_dia_count: finalSizeData?.side_dia_count ?? null,
                retail_price: finalSizeData?.retail_price ?? retailPriceValue,
                compare_price: finalSizeData?.compare_price ?? comparePriceValue,
                center_diamond_price: finalSizeData?.center_diamond_price ?? null
              });
            }
          } else if (karatData?.metal_id === parseInt(platinumToneId?.toString())) {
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
                labour_charge: Number(finalSizeData?.labour_charge) ?? 0,
                side_dia_weight: finalSizeData?.side_dia_weight ?? null,
                side_dia_count: finalSizeData?.side_dia_count ?? null,
                retail_price: finalSizeData?.retail_price ?? retailPriceValue,
                compare_price: finalSizeData?.compare_price ?? comparePriceValue,
                center_diamond_price: finalSizeData?.center_diamond_price ?? null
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
                labour_charge: Number(finalLengthData?.labour_charge) ?? 0,
                side_dia_weight: finalLengthData && finalLengthData != undefined && finalLengthData?.side_dia_weight ? finalLengthData?.side_dia_weight : null,
                side_dia_count: finalLengthData && finalLengthData != undefined && finalLengthData?.side_dia_count ? finalLengthData?.side_dia_count : null,
                retail_price: finalLengthData && finalLengthData != undefined && finalLengthData?.retail_price ? finalLengthData?.retail_price : retailPriceValue,
                compare_price: finalLengthData && finalLengthData != undefined && finalLengthData?.compare_price ? finalLengthData?.compare_price : comparePriceValue,
                center_diamond_price: finalLengthData?.center_diamond_price ?? null
              })
            }
          } else if (karatData?.metal_id === parseInt(silverToneId?.toString())) {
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
                labour_charge: Number(finalLengthData?.labour_charge) ?? 0,
                side_dia_weight: finalLengthData && finalLengthData != undefined && finalLengthData?.side_dia_weight ? finalLengthData?.side_dia_weight : null,
                side_dia_count: finalLengthData && finalLengthData != undefined && finalLengthData?.side_dia_count ? finalLengthData?.side_dia_count : null,
                retail_price: finalLengthData && finalLengthData != undefined && finalLengthData?.retail_price ? finalLengthData?.retail_price : retailPriceValue,
                compare_price: finalLengthData && finalLengthData != undefined && finalLengthData?.compare_price ? finalLengthData?.compare_price : comparePriceValue,
                center_diamond_price: finalLengthData?.center_diamond_price ?? null
              });
            }
          } else if (karatData?.metal_id === parseInt(platinumToneId?.toString())) {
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
                labour_charge: Number(finalLengthData?.labour_charge) ?? 0,
                side_dia_weight: finalLengthData && finalLengthData != undefined && finalLengthData?.side_dia_weight ? finalLengthData?.side_dia_weight : null,
                side_dia_count: finalLengthData && finalLengthData != undefined && finalLengthData?.side_dia_count ? finalLengthData?.side_dia_count : null,
                retail_price: finalLengthData && finalLengthData != undefined && finalLengthData?.retail_price ? finalLengthData?.retail_price : retailPriceValue,
                compare_price: finalLengthData && finalLengthData != undefined && finalLengthData?.compare_price ? finalLengthData?.compare_price : comparePriceValue,
                center_diamond_price: finalLengthData?.center_diamond_price ?? null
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
              labour_charge: Number(finalData?.labour_charge) ?? 0,
              side_dia_weight: finalData && finalData != undefined && finalData?.side_dia_weight ? finalData?.side_dia_weight : null,
              side_dia_count: finalData && finalData != undefined && finalData?.side_dia_count ? finalData?.side_dia_count : null,
              retail_price: finalData && finalData != undefined && finalData?.retail_price ? finalData?.retail_price : retailPriceValue,
              compare_price: finalData && finalData != undefined && finalData?.compare_price ? finalData?.compare_price : comparePriceValue,
              center_diamond_price: finalData?.center_diamond_price ?? null
            });
          }
        } else if (karatData?.metal_id === parseInt(silverToneId?.toString())) {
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
              labour_charge: Number(finalData?.labour_charge) ?? 0,
              side_dia_weight: finalData && finalData != undefined && finalData?.side_dia_weight ? finalData?.side_dia_weight : null,
              side_dia_count: finalData && finalData != undefined && finalData?.side_dia_count ? finalData?.side_dia_count : null,
              retail_price: finalData && finalData != undefined && finalData?.retail_price ? finalData?.retail_price : retailPriceValue,
              compare_price: finalData && finalData != undefined && finalData?.compare_price ? finalData?.compare_price : comparePriceValue,
              center_diamond_price: finalData?.center_diamond_price ?? null
            });
          }
        } else if (karatData?.metal_id === parseInt(platinumToneId?.toString())) {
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
              labour_charge: Number(finalData?.labour_charge) ?? 0,
              side_dia_weight: finalData && finalData != undefined && finalData?.side_dia_weight ? finalData?.side_dia_weight : null,
              side_dia_count: finalData && finalData != undefined && finalData?.side_dia_count ? finalData?.side_dia_count : null,
              retail_price: finalData && finalData != undefined && finalData?.retail_price ? finalData?.retail_price : retailPriceValue,
              compare_price: finalData && finalData != undefined && finalData?.compare_price ? finalData?.compare_price : comparePriceValue,
              center_diamond_price: finalData?.center_diamond_price ?? null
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
              labour_charge: old.labour_charge || combo.labour_charge,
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
              labour_charge: old.labour_charge || combo.labour_charge,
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
              labour_charge: old.labour_charge || combo.labour_charge,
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

  const currentpath = router.pathname

  const permissions = GetPermissions(currentpath)
  const isDisabled1 = Array.isArray(permissions) ? !permissions.some((permission: any) => permission.name_action === "Edit") : false;

  const productBasicDetails = () => {
    return (
      <>
        <Label16SemiBold sx={{ mb: 6 }}>Product Basic information</Label16SemiBold>
        <Grid container spacing={2}>
          {/* Parent SKU */}
          <Grid item xs={12} sm={6} sx={{ my: 3 }} ref={(el) => { if (el) inputRefs.current.productSKU = el.querySelector('input'); }}>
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
          <Grid item xs={12} sm={6} sx={{ my: 3 }} ref={(el) => { if (el) inputRefs.current.productName = el.querySelector('input'); }}>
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
          <Grid item xs={12} sm={12} sx={{ my: 3 }} ref={(el) => { if (el) inputRefs.current.longDescription = el; }}>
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
                value={editerData || ''}
                label={"Long Description"}
                validate={setLongDesValidation}
              />
              {longDesValidation < 20 && formErrorData?.errors.longDescription && <FormHelperText sx={{ color: 'error.main' }}>{formErrorData?.errors.longDescription}</FormHelperText>}
            </InputFieldWrapper>
          </Grid>
          {/* Tags */}
          <Grid item xs={12} sm={12} sx={{ my: 3 }} ref={(el) => { if (el) inputRefs.current.keyword = el; }}>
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
                      error={!productSizeLenghtFilter && !!formErrorData?.errors?.categoryError}
                      getOptionLabel={(option: any) => option.category_name || ''}
                      renderInput={(params: any) => <TccInput {...params} label="" error={!productSizeLenghtFilter && !!formErrorData?.errors?.categoryError} />}
                    />
                    {!productSizeLenghtFilter && formErrorData?.errors?.categoryError && (
                      <FormHelperText sx={{ color: 'error.main', mb: 4 }}>{formErrorData?.errors?.categoryError}</FormHelperText>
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

        <FormGroup row sx={{ mt: 4 }}>
          <FormControlLabel
            label='is single'
            control={
              <Switch
                disabled={isDisabled}
                checked={isProductVariantSwitchEnabled}
                onChange={(e) => setIsProductVariantSwitchEnabled(e.target.checked)}
              />
            }
          />
        </FormGroup>

        <Grid container spacing={2}>
          {/* Diamond Shape */}
          <Grid item xs={12} sm={6}>
            <InputFieldWrapper label={
              <>
                Select Diamond Shapes<span style={{ color: 'red' }}> *</span>
              </>
            }>
              <TCCAutoComplete
                readOnly={isDisabled}
                fullWidth
                multiple
                options={stoneShapeList}
                value={centerDiamondData?.shape}
                onChange={(event: any, newItem: any) => {
                  if (newItem.length !== 0) {
                    setIsCenterDiamondShape(false)
                  } else {
                    setIsCenterDiamondShape(true)
                  }
                  setCenterDiamondData((prev) => ({ ...prev, shape: newItem }));
                }}
                filterSelectedOptions
                size="small"
                id="autocomplete-diamond-shape"
                getOptionLabel={(option: any) => option.name || ""}
                error={isCenterDiamondShape}
                renderInput={(params: any) => <TextField {...params} />}
              />
              {centerDiamondData?.shape.length === 0 && formErrorData?.errors.centerDiamondDataError && (
                <FormHelperText sx={{ color: 'error.main' }}>{formErrorData?.errors.centerDiamondDataError}</FormHelperText>
              )}
            </InputFieldWrapper>
          </Grid>

          {/* Diamond Size */}
          <Grid item xs={12} sm={6}>
            <InputFieldWrapper label="Select Diamond Sizes">
              <TCCAutoComplete
                readOnly={isDisabled}
                fullWidth
                multiple
                options={caratSizeList}
                value={centerDiamondData?.size}
                onChange={(event: any, newItem: any) => {
                  setCenterDiamondData((prev) => ({ ...prev, size: newItem }));
                }}
                filterSelectedOptions
                size="small"
                id="autocomplete-diamond-size"
                getOptionLabel={(option: any) => option.name || ""}
                renderInput={(params: any) => <TextField {...params} />}
              />
            </InputFieldWrapper>
          </Grid>
        </Grid>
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
              type='number'
              label='Quantity'
              value={quntityValue}
              onChange={(e: any) => {
                setQuntityValue(e?.target?.value)
                const goldData = inputFieldGoldMetal.map((item: any) => {
                  return {
                    ...item,
                    quantity: e?.target?.value
                  };
                });
                setInputFieldGoldMetal(goldData)
                const silverData = inputFieldSilverMetal.map((item: any) => {
                  return {
                    ...item,
                    quantity: e?.target?.value
                  };
                });
                setInputFieldSilverMetal(silverData)
                const platinumData = inputFieldPlatinumMetal.map((item: any) => {
                  return {
                    ...item,
                    quantity: e?.target?.value
                  };
                });
                setInputFieldPlatinumMetal(platinumData)

              }}
              placeholder=''
            />
          </Grid>

          <Grid item xs={12} sm={3} sx={{ my: 3 }}>
            <TccInput
              type='number'
              InputProps={isDisabled}
              fullWidth
              label='Final Retail Price'
              value={retailPriceValue}
              onChange={(e: any) => {
                setRetailPriceValue(e?.target?.value)
                const goldData = inputFieldGoldMetal.map((item: any) => {
                  return {
                    ...item,
                    retail_price: e?.target?.value
                  };
                });
                setInputFieldGoldMetal(goldData)
                const silverData = inputFieldSilverMetal.map((item: any) => {
                  return {
                    ...item,
                    retail_price: e?.target?.value
                  };
                });
                setInputFieldSilverMetal(silverData)
                const platinumData = inputFieldPlatinumMetal.map((item: any) => {
                  return {
                    ...item,
                    retail_price: e?.target?.value
                  };
                });
                setInputFieldPlatinumMetal(platinumData)
              }}
              placeholder=''
            />
          </Grid>

          <Grid item xs={12} sm={3} sx={{ my: 3 }}>
            <TccInput
              type='number'
              InputProps={isDisabled}
              label='Final Compare Price'
              fullWidth
              value={comparePriceValue}
              onChange={(e: any) => {
                setComparePriceValue(e?.target?.value)
                const goldData = inputFieldGoldMetal.map((item: any) => {
                  return {
                    ...item,
                    compare_price: e?.target?.value
                  };
                });
                setInputFieldGoldMetal(goldData)
                const silverData = inputFieldSilverMetal.map((item: any) => {
                  return {
                    ...item,
                    compare_price: e?.target?.value
                  };
                });
                setInputFieldSilverMetal(silverData)
                const platinumData = inputFieldPlatinumMetal.map((item: any) => {
                  return {
                    ...item,
                    compare_price: e?.target?.value
                  };
                });
                setInputFieldPlatinumMetal(platinumData)
              }}
              placeholder=''
            />
          </Grid>

          <Grid item xs={12} sm={3} sx={{ my: 3 }}>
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

          {category && category.is_setting_style === '1' && <Grid item xs={12} sm={3} sx={{ my: 4 }}>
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
                            options={stoneShapeList}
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
                            options={stoneMMSize}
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
                            options={input?.colorList || stoneColor}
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
                            options={stoneClarity}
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
                            options={stoneCuts}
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
                            options={settingTypeList}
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
                          options={stoneList}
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
                          options={stoneShapeList}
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
                          options={stoneMMSize}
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
                          options={stoneColor}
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
                          <Grid item xs={12} sm={2} my={5}>
                            <Box sx={{ display: 'flex', gap: 4 }}>
                              <WebButton
                                sx={{ height: '38px', flex: 1 }}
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
                              <WebButton
                                sx={{ height: '38px', flex: 1 }}
                                variant='contained'
                                onClick={addSideDimandFields}>
                                +
                              </WebButton>
                            </Box>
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
          {metalGroupList.map(({ id, name }: any) => (
            <div key={'ID_' + id}>
              <FormControlLabel
                label={name}
                control={
                  <Checkbox
                    disabled={action == 'view' ? true : false}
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
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 4, gap: 4 }}>
                <Label16SemiBold>Gold</Label16SemiBold>
                <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                  {metalKaratList.map((karat: any) => (
                    <Button
                      key={karat.id}
                      variant={selectedGoldKarat === karat.id ? 'contained' : 'outlined'}
                      onClick={() => setSelectedGoldKarat(karat.id)}
                      size='small'
                      sx={{ textTransform: 'capitalize', borderRadius: '20px' }}
                    >
                      {karat.name}
                    </Button>
                  ))}
                </Box>
              </Box>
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
                        Center Diamond Total Price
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
                      {labourChargeData?.[goldToneId] === ChargeType?.Fixed && <TableCell align='center' sx={{
                        minWidth: 200,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        Labour charge
                      </TableCell>}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {inputFieldGoldMetal.map((input: any, index: number) => {
                      if (selectedGoldKarat && input.id_karat !== selectedGoldKarat) return null;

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
                                const data = [...inputFieldGoldMetal]
                                data[index] = { ...data[index], quantity: sanitizeNonNegativeNumber(e?.target?.value) }
                                setInputFieldGoldMetal(data)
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
                                const data = [...inputFieldGoldMetal]
                                data[index] = { ...data[index], metal_weight: sanitizeNonNegativeNumber(e?.target?.value) }
                                setInputFieldGoldMetal(data)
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
                                const data = [...inputFieldGoldMetal]
                                data[index] = { ...data[index], side_dia_weight: e?.target?.value }
                                setInputFieldGoldMetal(data)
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
                                const data = [...inputFieldGoldMetal]
                                data[index] = { ...data[index], side_dia_count: e?.target?.value }
                                setInputFieldGoldMetal(data)
                              }}
                              placeholder=''
                            />
                          </TableCell>

                          <TableCell>
                            <TccInput
                              type='number'
                              label='Center Diamond Total Price'
                              InputProps={isDisabled}
                              value={input?.center_diamond_price || ""}
                              onChange={(e: any) => {
                                const data = [...inputFieldGoldMetal]
                                data[index] = { ...data[index], center_diamond_price: e?.target?.value }
                                setInputFieldGoldMetal(data)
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
                                const data = [...inputFieldGoldMetal]
                                data[index] = { ...data[index], retail_price: e?.target?.value }
                                setInputFieldGoldMetal(data)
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
                                const data = [...inputFieldGoldMetal]
                                data[index] = { ...data[index], compare_price: e?.target?.value }
                                setInputFieldGoldMetal(data)
                              }}
                              placeholder=''
                            />
                          </TableCell>
                          {labourChargeData?.[goldToneId] === ChargeType?.Fixed && <TableCell>
                            <TccInput
                              type='number'
                              label='Labour Charge'
                              InputProps={isDisabled}
                              value={input?.labour_charge ?? ''}
                              onChange={(e: any) => {
                                const data = [...inputFieldGoldMetal]
                                data[index] = { ...data[index], labour_charge: sanitizeNonNegativeNumber(e?.target?.value) }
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
                        Center Diamond Total Price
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
                      {labourChargeData?.[silverToneId] === ChargeType?.Fixed && <TableCell align='center' sx={{
                        minWidth: 200,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        Labour charge
                      </TableCell>}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {inputFieldSilverMetal.map((input: any, index: number) => {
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
                                data[index].quantity = sanitizeNonNegativeNumber(event?.target?.value)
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
                                data[index].metal_weight = sanitizeNonNegativeNumber(event?.target?.value)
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
                              label='Center Diamond Total Price'
                              InputProps={isDisabled}
                              value={input?.center_diamond_price || ""}
                              onChange={(event: any) => {
                                const data = [...inputFieldSilverMetal]
                                data[index].center_diamond_price = event?.target?.value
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
                          {labourChargeData?.[silverToneId] === ChargeType?.Fixed && <TableCell>
                            <TccInput
                              type='number'
                              label='Labour Charge'
                              InputProps={isDisabled}
                              value={input?.labour_charge ?? ''}
                              onChange={(event: any) => {
                                const data = [...inputFieldSilverMetal]
                                data[index].labour_charge = sanitizeNonNegativeNumber(event?.target?.value)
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
                        Center Diamond Total Price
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
                      {labourChargeData?.[platinumToneId] === ChargeType?.Fixed && <TableCell align='center' sx={{
                        minWidth: 200,
                        backgroundColor: "#F5FAFF",
                        border: 0

                      }}>
                        Labour charge
                      </TableCell>}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {inputFieldPlatinumMetal.map((input: any, index: number) => {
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
                              label='Metal Tone'
                              disabled={true}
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
                                data[index].quantity = sanitizeNonNegativeNumber(event?.target?.value)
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
                                data[index].metal_weight = sanitizeNonNegativeNumber(event?.target?.value)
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
                              label='Center Diamond Total Price'
                              InputProps={isDisabled}
                              value={input?.center_diamond_price || ""}
                              onChange={(event: any) => {
                                const data = [...inputFieldPlatinumMetal]
                                data[index].center_diamond_price = event?.target?.value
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
                          {labourChargeData?.[platinumToneId] === ChargeType?.Fixed && <TableCell>
                            <TccInput
                              type='number'
                              label='Labour Charge'
                              InputProps={isDisabled}
                              value={input?.labour_charge ?? ''}
                              onChange={(event: any) => {
                                const data = [...inputFieldPlatinumMetal]
                                data[index].labour_charge = sanitizeNonNegativeNumber(event?.target?.value)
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

  const ProductSeo = () => {
    return (
      <>
        <Label16SemiBold sx={{ mb: 6 }}>Product SEO</Label16SemiBold>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4} sx={{ my: 3 }}>
            <TccInput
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
                  value.map((option: string, index: number) => (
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

          {/************* Other Details *************/}
          {category && (
            <Card sx={{ my: 4 }}>
              <CardContent>{OtherDetails()}</CardContent>
            </Card>
          )}

          {/************* Diamond  Details *************/}
          <Card sx={{ my: 4 }}>
            <CardContent>{DiamondDetails()}</CardContent>
          </Card>

          {/************* Metal Details *************/}
          <Card sx={{ my: 4 }}>
            <CardContent>{MetalDetails()}</CardContent>
          </Card>

          {/************* Additional Info *************/}
          <Card sx={{ my: 4 }}>
            <CardContent>{AdditionalInfo()}</CardContent>
          </Card>

          {/************* SEO *************/}
          <Card sx={{ my: 4 }}>
            <CardContent>{ProductSeo()}</CardContent>
          </Card>

         { action != 'view' &&
          <Box sx={{ width: '100%', display: 'flex', justifyContent: 'end' }}>
            <WebButton variant='contained' onClick={onSubmitForm} isLoading={loader}>
              Submit
            </WebButton>
          </Box>}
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

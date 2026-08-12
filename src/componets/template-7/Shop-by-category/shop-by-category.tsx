import React, { useRef } from "react";
import { useState, useEffect } from 'react'
import { Autocomplete, Box, Grid, IconButton, Switch, TextField, Typography } from "@mui/material";
import { Icon } from "@iconify/react"
import toast from "react-hot-toast";
import { appErrors } from "src/AppConstants";
import { ICommonPagination } from "src/data/interface";
import { ADD_PRODUCT_DROPDOWN_LIST, PRODUCT_SKU_LIST, PRODUCT_SKU_LIST_TEMP_6, TEMPLATE_SEVEN_BANNER_ADD, TEMPLATE_SEVEN_GET_ALL_OFFER, TEMPLATE_SEVEN_LUMINOUS_DEL, TEMPLATE_SEVEN_LUMINOUS_EDIT, TEMPLATE_SEVEN_LUMINOUS_GET, TEMPLATE_SEVEN_LUMINOUS_POST, TEMPLATE_SEVEN_PRODUCT_CATEGORY_DEL, TEMPLATE_SEVEN_PRODUCT_CATEGORY_GET, TEMPLATE_SEVEN_PRODUCT_CATEGORY_PATCH, TEMPLATE_SEVEN_PRODUCT_CATEGORY_POST, TEMPLATE_SEVEN_PRODUCT_CATEGORY_POST_EDIT, TEMPLATE_SEVEN_PRODUCT_GET, TEMPLATE_SEVEN_PRODUCT_SECTION_POST, TEMPLATE_SEVEN_STUNNING_DESIGN, TEMPLATE_SEVEN_STUNNING_DESIGN_POST, TEMPLATE_SEVEN_TOPOFFER_DELETE, TEMPLATE_SEVEN_TOPOFFER_EDIT, TEMPLATE_SEVEN_TOPOFFER_PATCH, TEMPLATE_TWO_BANNER_ADD, TEMPLATE_TWO_BANNER_DELETE, TEMPLATE_TWO_BANNER_EDIT, TEMPLATE_TWO_BANNER_GET_ALL, TEMPLATE_TWO_BANNER_STATUS } from "src/services/AdminServices";
import DeleteDataModel from "src/customComponents/delete-model";
import { useForm } from "react-hook-form";
import { getWebSetting } from "src/utils/helper";
import { useRouter } from "next/router";
import { usePermissions } from "src/customComponents/IsDisabled";
import { Label14Medium } from "src/componets/typography";
import WebButton from "src/componets/Button";
import TccSelect from "src/customComponents/Form-Elements/select";

const ShopByCategory = () => {
  const router = useRouter()
  const currentpath = router.pathname
  const { isDisabledAdd, isDisabledEdit, isDisabledDel } = usePermissions(currentpath)
  const [productId, setProductId] = useState(0)
  const [stateValue, setStateValue] = useState({
    styleData: [],
    categoryData: [],
    collectionData: []
  })

  const [selectedCategoryid, setSelectedCategoryId] = useState('')
  const [skuList, setSkuList] = useState<any>([])
  const [productList, setProductList] = useState<any>([])
  const [categoryId, setCategoryId] = useState(0)
  const [editableRowId, setEditableRowId] = useState<number | null>(null);
  const [selectedValue, setSelectedValue] = useState<any>({});
  const [bannerSectionValue, setBannerSectionValue] = useState([
    {
      id: '',
      title: '',
      sub_title: '',
      sub_heading: '',
      button_label: '',
      description: '',
      imageFile: '',
      getImageShow: '',
      removeImage: '0',
      is_active: false,
      button_color: '#000000',
      button_text_color: '#000000',
      sort_order: '',
      is_button_transparent: false,
      button_hover_color: '#000000',
      button_text_hover_color: '#000000',
      collectionId: '',

    }
  ])

  const [showModel, setShowModel] = useState(false)
  const [isLoader, setIsLoader] = useState(false)

  const {
    control,
    setValue,
    reset,
    handleSubmit,
    formState: { errors }
  } = useForm({
  })

  // Add Banner Section API with Validation
  const addBannerApi = async (data: any) => {
    setIsLoader(true);

    // Validate new rows (id < 0)
    for (const row of rows) {
      if (row.id < 0) { // Check if row is new
        if (!row.id_categories) {
          toast.error("Category is required for new rows.");
          setIsLoader(false);

          return;
        }
        if (!row.id_products || row.id_products.length === 0) {
          toast.error("At least one product must be selected for new rows.");
          setIsLoader(false);

          return;
        }
      }

      const productIds = Array.isArray(row.id_products) ? row.id_products : [];
      if (productIds.length > 4) {
        toast.error("You can add a maximum of 4 products per category.");
        setIsLoader(false);

        return;
      }
    }

    const payload = {
      products_and_category: rows.map((row: any) => ({
        id_products: row.id_products,
        id_categories: row.categoryId || row.id_categories,
        is_active: row.is_active,
        sort_order: row.sort_order,
      })),
    };

    try {
      const response = await TEMPLATE_SEVEN_PRODUCT_CATEGORY_POST(payload);
      if (response.code === 200 || response.code === "200") {
        getAllBannerDataApi({ no_pagination: 1 });
        getProductsApi({ no_pagination: 1 });
        toast.success(response?.message || "Saved successfully");
      } else {
        toast.error(response?.message || "Something went wrong");
      }
    } catch (e: any) {
      console.error(e);
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    } finally {
      setIsLoader(false);
    }

    return false;
  };

  const dropDownDataApi = async () => {
    try {
      const data = await ADD_PRODUCT_DROPDOWN_LIST()
      if (data.code === 200 || data.code === '200') {
        setStateValue(prevState => ({
          ...prevState,
          styleData: data.data.setting_type_list,
          categoryData: data.data.categoryList,
          collectionData: data.data.collection
        }))
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      console.error(e);

      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }

  useEffect(() => {
    dropDownDataApi()
  }, [])

  // Get Banner section API
  const getProductsApi = async (mbpagination: ICommonPagination) => {
    try {
      const response = await TEMPLATE_SEVEN_PRODUCT_GET(mbpagination)
      setProductList(response?.data?.products)

    } catch (error) {

    }
  }
  useEffect(() => {
    getProductsApi({ no_pagination: 1 })
  }, [])
  const getAllBannerDataApi = async (bPagination: ICommonPagination) => {
    try {
      const data = await TEMPLATE_SEVEN_PRODUCT_CATEGORY_GET(bPagination);
      if (data.code === 200 || data.code === "200") {
        const updatedRows = data.data?.map((item: any) => ({
          id_products: item.id_products?.map((prod: any) => prod.id),
          id_categories: item.id_categories || null,
          is_active: item.is_active,
          sort_order: item.sort_order,
          id: item.id
        }));
        setRows(updatedRows)
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      console.error(e);

      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }
  }

  useEffect(() => {
    getAllBannerDataApi({ no_pagination: 1 })
  }, [])

  useEffect(() => {
    if (selectedValue?.sort_order === '' || selectedValue === undefined) {
      setValue("title", bannerSectionValue[0]?.title)
      setValue("sort_order", bannerSectionValue[0]?.sort_order)
      setValue("sub_title", bannerSectionValue[0]?.sub_title)
      setSelectedValue({
        id: bannerSectionValue[0]?.id,
        title: bannerSectionValue[0]?.title,
        sub_title: bannerSectionValue[0]?.sub_title,
        button_label: bannerSectionValue[0]?.button_label === "undefined" ? '' : bannerSectionValue[0]?.button_label,
        description: bannerSectionValue[0]?.description === "undefined" ? '' : bannerSectionValue[0]?.description,
        sub_heading: bannerSectionValue[0]?.sub_heading === "undefined" ? '' : bannerSectionValue[0]?.sub_heading,
        imageFile: bannerSectionValue[0]?.imageFile,
        getImageShow: bannerSectionValue[0]?.getImageShow,
        removeImage: '0',
        is_active: false,
        button_color: bannerSectionValue[0]?.button_color === "undefined" ? '#000000' : bannerSectionValue[0]?.button_color,
        button_text_color: bannerSectionValue[0]?.button_text_color === "undefined" ? '#000000' : bannerSectionValue[0]?.button_text_color,
        sort_order: bannerSectionValue[0]?.sort_order,
        is_button_transparent: false,
        button_hover_color: bannerSectionValue[0]?.button_hover_color === "undefined" ? '#000000' : bannerSectionValue[0]?.button_hover_color,
        button_text_hover_color: bannerSectionValue[0]?.button_text_hover_color === "undefined" ? '#000000' : bannerSectionValue[0]?.button_text_hover_color,
      })
    }
  }, [bannerSectionValue, selectedValue])

  // Edit Banner section API
  const editBannerDataApi = async (data: any) => {
    setIsLoader(true);

    for (const row of rows) {
      const productIds = Array.isArray(row.id_products)
        ? row.id_products.map((p: any) => (typeof p === "object" ? p.id : p))
        : [];

      if (productIds?.length > 4) {
        toast.error("You can add a maximum of 4 products per category.");
        setIsLoader(false);

        return;
      }
    }

    const payload = {
      products_and_category: rows.map((row: any) => ({
        id_products: row.id_products.map((p: any) =>
          typeof p === "object" ? p.id : p
        ),
        id_categories: row.categoryId || row.id_categories,
        is_active: row.is_active,
        sort_order: row.sort_order,
      })),
    };

    try {
      const data = await TEMPLATE_SEVEN_PRODUCT_CATEGORY_POST_EDIT(payload);
      if (data?.code === 200 || data?.code === "200") {
        getAllBannerDataApi({ no_pagination: 1 });
        toast.success(data?.message);
      } else {
        toast.error(data?.data?.message);
      }
    } catch (e: any) {
      console.error(e);

      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    } finally {
      setIsLoader(false);
    }

    return false;
  };

  // Banner section status API
  const activeStatusDataApi = async (categoryId: number, checked: boolean) => {
    const payload = {
      is_active: checked ? '1' : '0',
    };

    try {
      const datas = await TEMPLATE_SEVEN_PRODUCT_CATEGORY_PATCH(categoryId, payload);
      if (datas.code === 200 || datas.code === "200") {
        toast.success("Successfully updated");
        getAllBannerDataApi({ no_pagination: 1 });

        return true;
      } else {
        toast.error(datas.message || "Update failed");
      }
    } catch (error) {
      console.error(error);

      return toast.error(appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  };

  // Banner section Delete API
  const deleteBannerDataApi = async () => {
    try {
      const data = await TEMPLATE_SEVEN_PRODUCT_CATEGORY_DEL(categoryId);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        setShowModel(!showModel)
        setSelectedValue({})
        getAllBannerDataApi({ no_pagination: 1 })
      } else {
        toast.error(data.message)
      }
    } catch (error) {
    }
  }
  const colorInputRef = useRef<HTMLInputElement>(null);
  const handleColorCircleClick = () => {
    if (colorInputRef.current) {
      colorInputRef.current.click();
    }
  };

  const dropDownApi = async () => {
    try {
      const data = await PRODUCT_SKU_LIST()
      if (data.code === 200 || data.code === '200') {
        setSkuList(data.data)
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      console.error(e);

      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    }

    return false
  }

  useEffect(() => {
    dropDownApi()
  }, [])

  const handleEditorChange = (editor: any) => {
    const data = editor
    setSelectedValue((prev: any) => ({
      ...prev,
      description: data,
    }))
  }

  const onSubmit = (data: any) => {
    // Validate new rows before submission
    for (const row of rows) {
      if (row.id < 0) { // Check if row is new
        if (!row.id_categories) {
          toast.error("Category is required for new rows.");

          return;
        }
        if (!row.id_products || row.id_products.length === 0) {
          toast.error("At least one product must be selected for new rows.");

          return;
        }
      }
    }

    if (selectedValue.id) {
      editBannerDataApi(data)
    } else {
      addBannerApi(data)
    }
  }

  const [rows, setRows] = useState<Array<{
    id: number,
    sort_order: string;
    id_categories: string;
    id_products: number[];
    is_active: boolean;
  }>>([
    {
      sort_order: '',
      id_categories: '',
      id_products: [],
      is_active: true,
      id: 0
    },
  ]);

  const handleRowChange = (index: number, key: string, value: any) => {
    const updatedRows = [...rows];
    if (key in updatedRows[index]) {
      (updatedRows[index] as any)[key] = value;
      setRows(updatedRows);
    }
  };

  const addNewRow = () => {
    const newId = Date.now() * -1;
    const newRow = {
      sort_order: '',
      id_categories: '',
      id_products: [],
      is_active: true,
      id: newId
    };

    setRows(prev => [...prev, newRow]);
    setEditableRowId(newId);
  };

  const deleteRow = (id: any) => {
    const updatedRows = rows.filter((r) => r.id !== id);
    setRows(updatedRows);
    if (editableRowId === id) setEditableRowId(null);
  };

  return (
    <>
      <Box>
        <Box
          sx={{
            borderRadius: 2,
            padding: 4,
            mt: 4,
          }}
        >
          <Typography
            variant="h6"
            sx={{
              fontWeight: 600,
              mb: 3,
              color: "#161616",
              borderBottom: "2px solid #E0E0E0",
              pb: 1
            }}
          >
            Add Products
          </Typography>

          <form onSubmit={handleSubmit(onSubmit)}>
            {rows.map((row, index) => (
              <Grid key={index} container spacing={2} sx={{ mt: 2, mb: 1, pb: 1 }}>
                {/* Sort Order */}
                <Grid item xs={2}>
                  <Box display="flex" flexDirection="column" gap={1}>
                    <Label14Medium sx={{ color: '#161616' }}>Sort Order</Label14Medium>
                    <TextField
                      disabled={editableRowId !== row.id}
                      fullWidth
                      size="small"
                      type="number"
                      value={row.sort_order}
                      onChange={(e) => handleRowChange(index, 'sort_order', e.target.value)}
                    />
                  </Box>
                </Grid>

                {/* Category */}
                <Grid item xs={3.5}>
                  <Box display="flex" flexDirection="column" gap={1}>
                    <Label14Medium sx={{ color: '#161616' }}>Select Category</Label14Medium>
                    <TccSelect
                      disabled={editableRowId !== row.id}
                      fullWidth
                      inputLabel="Select Category"
                      value={row.id_categories}
                      id="controlled-select"
                      onChange={(e: any) => {
                        const selectedRow = rows[index];
                        setSelectedCategoryId(e.target.value);
                        const updatedRows = [...rows];
                        updatedRows[index].id_categories = e.target.value;
                        updatedRows[index].id_products = [];
                        setRows(updatedRows);
                      }}
                      title="category_name"
                      Options={stateValue.categoryData.filter((value: any) => value.parent_id === null)}
                    />
                  </Box>
                </Grid>

                {/* Product */}
                <Grid item xs={4}>
                  <Box display="flex" flexDirection="column" gap={1}>
                    <Label14Medium sx={{ color: '#161616' }}>Select Product</Label14Medium>
                    <Autocomplete
                      multiple
                      fullWidth
                      disabled={editableRowId !== row.id}
                      options={skuList.filter((product: any) => product.category?.id === row.id_categories)}
                      value={skuList.filter((item: any) => row.id_products?.includes(item.id))}
                      onChange={(event, newValue) => {
                        const ids = newValue.map((item: any) => item.id);
                        handleRowChange(index, 'id_products', ids);
                      }}
                      getOptionLabel={(option: any) => option?.sku}
                      size="small"
                      renderInput={(params: any) => <TextField {...params} />}
                      filterSelectedOptions
                    />
                  </Box>
                </Grid>

                <Grid item xs="auto">
                  <Box display="flex" flexDirection="column" alignItems="center" gap={1}>
                    <Label14Medium sx={{ color: '#161616' }}>Status</Label14Medium>
                    <Switch
                      disabled={isDisabledEdit || row.id < 0} // Disable for new rows
                      checked={String(row?.is_active) === '1' || row?.is_active === true}
                      onChange={(e, check) => {
                        const selectedRow = rows[index];
                        handleRowChange(index, 'is_active', check);
                        activeStatusDataApi(selectedRow?.id, check);
                      }}
                    />
                  </Box>
                </Grid>

                <Grid item xs="auto">
                  <Box display="flex" flexDirection="column" alignItems="center" gap={1}>
                    <Label14Medium sx={{ color: '#161616' }}>Actions</Label14Medium>
                    <Box display="flex" gap={1}>
                      <IconButton
                        disabled={isDisabledDel}
                        color="error"
                        onClick={() => {
                          deleteRow(row.id);
                        }}
                      >
                        <Icon icon='tabler:trash' fontSize='1.3rem' color='#B00101' />
                      </IconButton>

                      <IconButton
                        disabled={isDisabledEdit}
                        color="primary"
                        onClick={() => {
                          const selectedRow = rows[index];
                          setEditableRowId(prev => prev === selectedRow.id ? null : selectedRow.id);
                          setSelectedValue(selectedRow);
                          setCategoryId(selectedRow?.id);
                        }}
                      >
                        <Icon icon="tabler:edit" fontSize="1.3rem" color="black" />
                      </IconButton>
                    </Box>
                  </Box>
                </Grid>
              </Grid>
            ))}
            <WebButton sx={{ cursor: 'pointer' }} disabled={isDisabledAdd} onClick={addNewRow}>
              <span style={{ borderBottom: '1px solid black', color: 'black' }}>+ Add Another</span>
            </WebButton>

            <Box sx={{ display: 'flex', justifyContent: 'end', mt: 4 }}>
              <WebButton isLoading={isLoader}
                disabled={selectedValue?.id ? isDisabledEdit : isDisabledAdd}
                type='submit'
                variant='contained'
              >
                <span style={{ marginLeft: '4px', fontSize: '14px !important' }}>
                  {selectedValue?.id ? 'Save' : 'Submit'}
                </span>
              </WebButton>
            </Box>
          </form>
          <DeleteDataModel showModel={showModel} toggle={(show: any) => setShowModel(show)} onClick={deleteBannerDataApi} />
        </Box>
      </Box>
    </>
  )
}
export default ShopByCategory;

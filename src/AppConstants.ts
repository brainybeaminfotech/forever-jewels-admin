import { number } from 'yup'
import { ENCRYPT_DECRYPT_IV, ENCRYPT_DECRYPT_KEY } from './AppConfig'
import CryptoJS from 'crypto-js'

export const apiEndPoints = {
  // ** Auth
  SUPER_ADMIN_OTP: 'otp-verified/admin',
  RESEND_OTP: 'reSend/Opt',
  GET_ACCESS_MENU_ITEMS: 'user-access-menu-items',
  LOGIN: 'login',
  CHANGE_PASSWORD: 'change-password',
  FORGOT_PASSWORD: 'forgot-password',
  RESET_PASSWORD: 'reset-password',

  // Offer and Discount
  OFFER_AND_DISCOUNT: 'admin/offer-and-discount',
  GENERATE_RANDOM_CODE: "/admin/generateCouponCode",

  // ** Roles
  GET_ALL_ROLES: 'admin/roles',
  GET_ALL_ROLES_USER: 'admin/user-management/roles',
  GET_ALL_MENU_ITEMS: 'admin/menu-items',
  GET_ALL_ACTIONS: 'admin/actions',
  ROLE_CONFIGURATION: 'admin/role-configuration',
  BUSINESS_USER: 'admin/business-user',

  // ** other
  GET_MASTER_LIST_DATA: 'admin/config-master-list',
  GET_MASTER_LIST_DATA_RING: 'admin/earring/config-master-list',
  GET_MASTER_LIST_DATA_THREE_STONE: 'admin/three-stone/config-master-list',
  GET_MASTER_LIST_DATA_ETERNITY: 'admin/eternity/config-master-list',
  GET_MASTER_LIST_DATA_BRACELET: 'admin/bracelete/config-master-list',
  GET_MASTER_LIST_DATA_PENDENT: 'admin/pendent/config-master-list',
  GET_MASTER_LIST_DATA_SINGLE_DYNAMIC: 'admin/single-dynamic/config-master-list',
  GET_MASTER_LIST_DATA_HLD: 'admin/hld/config-master-list',



  // ** masters
  // carat size
  CARAT_SIZE: 'admin/attribute/carat-size',
  METAL_TONE: 'admin/attribute/metal-tone',

  METAL_TONE_ALL: 'admin/frontend-setting/attribute/metal-tone?no_pagination=1',
  METAL_TONE_MASTER: 'admin/metal-tone/attribute/metal-master-list',

  // gold karat
  GOLD_KT: 'admin/attribute/gold-karat',
  GOLD_KT_MASTER: 'admin/metal-karat/attribute/metal-master-list',

  GOLD_KT_MASTER_SETTING: 'admin/attribute/metal-master-list',

  // setting type
  SETTING_STYLE: 'admin/attribute/setting-type',

  // shank
  SHANKS: 'admin/attribute/shank',

  // head
  HEAD: 'admin/attribute/head',

  // stone
  STONE: 'admin/attribute/stone',
  GEMSTONES_DROPDOWN: 'admin/attribute/stone-list',
  GEMSTONES_DROPDOWN_WISHIST: 'admin/wishlist/attribute/stone-list',

  // stone type
  STONE_TYPE: 'admin/stone-type-master',

  // diamond shape
  DIAMOND_SHAPE: 'admin/attribute/diamond-shape',

  // clarity
  CLARITY: 'admin/attribute/clarity',

  // cut
  CUT: 'admin/attribute/cut',

  // setting carat weight
  SETTING_WEIGHT: 'admin/attribute/setting-weight',

  // color
  COLOR: 'admin/attribute/color',

  // brand
  BRAND: 'admin/attribute/brand',
  BRAND_DROPDOWN_LIST: 'admin/attribute/brand-list',

  // ** coupon
  COUPON: 'admin/coupon',

  // ** settings
  PAGE_SETTINGS: 'admin/page',
  PAGE_SETTINGS_MENUS: 'admin/menus/page',

  RESTRICT_STATUS: 'admin/restrict-page',
  PAGE_LIST_DROPDOWN_LIST: 'admin/page-list',
  META_TAG: 'admin/meta-data',

  // ** currency
  MULTI_CURRENCY: 'admin/currency',
  DEAFULT_MULTI_CURRENCY: 'admin/currency/default',

  // ** FAQ
  FAQ: 'admin/faq-question-answer',
  FAQ_CATEGORY: 'admin/faq-category',

  // collection
  COLLECTION: 'admin/attribute/collection',

  BANNER: 'admin/banners',
  BANNER_EDIT: 'admin/banners/edit',
  BANNER_DELETE: 'admin/banners/delete',
  BANNER_STATUS: 'admin/banners/status',

  // product section for temp 1
  TEMP_ONE_PRODUCT_SECTION: 'admin/banners/product',
  TEMP_ONE_NEW_ARIVALS: 'admin/banners/new-product',
  TEMPLATE_TWO_BANNER_ADD: 'admin/template/two/banners',
  TEMPLATE_TWO_BANNER_GET_ALL: 'admin/template/two/banners',
  TEMPLATE_TWO_BANNER_EDIT: 'admin/template/two/banners/edit',
  TEMPLATE_TWO_BANNER_DELETE: 'admin/template/two/banners/delete',
  TEMPLATE_TWO_BANNER_STATUS: 'admin/template/two/banners/status',

  TEMPLATE_TWO_HOME_ABOUT_BANNER_ADD: 'admin/template/two/home-about/banners',
  TEMPLATE_TWO_HOME_ABOUT_BANNER_GET_ALL: 'admin/template/two/home-about/banners',
  TEMPLATE_TWO_HOME_ABOUT_BANNER_EDIT: 'admin/template/two/home-about/banners/edit',
  TEMPLATE_TWO_HOME_ABOUT_BANNER_DELETE: 'admin/template/two/home-about/banners/delete',
  TEMPLATE_TWO_HOME_ABOUT_BANNER_STATUS: 'admin/template/two/home-about/banners/status',

  TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_ADD: 'admin/template/two/home-about/featureSection/add',
  TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_GET_ALL: 'admin/template/two/home-about/featureSection',
  TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_EDIT: 'admin/template/two/home-about/featureSection/edit',
  TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_DELETE: 'admin/template/two/home-about/featureSection/delete',
  TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_STATUS: 'admin/template/two/home-about/featureSection/status',

  TEMPLATE_TWO_HOME_ABOUT_MARKETING_SECTION_ADD: 'admin/template/two/home-about/marketingSection/add',
  TEMPLATE_TWO_HOME_ABOUT_MARKETING_SECTION_GET_ALL: 'admin/template/two/home-about/marketingSection',
  TEMPLATE_TWO_HOME_ABOUT_MARKETING_SECTION_EDIT: 'admin/template/two/home-about/marketingSection/edit',
  TEMPLATE_TWO_HOME_ABOUT_MARKETING_SECTION_DELETE: 'admin/template/two/home-about/marketingSection/delete',
  TEMPLATE_TWO_HOME_ABOUT_MARKETING_SECTION_STATUS: 'admin/template/two/home-about/marketingSection/status',

  ADD_MARKETING_BANNER: 'admin/marketingBanner/add',
  GET_ALL_MARKETING_BANNER: 'admin/marketingBanner',
  EDIT_MARKETING_BANNER: 'admin/marketingBanner/edit',
  DELETE_MARKETING_BANNER: 'admin/marketingBanner/delete',
  STATUS_UPDATE_MARKETING_BANNER: 'admin/marketingBanner/status',

  TEMPLATE_TWO_ADD_MARKETING_BANNER: 'admin/template/two/marketingBanner/add',
  TEMPLATE_TWO_GET_ALL_MARKETING_BANNER: 'admin/template/two/marketingBanner',
  TEMPLATE_TWO_EDIT_MARKETING_BANNER: 'admin/template/two/marketingBanner/edit',
  TEMPLATE_TWO_DELETE_MARKETING_BANNER: 'admin/template/two/marketingBanner/delete',
  TEMPLATE_TWO_STATUS_UPDATE_MARKETING_BANNER: 'admin/template/two/marketingBanner/status',

  GET_MAIN_HOME_ABOUT_SECTION: 'admin/about/main',
  MAIN_CONTENT_HOME_ABOUT_EDIT: 'admin/about/main/add',
  ADD_HOME_ABOUT_SECTION: 'admin/about/sub/add',
  GET_ALL_HOME_ABOUT_SECTION: 'admin/about/sub',
  EDIT_HOME_ABOUT_SECTION: 'admin/about/sub/edit',
  DELETE_HOME_ABOUT_SECTION: 'admin/about/sub/delete',
  STATUS_UPDATE_HOME_ABOUT_SECTION: 'admin/about/sub/status',
  TEMPLATE_ONE_FEATURE_SECTION_HEADING: '/admin/the-process',


  ADD_FEATURES_SECTION: 'admin/featureSection/add',
  GET_ALL_FEATURES_SECTION: 'admin/featureSection',
  EDIT_FEATURES_SECTION: 'admin/featureSection/edit',
  DELETE_FEATURES_SECTION: 'admin/featureSection/delete',
  STATUS_UPDATE_FEATURES_SECTION: 'admin/featureSection/status',

  TEMPLATE_TWO_ADD_FEATURES_SECTION: 'admin/template/two/featureSection/add',
  TEMPLATE_TWO_GET_ALL_FEATURES_SECTION: 'admin/template/two/featureSection',
  TEMPLATE_TWO_EDIT_FEATURES_SECTION: 'admin/template/two/featureSection/edit',
  TEMPLATE_TWO_DELETE_FEATURES_SECTION: 'admin/template/two/featureSection/delete',
  TEMPLATE_TWO_STATUS_UPDATE_FEATURES_SECTION: 'admin/template/two/featureSection/status',

  // ** New collection & Best seller
  NEW_COLLECTION_AND_BEST_SELLER: 'admin/template/two/product-section',

  // ** Static Page
  ADD_STATIC_PAGE: 'admin/staticPage/add',
  GET_ALL_STATIC_PAGE: 'admin/staticPage',
  GET_ALL_STATIC_PAGE_ADD_MENU: 'admin/staticPage',

  EDIT_STATIC_PAGE: 'admin/staticPage/edit',
  DELETE_STATIC_PAGE: 'admin/staticPage/delete',
  STATUS_UPDATE_STATIC_PAGE: 'admin/staticPage/status',

  // ** Template Three
  TEMPLATE_THREE_SPLASH_SCREEN: 'admin/template-three/splash-screen',
  TEMPLATE_THREE_DIAMOND_SHAPE: 'admin/template-three/diamond-shape',
  TEMPLATE_THREE_SHOP_BY: 'admin/template-three/shop-by',

  // ** Template Six
  TEMPLATE_SIX_BANNER: 'admin/template-six/banner',
  TEMPLATE_SIX_DIAMOND_SHAPE: 'admin/template-six/diamond-shape',
  TEMPLATE_SIX_SHOP_BY: 'admin/template-six/shop-by',
  TEMPLATE_SIX_SPARKLE_SECTION: 'admin/template-six/sparkle',
  GET_PRODUCT_PRICE_DETAIL: 'admin/product/price-detail',
  PRODUCT_SKU_LIST: 'admin/product-sku',
  PRODUCT_SKU_LIST_ADD_PRODUCT: 'admin/add-product/product-sku',
  PRODUCT_SKU_LIST_OFFER: '/admin/product-sku-list-offer',
  PRODUCT_SKU_LIST_MARGIN: '/admin/product-margins/product-sku-list',
  PRODUCT_SKU_LIST_PRODUCT_VARRIANT: 'admin/add-product-variant/product-sku',
  PRODUCT_SKU_LIST_TEMP_FOUR: 'admin/template-4/product-sku',
   PRODUCT_SKU_LIST_TEMP_EIGHT: 'admin/template-eight/product-sku',
  PRODUCT_SKU_LIST_TEMP_SIX: 'admin/temp-6/product-sku',
  PRODUCT_SKU_LIST_TEMP_TWO: 'admin/template-2/product-sku',
  PRODUCT_SKU_LIST_TEMP_ONE: 'admin/template-1/product-sku',
  TEMPLATE_SIX_SHAPE_MARQUE: 'admin/template-six/shape-marque',
  TEMPLATE_SIX_INSTAGRAM: 'admin/template-six/instagram',

  // template seven
  TEMPLATE_SEVEN_SLIDER: 'admin/template-seven/offer-slider',
  TEMPLATE_SEVEN_SLIDER_POST: 'admin/template-seven/offer-slider',
  TEMPLATE_SEVEN_SLIDER_EDIT: 'admin/template-seven/offer-slider',

  TEMPLATE_SEVEN_OFFER_TOP: 'admin/template-seven/offer-top',
  TEMPLATE_SEVEN_OFFER_TOP_ADD: 'admin/template-seven/offer-top',
  TEMPLATE_SEVEN_OFFER_TOP_EDIT: 'admin/template-seven/offer-top',

  TEMPLATE_SEVEN_OFFER_BOTTOM: 'admin/template-seven/offer-bottom',
  TEMPLATE_SEVEN_OFFER_BOTTOM_ADD: 'admin/template-seven/offer-bottom',
  TEMPLATE_SEVEN_OFFER_BOTTOM_EDIT: 'admin/template-seven/offer-bottom',

  TEMPLATE_SEVEN_ATTRACTIVE_GET: 'admin/template-seven/attractive-jewellery',
  TEMPLATE_SEVEN_ATTRACTIVE_POST: 'admin/template-seven/attractive-jewellery',

  TEMPLATE_SEVEN_STUNNING_DESIGN: 'admin/template-seven/stunning-jewelry',
  TEMPLATE_SEVEN_STUNNING_DESIGN_GET: 'admin/template-seven/stunning-jewelry',
  TEMPLATE_SEVEN_STUNNING_DESIGN_POST: 'admin/template-seven/stunning-jewelry',


  TEMPLATE_SEVEN_PRODUCT_POST: 'admin/template-seven/product',
  TEMPLATE_SEVEN_PRODUCT_DEL: 'admin/template-seven/product',

  TEMPLATE_SEVEN_PRODUCT_GET: 'admin/template-seven/product/',

  TEMPLATE_SEVEN_PRODUCT_CATEGORY: 'admin/template-seven/product-and-category',
  TEMPLATE_SEVEN_PRODUCT_CATEGORY_GET: 'admin/template-seven/product-and-category',
  TEMPLATE_SEVEN_PRODUCT_CATEGORY_POST: 'admin/template-seven/product-and-category',
  TEMPLATE_SEVEN_PRODUCT_CATEGORY_EDIT: 'admin/template-seven/product-and-category',

  TEMPLATE_SEVEN_PRODUCT_CATEGORY_HEADING: 'admin/template-seven/dazzling-and-stylish',
  TEMPLATE_SEVEN_PRODUCT_CATEGORY_HEADING_POST: 'admin/template-seven/dazzling-and-stylish',
  TEMPLATE_SEVEN_PRODUCT_CATEGORY_HEADING_GET: 'admin/template-seven/dazzling-and-stylish',
  TEMPLATE_SEVEN_PRODUCT_CATEGORY_HEADING_EDIT: 'admin/template-seven/dazzling-and-stylish',

  TEMPLATE_SEVEN_SHOP_SECTION: 'admin/template-seven/dazzling-and-stylish',
  TEMPLATE_SEVEN_SHOP_SECTION_POST: 'admin/template-seven/dazzling-and-stylish',
  TEMPLATE_SEVEN_SHOP_SECTION_GET: 'admin/template-seven/dazzling-and-stylish',


  TEMPLATE_SEVEN_TESTIMONIALS: 'admin/template-seven/testimonials',
  TEMPLATE_SEVEN_TESTIMONIALS_GET: 'admin/template-seven/testimonials',

  TEMPLATE_SEVEN_TESTIMONIALS_DETAILS: 'admin/template-seven/testimonials-details',
  TEMPLATE_SEVEN_TESTIMONIALS_DETAILS_GET: 'admin/template-seven/testimonials-details',
  TEMPLATE_SEVEN_TESTIMONIALS_DETAILS_POST: 'admin/template-seven/testimonials-details',



  TEMPLATE_SEVEN_LUMINOUS_GET: 'admin/template-seven/lominous-design',
  TEMPLATE_SEVEN_LUMINOUS_POST: 'admin/template-seven/lominous-design',


  TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_GET: 'admin/template-seven/jewellery-calegories',
  TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_POST: 'admin/template-seven/jewellery-calegories',

  TEMPLATE_SEVEN_STUNNING_HEADING: 'admin/template-seven/stunning-design',

  TEMPLATE_SEVEN_FESTIVE_SALE: 'admin/template-seven/festive-sale-offer',
  TEMPLATE_SEVEN_FESTIVE_SALE_PATCH: 'admin/template-seven/festive-sale-offer',

  TEMPLATE_SEVEN_FESTIVE_SALE_GET: 'admin/template-seven/festive-sale-offer',
  TEMPLATE_SEVEN_FESTIVE_SALE_POST: 'admin/template-seven/festive-sale-offer',

  TEMPLATE_SEVEN_FEATURED_PRODUCT_GET: '',

  // Template-8
  TEMPLATE_EIGHT: '/admin/template-eight/section',
  TEMPLATE_EIGHT_DEL: '/admin/template-eight/section',


  // Template four
  TEMPLATE_FOUR_HOME_BANNER: 'admin/template-four/banner',
  TEMPLATE_FOUR_HIGHLIGHTS: 'admin/template-four/jewelry-section',
  TEMPLATE_FOUR_CATEGORY_HEADING: 'admin/template-four/perfect-jewelry',
  TEMPLATE_FOUR_CATEGORY_SECTION: 'admin/template-four/jewellry-categories',
  TEMPLATE_FOUR_PRODUCT_SECTION: 'admin/template-four/product-section',
  TEMPLATE_FOUR_LATEST_COLLECTION: 'admin/template-four/latest-collection',
  TEMPLATE_FOUR_ANTIQUE_PRODUCT: 'admin/template-four/antique',
  TEMPLATE_FOUR_JOURNAL_SECTION: 'admin/template-four/journal',
  TEMPLATE_FOUR_ANCIENT_COLLECTION: 'admin/template-four/ancient',

  // ** About Us
  ABOUT_US: 'admin/about-us',

  // ** Template Five
  TEMPLATE_THREE_BANNER: 'admin/template-three/banner',
  TEMPLATE_THREE_DIAMOND_SECTION: 'admin/template-three/diamond-section',
  TEMPLATE_THREE_CATEGORY_SECTION: 'admin/template-three/category-section',
  TEMPLATE_THREE_JEWELRY_SECTION: 'admin/template-three/jewelry-section',
  TEMPLATE_THREE_PRODUCT_MODEL_SECTION: 'admin/product-model',
  TEMPLATE_THREE_DIAMOND_STATUS: 'admin/template-three/diamond-shape',

  // item size
  ITEM_SIZE: 'admin/attribute/size',

  // item length
  ITEM_LENGTH: 'admin/attribute/length',

  // metal
  METAL: 'admin/attribute/metal',

  METAL_MASTER_DROPDOWN: 'admin/attribute/metal-master-list',
  METAL_TONE_DROPDOWN: 'admin/attribute/metalTone/list',

  METAL_GROUP_MASTER_ADD: 'admin/attribute/metalGroupMaster/add',
  METAL_GROUP_MASTER_GET_ALL: 'admin/attribute/metalGroupMaster',
  METAL_GROUP_MASTER_EDIT: 'admin/attribute/metalGroupMaster/edit',
  METAL_GROUP_MASTER_DELETE: 'admin/attribute/metalGroupMaster/delete',
  METAL_GROUP_MASTER_STATUS: 'admin/attribute/metalGroupMaster/status',
  GET_COMPANY_INFO: 'admin/companyinfo',
  GET_COMPANY_INFO_NEW: 'admin/general',
  EDIT_COMPANY_INFO: 'admin/companyinfo/edit',
  GET_CLIENT_MANAGE: 'admin/client-manage',
  COMPANY_INFO_CLIENT: 'admin/client-companyinfo',

  GET_EMAIL_LOGS: 'admin/email-log',

  // rate
  METAL_RATE: '/admin/attribute/metal-rate',
  KARAT_RATE_LIST: 'admin/karat/rate-list',
  KARAT_RATE_LIST_ADD: 'admin/add-product/karat/rate-list',


  ADD_PRODUCT_DROPDOWN_LIST: 'admin/add-product/dropDown/list',
  ADD_PRODUCT_DROPDOWN_OFFER: 'admin/offer/add-product/dropDown/list',
  ADD_PRODUCT_DROPDOWN_MARGIN: 'admin/product-margin/add-product/dropDown/list',
  ADD_PRODUCT_DROPDOWN_LIST_TEMP_3: 'admin/template-3/add-product/dropDown/list',
  ADD_PRODUCT_DROPDOWN_LIST_DIAMOND_GROUP_MASTER: 'admin/diamond-group/add-product/dropDown/list',
  ADD_PRODUCT_DROPDOWN_LIST_CATEGORY: 'admin/category/add-product/dropDown/list',
  ADD_PRODUCT_DROPDOWN_LIST_TEMP_6: 'admin/template-6/add-product/dropDown/list',
  ADD_PRODUCT_DROPDOWN_LIST_TEMP_7: 'admin/template-7/add-product/dropDown/list',
  ADD_PRODUCT_DROPDOWN_LIST_TEMP_4: 'admin/template-4/add-product/dropDown/list',
  ADD_PRODUCT_DROPDOWN_LIST_TEMP_8: 'admin/template-eight/add-product/dropDown/list',
  ADD_PRODUCT_DROPDOWN_COLLECTION: 'admin/collection/add-product/dropDown/list',
  ADD_PRODUCT_DROPDOWN_ADD_PRODUCT: 'admin/add/add-product/dropDown/list',
  ADD_PRODUCT_DROPDOWN_VARRIANT_PRODUCT: 'admin/add-varriant/add-product/dropDown/list',
  ADD_PRODUCT_DROPDOWN_BIRTHSTONE_PRODUCT: '/admin/add-birthstone/add-product/dropDown/list',

  PRODUCT_METAL_TONE_LIST: 'admin/image-upload/product/metalTone',
  ADD_PRODUCT_BASIC_DETAILS: 'admin/product-basic-details',
  ADD_PRODUCT_DETAILS: 'admin/product-add',
  EDIT_PRODUCT_DETAILS: 'admin/product-edit',
  EDIT_VARIANT_PRODUCT_DETAILS: 'admin/product/variant',
  ADD_PRODUCT_METAL_DIAMOND_DETAILS: 'admin/product-metal-diamond-details',
  GET_ALL_PRODUCT_LIST: 'admin/product/list',
  GET_PRODUCT_LIST_DETAIL: 'admin/product/list/detail',
  GET_ORDER_PRODUCT_LIST_DETAIL: 'admin/order/product/list/detail',
  DELETE_MULTI_PRODUCT: 'admin/products-delete',
  UPDATE_STATUS_MULTI_PRODUCT: 'admin/products-status',
  ADD_PRODUCT_IMAGES: 'admin/product-images',
  STATUS_UPDATE_PRODUCT: 'admin/active-inactive-product',
  TRENDING_STATUS_UPDATE_PRODUCT: 'admin/product/trending/status',
  FEATURE_STATUS_UPDATE_PRODUCT: 'admin/product/featured/status',
  DELETE_PRODUCT_API: 'admin/product',
  ADD_PRODUCT_VIDEO: 'admin/product-videos',
  GET_BY_ID_PRODUCTS: 'admin/product',
  GET_BY_ID_PRODUCTS_VARRIANT: 'admin/varriant/product',
  GET_BY_ID_PRODUCTS_IMAGE_UPLOAD: 'admin/image-upload/product',
  GET_BY_ID_PRODUCTS_SHOW_IMAGE: 'admin/show-image/product',

  ADD_PRODUCT_MRTAL_DATA: 'admin/product/add/metal',
  BULK_UPLOAD_RETAIL_PRODUCT: 'admin/product/variant/product-csv',
  BULK_UPLOAD_DYNAMIC_PRODUCT: 'admin/product-csv',
  ZIPFILE_BULK_UPLOAD_ADD_PRODUCT: 'admin/product-imagezip',
  PRODUCT_IMAGE_DELETE: 'admin/product-images/deleted',
  CONFIG_PRODUCT: 'admin/all/config/product/add',
  BULK_EDIT_CONFIG_PRODUCT: 'admin/configurator/ring-and-three-stone-bulk-update',
  BULK_EDIT_THREE_STONE_PRODUCT: 'admin/configurator/ring-and-three-stone-bulk',
  BULK_EDIT_ETERNITY_BAND_PRODUCT: 'admin/configurator/eternity-band-bulk-update',
  BULK_EDIT_BRACELET_PRODUCT: 'admin/configurator/bracelet-bulk-update',
  BULK_EDIT_STUD_PRODUCT: 'admin/stud-config-product',
  BULK_EDIT_PENDANT_PRODUCT: 'admin/pendant-config-product',
  ETERNITY_CONFIG_PRODUCT: 'admin/eternity-band-csv',
  GET_ALL_CONFIGPRODUCT: 'admin/config/product/list',
  GET_ALL_THREESTONECONFIGPRODUCT: 'admin/three-stone/product/list',
  CONFIG_PRODUCT_DELETE: 'admin/product/config/delete',
  CONFIG_PRODUCT_DELETE_THREE_STONE: 'admin/three-stone/product/config/delete',
  GET_PENDANT_CONFIG_PRODUCT: 'admin/pendant',
  PENDANT_BULK_UPLOAD: 'admin/pendant-config-product',
  GET_STUD_CONFIG_PRODUCT: 'admin/stud',
  STUD_BULK_UPLOAD: 'admin/stud-config-product',

  GET_BRACELET_CONFIG_PRODUCT: 'admin/bracelet',
  BRACELET_BULK_UPLOAD: 'admin/bracelet-csv',

  GET_CONFIGURATOR_DETAIL: 'admin/config/product',
  GET_ETERNITY_BAND_CONFIGURATOR_DETAIL: 'admin/eternity-band',
  ADD_BIRTHSTONE_PRODUCT_DETAILS: 'admin/product/birth-stone/add/price-add',
  GET_ALL_BIRTHSTONE_PRODUCTS: 'admin/product/birth-stone/list',
  FEATURE_STATUS_UPDATE_BIRTHSTONE_PRODUCT: 'admin/product/birth-stone/featured/status',
  TRENDING_STATUS_UPDATE_BIRTHSTONE_PRODUCT: 'admin/product/birth-stone/trending/status',
  STATUS_UPDATE_BIRTHSTONE_PRODUCT: 'admin/product/birth-stone/status',
  DELETE_BIRTHSTONE_PRODUCT_API: 'admin/product/birth-stone/delete',
  GET_BY_ID_BIRTHSTONE_PRODUCTS: 'admin/product/birth-stone',
  EDIT_BIRTHSTONE_PRODUCT_DETAILS: 'admin/product/birth-stone/add/price-add',
  ADD_BIRTHSTONE_PRODUCT_IMAGE: 'admin/product/birth-stone/image/add',
  GET_ALL_ETERNITY_BAND_PRODUCT: 'admin/eternity-band',
  RING_CONFIGURATOR_PRICE_FIND:'admin/ring-product',
  ETERNITY_CONFIGURATOR_PRICE_FIND:'admin/eternity-band-price',
  THREE_STONE_CONFIGURATOR_PRICE_FIND:'admin/three-stone-product',
  BRACELET_CONFIGURATOR_PRICE_FIND:'admin/bracelet-product',

  // mm size
  MM_SIZE: 'admin/attribute/mm-size',

  DIAMOND_GROUP_MASTER: 'admin/attribute/diamond-group',
  BULK_UPLOAD_DIAMOND_GROUP_MASTER: 'admin/diamond/group/master/range/csv',
  DIAMOND_GROUP_MASTER_CINFIG_STATUS: 'admin/attribute/diamond-group/config-status',
  DIAMOND_GROUP_MASTER_PRODUCT_DOWNLOAD: 'admin/attribute/ProductsBy/diamond-group',

  // country
  COUNTRY: 'admin/country',
  ALL_CUSTOMER_COUNTRY: 'admin/customer/country',
  STATE_COUNTRY: 'admin/state/country',


  // state
  STATE: 'admin/state',
  CITY_STATE: 'admin/city/state',


  // city
  CITY: 'admin/city',

  CUSTOMER_ADD: 'admin/customer/add',
  CUSTOMER_GET_ALL: 'admin/customer',
  CUSTOMER_EDIT: 'admin/customer/edit',
  CUSTOMER_DELETE: 'admin/customer/delete',
  CUSTOMER_STATUS: 'admin/customer/status',
  CUSTOMER_COUNTRY: 'admin/user/country/list',
  CUSTOMER_GET_BY_ID: 'admin/customer',

  TESTIMONIAL_ADD: 'admin/testimonial/add',
  TESTIMONIAL_GET_ALL: 'admin/testimonial',
  TESTIMONIAL_EDIT: 'admin/testimonial/edit',
  TESTIMONIAL_DELETE: 'admin/testimonial/delete',
  TESTIMONIAL_STATUS: 'admin/testimonial/status',

  GET_ALL_CATEGORY: 'admin/category',
  ADD_CATEGORY: 'admin/category/add',
  EDIT_CATEGORY: 'admin/category/edit',
  STATUS_UPDATE_CATEGORY: 'admin/category/status',
  SEARCHABLE_CATEGORY: 'admin/category/searchable',
  DELETE_CATEGORY: 'admin/category/delete',

  TAG: 'admin/attribute/tag',

  ADD_MARKETING_POPUP: 'admin/marketingPopup/add',
  EDIT_MARKETING_POPUP: 'admin/marketingPopup/edit',
  GET_ALL_MARKETING_POPUP: 'admin/marketingPopup',
  DELETE_MARKETING_POPUP: 'admin/marketingPopup/delete',
  STATUS_MARKETING_POPUP: 'admin/marketingPopup/status',

  ADD_BLOG: 'admin/blogs/add',
  EDIT_BLOG: 'admin/blog/edit',
  GET_ALL_BLOG: 'admin/blog',
  DELETE_BLOG: 'admin/blog/delete',
  GET_BY_ID_BLOG: 'admin/blog',
  BLOG_CATEGORY: 'admin/blog-category',
  IS_DEAFULT_BLOG_STATUS: 'admin/default-blog',

  GET_ALL_WISHLIST: 'admin/product/wish/list',
  GET_ALL_CART_PRODUCT: 'admin/product/cart/list',

  GET_ALL_GENERAL_ENQUIRIES: 'admin/enquiries/general',
  GET_ALL_PRODUCT_ENQUIRIES: 'admin/enquiries/product',
  PRODUCT_INQUIRIES_DETAIL: 'admin/enquiries/product/details',
  UPDATE_PRODUCT_INQUIRIES: 'admin/enquiries/product/update',

  GET_ALL_CUSTOMER_REVIEW: 'admin/product/review/lists',
  STATUS_CUSTOMER_REVIEW: 'admin/product/review/status',

  GET_DASHBOARD_ORDER: 'admin/dashboard/order/list',
  GET_ENQUIRIES: 'admin/dashboard/enquiries/product',

  GET_ALL_ORDERS: 'admin/order/list',
  ORDERS_DETAIL: 'admin/order/details',
  ORDERS_DETAIL_EXCEL: 'admin/excel/order-product',
  ORDERS_DETAIL_DIAMOND_EXCEL: 'admin/excel/order-diamond',

  ORDER_STATUS_UPDATE: 'admin/order/status/update',
  DELIVERY_STATUS: 'admin/order/delivery/status',
  INVOICE_DETAIL: 'admin/invoice/details',
  GET_ORDER_TRANSACTION: 'admin/order/transaction/list',

  SIDE_SETTING_STYLE: 'admin/attribute/side-setting',

  USER_SUBSCRIPTION_LIST: 'admin/subscription/list',
  USER_SUBSCRIPTION_STATUS: 'admin/subscription/status',

  GET_ALL_DASHBOARD: 'admin/dashboard',

  TAX: 'admin/tax',

  CONFIG_MASTER_DROPDOWN: 'admin/config/master/drop-down',
  CONFIG_SIDE_SETTING_IMAGE: 'admin/side-setting-image',
  CONFIG_DROPDOWN_DATA: 'admin/config-select/dropDown/list',
  GIFTSET_ADD: 'admin/gift-set/product/add',
  GIFTSET_GET_ALL: 'admin/gift-set/products/list',
  GIFTSET_EDIT: 'admin/gift-set/product/edit',
  GIFTSET_DELETE: 'admin/gift-set/products/delete',
  GIFTSET_STATUS: 'admin/gift-set/products/status',
  GIFTSET_GET_BY_ID: 'admin/gift-set/products',
  GIFTSET_IMAGE_DELETE: 'admin/gift-set/products/image/delete',
  CONFIG_HEAD_IMAGE: 'admin/head',

  GET_ALL_CUSTOMER_REPORT: 'admin/report/customers',
  GET_ALL_CUSTOMER_SUBSCRIBER: 'admin/report/customer-Subscriberes',
  GET_ALL_WISHLIST_PRODUCT: 'admin/report/wishlist-product',
  GET_ALL_CARTLIST_PRODUCT: 'admin/report/cart-product',
  GET_ALL_TOP_SELLING_PRODUCT: 'admin/report/top-selling-product',

  // Shipping Charge
  SHIPPING_CHARGE: 'admin/shipping-charge',

  // Recent search
  RECENT_SEARCH: 'admin/product-recent-search',

  // Popular search
  POPULAR_SEARCH: 'admin/product-popular-search',
  DELETE_SEARCH_PRODUCT: 'admin/product-search',
  CADCO_DESIGN_SYNC: 'admin/product/cadco-design',

  // Master
  GET_ALL_MASTER: 'admin/masters/',
  MASTER: 'admin/master/',
  LOOSE_DIAMOND_BULK: 'admin/loose-diamonds/csv',
  LOOSE_DIAMOND: 'admin/loose-diamond',
  ALL_LOOSE_DIAMOND: 'admin/loose-diamonds',
  LOOSE_DIAMOND_ALL_MASTER: 'admin/loose-diamond-master-drop-down',
  DELETE_LOOSE_DIAMOND: 'admin/loose-diamond',
  LOOSE_DIAMOND_NEW: 'admin/loose-diamond-single',
  LOOSE_DIAMOND_SYNC:'admin/third-party/loose-diamond/sync',

  CONFIG_MASTER: 'admin/configurator-master/',

  // info_section
  ADD_INFO: 'admin/info-section',
  GET_INFO: 'admin/info-section',

  // Export Excel Sheet
  EXPORT_DYNAMIC_PRODUCT: 'admin/excel/dynamic-products',
  EXPORT_VARIANT_PRODUCT: 'admin/excel/variant-products',

  // google font api
  GOOGLE_FONT_API: `https://www.googleapis.com/webfonts/v1/webfonts?key=${process.env.NEXT_PUBLIC_GOOGLE_FONT_API_KEY}`,

  // general setting
  // company info
  COMPANY_INFO: 'admin/general/company-info',
  COMPANY_LOGO: 'admin/general/logos',
  COMPANY_SCRIPT: 'admin/general/script',
  COMPANY_SYSTEM_COLOR: 'admin/general/system-color',
  COMPANY_FONT: 'admin/general/font-style',
  DELETE_FONT_FILES: 'admin/general/font-style-files',

  GENERAL_SETTING: 'admin/general/setting',
  PAYMENT_GENERAL_SETTING: 'admin/payment-gateway/general/setting',

  POST_CLIENT: 'admin/client-manage',
  AUDIT_LOG: 'admin/activity-log',

  // email invoices templates
  GET_EMAIL_TEMPLATE: 'admin/email-template?no_pagination=1',
  GET_EMAIL_TEMPLATE_ID: 'admin/email-template',
  EDIT_EMAIL_INVOICE: 'admin/email-template',
  EDIT_INVOICE: '/admin/invoice/email-template',

  GET_INVOICE_TEMPLATE: '/admin/invoice/email-template',

  // config
  CLIENT_CONFIGURATOR: "admin/configurator-setting",
  CLIENT_CONFIGURATOR_OFFER: "admin/offer/configurator-setting",
  POST_CONFIGURATOR: 'admin/configurator-setting',
  GET_CONFIGURATOR: 'admin/configurator-setting',
  GET_CONFIG_COMMON: 'admin/configurator-setting-common-file',

  // diamond margins
  DIAMOND_MARGINS: 'admin/diamond-margin',
  DIAMOND_MARGINS_GET: 'admin/diamond-margin',
  DIAMOND_MARGINS_DEL: 'admin/diamond-margin',


  // store management
  POST_STORE: 'admin/store-address',

  // Theme provider
  ADD_SECTION: "admin/theme",
  SELECT_THEME: "admin/theme-select/",

  // Mega menu
  MEGA_MENU: 'admin/mega-menu',
  MEGA_MENU_ATTRIBUTE: 'admin/mega-menu-attribute',

  // Filter List
  FILTER_LIST: 'admin/filter/list/metal',
  FILTER_SETTING: 'admin/filter',
  FILTER_MASTER_LIST: 'admin/filter-masters',
  GET_CONFIG_SETTINGS: 'admin/configurator-setting',
  GET_CONFIG_SETTINGS_DETAIL: 'admin/detail/configurator-setting',
  GET_CONFIG_SETTINGS_ETERNITY_BAND: 'admin/eternity-band/detail/configurator-setting',
  SAMPLE_FILE_DOWNLOAD: 'public/sample-file',

  // find Price

  GET_STUD_PRICE: 'admin/stud-price',

  GET_PENDANT_PRICE: 'admin/pendant-price',

  CONFIG_DROP_DOWN_LIST: "user/config-select/dropDown/list",

  // ********* Diamond Range Master *********

  GET_DIAMOND_RANGE: 'admin/diamond-range',

  // ********* Product Rounding *********

  GET_PRODUCT_ROUNDING: 'admin/price-correction',

  // ********* Metal Margin *********
  GET_METAL_MARGIN: 'admin/metal-margin',
  FETCH_METAL_PRICE: 'admin/fetch-metal-price',

  // ********* Product Margin *********
  GET_PRODUCT_MARGIN: 'admin/product-margin',

  // ********* Tariff *********
  TARIFF_GET: 'admin/tariff-and-tax',

  // Stud push and back
  STUD_PUSH_BACK: 'admin/push-back',
  STUD_PUSH_BACK_IMPORT:'admin/stud-push-back-product',

  // Pendant chain master
  PENDANT_CHAIN_MASTER:'admin/chain-type',
  PENDANT_CHAIN_MASTER_IMPORT:'admin/chain-type-bulk-upload',

  // Diamond range bulk upload
  DIAMOND_RANGE_BULK_UPLOAD:'admin/diamond-range/csv',

  // Birthstone bulk upload
  BIRTHSTONE_BULK_UPLOAD:'admin/product/birth-stone/bulk/add',

  // Labour charge
  GET_LABOUR_CHARGE:'admin/labour-charges',
  DEFAULT_METAL_KARAT:'admin/frontend-setting/metal-karat-list',

  // Item size management based on country
  GET_ITEM_SIZE_BASED_ON_COUNTRY: 'admin/country-item-size',
  UPDATE_ITEM_SIZE_BASED_ON_COUNTRY: '/admin/country-item-size',
  GET_SKU_ANALYSIS:'admin/analytics/sku-views',

  // SKU analysis
  GET_SKU_VIEWS:'admin/analytics/sku-views',
  GET_SKU_VIEWS_TABLE:'admin/analytics/sku-views/paginated',

  // sku builder
  SKU_BUILDER: 'admin/sku-builder',

  // Arrival Tag
  ADD_ARRIVAL_TAG: 'admin/productTag',
  ARRIVAL_TAG_ASSIGN: 'admin/productTag/assign',

  // product export

  EXPORT_RING_CONFIG_PRODUCT: 'admin/excel/new-ring-configurator-products',
  EXPORT_THREE_STONE_CONFIG_PRODUCT: 'admin/excel/three-stone-configurator-products',
  EXPORT_ETERNITY_BAND_CONFIG_PRODUCT: 'admin/excel/eternity-band-configurator-products',
  EXPORT_BRACELET_CONFIG_PRODUCT: 'admin/excel/bracelet-configurator-products',
  EXPORT_STUD_CONFIG_PRODUCT: 'admin/excel/stud-configurator-products',
  EXPORT_PUSH_BACK_CONFIG_PRODUCT: 'admin/excel/stud-push-back-products',
  EXPORT_PENDANT_CONFIG_PRODUCT: 'admin/excel/pendant-configurator-products',
  EXPORT_CHAIN_TYPE_CONFIG_PRODUCT: 'admin/excel/chain-type-configurator-products',

  // ** Subscription
  SUBSCRIPTION_PLAN: 'admin/subscription-plan',
  SUBSCRIPTION: 'admin/subscribe-link',
  SUBSCRIPTION_CANCEL: 'admin/subscribe-cancel',
  SUBSCRIPTION_UPGRADE: 'admin/subscribe-upgrade',
  SUBSCRIPTION_DOWNGRADE: 'admin/subscribe-downgrade',
  COMPANY_LIST: 'admin/company-list',
}

export const configProductPath =
  'https://tcctech-staging.s3.ap-south-1.amazonaws.com/samplecsv/CONFIG_PRODUCT_BULK_UPLOAD.xlsx'
export const looseDiamondSampleFile =
  'https://tcctech-staging.s3.ap-south-1.amazonaws.com/samplecsv/LOOSE_DIAMOND_BULK_IMPORT_SHEET.xlsx'

export const appConstant = {
  INVALID_METHOD: 'Invalid Method',
  INVALID_RESPONSE: 'Invalid Response'
}

export const publicRoutePath = {
  login: '/login'
}

export const appErrors = {
  UNKNOWN_ERROR_TRY_AGAIN: 'Unknown Errror Occured...! Try again.'
}

export const DEFAULT_STATUS_CODE_SUCCESS = 200
export const UNAUTHORIZED_ACCESS_CODE_SUCCESS = 401

export const PAGINATION_INITIAL_VALUE = {
  current_page: 1,
  per_page_rows: 50,
  order_by: 'DESC',
  sort_by: 'id',
  total_pages: 0,
  total_items: 0
}

export const DIAMOND_GROUP_PAGINATION_INITIAL_VALUE = {
  current_page: 1,
  per_page_rows: 50,
  order_by: 'DESC',
  sort_by: 'id',
  total_pages: 0,
  total_items: 0,
  stone: '',
  mm_size: '',
  shape: '',
  color: '',
  clarity: '',
  min_price: '',
  max_price: '',
  carat: ''
}
export const CART_PAGINATION_INITIAL_VALUE = {
  current_page: 1,
  per_page_rows: 50,
  order_by: 'DESC',
  sort_by: 'created_date',
  total_pages: 0,
  total_items: 0
}

export const ORDER_PAGINATION_INITIAL_VALUE = {
  current_page: 1,
  per_page_rows: 50,
  order_by: 'DESC',
  sort_by: 'id',
  total_pages: 0,
  total_items: 0,
  order_status: number
}

export const STONE_TYPE = {
  center: 1,
  side: 2
}

export enum BIRTHSTONE_STONE_TYPE {
  fix = 1,
  changeable = 2
}
export enum PAYMENT_STATUS {
  pendding = 0,
  paid = 1,
  failed = 2
}

export enum All_PRODUCT_TYPE {
  Product = 1,
  GiftSet_product = 2,
  Config_Ring_product = 3,
  BirthStone_product = 4,
  Config_band_product = 5,
  Threestone_product = 6,
  Eternity_product = 7,
  LooseDiamond = 8,
  SettingProduct = 9,
  Bracelet_product = 10,
  StudConfigurator = 11,
  SingleTreasure = 12,
  PendantConfigurator = 13,
  ChooseDiamondChooseSettingConfig = 14,
  SingleTreasureCollectionCart=15
}

export enum STUD_PUSH_BACK_TYPE {
  Push = 'push',
  Back = 'back',
  StudType='STUD_PUSH_BACK_PRODUCT'
}
export enum CHAIN_TYPE {
  ChainType='CHAIN_TYPE'
}

export enum CONFIGURATOR_MANAGE_KEY {
  RingConfigurator = 'RING_CONFIGURATOR',
  ThreeStoneConfigurator = 'THREE_STONE_CONFIGURATOR',
  EternityBandConfigurator = 'ETERNITY_BAND_CONFIGURATOR',
  BraceletConfigurator = 'BRACELET_CONFIGURATOR',
  PendantConfigurator = 'PENDANT_CONFIGURATOR',
  EarringConfigurator = 'EARRING_CONFIGURATOR',
  DynamicProduct = 'DYNAMIC_PRODUCT',
  SingleDynamicProduct = 'SINGLE_DYNAMIC_PRODUCT',
  HLDProducts = 'TREASURE_CONFIGURATOR',
}
export const encryptResponesData = (text: any) => {
  const keyValue: any = ENCRYPT_DECRYPT_KEY;
  const ivValue: any = ENCRYPT_DECRYPT_IV;
  const key = CryptoJS.enc.Hex.parse(keyValue);
  const iv = CryptoJS.enc.Hex.parse(ivValue);
  const cipher = CryptoJS.AES.encrypt(
    JSON.stringify(text), // Data to be encrypted
    key, // Key
    { iv: iv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7 }
  );

  // Convert to hexadecimal (only contains 0-9 and A-F, no special characters)
  return cipher.ciphertext.toString(CryptoJS.enc.Hex);
};

export const decryptRequestData = (text: any) => {
  const keyValue: any = ENCRYPT_DECRYPT_KEY;
  const ivValue: any = ENCRYPT_DECRYPT_IV;
  const key = CryptoJS.enc.Hex.parse(keyValue);
  const iv = CryptoJS.enc.Hex.parse(ivValue);

  // Create cipher parameters from hex string
  const cipherParams = CryptoJS.lib.CipherParams.create({
    ciphertext: CryptoJS.enc.Hex.parse(text)
  });

  const bytes = CryptoJS.AES.decrypt(cipherParams, key, {
    iv: iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  const decryptedData = bytes.toString(CryptoJS.enc.Utf8);

  return JSON.parse(decryptedData);
}
export const ONLY_POSITIVE_NUMBER_REGEX = /^[0-9\b]+$/
export const NON_NEGATIVE_VALUE = /^(?!-)\S+$/
export const FIELD_REQUIRED = 'This Field is required'
export const PHONE_NUMBER_VALIDATE = 'Please enter exactly 10 digits'
export const LONG_DESCRIPTION = 'Long description must be a 20 to 2000 characters'
export const KARAT_POSITIVE_REQUIRED = 'The karat must be positive'
export const SIZE_POSITIVE_REQUIRED = 'The size must be positive'
export const SLUG_POSITIVE_REQUIRED = 'The slug must be positive'
export const IMAGE_FIELD_REQUIRED = 'Image is required'
export const SEARCH_DELAY_TIME = 1000 // in milisecond

export const COLORS = {
  base: "#22272F",
  black: "#020003",
  disabled: "#F6F6F8",
  green: "#BCDBCF",
  greenDarker: "#0F6F00",
  Mainblue: "#054254", // Romance: "#054254",
  iconFill: "#22272F",
  label: "#000302",
  lightGray: "#CDD1CE",
  lighterGray: "#EEEEEE",
  lightYellow: "#edcd3b59",
  darkGray: "#676767",
  neutralDarkGray: "#939795",
  extraLightGray: "#0000001f",
  menuItemColor: "#020003",
  menuPaperBoxShadow: "rgba(0, 0, 0, 0.04)",
  red: "#E70202",
  white: "#fff",
  faGray: "#fafafa",
  muiDisabled: "#00000042",
  mintCream: "#F4F6F5",
  lightgreen: "#86E950",
  neutralGhWhite: "#F6F8FA",
  lightRed: "#C55050",
  lightGreen: "#44853C",
  lightgray: "#000302",
  Romance: "#054254",
  Romance50: 'rgba(5, 66, 84, 0.5)',
  White_Lilac: "#F6F8FA",
  Fuzzy_Brown: "#C55050",
  Hippie_Green: "#44853C",
  Twilight_Blue: "#EAFCFF",
};

export enum StoneType {
  diamond = 1,
  gemstone = 2
}

export function useISTUTC(dateStr: any, timeStr: any) {
  if (!dateStr || !timeStr) return null;

  const istDateTime = new Date(`${dateStr}T${timeStr}:00+05:30`);

  const utcDateTime = istDateTime.toISOString();
  const [utcDate, utcTimeFull] = utcDateTime.split("T");
  const utcTime = utcTimeFull.slice(0, 5);

  return utcTime;
}

export function useUTCToLocal(dateStr: any, timeStr: any) {

  if (!dateStr || !timeStr) return '';

  const utcDateTime = new Date(`${dateStr}T${timeStr}:00Z`);

  const localTime = utcDateTime.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  return localTime;
}

export enum MasterType {
  Diamond_certificate = 'diamond_certificate_master',
  Diamond_process = 'diamond_process_master',
  Availability = 'availability_master',
  Polish = 'polish_master',
  symmetry = 'symmetry_master',
  fluorescenceIntensity = 'fluorescence_intensity_master',
  fluorescenceColor = 'fluorescence_color_master',
  lab = 'lab_master',
  fancyColor = 'fancy_color_master',
  fancyColorIntensity = 'fancy_color_intensity_master',
  fancyColorOvertone = 'fancy_color_overtone_master',
  GirdleThin = 'girdle_thin_master',
  GirdleThick = 'girdle_thick_master',
  GirdleCondition = 'girdle_condition_master',
  culetCondition = 'culet_condition_master',
  LaserInscription = 'laser_inscription_master',
  certComment = 'cert_comment_master',
  country = 'country',
  state = 'state',
  city = 'city',
  TimeToLocation = 'time_to_location_master',
  pairSeparable = 'pair_separable_master',
  pairStock = 'pair_stock_master',
  parcelStones = 'parcel_stones_master',
  tradeShow = 'trade_show_master',
  shade = 'shade_master',
  centerInclusion = 'center_inclusion_master',
  blackInclusion = 'black_inclusion_master',
  ReportType = 'report_type_master',
  labLocation = 'lab_location_master',
  milky = 'milky_master',
  BGM = 'bgm_master',
  pair = 'pair_master',
  HandA = 'H&A_master',
  growthType = 'growth_type_master'
}

export enum Diamond_type {
  Natural = 1,
  Lab_grown = 2,
  Both = 3
}
export enum Product_type {
  One = 1,
  Two = 2,
}
export enum Info_Key {
  Metal_tone = 'metal_tone',
  Metal_karat = 'metal_karat',
  Stone_master = 'stone_master',
  Shape_master = 'shape_master',
  Carat = 'carat',
  Color = 'color',
  Clarity = 'clarity',
  Head = 'head',
  Shank = 'shank',
  Setting_type = 'setting_type',
  Side_setting = 'side_setting',
  Brands = 'brands',
  Collection = 'collection',
  Cut = 'cut',
  Metal_Master = 'metal_master',
  MM_Size = 'mm_size',
  Item_Size = 'item_size',
  Item_Length = 'item_length',
  Tag = 'tag'
}
export enum DIAMOND_ORIGIN {
  Natural = "natural",
  LabGrown = "lab_grown",
}

export enum IMAGE_UPLOAD_TYPE {
  productImage = '1',
  otherImage = '2',
  thirtySixImages = '3',
  videoUpload = '4',
  glbUpload = '5'
}

export enum COUPON_DISCOUNT_TYPE {
  PercentageDiscount = 'percentage_discount',
  FixedAmountDiscount = 'fixed_amount_discount'
}

export enum COUPON_DURATION {
  Once = 'once',
  Forever = 'forever'
}

export enum TemplateThreeSectionType {
  CategorySection = 'category_section',
  EventSection = 'event_section',
  StyleSection = 'style_section',
  ProductPageBanner = 'product_page_banner',
  ProductModel = 'product_model'
}
export enum TemplateSixSectionType {
  CategorySection = 'category_section',
  EventSection = 'event_section',
  StyleSection = 'style_section',
}

export enum ABOUT_US_SECTION_TYPE {
  banner = 'banner',
  FeaturesSection = 'features_section',
  MarketingSection = 'marketing_section'
}

export enum TemplateThreeDiamondShapeSectionType {
  BasicShape = 'basic_shape',
  specialShape = 'special_shape'
}

export enum FONT_TYPE {
  PRIMARY = 'primary',
  SECONDARY = 'secondary',
}

export enum FONT_UPLOAD_TYPE {
  FILE = 'file',
  GOOGLE = 'google',
}

export enum SECTION_NAME {
  HEADER = 'header',
  FOOTER = 'footer',
  HOME_PAGE = 'home_page',
  PRODUCT_CARD = 'product_card',
  PRODUCT_FILTER = 'product_filter',
  PRODUCT_DETAIL = 'product_detail',
  CREATE_YOUR_OWN = 'create_your_own',
  LOGIN = 'login',
  REGISTRATION = 'registration',
  TOAST = 'toast',
  BUTTON = 'button',
  CART = 'cart',
  CHECKOUT = 'checkout',
  PROFILE = 'profile',
  VERIFY_OTP = 'verified_otp',
  CONFIGURATOR = 'configurator_detail',
  CONFIGURATOR_BUTTONS = 'configurator_buttons'
}

export enum MENU_TARGET_TYPE {
  SAME = 'same_tab',
  NEW = 'new_tab',
}

export enum MENU_ATTRIBUTE_TYPE {
  URL = 'url',
  SETTING_TYPE = 'setting_type',
  CATEGORY = 'category',
  BRAND = 'brand',
  COLLECTION = 'collection',
  DIAMOND_SHAPE = 'diamond_shape',

  // METAL = 'metal',
  METAL_TONE = 'metal_tone',
  GENDER = 'gender',
  PAGE = 'page',
  STATIC_PAGE = 'static_page',
  TEXT = 'text',
}

export enum FilterMasterKey {
  SettingStyle = 'side-setting',
  Metal = 'metal',
  Category = 'category',
  CategorySubCategory = 'category-subcategory',
  CategorySubCategorySubSubCategory = 'category-subcategory-subsubcategory',
  MetalTone = 'metal-tone',
  DiamondShape = 'diamond-shape',
  Collection = 'collection',
  Gender = 'gender',
  Brand = 'brand',
  DiamondColor = 'diamond-color',
  DiamondClarity = 'diamond-clarity',
  Stone = 'stone',
  cut = 'cut',
  ItemSize = 'item-size',
  ItemLength = 'item-length',
  FluorescenceIntensity = 'fluorescence-intensity',
  FluorescenceColor = 'fluorescence-color',
  FancyColor = 'fancy-color',
  FancyColorIntensity = 'fancy-color-intensity',
  FancyColorOvertone = 'fancy-color-overtone',
  GirdleThin = 'girdle-thin',
  GirdleThick = 'girdle-thick',
  GirdleCondition = 'girdle-condition',
  Polish = 'polish',
  Symmetry = 'symmetry',
  Shade = 'shade',
  Certificate = 'certificate',
  Lab = 'lab',
  Milky = 'milky',
  BGM = 'bgm',
  HandA = 'H&A',
  GrowthType = 'growth-type',
  DiamondWeight = "diamond-size",
  Price = "product-price",
}

export enum FilterItemScope {
  Product = 'product',
  Diamond = 'diamond',
  Both = 'both',
  None = 'none'
}

export enum FilterType {
  Single = "single",
  Multiple = "multiple",
  Range = "range"
}

export enum FilterTypeRange {
  Range = "range",
}

export enum FilterTypeWithoutRange {
  Single = "single",
  Multiple = "multiple",
}

export enum FilterTypeSingle {
  Single = "single",
}

export enum SectionName {
  'General Setting' = SECTION_NAME.HEADER,
  'Header Setting' = SECTION_NAME.HEADER,
  'Footer Setting' = SECTION_NAME.FOOTER,
  'Home Page Setting' = SECTION_NAME.HOME_PAGE,
  'Product Card Setting' = SECTION_NAME.PRODUCT_CARD,
  'Login Setting' = SECTION_NAME.LOGIN,
  'Sign-Up Setting' = SECTION_NAME.REGISTRATION,
  'Product Filter' = SECTION_NAME.PRODUCT_FILTER,
  'Product Detail' = SECTION_NAME.PRODUCT_DETAIL,
  'Create Your Own' = SECTION_NAME.CREATE_YOUR_OWN,
  'Toast' = SECTION_NAME.TOAST,
  'Button' = SECTION_NAME.BUTTON,
  'Cart' = SECTION_NAME.CART,
  'Checkout' = SECTION_NAME.CHECKOUT,
  'profile' = SECTION_NAME.PROFILE,
  'verify with otp' = SECTION_NAME.VERIFY_OTP,
  'Configurator Design' = SECTION_NAME.CONFIGURATOR,
  'Configurator Buttons' = SECTION_NAME.CONFIGURATOR_BUTTONS
}
export const LogsType: any = {
  metal_master: "Metal Master",
  metal_karat: "Metal Karat",
  product: "Product",
  diamond_group_master: "Diamond Group Mater",
  order: "Order",
  order_shipping_city: "Order Shipping City",
  order_billing_city: "Order Billing City",
  order_user_billing_address: "Order User Billing Address",
  order_user_shipping_address: "Order User Shipping Address",
  gift_set_order: "Gift Set Order",
  gif_set_order_shipping_city: "Order Shipping City",
  gif_set_order_billing_city: "Order Billing City",
  gift_set_order_user_billing_address: "Order Billing Address",
  gift_set_order_user_shipping_address: "Order Shipping Address",
  config_product_order: "Config Product Order",
  config_product_order_shipping_city: "Order Shipping City",
  config_product_order_billing_city: "Order Billing City",
  config_product_order_user_billing_address: "Order Billing Address",
  config_product_order_user_shipping_address: "Order Shipping Address",
  order_with_paypal: "Order With Paypal",
  order_with_paypal_shipping_city: "Order Shipping City",
  order_with_paypal_billing_city: "Order Billing City",
  order_with_paypal_user_billing_address: "Orde Billing Address",
  order_with_paypal_user_shipping_address: "Order Shipping Address",
  banner: "Banner",
  featureSection: "Feature Section",
  marketing_popup: "Marketing Popup",
  Marketing_bennar: "Marketing Banner",
  our_story: "Our Story",
  address: "Address",
  enquiry: "Enquiry",
  product_enquiry: "Product Enquiry",
  metal_ton: "Metal Tone",
  brand: "Brand",
  diamond_carat_size: "Diamond Carat Size",
  clarity: "Clarity",
  collection: "Colletion",
  color: "Color",
  cut: "Cut",
  diamond_shape: "Diamond Shape",
  gem_stone: "Gemstone",
  head: "Head",
  hook_type: "Hook Type",
  item_length: "Item Length",
  item_size: "Item Size",
  mm_size: "MMSize",
  sieve_size: "Sieve Size",
  setting_carat_weight: "Setting Carat Weight",
  setting_type: "Setting Type",
  shank: "Shank",
  side_setting: "Side Setting",
  tag: "Tag",
  city: "City",
  country: "Country",
  currency: "Currency",
  master: "Master",
  page: "Page",
  state: "State",
  tax: "Tax",
  temaplete_two_banner: "Template Two Banner",
  temaplete_two_feature_section: "Template Two Feature Section",
  temaplete_two_home_about_banner: "Template Two Home About Banner",
  temaplete_two_home_about_feature: "Template Two Home About Feature",
  temaplete_two_home_about_marketing: "Template Two Home About Marketing",
  temaplete_two_home_about_marketing_popup: "Template Two Home About Marketing Popup",
  temaplete_two_home_marketing_section: "Template Two Home Marketing Section",
  temaplete_two_product_section: "Template Two Product Section",
  temaplet_five_banner: "Template Five Banner",
  temaplet_five_category: "Template Five Category",
  temaplet_five_diamond: "Template Five Diamond",
  temaplet_five_jewellry: "Template Five Jewellry",
  temaplet_five_product_modle: "Template Five Product Modle",
  template_six_banner: "Template Six Banner",
  template_six_diamon_shape: "Template Six Diamond Shape",
  template_six_instagram: "Template Six Instagram",
  template_six_shape_marque: "Template Six Shape Marque",
  template_six_Shop_by: "Template Six ShopBy",
  temaplate_Six_sparkling: "Template Six Sparkling",
  temaplate_three_diamondshape: "Template Three Diamond shpe",
  temaplate_three_shopeby: "Template Three ShopBy",
  temaplate_three_splash_screen: "Template Three Splash Screen",
  template_seven_offers_slider: "Template Seven Offers Slider Section",
  template_seven_single_offer_top: "TemplateSevenOfferTopSection",
  template_seven_single_offer_bottom: "Template Seven Offer Bottom Section",
  template_seven_attractive_jewelry: "Template Seven Attractive Jewelry Section",
  template_seven_jewelry_Categories: "Template Seven Jewellry Categories Section",
  template_seven_stunning_desgin: "Template Seven Stunning Desgin Section",
  template_seven_festive_sale_offer: "Template Seven Festive Sale Offer Section",
  template_seven_dazzling_and_stylish: "Template Seven Dazzling And Stylish Section",
  template_seven_category_and_products: "Template Seven Category And products Section",
  template_seven_stunning_jewels: "Template Seven Stunning Jewels Section",
  template_seven_luminous_design: "Template Seven Luminous Design Section",
  template_seven_testimonial: "Template Seven Testimonial Section",
  template_seven_testimonial_detail: "Template Seven Testimonial Detail Section",
  template_seven_new_and_blog: "Template Seven New And Blog Section",
  about_us: "AboutUs",
  all_product_cart: "All Product Cart",
  auth: "Auth",
  birth_stone_product: "Birth Stone Product",
  birth_stone_product_upload: "Birth Stone Product Bulk Upload",
  blog_category: "Blog Category",
  blog: "Blog",
  cart_product: "Cart Product",
  category: "Category",
  companyinfo: "Company info",
  config_all_product_bulk_upload: "Config All Product Bulk Upload",
  config_bracelet_product_bulk_upload: "Config Bracelet Product Bulk Upload",
  config_eternity_product_bulk_upload: "Config Eternity Product Bulk Upload",
  config_product_bulk_upload_new: "Config Product Bulk Upload New",
  config_product_bulk_upload: "Config Product Bulk Upload",
  config_product_New_diamond_group_bulk_upload: "Config Product New Diamond Group Bulk Upload",
  coupon: "Coupon",
  customer: "Customer",
  genral_enquiry: "Genral Enquiry",
  faq: "Faq",
  faq_que_aws: "Faq Question Answer",
  gift_set_product: "Gift Set Product",
  gift_set_product_image: "Gift Set Product Image",
  home_about_main: "Home About Main",
  home_about_sub_content: "Home About Sub Content",
  info_section: "Info Section",
  loose_diamond_bulk_import: "Loose Diamond Bulk Import",
  loose_diamond_bulk_import_image: "Loose Diamond Bulk Import Image",
  mega_menu: "Mega Menu",
  meta_data: "Meta Data",
  payment_transaction: "Payment Transaction",
  gift_set_payment_transaction: "Gift Set Payment Transaction",
  config_payment_transaction: "Config Payment Transaction",
  config_payment_transaction_with_paypal: "Payment Transaction With Paypal",
  product_bulk_upload_with_choose_setting: "Product Bulk Upload With Choose Setting",
  product_bulk_upload_with_variant: "Product Bulk Upload With Variant",
  product_bulk_upload: "Product Bulk Upload",
  product_image_bulk_upload: "Product Image Bulk Upload",
  product_review: "Product Review",
  product_wish_list: "Product Wish List",
  variant_product_wish_list: "Variant Product Wish List",
  product_wish_list_with_product: "Product Wish List With Product",
  move_product_cart_to_wish_list: "Move Product Cart To WishList",
  retail_discount_config_product_bulk_upload: "Retail Discount Config Product Bulk Upload",
  role_api_permission: "Role Api Permission",
  role: "Role",
  role_configuration: "Role Configuration",
  menu_item: "Menu Item",
  shipping_charge: "Shipping Charge",
  static_page: "Static Page",
  subscription: "Subscription",
  testimonials: "Testimonial",
  themes: "Themes",
  web_config: "Web Config",
  theme_compony_info: "Theme Compony Info",
  upload: "Upload",
  user_management: "User Management",
  webhook: "Webhook",
  menu_item_with_permission: "Menu Item With Permission",
  stripe_transaction: "Stipe Transaction",
  razor_pay: "RazorPay",
  webhook_transaction_success: "Webhook Transaction Success",
  webhook_transaction_failed: "Webhook Transaction Failed",
  client_manage: "Client Manage",
  pay_pal: "PayPal",
  stripe: "Stripe",
  mega_menu_acttributes: "Mega Menu Attributes",
  configurator_setting: "Configurator Setting",
  store_address: "Store Address",
  filter: "Filter",
  email_template: "Email Template"
};

export const ProductComboType = {
  ETERNITY_BAND_PRODUCT: "4",
};

export const LogsActivityType: any = {
  BULK_UPLOAD: "Bulk Upload",
  RAZORPAY_EVENT: "Razorpay Event",
  PAYPAL_EVENT: "PayPal Event",
  STRIPE_EVENT: "Stripe Event",
  UPDATE_SYSTEM_COLOR: "UPDATE",
  DELETE_FONT_STYLE: "DELETE",
  UPDATE_FONT_STYLE: "UPDATE",
  SCRIPT: "UPDATE",
  LOGO_UPDATE: "UPDATE",
  SUBSCRIBE: "UPDATE",
  DELIVERY_STATUS: "UPDATE",
  ORDER_STATUS: "UPDATE",
  REMOVE_COUPON: "UPDATE",
  COMPANY_INFO_UPDATE: "UPDATE",
  IS_TRANDING: "UPDATE",
  IS_FEATURED: "UPDATE",
  CUSTOMER_INFO_UPDATE: "UPDATE",
  CUSTOMER_REGISTER_WITH_GOOGLE: "INSERT",
  CUSTOMER_REGISTER_WITH_SYSTEM: "INSERT",
  CUSTOMER_REGISTER: "INSERT",
  CHANGE_ANY_USER_PASSWORD: "UPDATE",
  RESETPASSWORD: "UPDATE",
  FORGOT_PASSWORD: "UPDATE",
  CHANGE_PASSWORD: "UPDATE",
  REFRESH_TOKEN: "Refresh Token",
  LOGIN: "LOGIN",
  CUSTOMER_LOGIN: "LOGIN",
  REGISTER: "INSERT",
  QUANTITY_UPDATE: "UPDATE",
  RATE_UPDATE: "UPDATE",
  STATUS_UPDATE: "UPDATE",
  DELETE: "DELETE",
  EDIT: "UPDATE",
  ADD: "INSERT"
}

export enum discount_based_on {
  Products = 'products',
  Categories = 'categories',
  Collections = 'collections',
  Styles = 'styles',
  Events = 'events',
  Lookbooks = 'lookbooks',
  PriceRang = 'price'
}

export enum product_type {
  DynamicSingleProduct = 'daynamic_single_product',
  VariantSingleProduct = 'variant_single_product',
  RingConfigurator = 'ring_configurtor',
  TreeStoneConfigurator = 'tree_stone_configurtor',
  EnternityBandConfigurator = 'enternity_band_configurator',
  BracelateConfigurator = 'bracelate_configurator',
  BirthStoneConfigurator = 'birth_stone_configurator',
  StudConfigProduct = 'stud_configurator',
  PendantConfigProduct = 'pendant_configurator'
}

export enum couponType {
  PercentageDiscount = "PercentageDiscount",
  FixedAmountDiscount = "FixedAmountDiscount",
}

export enum productFor {
  Free = 'free',
  ApplyDiscount = 'apply_discount',
}

export enum offerType {
  ProductType = 'product_type',
  OrderType = 'order_type',
  BuyXGetY = 'buy_x_get_y',
  order_with_free_product = 'order_with_free_product'
}

export enum DaysOfWeek {
  Monday = 0,
  Tuesday = 1,
  Wednesday = 2,
  Thursday = 3,
  Friday = 4,
  Saturday = 5,
  Sunday = 6,
}

export enum userSegments {
  New = "new user"
}

export enum isCombined {
  YES = "1",
  NO = "0"
}

export enum offerMethod {
  automatic = "automatic",
  manually = "manually"
}
export enum condition {
  productDirect = 'product_direct',
  orderDirect = 'order_direct',
  buys = 'buys',
  gets = 'gets'
}
export const imageMsg = 'Aspect Ratio'

export enum priceRoundingType {
  up = 'Nearest Up',
  down = 'Nearest Down',
  nearest = 'Automatic (Standard Rounding)'
}

export enum ProductType {
  NormalProduct = 1,
  VariantProduct = 2,
  catalogProduct = 3,
  WithoutChooseSettingProduct = "0",
  WithChooseSettingProduct = "1",

}
export enum RingConfigurator_Details 
{
  head="Head",
  shank="Shank",
  band="Band",
  HEAD="HEAD",
  SHANK="SHANK",
  BAND="BAND"
}

export enum StoneType {
  Diamond = 1,
  Gemstone = 2,
}

export enum DiamondDetailsType {
  CenterDiamond = 1,
  SideDiamond = 2,
}
export enum STUD_PUSH_BACK_TYPE {
  Push = 'push',
  Back = 'back',
  StudType='STUD_PUSH_BACK_PRODUCT'
}

export enum sampleFileType{
  BirthStoneProduct = 'BIRTH_STONE_PRODUCT',
  DiamondRange = 'DIAMOND_RANGE'
}
export enum DiamondTypeNames{
  CenterDiamond = 'Center Diamond',
  SideDiamonds = 'Side Diamonds'
}

export enum ChargeType{
  Fixed = 'FIXED',
  PerGram = 'PER_GRAM'
}
export enum videoExtension{
  mp4 = 'mp4',
  mov = 'mov',
  avi = 'avi',
  mkv = 'mkv'
}
export enum ITEM_SIZE_COUNTRY_KEY {
  USCanadaMexico = 'us_canada_mexico',
  UKAustraliaIrelandNewZealandSouthAfrica = 'uk_australia_ireland_newzealand_southafrica',
  France = 'france',
  GermanyRussiaUkraineAsia = 'germany_russia_ukraine_asia',
  IndiaChinaJapanSouthAmericaTurkeyIsrael = 'india_china_japan_southamerica_turkey_israel',
  ItalySpainNetherlandsSwitzerland = 'italy_spain_netherlands_switzerland',
}

export enum diamondType{
  LOOSE_DIAMOND = '1',
  DIAMOND_GROUP_MASTER = '0'
}

export enum MARGIN_APPLY_TYPE {
  Range = 'range',
  Attribute = 'attribute',
  All = 'all',
  LooseDiaRange = 'loose_range',
  LooseDiaAttribute = 'loose_attribute',
  LooseDaiAll = 'loose_all'
} 

export enum MetalTones{
  WG = 'WG',
  Silver = 'silver',
  Platinum = 'platinum'
}

export const MetalToneGroup = 'merged-wg-group'

export enum ColorClarityStoneType{
  Natural = 1,
  LabGrown = 2,
  Both = 3
}

export enum SubscriptionModules {
  WholeSite = 1,
  TreasureCollection = 2,
  ConfigRingProduct = 3,
  BirthStoneProduct = 4,
  ThreeStoneConfigProduct = 6,
  EternityProduct = 7,
  BraceletConfigurator = 8,
  StudConfigurator = 9,
  PendantConfigurator = 10,
}

// ** Lifecycle status of a subscribe-link / customer_subscription record.
export const CHECKOUT_SESSION_STATUS = {
  Pending: 'pending',
  Incomplete: 'incomplete',
  Expired: 'expired',
  Active: 'active',
  PastDue: 'past_due',
  Cancelled: 'cancelled',
} as const

export type CheckoutSessionStatus = (typeof CHECKOUT_SESSION_STATUS)[keyof typeof CHECKOUT_SESSION_STATUS]

export const UPDATABLE_SUBSCRIPTION_STATUSES: CheckoutSessionStatus[] = [
  CHECKOUT_SESSION_STATUS.Active,
  CHECKOUT_SESSION_STATUS.PastDue,
]

export const CANCELLABLE_SUBSCRIPTION_STATUSES: CheckoutSessionStatus[] = [
  CHECKOUT_SESSION_STATUS.Active,
  CHECKOUT_SESSION_STATUS.PastDue,
]

export const DiamondType = {
  Natural: 1,
  LabGrown: 2,
  NoDiamond: 3
}

export const ProductTypes = {
  RingConfigurator: 'RING_CONFIGURATOR',
  ThreeStoneConfigurator: 'THREE_STONE_CONFIGURATOR',
  EternityBandConfigurator: 'ETERNITY_BAND_CONFIGURATOR',
  BraceletConfigurator: 'BRACELET_CONFIGURATOR',
  StudConfigurator: 'EARRING_CONFIGURATOR',
  PendantConfigurator: 'PENDANT_CONFIGURATOR',
  TreasureConfigurator: 'TREASURE_CONFIGURATOR'
}

export const RingConfiguratorSkuBuilder = {
  Head: 'HEAD',
  Shank: 'SHANK',
  SideSetting: 'SIDE_SETTING',
  Metal: 'METAL',
  Karat: 'KARAT',
  CaratSize: 'CARAT',
  DiamondShape: 'SHAPE'
}


export const ThreeStoneConfiguratorSkuBuilder = {
  Head: 'HEAD',
  Shank: 'SHANK',
  SideSetting: 'SIDE_SETTING',
  Metal: 'METAL',
  Karat: 'KARAT',
  CaratSize: 'CARAT',
  DiamondShape: 'SHAPE'
}

export const EternityBandConfiguratorSkuBuilder = {
  SideSetting: 'SIDE_SETTING',
  Metal: 'METAL',
  Karat: 'KARAT',
  CaratSize: 'CARAT',
  DiamondShape: 'SHAPE',
  RingSize: 'RING_SIZE'
}

export const BraceletConfiguratorSkuBuilder = {
  SideSetting: 'SIDE_SETTING',
  Metal: 'METAL',
  Karat: 'KARAT',
  CaratSize: 'CARAT',
  DiamondShape: 'SHAPE',
  Length: 'LENGTH',
  HookType: 'HOOK_TYPE'
}

export const StudConfiguratorSkuBuilder = {
  Head: 'HEAD',
  SideSetting: 'SIDE_SETTING',
  Metal: 'METAL',
  Karat: 'KARAT',
  CaratSize: 'CARAT',
  DiamondShape: 'SHAPE',
  StudType: 'STUD_TYPE'
}

export const PendantConfiguratorSkuBuilder = {
  Head: 'HEAD',
  Metal: 'METAL',
  Karat: 'KARAT',
  CaratSize: 'CARAT',
  DiamondShape: 'SHAPE',
  PendantType: 'PENDANT_TYPE'
}

export const CONFIGURATOR_MODULE_OPTIONS:any = [
  { label: 'Ring Configurator', value: 'ring-configurator' },
  { label: 'Threestone Configurator', value: 'three-stone' },
  { label: 'Eternity Band Configurator', value: 'eternity-band' },
  { label: 'Bracelet Configurator', value: 'bracelete' },
  { label: 'Stud Configurator', value: 'stud-configurator' },
  { label: 'Pendant Configurator', value: 'pendant-configurator' },
]

export const WEBSITE_TEMPLATE_OPTIONS:any = [
  { label: 'Template One', value: 'TEMPLATEONE' },
  { label: 'Template Two', value: 'TEMPLATETWO' },
  { label: 'Template Three', value: 'TEMPLATETHREE' },
  { label: 'Template Four', value: 'TEMPLATEFOUR' },
  { label: 'Template Five', value: 'TEMPLATEFIVE' },
  { label: 'Template Six', value: 'TEMPLATESIX' },
  { label: 'Template Seven', value: 'TEMPLATESEVEN' },
  { label: 'Template Eight', value: 'TEMPLATEEIGHT' },
]

import { ITEM_SIZE_COUNTRY_KEY } from "src/data/enum"

export const TCC_TECH_COMPANY_KEY = "TCC_TECH"

export const REQUIRED_ERROR = "Field is required"
export const PHONE_NUMBER_ERROR = 'Phone Number must be between 8 and 10 digits'
export const CADCO = "CADCO"

export const ProductTypeList = [
    {
        label: 'Dynamic Product', id: 'dynamic_product'
    },

    {
        label: 'Setting Product', id: 'choose_setting_product'
    },
    {
        label: 'Ring Configurator', id: 'ring_configurator'
    },
    {
        label: 'Three Stone Configurator    ', id: 'three_stone_configurator'
    },
    {
        label: 'Eternity Band Configurator', id: 'eternity_band_configurator'
    },
    {
        label: 'Bracelet Configurator', id: 'bracelet_configurator'
    },
    {
        label: 'Stud Configurator', id: 'stud_configurator'
    },
    {
        label: 'Pendant Configurator', id: 'pendant_configurator'
    },
    {
        label: 'Cart Order Product', id: 'cart_order_product'
    }
]

export const TariffProductTypes = [
    {
        label: 'Dynamic Product', id: 'daynamic_single_product'
    },
    {
        label: 'Variant single product',
        id: "variant_single_product"
    },
    { 
        label: 'Birthstone configurator', 
        id: "birth_stone_configurator" 
    },
    {
        label: 'Ring Configurator', id: 'ring_configurtor'
    },
    {
        label: 'Three Stone Configurator    ', id: 'tree_stone_configurtor'
    },
    {
        label: 'Eternity Band Configurator', id: 'enternity_band_configurator'
    },
    {
        label: 'Bracelet Configurator', id: 'bracelate_configurator'
    },
    {
        label: 'Stud Configurator', id: 'stud_configurator'
    },
    {
        label: 'Pendant Configurator', id: 'pendant_configurator'
    },
]

export const MarginTypes = [
        { id: 'percentage', name: 'Percentage (%)' },
    ];

export const InstagramApiEndpoint = "Instagram api endpoint is required"
export const InstagramAccessToken = "Instagram access token is required"

export const DiamondType = [
    { name: 'Natural', id: 1 },
    { name: 'Lab Grown', id: 2 },
]

export const BandTypes = [
    {id:1, name:"No Matching Band", value:0},
    {id:2, name:"Matching Band", value:1},
]

export const ItemSizeCountryList = [
    { id: ITEM_SIZE_COUNTRY_KEY.USCanadaMexico, name: "US, Canada, Mexico", description: "Numerical scale from 0 to 13.5, including quarter and half sizes. Most common for North American operations." },
    { id: ITEM_SIZE_COUNTRY_KEY.France, name: "France", description: "Metric inner circumference in millimeters (e.g., 44 to 70). Standardized across the EU and international shipping." },
    { id: ITEM_SIZE_COUNTRY_KEY.GermanyRussiaUkraineAsia, name: "Germany, Russia, Ukraine, Asia", description: "Numerical scale from 1 to 27 based on inner diameter measurements." },
    { id: ITEM_SIZE_COUNTRY_KEY.IndiaChinaJapanSouthAmericaTurkeyIsrael, name: "India, China, Japan, South America, Turkey, Israel", description: "Numerical scale from 1 to 27 based on inner diameter measurements." },
    { id: ITEM_SIZE_COUNTRY_KEY.ItalySpainNetherlandsSwitzerland, name: "Italy, Spain, Netherlands, Switzerland", description: "Metric inner circumference in millimeters (e.g., 44 to 70). Standardized across the EU and international shipping." },
    { id: ITEM_SIZE_COUNTRY_KEY.UKAustraliaIrelandNewZealandSouthAfrica, name: "UK, Australia, Ireland, New Zealand, South Africa", description: "Alphabetical scale from A to Z+ (e.g., L, M, N). Used widely in Commonwealth countries." },
]

export const ProductTypes = [
    { label: 'Ring Configurator', value: 'RING_CONFIGURATOR', id: "RING_CONFIGURATOR" },
    { label: 'Three Stone Configurator', value: 'THREE_STONE_CONFIGURATOR', id: "THREE_STONE_CONFIGURATOR" },
    { label: 'Eternity Band Configurator', value: 'ETERNITY_BAND_CONFIGURATOR', id: "ETERNITY_BAND_CONFIGURATOR" },
    { label: 'Bracelet Configurator', value: 'BRACELET_CONFIGURATOR', id: "BRACELET_CONFIGURATOR" },
    { label: 'Pendant Configurator', value: 'PENDANT_CONFIGURATOR', id: "PENDANT_CONFIGURATOR" },
    { label: 'Earring Configurator', value: 'EARRING_CONFIGURATOR', id: "EARRING_CONFIGURATOR" },
    { label: 'Single Treasure Configurator', value: 'TREASURE_CONFIGURATOR', id: "TREASURE_CONFIGURATOR" },
];

export const ArrivalSlug = "new-arrival"

export const OVERDUE_SUBSCRIPTION_DIALOG = {
    TITLE: "Overdue Subscription Detected",
    EXPIRED_LINE_1: "Your subscription has expired.",
    EXPIRED_LINE_2: "Immediate renewal is recommended to restore access and avoid further service interruption",
    ATTENTION_REQUIRED: "Attention required",
    CLIENT_FALLBACK: "N/A",
    AMOUNT_DUE_LABEL: "Amount Due",
    ORIGINAL_DUE_DATE_LABEL: "Original Due Date",
    DAYS_OVERDUE_LABEL: "Days Overdue",
    PAY_NOW: "Pay Now",
    PAYMENT_LINK_ERROR:
        "This payment link has expired or is no longer available. Please contact support for assistance.",
}

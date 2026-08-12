import { config } from 'process'
import { apiEndPoints } from 'src/AppConstants'
import {
  IBusinessUser,
  ICommonAuditlogPagination,
  ICommonDiamondGroupPagination,
  ICommonOrderPagination,
  ICommonPagination,
  ICommonReportPagination,
  ICommonTempThree,
  IRoleConfiguration,
  MenuItems
} from 'src/data/interface'
import {
  getEncryptedText,
  getQueryUrlAuditLogPagiantion,
  getQueryUrlDiamondGroupPagiantion,
  getQueryUrlFormPagiantion,
  getQueryUrlOrderPagiantion,
  getQueryUrlReportPagination,
  getQueryUrlTempThree
} from 'src/utils/sharedFunction'
import { httpMethods, serviceMaker } from './ServiceWarpper'

// otp
export const SUPER_ADMIN_OTP = (payload: any, id: number, company_key: string) =>
  serviceMaker(`${apiEndPoints.SUPER_ADMIN_OTP}/${id}?company_key=${company_key}`, httpMethods.POST, payload)
export const RESEND_OTP = (payload: any, key: string) => serviceMaker(`${apiEndPoints.RESEND_OTP}?company_key=${key}`, httpMethods.POST, payload)
export const GET_ALL_ROLES = () => serviceMaker(`${apiEndPoints.GET_ALL_ROLES}?no_pagination=1`, httpMethods.GET)
export const GET_ALL_ROLES_USERS = () => serviceMaker(`${apiEndPoints.GET_ALL_ROLES_USER}?no_pagination=1`, httpMethods.GET)

export const GET_ALL_MENU_ITEMS = (payload: MenuItems) =>
  serviceMaker(`${apiEndPoints.GET_ALL_MENU_ITEMS}?no_pagination=1&${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)

export const GET_ALL_ACTIONS = () => serviceMaker(`${apiEndPoints.GET_ALL_ACTIONS}?no_pagination=1`, httpMethods.GET)

export const ADD_ROLE_CONFIGURATION = (payload: IRoleConfiguration) =>
  serviceMaker(`${apiEndPoints.ROLE_CONFIGURATION}`, httpMethods.POST, payload)

export const GET_ROLE_CONFIGURATION = (id: number) =>
  serviceMaker(`${apiEndPoints.ROLE_CONFIGURATION}/${id}`, httpMethods.GET)

export const UPDATE_ROLE_CONFIGRATION = (payload: IRoleConfiguration, id: number) =>
  serviceMaker(`${apiEndPoints.ROLE_CONFIGURATION}/${id}`, httpMethods.PUT, payload)

export const ACTIVE_DEACTIVATE_ROLE = (payload: { is_active: string }, id: number) =>
  serviceMaker(`${apiEndPoints.ROLE_CONFIGURATION}/${id}`, httpMethods.PATCH, payload);


export const GET_ALL_BUSINESS_USER = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.BUSINESS_USER}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)

export const GET_BUSINESS_USER_BY_ID = (id: number) =>
  serviceMaker(`${apiEndPoints.BUSINESS_USER}/${id}`, httpMethods.GET)

export const ADD_BUSINESS_USER = (payload: FormData) =>
  serviceMaker(`${apiEndPoints.BUSINESS_USER}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const UPDATE_BUSINESS_USER = (payload: FormData, id: number) =>
  serviceMaker(
    `${apiEndPoints.BUSINESS_USER}/${encodeURIComponent(getEncryptedText(id.toString()))}`,
    httpMethods.PUT_CONFIG,
    payload,
    {
      headers: { 'Content-Type': 'multipart/form-data' }
    }
  )

export const DELETE_BUSINESS_USER = (id: number) =>
  serviceMaker(
    `${apiEndPoints.BUSINESS_USER}/${encodeURIComponent(getEncryptedText(id.toString()))}`,
    httpMethods.DELETE
  )

export const GET_ACCESS_MENU_ITEMS = (searchText?: string) =>
  serviceMaker(
    `${apiEndPoints.GET_ACCESS_MENU_ITEMS}${searchText ? `?search_text=${encodeURIComponent(searchText)}` : ''}`,
    httpMethods.GET
  )

export const BANNER_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.BANNER}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const BANNER_EDIT = (payload: any) =>
  serviceMaker(`${apiEndPoints.BANNER_EDIT}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const BANNER_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.BANNER}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const BANNER_DELETE = (payload: any) => serviceMaker(`${apiEndPoints.BANNER_DELETE}`, httpMethods.POST, payload)
export const BANNER_STATUS = (payload: any) => serviceMaker(`${apiEndPoints.BANNER_STATUS}`, httpMethods.PUT, payload)

export const TEMPLATE_TWO_BANNER_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_BANNER_ADD}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const TEMPLATE_TWO_BANNER_EDIT = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_BANNER_EDIT}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_TWO_BANNER_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_BANNER_GET_ALL}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_TWO_BANNER_DELETE = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_BANNER_DELETE}`, httpMethods.POST, payload)
export const TEMPLATE_TWO_BANNER_STATUS = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_BANNER_STATUS}`, httpMethods.PUT, payload)

export const TEMPLATE_TWO_HOME_ABOUT_BANNER_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_HOME_ABOUT_BANNER_ADD}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_TWO_HOME_ABOUT_BANNER_EDIT = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_HOME_ABOUT_BANNER_EDIT}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_TWO_HOME_ABOUT_BANNER_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(
    `${apiEndPoints.TEMPLATE_TWO_HOME_ABOUT_BANNER_GET_ALL}?${getQueryUrlFormPagiantion(payload)}`,
    httpMethods.GET
  )
export const TEMPLATE_TWO_HOME_ABOUT_BANNER_DELETE = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_HOME_ABOUT_BANNER_DELETE}`, httpMethods.POST, payload)
export const TEMPLATE_TWO_HOME_ABOUT_BANNER_STATUS = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_HOME_ABOUT_BANNER_STATUS}`, httpMethods.PUT, payload)
export const NEW_COLLECTION_AND_BEST_SELLER_GET_TEMP_1 = (Product_type: any) =>
  serviceMaker(
    `${apiEndPoints.TEMP_ONE_PRODUCT_SECTION}/${Product_type}`,
    httpMethods.GET
  )
export const TEMP_ONE_PRODUCT_SECTION_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMP_ONE_PRODUCT_SECTION}`, httpMethods.PUT, payload)

export const NEW_ARIVALS_GET_TEMP_1 = (Product_type: any) =>
  serviceMaker(
    `${apiEndPoints.TEMP_ONE_NEW_ARIVALS}/${Product_type}`,
    httpMethods.GET
  )
export const NEW_ARIVALS_ADD_TEMP_1 = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMP_ONE_NEW_ARIVALS}`, httpMethods.PUT, payload)


export const TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_ADD}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_EDIT = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_EDIT}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(
    `${apiEndPoints.TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_GET_ALL}?${getQueryUrlFormPagiantion(payload)}`,
    httpMethods.GET
  )
export const TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_DELETE = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_DELETE}`, httpMethods.POST, payload)
export const TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_STATUS = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_HOME_ABOUT_FEATURES_SECTION_STATUS}`, httpMethods.PUT, payload)

export const TEMPLATE_TWO_HOME_ABOUT_MARKETING_SECTION_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_HOME_ABOUT_MARKETING_SECTION_ADD}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_TWO_HOME_ABOUT_MARKETING_SECTION_EDIT = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_HOME_ABOUT_MARKETING_SECTION_EDIT}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_TWO_HOME_ABOUT_MARKETING_SECTION_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(
    `${apiEndPoints.TEMPLATE_TWO_HOME_ABOUT_MARKETING_SECTION_GET_ALL}?${getQueryUrlFormPagiantion(payload)}`,
    httpMethods.GET
  )
export const TEMPLATE_TWO_HOME_ABOUT_MARKETING_SECTION_DELETE = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_HOME_ABOUT_MARKETING_SECTION_DELETE}`, httpMethods.POST, payload)
export const TEMPLATE_TWO_HOME_ABOUT_MARKETING_SECTION_STATUS = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_HOME_ABOUT_MARKETING_SECTION_STATUS}`, httpMethods.PUT, payload)

export const ADD_MARKETING_BANNER = (payload: any) =>
  serviceMaker(`${apiEndPoints.ADD_MARKETING_BANNER}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const EDIT_MARKETING_BANNER = (payload: any) =>
  serviceMaker(`${apiEndPoints.EDIT_MARKETING_BANNER}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const GET_ALL_MARKETING_BANNER = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_MARKETING_BANNER}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const DELETE_MARKETING_BANNER = (payload: any) =>
  serviceMaker(`${apiEndPoints.DELETE_MARKETING_BANNER}`, httpMethods.POST, payload)
export const STATUS_UPDATE_MARKETING_BANNER = (payload: any) =>
  serviceMaker(`${apiEndPoints.STATUS_UPDATE_MARKETING_BANNER}`, httpMethods.PUT, payload)

export const TEMPLATE_TWO_ADD_MARKETING_BANNER = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_ADD_MARKETING_BANNER}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_TWO_EDIT_MARKETING_BANNER = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_EDIT_MARKETING_BANNER}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_TWO_GET_ALL_MARKETING_BANNER = (payload: ICommonPagination) =>
  serviceMaker(
    `${apiEndPoints.TEMPLATE_TWO_GET_ALL_MARKETING_BANNER}?${getQueryUrlFormPagiantion(payload)}`,
    httpMethods.GET
  )
export const TEMPLATE_TWO_DELETE_MARKETING_BANNER = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_DELETE_MARKETING_BANNER}`, httpMethods.POST, payload)
export const TEMPLATE_TWO_STATUS_UPDATE_MARKETING_BANNER = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_STATUS_UPDATE_MARKETING_BANNER}`, httpMethods.PUT, payload)

export const MAIN_CONTENT_HOME_ABOUT_EDIT = (payload: any) =>
  serviceMaker(`${apiEndPoints.MAIN_CONTENT_HOME_ABOUT_EDIT}`, httpMethods.POST, payload)
export const GET_MAIN_HOME_ABOUT_SECTION = () =>
  serviceMaker(`${apiEndPoints.GET_MAIN_HOME_ABOUT_SECTION}`, httpMethods.GET)
export const ADD_HOME_ABOUT_SECTION = (payload: any) =>
  serviceMaker(`${apiEndPoints.ADD_HOME_ABOUT_SECTION}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const EDIT_HOME_ABOUT_SECTION = (payload: any) =>
  serviceMaker(`${apiEndPoints.EDIT_HOME_ABOUT_SECTION}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const GET_ALL_HOME_ABOUT_SECTION = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_HOME_ABOUT_SECTION}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const DELETE_HOME_ABOUT_SECTION = (payload: any) =>
  serviceMaker(`${apiEndPoints.DELETE_HOME_ABOUT_SECTION}`, httpMethods.POST, payload)
export const STATUS_UPDATE_HOME_ABOUT_SECTION = (payload: any) =>
  serviceMaker(`${apiEndPoints.STATUS_UPDATE_HOME_ABOUT_SECTION}`, httpMethods.PUT, payload)
export const GET_FEATURE_SECTION_GET_HEADING = () =>
  serviceMaker(`${apiEndPoints.TEMPLATE_ONE_FEATURE_SECTION_HEADING}`, httpMethods.GET)
export const ADD_FEATURE_SECTION_HEADING = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_ONE_FEATURE_SECTION_HEADING}`, httpMethods.POST, payload)
export const EDIT_FEATURE_SECTION_HEADING = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_ONE_FEATURE_SECTION_HEADING}`, httpMethods.PUT, payload)

export const ADD_FEATURES_SECTION = (payload: any) =>
  serviceMaker(`${apiEndPoints.ADD_FEATURES_SECTION}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const EDIT_FEATURES_SECTION = (payload: any) =>
  serviceMaker(`${apiEndPoints.EDIT_FEATURES_SECTION}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const GET_ALL_FEATURES_SECTION = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_FEATURES_SECTION}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const DELETE_FEATURES_SECTION = (payload: any) =>
  serviceMaker(`${apiEndPoints.DELETE_FEATURES_SECTION}`, httpMethods.POST, payload)
export const STATUS_UPDATE_FEATURES_SECTION = (payload: any) =>
  serviceMaker(`${apiEndPoints.STATUS_UPDATE_FEATURES_SECTION}`, httpMethods.PUT, payload)

export const TEMPLATE_TWO_ADD_FEATURES_SECTION = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_ADD_FEATURES_SECTION}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_TWO_EDIT_FEATURES_SECTION = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_EDIT_FEATURES_SECTION}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_TWO_GET_ALL_FEATURES_SECTION = (payload: ICommonPagination) =>
  serviceMaker(
    `${apiEndPoints.TEMPLATE_TWO_GET_ALL_FEATURES_SECTION}?${getQueryUrlFormPagiantion(payload)}`,
    httpMethods.GET
  )
export const TEMPLATE_TWO_DELETE_FEATURES_SECTION = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_DELETE_FEATURES_SECTION}`, httpMethods.POST, payload)
export const TEMPLATE_TWO_STATUS_UPDATE_FEATURES_SECTION = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_TWO_STATUS_UPDATE_FEATURES_SECTION}`, httpMethods.PUT, payload)

// ** New collection & Best seller product
export const NEW_COLLECTION_AND_BEST_SELLER_ADD = (payload: any, id: any) =>
  serviceMaker(`${apiEndPoints.NEW_COLLECTION_AND_BEST_SELLER}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const NEW_COLLECTION_AND_BEST_SELLER_ADD_NEW = (payload: any) =>
  serviceMaker(`${apiEndPoints.NEW_COLLECTION_AND_BEST_SELLER}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const NEW_COLLECTION_AND_BEST_SELLER_GET = (Product_type: any) =>
  serviceMaker(
    `${apiEndPoints.NEW_COLLECTION_AND_BEST_SELLER}/${Product_type}`,
    httpMethods.GET
  )

// ** Template Three Banner [Splash Screen]
export const TEMPLATE_THREE_SPLASH_SCREEN_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_SPLASH_SCREEN}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_THREE_SPLASH_SCREEN_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_SPLASH_SCREEN}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_THREE_SPLASH_SCREEN_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_SPLASH_SCREEN}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_THREE_SPLASH_SCREEN_DELETE = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_SPLASH_SCREEN}/${id}`, httpMethods.DELETE)
export const TEMPLATE_THREE_SPLASH_SCREEN_STATUS = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_SPLASH_SCREEN}/${id}`, httpMethods.PATCH)

// ** Template Three Banner [Diamond Shape]
export const TEMPLATE_THREE_DIAMOND_SHAPE_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_DIAMOND_SHAPE}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_THREE_DIAMOND_SHAPE_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_DIAMOND_SHAPE}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_THREE_DIAMOND_SHAPE_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_DIAMOND_SHAPE}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_THREE_DIAMOND_SHAPE_DELETE = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_DIAMOND_SHAPE}/${id}`, httpMethods.DELETE)
export const TEMPLATE_THREE_DIAMOND_SHAPE_STATUS = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_DIAMOND_SHAPE}/${id}`, httpMethods.PATCH)

// ** Template Three Banner [Shop By]
export const TEMPLATE_THREE_SHOP_BY_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_SHOP_BY}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_THREE_SHOP_BY_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_SHOP_BY}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_THREE_SHOP_BY_GET_ALL = (payload: ICommonTempThree) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_SHOP_BY}?${getQueryUrlTempThree(payload)}`, httpMethods.GET)
export const TEMPLATE_THREE_SHOP_BY_DELETE = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_SHOP_BY}/${id}`, httpMethods.DELETE)
export const TEMPLATE_THREE_SHOP_BY_STATUS = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_SHOP_BY}/${id}`, httpMethods.PATCH)

// ** Template Six Banner [Banner Section]
export const TEMPLATE_SIX_BANNER_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_BANNER}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_SIX_BANNER_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_BANNER}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_SIX_BANNER_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_BANNER}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_SIX_BANNER_DELETE = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_BANNER}/${id}`, httpMethods.DELETE)
export const TEMPLATE_SIX_BANNER_STATUS = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_BANNER}/${id}`, httpMethods.PATCH)

// ** Template Six Banner [Diamond Shape]
export const TEMPLATE_SIX_DIAMOND_SHAPE_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_DIAMOND_SHAPE}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_SIX_DIAMOND_SHAPE_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_DIAMOND_SHAPE}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_SIX_DIAMOND_SHAPE_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_DIAMOND_SHAPE}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_SIX_DIAMOND_SHAPE_DELETE = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_DIAMOND_SHAPE}/${id}`, httpMethods.DELETE)
export const TEMPLATE_SIX_DIAMOND_SHAPE_STATUS = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_DIAMOND_SHAPE}/${id}`, httpMethods.PATCH)

// ** Template Six Banner [Banner Section]
export const TEMPLATE_SIX_INSTAGRAM_ADD = (payload: any) => serviceMaker(`${apiEndPoints.TEMPLATE_SIX_INSTAGRAM}`, httpMethods.POST, payload)
export const TEMPLATE_SIX_INSTAGRAM_GET_ALL = () =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_INSTAGRAM}`, httpMethods.GET)

// ** Template Three Banner [Shop By Category / Event]
export const TEMPLATE_SIX_SHOP_BY_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_SHOP_BY}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_SIX_SHOP_BY_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_SHOP_BY}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_SIX_SHOP_BY_GET_ALL = (payload: ICommonTempThree) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_SHOP_BY}?${getQueryUrlTempThree(payload)}`, httpMethods.GET)
export const TEMPLATE_SIX_SHOP_BY_DELETE = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_SHOP_BY}/${id}`, httpMethods.DELETE)
export const TEMPLATE_SIX_SHOP_BY_STATUS = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_SHOP_BY}/${id}`, httpMethods.PATCH)

// ** About section
export const ABOUT_US_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.ABOUT_US}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const ABOUT_US_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.ABOUT_US}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const ABOUT_US_GET_ALL = (payload: ICommonTempThree) =>
  serviceMaker(`${apiEndPoints.ABOUT_US}?${getQueryUrlTempThree(payload)}`, httpMethods.GET)
export const ABOUT_US_DELETE = (id: any) =>
  serviceMaker(`${apiEndPoints.ABOUT_US}/${id}`, httpMethods.DELETE)
export const ABOUT_US_STATUS = (id: any) =>
  serviceMaker(`${apiEndPoints.ABOUT_US}/${id}`, httpMethods.PATCH)

// ** Template six Banner [Shop By Category / Event]
export const TEMPLATE_SIX_SHAPE_MARQUE_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_SHAPE_MARQUE}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_SIX_SHAPE_MARQUE_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_SHAPE_MARQUE}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_SIX_SHAPE_MARQUE_GET_ALL = (payload: ICommonTempThree) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_SHAPE_MARQUE}?${getQueryUrlTempThree(payload)}`, httpMethods.GET)
export const TEMPLATE_SIX_SHAPE_MARQUE_DELETE = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_SHAPE_MARQUE}/${id}`, httpMethods.DELETE)
export const TEMPLATE_SIX_SHAPE_MARQUE_STATUS = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_SHAPE_MARQUE}/${id}`, httpMethods.PATCH)

// template 7 section
export const TEMPLATE_SEVEN_GET_ALL_SLIDER = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_SLIDER}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_SEVEN_POST_SLIDER = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_SLIDER_POST}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const TEMPLATE_SEVEN_SLIDER_EDIT = (payload: any, id: number) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_SLIDER_EDIT}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }

  })
export const TEMPLATE_SEVEN_SLIDER_DELETE = (id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_SLIDER}/${id}`, httpMethods.DELETE)

export const TEMPLATE_SEVEN_SLIDER_PATCH = (payload: any, id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_SLIDER}/${id}`, httpMethods.PATCH, payload)
export const TEMPLATE_SEVEN_GET_ALL_OFFER = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_OFFER_TOP}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_SEVEN_BANNER_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_OFFER_TOP_ADD}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const TEMPLATE_SEVEN_TOPOFFER_EDIT = (payload: any, id: number) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_OFFER_TOP_EDIT}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_SEVEN_TOPOFFER_DELETE = (id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_OFFER_TOP}/${id}`, httpMethods.DELETE)
export const TEMPLATE_SEVEN_TOPOFFER_PATCH = (id: string, payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_OFFER_TOP}/${id}`, httpMethods.PATCH, payload)
export const TEMPLATE_SEVEN_GET_OFFER_BOTTOM = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_OFFER_BOTTOM}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_SEVEN_POST_OFFER_BOTTOM = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_OFFER_BOTTOM_ADD}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const TEMPLATE_SEVEN_OFFER_BOTTOM_EDIT = (payload: any, id: number) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_OFFER_BOTTOM_EDIT}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }

  })
export const TEMPLATE_SEVEN_DELETE_OFFER_BOTTOM = (id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_OFFER_BOTTOM}/${id}`, httpMethods.DELETE)
export const TEMPLATE_SEVEN_OFFER_BOTTOM_PATCH = (id: string, payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_OFFER_BOTTOM}/${id}`, httpMethods.PATCH, payload)
export const TEMPLATE_SEVEN_ATTRACTIVE_GET = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_ATTRACTIVE_GET}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_SEVEN_ATTRACTIVE_POST = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_ATTRACTIVE_POST}`, httpMethods.POST, payload,{
  })

export const TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_GET}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)


export const TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_POST}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_EDIT = (payload: any, id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_POST}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }

  })
export const TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_PATCH = (payload: any, id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_GET}/${id}`, httpMethods.PATCH, payload)
export const TEMPLATE_SEVEN_STUNNING_DESIGN = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_STUNNING_DESIGN_GET}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_SEVEN_STUNNING_DESIGN_POST = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_STUNNING_DESIGN_POST}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_SEVEN_PRODUCT_SECTION_POST = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_PRODUCT_POST}`, httpMethods.POST, payload)
export const TEMPLATE_SEVEN_PRODUCT_SECTION_DEL = (id: number) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_PRODUCT_DEL}/${id}`, httpMethods.DELETE
  )
export const TEMPLATE_SEVEN_PRODUCT_GET = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_PRODUCT_GET}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_DEL = (id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_ATTRACTIVE_CATEGORIES_GET}/${id}`, httpMethods.DELETE)
export const TEMPLATE_SEVEN_STUNNING_HEADING_GET = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_STUNNING_HEADING}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_SEVEN_STUNNING_HEADING_POST = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_STUNNING_HEADING}`, httpMethods.POST, payload)


export const TEMPLATE_SEVEN_PRODUCT_CATEGORY_GET = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_PRODUCT_CATEGORY_GET}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_SEVEN_PRODUCT_CATEGORY_DEL = (id: number) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_PRODUCT_CATEGORY}/${id}`, httpMethods.DELETE)
export const TEMPLATE_SEVEN_PRODUCT_CATEGORY_POST = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_PRODUCT_CATEGORY_POST}`, httpMethods.POST, payload)
export const TEMPLATE_SEVEN_PRODUCT_CATEGORY_POST_EDIT = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_PRODUCT_CATEGORY_EDIT}`, httpMethods.POST, payload)
export const TEMPLATE_SEVEN_PRODUCT_CATEGORY_PATCH = (id: number, payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_PRODUCT_CATEGORY}/${id}`, httpMethods.PATCH, payload)

export const TEMPLATE_SEVEN_PRODUCT_CATEGORY_HEADING_GET = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_PRODUCT_CATEGORY_HEADING_GET}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_SEVEN_PRODUCT_CATEGORY_HEADING_DEL = (id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_PRODUCT_CATEGORY_HEADING}/${id}`, httpMethods.DELETE)
export const TEMPLATE_SEVEN_PRODUCT_CATEGORY_HEADING_POST = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_PRODUCT_CATEGORY_HEADING_POST}`, httpMethods.POST, payload)
export const TEMPLATE_SEVEN_PRODUCT_CATEGORY_HEADING_EDIT = (payload: any, id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_PRODUCT_CATEGORY_HEADING_EDIT}/${id}`, httpMethods.POST, payload)

export const TEMPLATE_FESTIVE_SALE_GET = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_FESTIVE_SALE_GET}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_FESTIVE_SALE_POST = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_FESTIVE_SALE_POST}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const TEMPLATE_SEVEN_SALE_EDIT = (payload: any, id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_FESTIVE_SALE}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_SEVEN_SALE_PATCH = (payload: any, id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_FESTIVE_SALE_PATCH}/${id}`, httpMethods.PATCH, payload)
export const TEMPLATE_SEVEN_SALE_DEL = (id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_FESTIVE_SALE}/${id}`, httpMethods.DELETE)
export const TEMPLATE_SEVEN_FEATURED_PRODUCT_GET = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_STUNNING_DESIGN_GET}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_SEVEN_FEATURED_PRODUCT_POST = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_STUNNING_DESIGN_POST}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_SEVEN_SHOP_BY_CATEGORY_GET = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_SHOP_SECTION_GET}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)

export const TEMPLATE_SEVEN_FEATURED_PRODUCT_EDIT = (payload: any, id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_STUNNING_DESIGN}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_SEVEN_FEATURED_PRODUCT_PATCH = (payload: any, id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_STUNNING_DESIGN}/${id}`, httpMethods.PATCH, payload)

export const TEMPLATE_SEVEN_STUNNING_DESIGN_DEL = (id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_STUNNING_DESIGN}/${id}`, httpMethods.DELETE)
export const TEMPLATE_SEVEN_STUNNING_DESIGN_PATCH = (payload: any, id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_STUNNING_DESIGN}/${id}`, httpMethods.PATCH, payload)
export const TEMPLATE_SEVEN_TESTIMONIALS_DETAILS = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_TESTIMONIALS_DETAILS_GET}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_SEVEN_TESTIMONIALS_DETAILS_POST = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_TESTIMONIALS_DETAILS_POST}`, httpMethods.POST, payload)
export const TEMPLATE_SEVEN_TESTIMONIALS_DETAIL_EDIT = (payload: any, id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_TESTIMONIALS_DETAILS}/${id}`, httpMethods.PUT, payload)
export const TEMPLATE_SEVEN_TESTIMONIALS_DETAIL_DELETE = (id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_TESTIMONIALS_DETAILS}/${id}`, httpMethods.DELETE)
export const TEMPLATE_SEVEN_TESTIMONIALS_DETAILS_PATCH = (payload: any, id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_TESTIMONIALS_DETAILS}/${id}`, httpMethods.PATCH, payload)
export const TEMPLATE_SEVEN_TESTIMONIALS_GET = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_TESTIMONIALS_GET}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_SEVEN_TESTIMONIALS_POST = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_TESTIMONIALS}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }

  })
export const TEMPLATE_SEVEN_LUMINOUS_GET = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_LUMINOUS_GET}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_SEVEN_LUMINOUS_POST = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_LUMINOUS_POST}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_SEVEN_LUMINOUS_EDIT = (payload: any, id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_LUMINOUS_POST}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_SEVEN_LUMINOUS_DEL = (id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_LUMINOUS_POST}/${id}`, httpMethods.DELETE)
export const TEMPLATE_SEVEN_LUMINOUS_PATCH = (id: string, payload: any,) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SEVEN_LUMINOUS_POST}/${id}`, httpMethods.PATCH, payload)

// Template-8 section
export const TEMPLATE_EIGHT_POST = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_EIGHT}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_EIGHT_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_EIGHT}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_EIGHT_GET = () =>
  serviceMaker(`${apiEndPoints.TEMPLATE_EIGHT}`, httpMethods.GET)
export const TEMPLATE_EIGHT_PATCH = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_EIGHT}/${id}`, httpMethods.PATCH)
export const TEMPLATE_EIGHT_DEL = (id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_EIGHT_DEL}/${id}`, httpMethods.DELETE)

// TEMPLATE-6 SECTION


export const TEMPLATE_SIX_SPARKLE_SECTION_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_SPARKLE_SECTION}`, httpMethods.POST_CONFIG, payload)
export const TEMPLATE_SIX_SPARKLE_SECTION_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_SPARKLE_SECTION}/${id}`, httpMethods.PUT_CONFIG, payload)
export const TEMPLATE_SIX_SPARKLE_SECTION_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_SPARKLE_SECTION}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_SIX_SPARKLE_SECTION_DELETE = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_SPARKLE_SECTION}/${id}`, httpMethods.DELETE)
export const TEMPLATE_SIX_SPARKLE_SECTION_STATUS = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_SIX_SPARKLE_SECTION}/${id}`, httpMethods.PATCH)

// ** Product SKU dropdown
export const PRODUCT_SKU_LIST = () =>
  serviceMaker(`${apiEndPoints.PRODUCT_SKU_LIST}`, httpMethods.GET)
export const PRODUCT_SKU_LIST_TEMP_1 = () =>
  serviceMaker(`${apiEndPoints.PRODUCT_SKU_LIST_TEMP_ONE}`, httpMethods.GET)
export const PRODUCT_SKU_LIST_TEMP_4 = () =>
  serviceMaker(`${apiEndPoints.PRODUCT_SKU_LIST_TEMP_FOUR}`, httpMethods.GET)
export const PRODUCT_SKU_LIST_TEMP_EIGHT = () =>
  serviceMaker(`${apiEndPoints.PRODUCT_SKU_LIST_TEMP_EIGHT}`, httpMethods.GET)
export const PRODUCT_SKU_LIST_TEMP_2 = () =>
  serviceMaker(`${apiEndPoints.PRODUCT_SKU_LIST_TEMP_TWO}`, httpMethods.GET)
export const PRODUCT_SKU_LIST_TEMP_6 = () =>
  serviceMaker(`${apiEndPoints.PRODUCT_SKU_LIST_TEMP_SIX}`, httpMethods.GET)
export const PRODUCT_SKU_LIST_ADD_PRODUCT = () =>
  serviceMaker(`${apiEndPoints.PRODUCT_SKU_LIST_ADD_PRODUCT}`, httpMethods.GET)
export const PRODUCT_SKU_LIST_OFFERS = (product_type: number) =>
  serviceMaker(`${apiEndPoints.PRODUCT_SKU_LIST_OFFER}?product_type=${product_type}`, httpMethods.GET)
export const PRODUCT_SKU_LIST_MARGIN = (product_type: number) =>
  serviceMaker(`${apiEndPoints.PRODUCT_SKU_LIST_MARGIN}?product_type=${product_type}`, httpMethods.GET)
export const PRODUCT_SKU_LIST_PRODUCT_VARRIANT = () =>
  serviceMaker(`${apiEndPoints.PRODUCT_SKU_LIST_PRODUCT_VARRIANT}`, httpMethods.GET)

export const GET_PRODUCT_PRICE_DETAIL = (id: number) =>
  serviceMaker(`${apiEndPoints.GET_PRODUCT_PRICE_DETAIL}/${id}`, httpMethods.GET)

// ** Template Five Banner
export const TEMPLATE_THREE_BANNER_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_BANNER}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_THREE_BANNER_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_BANNER}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_THREE_BANNER_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_BANNER}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_THREE_BANNER_DELETE = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_BANNER}/${id}`, httpMethods.DELETE)
export const TEMPLATE_THREE_BANNER_STATUS = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_BANNER}/${id}`, httpMethods.PATCH)

// ** Template Five Diamond Section
export const TEMPLATE_THREE_DIAMOND_SECTION_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_DIAMOND_SECTION}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_THREE_DIAMOND_SECTION_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_DIAMOND_SECTION}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_THREE_DIAMOND_SECTION_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_DIAMOND_SECTION}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_THREE_DIAMOND_SECTION_DELETE = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_DIAMOND_SECTION}/${id}`, httpMethods.DELETE)
export const TEMPLATE_THREE_DIAMOND_SECTION_STATUS = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_DIAMOND_STATUS}/${id}`, httpMethods.PATCH)

// ** Template Five Category Section
export const TEMPLATE_THREE_CATEGORY_SECTION_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_CATEGORY_SECTION}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_THREE_CATEGORY_SECTION_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_CATEGORY_SECTION}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_THREE_CATEGORY_SECTION_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_CATEGORY_SECTION}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_THREE_CATEGORY_SECTION_DELETE = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_CATEGORY_SECTION}/${id}`, httpMethods.DELETE)
export const TEMPLATE_THREE_CATEGORY_SECTION_STATUS = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_CATEGORY_SECTION}/${id}`, httpMethods.PATCH)

// ** Template Five Jewelry Section
export const TEMPLATE_THREE_JEWELRY_SECTION_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_JEWELRY_SECTION}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_THREE_JEWELRY_SECTION_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_JEWELRY_SECTION}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_THREE_JEWELRY_SECTION_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_JEWELRY_SECTION}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_THREE_JEWELRY_SECTION_DELETE = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_JEWELRY_SECTION}/${id}`, httpMethods.DELETE)
export const TEMPLATE_THREE_JEWELRY_SECTION_STATUS = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_JEWELRY_SECTION}/${id}`, httpMethods.PATCH)

// ** Template Five Product Model Section
export const TEMPLATE_THREE_PRODUCT_MODEL_SECTION_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_PRODUCT_MODEL_SECTION}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_THREE_PRODUCT_MODEL_SECTION_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_PRODUCT_MODEL_SECTION}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_THREE_PRODUCT_MODEL_SECTION_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(
    `${apiEndPoints.TEMPLATE_THREE_PRODUCT_MODEL_SECTION}?${getQueryUrlFormPagiantion(payload)}`,
    httpMethods.GET
  )
export const TEMPLATE_THREE_PRODUCT_MODEL_SECTION_DELETE = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_PRODUCT_MODEL_SECTION}/${id}`, httpMethods.DELETE)
export const TEMPLATE_THREE_PRODUCT_MODEL_SECTION_STATUS = (id: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_THREE_PRODUCT_MODEL_SECTION}/${id}`, httpMethods.PATCH)

// *** Template four banner section
export const TEMPLATE_FOUR_GET_ALL_SLIDER = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_HOME_BANNER}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_FOUR_POST_SLIDER = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_HOME_BANNER}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_FOUR_SLIDER_EDIT = (id: number, payload: any,) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_HOME_BANNER}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }

  })
export const TEMPLATE_FOUR_SLIDER_DELETE = (id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_HOME_BANNER}/${id}`, httpMethods.DELETE)

export const TEMPLATE_FOUR_SLIDER_PATCH = (id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_HOME_BANNER}/${id}`, httpMethods.PATCH)
export const TEMPLATE_FOUR_GET_HIGHLIGHTS = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_HIGHLIGHTS}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)

export const TEMPLATE_FOUR_HIGHLIGHTS_EDIT = (payload: any,) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_HIGHLIGHTS}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }

  })
export const TEMPLATE_FOUR_HIGHLIGHTS_DELETE = (id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_HIGHLIGHTS}/${id}`, httpMethods.DELETE)

export const TEMPLATE_FOUR_HIGHLIGHTS_PATCH = (id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_HIGHLIGHTS}/${id}`, httpMethods.PATCH)
export const TEMPLATE_FOUR_CATEGORY_SECTION_GET = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_CATEGORY_SECTION}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)

export const TEMPLATE_FOUR_CATEGORY_SECTION_EDIT = (payload: any, id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_CATEGORY_SECTION}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }

  })
export const TEMPLATE_FOUR_CATEGORY_SECTION_POST = (payload: any,) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_CATEGORY_SECTION}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }

  })
export const TEMPLATE_FOUR_CATEGORY_SECTION_DEL = (id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_CATEGORY_SECTION}/${id}`, httpMethods.DELETE)

export const TEMPLATE_FOUR_CATEGORY_SECTION_PATCH = (id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_CATEGORY_SECTION}/${id}`, httpMethods.PATCH)
export const TEMPLATE_FOUR_CATEGORY_SECTION_GET_HEADING = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_CATEGORY_HEADING}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TEMPLATE_FOUR_CATEGORY_SECTION_EDIT_HEADING = (payload: any) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_CATEGORY_HEADING}`, httpMethods.PUT, payload)

export const TEMPLATE_FOUR_PRODUCT_SECTION_GET = (payload: ICommonPagination, sectionType: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_PRODUCT_SECTION}/product_type?${sectionType}`, httpMethods.GET)
export const TEMPLATE_FOUR_PRODUCT_SECTION_EDIT = (payload: any,) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_PRODUCT_SECTION}`, httpMethods.PUT, payload)
export const TEMPLATE_FOUR_LATEST_COLLECTION_GET = () =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_LATEST_COLLECTION}`, httpMethods.GET)
export const TEMPLATE_FOUR_LATEST_COLLECTION_POST = (payload: any,) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_LATEST_COLLECTION}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_FOUR_LATEST_COLLECTION_EDIT = (payload: any, id: number) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_LATEST_COLLECTION}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_FOUR_LATEST_COLLECTION_DEL = (id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_LATEST_COLLECTION}/${id}`, httpMethods.DELETE)

export const TEMPLATE_FOUR_LATEST_COLLECTION_PATCH = (id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_LATEST_COLLECTION}/${id}`, httpMethods.PATCH)
export const TEMPLATE_FOUR_ANTIQUE_PRODUCT_GET = () =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_ANTIQUE_PRODUCT}`, httpMethods.GET)
export const TEMPLATE_FOUR_ANTIQUE_PRODUCT_POST = (payload: any,) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_ANTIQUE_PRODUCT}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_FOUR_ANTIQUE_PRODUCT_EDIT = (payload: any, id: number) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_ANTIQUE_PRODUCT}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_FOUR_ANTIQUE_PRODUCT_DEL = (id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_ANTIQUE_PRODUCT}/${id}`, httpMethods.DELETE)
export const TEMPLATE_FOUR_ANTIQUE_PRODUCT_PATCH = (id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_ANTIQUE_PRODUCT}/${id}`, httpMethods.PATCH)

export const TEMPLATE_FOUR_JOURNAL_SECTION_GET = () =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_JOURNAL_SECTION}`, httpMethods.GET)
export const TEMPLATE_FOUR_JOURNAL_SECTION_POST = (payload: any,) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_JOURNAL_SECTION}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_FOUR_JOURNAL_SECTION_EDIT = (payload: any, id: number) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_JOURNAL_SECTION}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_FOUR_JOURNAL_SECTION_DEL = (id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_JOURNAL_SECTION}/${id}`, httpMethods.DELETE)
export const TEMPLATE_FOUR_JOURNAL_SECTION_PATCH = (id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_JOURNAL_SECTION}/${id}`, httpMethods.PATCH)
export const TEMPLATE_FOUR_ANCIENT_COLLECTION_GET = () =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_ANCIENT_COLLECTION}`, httpMethods.GET)
export const TEMPLATE_FOUR_ANCIENT_COLLECTION_POST = (payload: any,) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_ANCIENT_COLLECTION}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_FOUR_ANCIENT_COLLECTION_EDIT = (payload: any, id: number) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_ANCIENT_COLLECTION}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TEMPLATE_FOUR_ANCIENT_COLLECTION_DEL = (id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_ANCIENT_COLLECTION}/${id}`, httpMethods.DELETE)
export const TEMPLATE_FOUR_ANCIENT_COLLECTION_PATCH = (id: string) =>
  serviceMaker(`${apiEndPoints.TEMPLATE_FOUR_ANCIENT_COLLECTION}/${id}`, httpMethods.PATCH)

// color
export const ADD_COLOR = (payload: any) => serviceMaker(`${apiEndPoints.COLOR}`, httpMethods.POST, payload)
export const EDIT_COLOR = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.COLOR}/${id}`, httpMethods.PUT, payload)
export const GET_ALL_COLOR = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.COLOR}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const DELETE_COLOR = (id: any) => serviceMaker(`${apiEndPoints.COLOR}/${id}`, httpMethods.DELETE)
export const STATUS_UPDATE_COLOR = (id: any) => serviceMaker(`${apiEndPoints.COLOR}/${id}`, httpMethods.PATCH)

// brand
export const ADD_BRAND = (payload: any) => serviceMaker(`${apiEndPoints.BRAND}`, httpMethods.POST, payload)
export const EDIT_BRAND = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.BRAND}/${id}`, httpMethods.PUT, payload)
export const GET_ALL_BRAND = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.BRAND}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const DELETE_BRAND = (id: any) => serviceMaker(`${apiEndPoints.BRAND}/${id}`, httpMethods.DELETE)
export const STATUS_UPDATE_BRAND = (id: any) => serviceMaker(`${apiEndPoints.BRAND}/${id}`, httpMethods.PATCH)
export const BRAND_DROPDOWN_LIST = () =>
  serviceMaker(`${apiEndPoints.BRAND_DROPDOWN_LIST}?is_active=1&no_pagination=1`, httpMethods.GET)

// collection
export const ADD_COLLECTION = (payload: any) => serviceMaker(`${apiEndPoints.COLLECTION}`, httpMethods.POST, payload)
export const EDIT_COLLECTION = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.COLLECTION}/${id}`, httpMethods.PUT, payload)
export const GET_ALL_COLLECTION = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.COLLECTION}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const DELETE_COLLECTION = (id: any) => serviceMaker(`${apiEndPoints.COLLECTION}/${id}`, httpMethods.DELETE)
export const STATUS_UPDATE_COLLECTION = (id: any) => serviceMaker(`${apiEndPoints.COLLECTION}/${id}`, httpMethods.PATCH)

export const ADD_STATIC_PAGE = (payload: any) =>
  serviceMaker(`${apiEndPoints.ADD_STATIC_PAGE}`, httpMethods.POST, payload)
export const EDIT_STATIC_PAGE = (payload: any) =>
  serviceMaker(`${apiEndPoints.EDIT_STATIC_PAGE}`, httpMethods.PUT, payload)
export const GET_ALL_STATIC_PAGE = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_STATIC_PAGE}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)

export const GET_STATIC_PAGE_DETAILS = (id:number) =>
  serviceMaker(`${apiEndPoints.GET_ALL_STATIC_PAGE}/${id}`, httpMethods.GET)


export const DELETE_STATIC_PAGE = (payload: any) =>
  serviceMaker(`${apiEndPoints.DELETE_STATIC_PAGE}`, httpMethods.POST, payload)

export const STATUS_UPDATE_STATIC_PAGE = (payload: any) =>
  serviceMaker(`${apiEndPoints.STATUS_UPDATE_STATIC_PAGE}`, httpMethods.PUT, payload)

// carat size
export const CARAT_SIZE_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.CARAT_SIZE}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const CARAT_SIZE_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.CARAT_SIZE}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const CARAT_SIZE_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.CARAT_SIZE}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const CARAT_SIZE_DELETE = (id: any) => serviceMaker(`${apiEndPoints.CARAT_SIZE}/${id}`, httpMethods.DELETE)
export const CARAT_SIZE_STATUS = (id: any) => serviceMaker(`${apiEndPoints.CARAT_SIZE}/${id}`, httpMethods.PATCH)

// metal tone
export const METAL_TONE_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.METAL_TONE}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const METAL_TONE_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.METAL_TONE}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const METAL_TONE_GET = () =>
  serviceMaker(`${apiEndPoints.METAL_TONE_ALL}`, httpMethods.GET)
export const METAL_TONE_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.METAL_TONE}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const METAL_TONE_DELETE = (id: any) => serviceMaker(`${apiEndPoints.METAL_TONE}/${id}`, httpMethods.DELETE)
export const METAL_TONE_STATUS = (id: any) => serviceMaker(`${apiEndPoints.METAL_TONE}/${id}`, httpMethods.PATCH)
export const METAL_TONE_MASTER = () => serviceMaker(`${apiEndPoints.METAL_TONE_MASTER}`, httpMethods.GET)

// gold karat
export const GOLD_KT_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.GOLD_KT}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const GOLD_KT_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GOLD_KT}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const GOLD_KT_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.GOLD_KT}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const GOLD_KT_DELETE = (id: any) => serviceMaker(`${apiEndPoints.GOLD_KT}/${id}`, httpMethods.DELETE)
export const GOLD_KT_STATUS = (id: any) => serviceMaker(`${apiEndPoints.GOLD_KT}/${id}`, httpMethods.PATCH)
export const GOLD_KT_MASTER = () => serviceMaker(`${apiEndPoints.GOLD_KT_MASTER}`, httpMethods.GET)

export const GOLD_KT_MASTER_SETTING = () => serviceMaker(`${apiEndPoints.GOLD_KT_MASTER_SETTING}`, httpMethods.GET)


// setting style
export const SETTING_STYLE_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.SETTING_STYLE}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const SETTING_STYLE_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.SETTING_STYLE}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const SETTING_STYLE_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.SETTING_STYLE}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const SETTING_STYLE_DELETE = (id: any) => serviceMaker(`${apiEndPoints.SETTING_STYLE}/${id}`, httpMethods.DELETE)
export const SETTING_STYLE_STATUS = (id: any) => serviceMaker(`${apiEndPoints.SETTING_STYLE}/${id}`, httpMethods.PATCH)

// shank
export const SHANKS_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.SHANKS}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const SHANKS_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.SHANKS}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const SHANKS_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.SHANKS}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const SHANKS_DELETE = (id: any) => serviceMaker(`${apiEndPoints.SHANKS}/${id}`, httpMethods.DELETE)
export const SHANKS_STATUS = (id: any) => serviceMaker(`${apiEndPoints.SHANKS}/${id}`, httpMethods.PATCH)

// head
export const HEADS_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.HEAD}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const HEADS_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.HEAD}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const HEADS_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.HEAD}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const HEADS_DELETE = (id: any) => serviceMaker(`${apiEndPoints.HEAD}/${id}`, httpMethods.DELETE)
export const HEADS_STATUS = (id: any) => serviceMaker(`${apiEndPoints.HEAD}/${id}`, httpMethods.PATCH)

// stone
export const GEMSTONES_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.STONE}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const GEMSTONES_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.STONE}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const GEMSTONES_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.STONE}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const GEMSTONES_DELETE = (id: any) => serviceMaker(`${apiEndPoints.STONE}/${id}`, httpMethods.DELETE)
export const GEMSTONES_STATUS = (id: any) => serviceMaker(`${apiEndPoints.STONE}/${id}`, httpMethods.PATCH)
export const GEMSTONES_DROPDOWN = () => serviceMaker(`${apiEndPoints.GEMSTONES_DROPDOWN}`, httpMethods.GET)
export const GEMSTONES_DROPDOWN_WISHLIST = () => serviceMaker(`${apiEndPoints.GEMSTONES_DROPDOWN_WISHIST}`, httpMethods.GET)


// diamond shape
export const DIAMOND_SHAPE_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.DIAMOND_SHAPE}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const DIAMOND_SHAPE_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.DIAMOND_SHAPE}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const DIAMOND_SHAPE_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.DIAMOND_SHAPE}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const DIAMOND_SHAPE_DELETE = (id: any) => serviceMaker(`${apiEndPoints.DIAMOND_SHAPE}/${id}`, httpMethods.DELETE)
export const DIAMOND_SHAPE_STATUS = (id: any) => serviceMaker(`${apiEndPoints.DIAMOND_SHAPE}/${id}`, httpMethods.PATCH)

// clarity
export const CLARITY_ADD = (payload: any) => serviceMaker(`${apiEndPoints.CLARITY}`, httpMethods.POST, payload)
export const CLARITY_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.CLARITY}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const CLARITY_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.CLARITY}/${id}`, httpMethods.PUT, payload)
export const CLARITY_DELETE = (id: any) => serviceMaker(`${apiEndPoints.CLARITY}/${id}`, httpMethods.DELETE)
export const CLARITY_STATUS = (id: any) => serviceMaker(`${apiEndPoints.CLARITY}/${id}`, httpMethods.PATCH)

// cut
export const CUT_ADD = (payload: any) => serviceMaker(`${apiEndPoints.CUT}`, httpMethods.POST, payload)
export const CUT_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.CUT}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const CUT_EDIT = (id: any, payload: any) => serviceMaker(`${apiEndPoints.CUT}/${id}`, httpMethods.PUT, payload)
export const CUT_DELETE = (id: any) => serviceMaker(`${apiEndPoints.CUT}/${id}`, httpMethods.DELETE)
export const CUT_STATUS = (id: any) => serviceMaker(`${apiEndPoints.CUT}/${id}`, httpMethods.PATCH)

// setting carat weight
export const SETTING_WEIGHT_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.SETTING_WEIGHT}`, httpMethods.POST, payload)
export const SETTING_WEIGHT_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.SETTING_WEIGHT}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const SETTING_WEIGHT_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.SETTING_WEIGHT}/${id}`, httpMethods.PUT, payload)
export const SETTING_WEIGHT_DELETE = (id: any) =>
  serviceMaker(`${apiEndPoints.SETTING_WEIGHT}/${id}`, httpMethods.DELETE)
export const SETTING_WEIGHT_STATUS = (id: any) =>
  serviceMaker(`${apiEndPoints.SETTING_WEIGHT}/${id}`, httpMethods.PATCH)

// item Size
export const ITEM_SIZE_ADD = (payload: any) => serviceMaker(`${apiEndPoints.ITEM_SIZE}`, httpMethods.POST, payload)
export const ITEM_SIZE_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.ITEM_SIZE}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const ITEM_SIZE_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.ITEM_SIZE}/${id}`, httpMethods.PUT, payload)
export const ITEM_SIZE_DELETE = (id: any) => serviceMaker(`${apiEndPoints.ITEM_SIZE}/${id}`, httpMethods.DELETE)
export const ITEM_SIZE_STATUS = (id: any) => serviceMaker(`${apiEndPoints.ITEM_SIZE}/${id}`, httpMethods.PATCH)

// item length
export const ITEM_LENGTH_ADD = (payload: any) => serviceMaker(`${apiEndPoints.ITEM_LENGTH}`, httpMethods.POST, payload)
export const ITEM_LENGTH_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.ITEM_LENGTH}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const ITEM_LENGTH_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.ITEM_LENGTH}/${id}`, httpMethods.PUT, payload)
export const ITEM_LENGTH_DELETE = (id: any) => serviceMaker(`${apiEndPoints.ITEM_LENGTH}/${id}`, httpMethods.DELETE)
export const ITEM_LENGTH_STATUS = (id: any) => serviceMaker(`${apiEndPoints.ITEM_LENGTH}/${id}`, httpMethods.PATCH)

// metal
export const METAL_MASTER_ADD = (payload: any) => serviceMaker(`${apiEndPoints.METAL}`, httpMethods.POST, payload)
export const METAL_MASTER_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.METAL}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const METAL_MASTER_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.METAL}/${id}`, httpMethods.PUT, payload)
export const METAL_MASTER_DELETE = (id: any) => serviceMaker(`${apiEndPoints.METAL}/${id}`, httpMethods.DELETE)
export const METAL_MASTER_STATUS = (id: any) => serviceMaker(`${apiEndPoints.METAL}/${id}`, httpMethods.PATCH)

export const METAL_MASTER_DROPDOWN = () => serviceMaker(`${apiEndPoints.METAL_MASTER_DROPDOWN}`, httpMethods.GET)
export const CARAT_MASTER_DROPDOWN = (id: any) => serviceMaker(`${apiEndPoints.GOLD_KT}/${id}`, httpMethods.GET)
export const METAL_TONE_DROPDOWN = (payload: any) =>
  serviceMaker(`${apiEndPoints.METAL_TONE_DROPDOWN}`, httpMethods.POST, payload)

export const METAL_GROUP_MASTER_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.METAL_GROUP_MASTER_ADD}`, httpMethods.POST, payload)
export const METAL_GROUP_MASTER_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.METAL_GROUP_MASTER_GET_ALL}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const METAL_GROUP_MASTER_EDIT = (payload: any) =>
  serviceMaker(`${apiEndPoints.METAL_GROUP_MASTER_EDIT}`, httpMethods.PUT, payload)
export const METAL_GROUP_MASTER_DELETE = (payload: any) =>
  serviceMaker(`${apiEndPoints.METAL_GROUP_MASTER_DELETE}`, httpMethods.POST, payload)
export const METAL_GROUP_MASTER_STATUS = (payload: any) =>
  serviceMaker(`${apiEndPoints.METAL_GROUP_MASTER_STATUS}`, httpMethods.PUT, payload)

export const GET_COMPANY_INFO = () => serviceMaker(`${apiEndPoints.GET_COMPANY_INFO}`, httpMethods.GET)

export const EDIT_COMPANY_INFO = (payload: any) =>
  serviceMaker(`${apiEndPoints.EDIT_COMPANY_INFO}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const EDIT_METAL_RATE = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.METAL_RATE}/${id}`, httpMethods.PUT, payload)

export const KARAT_RATE_LIST = (metal_id: any) =>
  serviceMaker(`${apiEndPoints.KARAT_RATE_LIST}?metal_id=${metal_id}`, httpMethods.GET)
export const KARAT_RATE_LIST_ADD = (metal_id: any) =>
  serviceMaker(`${apiEndPoints.KARAT_RATE_LIST_ADD}?metal_id=${metal_id}`, httpMethods.GET)
export const ADD_PRODUCT_DROPDOWN_LIST = () =>
  serviceMaker(`${apiEndPoints.ADD_PRODUCT_DROPDOWN_LIST}`, httpMethods.GET)
export const ADD_PRODUCT_DROPDOWN_LIST_OFFER = () =>
  serviceMaker(`${apiEndPoints.ADD_PRODUCT_DROPDOWN_OFFER}`, httpMethods.GET)
export const ADD_PRODUCT_DROPDOWN_LIST_MARGIN = () =>
  serviceMaker(`${apiEndPoints.ADD_PRODUCT_DROPDOWN_MARGIN}`, httpMethods.GET)
export const ADD_PRODUCT_DROPDOWN_LIST_ADD_PRODUCT = () =>
  serviceMaker(`${apiEndPoints.ADD_PRODUCT_DROPDOWN_ADD_PRODUCT}`, httpMethods.GET)
export const ADD_PRODUCT_DROPDOWN_LIST_VARRIANT_PRODUCT = () =>
  serviceMaker(`${apiEndPoints.ADD_PRODUCT_DROPDOWN_VARRIANT_PRODUCT}`, httpMethods.GET)
export const ADD_PRODUCT_DROPDOWN_LIST_TEMP_3 = () =>
  serviceMaker(`${apiEndPoints.ADD_PRODUCT_DROPDOWN_LIST_TEMP_3}`, httpMethods.GET)
export const ADD_PRODUCT_DROPDOWN_LIST_TEMP_6 = () =>
  serviceMaker(`${apiEndPoints.ADD_PRODUCT_DROPDOWN_LIST_TEMP_6}`, httpMethods.GET)
export const ADD_PRODUCT_DROPDOWN_LIST_TEMP_7 = () =>
  serviceMaker(`${apiEndPoints.ADD_PRODUCT_DROPDOWN_LIST_TEMP_7}`, httpMethods.GET)
export const ADD_PRODUCT_DROPDOWN_LIST_TEMP_4 = () =>
  serviceMaker(`${apiEndPoints.ADD_PRODUCT_DROPDOWN_LIST_TEMP_4}`, httpMethods.GET)
export const ADD_PRODUCT_DROPDOWN_LIST_TEMP_8 = () =>
  serviceMaker(`${apiEndPoints.ADD_PRODUCT_DROPDOWN_LIST_TEMP_8}`, httpMethods.GET)
export const ADD_PRODUCT_DROPDOWN_LIST_COLLECTION = () =>
  serviceMaker(`${apiEndPoints.ADD_PRODUCT_DROPDOWN_COLLECTION}`, httpMethods.GET)
export const ADD_PRODUCT_DROPDOWN_LIST_COLLECTION_CATEGORY = () =>
  serviceMaker(`${apiEndPoints.ADD_PRODUCT_DROPDOWN_LIST_CATEGORY}`, httpMethods.GET)
export const ADD_PRODUCT_DROPDOWN_DIAMOND = () =>
  serviceMaker(`${apiEndPoints.ADD_PRODUCT_DROPDOWN_LIST_DIAMOND_GROUP_MASTER}`, httpMethods.GET)
export const ADD_PRODUCT_DROPDOWN_BIRTHSTONE_PRODUCT = () =>
  serviceMaker(`${apiEndPoints.ADD_PRODUCT_DROPDOWN_BIRTHSTONE_PRODUCT}`, httpMethods.GET)

export const METAL_TONE_DROPDOWN_LIST = (payload: any) =>
  serviceMaker(`${apiEndPoints.PRODUCT_METAL_TONE_LIST}`, httpMethods.POST, payload)
export const ADD_PRODUCT_BASIC_DETAILS = (payload: any) =>
  serviceMaker(`${apiEndPoints.ADD_PRODUCT_BASIC_DETAILS}`, httpMethods.POST, payload)
export const ADD_PRODUCT_DETAILS = (payload: any) =>
  serviceMaker(`${apiEndPoints.ADD_PRODUCT_DETAILS}`, httpMethods.POST, payload)
export const EDIT_PRODUCT_DETAILS = (payload: any) =>
  serviceMaker(`${apiEndPoints.EDIT_PRODUCT_DETAILS}`, httpMethods.POST, payload)
export const EDIT_VARIANT_PRODUCT_DETAILS = (payload: any) =>
  serviceMaker(`${apiEndPoints.EDIT_VARIANT_PRODUCT_DETAILS}`, httpMethods.POST, payload)

export const ADD_PRODUCT_METAL_DIAMOND_DETAILS = (payload: any) =>
  serviceMaker(`${apiEndPoints.ADD_PRODUCT_METAL_DIAMOND_DETAILS}`, httpMethods.POST, payload)
export const GET_ALL_PRODUCT_LIST = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_PRODUCT_LIST}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET, payload)
export const GET_PRODUCT_LIST_DETAIL = (id: string | number, extraParams?: Record<string, any>) => {
  const query = new URLSearchParams({ product_id: String(id) })
  if (extraParams) {
    Object.entries(extraParams).forEach(([k, v]) => {
      if (v !== null && v !== undefined) query.set(k, String(v))
    })
  }
  return serviceMaker(`${apiEndPoints.GET_PRODUCT_LIST_DETAIL}?${query.toString()}`, httpMethods.GET)
}
export const GET_ORDER_PRODUCT_LIST_DETAIL = (id: string | number) =>
  serviceMaker(`${apiEndPoints.GET_ORDER_PRODUCT_LIST_DETAIL}?product_id=${id}`, httpMethods.GET)
export const STATUS_UPDATE_PRODUCT = (payload: any) =>
  serviceMaker(`${apiEndPoints.STATUS_UPDATE_PRODUCT}`, httpMethods.POST, payload)
export const FEATURE_STATUS_UPDATE_PRODUCT = (payload: any) =>
  serviceMaker(`${apiEndPoints.FEATURE_STATUS_UPDATE_PRODUCT}`, httpMethods.POST, payload)
export const TRENDING_STATUS_UPDATE_PRODUCT = (payload: any) =>
  serviceMaker(`${apiEndPoints.TRENDING_STATUS_UPDATE_PRODUCT}`, httpMethods.POST, payload)
export const DELETE_PRODUCT_API = (payload: any) =>
  serviceMaker(`${apiEndPoints.DELETE_PRODUCT_API}`, httpMethods.POST, payload)
export const ADD_PRODUCT_IMAGES = (payload: any) =>
  serviceMaker(`${apiEndPoints.ADD_PRODUCT_IMAGES}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const ADD_PRODUCT_VIDEO = (payload: any) =>
  serviceMaker(`${apiEndPoints.ADD_PRODUCT_VIDEO}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const GET_BY_ID_PRODUCTS = (id: number) =>
  serviceMaker(`${apiEndPoints.GET_BY_ID_PRODUCTS}/${id}`, httpMethods.GET)
export const GET_BY_ID_PRODUCTS_VARRIANT = (id: number) =>
  serviceMaker(`${apiEndPoints.GET_BY_ID_PRODUCTS_VARRIANT}/${id}`, httpMethods.GET)
export const GET_BY_ID_PRODUCTS_IMAGE_UPLOAD = (id: number) =>
  serviceMaker(`${apiEndPoints.GET_BY_ID_PRODUCTS_IMAGE_UPLOAD}/${id}`, httpMethods.GET)
export const GET_BY_ID_PRODUCTS_SHOW_IMAGE = (id: number) =>
  serviceMaker(`${apiEndPoints.GET_BY_ID_PRODUCTS_SHOW_IMAGE}/${id}`, httpMethods.GET)
export const ADD_PRODUCT_MRTAL_DATA = (payload: any) =>
  serviceMaker(`${apiEndPoints.ADD_PRODUCT_MRTAL_DATA}`, httpMethods.POST, payload)
export const BULK_UPLOAD_RETAIL_PRODUCT = (payload: any) =>
  serviceMaker(`${apiEndPoints.BULK_UPLOAD_RETAIL_PRODUCT}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const MULTI_DELETE_PRODUCT = (payload: any) =>
  serviceMaker(`${apiEndPoints.DELETE_MULTI_PRODUCT}`, httpMethods.PUT, payload)
export const MULTI_UPDATE_STATUS_PRODUCT = (payload: any) =>
  serviceMaker(`${apiEndPoints.UPDATE_STATUS_MULTI_PRODUCT}`, httpMethods.PUT, payload)
export const BULK_UPLOAD_DYNAMIC_PRODUCT = (payload: any) =>
  serviceMaker(`${apiEndPoints.BULK_UPLOAD_DYNAMIC_PRODUCT}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const ZIPFILE_BULK_UPLOAD_ADD_PRODUCT = (payload: any) =>
  serviceMaker(`${apiEndPoints.ZIPFILE_BULK_UPLOAD_ADD_PRODUCT}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const PRODUCT_IMAGE_DELETE = (payload: any) =>
  serviceMaker(`${apiEndPoints.PRODUCT_IMAGE_DELETE}`, httpMethods.POST, payload)
export const CONFIG_PRODUCT = (payload: any) =>
  serviceMaker(`${apiEndPoints.CONFIG_PRODUCT}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const BULK_EDIT_CONFIG_PRODUCT = (payload: any) =>
  serviceMaker(`${apiEndPoints.BULK_EDIT_CONFIG_PRODUCT}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const BULK_EDIT_THREE_STONE_PRODUCT = (payload: any) =>
  serviceMaker(`${apiEndPoints.BULK_EDIT_THREE_STONE_PRODUCT}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const BULK_EDIT_ETERNITY_BAND_PRODUCT = (payload: any) =>
  serviceMaker(`${apiEndPoints.BULK_EDIT_ETERNITY_BAND_PRODUCT}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const BULK_EDIT_BRACELET_PRODUCT = (payload: any) =>
  serviceMaker(`${apiEndPoints.BULK_EDIT_BRACELET_PRODUCT}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const BULK_EDIT_STUD_PRODUCT = (payload: any) =>
  serviceMaker(`${apiEndPoints.BULK_EDIT_STUD_PRODUCT}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const BULK_EDIT_PENDANT_PRODUCT = (payload: any) =>
  serviceMaker(`${apiEndPoints.BULK_EDIT_PENDANT_PRODUCT}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const ETERNITY_CONFIG_PRODUCT = (payload: any) =>
  serviceMaker(`${apiEndPoints.ETERNITY_CONFIG_PRODUCT}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const GET_ALL_CONFIGPRODUCT = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_CONFIGPRODUCT}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET, payload)

export const RING_CONFIGURATOR_PRICE_FIND = (id:number, payload:any) =>
  serviceMaker(`${apiEndPoints.RING_CONFIGURATOR_PRICE_FIND}/${id}`, httpMethods.POST, payload)

export const ETERNITY_CONFIGURATOR_PRICE_FIND = (id:number, payload:any) =>
  serviceMaker(`${apiEndPoints.ETERNITY_CONFIGURATOR_PRICE_FIND}/${id}`, httpMethods.POST, payload)

export const BRACELET_CONFIGURATOR_PRICE_FIND = (id:number, payload:any) =>
  serviceMaker(`${apiEndPoints.BRACELET_CONFIGURATOR_PRICE_FIND}/${id}`, httpMethods.POST, payload)

export const THREE_STONE_CONFIGURATOR_PRICE_FIND = (id:number, payload:any) =>
  serviceMaker(`${apiEndPoints.THREE_STONE_CONFIGURATOR_PRICE_FIND}/${id}`, httpMethods.POST, payload)

export const GET_CONFIGURATOR_DETAIL = (id: number) =>
  serviceMaker(`${apiEndPoints.GET_CONFIGURATOR_DETAIL}/${id}`, httpMethods.GET)
export const GET_CONFIGURATOR_DETAIL_OFFER = () =>
  serviceMaker(`${apiEndPoints.CLIENT_CONFIGURATOR_OFFER}`, httpMethods.GET)

export const GET_ETERNITY_BAND_CONFIGURATOR_DETAIL = (id: number) =>
  serviceMaker(`${apiEndPoints.GET_ETERNITY_BAND_CONFIGURATOR_DETAIL}/${id}`, httpMethods.GET)

export const GET_ALL_THREESTONECONFIGPRODUCT = (payload: ICommonPagination) =>
  serviceMaker(
    `${apiEndPoints.GET_ALL_THREESTONECONFIGPRODUCT}?${getQueryUrlFormPagiantion(payload)}`,
    httpMethods.GET,
    payload
  )
export const CONFIG_PRODUCT_DELETE = (payload: any) =>
  serviceMaker(`${apiEndPoints.CONFIG_PRODUCT_DELETE}`, httpMethods.PUT, payload)
export const CONFIG_PRODUCT_DELETE_THREE_STONE = (payload: any) =>
  serviceMaker(`${apiEndPoints.CONFIG_PRODUCT_DELETE_THREE_STONE}`, httpMethods.PUT, payload)

export const ADD_BIRTHSTONE_PRODUCT_DETAILS = (payload: any) =>
  serviceMaker(`${apiEndPoints.ADD_BIRTHSTONE_PRODUCT_DETAILS}`, httpMethods.POST, payload)
export const GET_ALL_BIRTHSTONE_PRODUCTS = (payload: ICommonPagination) =>
  serviceMaker(
    `${apiEndPoints.GET_ALL_BIRTHSTONE_PRODUCTS}?${getQueryUrlFormPagiantion(payload)}`,
    httpMethods.GET,
    payload
  )

export const GET_PENDANT_CONFIG_PRODUCT = (payload: ICommonPagination) =>
  serviceMaker(
    `${apiEndPoints.GET_PENDANT_CONFIG_PRODUCT}?${getQueryUrlFormPagiantion(payload)}`,
    httpMethods.GET,
    payload
  )

export const PENDANT_DELETE = (id: any) =>
  serviceMaker(`${apiEndPoints.GET_PENDANT_CONFIG_PRODUCT}/${id}`, httpMethods.DELETE)

export const PENDANT_BULK_UPLOAD = (payload: any) =>
  serviceMaker(`${apiEndPoints.PENDANT_BULK_UPLOAD}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const GET_PENDANT_CONFIG_PRODUCT_DETAIL = (id: number) =>
  serviceMaker(`${apiEndPoints.GET_PENDANT_CONFIG_PRODUCT}/${id}`, httpMethods.GET)


export const GET_STUD_CONFIG_PRODUCT = (payload: ICommonPagination) =>
  serviceMaker(
    `${apiEndPoints.GET_STUD_CONFIG_PRODUCT}?${getQueryUrlFormPagiantion(payload)}`,
    httpMethods.GET,
    payload
  )

export const STUD_DELETE = (id: any) =>
  serviceMaker(`${apiEndPoints.GET_STUD_CONFIG_PRODUCT}/${id}`, httpMethods.DELETE)

export const STUD_BULK_UPLOAD = (payload: any) =>
  serviceMaker(`${apiEndPoints.STUD_BULK_UPLOAD}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const GET_STUD_CONFIG_PRODUCT_DETAIL = (id: number) =>
  serviceMaker(`${apiEndPoints.GET_STUD_CONFIG_PRODUCT}/${id}`, httpMethods.GET)

export const GET_BRACELET_CONFIG_PRODUCT = (payload: ICommonPagination) =>
  serviceMaker(
    `${apiEndPoints.GET_BRACELET_CONFIG_PRODUCT}?${getQueryUrlFormPagiantion(payload)}`,
    httpMethods.GET,
    payload
  )

export const BRACELET_DELETE = (id: any) =>
  serviceMaker(`${apiEndPoints.GET_BRACELET_CONFIG_PRODUCT}/${id}`, httpMethods.DELETE)

export const BRACELET_BULK_UPLOAD = (payload: any) =>
  serviceMaker(`${apiEndPoints.BRACELET_BULK_UPLOAD}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const GET_BRACELET_CONFIG_PRODUCT_DETAIL = (id: number) =>
  serviceMaker(`${apiEndPoints.GET_BRACELET_CONFIG_PRODUCT}/${id}`, httpMethods.GET)


export const FEATURE_STATUS_UPDATE_BIRTHSTONE_PRODUCT = (payload: any) =>
  serviceMaker(`${apiEndPoints.FEATURE_STATUS_UPDATE_BIRTHSTONE_PRODUCT}`, httpMethods.PUT, payload)
export const TRENDING_STATUS_UPDATE_BIRTHSTONE_PRODUCT = (payload: any) =>
  serviceMaker(`${apiEndPoints.TRENDING_STATUS_UPDATE_BIRTHSTONE_PRODUCT}`, httpMethods.PUT, payload)
export const STATUS_UPDATE_BIRTHSTONE_PRODUCT = (payload: any) =>
  serviceMaker(`${apiEndPoints.STATUS_UPDATE_BIRTHSTONE_PRODUCT}`, httpMethods.PUT, payload)
export const DELETE_BIRTHSTONE_PRODUCT_API = (payload: any) =>
  serviceMaker(`${apiEndPoints.DELETE_BIRTHSTONE_PRODUCT_API}`, httpMethods.PUT, payload)
export const GET_BY_ID_BIRTHSTONE_PRODUCTS = (id: number) =>
  serviceMaker(`${apiEndPoints.GET_BY_ID_BIRTHSTONE_PRODUCTS}/${id}`, httpMethods.GET)
export const EDIT_BIRTHSTONE_PRODUCT_DETAILS = (payload: any) =>
  serviceMaker(`${apiEndPoints.EDIT_BIRTHSTONE_PRODUCT_DETAILS}`, httpMethods.POST, payload)
export const ADD_BIRTHSTONE_PRODUCT_IMAGE = (payload: any) =>
  serviceMaker(`${apiEndPoints.ADD_BIRTHSTONE_PRODUCT_IMAGE}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

// ** Eternity Band
export const GET_ALL_ETERNITY_BAND_PRODUCT = (payload: ICommonPagination) =>
  serviceMaker(
    `${apiEndPoints.GET_ALL_ETERNITY_BAND_PRODUCT}?${getQueryUrlFormPagiantion(payload)}`,
    httpMethods.GET,
    payload
  )

// mm size
export const ADD_MM_SIZE = (payload: any) => serviceMaker(`${apiEndPoints.MM_SIZE}`, httpMethods.POST, payload)
export const EDIT_MM_SIZE = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.MM_SIZE}/${id}`, httpMethods.PUT, payload)
export const GET_MM_SIZE = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.MM_SIZE}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const DELETE_MM_SIZE = (id: any) => serviceMaker(`${apiEndPoints.MM_SIZE}/${id}`, httpMethods.DELETE)
export const STATUS_UPDATE_MM_SIZE = (id: any) => serviceMaker(`${apiEndPoints.MM_SIZE}/${id}`, httpMethods.PATCH)

// diamond group master
export const ADD_DIAMOND_GROUP_MASTER = (payload: any) =>
  serviceMaker(`${apiEndPoints.DIAMOND_GROUP_MASTER}`, httpMethods.POST, payload)
export const EDIT_DIAMOND_GROUP_MASTER = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.DIAMOND_GROUP_MASTER}/${id}`, httpMethods.PUT, payload)
export const GET_DIAMOND_GROUP_MASTER = (payload: ICommonDiamondGroupPagination) =>
  serviceMaker(`${apiEndPoints.DIAMOND_GROUP_MASTER}?${getQueryUrlDiamondGroupPagiantion(payload)}`, httpMethods.GET)
export const DELETE_DIAMOND_GROUP_MASTER = (id: any) =>
  serviceMaker(`${apiEndPoints.DIAMOND_GROUP_MASTER}/${id}`, httpMethods.DELETE)
export const STATUS_UPDATE_DIAMOND_GROUP_MASTER = (id: any) =>
  serviceMaker(`${apiEndPoints.DIAMOND_GROUP_MASTER}/${id}`, httpMethods.PATCH)
export const BULK_UPLOAD_DIAMOND_GROUP_MASTER = (payload: any) =>
  serviceMaker(`${apiEndPoints.BULK_UPLOAD_DIAMOND_GROUP_MASTER}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const DIAMOND_GROUP_MASTER_PRODUCT_DOWNLOAD = (diamondGroupId: any, productType: any) => serviceMaker(`${apiEndPoints.DIAMOND_GROUP_MASTER_PRODUCT_DOWNLOAD}?diamond_group_id=${diamondGroupId}&product_type=${productType}&no_pagination=1`, httpMethods.GET)

export const ADD_TYPE_DIAMOND_GROUP_MASTER = (payload: any) =>
  serviceMaker(`${apiEndPoints.DIAMOND_GROUP_MASTER}`, httpMethods.PUT, payload)
export const DIAMOND_GROUP_MASTER_CINFIG_STATUS = (payload: any) =>
  serviceMaker(`${apiEndPoints.DIAMOND_GROUP_MASTER_CINFIG_STATUS}`, httpMethods.PUT, payload)

export const GET_ALL_DIAMOND_GROUP_MASTER = () =>
  serviceMaker(apiEndPoints.DIAMOND_GROUP_MASTER + `?no_pagination=1`, httpMethods.GET)

// ** coupon
export const ADD_COUPON = (payload: any) => serviceMaker(`${apiEndPoints.COUPON}`, httpMethods.POST, payload)
export const EDIT_COUPON = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.COUPON}/${id}`, httpMethods.PUT, payload)
export const GET_ALL_COUPON = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.COUPON}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const DELETE_COUPON = (id: any) => serviceMaker(`${apiEndPoints.COUPON}/${id}`, httpMethods.DELETE)
export const STATUS_COUPON = (id: any) => serviceMaker(`${apiEndPoints.COUPON}/${id}`, httpMethods.PATCH)
export const GET_BY_ID_COUPON = (id: number) => serviceMaker(`${apiEndPoints.COUPON}/${id}`, httpMethods.GET)

// ** settings
export const ADD_PAGE_SETTINGS = (payload: any) =>
  serviceMaker(`${apiEndPoints.PAGE_SETTINGS}`, httpMethods.POST, payload)
export const EDIT_PAGE_SETTINGS = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.PAGE_SETTINGS}/${id}`, httpMethods.PUT, payload)
export const GET_ALL_PAGE_SETTINGS = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.PAGE_SETTINGS}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const GET_ALL_PAGE_SETTINGS_MENUS = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.PAGE_SETTINGS_MENUS}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const DELETE_PAGE_SETTINGS = (id: any) => serviceMaker(`${apiEndPoints.PAGE_SETTINGS}/${id}`, httpMethods.DELETE)
export const STATUS_PAGE_SETTINGS = (id: any) => serviceMaker(`${apiEndPoints.PAGE_SETTINGS}/${id}`, httpMethods.PATCH)
export const RESTRICT_STATUS = (id: any) => serviceMaker(`${apiEndPoints.RESTRICT_STATUS}/${id}`, httpMethods.PATCH)
export const PAGE_LIST_DROPDOWN_LIST = () => serviceMaker(`${apiEndPoints.PAGE_LIST_DROPDOWN_LIST}`, httpMethods.GET)
export const ADD_META_TAG = (payload: any) => serviceMaker(`${apiEndPoints.META_TAG}`, httpMethods.POST, payload)
export const EDIT_META_TAG = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.META_TAG}/${id}`, httpMethods.PUT, payload)
export const GET_ALL_META_TAG = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.META_TAG}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const DELETE_META_TAG = (id: any) => serviceMaker(`${apiEndPoints.META_TAG}/${id}`, httpMethods.DELETE)
export const STATUS_META_TAG = (id: any) => serviceMaker(`${apiEndPoints.META_TAG}/${id}`, httpMethods.PATCH)

// country
export const COUNTRY_ADD = (payload: any) => serviceMaker(`${apiEndPoints.COUNTRY}`, httpMethods.POST, payload)
export const COUNTRY_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.COUNTRY}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)

export const GET_ALL_CUSTOMER_COUNTRY = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.ALL_CUSTOMER_COUNTRY}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)

export const COUNTRY_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.COUNTRY}/${id}`, httpMethods.PUT, payload)
export const COUNTRY_DELETE = (id: any) => serviceMaker(`${apiEndPoints.COUNTRY}/${id}`, httpMethods.DELETE)
export const COUNTRY_STATUS = (id: any) => serviceMaker(`${apiEndPoints.COUNTRY}/${id}`, httpMethods.PATCH)

// state
export const STATE_DROPDOWN_LIST = () =>
  serviceMaker(`${apiEndPoints.STATE_COUNTRY}?is_active=1&no_pagination=1`, httpMethods.GET)
export const STATE_ADD = (payload: any) => serviceMaker(`${apiEndPoints.STATE}`, httpMethods.POST, payload)
export const STATE_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.STATE}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const STATE_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.STATE}/${id}`, httpMethods.PUT, payload)
export const STATE_DELETE = (id: any) => serviceMaker(`${apiEndPoints.STATE}/${id}`, httpMethods.DELETE)
export const STATE_STATUS = (id: any) => serviceMaker(`${apiEndPoints.STATE}/${id}`, httpMethods.PATCH)

// city
export const CITY_DROPDOWN_LIST = () =>
  serviceMaker(`${apiEndPoints.CITY_STATE}?is_active=1&no_pagination=1`, httpMethods.GET)
export const CITY_ADD = (payload: any) => serviceMaker(`${apiEndPoints.CITY}`, httpMethods.POST, payload)
export const CITY_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.CITY}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const CITY_EDIT = (id: any, payload: any) => serviceMaker(`${apiEndPoints.CITY}/${id}`, httpMethods.PUT, payload)
export const CITY_DELETE = (id: any) => serviceMaker(`${apiEndPoints.CITY}/${id}`, httpMethods.DELETE)
export const CITY_STATUS = (id: any) => serviceMaker(`${apiEndPoints.CITY}/${id}`, httpMethods.PATCH)

export const CUSTOMER_COUNTRY = () =>
  serviceMaker(`${apiEndPoints.CUSTOMER_COUNTRY}?is_active=1&no_pagination=1`, httpMethods.GET)
export const CUSTOMER_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.CUSTOMER_ADD}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const CUSTOMER_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.CUSTOMER_GET_ALL}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const CUSTOMER_EDIT = (payload: any) =>
  serviceMaker(`${apiEndPoints.CUSTOMER_EDIT}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const CUSTOMER_DELETE = (payload: any) =>
  serviceMaker(`${apiEndPoints.CUSTOMER_DELETE}`, httpMethods.POST, payload)
export const CUSTOMER_STATUS = (payload: any) =>
  serviceMaker(`${apiEndPoints.CUSTOMER_STATUS}`, httpMethods.PUT, payload)
export const CUSTOMER_GET_BY_ID = (id: number) =>
  serviceMaker(`${apiEndPoints.CUSTOMER_GET_BY_ID}/${id}`, httpMethods.GET)

export const TESTIMONIAL_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.TESTIMONIAL_ADD}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TESTIMONIAL_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TESTIMONIAL_GET_ALL}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TESTIMONIAL_EDIT = (payload: any) =>
  serviceMaker(`${apiEndPoints.TESTIMONIAL_EDIT}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const TESTIMONIAL_DELETE = (payload: any) =>
  serviceMaker(`${apiEndPoints.TESTIMONIAL_DELETE}`, httpMethods.POST, payload)
export const TESTIMONIAL_STATUS = (payload: any) =>
  serviceMaker(`${apiEndPoints.TESTIMONIAL_STATUS}`, httpMethods.PUT, payload)
export const GET_ALL_CATEGORY = () => serviceMaker(`${apiEndPoints.GET_ALL_CATEGORY}`, httpMethods.GET)

export const ADD_CATEGORY = (payload: any) =>
  serviceMaker(`${apiEndPoints.ADD_CATEGORY}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const EDIT_CATEGORY = (payload: any) =>
  serviceMaker(`${apiEndPoints.EDIT_CATEGORY}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const DELETE_CATEGORY = (payload: any) =>
  serviceMaker(`${apiEndPoints.DELETE_CATEGORY}`, httpMethods.POST, payload)
export const STATUS_UPDATE_CATEGORY = (payload: any) =>
  serviceMaker(`${apiEndPoints.STATUS_UPDATE_CATEGORY}`, httpMethods.PUT, payload)
export const SEARCHABLE_CATEGORY = (payload: any) =>
  serviceMaker(`${apiEndPoints.SEARCHABLE_CATEGORY}`, httpMethods.PUT, payload)

export const TAG_ADD = (payload: any) => serviceMaker(`${apiEndPoints.TAG}`, httpMethods.POST, payload)
export const TAG_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TAG}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TAG_EDIT = (id: string, payload: any) =>
  serviceMaker(`${apiEndPoints.TAG}/${id}`, httpMethods.PUT, payload)
export const TAG_DELETE = (id: string) => serviceMaker(`${apiEndPoints.TAG}/${id}`, httpMethods.DELETE)
export const TAG_STATUS = (id: string) => serviceMaker(`${apiEndPoints.TAG}/${id}`, httpMethods.PATCH)

// ** Subscription Plan
export const SUBSCRIPTION_PLAN_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.SUBSCRIPTION_PLAN}`, httpMethods.POST, payload)
export const SUBSCRIPTION_PLAN_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.SUBSCRIPTION_PLAN}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const SUBSCRIPTION_PLAN_GET_BY_ID = (id: string) =>
  serviceMaker(`${apiEndPoints.SUBSCRIPTION_PLAN}/${id}`, httpMethods.GET)
export const SUBSCRIPTION_PLAN_DELETE = (id: string) =>
  serviceMaker(`${apiEndPoints.SUBSCRIPTION_PLAN}/${id}`, httpMethods.DELETE)
export const SUBSCRIPTION_PLAN_STATUS = (id: string) =>
  serviceMaker(`${apiEndPoints.SUBSCRIPTION_PLAN}/${id}`, httpMethods.PATCH)

// ** Subscription
export const SUBSCRIPTION_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.SUBSCRIPTION}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const SUBSCRIPTION_GET_BY_ID = (id: string) =>
  serviceMaker(`${apiEndPoints.SUBSCRIPTION}/${id}`, httpMethods.GET)
export const SUBSCRIPTION_GENERATE_LINK = (payload: any) =>
  serviceMaker(`${apiEndPoints.SUBSCRIPTION}`, httpMethods.POST, payload)
export const SUBSCRIPTION_CANCEL = (payload: any) =>
  serviceMaker(`${apiEndPoints.SUBSCRIPTION_CANCEL}`, httpMethods.POST, payload)
export const SUBSCRIPTION_UPGRADE = (payload: any) =>
  serviceMaker(`${apiEndPoints.SUBSCRIPTION_UPGRADE}`, httpMethods.POST, payload)
export const SUBSCRIPTION_DOWNGRADE = (payload: any) =>
  serviceMaker(`${apiEndPoints.SUBSCRIPTION_DOWNGRADE}`, httpMethods.POST, payload)
export const COMPANY_LIST_GET_ALL = () => serviceMaker(`${apiEndPoints.COMPANY_LIST}`, httpMethods.GET)

export const ADD_MARKETING_POPUP = (payload: any) =>
  serviceMaker(`${apiEndPoints.ADD_MARKETING_POPUP}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const EDIT_MARKETING_POPUP = (payload: any) =>
  serviceMaker(`${apiEndPoints.EDIT_MARKETING_POPUP}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const GET_ALL_MARKETING_POPUP = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_MARKETING_POPUP}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const DELETE_MARKETING_POPUP = (payload: any) =>
  serviceMaker(`${apiEndPoints.DELETE_MARKETING_POPUP}`, httpMethods.POST, payload)
export const STATUS_MARKETING_POPUP = (payload: any) =>
  serviceMaker(`${apiEndPoints.STATUS_MARKETING_POPUP}`, httpMethods.PUT, payload)

// ** BLOG
export const ADD_BLOG = (payload: any) =>
  serviceMaker(`${apiEndPoints.ADD_BLOG}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const EDIT_BLOG = (payload: any) =>
  serviceMaker(`${apiEndPoints.EDIT_BLOG}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const GET_ALL_BLOG = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_BLOG}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const DELETE_BLOG = (payload: any) => serviceMaker(`${apiEndPoints.DELETE_BLOG}`, httpMethods.POST, payload)
export const GET_BY_ID_BLOG = (payload: any) =>
  serviceMaker(`${apiEndPoints.GET_BY_ID_BLOG}`, httpMethods.POST, payload)
export const IS_DEAFULT_BLOG_STATUS = (id: any) => serviceMaker(`${apiEndPoints.IS_DEAFULT_BLOG_STATUS}/${id}`, httpMethods.PATCH)

// ** BLOG CATEGORY

export const BLOG_CATEGORY_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.BLOG_CATEGORY}`, httpMethods.POST, payload)
export const BLOG_CATEGORY_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.BLOG_CATEGORY}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const BLOG_CATEGORY_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.BLOG_CATEGORY}/${id}`, httpMethods.PUT, payload)
export const BLOG_CATEGORY_DELETE = (id: any) => serviceMaker(`${apiEndPoints.BLOG_CATEGORY}/${id}`, httpMethods.DELETE)
export const BLOG_CATEGORY_STATUS = (id: any) => serviceMaker(`${apiEndPoints.BLOG_CATEGORY}/${id}`, httpMethods.PATCH)

export const GET_ALL_WISHLIST = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_WISHLIST}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const GET_ALL_CART_PRODUCT = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_CART_PRODUCT}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)

export const GET_ALL_GENERAL_ENQUIRIES = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_GENERAL_ENQUIRIES}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const GET_ENQUIRIES = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_ENQUIRIES}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const GET_ALL_PRODUCT_ENQUIRIES = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_PRODUCT_ENQUIRIES}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const PRODUCT_INQUIRIES_DETAIL = (payload: any) =>
  serviceMaker(`${apiEndPoints.PRODUCT_INQUIRIES_DETAIL}`, httpMethods.POST, payload)
export const UPDATE_PRODUCT_INQUIRIES = (payload: any) =>
  serviceMaker(`${apiEndPoints.UPDATE_PRODUCT_INQUIRIES}`, httpMethods.POST, payload)

export const GET_ALL_CUSTOMER_REVIEW = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_CUSTOMER_REVIEW}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const STATUS_CUSTOMER_REVIEW = (payload: any) =>
  serviceMaker(`${apiEndPoints.STATUS_CUSTOMER_REVIEW}`, httpMethods.PUT, payload)

export const GET_ALL_ORDERS = (payload: ICommonOrderPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_ORDERS}?${getQueryUrlOrderPagiantion(payload)}`, httpMethods.GET)

export const GET_RECENT_ORDERS = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_DASHBOARD_ORDER}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)


export const ORDERS_DETAIL = (payload: any) => serviceMaker(`${apiEndPoints.ORDERS_DETAIL}`, httpMethods.POST, payload)
export const ORDERS_DETAIL_EXCEL = (orderNumber: any, productType: any) => serviceMaker(`${apiEndPoints.ORDERS_DETAIL_EXCEL}/${orderNumber}/${productType}`, httpMethods.GET)
export const ORDERS_DETAIL_DIAMOND_EXCEL = (orderNumber: any) => serviceMaker(`${apiEndPoints.ORDERS_DETAIL_DIAMOND_EXCEL}/${orderNumber}`, httpMethods.GET)

export const ORDER_STATUS_UPDATE = (payload: any) =>
  serviceMaker(`${apiEndPoints.ORDER_STATUS_UPDATE}`, httpMethods.PUT, payload)
export const DELIVERY_STATUS = (payload: any) =>
  serviceMaker(`${apiEndPoints.DELIVERY_STATUS}`, httpMethods.PUT, payload)
export const INVOICE_DETAIL = (payload: any) =>
  serviceMaker(`${apiEndPoints.INVOICE_DETAIL}`, httpMethods.POST, payload)
export const GET_ORDER_TRANSACTION = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_ORDER_TRANSACTION}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)



export const GET_ALL_DASHBOARD = (payload: ICommonAuditlogPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_DASHBOARD}?${getQueryUrlAuditLogPagiantion(payload)}`, httpMethods.GET)


export const SIDE_SETTING_STYLE_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.SIDE_SETTING_STYLE}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const SIDE_SETTING_STYLE_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.SIDE_SETTING_STYLE}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const SIDE_SETTING_STYLE_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.SIDE_SETTING_STYLE}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const SIDE_SETTING_STYLE_DELETE = (id: any) =>
  serviceMaker(`${apiEndPoints.SIDE_SETTING_STYLE}/${id}`, httpMethods.DELETE)
export const SIDE_SETTING_STYLE_STATUS = (id: any) =>
  serviceMaker(`${apiEndPoints.SIDE_SETTING_STYLE}/${id}`, httpMethods.PATCH)

export const USER_SUBSCRIPTION_LIST = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.USER_SUBSCRIPTION_LIST}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const USER_SUBSCRIPTION_STATUS = (payload: any) =>
  serviceMaker(`${apiEndPoints.USER_SUBSCRIPTION_STATUS}`, httpMethods.PUT, payload)

// tax
export const TAX_ADD = (payload: any) => serviceMaker(`${apiEndPoints.TAX}`, httpMethods.POST, payload)
export const TAX_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TAX}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const TAX_EDIT = (id: any, payload: any) => serviceMaker(`${apiEndPoints.TAX}/${id}`, httpMethods.PUT, payload)
export const TAX_DELETE = (id: any) => serviceMaker(`${apiEndPoints.TAX}/${id}`, httpMethods.DELETE)
export const TAX_STATUS = (id: any) => serviceMaker(`${apiEndPoints.TAX}/${id}`, httpMethods.PATCH)

// ** Multi Currency
export const MULTI_CURRENCY_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.MULTI_CURRENCY}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const MULTI_CURRENCY_ADD = (payload: any) => serviceMaker(`${apiEndPoints.MULTI_CURRENCY}`, httpMethods.POST, payload)
export const MULTI_CURRENCY_EDIT = (id: any, payload: any) => serviceMaker(`${apiEndPoints.MULTI_CURRENCY}/${id}`, httpMethods.PUT, payload)
export const DEAFULT_MULTI_CURRENCY = (id: any) => serviceMaker(`${apiEndPoints.DEAFULT_MULTI_CURRENCY}/${id}`, httpMethods.PATCH)
export const MULTI_CURRENCY_DELETE = (id: any) => serviceMaker(`${apiEndPoints.MULTI_CURRENCY}/${id}`, httpMethods.DELETE)
export const MULTI_CURRENCY_STATUS = (id: any) => serviceMaker(`${apiEndPoints.MULTI_CURRENCY}/${id}`, httpMethods.PATCH)

// ** FAQ
export const FAQ_ADD = (payload: any) => serviceMaker(`${apiEndPoints.FAQ}`, httpMethods.POST, payload)
export const FAQ_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.FAQ}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const FAQ_EDIT = (id: any, payload: any) => serviceMaker(`${apiEndPoints.FAQ}/${id}`, httpMethods.PUT, payload)
export const FAQ_DELETE = (id: any) => serviceMaker(`${apiEndPoints.FAQ}/${id}`, httpMethods.DELETE)
export const FAQ_STATUS = (id: any) => serviceMaker(`${apiEndPoints.FAQ}/${id}`, httpMethods.PATCH)

export const FAQ_CATEGORY_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.FAQ_CATEGORY}`, httpMethods.POST, payload)
export const FAQ_CATEGORY_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.FAQ_CATEGORY}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const FAQ_CATEGORY_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.FAQ_CATEGORY}/${id}`, httpMethods.PUT, payload)
export const FAQ_CATEGORY_DELETE = (id: any) => serviceMaker(`${apiEndPoints.FAQ_CATEGORY}/${id}`, httpMethods.DELETE)
export const FAQ_CATEGORY_STATUS = (id: any) => serviceMaker(`${apiEndPoints.FAQ_CATEGORY}/${id}`, httpMethods.PATCH)

export const CHANGE_PASSWORD = (payload: any) =>
  serviceMaker(`${apiEndPoints.CHANGE_PASSWORD}`, httpMethods.POST, payload)
export const FORGOT_PASSWORD = (payload: any, query: any) =>
  serviceMaker(`${apiEndPoints.FORGOT_PASSWORD}/?company_key=${query}`, httpMethods.POST, payload)
export const RESET_PASSWORD = (payload: any) =>
  serviceMaker(`${apiEndPoints.RESET_PASSWORD}`, httpMethods.POST, payload)
export const CONFIG_MASTER_DROPDOWN = () => serviceMaker(`${apiEndPoints.CONFIG_MASTER_DROPDOWN}`, httpMethods.GET)
export const CONFIG_DROPDOWN_DATA = () => serviceMaker(`${apiEndPoints.CONFIG_DROPDOWN_DATA}`, httpMethods.GET)

export const GIFTSET_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.GIFTSET_ADD}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const GIFTSET_EDIT = (payload: any) =>
  serviceMaker(`${apiEndPoints.GIFTSET_EDIT}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const GIFTSET_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GIFTSET_GET_ALL}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const GIFTSET_DELETE = (payload: any) =>
  serviceMaker(`${apiEndPoints.GIFTSET_DELETE}`, httpMethods.POST, payload)
export const GIFTSET_STATUS = (payload: any) =>
  serviceMaker(`${apiEndPoints.GIFTSET_STATUS}`, httpMethods.POST, payload)
export const GIFTSET_GET_BY_ID = (payload: any) =>
  serviceMaker(`${apiEndPoints.GIFTSET_GET_BY_ID}`, httpMethods.POST, payload)
export const GIFTSET_IMAGE_DELETE = (payload: any) =>
  serviceMaker(`${apiEndPoints.GIFTSET_IMAGE_DELETE}`, httpMethods.POST, payload)

export const GET_ALL_CUSTOMER_REPORT = (payload: ICommonReportPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_CUSTOMER_REPORT}?${getQueryUrlReportPagination(payload)}`, httpMethods.GET)
export const GET_ALL_CUSTOMER_SUBSCRIBER = (payload: ICommonReportPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_CUSTOMER_SUBSCRIBER}?${getQueryUrlReportPagination(payload)}`, httpMethods.GET)
export const GET_ALL_WISHLIST_PRODUCT = (payload: ICommonReportPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_WISHLIST_PRODUCT}?${getQueryUrlReportPagination(payload)}`, httpMethods.GET)
export const GET_ALL_CARTLIST_PRODUCT = (payload: ICommonReportPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_CARTLIST_PRODUCT}?${getQueryUrlReportPagination(payload)}`, httpMethods.GET)
export const GET_ALL_TOP_SELLING_PRODUCT = (payload: ICommonReportPagination) =>
  serviceMaker(`${apiEndPoints.GET_ALL_TOP_SELLING_PRODUCT}?${getQueryUrlReportPagination(payload)}`, httpMethods.GET)

//  MASTER
export const ADD_MASTER = (payload: any) =>
  serviceMaker(`${apiEndPoints.MASTER}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const EDIT_MASTER = (payload: any, id: any) =>
  serviceMaker(`${apiEndPoints.MASTER}${id}/`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const DELETE_MASTER = (id: any, master_type: any) =>
  serviceMaker(`${apiEndPoints.MASTER}${id}/${master_type}`, httpMethods.DELETE)

export const STATUS_UPDATE_MASTER = (id: any, master_type: any) =>
  serviceMaker(`${apiEndPoints.MASTER}${id}/${master_type}`, httpMethods.PATCH)

export const GET_ALL_MASTER = (payload: ICommonPagination, master_type: any) =>
  serviceMaker(`${apiEndPoints.GET_ALL_MASTER}${master_type}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)

// Loose Diamond
export const LOOSE_DIAMOND_BULK = (payload: any) =>
  serviceMaker(`${apiEndPoints.LOOSE_DIAMOND_BULK}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const LOOSE_DIAMOND_LIST = (payload: any) =>
  serviceMaker(`${apiEndPoints.ALL_LOOSE_DIAMOND}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)

export const LOOSE_DIAMOND_DETAIL = (product_id: string) =>
  serviceMaker(`${apiEndPoints.LOOSE_DIAMOND}/${product_id}`, httpMethods.GET)

export const LOOSE_DIAMOND_SYNC = () =>
  serviceMaker(`${apiEndPoints.LOOSE_DIAMOND_SYNC}`, httpMethods.POST)

export const LOOSE_DIAMOND_ALL_MASTER = () =>
  serviceMaker(`${apiEndPoints.LOOSE_DIAMOND_ALL_MASTER}`, httpMethods.GET)

export const ADD_LOOSE_DIAMOND = (payload: any) =>
  serviceMaker(`${apiEndPoints.LOOSE_DIAMOND_NEW}`, httpMethods.POST, payload)

export const EDIT_LOOSE_DIAMOND = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.LOOSE_DIAMOND_NEW}/${id}`, httpMethods.PUT, payload)

export const STATUS_LOOSE_DIAMOND = (id: any) =>
  serviceMaker(`${apiEndPoints.LOOSE_DIAMOND_NEW}/${id}`, httpMethods.PATCH)
export const LOOSE_DIAMOND_DELETE = (product_id: string) =>
  serviceMaker(`${apiEndPoints.DELETE_LOOSE_DIAMOND}/${product_id}`, httpMethods.DELETE)

export const GET_MASTER_LIST_DATA = () => serviceMaker(`${apiEndPoints.GET_MASTER_LIST_DATA}`, httpMethods.GET)
export const GET_MASTER_LIST_DATA_RING = () => serviceMaker(`${apiEndPoints.GET_MASTER_LIST_DATA_RING}`, httpMethods.GET)
export const GET_MASTER_LIST_DATA_THREE_STONE = () => serviceMaker(`${apiEndPoints.GET_MASTER_LIST_DATA_THREE_STONE}`, httpMethods.GET)
export const GET_MASTER_LIST_DATA_ETERNITY = () => serviceMaker(`${apiEndPoints.GET_MASTER_LIST_DATA_ETERNITY}`, httpMethods.GET)
export const GET_MASTER_LIST_DATA_BRACELET = () => serviceMaker(`${apiEndPoints.GET_MASTER_LIST_DATA_BRACELET}`, httpMethods.GET)
export const GET_MASTER_LIST_DATA_PENDENT = () => serviceMaker(`${apiEndPoints.GET_MASTER_LIST_DATA_PENDENT}`, httpMethods.GET)
export const GET_MASTER_LIST_DATA_SINGLE_DYNAMIC = () => serviceMaker(`${apiEndPoints.GET_MASTER_LIST_DATA_SINGLE_DYNAMIC}`, httpMethods.GET)
export const GET_MASTER_LIST_DATA_HLD = () => serviceMaker(`${apiEndPoints.GET_MASTER_LIST_DATA_HLD}`, httpMethods.GET)

export const EDIT_CONFIG_MASTER = (config_key: string, payload: any) =>
  serviceMaker(apiEndPoints.CONFIG_MASTER + config_key, httpMethods.PUT, payload)
export const ADD_INFO = (payload: any) => serviceMaker(`${apiEndPoints.ADD_INFO}`, httpMethods.POST, payload)
export const GET_INFO = (key: any) => serviceMaker(`${apiEndPoints.GET_INFO}/${key}`, httpMethods.GET)

export const ADD_EDIT_COMPANY_INFO = (payload: any) =>
  serviceMaker(`${apiEndPoints.COMPANY_INFO}`, httpMethods.PUT, payload)
export const GET_COMPANY_INFO_NEW = () =>
  serviceMaker(apiEndPoints.GET_COMPANY_INFO_NEW, httpMethods.GET)
export const GET_CLIENT_MANAGEMENT = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_CLIENT_MANAGE}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const PATCH_STATUS_CLIENT_MANAGEMENT = (company_key: any) =>
  serviceMaker(`${apiEndPoints.POST_CLIENT}/${company_key}`, httpMethods.PATCH)

export const GET_COMPANY_INFO_CLIENT = () =>
  serviceMaker(apiEndPoints.COMPANY_INFO_CLIENT, httpMethods.GET)

export const EDIT_COMPANY_INFO_CLIENT = (payload: any) =>
  serviceMaker(`${apiEndPoints.COMPANY_INFO_CLIENT}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const GET_EMAIL_LOGS = (payload: ICommonAuditlogPagination) =>
  serviceMaker(`${apiEndPoints.GET_EMAIL_LOGS}?${getQueryUrlAuditLogPagiantion(payload)}`, httpMethods.GET)

export const ADD_EDIT_COMPANY_LOGO = (payload: any) =>
  serviceMaker(`${apiEndPoints.COMPANY_LOGO}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const ADD_EDIT_COMPANY_SCRIPT = (payload: any) =>
  serviceMaker(`${apiEndPoints.COMPANY_SCRIPT}`, httpMethods.PUT, payload)

export const ADD_EDIT_COMPANY_COLOR = (payload: any) =>
  serviceMaker(`${apiEndPoints.COMPANY_SYSTEM_COLOR}`, httpMethods.PUT, payload)

// font apis
export const ADD_EDIT_COMPANY_FONT = (payload: any) =>
  serviceMaker(`${apiEndPoints.COMPANY_FONT}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const DELETE_FONT = (font_type: string, id: number) =>
  serviceMaker(`${apiEndPoints.COMPANY_FONT}-file/${font_type}/${id}`, httpMethods.DELETE)
export const DELETE_FONT_FILES = (font_type: string) =>
  serviceMaker(`${apiEndPoints.DELETE_FONT_FILES}/${font_type}`, httpMethods.DELETE)

export const POST_CLIENT_MANAGE = (payload: any) =>
  serviceMaker(`${apiEndPoints.POST_CLIENT}`, httpMethods.POST, payload)
export const POST_EDIT_CLIENT_MANAGE = (payload: any, company_key: any) =>
  serviceMaker(`${apiEndPoints.POST_CLIENT}/${company_key}`, httpMethods.PUT, payload)

// payment gateway
export const PAYMENT_GATEWAY_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.PAYMENT_GENERAL_SETTING}`, httpMethods.PUT, payload)

// general settings
export const EDIT_GENERAL_SETTINGS = (payload: any) =>
  serviceMaker(`${apiEndPoints.GENERAL_SETTING}`, httpMethods.PUT, payload)
export const GET_GENERAL_SETTINGS = () =>
  serviceMaker(`${apiEndPoints.GENERAL_SETTING}`, httpMethods.GET)
export const GET_GENERAL_SETTINGS_PAYMENT_GATEWAY = () =>
  serviceMaker(`${apiEndPoints.PAYMENT_GENERAL_SETTING}`, httpMethods.GET)

// audilog api
export const GET_AUDIT_LOG = (payload: ICommonAuditlogPagination) =>
  serviceMaker(`${apiEndPoints.AUDIT_LOG}?${getQueryUrlAuditLogPagiantion(payload)}`, httpMethods.GET)

// email template
export const GET_EMAIL_TEMPLATE_ALL = () =>
  serviceMaker(`${apiEndPoints.GET_EMAIL_TEMPLATE}`, httpMethods.GET)
export const GET_EMAIL_TEMPLATE_BY_ID = (id: number) =>
  serviceMaker(`${apiEndPoints.GET_EMAIL_TEMPLATE_ID}/${id}`, httpMethods.GET)
export const GET_INVOICE_TEMPLATE_BY_ID = (id: number) =>
  serviceMaker(`${apiEndPoints.GET_INVOICE_TEMPLATE}/${id}`, httpMethods.GET)
export const GET_INVOICE_TEMPLATE_ALL = () =>
  serviceMaker(`${apiEndPoints.GET_INVOICE_TEMPLATE}?no_pagination=1`, httpMethods.GET)
export const EDIT_EMAIL_INVOICE = (templateId: number, payload: any) =>
  serviceMaker(`${apiEndPoints.EDIT_EMAIL_INVOICE}/${templateId}`, httpMethods.PUT, payload)
export const POST_EMAIL_INVOICE = (payload: any) =>
  serviceMaker(`${apiEndPoints.GET_EMAIL_TEMPLATE}`, httpMethods.POST, payload)

export const DELETE_EMAIL_INVOICE = (templateId: number) =>
  serviceMaker(`${apiEndPoints.EDIT_EMAIL_INVOICE}/${templateId}`, httpMethods.DELETE)

export const EDIT_INVOICE = (templateId: number, payload: any) =>
  serviceMaker(`${apiEndPoints.EDIT_INVOICE}/${templateId}`, httpMethods.PUT, payload)
export const POST_INVOICE = (payload: any) =>
  serviceMaker(`${apiEndPoints.EDIT_INVOICE}`, httpMethods.POST, payload)
export const DELETE_INVOICE = (templateId: number) =>
  serviceMaker(`${apiEndPoints.EDIT_INVOICE}/${templateId}`, httpMethods.DELETE)
export const GET_COMPANY_INFOS = (payload: string) =>
  serviceMaker(`${apiEndPoints.COMPANY_INFO}/${payload}`, httpMethods.GET,)
export const POST_CONFIGURATOR = (payload: any) =>
  serviceMaker(`${apiEndPoints.POST_CONFIGURATOR}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const EDIT_CONFIGURATOR = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.POST_CONFIGURATOR}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const STATUS_CLIENT_CONFIGURATOR = (id: string) =>
  serviceMaker(`${apiEndPoints.CLIENT_CONFIGURATOR}/${id}`, httpMethods.PATCH)

// configurator'
export const DELETE_CONFIGURATOR = (id: number) =>
  serviceMaker(`${apiEndPoints.GET_CONFIGURATOR}/${id}`, httpMethods.DELETE)
export const GET_CONFIGURATOR = () =>
  serviceMaker(`${apiEndPoints.GET_CONFIGURATOR}`, httpMethods.GET)
export const GET_CONFIGURATOR_SETTINGS = (payload: ICommonPagination, id: number) =>
  serviceMaker(`${apiEndPoints.GET_CONFIGURATOR}-file/${id}?${getQueryUrlFormPagiantion}`, httpMethods.GET)
export const DELETE_CONFIG_FILE = (id: number) =>
  serviceMaker(`${apiEndPoints.GET_CONFIGURATOR}-file/${id}`, httpMethods.DELETE)
export const ADD_CONFIG_FILE = (payload: any) =>
  serviceMaker(`${apiEndPoints.GET_CONFIGURATOR}-file`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const GET_COMMON_CONFIG = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_CONFIG_COMMON}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const POST_COMMON_CONFIG = (payload: any) =>
  serviceMaker(`${apiEndPoints.GET_CONFIG_COMMON}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

// store
export const EDIT_STORE = (payload: any, id: number) =>
  serviceMaker(`${apiEndPoints.POST_STORE}/${id}`, httpMethods.PUT, payload)
export const DELETE_STORE = (id: number) =>
  serviceMaker(`${apiEndPoints.POST_STORE}/${id}`, httpMethods.DELETE)
export const STATUS_CHANGE_STORE = (id: number) =>
  serviceMaker(`${apiEndPoints.POST_STORE}/${id}`, httpMethods.PATCH)
export const GET_STORE = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.POST_STORE}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const ADD_STORE = (payload: any) =>
  serviceMaker(`${apiEndPoints.POST_STORE}`, httpMethods.POST, payload)

// Export Excel Sheet
export const EXPORT_DYNAMIC_PRODUCT = () =>
  serviceMaker(apiEndPoints.EXPORT_DYNAMIC_PRODUCT, httpMethods.GET)
export const EXPORT_VARIANT_PRODUCT = () =>
  serviceMaker(apiEndPoints.EXPORT_VARIANT_PRODUCT, httpMethods.GET)

export const ADD_SECTION_THEME = (section_type: string, payload: any) => {
  return serviceMaker(`${apiEndPoints.ADD_SECTION}/${section_type}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}
export const EDIT_SECTION_THEME = (ID: string, payload: any) => {
  return serviceMaker(`${apiEndPoints.ADD_SECTION}/${ID}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export const GET_SECTION = (section_type: string, payload: ICommonPagination) => {
  return serviceMaker(`${apiEndPoints.ADD_SECTION}?section_type=${section_type}&${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
}

export const SELECT_THEME = (id_theme: number, payload?: any) => {
  return serviceMaker(`${apiEndPoints.SELECT_THEME}${id_theme}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export const GET_POPULAR_SEARCH_DATA = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.POPULAR_SEARCH}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)

export const DELETE_SEARCH_PRODUCT = (id: any) => serviceMaker(`${apiEndPoints.DELETE_SEARCH_PRODUCT}/${id}`, httpMethods.DELETE)

export const GET_RECENT_SEARCH_DATA = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.RECENT_SEARCH}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)

// ** Get side setting image
export const GET_CONFIG_SIDE_SETTING_IMAGE = (config_type: string) =>
  serviceMaker(`${apiEndPoints.CONFIG_SIDE_SETTING_IMAGE}/${config_type}`, httpMethods.GET)

// ** Update side setting image
export const EDIT_CONFIG_SIDE_SETTING_IMAGE = (config_type: string, payload: any) =>
  serviceMaker(`${apiEndPoints.CONFIG_SIDE_SETTING_IMAGE}/${config_type}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

  // ** Get head image
  export const CONFIG_HEAD_IMAGE = (config_type: string) =>
  serviceMaker(`${apiEndPoints.CONFIG_HEAD_IMAGE}/${config_type}`, httpMethods.GET)

// ** Update head image
export const EDIT_CONFIG_HEAD_IMAGE = (config_type: string, payload: any) =>
  serviceMaker(`${apiEndPoints.CONFIG_HEAD_IMAGE}/${config_type}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

// ** Shipping Charge
export const ADD_SHIPPING_CHARGE = (payload: any) => serviceMaker(`${apiEndPoints.SHIPPING_CHARGE}`, httpMethods.POST, payload)
export const EDIT_SHIPPING_CHARGE = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.SHIPPING_CHARGE}/${id}`, httpMethods.PUT, payload)
export const GET_SHIPPING_CHARGE = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.SHIPPING_CHARGE}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const DELETE_SHIPPING_CHARGE = (id: any) => serviceMaker(`${apiEndPoints.SHIPPING_CHARGE}/${id}`, httpMethods.DELETE)
export const STATUS_SHIPPING_CHARGE = (id: any) => serviceMaker(`${apiEndPoints.SHIPPING_CHARGE}/${id}`, httpMethods.PATCH)

// mega menu
export const MEGA_MENU_LIST = (payload: ICommonOrderPagination) =>
  serviceMaker(`${apiEndPoints.MEGA_MENU}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const MEGA_MENU_STATUS = (id: any) => serviceMaker(`${apiEndPoints.MEGA_MENU}/${id}`, httpMethods.PATCH)
export const DELETE_MEGA_MENU = (id: any) => serviceMaker(`${apiEndPoints.MEGA_MENU}/${id}`, httpMethods.DELETE)
export const EDIT_MEGA_MENU = (id: any, payload: any) => serviceMaker(`${apiEndPoints.MEGA_MENU}/${id}`, httpMethods.PUT, payload)
export const ADD_MEGA_MENU = (payload: {
  name: string,
  menu_type: string,
}) => serviceMaker(`${apiEndPoints.MEGA_MENU}`, httpMethods.POST, payload)
export const MEGA_MENU_ATTRIBUTE_LIST = (payload: number) =>
  serviceMaker(`${apiEndPoints.MEGA_MENU_ATTRIBUTE}/${payload}`, httpMethods.GET)
export const ADD_MEGA_MENU_ATTRIBUTE = (payload: any) =>
  serviceMaker(`${apiEndPoints.MEGA_MENU_ATTRIBUTE}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const EDIT_MEGA_MENU_ATTRIBUTE = (payload: any, id: any) =>
  serviceMaker(`${apiEndPoints.MEGA_MENU_ATTRIBUTE}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const EDIT_POSITION_MEGA_MENU_ATTRIBUTE = (payload: any) =>
  serviceMaker(`${apiEndPoints.MEGA_MENU_ATTRIBUTE}`, httpMethods.PUT, payload)
export const DELETE_MEGA_MENU_ATTRIBUTE = (payload: any) =>
  serviceMaker(`${apiEndPoints.MEGA_MENU_ATTRIBUTE}/${payload}`, httpMethods.DELETE)

// filter list
export const FILTER_LIST = () =>
  serviceMaker(`${apiEndPoints.FILTER_LIST}`, httpMethods.GET)

export const GET_CONFIG_SETTINGS = () =>
  serviceMaker(`${apiEndPoints.GET_CONFIG_SETTINGS}`, httpMethods.GET)
export const GET_CONFIG_SETTINGS_DETAIL = () =>
  serviceMaker(`${apiEndPoints.GET_CONFIG_SETTINGS_DETAIL}`, httpMethods.GET)
export const GET_CONFIG_SETTINGS_ETERNITY_BAND = () =>
  serviceMaker(`${apiEndPoints.GET_CONFIG_SETTINGS_ETERNITY_BAND}`, httpMethods.GET)

// filter setting
export const GET_FILTER_SETTING = (payload: ICommonPagination) => serviceMaker(`${apiEndPoints.FILTER_SETTING}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const GET_FILTER_MASTER_LIST = () => serviceMaker(`${apiEndPoints.FILTER_MASTER_LIST}`, httpMethods.GET)
export const UPDATE_STATUS_FILTER_SETTING = (id: string) => serviceMaker(`${apiEndPoints.FILTER_SETTING}/${id}`, httpMethods.PATCH)
export const UPDATE_FILTER_SETTING = (id: string, payload: any) => serviceMaker(`${apiEndPoints.FILTER_SETTING}/${id}`, httpMethods.PUT, payload)

// sample file

export const SAMPLE_FILE_DOWNLOAD = (type: any) =>
  serviceMaker(`${apiEndPoints.SAMPLE_FILE_DOWNLOAD}/${type}`, httpMethods.GET)

// Discount
export const DELETE_OFFER_AND_DISCOUNT = (id: string | number) =>
  serviceMaker(`${apiEndPoints.OFFER_AND_DISCOUNT}/${id}`, httpMethods.DELETE);
export const GET_ALL_OFFER_AND_DISCOUNT = (payload: any) =>
  serviceMaker(`${apiEndPoints.OFFER_AND_DISCOUNT}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET);
export const GET_ALL_OFFER_AND_DISCOUNTBY_ID = (id: any) =>
  serviceMaker(`${apiEndPoints.OFFER_AND_DISCOUNT}/${id}`, httpMethods.GET);
export const GENERATE_RANDOM_CODE = () =>
  serviceMaker(`${apiEndPoints.GENERATE_RANDOM_CODE}`, httpMethods.GET);
export const ADD_OFFER_AND_DISCOUNT = (payload: any) =>
  serviceMaker(`${apiEndPoints.OFFER_AND_DISCOUNT}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
export const EDIT_OFFER_EDIT_DISCOUNT = (payload: any, id: any) =>
  serviceMaker(`${apiEndPoints.OFFER_AND_DISCOUNT}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });

// ** Config Drop Down List

export const CONFIG_DROP_DOWN_LIST = (id: any) =>
  serviceMaker(`${apiEndPoints.CONFIG_DROP_DOWN_LIST}?${id}`, httpMethods.GET)

export const GET_STUD_PRICE = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.GET_STUD_PRICE}/${id}`, httpMethods.POST, payload)


export const GET_PENDANT_PRICE = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.GET_PENDANT_PRICE}/${id}`, httpMethods.POST, payload)

export const CADCO_DESIGN_SYNC = (payload: any) =>
  serviceMaker(`${apiEndPoints.CADCO_DESIGN_SYNC}`, httpMethods.POST, payload)

// *********** Diamond Range API ***********

export const GET_DIAMOND_RANGE = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_DIAMOND_RANGE}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)

export const ADD_DIAMOND_RANGE = (payload: any) => serviceMaker(`${apiEndPoints.GET_DIAMOND_RANGE}`, httpMethods.POST, payload)

export const EDIT_DIAMOND_RANGE = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.GET_DIAMOND_RANGE}/${id}`, httpMethods.PUT, payload)

export const DELETE_DIAMOND_RANGE = (id: any) => serviceMaker(`${apiEndPoints.GET_DIAMOND_RANGE}/${id}`, httpMethods.DELETE)
export const STATUS_DIAMOND_RANGE = (id: any) => serviceMaker(`${apiEndPoints.GET_DIAMOND_RANGE}/${id}`, httpMethods.PATCH)

export const DIAMOND_MARGIN_POST = (payload: any) =>
  serviceMaker(`${apiEndPoints.DIAMOND_MARGINS}`, httpMethods.POST, payload)
export const DIAMOND_MARGIN_GET = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.DIAMOND_MARGINS}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const DIAMOND_MARGIN_DELETE = (id: any) => serviceMaker(`${apiEndPoints.DIAMOND_MARGINS}/${id}`, httpMethods.DELETE)
export const DIAMOND_MARGIN_STATUS = (id: any) => serviceMaker(`${apiEndPoints.DIAMOND_MARGINS}/${id}`, httpMethods.PATCH)
export const DIAMOND_MARGIN_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.DIAMOND_MARGINS_DEL}/${id}`, httpMethods.PUT, payload)
export const DIAMOND_MARGIN_GET_BY_ID = (id: any) =>
  serviceMaker(`${apiEndPoints.DIAMOND_MARGINS}/${id}`, httpMethods.GET)

// *********** Product Rounding ***********

export const GET_PRODUCT_ROUNDING = () =>
  serviceMaker(`${apiEndPoints.GET_PRODUCT_ROUNDING}`, httpMethods.GET)

export const GET_PRODUCT_ROUNDING_DETAILS = (id: any) =>
  serviceMaker(`${apiEndPoints.GET_PRODUCT_ROUNDING}/${id}`, httpMethods.GET)


export const ADD_EDIT_PRODUCT_ROUNDING = (payload: any) => serviceMaker(`${apiEndPoints.GET_PRODUCT_ROUNDING}`, httpMethods.PUT, payload)

export const DELETE_PRODUCT_ROUNDING = (id: any) => serviceMaker(`${apiEndPoints.GET_PRODUCT_ROUNDING}/${id}`, httpMethods.DELETE)


// *********** Metal Margin ***********

export const GET_METAL_MARGIN_DETAILS = (id: any) =>
  serviceMaker(`${apiEndPoints.GET_METAL_MARGIN}/${id}`, httpMethods.GET)

export const ADD_EDIT_METAL_MARGIN = (payload: any, id:number) => serviceMaker(`${apiEndPoints.GET_METAL_MARGIN}/${id}`, httpMethods.PUT, payload)

export const FETCH_METAL_PRICE = (metalId: number, payload: any) =>
  serviceMaker(`${apiEndPoints.FETCH_METAL_PRICE}/${metalId}`, httpMethods.POST, payload)

// *********** Product Margin ***********

export const GET_PRODUCT_MARGIN = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_PRODUCT_MARGIN}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)

export const GET_PRODUCT_MARGIN_BY_ID = (id: any) =>
  serviceMaker(`${apiEndPoints.GET_PRODUCT_MARGIN}/${id}`, httpMethods.GET)

export const ADD_PRODUCT_MARGIN = (payload: any) => serviceMaker(`${apiEndPoints.GET_PRODUCT_MARGIN}`, httpMethods.POST, payload)

export const EDIT_PRODUCT_MARGIN = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.GET_PRODUCT_MARGIN}/${id}`, httpMethods.PUT, payload)

export const DELETE_PRODUCT_MARGIN = (id: any) => serviceMaker(`${apiEndPoints.GET_PRODUCT_MARGIN}/${id}`, httpMethods.DELETE)

export const STATUS_PRODUCT_MARGIN = (id: any) => serviceMaker(`${apiEndPoints.GET_PRODUCT_MARGIN}/${id}`, httpMethods.PATCH)

// *********** Price Rule ***********

export const TARIFF_GET = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.TARIFF_GET}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)

export const ADD_TARIFF = (payload: any) => serviceMaker(`${apiEndPoints.TARIFF_GET}`, httpMethods.POST, payload)

export const EDIT_TARIFF = (payload: any, id: any) => serviceMaker(`${apiEndPoints.TARIFF_GET}/${id}`, httpMethods.PUT, payload)

export const DELETE_TARIFF = (id: any) => serviceMaker(`${apiEndPoints.TARIFF_GET}/${id}`, httpMethods.DELETE)

export const STATUS_TARIFF = (id: any) => serviceMaker(`${apiEndPoints.TARIFF_GET}/${id}`, httpMethods.PATCH)

// *********** Stud Push Back ***********

export const GET_STUD_PUSH_BACK = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.STUD_PUSH_BACK}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)

export const ADD_STUD_PUSH_BACK = (payload: any) =>
  serviceMaker(`${apiEndPoints.STUD_PUSH_BACK}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const EDIT_STUD_PUSH_BACK = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.STUD_PUSH_BACK}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const DELETE_STUD_PUSH_BACK = (id: any) => serviceMaker(`${apiEndPoints.STUD_PUSH_BACK}/${id}`, httpMethods.DELETE)

export const STATUS_STUD_PUSH_BACK = (id: any) => serviceMaker(`${apiEndPoints.STUD_PUSH_BACK}/${id}`, httpMethods.PATCH)

// *********** SKU Analysis ***********
export const GET_SKU_ANALYSIS = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_SKU_ANALYSIS}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)

// *********** Pendant Chain Master ***********
export const GET_PENDANT_CHAIN_MASTER = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.PENDANT_CHAIN_MASTER}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)

export const ADD_PENDANT_CHAIN_MASTER = (payload: any) =>
  serviceMaker(`${apiEndPoints.PENDANT_CHAIN_MASTER}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const EDIT_PENDANT_CHAIN_MASTER = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.PENDANT_CHAIN_MASTER}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

export const DELETE_PENDANT_CHAIN_MASTER = (id: any) => serviceMaker(`${apiEndPoints.PENDANT_CHAIN_MASTER}/${id}`, httpMethods.DELETE)

export const STATUS_PENDANT_CHAIN_MASTER = (id: any) => serviceMaker(`${apiEndPoints.PENDANT_CHAIN_MASTER}/${id}`, httpMethods.PATCH)

// *********** Diamond Range Bulk Upload ***********

export const DIAMOND_RANGE_BULK_UPLOAD = (payload: any) =>
  serviceMaker(`${apiEndPoints.DIAMOND_RANGE_BULK_UPLOAD}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

  // *********** Birthstone Bulk Upload ***********

export const BIRTHSTONE_BULK_UPLOAD = (payload: any) =>
  serviceMaker(`${apiEndPoints.BIRTHSTONE_BULK_UPLOAD}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })

  // *********** Labour Charge ***********

export const GET_LABOUR_CHARGE = () =>
  serviceMaker(`${apiEndPoints.GET_LABOUR_CHARGE}?no_pagination=1`, httpMethods.GET)

export const ADD_LABOUR_CHARGE = (payload: any) => serviceMaker(`${apiEndPoints.GET_LABOUR_CHARGE}`, httpMethods.POST, payload)

export const EDIT_LABOUR_CHARGE = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.GET_LABOUR_CHARGE}/${id}`, httpMethods.PUT, payload)

export const DELETE_LABOUR_CHARGE = (id: any) => serviceMaker(`${apiEndPoints.GET_LABOUR_CHARGE}/${id}`, httpMethods.DELETE)

export const CHANGE_CHARGE_STATUS = (chargeType: any, idMetal:any) => serviceMaker(`${apiEndPoints.GET_LABOUR_CHARGE}/${chargeType}/${idMetal}`, httpMethods.PATCH)
export const DEFAULT_METAL_KARAT = () =>
  serviceMaker(`${apiEndPoints.DEFAULT_METAL_KARAT}`, httpMethods.GET)


// *********** Item size management based on country ***********
export const GET_ITEM_SIZE_BASED_ON_COUNTRY = () =>
  serviceMaker(`${apiEndPoints.GET_ITEM_SIZE_BASED_ON_COUNTRY}?no_pagination=1`, httpMethods.GET)

export const UPDATE_ITEM_SIZE_BASED_ON_COUNTRY = (value: any) =>
  serviceMaker(`${apiEndPoints.UPDATE_ITEM_SIZE_BASED_ON_COUNTRY}/${value}`, httpMethods.PUT)

export const GET_SKU_VIEWS = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_SKU_VIEWS}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const GET_SKU_VIEWS_TABLE = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.GET_SKU_VIEWS_TABLE}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)

// *********** SKU Builder ***********

export const SKU_BUILDER = (configType: string) =>
  serviceMaker(`${apiEndPoints.SKU_BUILDER}/${configType}`, httpMethods.GET)

export const SKU_BUILDER_UPDATE = (configType: string, payload: any) =>
  serviceMaker(`${apiEndPoints.SKU_BUILDER}/${configType}`, httpMethods.PUT, payload)

// *********** Arrival Tag ***********

export const ADD_ARRIVAL_TAG = (payload: any) => serviceMaker(`${apiEndPoints.ADD_ARRIVAL_TAG}`, httpMethods.PUT, payload)

export const GET_ARRIVAL_TAG = () => serviceMaker(`${apiEndPoints.ADD_ARRIVAL_TAG}?no_pagination=1`, httpMethods.GET)

export const STATUS_ARRIVAL_TAG = (id:any, payload: any) => serviceMaker(`${apiEndPoints.ADD_ARRIVAL_TAG}/${id}`, httpMethods.PATCH, payload)

export const ASSIGN_ARRIVAL_TAG = (payload: any) => serviceMaker(`${apiEndPoints.ARRIVAL_TAG_ASSIGN}`, httpMethods.POST, payload)

export const ARRIVAL_TAG_DELETE = (id:any) => serviceMaker(`${apiEndPoints.ADD_ARRIVAL_TAG}/${id}`, httpMethods.DELETE)

// *********** Product Export ***********

export const EXPORT_RING_CONFIG_PRODUCT = () =>
  serviceMaker(apiEndPoints.EXPORT_RING_CONFIG_PRODUCT, httpMethods.GET)

export const EXPORT_THREE_STONE_CONFIG_PRODUCT = () =>
  serviceMaker(apiEndPoints.EXPORT_THREE_STONE_CONFIG_PRODUCT, httpMethods.GET)

export const EXPORT_ETERNITY_BAND_CONFIG_PRODUCT = () =>
  serviceMaker(apiEndPoints.EXPORT_ETERNITY_BAND_CONFIG_PRODUCT, httpMethods.GET)

export const EXPORT_BRACELET_CONFIG_PRODUCT = () =>
  serviceMaker(apiEndPoints.EXPORT_BRACELET_CONFIG_PRODUCT, httpMethods.GET)

export const EXPORT_STUD_CONFIG_PRODUCT = () =>
  serviceMaker(apiEndPoints.EXPORT_STUD_CONFIG_PRODUCT, httpMethods.GET)

export const EXPORT_PUSH_BACK_CONFIG_PRODUCT = () =>
  serviceMaker(apiEndPoints.EXPORT_PUSH_BACK_CONFIG_PRODUCT, httpMethods.GET)

export const EXPORT_PENDANT_CONFIG_PRODUCT = () =>
  serviceMaker(apiEndPoints.EXPORT_PENDANT_CONFIG_PRODUCT, httpMethods.GET)

export const EXPORT_CHAIN_TYPE_CONFIG_PRODUCT = () =>
  serviceMaker(apiEndPoints.EXPORT_CHAIN_TYPE_CONFIG_PRODUCT, httpMethods.GET)

// *********** stone type master ***********

export const STONE_TYPE_ADD = (payload: any) =>
  serviceMaker(`${apiEndPoints.STONE_TYPE}`, httpMethods.POST_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const STONE_TYPE_GET_ALL = (payload: ICommonPagination) =>
  serviceMaker(`${apiEndPoints.STONE_TYPE}?${getQueryUrlFormPagiantion(payload)}`, httpMethods.GET)
export const STONE_TYPE_EDIT = (id: any, payload: any) =>
  serviceMaker(`${apiEndPoints.STONE_TYPE}/${id}`, httpMethods.PUT_CONFIG, payload, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
export const STONE_TYPE_DELETE = (id: any) => serviceMaker(`${apiEndPoints.STONE_TYPE}/${id}`, httpMethods.DELETE)
export const STONE_TYPE_STATUS = (id: any) => serviceMaker(`${apiEndPoints.STONE_TYPE}/${id}`, httpMethods.PATCH)

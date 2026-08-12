import { SetStateAction } from 'react'
import { OrderStatus, TBitFieldValue } from './type'

export interface IRole {
  id: number
  role_name: string
  is_active: string
  user_count: number
}

export interface IPlan {
  id: number
  plan_name: string
  plan_note: string
  plan_type: string
  plan_currency: string
  plan_max_amount: string
  plan_amount: string
  plan_intervals: number
  plan_interval_type: string
  trial_days: number
  subscription_app_type: string
  plan_id: string
  is_active: string
  affected_modules: number[]
}

export interface ICommonTempThree {
  section_type: string | undefined
  per_page_rows?: number
  current_page?: number
  order_by?: string
  sort_by?: string
  is_active?: TBitFieldValue
  total_pages?: number
  total_items?: number
  search_text?: string
  no_pagination?: number
}
export interface IMenuItem {
  id: number
  id_parent_menu: number
  is_active: string
  menu_location: number
  name: string
  nav_path: string
  sort_order: number
}

export interface IAction {
  id: number
  action_name: string
  is_active: string
}

export interface IRoleConfiguration {
  role_name: string
  role_permission_access: IRolePermissionAccess[]
  is_super_admin: boolean,
  is_sub_admin: boolean,
}

export interface IRolePermissionAccess {
  id_menu_item: number
  access: number[]
}
export interface MenuItems {
  order_by?: string
  sort_by?: string
}
export interface ICommonPagination {
  per_page_rows?: number
  current_page?: number
  order_by?: string
  sort_by?: string
  is_active?: TBitFieldValue
  total_pages?: number
  total_items?: number
  search_text?: string
  no_pagination?: number
  status?: string
  company_key?: string
  sku?: string
  country?: string
  region?: string
  city?: string
  product_type?: string
  device?: string
  start_date?: string
  end_date?: string
}
export interface TestimonialPagination {
  per_page_rows?: number
  current_page?: number
  order_by?: string
  sort_by?: string
  total_pages?: number
  total_items?: number
  search_text?: string

}

export interface ICommonDiamondGroupPagination {
  per_page_rows?: number
  current_page?: number
  order_by?: string
  sort_by?: string
  is_active?: TBitFieldValue
  total_pages?: number
  total_items?: number
  search_text?: string
  stone: any
  shape: any
  color: any
  cut: any
  carat: any
  mm_size: any
  clarity: any
  min_price: any
  max_price: any
}
export interface ICommonOrderPagination {
  start_date?: any
  end_date?: any
  per_page_rows?: number
  current_page?: number
  order_by?: string
  sort_by?: string
  is_active?: TBitFieldValue
  total_pages?: number
  total_items?: number
  order_status?: OrderStatus
  search_text?: any
}
export interface ICommonAuditlogPagination {
  start_date?: any
  end_date?: any
  per_page_rows?: number
  current_page?: number
  order_by?: string
  sort_by?: string
  is_active?: TBitFieldValue
  total_pages?: number
  total_items?: number
  order_status?: OrderStatus
  search_text?: any
}

export interface ICommonReportPagination {
  start_date?: Date | null
  end_date?: Date | null
}
export interface IBusinessUser {
  image_path: SetStateAction<string>
  id: number
  email: string
  id_role: string
  is_active: string
  name: string
  phone_number: string
}

export interface IUserAccessMenuItems {
  id: number
  name: string
  id_parent_menu: number | null
  nav_path: string | null
  sort_order: number
  icon?: string
  menu_location: number
}

export interface companyInfo {
  favicon_image_path: string
  default_image_path: string,
  company_name: string
  is_theme_update: boolean
  dark_image_path: string
  light_image_path: string
  web_setting: any
  default_currency: any
  company_key?: string
}

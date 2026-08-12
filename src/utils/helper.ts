import { useContext } from 'react'
import { COMPANY_KEY, ENCRYPT_DECRYPT_IV, ENCRYPT_DECRYPT_KEY, IS_SUPER_ADMIN } from 'src/AppConfig'
import { CompanyInfoContext } from 'src/context/company_info'
import CryptoJS from 'crypto-js'
import { ColorClarityStoneType } from 'src/data/enum'

export const replaceErrorString = (fieldName: string, message: string) => {
  return message.replace('Field', fieldName)
}

export const getWebSetting = () => {
  const { companyInfo } = useContext(CompanyInfoContext)

return companyInfo?.web_setting
}

export const decodeData = (encodedData: string | undefined): any => {
  if (!encodedData) return {}
  try {
    if (typeof window !== 'undefined') {
      return JSON.parse(window.atob(encodedData))
    } else {
      console.warn('decodeData called on server-side')

return {}
    }
  } catch (error) {
    console.error('Failed to decode cookie data:', error)

return {}
  }
}

export const getCompanyKey = () => {
  try {
    if (typeof window === 'undefined') return null

    const encodedKey = window.btoa(COMPANY_KEY)
    const stored = window.sessionStorage.getItem(encodedKey)
    if (!stored) return null

    return window.atob(stored)
  } catch (error) {
    console.error('Failed to get decoded company key:', error)

return null
  }
}

export const getSuperAdmin = () => {
  try {
    if (typeof window === 'undefined') return null

    const encodedKey = window.btoa(IS_SUPER_ADMIN)
    const stored = window.sessionStorage.getItem(encodedKey)
    if (!stored) return null

    return JSON.parse(window.atob(stored))
  } catch (error) {
    console.error('Failed to get super admin data:', error)

return null
  }
}

export const errorMessage = (error: any) => {
  if (Array.isArray(error?.data?.data)) {
    return error?.data?.data?.map((item: any) => item.msg)?.join('\n')
  } else {
    return error?.data?.message
  }
}

export const textFormateToUpperCase = (text: string) => {
  return text?.charAt(0).toUpperCase() + text?.slice(1).toLowerCase()
}

export const encryptCompanyKey = (company_key: string) => {
  const keyValue: any = ENCRYPT_DECRYPT_KEY;
  const ivValue: any = ENCRYPT_DECRYPT_IV;
  const key = CryptoJS.enc.Hex.parse(keyValue);
  const iv = CryptoJS.enc.Hex.parse(ivValue);
  const cipher = CryptoJS.AES.encrypt(
    company_key, // Data to be encrypted
    key, // Key
    { iv: iv, mode: CryptoJS.mode.CBC, padding: CryptoJS.pad.Pkcs7 }
  );

  // Convert to hexadecimal and return as string
  return cipher.ciphertext.toString(CryptoJS.enc.Hex);
}

export const calculateMarkupPercentage = (price: any, cost: any) => {

  const markup = (price - cost) / cost;
  const markupPercentage = markup * 100;

  // if result is NaN or not finite, return 0% to avoid showing 'NaN%'
  if (!Number.isFinite(markupPercentage) || Number.isNaN(markupPercentage)) {
    return '0%'
  }

  return `${Number(markupPercentage).toFixed(2)}%`;
}


// A cut applies when its diamond_type covers the selection (null/Both = all types)
// and its stone_id covers the selected stone (null = all stones).
export const filterCutsByTypeAndStone = (list: any[], selectedDiamondType: any, stoneId: any) =>
  (list || []).filter((item: any) => {
    const typeMatch = item?.diamond_type == null || item.diamond_type === ColorClarityStoneType.Both || item.diamond_type === selectedDiamondType;
    const stoneMatch = item?.stone_id == null || item.stone_id?.includes(stoneId);

    return typeMatch && stoneMatch;
  });

export const blankIfNull = (val: any) => {
  if (
    val === undefined ||
    val === null ||
    val === '' ||
    val === '<p></p>' ||
    (Array.isArray(val) && val.length === 1 && val[0] === null) ||
    val === '[null]' || val === "[]"
  ) {
    return '';
  }
  return val;
};

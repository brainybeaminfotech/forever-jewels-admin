import React from "react";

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
  Siggned_Off_Color: "#0E25D5",
  Needs_Review_Color: "#EBE442",
  Locked_Color: "#1D1D1D",
  Data_Warning_Color: "#DD7615",
  Incompleted_Color: "#DD1515",
  Tech_Core_Primary: "#23093C",
  Tech_Core_Secondary: "#F5F3FF",
  Certificate_link : "#1976d2",
  Certificate_link_hover: "#1976d2",
};

/**
 * Forever Jewels brand system, mirrored from the storefront
 * (https://forever-jewels-web.vercel.app). Navy + gold on a warm neutral
 * ground, Playfair Display for display copy and Inter for UI.
 */
export const FOREVER = {
  ink: "#0B0B0C",
  navy: "#07243D",
  navyHover: "#0A3151",

  gold300: "#DBBF85",
  gold400: "#D1B077",
  gold500: "#C8A96A",
  gold600: "#AD8C50",

  warm50: "#FAF9F7",
  warm100: "#F3F1ED",
  warm200: "#E6E2DA",
  warm300: "#D3CCC0",
  warm400: "#94886F",
  warm600: "#766C57",
  warm700: "#5C5445",

  white: "#FFFFFF",
  error: "#B3261E",

  fontDisplay: `'Playfair Display', Georgia, 'Times New Roman', serif`,
  fontBody: `'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif`,

  // The storefront card shadow ("shadow-luxury-lg").
  shadowLuxury: "0 24px 80px -24px rgba(7, 36, 61, 0.28), 0 2px 8px rgba(11, 11, 12, 0.04)",
};

export const DASHBOARDCOLORS = {
  electricity: "#7D90B3",
  water: "#2389DA",
  sewer: "#6C9568",
  naturalgas: "#946523",
  lpgas: "#65320F",
  refrigerants: "#67A49E",
  estimates: "#428ADC",
  bill: "#729566",
};

export const YEARLYDASHBOARDCOLORS = {
  2018: "#67A49E",
  2019: "#65320F",
  2020: "#6C9568",
  2021: "#2389DA",
  2022: "#946523",
  2023: "#7D90B3",
};

export const SCOPE_COLORS = {
  scope1: '#428ADC',
  scope2: '#67A49E',

};

export const GRADIENTS = {
  LOGIN: "linear-gradient(206.31deg, #127403 0%, #1F460F 100%)",
};

export const FLEX_CENTER_POSITIONING_STYLE = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

export const MEASURE_UNIT_DISPLAY_MAP = {
  "m^3": (
    <span>
      m<sup>3</sup>
    </span>
  ),
  co2: (
    <span>
      CO<sub>2</sub>
    </span>
  ),
} as const;

export const FLEX_ALIGN_CENTER_GAP_2 = {
  display: "flex",
  alignItems: "center",
  gap: 2,

  // mx: 2,
};


export const FLEX_ALIGN_CENTER_GAP_2_SWITCH = {
  // position: "fixed",
  pt: "10px",
  display: "flex",
  alignItems: "flex-start",
  gap: 1,
  mx: 1,
};

export const SCOP_POPUP_FLEX_ALIGN_CENTER_GAP_2 = {
  display: "flex",
  alignItems: "center",
  gap: 2,
};

export const FILTERS_AND_ACTIONS_WRAPPER = {
  display: "flex",
  margin: "0 0 20px 0",
  alignItems: "center",
  justifyContent: "space-between",
  gap: 3,
  flexWrap: "wrap",
};

export const backButtonStyle = {
  backgroundColor: 'transparent',
  boxShadow: 'none',
  px: 0,
  color: 'black',
  '&:hover': {
    backgroundColor: 'transparent',
    boxShadow: 'none',
  },
};

export const formatCurrencyAmount = (
  amount: number | string,
  currency: { symbol?: string; symbol_placement?: string } | undefined,
  fallbackSymbol: string
) => {
  if (currency?.symbol_placement === 'left') {
    return `${currency?.symbol ? currency.symbol : fallbackSymbol} ${amount}`;
  } else {
    return `${amount} ${currency?.symbol ? currency.symbol : fallbackSymbol}`;
  }
}

export const isNotNilOrBlank = (val: any) => val !== undefined && val !== null && !(typeof val === 'string' && val.trim() === '')

 export const formatMetaTag = (value:any) => {
    if (Array?.isArray(value)) return value;

    if (value == null) return [];

    if (typeof value !== 'string') return [];

    let str = value?.trim();

    // Try parsing as JSON first (handles '[]', null, or quoted strings)
    try {
      const parsed = JSON?.parse(str);
      if (parsed === null) return [];

      if (Array.isArray(parsed)) {
        if (parsed?.length === 1 && typeof parsed?.[0] === 'string' && parsed?.[0]?.includes(',')) {
          const single = String(parsed?.[0]);

          return single
            ?.split(',')
            ?.map((p:any) => p?.replace(/^\s*["']+|["']+\s*$/g, '').trim())
            ?.filter((s: string) => s?.length > 0 && s?.toLowerCase() !== 'null' && s?.toLowerCase() !== 'undefined');
        }

        return parsed
          ?.map((i: any) => String(i).trim())
          ?.filter((s: string) => s?.length > 0 && s?.toLowerCase() !== 'null' && s?.toLowerCase() !== 'undefined');
      }

      if (typeof parsed === 'string') str = parsed?.trim();
    } catch (e:any) {
      // ignore, we'll fallback to manual parsing
    }

    // Remove wrapping square brackets if present
    if (str?.startsWith('[') && str?.endsWith(']')) {
      str = str?.slice(1, -1).trim();
    }

    // if value is literal 'null' or 'undefined' or empty, treat as empty
    if (str?.length === 0) return [];
    if (str?.toLowerCase() === 'null' || str?.toLowerCase() === 'undefined') return [];

    // Split on commas, then remove surrounding quotes and trim
    const parts = str
      ?.split(',')
      ?.map((p:any) => p?.replace(/^\s*\"+|\"+\s*$/g, '').trim())
      ?.filter((p:any) => p?.length > 0 && p?.toLowerCase() !== 'null' && p?.toLowerCase() !== 'undefined');

    return parts;
  }

// Returns true if value is blank string, undefined
export const isEmptyOrZero = (v: any): boolean => {
  return v === '' || v === undefined
}
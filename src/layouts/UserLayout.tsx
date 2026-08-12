// ** React Imports
import { ReactNode, useEffect, useRef, useState } from 'react'

// ** Next Imports
import { useRouter } from 'next/router'

// ** MUI Imports
import { Theme } from '@mui/material/styles'
import useMediaQuery from '@mui/material/useMediaQuery'

// ** Layout Imports
// !Do not remove this Layout import
import Layout from 'src/@core/layouts/Layout'

// ** Navigation Imports
import VerticalNavItems from 'src/navigation/vertical'
import HorizontalNavItems from 'src/navigation/horizontal'

// ** Component Import
// Uncomment the below line (according to the layout type) when using server-side menu
import ServerSideVerticalNavItems from './components/vertical/ServerSideNavItems'

// import ServerSideHorizontalNavItems from './components/horizontal/ServerSideNavItems'

import VerticalAppBarContent from './components/vertical/AppBarContent'
import HorizontalAppBarContent from './components/horizontal/AppBarContent'

// ** Hook Import
import { useSettings } from 'src/@core/hooks/useSettings'
import { toast } from 'react-hot-toast'
import { GET_ACCESS_MENU_ITEMS } from 'src/services/AppServices'
import { DEFAULT_STATUS_CODE_SUCCESS, SEARCH_DELAY_TIME } from 'src/AppConstants'
import { IUserAccessMenuItems } from 'src/data/interface'
import { NavGroup, NavLink, VerticalNavItemsType } from 'src/@core/layouts/types'
import { localStorageUtils } from 'src/utils/localStorageUtils'
import { useMenu } from 'src/context/MenuContext'
import NotificationBanner from './components/NotificationBanner'
import OverdueSubscriptionDialog from 'src/customComponents/overdue-subscription-dialog'

interface Props {
  children: ReactNode
  contentHeightFixed?: boolean
}

const UserLayout = ({ children, contentHeightFixed }: Props) => {
  // ---- Hooks ----
  const { settings, saveSettings } = useSettings()

  // ---- State ----
  const [verticalNavItems, setVerticalNavItems] = useState<VerticalNavItemsType>([]);

  const userInfo = localStorageUtils.getUserInfo()

  const { setMenuItems, searchText } = useMenu() as any
  const isFirstSearchRun = useRef(true)
  const router = useRouter()

  useEffect(() => {
    fetchNavItems();
  }, []);

  useEffect(() => {
    if (isFirstSearchRun.current) {
      isFirstSearchRun.current = false

      return
    }

    const timer = setTimeout(() => {
      fetchNavItems(searchText);
    }, SEARCH_DELAY_TIME);

    return () => clearTimeout(timer)
  }, [searchText]);

  const buildVerticalNavItems = (menuData: IUserAccessMenuItems[]) => {
    const parentMenuItems: IUserAccessMenuItems[] = [];
    menuData.filter((menu: any) => menu.menu_location != 3).forEach((item: IUserAccessMenuItems) => {
      const parentMenu = menuData.find((parent: IUserAccessMenuItems) => parent.id === item.id_parent_menu);
      if (parentMenu && parentMenu.menu_location == 3 || item.id_parent_menu == null) {
        parentMenuItems.push(item)
      }
    });
    const tempVerticalNavItems: any = [];
    let findChildItem: NavLink[] = [];
    for (const parentMenu of parentMenuItems) {
      findChildItem = findChildrenByParentId(parentMenu.id, menuData);
      const menuItemTitle = menuData.find((menu: IUserAccessMenuItems) => menu.id === parentMenu.id_parent_menu)

      if (menuItemTitle && menuItemTitle.menu_location == 3) {
        const findSameData = tempVerticalNavItems.find((item: any) => item.sectionTitle && item.sectionTitle === menuItemTitle.name);
        if (!findSameData) {
          tempVerticalNavItems.push({ sectionTitle: menuItemTitle.name })
        }

      }
      if (!parentMenu.nav_path) {
        tempVerticalNavItems.push({
          title: parentMenu.name, path: parentMenu.nav_path, children: findChildItem, ...(parentMenu.icon ? { icon: parentMenu.icon } : {})
        });
      } else {
        tempVerticalNavItems.push({ title: parentMenu.name, path: parentMenu.nav_path, ...(parentMenu.icon ? { icon: parentMenu.icon } : {}) })
      }

    }

    return tempVerticalNavItems
  }

  const collectLeafNavItems = (items: any[]): any[] => {
    const leaves: any[] = []
    items.forEach((item: any) => {
      if (item.children && item.children.length) {
        leaves.push(...collectLeafNavItems(item.children))
      } else if (item.path) {
        leaves.push(item)
      }
    })

    return leaves
  }

  const fetchNavItems = async (search?: string) => {
    try {
      const data = await GET_ACCESS_MENU_ITEMS(search)
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        if (!search && setMenuItems) setMenuItems(data?.data)
        const builtVerticalNavItems = buildVerticalNavItems(data.data)
        setVerticalNavItems(builtVerticalNavItems);

        if (search) {
          const leafItems = collectLeafNavItems(builtVerticalNavItems)
          if (leafItems.length === 1 && leafItems[0].path && leafItems[0].path !== router.asPath) {
            router.push(leafItems[0].path)
          }
        }
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    }
  }

  const findChildrenByParentId = (idParent: number, menuItems: IUserAccessMenuItems[]) => {
    const findChildItem: NavLink[] | NavGroup[] = [];
    let findInnerChildItem: NavLink[] | NavGroup[] = [];
    menuItems.forEach((item: IUserAccessMenuItems) => {
      if (item.id_parent_menu === idParent) {
        if (item.nav_path) {
          findChildItem.push({ title: item.name, path: item.nav_path, ...(item.icon ? { icon: item.icon } : {}) })

        } else {
          findInnerChildItem = findChildrenByParentId(item.id, menuItems);
          findChildItem.push({ title: item.name, children: findInnerChildItem, ...(item.icon ? { icon: item.icon } : {}) })

        }

      }
    });

    return findChildItem;
  }
  const hidden = useMediaQuery((theme: Theme) => theme.breakpoints.down('lg'))

  if (hidden && settings.layout === 'horizontal') {
    settings.layout = 'vertical'
  }

  return (
    <>
      <NotificationBanner />
      <Layout
        hidden={hidden}
        settings={settings}
        saveSettings={saveSettings}
        contentHeightFixed={contentHeightFixed}
        verticalLayoutProps={{
          navMenu: {

            navItems: verticalNavItems
          },
          appBar: {
            content: props => (
              <VerticalAppBarContent
                hidden={hidden}
                settings={settings}
                saveSettings={saveSettings}
                toggleNavVisibility={props.toggleNavVisibility}
              />
            )
          }
        }}
        {...(settings.layout === 'horizontal' && {
          horizontalLayoutProps: {
            navMenu: {
              navItems: HorizontalNavItems()

            },
            appBar: {
              content: () => <HorizontalAppBarContent settings={settings} saveSettings={saveSettings} />
            }
          }
        })}
      >
        {children}
      </Layout>
      <OverdueSubscriptionDialog />
    </>
  )
}

export default UserLayout

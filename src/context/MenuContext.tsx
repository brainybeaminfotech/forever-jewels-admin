import React, { createContext, useContext, useState } from 'react'

interface MenuContextType {
  menuItems: any[] | null
  setMenuItems: (items: any[] | null) => void
  clearMenuItems: () => void
  searchText: string
  setSearchText: (text: string) => void
}

const MenuContext = createContext<MenuContextType | undefined>(undefined)

export const useMenu = () => {
  const ctx = useContext(MenuContext)
  if (!ctx) throw new Error('useMenu must be used within MenuProvider')
  
return ctx
}

export const MenuProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [menuItems, setMenuItemsState] = useState<any[] | null>(null)
  const [searchText, setSearchText] = useState<string>('')

  const setMenuItems = (items: any[] | null) => {
    setMenuItemsState(items)
  }

  const clearMenuItems = () => {
    setMenuItemsState(null)
  }

  return (
    <MenuContext.Provider value={{ menuItems, setMenuItems, clearMenuItems, searchText, setSearchText }}>
      {children}
    </MenuContext.Provider>
  )
}

export default MenuContext

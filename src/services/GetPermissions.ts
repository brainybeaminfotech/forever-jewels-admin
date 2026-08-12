import { useEffect, useState } from "react";
import { GET_ACCESS_MENU_ITEMS } from "./AdminServices";
import { useMenu } from "src/context/MenuContext";
interface PermissionItem {
  nav_path: string;
  permission: string[];
}

const GetPermissions = (currentPath: string) => {
  const [permissions, setPermissions] = useState<string[] | undefined>(undefined);
  const { menuItems } = useMenu() as any

  const fetchRolesAndPermission = async () => {
    try {
      const normalizedCurrentPath = currentPath?.replace(/\/+$/, '').toLowerCase();
      const foundItem = menuItems?.find((item: PermissionItem) => {
        const normalizedNavPath = item?.nav_path?.replace(/\/+$/, '').toLowerCase();

        return normalizedNavPath === normalizedCurrentPath;
      });

      if (foundItem && foundItem.permission?.length > 0) {
        setPermissions(foundItem.permission);
      } else {
        setPermissions(undefined);
      }
    } catch (error) {
      setPermissions(undefined);
    }
  };



  useEffect(() => {
    if(currentPath && menuItems) {
    fetchRolesAndPermission();
    }
  }, [currentPath, menuItems]);

  return permissions;
};

export default GetPermissions;

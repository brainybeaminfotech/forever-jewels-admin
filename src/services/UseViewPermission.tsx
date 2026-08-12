import { useEffect, useState } from "react";
import { GET_ACCESS_MENU_ITEMS } from "./AdminServices";

interface ActionPermission {
    id_action: number
    name_action: string
}

interface MenuItem {
    nav_path: string
    permission: ActionPermission[]
}

interface ViewPermissions {
    isOrderView: boolean;
    isProductView: boolean;
}

const useViewPermissions = (): ViewPermissions => {
    const [viewPermissions, setViewPermissions] = useState<ViewPermissions>({
        isOrderView: false,
        isProductView: false,
    });


    useEffect(() => {
        let isMounted = true

        const fetchViewPermissions = async () => {
            try {
                const response = await GET_ACCESS_MENU_ITEMS()
                if (!isMounted) return

                const menuItems: MenuItem[] = Array.isArray(response.data) ? response.data : []
                const normalize = (path: string) => path?.replace(/\/+$/, "").toLowerCase()
                const hasViewPermission = (path: string) => {
                    const found = menuItems.find(item => normalize(item.nav_path) === normalize(path))
                    const permissions = found?.permission ?? []
                    return permissions.length === 0 || permissions.some(p => p.name_action?.toLowerCase() === "view")
                };

                setViewPermissions({
                    isOrderView: hasViewPermission("/orders/orders-list"),
                    isProductView: hasViewPermission("/product/all-products"),
                });
            } catch {
                if (isMounted) {
                    setViewPermissions({
                        isOrderView: false,
                        isProductView: false,
                    });
                }
            }

        }

        fetchViewPermissions()

        return () => {
            isMounted = false
        }
    }, [])


    return viewPermissions
}

export default useViewPermissions;

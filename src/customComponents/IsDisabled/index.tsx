import GetPermissions from "src/services/GetPermissions";
export const usePermissions = (currentPath: string) => {
  const permissions = GetPermissions(currentPath);
  const checkPermission = (action: string) =>
    Array.isArray(permissions) ? !permissions.some((perm: any) => perm.name_action === action) : false;

  return {
    isDisabledAdd: checkPermission("Add"),
    isDisabledEdit: checkPermission("Edit"),
    isDisabledView: checkPermission("View"),
    isDisabledDel: checkPermission('Delete')
  };
};

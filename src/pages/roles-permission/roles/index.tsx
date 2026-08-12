import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import CardHeader from '@mui/material/CardHeader'
import { Avatar, AvatarGroup, Box, Button, CardContent, Divider, Drawer, IconButton, Switch, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Tooltip, Typography } from '@mui/material'
import Link from 'next/link'
import { Icon } from '@iconify/react'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { useEffect, useRef, useState } from 'react'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import TccCheckBox from 'src/customComponents/Form-Elements/check-box'
import { GET_ALL_ROLES, GET_ALL_MENU_ITEMS, GET_ALL_ACTIONS, ADD_ROLE_CONFIGURATION, GET_ROLE_CONFIGURATION, UPDATE_ROLE_CONFIGRATION } from 'src/services/AppServices'
import { DEFAULT_STATUS_CODE_SUCCESS } from 'src/AppConstants'
import { toast } from 'react-hot-toast'
import { access } from 'fs'
import { IAction, IMenuItem, IRole, IRoleConfiguration, IRolePermissionAccess } from 'src/data/interface'
import { DateSchema } from 'yup'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import DeleteDataModel from 'src/customComponents/delete-model'
import TccSwitch from 'src/customComponents/Form-Elements/switch'
import EditStatusModel from 'src/customComponents/Edit-Role'
import { ACTIVE_DEACTIVATE_ROLE } from 'src/services/AdminServices'
import { usePermissions } from 'src/customComponents/IsDisabled'
import WebButton from 'src/componets/Button'
import React from 'react'
import { set } from 'nprogress'
import { ExpandLess, ExpandMore } from '@mui/icons-material'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import { Label12SemiBold } from 'src/componets/typography'
import { getSuperAdmin } from 'src/utils/helper'
import HelpButton from 'src/componets/HelpButton'
interface CardDataType {
  title: string
  avatars: string[]
  totalUsers: number
}
const cardData: CardDataType[] = [
  { totalUsers: 4, title: 'Administrator', avatars: ['https://bit.ly/dan-abramov', 'https://bit.ly/kent-c-dodds', 'https://bit.ly/ryan-florence', 'https://bit.ly/prosper-baba'] },
  { totalUsers: 7, title: 'Manager', avatars: ['https://bit.ly/dan-abramov', 'https://bit.ly/kent-c-dodds', 'https://bit.ly/ryan-florence', 'https://bit.ly/prosper-baba', 'https://bit.ly/code-beast', '2.png', '3.png'] },
  { totalUsers: 5, title: 'Users', avatars: ['https://bit.ly/dan-abramov', 'https://bit.ly/kent-c-dodds', 'https://bit.ly/ryan-florence', 'https://bit.ly/prosper-baba', 'https://bit.ly/code-beast'] },
  { totalUsers: 3, title: 'Support', avatars: ['https://bit.ly/dan-abramov', 'https://bit.ly/kent-c-dodds', 'https://bit.ly/ryan-florence'] },
  { totalUsers: 2, title: 'Restricted User', avatars: ['https://bit.ly/dan-abramov', 'https://bit.ly/kent-c-dodds'] }
]
const rolesArr: string[] = [
  'User Management',
  'Content Management',
  'Disputes Management',
  'Database Management',
  'Financial Management',
  'Reporting',
  'API Control',
  'Repository Management',
  'Payroll'
]
const avatars = ['https://bit.ly/dan-abramov', 'https://bit.ly/kent-c-dodds', 'https://bit.ly/ryan-florence', 'https://bit.ly/prosper-baba', 'https://bit.ly/code-beast']
const Roles = () => {


  // ---- Hook ----
  const isSuperAdmin = getSuperAdmin()
  const drawerContentRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false)
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [selectedCheckbox, setSelectedCheckbox] = useState<string[]>([])
  const [pendingSelectedCheckbox, setPendingSelectedCheckbox] = useState<string[]>([])
  const [isIndeterminateCheckbox, setIsIndeterminateCheckbox] = useState<boolean>(false)
  const [roleList, setRoleList] = useState<IRole[]>([]);
  const [menuItemList, setMenuItemList] = useState<IMenuItem[]>([]);
  const [actionList, setActionList] = useState<IAction[]>([]);
  const [roleName, setRoleName] = useState<string>("");
  const [isRNTouched, setIsRNTouched] = useState<boolean>(false);
  const [editRoleId, setEditRoleId] = useState<number>();
  const [isSuperAdminSwitch, setIsSuperAdminSwitch] = useState(false);
  const [isSubAdmin, setIsSubAdmin] = useState(false);
  const [originalMenuItemList, setOriginalMenuItemList] = useState<IMenuItem[]>([]);

  // added delete role id
  const [deleteRoleId, setDeleteRoleId] = useState<number>()
  const [showModel, setShowModel] = useState(false);
  const [activeUserCount, setActiveUserCount] = useState<number>()
  const [isActiveUser, setIsactiveUser] = useState<string>("")
  const [activeModelMsg, setActiveModelMsg] = useState<string>('')
  const [activateDeactivateId, setActivateDeactivateId] = useState<number>(0)
  const [isActiveRole, setIsActiveRole] = useState<string>("")
  const [isloader, setIsLoader] = useState(false)
  const [childID, setChildID] = useState(0)
  const [expandedChildIds, setExpandedChildIds] = useState<number[]>([]);
  const [expandedSuperParents, setExpandedSuperParents] = useState<any>([]);
  const [isSubChild, setIsSubChild] = useState(false)
  const [isSuperAdminAssistant, setIsSuperAdminAssistant] = useState(false)

  useEffect(() => {
    fetchData()
  }, []);

  const fetchData = async () => {
    try {
      const allPromise = Promise.all([GET_ALL_ROLES(), GET_ALL_MENU_ITEMS({sort_by:'sort_order',order_by:'ASC'}), GET_ALL_ACTIONS()])
      const values = await allPromise;
      for (const item of values) {
        if (item.code !== DEFAULT_STATUS_CODE_SUCCESS) {
          toast.error(item?.message);

          return;
        }
      }
      setRoleList(values[0].data);
      setMenuItemList(values[1].data);
      setOriginalMenuItemList(values[1].data); // Always update originalMenuItemList after fetch
      setActionList(values[2].data);
    } catch (e: any) {
      toast.error(e?.data?.message)
    }
  }
  const getAllRoles = async () => {
    try {
      const data = await GET_ALL_ROLES();
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        setRoleList(data.data);
      }
    } catch (e) { }
  }

  const saveRoleConfiguration = async () => {
  setIsLoader(true);
  try {
    if (!roleName) {
      if (drawerContentRef.current) {
        drawerContentRef.current.scrollTop = 0;
      }
      setIsRNTouched(true);
      return
    }
    // new changes from here if super admin is true then only pass its selected menu items not the others (menu not found error resolved)
    const rolePermissionAccessList: IRolePermissionAccess[] = [];
    let currentMenu = "";
    let actionList: number[] = [];

    let validMenuIds: number[] = [];
    if (isSuperAdminSwitch) {
      const superAdminMenu = originalMenuItemList?.find((item) => item?.name === "SUPER ADMIN");
      if (superAdminMenu) {
        validMenuIds.push(superAdminMenu.id);
        const getDescendantIds = (parentId: number): number[] => {
          const directChildren = originalMenuItemList?.filter((t) => t?.id_parent_menu === parentId)
          let allDescendants: number[] = directChildren?.map((t) => t?.id)
          directChildren?.forEach((child) => {
            allDescendants = [...allDescendants, ...getDescendantIds(child.id)]
          });
          return allDescendants
        };
        validMenuIds = [...validMenuIds, ...getDescendantIds(superAdminMenu.id)]
      }
    } else {
      // if not superadmin not true then remains as it is 
      validMenuIds = menuItemList?.map((item) => item.id)
    }

    const filteredCheckboxes = selectedCheckbox
      .filter((checkBox) => {
        const menuId = parseInt(checkBox.split('-')[0]);
        return validMenuIds?.includes(menuId)
      })
      .sort();

    for (const checkBox of filteredCheckboxes) {
      const menuAction = checkBox.split('-');
      if (currentMenu !== menuAction[0]) {
        if (actionList.length > 0) {
          rolePermissionAccessList?.push({
            id_menu_item: parseInt(currentMenu),
            access: actionList,
          });
        }
        actionList = [];
        currentMenu = menuAction[0];
        actionList.push(parseInt(menuAction[1]));
      } else {
        actionList.push(parseInt(menuAction[1]));
      }
    }
    if (actionList.length > 0) {
      rolePermissionAccessList.push({
        id_menu_item: parseInt(currentMenu),
        access: actionList,
      });
    }

    const payload: IRoleConfiguration = {
      role_name: roleName,
      role_permission_access: rolePermissionAccessList,
      is_super_admin: isSuperAdminSwitch,
      is_sub_admin: isSubAdmin,
    };

    if (editRoleId && dialogTitle === "Edit") {
      const data = await UPDATE_ROLE_CONFIGRATION(payload, editRoleId);
      if (data.code !== DEFAULT_STATUS_CODE_SUCCESS) {
        toast.error(data?.data?.data[0]?.msg)
      } else {
        toast.success(data?.message)
        handleClose()
        await fetchData()
      }
    } else {
      const data = await ADD_ROLE_CONFIGURATION(payload);
      if (data.code !== DEFAULT_STATUS_CODE_SUCCESS) {
        toast.error(data?.data?.data[0]?.msg)
      } else {
        toast.success(data?.message)
        handleClose()
        await fetchData()
      }
    }
  } catch (e: any) {
    toast.error(e?.data?.message)
  } finally {
    setIsLoader(false)
  }
};

  useEffect(() => {
    if (editRoleId) {
      fetchRoleConfiguration(editRoleId);
    }
  }, [editRoleId]);

  useEffect(() => {
    // Only set originalMenuItemList once, when menuItemList is first loaded
    if (menuItemList.length > 0 && originalMenuItemList.length === 0) {
      setOriginalMenuItemList(menuItemList);
    }
  }, [menuItemList]);

  // Handler For Super Admin Switch
  useEffect(() => {
    if (originalMenuItemList.length === 0) return;
    const superAdminId = originalMenuItemList.find((item: any) => item.name === "SUPER ADMIN")?.id;
    if (isSuperAdminSwitch) {
      // Only show SUPER ADMIN menu and its descendants
      let mergedSuperAdminMenus: any[] = [];
      const superAdminMenus = originalMenuItemList.filter((t) => t.id === superAdminId);
      if (superAdminMenus.length > 0) {
        mergedSuperAdminMenus = [...superAdminMenus];
        const superAdminMenus2 = originalMenuItemList.filter((t) => t.id_parent_menu === superAdminMenus[0].id);
        mergedSuperAdminMenus = [...mergedSuperAdminMenus, ...superAdminMenus2];
        if (superAdminMenus2.length > 0) {
          const superAdminMenus3 = originalMenuItemList.filter((t) => t.id_parent_menu === superAdminMenus2[0].id);
          mergedSuperAdminMenus = [...mergedSuperAdminMenus, ...superAdminMenus3];
        }
      }
      setMenuItemList(mergedSuperAdminMenus);
    } else {
      // Exclude SUPER ADMIN and all its descendants
      // Recursively collect all descendant ids
      const getDescendantIds = (parentId: number): number[] => {
        const directChildren = originalMenuItemList.filter((t) => t.id_parent_menu === parentId);
        let allDescendants: number[] = directChildren.map((t) => t.id);
        directChildren.forEach((child) => {
          allDescendants = [...allDescendants, ...getDescendantIds(child.id)];
        });

        return allDescendants;
      };
      let excludeIds: number[] = [];
      if (superAdminId) {
        excludeIds = [superAdminId, ...getDescendantIds(superAdminId)];
      }
      const nonSuperAdminMenus = originalMenuItemList.filter((t) => !excludeIds.includes(t.id));
      setMenuItemList(nonSuperAdminMenus);
    }
  }, [originalMenuItemList, isSuperAdminSwitch]);

  // Restore menuItemList when closing drawer or resetting role
  const handleClose = () => {
    setOpen(false)
    setSelectedCheckbox([])
    setIsIndeterminateCheckbox(false)
    setExpandedSuperParents([])
    setEditRoleId(undefined);
    setRoleName("");
    setIsRNTouched(false);
    if (drawerContentRef.current) {
      drawerContentRef.current.scrollTop = 0;
    }

    if (originalMenuItemList.length > 0) {
      setMenuItemList(originalMenuItemList);
    }
  }

  const fetchRoleConfiguration = async (id: number) => {
    try {
      const data = await GET_ROLE_CONFIGURATION(id);
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        const tempSelectedCheckBox: string[] = [];
        for (const item of data.data.role_permission_access) {
          for (const action of item.access) {
            tempSelectedCheckBox.push(`${item.id_menu_item}-${action}`)
          }
        }
        setPendingSelectedCheckbox(tempSelectedCheckBox);
      } else {
        toast.error(data?.message)
      }
    } catch (e) { }
  }

  // When menuItemList changes and there is a pending checkbox selection, set selectedCheckbox
  useEffect(() => {
    if (pendingSelectedCheckbox.length > 0 && menuItemList.length > 0) {
      // Only keep checkboxes for menu items that exist in menuItemList
      const validCheckboxes = pendingSelectedCheckbox.filter(cb => {
        const menuId = parseInt(cb.split('-')[0]);

        return menuItemList.some(mi => mi.id === menuId);
      });
      setSelectedCheckbox(validCheckboxes);
      setPendingSelectedCheckbox([]);
    }
  }, [menuItemList, pendingSelectedCheckbox]);

  const handleClickOpen = () => {
    setSelectedCheckbox([])
    setIsIndeterminateCheckbox(false)

    // setEditRoleId(undefined);
    setRoleName("");
    setOpen(!open);
    setIsRNTouched(false);
    if (drawerContentRef.current) {
      drawerContentRef.current.scrollTop = 0;
    }
  }
  const handleClickEditOpen = (id: number) => {
    setSelectedCheckbox([])
    setIsIndeterminateCheckbox(false)

    // setEditRoleId(undefined);
    fetchRoleConfiguration(id)
    setRoleName("");
    setOpen(!open);
    setIsRNTouched(false);
    if (drawerContentRef.current) {
      drawerContentRef.current.scrollTop = 0;
    }
  }

  const togglePermission = (id: string, childId: number) => {
    setChildID(childId);
    const moduleId = id.split('-')[0];
    const viewAction = actionList.find(action => action.action_name.toLowerCase() === 'view');
    const viewActionId = viewAction ? viewAction.id : null;
    const viewId = viewActionId ? `${moduleId}-${viewActionId}` : null;
    const isView = id === viewId;
    let newSelected = [...selectedCheckbox];

    if (isView && viewId) {
      if (selectedCheckbox.includes(viewId)) {
        newSelected = newSelected.filter((item) => !item.startsWith(`${moduleId}-`));
      } else {
        newSelected = newSelected.filter((item) => !item.startsWith(`${moduleId}-`));
        newSelected.push(viewId);
      }
    } else {
      if (selectedCheckbox.includes(id)) {
        newSelected = newSelected.filter((item) => item !== id);
      } else {
        newSelected.push(id);
      }
    }
    setSelectedCheckbox(newSelected);
  };
  const handleSelectAllCheckbox = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { checked } = event.target
    if (!checked) {
      setSelectedCheckbox([])
    } else {
      const newSelected: string[] = []
      menuItemList?.forEach(row => {
        const id = row.id.toString()
        actionList.forEach(action => {
          newSelected.push(`${id}-${action.id}`)
        })
      })
      setSelectedCheckbox(newSelected)
    }
  }
  useEffect(() => {
    if (selectedCheckbox.length > 0 && selectedCheckbox.length < menuItemList.length * actionList.length) {
      setIsIndeterminateCheckbox(true)
    } else {
      setIsIndeterminateCheckbox(false)
    }
  }, [selectedCheckbox, actionList, menuItemList])

  const router = useRouter()
  const currentpath = router.pathname
  const permissions = GetPermissions(currentpath)
  const { isDisabledAdd, isDisabledEdit, isDisabledView } = usePermissions(currentpath);
  const DeactivateRole = async (id: number, isActiveUser: string) => {
    const newStatus = isActiveUser === "1" ? "0" : "1";
    const payload = { is_active: newStatus };
    try {
      const response = await ACTIVE_DEACTIVATE_ROLE(payload, id);
      if (response.code === 200) {
        setShowModel(!showModel);
        setIsactiveUser(newStatus);

        // Update role list to reflect new status
        setRoleList((prevRoles) =>
          prevRoles.map((role) =>
            role.id === id ? { ...role, is_active: newStatus } : role
          )
        );
        toast.success(response?.message, { duration: 4000 });
      }
    } catch (e: any) {
      const errorMessage =
        e?.data?.message
      toast.error(errorMessage, { duration: 4000 });
    }
  };


  const handleToggle = (isRoleActive1: string, isActiveUser: number, role_name: string, ActivateDeactivateId1: number, isSuperAdmin: boolean, isSubAdmin: boolean) => {
    setActiveUserCount(isActiveUser)
    setRoleName(role_name)
    setIsActiveRole(isRoleActive1)
    setActivateDeactivateId(ActivateDeactivateId1)
    setActivateDeactivateId(ActivateDeactivateId1)
    setIsSuperAdminSwitch(isSuperAdmin);
    setIsSubAdmin(isSubAdmin);

    // alert("hello")
    setShowModel(!showModel)
    if (isRoleActive1 === "0") {
      setActiveModelMsg('Activate')
    }
    else {
      setActiveModelMsg('Deactivate')
    }
  }
  const [expandedParents, setExpandedParents] = useState<string[]>([]);
  const [childMenus, setChildMenus] = useState<IMenuItem[]>([]);
  const [newChildId, setNewChildId] = useState<any>([])

  const handleParentToggle = (parentId: string, item: any) => {
    const ChildID = menuItemList
      ?.filter(menu => menu.id_parent_menu === parseInt(parentId))
      .map(menu => menu.id);
    setNewChildId(ChildID)
    setExpandedParents(prev =>
      prev.includes(parentId) ? prev.filter(id => id !== parentId) : [...prev, parentId]
    );
    const childMenu = menuItemList.filter(menu => menu.id_parent_menu === parseInt(parentId));
    setChildMenus(childMenu)
  };

  useEffect(() => {
    const isChildMenu = menuItemList.some(menu => menu.id_parent_menu === childID);
    setIsSubChild(isChildMenu);
    if (isChildMenu) {
      const filteredSubChildMenus = menuItemList.filter(menu => menu.id_parent_menu === childID);
    }
  }, [childID]);

  const handleChildToggle = (childIds: number | number[]) => {
    const ids = Array.isArray(childIds) ? childIds : [childIds];
    setExpandedChildIds((prev: number[]) => {
      let newExpanded = [...prev];
      ids.forEach(childId => {
        const hasSub = menuItemList.some(menu => menu.id_parent_menu === Number(childId));
        if (!hasSub) return;
        if (newExpanded.includes(childId)) {
          newExpanded = newExpanded.filter(id => id !== childId);
        } else {
          newExpanded.push(childId);
        }
      });

      return newExpanded;
    });
  };

  const handleSuperParentToggle = (id: any) => {
    setExpandedSuperParents((prev: any) =>
      prev.includes(id) ? prev.filter((i: any) => i !== id) : [...prev, id]
    );
  };

  const renderCards = () =>
    roleList.map((item: any, index: number) => (
      <Grid item xs={12} sm={6} lg={4} key={index}>
        <Card
          sx={{
            position: 'relative',
            borderRadius: 4,
            boxShadow: 3,
            overflow: 'visible',
            background: 'linear-gradient(135deg, #f8fafc 0%, #ffffffff 100%)',
            minHeight: 180,
            p: 1.5
          }}
        >
          <CardContent sx={{ pb: '16px !important' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography
                  sx={{
                    color: 'text.secondary',
                    wordBreak: 'break-word',
                    whiteSpace: 'normal',
                    flexGrow: 1,
                    minWidth: 0,
                    fontSize: 15
                  }}
                >
                  {`${item.user_count} ${item.user_count > 1 ? 'Users' : 'User'} ${item.user_count > 1 ? 'are' : 'is'} associated with this role`}
                </Typography>
              </Box>
              <WebButton
                onClick={() => handleToggle(item.is_active, item.user_count, item.role_name, item.id, item.is_super_admin, item.is_sub_admin)}
                disabled={isDisabledEdit}
                disableRipple
                disableElevation
                sx={{
                  all: 'unset',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  ml: 4,
                  pr: 1,
                  flexShrink: 0,
                  '&:hover': {
                    backgroundColor: 'inherit',
                    boxShadow: 'none',
                  },
                }}
              >
                <TccSwitch color="success" checked={item.is_active !== '0'} />
              </WebButton>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mt: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', flexDirection: 'column' }}>
                <Typography sx={{ mb: 1, fontSize: '20px', fontWeight: 600, color: 'primary.main', letterSpacing: 0.2 }}>
                  {item.role_name}
                </Typography>
                <WebButton
                  fontColor='black'
                  disabled={isDisabledEdit}
                  sx={{
                    color: '#1976d2',
                    background: 'linear-gradient(90deg, #e3f2fd 0%, #fff 100%)',
                    borderRadius: 2,
                    fontWeight: 600,
                    fontSize: '15px',
                    px: 2.5,
                    py: 1,
                    boxShadow: '0 2px 8px 0 rgba(25, 118, 210, 0.08)',
                    border: '1px solid #90caf9',
                    textTransform: 'none',
                    transition: 'all 0.2s',
                    minWidth: 0,
                    '&:hover': {
                      background: 'linear-gradient(90deg, #bbdefb 0%, #e3f2fd 100%)',
                      color: '#1565c0',
                      boxShadow: '0 4px 16px 0 rgba(25, 118, 210, 0.12)',
                      border: '1px solid #64b5f6',
                    },
                  }}
                  href='/'
                  component={Link}
                  onClick={(e: any) => {
                    e.preventDefault();
                    setExpandedSuperParents([]);
                    setExpandedChildIds([]);
                    handleClickEditOpen(item.id);
                    setEditRoleId(item.id);
                    setRoleName(item.role_name);
                    setIsSuperAdminSwitch(item.is_super_admin);
                    setIsSubAdmin(item.is_sub_admin);
                    setSelectedCheckbox([]);
                    setDialogTitle('Edit');
                  }}
                >
                  Edit Role
                </WebButton>
              </Box>
            </Box>
            <Box sx={{ display: "flex", mt: 4 }}>
              {item.is_super_admin && (
                <Box sx={{
                  px: 1.5, py: 0.5, borderRadius: 2, fontSize: 12, fontWeight: 600,
                  color: '#fff', background: 'linear-gradient(90deg, #0ea5e9 0%, #2563eb 100%)',
                  mr: 1, letterSpacing: 0.5
                }}>
                  Super Admin
                </Box>
              )}
              {item.is_sub_admin && (
                <Box sx={{
                  px: 1.5, py: 0.5, borderRadius: 2, fontSize: 12, fontWeight: 600,
                  color: '#fff', background: 'linear-gradient(90deg, #f59e42 0%, #fbbf24 100%)',
                  mr: 1, letterSpacing: 0.5
                }}>
                  Sub Admin
                </Box>
              )}
            </Box>
          </CardContent>
        </Card>
      </Grid>
    ));

  return (
    <>
      <Card sx={{ mb: 4 }}>
        <CardHeader title='Roles' action={<HelpButton href="https://tcc-web-document.vercel.app/docs/roles-permission/roles" />} />
      </Card>
      <Grid container spacing={6} className='match-height'>
        <Grid item xs={12} sm={6} lg={4}>
          <Card
            sx={{
              display: 'flex',
              alignItems: 'stretch',
              minHeight: 160,
              borderRadius: 3,
              boxShadow: '0 2px 12px 0 rgba(60,72,100,0.08)',
              borderLeft: '6px solid #1976d2',
              background: 'linear-gradient(90deg, #f5faff 60%, #fff 100%)',
              mb: 2,
              p: 0
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: 140,
                background: 'transparent',
                borderTopLeftRadius: 12,
                borderBottomLeftRadius: 12,
                py: 2,
                pl: 2
              }}
            >
              <img height={90} alt='add-role' src='/images/pages/add-new-role-illustration.png' style={{ filter: 'drop-shadow(0 2px 8px rgba(25, 118, 210, 0.10))' }} />
            </Box>
            <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', pr: 3, pl: 2 }}>
              <Typography variant='h6' sx={{ fontWeight: 700, color: '#1976d2', mb: 1 }}>
                Add New Role
              </Typography>
              <Typography sx={{ color: 'text.secondary', mb: 2 }}>
                Add a new role if it doesn't exist in the system.
              </Typography>
              <WebButton
                variant='contained'
                disabled={isDisabledAdd}
                sx={{ width: 'fit-content', fontWeight: 600, fontSize: '1rem', borderRadius: 2, boxShadow: 'none', textTransform: 'none' }}
                onClick={() => {
                  handleClickOpen()
                  setEditRoleId(undefined);
                  setRoleName("");
                  setSelectedCheckbox([]);
                  setDialogTitle('Add')
                  setExpandedSuperParents([]);
                  setExpandedChildIds([]);
                  setIsSuperAdminSwitch(false)
                  setIsSubAdmin(false)
                }}
              >
                + Add Role
              </WebButton>
            </Box>
          </Card>
        </Grid>
        {renderCards()}
      </Grid>
      <Drawer
        open={open}
        anchor='right'
        variant='temporary'
        onClose={handleClickOpen}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 800, sm: 800 } } }}
      >
        <DrawerHeader
          title={`${dialogTitle} Role`}
          onClick={handleClickOpen}
        />
        <Box ref={drawerContentRef} sx={{ p: theme => theme.spacing(0, 6, 6), overflowY: 'auto', maxHeight: '100vh' }}>
          <Box
            sx={{
              py: 2,
              position: 'sticky',
              top: 0,
              backgroundColor: theme => theme.palette.background.paper,
              zIndex: 1
            }}
          >
            <TccInput
              fullWidth
              label='Role Name'
              value={roleName}
              onChange={(event: any) => {
                setRoleName(event.target.value)
                setIsRNTouched(true)
              }}
            />
            {isRNTouched && !roleName && (
              <Typography variant='body2' sx={{ color: 'red', mt: 1 }}>
                Role name is required
              </Typography>
            )}
            {isSuperAdmin && <Box sx={{ display: 'flex', gap: 4, mb: 2 }}>
              <Box display="flex" alignItems="center" gap={1}>
                <Typography variant="body1">Super Admin</Typography>
                <Switch checked={isSuperAdminSwitch} onChange={e => setIsSuperAdminSwitch(e.target.checked)} />
              </Box>
              <Box display="flex" alignItems="center" gap={1}>
                <Typography variant="body1">Sub admin</Typography>
                <Switch checked={isSubAdmin} onChange={e => setIsSubAdmin(e.target.checked)} />
              </Box>
            </Box>}
          </Box>
          {isSuperAdmin && <Divider sx={{ mb: 2 }} />}
          <Typography variant='h6'>Role & Permissions</Typography>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
              px: 2,
              py: 1.5,
              borderBottom: theme => `1px solid ${theme.palette.divider}`
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                fontSize: '0.875rem',
                whiteSpace: 'nowrap',
                textTransform: 'capitalize',
                color: theme => theme.palette.text.primary,
                fontWeight: 500,
              }}
            >
              Administrator Access
              <Tooltip title='Grants complete access to all system features and settings' placement='top'>
                <Box sx={{ ml: 1, display: 'flex' }}>
                  <Icon icon='tabler:info-circle' fontSize='1.25rem' />
                </Box>
              </Tooltip>
            </Box>
            <TccCheckBox
              label='Select All'
              sx={{ '& .MuiTypography-root': { textTransform: 'capitalize' } }}
              size='small'
              onChange={handleSelectAllCheckbox}
              indeterminate={isIndeterminateCheckbox}
              checked={selectedCheckbox.length === menuItemList.length * actionList.length}
            />
          </Box>
          <TableContainer>
            <Table size='small'>
              <TableBody>
                {menuItemList.map((item) => {
                  const id = item.id.toString();
                  const isParent = item.id_parent_menu === null && (item.nav_path === null || item.nav_path === '/dashboard');
                  if (!isParent) return null;
                  const isExpanded = expandedSuperParents.includes(id);

                  // Dynamic Condition based on action list
                  const viewAction = actionList.find(action => action.action_name.toLowerCase() === 'view');
                  const viewActionId = viewAction ? viewAction.id : null;

                  // Removed -6 with id replace with actual id >>
                  const parentViewKey: any = viewActionId ? `${id}-${viewActionId}` : null;

                  // Add this function before the TableBody JSX for fixing nested levels it can be accessed by all levels
                  const selectAllDescendantViews = (parentId: number, updatedSelections: string[]) => {
                    menuItemList
                      .filter(child => child.id_parent_menu === parentId)
                      .forEach(child => {
                        const childViewKey = viewActionId ? `${child.id}-${viewActionId}` : null;
                        if (childViewKey && !updatedSelections.includes(childViewKey)) {
                          updatedSelections.push(childViewKey);
                        }
                        const subChildren = menuItemList.filter(sub => sub.id_parent_menu === child.id);
                        if (subChildren.length === 0) {
                          actionList.forEach(action => {
                            const childActionKey = `${child.id}-${action.id}`;
                            if (!updatedSelections.includes(childActionKey)) {
                              updatedSelections.push(childActionKey);
                            }
                          });
                        } else {
                          selectAllDescendantViews(child.id, updatedSelections);
                        }
                      });
                  };

                  return (
                    <React.Fragment key={id}>
                      {/* Parent Row */}
                      <TableRow
                        sx={{
                          backgroundColor: theme => (isExpanded ? theme.palette.action.hover : 'inherit'),
                          '&:hover': { backgroundColor: theme => theme.palette.action.hover },
                          '& .MuiTableCell-root': {
                            borderBottom: theme => `1px solid ${theme.palette.divider}`,
                            pl: 3,
                            py: 1.5,
                          },
                        }}
                      >
                        <TableCell colSpan={actionList.length + 1}>
                          <Box display="flex" alignItems="center" justifyContent="space-between" gap={2}>
                            <TccCheckBox
                              label={<span style={{ fontWeight: 600, fontSize: '1rem' }}>{item.name}</span>}
                              checked={parentViewKey ? selectedCheckbox.includes(parentViewKey) : false}
                              onChange={() => {
                                const isChecked = parentViewKey ? selectedCheckbox.includes(parentViewKey) : false;
                                let updatedSelections = [...selectedCheckbox];
                                if (isChecked) {
                                  // Uncheck logic remains unchanged
                                  updatedSelections = updatedSelections.filter(k => !k.startsWith(`${id}-`));
                                  menuItemList
                                    .filter(child => child.id_parent_menu === item.id)
                                    .forEach(child => {
                                      updatedSelections = updatedSelections.filter(k => !k.startsWith(`${child.id}-`));
                                      menuItemList
                                        .filter(subChild => subChild.id_parent_menu === child.id)
                                        .forEach(subChild => {
                                          updatedSelections = updatedSelections.filter(k => !k.startsWith(`${subChild.id}-`));
                                          menuItemList
                                            .filter(finalChild => finalChild.id_parent_menu === subChild.id)
                                            .forEach(finalChild => {
                                              updatedSelections = updatedSelections.filter(k => !k.startsWith(`${finalChild.id}-`));
                                              menuItemList
                                                .filter(subFinalChild => subFinalChild.id_parent_menu === finalChild.id)
                                                .forEach(subFinalChild => {
                                                  updatedSelections = updatedSelections.filter(k => !k.startsWith(`${subFinalChild.id}-`));
                                                });
                                            });
                                        });
                                    });
                                } else {
                                  // Check logic: Select "View" for all descendants recursively
                                  if (parentViewKey && !updatedSelections.includes(parentViewKey)) {
                                    updatedSelections.push(parentViewKey);
                                  }
                                  selectAllDescendantViews(item.id, updatedSelections);
                                }
                                setSelectedCheckbox(updatedSelections);
                              }}
                            />
                            <IconButton
                              size="small"
                              onClick={() => {
                                const newExpanded = expandedSuperParents.includes(id)
                                  ? expandedSuperParents.filter((parentId: any) => parentId !== id)
                                  : [...expandedSuperParents, id];
                                setExpandedSuperParents(newExpanded);

                                if (!expandedSuperParents.includes(id)) {
                                  const updatedSelections = [...selectedCheckbox];
                                  menuItemList
                                    .filter(child => child.id_parent_menu === parseInt(id))
                                    .forEach(child => {
                                      const childId = child.id.toString();
                                      const childViewKey: any = viewActionId ? `${childId}-${viewActionId}` : null;
                                      const subChildren = menuItemList.filter(sub => sub.id_parent_menu === child.id);
                                      const isViewSelected = selectedCheckbox.includes(childViewKey) || subChildren.some(sub => selectedCheckbox.includes(viewActionId ? `${sub.id}-${viewActionId}` : ''));
                                      if (isViewSelected && !updatedSelections.includes(childViewKey)) {
                                        updatedSelections.push(childViewKey);
                                      }
                                      if (subChildren.length > 0) {
                                        subChildren.forEach(subChild => {
                                          const subChildId = subChild.id.toString();
                                          const subViewKey: any = viewActionId ? `${subChildId}-${viewActionId}` : null;
                                          const finalChildren = menuItemList.filter(final => final.id_parent_menu === subChild.id);
                                          const isSubViewSelected = selectedCheckbox.includes(subViewKey) || finalChildren.some(final => selectedCheckbox.includes(viewActionId ? `${final.id}-${viewActionId}` : ''));
                                          if (isSubViewSelected && !updatedSelections.includes(subViewKey)) {
                                            updatedSelections.push(subViewKey);
                                          }
                                          if (finalChildren.length > 0) {
                                            finalChildren.forEach(finalChild => {
                                              const finalChildId = finalChild.id.toString();
                                              const finalViewKey: any = viewActionId ? `${finalChildId}-${viewActionId}` : null;
                                              const subFinalChildren = menuItemList.filter(subFinal => subFinal.id_parent_menu === finalChild.id);
                                              const isFinalViewSelected = selectedCheckbox.includes(finalViewKey) || subFinalChildren.some(subFinal => selectedCheckbox.includes(viewActionId ? `${subFinal.id}-${viewActionId}` : ''));
                                              if (isFinalViewSelected && !updatedSelections.includes(finalViewKey)) {
                                                updatedSelections.push(finalViewKey);
                                              }
                                              if (subFinalChildren.length > 0) {
                                                subFinalChildren.forEach(subFinalChild => {
                                                  const subFinalChildId = subFinalChild.id.toString();
                                                  const subFinalViewKey: any = viewActionId ? `${subFinalChildId}-${viewActionId}` : null;
                                                  if (selectedCheckbox.includes(subFinalViewKey) && !updatedSelections.includes(subFinalViewKey)) {
                                                    updatedSelections.push(subFinalViewKey);
                                                  }
                                                });
                                              }
                                            });
                                          }
                                        });
                                      }
                                    });
                                  setSelectedCheckbox(updatedSelections);
                                }
                              }}
                              aria-label={isExpanded ? "Collapse" : "Expand"}
                            >
                              {isExpanded ? <ExpandLess /> : <ExpandMore />}
                            </IconButton>
                          </Box>
                        </TableCell>
                      </TableRow>
                      {/* Children Rows */}
                      {isExpanded &&
                        menuItemList
                          .filter(child => child.id_parent_menu === parseInt(id))
                          .map((child, childIndex) => {
                            const childId = child.id.toString();
                            const subChildren = menuItemList.filter(sub => sub.id_parent_menu === child.id);
                            const isFirstChild = childIndex === 0;
                            const childViewKey: any = viewActionId ? `${childId}-${viewActionId}` : null;
                            const isViewSelected =
                              selectedCheckbox.includes(childViewKey) ||
                              subChildren.some(sub => selectedCheckbox.includes(viewActionId ? `${sub.id}-${viewActionId}` : ''));
                            const hasSubChildren = subChildren.length > 0;
                            const isChildExpanded = expandedChildIds.includes(parseInt(childId));

                            return (
                              <React.Fragment key={childId}>
                                {/* Child with Subchildren: Show View + Expand */}
                                {hasSubChildren ? (
                                  <>
                                    <TableRow
                                      sx={{
                                        '& .MuiTableCell-root': {
                                          borderBottom: theme => `1px solid ${theme.palette.divider}`,
                                          borderTop: isFirstChild ? theme => `1px solid ${theme.palette.divider}` : 'none',
                                          py: 1.2,
                                        },
                                        backgroundColor: theme => theme.palette.background.default,
                                      }}
                                    >
                                      <TableCell colSpan={actionList.length + 1} sx={{ pl: 6 }}>
                                        <Box
                                          display="flex"
                                          alignItems="center"
                                          justifyContent="space-between"
                                          gap={2}
                                        >
                                          <span style={{ fontWeight: 500 }}>{child.name}</span>
                                          <Box display="flex" alignItems="center" gap={1}>
                                            <TccCheckBox
                                              label="View"
                                              size="small"
                                              checked={childViewKey ? selectedCheckbox.includes(childViewKey) : false}
                                              onChange={() => {
                                                const isChecked = selectedCheckbox.includes(childViewKey);
                                                let updatedSelections = [...selectedCheckbox];
                                                const parent = menuItemList.find(p => p.id === child.id_parent_menu);
                                                const parentViewKey = parent && viewActionId ? `${parent.id}-${viewActionId}` : null;
                                                if (isChecked) {
                                                  // Uncheck logic remains unchanged
                                                  updatedSelections = updatedSelections.filter(k => !k.startsWith(`${childId}-`));
                                                  subChildren.forEach(sub => {
                                                    updatedSelections = updatedSelections.filter(k => !k.startsWith(`${sub.id}-`));
                                                    menuItemList
                                                      .filter(finalChild => finalChild.id_parent_menu === sub.id)
                                                      .forEach(finalChild => {
                                                        updatedSelections = updatedSelections.filter(k => !k.startsWith(`${finalChild.id}-`));
                                                        menuItemList
                                                          .filter(subFinalChild => subFinalChild.id_parent_menu === finalChild.id)
                                                          .forEach(subFinalChild => {
                                                            updatedSelections = updatedSelections.filter(k => !k.startsWith(`${subFinalChild.id}-`));
                                                          });
                                                      });
                                                  });
                                                  if (parentViewKey) {
                                                    const siblings = menuItemList.filter(sib => sib.id_parent_menu === child.id_parent_menu && sib.id !== child.id);
                                                    const hasSiblingView = siblings.some(sib => selectedCheckbox.includes(viewActionId ? `${sib.id}-${viewActionId}` : '') || menuItemList.some(sub => sub.id_parent_menu === sib.id && selectedCheckbox.includes(viewActionId ? `${sub.id}-${viewActionId}` : '')));
                                                    if (!hasSiblingView) {
                                                      updatedSelections = updatedSelections.filter(k => k !== parentViewKey);
                                                    }
                                                  }
                                                } else {
                                                  // Check logic: Select "View" for all descendants recursively
                                                  if (childViewKey && !updatedSelections.includes(childViewKey)) {
                                                    updatedSelections.push(childViewKey);
                                                  }
                                                  if (parentViewKey && !updatedSelections.includes(parentViewKey)) {
                                                    updatedSelections.push(parentViewKey);
                                                  }
                                                  selectAllDescendantViews(parseInt(childId), updatedSelections);
                                                }
                                                setSelectedCheckbox(updatedSelections);
                                              }}
                                            />
                                            <IconButton
                                              size="small"
                                              onClick={() => {
                                                const newExpanded = expandedChildIds.includes(parseInt(childId))
                                                  ? expandedChildIds.filter(id => id !== parseInt(childId))
                                                  : [...expandedChildIds, parseInt(childId)];
                                                setExpandedChildIds(newExpanded);

                                                if (!expandedChildIds.includes(parseInt(childId))) {
                                                  const updatedSelections = [...selectedCheckbox];
                                                  subChildren.forEach(subChild => {
                                                    const subChildId = subChild.id.toString();
                                                    const subViewKey: any = viewActionId ? `${subChildId}-${viewActionId}` : null;
                                                    const finalChildren = menuItemList.filter(final => final.id_parent_menu === subChild.id);
                                                    const isSubViewSelected = selectedCheckbox.includes(subViewKey) || finalChildren.some(final => selectedCheckbox.includes(viewActionId ? `${final.id}-${viewActionId}` : ''));
                                                    if (isSubViewSelected && !updatedSelections.includes(subViewKey)) {
                                                      updatedSelections.push(subViewKey);
                                                    }
                                                    if (finalChildren.length > 0) {
                                                      finalChildren.forEach(finalChild => {
                                                        const finalChildId = finalChild.id.toString();
                                                        const finalViewKey: any = viewActionId ? `${finalChildId}-${viewActionId}` : null;
                                                        const subFinalChildren = menuItemList.filter(subFinal => subFinal.id_parent_menu === finalChild.id);
                                                        const isFinalViewSelected = selectedCheckbox.includes(finalViewKey) || subFinalChildren.some(subFinal => selectedCheckbox.includes(viewActionId ? `${subFinal.id}-${viewActionId}` : ''));
                                                        if (isFinalViewSelected && !updatedSelections.includes(finalViewKey)) {
                                                          updatedSelections.push(finalViewKey);
                                                        }
                                                        if (subFinalChildren.length > 0) {
                                                          subFinalChildren.forEach(subFinalChild => {
                                                            const subFinalChildId = subFinalChild.id.toString();
                                                            const subFinalViewKey: any = viewActionId ? `${subFinalChildId}-${viewActionId}` : null;
                                                            if (selectedCheckbox.includes(subFinalViewKey) && !updatedSelections.includes(subFinalViewKey)) {
                                                              updatedSelections.push(subFinalViewKey);
                                                            }
                                                          });
                                                        }
                                                      });
                                                    }
                                                  });
                                                  setSelectedCheckbox(updatedSelections);
                                                }
                                              }}
                                            >
                                              {isChildExpanded ? <ExpandLess /> : <ExpandMore />}
                                            </IconButton>
                                          </Box>
                                        </Box>
                                      </TableCell>
                                    </TableRow>
                                    {/* Subchildren View + Actions */}
                                    {isChildExpanded &&
                                      subChildren.map((subChild, subIndex) => {
                                        const subChildId = subChild.id.toString();
                                        const isSubFirst = subIndex === 0;
                                        const finalChildren = menuItemList.filter(final => final.id_parent_menu === subChild.id);
                                        const hasFinalChildren = finalChildren.length > 0;
                                        const isSubChildExpanded = expandedChildIds.includes(parseInt(subChildId));
                                        const subViewKey = viewActionId ? `${subChildId}-${viewActionId}` : null;

                                        return (
                                          <React.Fragment key={subChildId}>
                                            {/* Subchild with Final Children: Show View + Expand */}
                                            {hasFinalChildren ? (
                                              <>
                                                <TableRow
                                                  sx={{
                                                    '& .MuiTableCell-root': {
                                                      borderBottom: theme => `1px solid ${theme.palette.divider}`,
                                                      borderTop: isSubFirst ? theme => `1px solid ${theme.palette.divider}` : 'none',
                                                      py: 1.2,
                                                    },
                                                    backgroundColor: theme => theme.palette.background.default,
                                                  }}
                                                >
                                                  <TableCell colSpan={actionList.length + 1} sx={{ pl: 9 }}>
                                                    <Box
                                                      display="flex"
                                                      alignItems="center"
                                                      justifyContent="space-between"
                                                      gap={2}
                                                    >
                                                      <span style={{ fontWeight: 500 }}>{subChild.name}</span>
                                                      <Box display="flex" alignItems="center" gap={1}>
                                                        <TccCheckBox
                                                          label="View"
                                                          size="small"
                                                          checked={subViewKey ? selectedCheckbox.includes(subViewKey) : false}
                                                          onChange={() => {
                                                            let updatedSelections = [...selectedCheckbox];
                                                            const parent = menuItemList.find(p => p.id === subChild.id_parent_menu);
                                                            const parentViewKey = parent && viewActionId ? `${parent.id}-${viewActionId}` : null;
                                                            const grandparent = parent ? menuItemList.find(gp => gp.id === parent.id_parent_menu) : null;
                                                            const grandparentViewKey = grandparent && viewActionId ? `${grandparent.id}-${viewActionId}` : null;

                                                            if (subViewKey && selectedCheckbox.includes(subViewKey)) {
                                                              // Uncheck View and all actions for this subchild and its descendants
                                                              updatedSelections = updatedSelections.filter(k => !k.startsWith(`${subChildId}-`));
                                                              finalChildren.forEach(final => {
                                                                updatedSelections = updatedSelections.filter(k => !k.startsWith(`${final.id}-`));
                                                                menuItemList
                                                                  .filter(subFinalChild => subFinalChild.id_parent_menu === final.id)
                                                                  .forEach(subFinalChild => {
                                                                    updatedSelections = updatedSelections.filter(k => !k.startsWith(`${subFinalChild.id}-`));
                                                                  });
                                                              });

                                                              // Remove parent view if no other siblings have view selected
                                                              if (parentViewKey) {
                                                                const siblings = menuItemList.filter(sib => sib.id_parent_menu === subChild.id_parent_menu && sib.id !== subChild.id);
                                                                const hasSiblingView = siblings.some(sib => selectedCheckbox.includes(viewActionId ? `${sib.id}-${viewActionId}` : '') || menuItemList.some(final => final.id_parent_menu === sib.id && selectedCheckbox.includes(viewActionId ? `${final.id}-${viewActionId}` : '')));
                                                                if (!hasSiblingView) {
                                                                  updatedSelections = updatedSelections.filter(k => k !== parentViewKey);
                                                                }
                                                              }

                                                              // Remove grandparent view if no other siblings have view selected
                                                              if (grandparentViewKey) {
                                                                const grandSiblings = menuItemList.filter(gsib => gsib.id_parent_menu === grandparent?.id_parent_menu && gsib.id !== parent?.id);
                                                                const hasGrandSiblingView = grandSiblings.some(gsib => selectedCheckbox.includes(viewActionId ? `${gsib.id}-${viewActionId}` : '') || menuItemList.some(sub => sub.id_parent_menu === gsib.id && selectedCheckbox.includes(viewActionId ? `${sub.id}-${viewActionId}` : '')));
                                                                if (!hasGrandSiblingView) {
                                                                  updatedSelections = updatedSelections.filter(k => k !== grandparentViewKey);
                                                                }
                                                              }
                                                            } else {
                                                              // Check: Select "View" for subchild and all descendants
                                                              if (subViewKey && !updatedSelections.includes(subViewKey)) {
                                                                updatedSelections.push(subViewKey);
                                                              }
                                                              if (parentViewKey && !updatedSelections.includes(parentViewKey)) {
                                                                updatedSelections.push(parentViewKey);
                                                              }
                                                              if (grandparentViewKey && !updatedSelections.includes(grandparentViewKey)) {
                                                                updatedSelections.push(grandparentViewKey);
                                                              }
                                                              selectAllDescendantViews(parseInt(subChildId), updatedSelections);
                                                            }
                                                            setSelectedCheckbox(updatedSelections);
                                                          }}
                                                        />
                                                        <IconButton
                                                          size="small"
                                                          onClick={() => {
                                                            const newExpanded = expandedChildIds.includes(parseInt(subChildId))
                                                              ? expandedChildIds.filter(id => id !== parseInt(subChildId))
                                                              : [...expandedChildIds, parseInt(subChildId)];
                                                            setExpandedChildIds(newExpanded);
                                                            if (!expandedChildIds.includes(parseInt(subChildId))) {
                                                              const updatedSelections = [...selectedCheckbox];
                                                              finalChildren.forEach(finalChild => {
                                                                const finalChildId = finalChild.id.toString();
                                                                const finalViewKey = viewActionId ? `${finalChildId}-${viewActionId}` : null;
                                                                const subFinalChildren = menuItemList.filter(subFinal => subFinal.id_parent_menu === finalChild.id);
                                                                const isFinalViewSelected = finalViewKey && (selectedCheckbox.includes(finalViewKey) || subFinalChildren.some(subFinal => selectedCheckbox.includes(viewActionId ? `${subFinal.id}-${viewActionId}` : '')));
                                                                if (isFinalViewSelected && finalViewKey && !updatedSelections.includes(finalViewKey)) {
                                                                  updatedSelections.push(finalViewKey);
                                                                }
                                                                if (subFinalChildren.length > 0) {
                                                                  subFinalChildren.forEach(subFinalChild => {
                                                                    const subFinalChildId = subFinalChild.id.toString();
                                                                    const subFinalViewKey = viewActionId ? `${subFinalChildId}-${viewActionId}` : null;
                                                                    if (subFinalViewKey && selectedCheckbox.includes(subFinalViewKey) && !updatedSelections.includes(subFinalViewKey)) {
                                                                      updatedSelections.push(subFinalViewKey);
                                                                    }
                                                                  });
                                                                }
                                                              });
                                                              setSelectedCheckbox(updatedSelections);
                                                            }
                                                          }}
                                                        >

                                                          {isSubChildExpanded ? <ExpandLess /> : <ExpandMore />}
                                                        </IconButton>
                                                      </Box>
                                                    </Box>
                                                  </TableCell>
                                                </TableRow>
                                                {/* Final Children View + Actions */}
                                                {isSubChildExpanded &&
                                                  finalChildren.map((finalChild, finalIndex) => {
                                                    const finalChildId = finalChild.id.toString();
                                                    const isFinalFirst = finalIndex === 0;
                                                    const subFinalChildren = menuItemList.filter(subFinal => subFinal.id_parent_menu === finalChild.id);
                                                    const hasSubFinalChildren = subFinalChildren.length > 0;
                                                    const isFinalChildExpanded = expandedChildIds.includes(parseInt(finalChildId));
                                                    const finalViewKey = viewActionId ? `${finalChildId}-${viewActionId}` : null;

                                                    return (
                                                      <React.Fragment key={finalChildId}>
                                                        {/* Final Child with SubFinal Children: Show View + Expand */}
                                                        {hasSubFinalChildren ? (
                                                          <>
                                                            <TableRow
                                                              sx={{
                                                                '& .MuiTableCell-root': {
                                                                  borderBottom: theme => `1px solid ${theme.palette.divider}`,
                                                                  borderTop: isFinalFirst ? theme => `1px solid ${theme.palette.divider}` : 'none',
                                                                  py: 1.2,
                                                                },
                                                                backgroundColor: theme => theme.palette.background.default,
                                                              }}
                                                            >
                                                              <TableCell colSpan={actionList.length + 1} sx={{ pl: 12 }}>
                                                                <Box
                                                                  display="flex"
                                                                  alignItems="center"
                                                                  justifyContent="space-between"
                                                                  gap={2}
                                                                >
                                                                  <span style={{ fontWeight: 500 }}>{finalChild.name}</span>
                                                                  <Box display="flex" alignItems="center" gap={1}>
                                                                    <TccCheckBox
                                                                      label="View"
                                                                      size="small"
                                                                      checked={finalViewKey ? selectedCheckbox.includes(finalViewKey) : false}
                                                                      onChange={() => {
                                                                        let updatedSelections = [...selectedCheckbox];

                                                                        const parent = menuItemList.find(p => p.id === finalChild.id_parent_menu);
                                                                        const parentViewKey = parent && viewActionId ? `${parent.id}-${viewActionId}` : null;
                                                                        const grandparent = parent ? menuItemList.find(gp => gp.id === parent.id_parent_menu) : null;
                                                                        const grandparentViewKey = grandparent && viewActionId ? `${grandparent.id}-${viewActionId}` : null;
                                                                        const greatGrandparent = grandparent ? menuItemList.find(ggp => ggp.id === grandparent.id_parent_menu) : null;
                                                                        const greatGrandparentViewKey = greatGrandparent && viewActionId ? `${greatGrandparent.id}-${viewActionId}` : null;

                                                                        if (finalViewKey && selectedCheckbox.includes(finalViewKey)) {
                                                                          // Uncheck View and all actions for this finalChild and its descendants
                                                                          updatedSelections = updatedSelections.filter(k => !k.startsWith(`${finalChildId}-`));
                                                                          subFinalChildren.forEach(subFinal => {
                                                                            updatedSelections = updatedSelections.filter(k => !k.startsWith(`${subFinal.id}-`));
                                                                          });

                                                                          // Remove ancestor views
                                                                          if (parentViewKey) {
                                                                            const siblings = menuItemList.filter(sib => sib.id_parent_menu === finalChild.id_parent_menu && sib.id !== finalChild.id);
                                                                            const hasSiblingView = siblings.some(sib => selectedCheckbox.includes(viewActionId ? `${sib.id}-${viewActionId}` : '') || menuItemList.some(subFinal => subFinal.id_parent_menu === sib.id && selectedCheckbox.includes(viewActionId ? `${subFinal.id}-${viewActionId}` : '')));
                                                                            if (!hasSiblingView) {
                                                                              updatedSelections = updatedSelections.filter(k => k !== parentViewKey);
                                                                            }
                                                                          }
                                                                          if (grandparentViewKey) {
                                                                            const grandSiblings = menuItemList.filter(gsib => gsib.id_parent_menu === grandparent?.id_parent_menu && gsib.id !== parent?.id);
                                                                            const hasGrandSiblingView = grandSiblings?.some(gsib => selectedCheckbox.includes(viewActionId ? `${gsib.id}-${viewActionId}` : '') || menuItemList.some(sub => sub.id_parent_menu === gsib.id && selectedCheckbox.includes(viewActionId ? `${sub.id}-${viewActionId}` : '')));
                                                                            if (!hasGrandSiblingView) {
                                                                              updatedSelections = updatedSelections.filter(k => k !== grandparentViewKey);
                                                                            }
                                                                          }
                                                                          if (greatGrandparentViewKey) {
                                                                            const greatGrandSiblings = menuItemList.filter(ggsib => ggsib.id_parent_menu === greatGrandparent?.id_parent_menu && ggsib.id !== grandparent?.id);
                                                                            const hasGreatGrandSiblingView = greatGrandSiblings?.some(ggsib => selectedCheckbox.includes(viewActionId ? `${ggsib.id}-${viewActionId}` : '') || menuItemList.some(sub => sub.id_parent_menu === ggsib.id && selectedCheckbox.includes(viewActionId ? `${sub.id}-${viewActionId}` : '')));
                                                                            if (!hasGreatGrandSiblingView) {
                                                                              updatedSelections = updatedSelections.filter(k => k !== greatGrandparentViewKey);
                                                                            }
                                                                          }
                                                                        } else {
                                                                          if (finalViewKey && !updatedSelections.includes(finalViewKey)) {
                                                                            updatedSelections.push(finalViewKey);
                                                                          }
                                                                          if (parentViewKey && !updatedSelections.includes(parentViewKey)) {
                                                                            updatedSelections.push(parentViewKey);
                                                                          }
                                                                          if (grandparentViewKey && !updatedSelections.includes(grandparentViewKey)) {
                                                                            updatedSelections.push(grandparentViewKey);
                                                                          }
                                                                          if (greatGrandparentViewKey && !updatedSelections.includes(greatGrandparentViewKey)) {
                                                                            updatedSelections.push(greatGrandparentViewKey);
                                                                          }
                                                                          subFinalChildren.forEach(subFinal => {
                                                                            actionList.forEach(action => {
                                                                              const subFinalActionKey = `${subFinal.id}-${action.id}`;
                                                                              if (!updatedSelections.includes(subFinalActionKey)) {
                                                                                updatedSelections.push(subFinalActionKey);
                                                                              }
                                                                            });
                                                                          });
                                                                        }
                                                                        setSelectedCheckbox(updatedSelections);
                                                                      }}
                                                                    />
                                                                    <IconButton
                                                                      size="small"
                                                                      onClick={() => {
                                                                        const newExpanded = expandedChildIds.includes(parseInt(finalChildId))
                                                                          ? expandedChildIds.filter(id => id !== parseInt(finalChildId))
                                                                          : [...expandedChildIds, parseInt(finalChildId)];
                                                                        setExpandedChildIds(newExpanded);
                                                                      }}
                                                                    >

                                                                      {isFinalChildExpanded ? <ExpandLess /> : <ExpandMore />}
                                                                    </IconButton>
                                                                  </Box>
                                                                </Box>
                                                              </TableCell>
                                                            </TableRow>
                                                            {/* SubFinal Children View + Actions */}
                                                            {isFinalChildExpanded &&
                                                              subFinalChildren.map((subFinalChild, subFinalIndex) => {
                                                                const subFinalChildId = subFinalChild.id.toString();
                                                                const isSubFinalFirst = subFinalIndex === 0;
                                                                const subFinalViewKey = viewActionId ? `${subFinalChildId}-${viewActionId}` : null;

                                                                return (
                                                                  <TableRow
                                                                    key={subFinalChildId}
                                                                    sx={{
                                                                      '& .MuiTableCell-root': {
                                                                        borderBottom: theme => `1px solid ${theme.palette.divider}`,
                                                                        borderTop: isSubFinalFirst ? theme => `1px solid ${theme.palette.divider}` : 'none',
                                                                        py: 1.2,
                                                                      },
                                                                      backgroundColor: theme => theme.palette.background.default,
                                                                    }}
                                                                  >
                                                                    <TableCell sx={{ pl: 15 }}>
                                                                      <span style={{ fontWeight: 500 }}>{subFinalChild.name}</span>
                                                                    </TableCell>
                                                                    {[...actionList].reverse().map(action => {
                                                                      const actionKey = `${subFinalChildId}-${action.id}`;
                                                                      const isView = action.id === viewActionId;

                                                                      return (
                                                                        <TableCell key={action.id}>
                                                                          <TccCheckBox
                                                                            label={action.action_name}
                                                                            size="small"
                                                                            id={`${subFinalChildId}-${action.action_name}`}
                                                                            onChange={() => {
                                                                              let updatedSelections = [...selectedCheckbox];

                                                                              const parent = menuItemList.find(p => p.id === subFinalChild.id_parent_menu);
                                                                              const parentViewKey = parent && viewActionId ? `${parent.id}-${viewActionId}` : null;
                                                                              const grandparent = parent ? menuItemList.find(gp => gp.id === parent.id_parent_menu) : null;
                                                                              const grandparentViewKey = grandparent && viewActionId ? `${grandparent.id}-${viewActionId}` : null;
                                                                              const greatGrandparent = grandparent ? menuItemList.find(ggp => ggp.id === grandparent.id_parent_menu) : null;
                                                                              const greatGrandparentViewKey = greatGrandparent && viewActionId ? `${greatGrandparent.id}-${viewActionId}` : null;
                                                                              const greatGreatGrandparent = greatGrandparent ? menuItemList.find(gggp => gggp.id === greatGrandparent.id_parent_menu) : null;
                                                                              const greatGreatGrandparentViewKey = greatGreatGrandparent && viewActionId ? `${greatGreatGrandparent.id}-${viewActionId}` : null;

                                                                              if (isView) {
                                                                                if (subFinalViewKey && selectedCheckbox.includes(subFinalViewKey)) {
                                                                                  // Uncheck View and all actions for this subFinalChild
                                                                                  updatedSelections = updatedSelections.filter(k => !k.startsWith(`${subFinalChildId}-`));

                                                                                  // Remove ancestor views if no other siblings have view selected
                                                                                  if (parentViewKey) {
                                                                                    const siblings = menuItemList.filter(sib => sib.id_parent_menu === subFinalChild.id_parent_menu && sib.id !== subFinalChild.id);
                                                                                    const hasSiblingView = siblings.some(sib => selectedCheckbox.includes(viewActionId ? `${sib.id}-${viewActionId}` : ''));
                                                                                    if (!hasSiblingView) {
                                                                                      updatedSelections = updatedSelections.filter(k => k !== parentViewKey);
                                                                                    }
                                                                                  }
                                                                                  if (grandparentViewKey) {
                                                                                    const grandSiblings = menuItemList.filter(gsib => gsib.id_parent_menu === grandparent?.id_parent_menu && gsib.id !== parent?.id);
                                                                                    const hasGrandSiblingView = grandSiblings.some(gsib => selectedCheckbox.includes(viewActionId ? `${gsib.id}-${viewActionId}` : '') || menuItemList.some(sub => sub.id_parent_menu === gsib.id && selectedCheckbox.includes(viewActionId ? `${sub.id}-${viewActionId}` : '')));
                                                                                    if (!hasGrandSiblingView) {
                                                                                      updatedSelections = updatedSelections.filter(k => k !== grandparentViewKey);
                                                                                    }
                                                                                  }
                                                                                  if (greatGrandparentViewKey) {
                                                                                    const greatGrandSiblings = menuItemList.filter(ggsib => ggsib.id_parent_menu === greatGrandparent?.id_parent_menu && ggsib.id !== grandparent?.id);
                                                                                    const hasGreatGrandSiblingView = greatGrandSiblings.some(ggsib => selectedCheckbox.includes(viewActionId ? `${ggsib.id}-${viewActionId}` : '') || menuItemList.some(sub => sub.id_parent_menu === ggsib.id && selectedCheckbox.includes(viewActionId ? `${sub.id}-${viewActionId}` : '')));
                                                                                    if (!hasGreatGrandSiblingView) {
                                                                                      updatedSelections = updatedSelections.filter(k => k !== greatGrandparentViewKey);
                                                                                    }
                                                                                  }
                                                                                  if (greatGreatGrandparentViewKey) {
                                                                                    const greatGreatGrandSiblings = menuItemList.filter(gggsib => gggsib.id_parent_menu === greatGreatGrandparent?.id_parent_menu && gggsib.id !== greatGrandparent?.id);
                                                                                    const hasGreatGreatGrandSiblingView = greatGreatGrandSiblings.some(gggsib => selectedCheckbox.includes(viewActionId ? `${gggsib.id}-${viewActionId}` : '') || menuItemList.some(sub => sub.id_parent_menu === gggsib.id && selectedCheckbox.includes(viewActionId ? `${sub.id}-${viewActionId}` : '')));
                                                                                    if (!hasGreatGreatGrandSiblingView) {
                                                                                      updatedSelections = updatedSelections.filter(k => k !== greatGreatGrandparentViewKey);
                                                                                    }
                                                                                  }
                                                                                } else {
                                                                                  if (subFinalViewKey && !updatedSelections.includes(subFinalViewKey)) {
                                                                                    updatedSelections.push(subFinalViewKey);

                                                                                    // Add all actions for this subFinalChild
                                                                                    actionList.forEach(action => {
                                                                                      const key = `${subFinalChildId}-${action.id}`;
                                                                                      if (!updatedSelections.includes(key)) {
                                                                                        updatedSelections.push(key);
                                                                                      }
                                                                                    });
                                                                                  }
                                                                                  if (parentViewKey && !updatedSelections.includes(parentViewKey)) {
                                                                                    updatedSelections.push(parentViewKey);
                                                                                  }
                                                                                  if (grandparentViewKey && !updatedSelections.includes(grandparentViewKey)) {
                                                                                    updatedSelections.push(grandparentViewKey);
                                                                                  }
                                                                                  if (greatGrandparentViewKey && !updatedSelections.includes(greatGrandparentViewKey)) {
                                                                                    updatedSelections.push(greatGrandparentViewKey);
                                                                                  }
                                                                                  if (greatGreatGrandparentViewKey && !updatedSelections.includes(greatGreatGrandparentViewKey)) {
                                                                                    updatedSelections.push(greatGreatGrandparentViewKey);
                                                                                  }
                                                                                }
                                                                                setSelectedCheckbox(updatedSelections);
                                                                              } else {
                                                                                togglePermission(actionKey, subFinalChild.id);
                                                                              }
                                                                            }}
                                                                            checked={selectedCheckbox.includes(actionKey)}
                                                                            disabled={!isView && !(subFinalViewKey && selectedCheckbox.includes(subFinalViewKey))}
                                                                          />
                                                                        </TableCell>
                                                                      );
                                                                    })}
                                                                  </TableRow>
                                                                );
                                                              })}
                                                          </>
                                                        ) : (

                                                          /* Final Child with No SubFinal Children */
                                                          <TableRow
                                                            sx={{
                                                              '& .MuiTableCell-root': {
                                                                borderBottom: theme => `1px solid ${theme.palette.divider}`,
                                                                borderTop: isFinalFirst ? theme => `1px solid ${theme.palette.divider}` : 'none',
                                                                py: 1.2,
                                                              },
                                                              backgroundColor: theme => theme.palette.background.default,
                                                            }}
                                                          >
                                                            <TableCell sx={{ pl: 12 }}>
                                                              <span style={{ fontWeight: 500 }}>{finalChild.name}</span>
                                                            </TableCell>
                                                            {[...actionList].reverse().map(action => {
                                                              const actionKey = `${finalChildId}-${action.id}`;
                                                              const isView = action.id === viewActionId;

                                                              return (
                                                                <TableCell key={action.id}>
                                                                  <TccCheckBox
                                                                    label={action.action_name}
                                                                    size="small"
                                                                    id={`${finalChildId}-${action.action_name}`}
                                                                    onChange={() => {
                                                                      let updatedSelections = [...selectedCheckbox];

                                                                      const parent = menuItemList.find(p => p.id === finalChild.id_parent_menu);
                                                                      const parentViewKey = parent && viewActionId ? `${parent.id}-${viewActionId}` : null;
                                                                      const grandparent = parent ? menuItemList.find(gp => gp.id === parent.id_parent_menu) : null;
                                                                      const grandparentViewKey = grandparent && viewActionId ? `${grandparent.id}-${viewActionId}` : null;
                                                                      const greatGrandparent = grandparent ? menuItemList.find(ggp => ggp.id === grandparent.id_parent_menu) : null;
                                                                      const greatGrandparentViewKey = greatGrandparent && viewActionId ? `${greatGrandparent.id}-${viewActionId}` : null;

                                                                      if (isView) {
                                                                        if (finalViewKey && selectedCheckbox.includes(finalViewKey)) {
                                                                          // Uncheck View and all actions for this finalChild
                                                                          updatedSelections = updatedSelections.filter(k => !k.startsWith(`${finalChildId}-`));

                                                                          // Remove ancestor views if no other siblings have view selected
                                                                          if (parentViewKey) {
                                                                            const siblings = menuItemList.filter(sib => sib.id_parent_menu === finalChild.id_parent_menu && sib.id !== finalChild.id);
                                                                            const hasSiblingView = siblings.some(sib => selectedCheckbox.includes(viewActionId ? `${sib.id}-${viewActionId}` : '') || menuItemList.some(subFinal => subFinal.id_parent_menu === sib.id && selectedCheckbox.includes(viewActionId ? `${subFinal.id}-${viewActionId}` : '')));
                                                                            if (!hasSiblingView) {
                                                                              updatedSelections = updatedSelections.filter(k => k !== parentViewKey);
                                                                            }
                                                                          }
                                                                          if (grandparentViewKey) {
                                                                            const grandSiblings = menuItemList.filter(gsib => gsib.id_parent_menu === grandparent?.id_parent_menu && gsib.id !== parent?.id);
                                                                            const hasGrandSiblingView = grandSiblings.some(gsib => selectedCheckbox.includes(viewActionId ? `${gsib.id}-${viewActionId}` : '') || menuItemList.some(sub => sub.id_parent_menu === gsib.id && selectedCheckbox.includes(viewActionId ? `${sub.id}-${viewActionId}` : '')));
                                                                            if (!hasGrandSiblingView) {
                                                                              updatedSelections = updatedSelections.filter(k => k !== grandparentViewKey);
                                                                            }
                                                                          }
                                                                          if (greatGrandparentViewKey) {
                                                                            const greatGrandSiblings = menuItemList.filter(ggsib => ggsib.id_parent_menu === greatGrandparent?.id_parent_menu && ggsib.id !== grandparent?.id);
                                                                            const hasGreatGrandSiblingView = greatGrandSiblings.some(ggsib => selectedCheckbox.includes(viewActionId ? `${ggsib.id}-${viewActionId}` : '') || menuItemList.some(sub => sub.id_parent_menu === ggsib.id && selectedCheckbox.includes(viewActionId ? `${sub.id}-${viewActionId}` : '')));
                                                                            if (!hasGreatGrandSiblingView) {
                                                                              updatedSelections = updatedSelections.filter(k => k !== greatGrandparentViewKey);
                                                                            }
                                                                          }
                                                                        } else {
                                                                          if (finalViewKey && !updatedSelections.includes(finalViewKey)) {
                                                                            updatedSelections.push(finalViewKey);

                                                                            // Add all actions for this finalChild
                                                                            actionList.forEach(action => {
                                                                              const key = `${finalChildId}-${action.id}`;
                                                                              if (!updatedSelections.includes(key)) {
                                                                                updatedSelections.push(key);
                                                                              }
                                                                            });
                                                                          }
                                                                          if (parentViewKey && !updatedSelections.includes(parentViewKey)) {
                                                                            updatedSelections.push(parentViewKey);
                                                                          }
                                                                          if (grandparentViewKey && !updatedSelections.includes(grandparentViewKey)) {
                                                                            updatedSelections.push(grandparentViewKey);
                                                                          }
                                                                          if (greatGrandparentViewKey && !updatedSelections.includes(greatGrandparentViewKey)) {
                                                                            updatedSelections.push(greatGrandparentViewKey);
                                                                          }
                                                                        }
                                                                        setSelectedCheckbox(updatedSelections);
                                                                      } else {
                                                                        togglePermission(actionKey, finalChild.id);
                                                                      }
                                                                    }}
                                                                    checked={selectedCheckbox.includes(actionKey)}
                                                                    disabled={!isView && !(finalViewKey && selectedCheckbox.includes(finalViewKey))}
                                                                  />
                                                                </TableCell>
                                                              );
                                                            })}
                                                          </TableRow>
                                                        )}
                                                      </React.Fragment>
                                                    );
                                                  })}
                                              </>
                                            ) : (

                                              /* Subchild with No Final Children */
                                              <TableRow
                                                sx={{
                                                  '& .MuiTableCell-root': {
                                                    borderBottom: theme => `1px solid ${theme.palette.divider}`,
                                                    borderTop: isSubFirst ? theme => `1px solid ${theme.palette.divider}` : 'none',
                                                    py: 1.2,
                                                  },
                                                  backgroundColor: theme => theme.palette.background.default,
                                                }}
                                              >
                                                <TableCell sx={{ pl: 9 }}>
                                                  <span style={{ fontWeight: 500 }}>{subChild.name}</span>
                                                </TableCell>
                                                {[...actionList].reverse().map(action => {
                                                  const actionKey = `${subChildId}-${action.id}`;
                                                  const isView = action.id === viewActionId;

                                                  return (
                                                    <TableCell key={action.id}>
                                                      <TccCheckBox
                                                        label={action.action_name}
                                                        size="small"
                                                        id={`${subChildId}-${action.action_name}`}
                                                        onChange={() => {
                                                          let updatedSelections = [...selectedCheckbox];

                                                          const parent = menuItemList.find(p => p.id === subChild.id_parent_menu);
                                                          const parentViewKey = parent && viewActionId ? `${parent.id}-${viewActionId}` : null;
                                                          const grandparent = parent ? menuItemList.find(gp => gp.id === parent.id_parent_menu) : null;
                                                          const grandparentViewKey = grandparent && viewActionId ? `${grandparent.id}-${viewActionId}` : null;

                                                          if (isView) {
                                                            if (subViewKey && selectedCheckbox.includes(subViewKey)) {
                                                              // Uncheck View and all actions for this subChild
                                                              updatedSelections = updatedSelections.filter(k => !k.startsWith(`${subChildId}-`));

                                                              // Remove ancestor views if no other siblings have view selected
                                                              if (parentViewKey) {
                                                                const siblings = menuItemList.filter(sib => sib.id_parent_menu === subChild.id_parent_menu && sib.id !== subChild.id);
                                                                const hasSiblingView = siblings.some(sib => selectedCheckbox.includes(viewActionId ? `${sib.id}-${viewActionId}` : '') || menuItemList.some(final => final.id_parent_menu === sib.id && selectedCheckbox.includes(viewActionId ? `${final.id}-${viewActionId}` : '')));
                                                                if (!hasSiblingView) {
                                                                  updatedSelections = updatedSelections.filter(k => k !== parentViewKey);
                                                                }
                                                              }
                                                              if (grandparentViewKey) {
                                                                const grandSiblings = menuItemList.filter(gsib => gsib.id_parent_menu === grandparent?.id_parent_menu && gsib.id !== parent?.id);
                                                                const hasGrandSiblingView = grandSiblings.some(gsib => selectedCheckbox.includes(viewActionId ? `${gsib.id}-${viewActionId}` : '') || menuItemList.some(sub => sub.id_parent_menu === gsib.id && selectedCheckbox.includes(viewActionId ? `${sub.id}-${viewActionId}` : '')));
                                                                if (!hasGrandSiblingView) {
                                                                  updatedSelections = updatedSelections.filter(k => k !== grandparentViewKey);
                                                                }
                                                              }
                                                            } else {
                                                              if (subViewKey && !updatedSelections.includes(subViewKey)) {
                                                                updatedSelections.push(subViewKey);

                                                                // Add all actions for this subChild
                                                                actionList.forEach(action => {
                                                                  const key = `${subChildId}-${action.id}`;
                                                                  if (!updatedSelections.includes(key)) {
                                                                    updatedSelections.push(key);
                                                                  }
                                                                });
                                                              }
                                                              if (parentViewKey && !updatedSelections.includes(parentViewKey)) {
                                                                updatedSelections.push(parentViewKey);
                                                              }
                                                              if (grandparentViewKey && !updatedSelections.includes(grandparentViewKey)) {
                                                                updatedSelections.push(grandparentViewKey);
                                                              }
                                                            }
                                                            setSelectedCheckbox(updatedSelections);
                                                          } else {
                                                            togglePermission(actionKey, subChild.id);
                                                          }
                                                        }}
                                                        checked={selectedCheckbox.includes(actionKey)}
                                                        disabled={!isView && !(subViewKey && selectedCheckbox.includes(subViewKey))}
                                                      />
                                                    </TableCell>
                                                  );
                                                })}
                                              </TableRow>
                                            )}
                                          </React.Fragment>
                                        );
                                      })}
                                  </>
                                ) : (

                                  /* Child with No Subchildren */
                                  <TableRow
                                    sx={{
                                      '& .MuiTableCell-root': {
                                        borderBottom: theme => `1px solid ${theme.palette.divider}`,
                                        borderTop: isFirstChild ? theme => `1px solid ${theme.palette.divider}` : 'none',
                                        py: 1.2,
                                      },
                                      backgroundColor: theme => theme.palette.background.default,
                                    }}
                                  >
                                    <TableCell sx={{ pl: 6 }}>
                                      <span style={{ fontWeight: 500 }}>{child.name}</span>
                                    </TableCell>
                                    {[...actionList].reverse().map(action => {
                                      const actionKey = `${childId}-${action.id}`;
                                      const isView = action.action_name.toLowerCase() === 'view';

                                      return (
                                        <TableCell key={action.id}>
                                          <TccCheckBox
                                            label={action.action_name}
                                            size="small"
                                            id={`${childId}-${action.action_name}`}
                                            onChange={() => {
                                              if (isView) {
                                                const isChecked = selectedCheckbox.includes(actionKey);
                                                let updatedSelections = [...selectedCheckbox];

                                                const parent = menuItemList.find(p => p.id === child.id_parent_menu);
                                                const parentViewKey = parent && viewActionId ? `${parent.id}-${viewActionId}` : null;

                                                if (isChecked) {
                                                  // Uncheck View and all actions for this child
                                                  updatedSelections = updatedSelections.filter(k => !k.startsWith(`${childId}-`));

                                                  // Remove parent view if no other siblings have view selected
                                                  if (parentViewKey) {
                                                    const siblings = menuItemList.filter(sib => sib.id_parent_menu === child.id_parent_menu && sib.id !== child.id);
                                                    const hasSiblingView = siblings.some(sib => selectedCheckbox.includes(viewActionId ? `${sib.id}-${viewActionId}` : '') || menuItemList.some(sub => sub.id_parent_menu === sib.id && selectedCheckbox.includes(viewActionId ? `${sub.id}-${viewActionId}` : '')));
                                                    if (!hasSiblingView) {
                                                      updatedSelections = updatedSelections.filter(k => k !== parentViewKey);
                                                    }
                                                  }
                                                } else {
                                                  if (!updatedSelections.includes(actionKey)) {
                                                    updatedSelections.push(actionKey);

                                                    // Add all actions for this child
                                                    actionList.forEach(action => {
                                                      const key = `${childId}-${action.id}`;
                                                      if (!updatedSelections.includes(key)) {
                                                        updatedSelections.push(key);
                                                      }
                                                    });
                                                  }
                                                  if (parentViewKey && !updatedSelections.includes(parentViewKey)) {
                                                    updatedSelections.push(parentViewKey);
                                                  }
                                                }
                                                setSelectedCheckbox(updatedSelections);
                                              } else {
                                                togglePermission(actionKey, child.id);
                                              }
                                            }}
                                            checked={selectedCheckbox.includes(actionKey)}
                                            disabled={!isView && !selectedCheckbox.includes(viewActionId ? `${childId}-${viewActionId}` : '')}
                                          />
                                        </TableCell>
                                      );
                                    })}
                                  </TableRow>
                                )}
                              </React.Fragment>
                            );
                          })}
                    </React.Fragment>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
          <Box sx={{ display: 'flex', alignItems: 'center', mt: 6, justifyContent: 'center' }}>
            <WebButton variant='contained' sx={{ mr: 3 }} onClick={saveRoleConfiguration} isLoading={isloader}>
              Submit
            </WebButton>
            <WebButton variant='outlined' fontColor='black' color='secondary' onClick={handleClose}>
              Cancel
            </WebButton>
          </Box>
        </Box>
        <EditStatusModel onClick={() => DeactivateRole(activateDeactivateId, isActiveRole)} roleName={roleName} activeModelMsg={activeModelMsg} showModel={showModel} activeUserCount={activeUserCount} toggle={(show: any) => setShowModel(show)} />
      </Drawer >
    </>
  )
}
export default Roles

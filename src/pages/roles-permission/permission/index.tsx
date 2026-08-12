// ** MUI Imports
import { Divider, CardHeader, Grid, Card, Drawer, Button, Switch } from '@mui/material'
import { useContext, useEffect, useRef, useState } from 'react'
import TCCTableHeader from 'src/customComponents/data-table/header'
import TccDataTable from 'src/customComponents/data-table/table'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import Box from '@mui/material/Box'
import FormControl from '@mui/material/FormControl'
import FormHelperText from '@mui/material/FormHelperText'
import TccSelect from 'src/customComponents/Form-Elements/select'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { GET_ACCESS_MENU_ITEMS, ADD_BUSINESS_USER, DELETE_BUSINESS_USER, GET_ALL_BUSINESS_USER, GET_ALL_MENU_ITEMS, GET_ALL_ROLES, UPDATE_BUSINESS_USER } from 'src/services/AppServices'
import { DEFAULT_STATUS_CODE_SUCCESS, SEARCH_DELAY_TIME, appErrors } from 'src/AppConstants'
import { toast } from 'react-hot-toast'
import { IBusinessUser, ICommonPagination, IRole } from 'src/data/interface'
import { useForm, Controller } from 'react-hook-form'
import { createPagination } from 'src/utils/sharedFunction'
import * as yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'
import DeleteDataModel from 'src/customComponents/delete-model'
import { auto } from '@popperjs/core'
import { localStorageUtils } from 'src/utils/localStorageUtils'
import { UserDataContext } from 'src/context/user_data'
import SingleImageUpload from 'src/customComponents/Form-Elements/file-upload/single-image-upload'
import GetPermissions from 'src/services/GetPermissions'
import { useRouter } from 'next/router'
import WebButton from 'src/componets/Button'
import { getSuperAdmin } from 'src/utils/helper'
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper'
import { GET_ALL_ROLES_USERS } from 'src/services/AdminServices'
import { Label12SemiBold } from 'src/componets/typography'
import { imageMsg } from 'src/data/enum'
import HelpButton from 'src/componets/HelpButton'
interface IBUFormState {
  name: string,
  email: string,
  phone_number: string,
  password: string,
  confirm_password: string,
  id_role: string,
  is_active: string,
  is_super_admin_assistant: boolean
}

const buDefaultValues = {
  name: "",
  email: "",
  phone_number: "",
  password: "",
  confirm_password: "",
  id_role: "",
  is_active: '1',
  is_super_admin_assistant: false
}


const schema = yup.object().shape({
  name: yup.string().required("Name is a required field"),
  email: yup.string().email().required("Email is a required field"),
  phone_number: yup.string().required("Phone Number is a required field").min(10, 'Please Enter 10 Digit Number').max(10, 'Please Enter 10 Digit Number'),
  password: yup.string().required("Password is a required field").matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
    'Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special character'
  ),
  confirm_password: yup.string().required("Confirm Password is a required field").oneOf([yup.ref('password'), null], 'Passwords must match'),
  id_role: yup.string().required("Role is a required field"),
})

const editSchema = yup.object().shape({
  name: yup.string().required("Name is a required field"),
  phone_number: yup.string().required("Phone Number is a required field").min(10, 'Please Enter 10 Digit Number').max(10, 'Please Enter 10 Digit Number'),
  id_role: yup.string().required("Role is a required field"),
})

const UserList = () => {

  const isSuperAdmin = getSuperAdmin()

  const [searchFilter, setSearchFilter] = useState()
  const [drawerAction, setDrawerAction] = useState(false)
  const [businessUserList, setBusinessUserList] = useState<IBusinessUser[]>([]);
  const [roleOptions, setRoleOptions] = useState<{ title: string; id: number; }[]>([]);
  const [imageFile, setImageFile] = useState('');
  const [removeimage, setRemoveImage] = useState("0")
  const [imageShow, setImageShow] = useState(null)
  const [pagination, setPagination] = useState({ ...createPagination(), search_text: "" });
  const [editId, setEditId] = useState<number | null>(null);
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [showModel, setShowModel] = useState(false);
  const [deleteId, setDeleteId] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isDeletedImage, setIsDeletedImage] = useState("0")
  const [isLoader, setIsLoader] = useState(false)
  const userData = localStorageUtils.getUserInfo()
  const [isLoadingNew, setIsLoadingNew] = useState(true)
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  let timer: any;
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,

  } = useForm<IBUFormState>({
    defaultValues: buDefaultValues, mode: 'onBlur',
    resolver: !editId ? yupResolver(schema) : yupResolver(editSchema)
  })
  const { updateUserInfo, userInfo } = useContext(UserDataContext)
  const toggleAddUserDrawer = () => {
    if (drawerAction === false) {
      reset(buDefaultValues)
      setRemoveImage("1")
    } else {
      setEditId(null)
      setRemoveImage("0")
    }
    setDrawerAction(!drawerAction)
  }

  const onClickEdit = (row: any) => {
    setEditId(row.id);
    setDialogTitle('Edit');
    if (row.image_path !== null) {
      setIsLoading(true)
    } else {
      setIsLoading(false)
    }
    setImageShow(row.image_path)
    toggleAddUserDrawer()
    reset({ name: row.name, phone_number: row.phone_number, id_role: row.id_role, is_active: row.is_active, is_super_admin_assistant: row.is_super_admin_assistant })
  }

  const deleteOnClickHandler = async (data: any) => {
    setDeleteId(data.id)
    setShowModel(!showModel)
  }

  const toggleModel = (showdata: any) => {
    setShowModel(showdata)
  }

  const deleteApi = async () => {
    try {
      const data = await DELETE_BUSINESS_USER(parseInt(deleteId));
      if (data?.code === DEFAULT_STATUS_CODE_SUCCESS) {
        toast.success(data?.message);
        fetchBusinessUser({ ...pagination, current_page: 1 });
        setShowModel(!showModel);
      } else {
        toast.error(data?.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    }
  }


  const switchonChange = async (checked: boolean, row: any) => {
    try {
      const formData = new FormData();
      formData.append('is_active', checked ? '1' : '0');
      formData.append('only_active_inactive', '1');
      const data = await UPDATE_BUSINESS_USER(formData, row.id);
      if (data?.code === DEFAULT_STATUS_CODE_SUCCESS) {
        toast.success(data?.message);
        const tempBusinessUserList = businessUserList.map(item => {
          if (item.id === row.id) {
            return { ...item, is_active: checked ? '1' : '0' }
          }

          return item
        })
        setBusinessUserList(tempBusinessUserList)
      } else {
        toast.error(data?.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message);

    }
  }
  const router = useRouter()
  const currentpath = router.pathname

  const permissions = GetPermissions(currentpath)
  const column = [
    {
      width: 100,

      value: 'action',
      headerName: 'action',
      field: 'action',
      edit: 'switch',
      editOnClick: onClickEdit,
      nameAction: permissions,
      deleted: 'switch',
      deletedOnClick: deleteOnClickHandler
    },
    {
      value: 'role_name',
      headerName: 'Role',
      field: 'roleName',
      text: 'text',
      width: 280,
      sortable: false

    },
    {
      value: 'name',
      headerName: 'name',
      field: 'name',
      text: 'text',
      width: 180,

    },
    {
      value: 'email',
      headerName: 'email',
      field: 'email',
      email: 'text',
      width: 280,

    },

    {
      value: 'phone_number',
      headerName: 'Phone Number',
      field: 'phone_number',
      text: 'text',
      width: 180,

    },
    {
      width: 150,

      headerName: 'status',
      field: 'active',
      status: 'status',
      value: 'is_active',
    },

    {
      value: 'is_active',
      headerName: 'Status',
      field: 'is_active',
      switch: 'switch',
      width: 100,

      nameAction: permissions,
      SwitchonChange: switchonChange
    },


  ]
  useEffect(() => {
    getAllRoles();
  }, []);

  const getAllRoles = async () => {
    try {
      const data = await GET_ALL_ROLES_USERS();
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        const tempRoleOptions = [];
        for (const item of data.data) {
          tempRoleOptions.push({ title: item.role_name, id: item.id });
        }
        setRoleOptions(tempRoleOptions);
      }
    } catch (e) { }
  }

  const fetchBusinessUser = async (buPagination: ICommonPagination) => {
    try {
      const data = await GET_ALL_BUSINESS_USER(buPagination);
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        setBusinessUserList(data.data.result);
        if (userData?.id_role !== 0) {
          const userDetail = data.data.result.filter((value: any) => value.id === userData.id)[0]
          if (userDetail && userDetail !== null && userDetail !== undefined) {
            localStorageUtils.setUserInfo(userDetail)
            updateUserInfo(userDetail)
          }

        }
        setPagination(data.data.pagination)
      } else {
        toast.error(data?.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message);
    }
    finally {
      setIsLoadingNew(false)
    }
  }

  const searchBusinessUser = async () => {
    fetchBusinessUser({
      ...pagination,
      current_page: 1,
      search_text: searchFilter,
    });
  };

  useEffect(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    if (searchFilter) {
      timerRef.current = setTimeout(() => {
        searchBusinessUser();
      }, SEARCH_DELAY_TIME);
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [searchFilter]);

  const saveBusinessUser = async (values: IBUFormState) => {
    setIsLoader(true)
    try {

      const formData = new FormData();
      formData.append('name', values.name);
      formData.append('phone_number', values.phone_number);
      formData.append('id_role', values.id_role.toString());
      formData.append('is_active', values.is_active);
      if (imageFile) {
        formData.append('image', imageFile);
      }
      formData.append("image_delete", isDeletedImage)

      if (!editId) {
        formData.append('email', values.email);
        formData.append('password', values.password);
        formData.append('confirm_password', values.confirm_password);
      }

      if (isSuperAdmin) {
        formData.append('is_super_admin_assistant', `${values.is_super_admin_assistant}`);
      }

      let data;
      if (!editId) {
        data = await ADD_BUSINESS_USER(formData);
      } else {
        data = await UPDATE_BUSINESS_USER(formData, editId);
      }
      if (data?.code === DEFAULT_STATUS_CODE_SUCCESS) {
        reset(buDefaultValues);
        toggleAddUserDrawer()
        setImageShow(null)
        toast.success(data?.message);
        setDrawerAction(false);
        fetchBusinessUser({ ...pagination, current_page: 1 });
      } else {
        toast.error(data?.message);
      }

    } catch (e: any) {
      if (e?.data?.message) {
        toast.error(e?.data?.message, {
          position: "top-right"
        });
      }
    } finally {
      setIsLoader(false)
    }

  }
  const handleChangeSortBy = (orderSort: any) => {
    fetchBusinessUser({ ...pagination, sort_by: orderSort == undefined ? "id" : orderSort.map((t: any) => t.field), order_by: orderSort == undefined ? "DESC" : orderSort.map((t: any) => t.sort) })
  }

  const handleChangePerPageRows = (perPageRows: any) => {
    fetchBusinessUser({ ...pagination, per_page_rows: perPageRows.pageSize, current_page: perPageRows.page + 1 })
  }

  useEffect(() => {
    if (imageShow === null || imageShow === '') {
      setIsLoading(false)
    }
  }, [imageShow])

  useEffect(() => {
    if (imageFile?.length !== 0) {
      setIsDeletedImage("0")
    }
  }, [imageFile])


  return (
    <Grid container spacing={6}>
      <Grid item xs={12}>
        <Card>
          <CardHeader title='User List' action={<HelpButton href="https://tcc-web-document.vercel.app/docs/roles-permission/user-management" />}></CardHeader>
          <Divider />
          <TCCTableHeader isButton value={searchFilter}
            onChange={(e: any) => {
              setSearchFilter(e.target.value)
              if (e.target.value === "") {
                fetchBusinessUser({
                  ...pagination,
                  current_page: 1,
                  search_text: e.target.value,
                });
              }
            }}
            toggle={() => {
              setDialogTitle('Add')
              setIsLoading(false)
              toggleAddUserDrawer()
              setImageShow(null)
            }}

            permissions={permissions}

            ButtonName='Add New User'
          />
          <Box sx={{ width: '100%' }}>
            <TccDataTable
              isLoading={isLoadingNew}
              column={column}
              rows={businessUserList}
              handleSortChanges={handleChangeSortBy}
              pageSize={parseInt(pagination.per_page_rows.toString())}
              onPageChange={handleChangePerPageRows}
              rowCount={pagination.total_items}
              page={pagination.current_page - 1}
              iconTitle='User'
            />
          </Box>
        </Card>
      </Grid>

      <Drawer
        open={drawerAction}
        anchor='right'
        variant='temporary'
        onClose={() => {
          toggleAddUserDrawer()
          setImageShow(null)
        }}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 300, sm: '60%' } } }}
      >
        <DrawerHeader
          title={`${dialogTitle} New user`}
          onClick={() => {
            setIsLoading(false)
            toggleAddUserDrawer()
            setImageShow(null)
          }}
        />
        <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
          <form onSubmit={handleSubmit(saveBusinessUser)}>
            <FormControl fullWidth>
              <Controller
                name='name'
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange, onBlur } }) => (
                  <TccInput label='Name' fullWidth
                    sx={{ mb: errors.name ? 0 : 5 }}
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    error={Boolean(errors.name)} />
                )}
              />
              {errors.name && <FormHelperText sx={{ color: 'error.main', mb: 5 }}>{errors.name.message}</FormHelperText>}
            </FormControl>


            {!editId && <FormControl fullWidth>
              <Controller
                name='email'
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange, onBlur } }) => (
                  <TccInput label='Email' fullWidth
                    sx={{ mb: errors.email ? 0 : 5 }}
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}

                    error={Boolean(errors.email)} />
                )}
              />
              {errors.email && <FormHelperText sx={{ color: 'error.main', mb: 5 }}>{errors.email.message}</FormHelperText>}

            </FormControl>}

            <FormControl fullWidth>
              <Controller
                name='phone_number'
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange, onBlur } }) => (
                  <TccInput label='Phone Number' fullWidth
                    value={value}
                    sx={{ mb: errors.phone_number ? 0 : 5 }}
                    onChange={onChange}
                    onBlur={onBlur}
                    type="number"
                    error={Boolean(errors.phone_number)} />
                )}

              />
              {errors.phone_number && <FormHelperText sx={{ color: 'error.main', mb: 5 }}>{errors.phone_number.message}</FormHelperText>}

            </FormControl>

            {!editId && <FormControl fullWidth>
              <Controller
                name='password'
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange, onBlur } }) => (
                  <TccInput label='Password' fullWidth
                    sx={{ mb: errors.password ? 0 : 5 }}
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    error={Boolean(errors.password)} />
                )}
              />
              {errors.password && <FormHelperText sx={{ color: 'error.main', mb: 5 }}>{errors.password.message}</FormHelperText>}

            </FormControl>}

            {!editId && <FormControl fullWidth>
              <Controller
                name='confirm_password'
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange, onBlur } }) => (
                  <TccInput label='Confirm Password' fullWidth
                    sx={{ mb: errors.confirm_password ? 0 : 5 }}
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}

                    error={Boolean(errors.confirm_password)} />
                )}
              />
              {errors.confirm_password && <FormHelperText sx={{ color: 'error.main', mb: 5 }}>{errors.confirm_password.message}</FormHelperText>}

            </FormControl>}

            <FormControl fullWidth>
              <Controller
                name='id_role'
                control={control}
                rules={{ required: true }}
                render={({ field: { value, onChange, onBlur } }) => (
                  <TccSelect
                    sx={{ mb: errors.id_role ? 6 : 5 }}
                    inputLabel="Select Role"
                    label='Select Role'
                    Options={roleOptions}
                    onChange={onChange}
                    onBlur={onBlur}
                    title="title"
                    fullWidth
                    value={value || ""}
                    error={Boolean(errors.id_role)}
                  />
                )}
              />
              {errors.id_role && <FormHelperText sx={{ marginTop: '-22px', mb: '10px', color: 'error.main' }}>{errors.id_role.message}</FormHelperText>}

            </FormControl>
            <Label12SemiBold>
              Upload Image
              <span style={{ color: '#888', fontSize: 12, marginLeft: 8 }}>
                ({`${imageMsg}: 300 x 300`})
              </span>
            </Label12SemiBold>
            <SingleImageUpload
              onDrop={(file: any) => {
                setImageFile(file)
              }}
              setIsDeletedImage={setIsDeletedImage}
              setImageShow={setImageShow}
              imageFile={imageShow}
              error={undefined}
              required={false}
              isLoading={isLoading}
              removeimage={removeimage}
            />
            <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
              <WebButton isLoading={isLoader} variant='contained' sx={{ mr: 3 }} type='submit'>

                Submit

              </WebButton>
              <WebButton fontColor='black' variant='outlined' color='secondary' onClick={() => {
                toggleAddUserDrawer()
                setImageShow(null)
              }}>
                Cancel
              </WebButton>
            </Box>
          </form>
        </Box>
      </Drawer>
      <DeleteDataModel showModel={showModel} toggle={toggleModel} onClick={deleteApi} />
    </Grid>
  )
}

export default UserList

import { Box, Button, Drawer, FormControl, FormHelperText, Skeleton, TextField } from "@mui/material";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { appErrors, COLORS, DEFAULT_STATUS_CODE_SUCCESS, FIELD_REQUIRED, LONG_DESCRIPTION } from "src/AppConstants";
import DrawerHeader from "src/customComponents/components/drawer-header";
import { ADD_INFO, GET_INFO } from "src/services/AdminServices";
import Editor from "../../custom-ckeditor";
import { useRouter } from "next/router";
import GetPermissions from "src/services/GetPermissions";
import WebButton from "src/componets/Button";
import { InputFieldWrapper } from "src/customComponents/Form-Elements/inputField/input-field-wrapper";

interface dataType {
  info_key: string
  drawerTitle: string,
  drawerACtion: boolean,
  onsubmit: any,
  drawerToggle: () => void,
}
const InfoSection = (props: dataType) => {
  // state
  const [editorData, setEditorData] = useState('')
  const [titleError, setTitleError] = useState<any>()
  const [desError, setDesError] = useState<any>()
  const [title, setTitle] = useState<any>()
  const [isLoader, setIsLoader] = useState(false)
  const [infoLoader, setInfoLoader] = useState(false)

  const handleEditorChange = (editor: any) => {
    const data = editor
    setEditorData(data)
    if (editor) {
      setDesError('')
    }
  }



  // ----- GET_INFO_DATA ----
  const fetchInfo = async () => {
    setInfoLoader(true)
    try {
      const data = await GET_INFO(props.info_key)
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        setTitle(data?.data?.title)
        setEditorData(data?.data?.description)
      } else {
        toast.error(data?.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    } finally {
      setInfoLoader(false)
    }
  }

  // useEffect
  useEffect(() => {
    if (props.drawerACtion) {
      fetchInfo()
    }
    else {
      setTitleError('')
      setDesError('')
    }
  }, [props.drawerACtion])

  const clearFormHandler = () => {
    setTitle("")
    setTitleError("")
    setDesError("")
    setEditorData("")
  }

  const addInfoApi = async () => {
    setIsLoader(true)
    const payload = {
      "info_key": props.info_key,
      "title": title,
      "description": editorData
    };
    try {
      const data = await ADD_INFO(payload);
      if (data.code === 200 || data.code === "200") {
        toast.success(data.message);
        props.onsubmit()
      } else {
        return toast.error(data.message);
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN, {
        position: "top-right"
      });
    } finally {
      setIsLoader(false)
    }
    return false;
  }

  const onSubmit = () => {
    if (!editorData || !title) {
      const titleError = !title && `${FIELD_REQUIRED}`
      setTitleError(titleError)
      setDesError(!editorData && `${FIELD_REQUIRED}`)
    } else {
      setDesError('')
      addInfoApi()

    }
  }
  const router = useRouter()
  const currentpath = router.pathname
  const permissions = GetPermissions(currentpath)
  const isDisabled = Array.isArray(permissions) ? !permissions.some((permission: any) => permission.name_action === "Edit") : false;
  return (
    <Drawer
      open={props.drawerACtion}
      anchor='right'
      variant='temporary'
      onClose={() => {
        clearFormHandler()
        props.drawerToggle()
      }}
      ModalProps={{ keepMounted: true }}
      sx={{ '& .MuiDrawer-paper': { width: { xs: 800, sm: '60%' } } }}
    >
      <DrawerHeader
        title={`${props.drawerTitle}`}
        onClick={() => {
          clearFormHandler
          props.drawerToggle()
        }}
      />
      <Box sx={{ p: theme => theme.spacing(0, 6, 6) }}>
        <Box sx={{ mb: 5 }}>
          <InputFieldWrapper label='Title'>
            {infoLoader ? (
              <Skeleton variant="text" width="100%" height={50} />
            ) : (
              <>
                <TextField
                  autoFocus
                  fullWidth
                  size='small'
                  value={title || ""}
                  error={Boolean(titleError)}
                  onChange={(event: any) => {
                    if (event.target.value) {
                      setTitleError('')
                    } else {
                      setTitleError(`${FIELD_REQUIRED}`)
                    }
                    setTitle(event.target.value)
                  }}
                />
                {titleError && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
              </>
            )}
          </InputFieldWrapper>

        </Box>
        <InputFieldWrapper label='Description'></InputFieldWrapper>
        {infoLoader ? (
          <Skeleton variant="rectangular" height={200} />
        ) : (
          <>
            <Editor disabled={isDisabled}
              onChange={(value: any) => {
                handleEditorChange(value)
              }}
              value={editorData}
              label={"Descrption"}
            />
            {desError && <FormHelperText sx={{ color: 'error.main' }}>{FIELD_REQUIRED}</FormHelperText>}
          </>
        )}
        <Box sx={{ display: 'flex', alignItems: 'center', mt: 4 }}>
          <WebButton variant='contained' isLoading={isLoader} fontColor={COLORS.white} sx={{ mr: 4 }} type="submit" onClick={() => onSubmit()}>
            Submit
          </WebButton>
          <WebButton variant='outlined' fontColor={COLORS.black} color='secondary' type="button" onClick={() => {
            clearFormHandler()
            props.drawerToggle()
          }}>
            Cancel
          </WebButton>
        </Box>
      </Box>
    </Drawer >

  )
}

export default InfoSection;

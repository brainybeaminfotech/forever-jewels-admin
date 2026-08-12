import {
  Box,
  Button,
  Modal,
  Typography,
  FormControl,
  TextField,
  Grid,
  MenuItem,
} from '@mui/material';
import React, { useRef, useState, useEffect } from 'react';
import EmailEditor, { EditorRef, EmailEditorProps } from 'react-email-editor';
import { appErrors, COLORS } from 'src/AppConstants';
import { Label12Regular } from 'src/componets/typography';
import { InputFieldWrapper } from 'src/customComponents/Form-Elements/inputField/input-field-wrapper';
import { EDIT_EMAIL_INVOICE, EDIT_INVOICE, GET_EMAIL_TEMPLATE_BY_ID, GET_INVOICE_TEMPLATE_BY_ID, POST_EMAIL_INVOICE, POST_INVOICE } from 'src/services/AdminServices';
import toast from 'react-hot-toast';
import WebButton from 'src/componets/Button';
import { DYNAMIC_MAIL_TYPE, DYNAMIC_MAIL_TYPE_INVOICE } from '../../../../data/TemplateEnum';
import { useRouter } from 'next/router';
import { usePermissions } from 'src/customComponents/IsDisabled';

interface EmailTempleteCreaterProps {
  body?: string;
  templateJsonProp?: any;
  previewMode: boolean;
  templateId: number;
  TemplateName: string;
  templateSubject: string;
  messageType: any;
}

const EmailTempleteCreater = ({
  body,
  templateJsonProp,
  templateId,
  previewMode,
  TemplateName,
  templateSubject,
  messageType,
}: EmailTempleteCreaterProps) => {
  const emailEditorRef = useRef<EditorRef | null>(null);
  const [preview, setPreview] = useState(false);
  const [open, setOpen] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [Subject, setSubject] = useState('');
  const [templateNameError, setTemplateNameError] = useState(false);
  const [subjectError, setSubjectError] = useState(false);
  const [htmlBody, setHtmlBody] = useState('');
  const [templateJson, setTemplateJson] = useState<any>([]);
  const [loader, setLoader] = useState(false);
  const [selectedMailType, setSelectedMailType] = useState<number[]>([]);
  const router = useRouter();
  const currentpath = router.pathname;
  const { isDisabledAdd, isDisabledEdit, isDisabledDel } = usePermissions(currentpath);
  const handleOpen = () => setOpen(true);

  const handleClose = () => {
    setOpen(false);
    setLoader(false);
    setTemplateName('');
    setSubject('');
    setTemplateNameError(false);
    setSubjectError(false);
    setSelectedMailType([]);
  };

  const exportHtml = () => {
    setOpen(true);
    const unlayer = emailEditorRef.current?.editor;
    unlayer?.exportHtml((data) => {
      const { design, html } = data;
      setHtmlBody(html);
      setTemplateJson(design);
    });
  };

  const togglePreview = () => {
    const unlayer: any = emailEditorRef.current?.editor;
    if (preview) {
      unlayer?.hidePreview();
      setPreview(false);
    } else {
      unlayer?.showPreview('desktop');
      setPreview(true);
    }
  };

  const onLoad: EmailEditorProps['onLoad'] = (unlayer) => {
    if (body && templateJsonProp) {
      try {
        unlayer.loadDesign(templateJsonProp);
      } catch (error) {
        toast.error('Error while loading template');
      }
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-empty-function
  const onReady: EmailEditorProps['onReady'] = (unlayer) => {};

  const handleSave = async () => {
    let hasError = false;

    if (!Subject) {
      setSubjectError(true);
      hasError = true;
    } else {
      setSubjectError(false);
    }

    if (!templateName) {
      setTemplateNameError(true);
      hasError = true;
    } else {
      setTemplateNameError(false);
    }

  

    if (hasError) return;

    const Payload = {
      template_name: templateName,
      subject: Subject,
      placeholders: templateJson,
      body: htmlBody,
      message_type: selectedMailType, 
    };

    try {
      setLoader(true);
      const response: any = previewMode
        ? await EDIT_INVOICE(templateId, Payload)
        : await POST_INVOICE(Payload);

      if (response.code === 200 || response.code === '200') {
        toast.success(response.message);
        setOpen(false);
        setSubject('');
        setTemplateName('');
        setSelectedMailType([]);
        getEmailTemplateById();
      } else {
        toast.error(response?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);
    } finally {
      setLoader(false);
    }
  };

  const mailTypeOptions = Object.entries(DYNAMIC_MAIL_TYPE_INVOICE)
    .filter(([key, value]) => typeof value === 'number')
    .map(([key, value]) => ({ label: key, value: value as number }));

  const getEmailTemplateById = async () => {
    if (!previewMode) return;
    try {
      const response = await GET_INVOICE_TEMPLATE_BY_ID(templateId);
      if (response?.code === 200 || response?.code === '200') {
        const data = response?.data;
        setTemplateName(data?.template_name || '');
        setSubject(data?.subject || '');
        setSelectedMailType(data?.message_type || []);
      }
    } catch (error) {
      console.error('Error fetching email template:', error);
    }
  };

  useEffect(() => {
    if (templateId) {
      getEmailTemplateById();
    }
  }, [templateId, open]);

  return (
    <Box>
      <EmailEditor
        ref={emailEditorRef}
        onLoad={onLoad}
        onReady={onReady}
        options={{
          version: 'latest',
          appearance: {
            theme: 'modern_light',
          },
        }}
      />
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', my: 4 }}>
        <WebButton
          variant="contained"
          fontColor={COLORS.white}
          onClick={exportHtml}
        >
          Export HTML
        </WebButton>
      </Box>
      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 400,
            bgcolor: 'background.paper',
            borderRadius: 2,
            boxShadow: 24,
            p: 4,
          }}
        >
          <Typography id="modal-modal-title" variant="h6" component="h2" gutterBottom>
            Enter Template Name and Subject
          </Typography>
          <form>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputFieldWrapper label="Template Name">
                <TextField
                  disabled={templateId ? isDisabledEdit : isDisabledAdd}
                  size="small"
                  fullWidth
                  value={templateName}
                  error={templateNameError}
                  helperText={templateNameError && 'Template Name is required'}
                  onChange={(e) => setTemplateName(e.target.value)}
                />
              </InputFieldWrapper>
            </FormControl>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputFieldWrapper label="Subject">
                <TextField
                  size="small"
                  disabled={templateId ? isDisabledEdit : isDisabledAdd}
                  fullWidth
                  value={Subject}
                  onChange={(e) => setSubject(e.target.value)}
                  error={subjectError}
                  helperText={subjectError && 'Subject is required'}
                />
              </InputFieldWrapper>
            </FormControl>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputFieldWrapper label="Select Mail Type">
                <TextField
                  disabled={templateId ? isDisabledEdit : isDisabledAdd}
                  select
                  SelectProps={{
                    multiple: true,
                  }}
                  size="small"
                  fullWidth
                  value={selectedMailType}
                  onChange={(e:any) => {
                    const value = e.target.value as number[];
                    setSelectedMailType(value);
                  }}
                >
                  {mailTypeOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </TextField>
              </InputFieldWrapper>
            </FormControl>
            <Grid container justifyContent="flex-end" spacing={2} sx={{ mt: 2 }}>
              <Grid item>
                <WebButton fontColor="black" onClick={handleClose} variant="outlined">
                  Cancel
                </WebButton>
              </Grid>
              <Grid item>
                <WebButton
                  disabled={loader || (templateId ? isDisabledEdit : isDisabledAdd)}
                  isLoading={loader}
                  onClick={handleSave}
                  variant="contained"
                  color="primary"
                >
                  Save
                </WebButton>
              </Grid>
            </Grid>
          </form>
        </Box>
      </Modal>
    </Box>
  );
};

export default EmailTempleteCreater;
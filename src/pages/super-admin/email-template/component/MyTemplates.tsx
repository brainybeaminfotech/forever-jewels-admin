import { Box, Button, Card, Grid, Typography, CircularProgress, IconButton } from "@mui/material";
import React, { useState, useEffect } from "react";
import { DELETE_EMAIL_INVOICE, GET_EMAIL_TEMPLATE_ALL } from "src/services/AdminServices";
import EmailTempleteCreater from "./emailTempleteCreater";
import toast from "react-hot-toast";
import NewDeleteIcon from "src/componets/Icons/NewDelete";
import DeleteDataModel from "src/customComponents/delete-model";
import { appErrors } from "src/AppConstants";
import WebButton from "src/componets/Button";
import { Icon } from "@iconify/react";
import { useRouter } from "next/router";
import { usePermissions } from "src/customComponents/IsDisabled";

const MyTemplates = () => {
  const [templates, setTemplates] = useState<any[]>([]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [templateBody, setTemplateBody] = useState<string | null>(null);
  const [templateJson, setTemplateJson] = useState<any>([]);
  const [previewMode, setPreviewMode] = useState(false);
  const [templateId, setTemplateId] = useState<number>(0);
  const [templateName, setTemplateName] = useState<string>("");
  const [templateSubject, setTemplateSubject] = useState<string>("");
  const [showModel, setShowModel] = useState(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [messageType, setMessageType] = useState<any[]>([])
  const router = useRouter()
  const currentpath = router.pathname
  const { isDisabledAdd, isDisabledEdit, isDisabledDel } = usePermissions(currentpath)

  const getAllEmailTemplates = async () => {
    setLoading(true);
    try {
      const response = await GET_EMAIL_TEMPLATE_ALL();

      if (response.code === 200 || response.code === "200") {
        setTemplates(response.data || []);
      }
    } catch (error: any) {
      return toast.error(error?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllEmailTemplates();
  }, []);

  const handlePreview = (
    body: string,
    templateJson: any,
    templateId: number,
    templateName: string,
    templateSubject: string,
    message_type: any[]
  ) => {
    setTemplateBody(body);
    setTemplateJson(templateJson);
    setPreviewMode(true);
    setTemplateId(templateId);
    setTemplateName(templateName);
    setTemplateSubject(templateSubject);
    setMessageType(message_type)
  };

  const handleBack = () => {
    setTemplateBody(null);
    getAllEmailTemplates()
  };

  const deleteApi = async () => {
    try {
      const response = await DELETE_EMAIL_INVOICE(templateId);
      if (response.code === 200 || response.code === "200") {
        setShowModel(!showModel);
        toast.success(response.message);
        getAllEmailTemplates();
      } else {
        toast.error(response?.data?.message);

      }
    } catch (error: any) {
      toast.error(error?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN);

    }
    finally {
      setShowModel(!showModel);
    }
  };

  return (
    <Box sx={{ padding: 2 }}>
      {templateBody ? (
        <Box>
          <WebButton variant="contained" sx={{ mb: 2 }} onClick={handleBack}>
            Back to Templates
          </WebButton>
          <EmailTempleteCreater
            messageType={messageType}
            TemplateName={templateName}
            templateSubject={templateSubject}
            templateId={templateId}
            previewMode={previewMode}
            body={templateBody}
            templateJsonProp={templateJson}
          />
        </Box>
      ) : loading ? (

        <Box display="flex" justifyContent="center" alignItems="center" height="60vh">
          <CircularProgress size={50} />
        </Box>
      ) : (
        <Grid container spacing={4}>
          {templates.length > 0 ? (
            templates.map((template, index) => (
              <Grid item xs={12} sm={6} md={4} key={index}>
                <Card
                  sx={{
                    padding: 2,
                    textAlign: "center",
                    cursor: "pointer",
                    borderRadius: 2,
                    "&:hover": { boxShadow: 6 },
                    width: "100%",
                    height: "500px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    position: "relative",
                  }}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                >

                  <IconButton
                    onClick={() => {
                      setTemplateId(template.id);
                      setShowModel(true);
                    }}
                    disabled={isDisabledDel}
                    sx={{
                      position: 'absolute',
                      top: '10px',
                      right: '10px',
                      backgroundColor: '#f2f2f2',
                      border: 'none',
                      borderRadius: '50%',
                      width: '44px',
                      zIndex: 10,
                      height: '44px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      boxShadow: '0 4px 8px rgba(0,0,0,0.15)',
                      transition: 'background-color 0.3s, transform 0.3s',
                      '&:hover': {
                        backgroundColor: '#e0e0e0',
                        transform: 'scale(1.05)',
                      },
                    }}
                  >
                    <Icon icon='tabler:trash' fontSize='1.3rem' color='#B00101' />
                  </IconButton>

                  <Box
                    sx={{
                      zIndex: 1,
                      mt: 8,
                      cursor: "pointer",
                      width: "100%",
                      height: "500px",
                      position: "relative",
                      overflow: "hidden",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <iframe
                      srcDoc={`
                        <html>
                          <head>
                            <style>
                              body {
                                margin: 0;
                                padding: 0;
                                -webkit-overflow-scrolling: touch;
                              }
                              body::-webkit-scrollbar {
                                display: none;
                              }
                            </style>
                          </head>
                          <body>${template.body}</body>
                        </html>
                      `}
                      style={{
                        width: "100%",
                        height: "100%",
                        border: "none",
                        overflow: "auto",
                        position: "absolute",
                      }}
                      sandbox="allow-same-origin allow-scripts"
                    />
                    <div
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        pointerEvents: "none",
                      }}
                    />
                  </Box>
                  <Box sx={{ mt: 2 }}>
                    {hoveredIndex === index ? (
                      <WebButton
                        fontColor="black"
                        variant="outlined"

                        sx={{ borderColor: "gray", width: "100%" }}
                        onClick={() =>
                          handlePreview(
                            template.body,
                            template.placeholders,
                            template.id,
                            template.template_name,
                            template.subject,
                            template.message_type
                          )
                        }
                      >
                        Preview
                      </WebButton>
                    ) : (
                      <WebButton fontColor="black" variant="outlined" sx={{ width: "100%" }}>
                        {template.template_name}
                      </WebButton>
                    )}
                  </Box>
                </Card>
              </Grid>
            ))
          ) : (
            <Grid item xs={12}>
              <Typography textAlign="center">No templates found.</Typography>
            </Grid>
          )}
        </Grid>
      )}
      <DeleteDataModel showModel={showModel} toggle={(show: any) => setShowModel(show)} onClick={deleteApi} />
    </Box>
  );
};

export default MyTemplates;

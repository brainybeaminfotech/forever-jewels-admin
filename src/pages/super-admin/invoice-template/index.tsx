import React, { useState } from "react";
import { Box, Typography, Card, CardContent, Grid } from "@mui/material";
import { Email, WorkspacePremium } from "@mui/icons-material";
import { Label18SemiBold } from "src/componets/typography";
import BackButton from "src/@core/components/backButton";
import MyTemplates from "./Component/MyTemplates";
import EmailTempleteCreater from "./Component/invoiceEmailTemplateCreater";

const EmailDesign = () => {
  const [selectedTab, setSelectedTab] = useState("");

  const options = [
    {
      icon: <Email fontSize="large" color="action" />,
      title: "Empty Invoice",
      description: "Create an Invoice from scratch by using Blocks",
    },
    {
      icon: <WorkspacePremium fontSize="large" color="action" />,
      title: "Pre-built Templates",
      description: "Edit and use any of our Pre-built templates",
    },
  ];


  return (
    <>
      {!selectedTab ? (
        <Box
          display="flex"
          flexDirection="column"
          alignItems="center"
          justifyContent="center"
          minHeight="100vh"
          bgcolor="#f5f5f5"
          p={4}
          textAlign="center"
        >
          <Typography variant="h4" fontWeight={600} color="textPrimary" gutterBottom>
            Design Your First Invoice
          </Typography>
          <Typography variant="body1" color="textSecondary" paragraph maxWidth={600}>
            To get started on your first campaign, just select a template, update its content, and your invoice is ready to go.
          </Typography>
          <Grid container spacing={3} justifyContent="center">
            {options.map((option, index) => (
              <Grid item xs={12} lg={3} md={6} sm={12} key={index}>
                <Card
                  elevation={3}
                  sx={{
                    borderRadius: 2,
                    p: 2,
                    height: '100%',
                    backgroundColor: "white",
                    textAlign: "center",
                    cursor: "pointer",
                    transition: "transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out",
                    "&:hover": {
                      transform: "scale(1.05)",
                      boxShadow: 6,
                    },
                  }}
                  onClick={() => setSelectedTab(option.title)}
                >
                  <CardContent>
                    {option.icon}
                    <Label18SemiBold style={{ marginTop: 8 }}>{option.title}</Label18SemiBold>
                    <Typography variant="body2" color="textSecondary" style={{ marginTop: 4 }}>
                      {option.description}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      ) : (
        <Box>
          <Box sx={{ my: 4 }}>
            <BackButton onClick={() => setSelectedTab("")} />

          </Box>
          {selectedTab === "Pre-built Templates" ? <MyTemplates /> : <EmailTempleteCreater previewMode={false} templateId={0} TemplateName={""} templateSubject={""} messageType={[]} />}

        </Box>
      )}
    </>
  );
};

export default EmailDesign;

import React, { useState } from "react";
import { Box, Typography, Card, CardContent, Grid } from "@mui/material";
import { Email } from "@mui/icons-material";
import { Label18SemiBold } from "src/componets/typography";
import EmailTempleteCreater from "./component/emailTempleteCreater";
import BackButton from "src/@core/components/backButton";
import MyTemplates from "./component/MyTemplates";
import DashboardIcon from '@mui/icons-material/Dashboard';
import Color from "src/pages/attribute/color";

const EmailDesign = () => {
  const [selectedTab, setSelectedTab] = useState("");

  const options = [
    {
      icon: <Email fontSize="large" color="action" />,
      title: "Empty Email",
      description: "Create an email from scratch by using Blocks",
    },
    {
      icon: <DashboardIcon fontSize="large" color="action" />,
      title: "My Templates",
      description: "Edit and use any of our Pre-built templates",
    },
  ];

  return (
    <>
      {!selectedTab && (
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
            Design Your First Email
          </Typography>
          <Typography variant="body1" color="textSecondary" paragraph maxWidth={600}>
            To get started on your first campaign, just select a template, update its content, and your email is ready to go.
          </Typography>

          <Grid container spacing={3} justifyContent="center">
            {options.map((option, index) => (
              <Grid item xs={12} lg={3} md={6} sm={12} key={index}>
                <Card
                  elevation={3}
                  onClick={() => setSelectedTab(option.title)}
                  sx={{
                    borderRadius: 2,
                    backgroundColor: "white",
                    height: '100%',
                    p: 2,

                    textAlign: "center",
                    cursor: "pointer",
                    transition: "transform 0.3s ease-in-out, box-shadow 0.3s ease-in-out",
                    "&:hover": {
                      transform: "scale(1.05)",
                      boxShadow: 6,
                    },
                  }}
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
      )}

      {selectedTab && (
        <Box sx={{ my: 4 }}>
          <BackButton sx={{ Color: 'black' }} onClick={() => setSelectedTab("")} />
        </Box>
      )}

      {selectedTab &&
        (selectedTab === "Empty Email" ? (
          <EmailTempleteCreater previewMode={false} templateId={0} TemplateName={""} templateSubject={""} messageType={[]} />
        ) : (
          <MyTemplates />
        ))}
    </>
  );
};

export default EmailDesign;

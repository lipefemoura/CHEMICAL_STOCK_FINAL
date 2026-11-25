import { useState } from "react";
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Modal,
  Divider,
} from "@mui/material";

/* ======================================================
   KPI CARD COM MODAL (OVERLAY)
====================================================== */
const KpiCard = ({ title, value, icon, color, subtitle, modalContent }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Card
        sx={{
          height: "100%",
          borderLeft: `6px solid ${color}`,
          position: "relative",
        }}
      >
        <CardContent>
          <Box display="flex" justifyContent="space-between">
            <Box>
              <Typography variant="subtitle2" color="text.secondary">
                {title}
              </Typography>

              <Typography variant="h4" fontWeight="bold">
                {value}
              </Typography>

              {subtitle && (
                <Typography variant="caption" color="text.secondary">
                  {subtitle}
                </Typography>
              )}
            </Box>

            <Box sx={{ color }}>{icon}</Box>
          </Box>

          {/* BOTÃO VER MAIS */}
          {modalContent && (
            <Button
              size="small"
              variant="outlined"
              onClick={() => setOpen(true)}
              sx={{
                position: "absolute",
                bottom: 12,
                right: 12,
                textTransform: "none",
                fontWeight: 600,
                borderColor: color,
                color: color,
                "&:hover": {
                  borderColor: color,
                  backgroundColor: `${color}11`,
                },
              }}
            >
              Ver mais
            </Button>
          )}
        </CardContent>
      </Card>

      {/* MODAL / OVERLAY */}
      <Modal open={open} onClose={() => setOpen(false)}>
        <Box
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            bgcolor: "background.paper",
            borderRadius: 3,
            p: { xs: 2, sm: 3 },
            width: { xs: "94%", md: 760 },
            maxWidth: "95vw",
            maxHeight: "80vh",
            overflow: "auto",
          }}
        >
          <Typography variant="h6" fontWeight="bold" mb={2}>
            {title}
          </Typography>

          <Divider sx={{ mb: 2 }} />

          {modalContent}

          <Box textAlign="center" mt={3}>
            <Button variant="outlined" onClick={() => setOpen(false)}>
              Fechar
            </Button>
          </Box>
        </Box>
      </Modal>
    </>
  );
};

export default KpiCard;

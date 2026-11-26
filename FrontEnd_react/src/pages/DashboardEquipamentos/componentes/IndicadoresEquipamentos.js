import React from "react";
import { Grid, Paper, Box, Typography } from "@mui/material";

// Cards de KPI clicáveis — clicar filtra a tabela de equipamentos logo
// abaixo pelo mesmo critério do card (sem modal separado com dado
// desconectado do resto da tela).
const IndicadoresEquipamentos = ({ indicadores, filtroAtivo, onFiltrar }) => {
  return (
    <Grid container spacing={3}>
      {indicadores.map((card, index) => {
        const ativo = filtroAtivo === card.filtro;
        return (
          <Grid item xs={12} sm={6} md={12 / indicadores.length} key={index}>
            <Paper
              elevation={ativo ? 6 : 2}
              onClick={() => onFiltrar(ativo ? "" : card.filtro)}
              sx={{
                p: 2.5,
                borderRadius: 3,
                cursor: "pointer",
                borderLeft: `6px solid ${card.cor}`,
                outline: ativo ? `2px solid ${card.cor}` : "2px solid transparent",
                transition: "all 0.2s ease",
                "&:hover": { boxShadow: 6, transform: "translateY(-2px)" },
              }}
            >
              <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                <Box>
                  <Typography variant="body2" color="text.secondary" fontWeight={500}>
                    {card.titulo}
                  </Typography>
                  <Typography variant="h3" fontWeight="bold" color={card.cor} mt={1}>
                    {card.valor}
                  </Typography>
                </Box>
                <Box sx={{ color: card.cor, opacity: 0.7 }}>{card.icon}</Box>
              </Box>
            </Paper>
          </Grid>
        );
      })}
    </Grid>
  );
};

export default IndicadoresEquipamentos;

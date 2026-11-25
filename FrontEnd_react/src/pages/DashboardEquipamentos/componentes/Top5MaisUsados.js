import React, { useEffect, useState } from "react";
import { Paper, Typography, Box, LinearProgress } from "@mui/material";
import { getTop5MaisUsados } from "../../../services/EquipamentoService";

export default function Top5MaisUsados() {
  const [top5, setTop5] = useState([]);

  useEffect(() => {
    getTop5MaisUsados()
      .then((lista) =>
        setTop5((lista || []).map((item) => ({ nome: item.nome, usos: item.quantidade })))
      )
      .catch((error) => console.error("Erro ao buscar top 5 equipamentos mais usados:", error));
  }, []);

  return (
    <Paper sx={{ p: 3, mt: 3, borderRadius: 3, boxShadow: 3 }}>
      <Typography variant="h6" fontWeight="bold" mb={2}>
        Top 5 Equipamentos Mais Usados
      </Typography>

      {top5.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          Sem dados ainda — nenhuma amostra usou um equipamento cadastrado até o momento.
        </Typography>
      ) : (
        top5.map((item, index) => (
          <Box key={index} mb={2}>
            <Typography fontWeight="bold">{item.nome}</Typography>
            <LinearProgress
              variant="determinate"
              value={(item.usos / top5[0].usos) * 100}
              sx={{
                height: 10,
                borderRadius: 5,
                backgroundColor: "#E0E0E0",
                "& .MuiLinearProgress-bar": {
                  backgroundColor: "#2196F3",
                },
              }}
            />
          </Box>
        ))
      )}
    </Paper>
  );
}

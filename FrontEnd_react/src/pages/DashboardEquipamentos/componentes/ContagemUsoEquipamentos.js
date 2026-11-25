import React, { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Paper, Typography, Box } from "@mui/material";
import { getContagemDeUso } from "../../../services/EquipamentoService";

export default function ContagemUsoEquipamentos() {
  const [dados, setDados] = useState([]);

  useEffect(() => {
    getContagemDeUso()
      .then((lista) =>
        setDados((lista || []).map((item) => ({ nome: item.nome, usos: item.quantidade })))
      )
      .catch((error) => console.error("Erro ao buscar contagem de uso:", error));
  }, []);

  return (
    <Paper sx={{ p: 3, mt: 3, borderRadius: 3, boxShadow: 3 }}>
      <Typography variant="h6" fontWeight="bold" mb={2}>
        Contagem de Uso dos Equipamentos
      </Typography>

      {dados.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          Sem dados ainda — nenhuma amostra usou um equipamento cadastrado até o momento.
        </Typography>
      ) : (
        <Box sx={{ width: "100%", height: 250 }}>
          <ResponsiveContainer>
            <BarChart data={dados}>
              <XAxis dataKey="nome" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="usos" fill="#4CAF50" />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      )}
    </Paper>
  );
}

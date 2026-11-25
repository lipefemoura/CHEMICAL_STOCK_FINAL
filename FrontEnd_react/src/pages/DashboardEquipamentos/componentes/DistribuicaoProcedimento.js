import React, { useEffect, useState } from "react";
import { PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import { Paper, Typography, Box } from "@mui/material";
import { getDistribuicaoPorProcedimento } from "../../../services/EquipamentoService";

const COLORS = ["#4CAF50", "#2196F3", "#FFC107", "#F44336", "#9C27B0", "#00BCD4"];

export default function DistribuicaoProcedimento() {
  const [dados, setDados] = useState([]);

  useEffect(() => {
    getDistribuicaoPorProcedimento()
      .then((lista) =>
        setDados((lista || []).map((item) => ({ name: item.nome, value: item.quantidade })))
      )
      .catch((error) => console.error("Erro ao buscar distribuição por procedimento:", error));
  }, []);

  return (
    <Paper sx={{ p: 3, borderRadius: 3, boxShadow: 3 }}>
      <Typography variant="h6" fontWeight="bold" mb={2}>
        Distribuição por Procedimento
      </Typography>

      {dados.length === 0 ? (
        <Typography variant="body2" color="text.secondary">
          Sem dados ainda — nenhum equipamento foi vinculado a um procedimento até o momento.
        </Typography>
      ) : (
        <Box display="flex" justifyContent="center">
          <PieChart width={380} height={230}>
            <Pie data={dados} cx={110} cy={110} innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
              {dados.map((entry, i) => (
                <Cell key={i} fill={COLORS[i % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend
              layout="vertical"
              verticalAlign="middle"
              align="right"
              iconSize={10}
              wrapperStyle={{ fontSize: 13, lineHeight: "22px" }}
            />
          </PieChart>
        </Box>
      )}
    </Paper>
  );
}

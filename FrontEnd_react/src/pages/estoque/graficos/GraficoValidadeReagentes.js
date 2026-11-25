import React, { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';
import { getGraficoValidade } from '../../../services/reagenteService';

const COLORS = ['#FF6B6B', '#FFD93D', '#4CAF50'];

const RADIAN = Math.PI / 180;

// Só desenha o rótulo de fatias com valor > 0 (evita "0" flutuante de fatias vazias)
const renderValueLabel = ({ cx, cy, midAngle, outerRadius, value, index }) => {
  if (!value) return null;

  const radius = outerRadius + 18;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text
      x={x}
      y={y}
      fill={COLORS[index % COLORS.length]}
      textAnchor={x > cx ? 'start' : 'end'}
      dominantBaseline="central"
      fontSize={13}
      fontWeight={600}
    >
      {value}
    </text>
  );
};

const GraficoValidadeReagentes = () => {
  const [dados, setDados] = useState([]);

  const fetchGraficoValidade = async () => {
    try {
      const data = await getGraficoValidade(); 

      const { vencidos, vencemEm15Dias, vencemEntre15e30Dias } = data;

      const dadosFormatados = [
        { name: 'Vencidos', value: vencidos },
        { name: 'Próximos a Vencer (15 dias)', value: vencemEm15Dias },
        { name: 'No Prazo (16 a 30 dias)', value: vencemEntre15e30Dias },
      ];

      setDados(dadosFormatados);
    } catch (error) {
      console.error('🚨 Erro ao buscar dados do gráfico:', error);
    }
  };

  useEffect(() => {
    fetchGraficoValidade();
  }, []);

  return (
    <PieChart width={400} height={320}>
      <Pie
        data={dados}
        dataKey="value"
        nameKey="name"
        cx="50%"
        cy="50%"
        outerRadius={100}
        fill="#8884d8"
        label={renderValueLabel}
      >
        {dados.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
        ))}
      </Pie>
      <Tooltip />
      <Legend />
    </PieChart>
  );
};

export default GraficoValidadeReagentes;

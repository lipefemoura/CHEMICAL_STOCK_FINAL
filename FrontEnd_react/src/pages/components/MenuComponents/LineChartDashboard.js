import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Box, Button, Typography, CircularProgress } from '@mui/material';
import { getTendenciasReagentes } from '../../../services/inventarioService';
import { getTendenciasAtrasadas } from '../../../services/amostraService';

const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

// Preenche os 12 meses com 0 onde não veio linha do backend (GROUP BY só
// retorna meses que têm pelo menos um registro).
const paraSerieMensal = (pontos) => {
  const porMes = new Map((pontos || []).map((p) => [p.mes, p.quantidade]));
  return MESES.map((mes, i) => ({ mes, quantidade: porMes.get(i + 1) ?? 0 }));
};

const LineChartDashboard = () => {
  const [series, setSeries] = useState(null);
  const [tipo, setTipo] = useState('amostrasAtrasadas');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getTendenciasReagentes(), getTendenciasAtrasadas()])
      .then(([tendenciasReagentes, amostrasAtrasadas]) => {
        setSeries({
          amostrasAtrasadas: paraSerieMensal(amostrasAtrasadas),
          reagentesVencidos: paraSerieMensal(tendenciasReagentes.reagentesVencidos),
          reagentesCadastrados: paraSerieMensal(tendenciasReagentes.reagentesCadastrados),
        });
      })
      .catch((error) => {
        console.error('Erro ao buscar tendências:', error);
        setSeries({ amostrasAtrasadas: [], reagentesVencidos: [], reagentesCadastrados: [] });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleButtonClick = (type) => {
    setTipo(type);
  };

  return (
    <Box
      sx={{
        bgcolor: 'white',
        borderRadius: 3,
        p: 3,
        boxShadow: 2,
        transition: 'box-shadow 0.3s ease',
        '&:hover': { boxShadow: 4 },
      }}
    >
      <Typography variant="h6" sx={{ fontWeight: 600, mb: 3, textAlign: 'center', fontSize: '1.25rem' }}>
        {tipo === 'amostrasAtrasadas' ? 'Amostras Atrasadas' : tipo === 'reagentesVencidos' ? 'Reagentes Vencidos' : 'Reagentes Cadastrados'}
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 2, mb: 3 }}>
        {[
          { type: 'amostrasAtrasadas', label: 'Amostras Atrasadas', icon: '📊' },
          { type: 'reagentesVencidos', label: 'Reagentes Vencidos', icon: '⏰' },
          { type: 'reagentesCadastrados', label: 'Reagentes Cadastrados', icon: '🧪' },
        ].map((btn) => (
          <Button
            key={btn.type}
            variant={tipo === btn.type ? 'contained' : 'outlined'}
            onClick={() => handleButtonClick(btn.type)}
            sx={{
              bgcolor: tipo === btn.type ? '#4CAF50' : 'white',
              borderColor: '#4CAF50',
              color: tipo === btn.type ? 'white' : '#333',
              px: 3,
              py: 1,
              borderRadius: '12px',
              boxShadow: 2,
              transition: 'box-shadow 0.3s ease, transform 0.3s ease',
              '&:hover': {
                bgcolor: tipo === btn.type ? '#388E3C' : '#F1F3F4',
                borderColor: '#4CAF50',
                boxShadow: 4,
                transform: 'scale(1.03)',
              },
              textTransform: 'none',
            }}
            aria-label={btn.label}
          >
            <Box sx={{ mr: 1, bgcolor: tipo === btn.type ? 'white' : '#4CAF50', color: tipo === btn.type ? '#4CAF50' : 'white', borderRadius: '50%', p: 1, fontSize: '14px' }}>
              {btn.icon}
            </Box>
            {btn.label}
          </Button>
        ))}
      </Box>
      {loading ? (
        <Box display="flex" justifyContent="center" p={4}>
          <CircularProgress sx={{ color: '#4CAF50' }} />
        </Box>
      ) : (
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={series[tipo]} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E0E0E0" />
            <XAxis dataKey="mes" interval={0} tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
            <Tooltip
              contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
              labelStyle={{ color: '#333' }}
            />
            <Legend wrapperStyle={{ fontSize: 14, paddingTop: 10 }} />
            <Line
              type="monotone"
              dataKey="quantidade"
              stroke={
                tipo === 'amostrasAtrasadas' ? '#3b82f6' : tipo === 'reagentesVencidos' ? '#ef4444' : '#22c55e'
              }
              activeDot={{ r: 8 }}
              strokeWidth={3}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </Box>
  );
};

export default LineChartDashboard;

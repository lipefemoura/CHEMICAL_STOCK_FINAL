import React, { useEffect, useRef, useState } from 'react';
import { Box, Typography, Divider, CircularProgress } from '@mui/material';
import Chart from 'chart.js/auto';
import { getAnalises } from '../../../services/AnaliseService';

const Dashboard = () => {
  const canvasRef = useRef(null);
  const chartRef = useRef(null);
  const [contagem, setContagem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAnalises()
      .then((analises) => {
        const porStatus = { ATRASADA: 0, EM_ANDAMENTO: 0, CONCLUIDA: 0 };
        (analises ?? []).forEach((a) => {
          if (a.statusAnalise in porStatus) porStatus[a.statusAnalise]++;
        });
        setContagem(porStatus);
      })
      .catch((error) => {
        console.error('Erro ao buscar análises para o dashboard:', error);
        setContagem({ ATRASADA: 0, EM_ANDAMENTO: 0, CONCLUIDA: 0 });
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!contagem || !canvasRef.current) return;

    const chart = new Chart(canvasRef.current.getContext('2d'), {
      type: 'bar',
      data: {
        labels: ['Análises'],
        datasets: [
          {
            label: 'Atrasadas',
            data: [contagem.ATRASADA],
            backgroundColor: '#EF5350',
          },
          {
            label: 'Em Andamento',
            data: [contagem.EM_ANDAMENTO],
            backgroundColor: '#FFCA28',
          },
          {
            label: 'Concluídas',
            data: [contagem.CONCLUIDA],
            backgroundColor: '#66BB6A',
          },
        ],
      },
      options: {
        scales: {
          y: {
            beginAtZero: true,
            ticks: { precision: 0 },
          },
        },
        plugins: {
          legend: {
            position: 'top',
          },
          title: {
            display: true,
            text: 'Status das Análises',
          },
        },
      },
    });

    chartRef.current = chart;
    return () => chart.destroy();
  }, [contagem]);

  return (
    <Box
      sx={{
        backgroundColor: '#fff',
        padding: 4,
        borderRadius: 3,
        boxShadow: 3,
        textAlign: 'center',
        height: 480,
        boxSizing: 'border-box',
        transition: 'box-shadow 0.3s ease',
        '&:hover': { boxShadow: 6 },
      }}
    >
      <Typography
        variant="h5"
        sx={{ fontWeight: 600, mb: 2, color: '#333' }}
      >
        Status das Análises
      </Typography>
      <Divider sx={{ mb: 4 }} />
      {loading ? (
        <Box display="flex" justifyContent="center" p={4}>
          <CircularProgress sx={{ color: '#4CAF50' }} />
        </Box>
      ) : (
        <canvas ref={canvasRef} style={{ maxHeight: '300px' }} />
      )}
    </Box>
  );
};

export default Dashboard;

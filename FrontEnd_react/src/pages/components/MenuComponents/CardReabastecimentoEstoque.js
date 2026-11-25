import React from 'react';
import { Box, Card, CardContent, Typography, Button, Chip } from '@mui/material';
import WarningIcon from '@mui/icons-material/Warning';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import { Link } from 'react-router-dom';

const labelEstoque = (reagente) =>
  reagente.unidadeQuantidadeMinima === 'FRASCOS'
    ? `${reagente.quantidadeFrascos ?? 0} / ${reagente.quantidadeMinima} frasco(s)`
    : `${reagente.quantidade} / ${reagente.quantidadeMinima} ${reagente.unidade ?? ''}`;

function CardReabastecimentoEstoque({ reagentes = [] }) {
  const temAlerta = reagentes.length > 0;

  return (
    <Card
      sx={{
        backgroundColor: 'white',
        padding: 2,
        borderRadius: 3,
        borderTop: temAlerta ? '4px solid #EF5350' : '4px solid transparent',
        boxShadow: 3,
        width: '100%',
        height: '100%',
        textAlign: 'center',
        transition: 'box-shadow 0.3s ease',
        '&:hover': { boxShadow: 6 },
      }}
    >
      <Box display="flex" alignItems="center" justifyContent="center" gap={1} mb={2}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          Reagentes com Estoque Baixo
        </Typography>
        {temAlerta && (
          <Chip
            label={reagentes.length}
            size="small"
            sx={{ bgcolor: '#EF5350', color: 'white', fontWeight: 'bold' }}
          />
        )}
      </Box>
      <CardContent sx={{ p: 1 }}>
        {reagentes.length > 0 ? (
          reagentes.map((reagente) => (
              <Box
                key={reagente.id}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  p: 1,
                  mb: 1,
                  borderRadius: 2,
                  bgcolor: '#FFF5F5',
                  boxShadow: 2,
                  '&:hover': { bgcolor: '#FFEBEE', boxShadow: 4 },
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                  <WarningIcon sx={{ color: '#EF5350', mr: 1 }} />
                  <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                    {reagente.nome}
                  </Typography>
                </Box>
                <Typography variant="caption" color="textSecondary">
                  {labelEstoque(reagente)}
                </Typography>
              </Box>
            ))
        ) : (
          <Typography variant="body2" color="textSecondary">
            Nenhum reagente com estoque baixo.
          </Typography>
        )}
        <Button
          variant="contained"
          sx={{ bgcolor: '#4CAF50', borderRadius: '12px', boxShadow: 2, '&:hover': { boxShadow: 4 }, mt: 2 }}
          startIcon={<AddCircleIcon />}
          component={Link}
          to="/reposicaoReagente"
          aria-label="Reabastecer estoque"
        >
          Reabastecer Agora
        </Button>
      </CardContent>
    </Card>
  );
}

export default CardReabastecimentoEstoque;

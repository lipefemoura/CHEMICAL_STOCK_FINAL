import React, { useState, useEffect } from 'react';
import { Box, Typography, Card, Chip, Divider, Button, CircularProgress } from '@mui/material';
import { getMovimentacoesReagentes } from '../../../services/movimentacaoInventarioService';
import { formatarDataHora } from '../../../utils/formatarData';

const TIPO_LABEL = { ENTRADA: 'Entrada', SAIDA: 'Saída', AJUSTE: 'Ajuste' };
const TIPO_COR = { ENTRADA: '#4CAF50', SAIDA: '#F44336', AJUSTE: '#FF9800' };

const LIMITE = 8;

const ListaMovimentacoes = () => {
  const [movimentacoes, setMovimentacoes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('todos');

  useEffect(() => {
    getMovimentacoesReagentes()
      .then((dados) => {
        const ordenadas = [...(dados ?? [])].sort(
          (a, b) => new Date(b.dataMovimentacao) - new Date(a.dataMovimentacao)
        );
        setMovimentacoes(ordenadas.slice(0, LIMITE));
      })
      .catch((error) => console.error('Erro ao buscar movimentações:', error))
      .finally(() => setLoading(false));
  }, []);

  const movimentacoesFiltradas = filtro === 'todos'
    ? movimentacoes
    : movimentacoes.filter((mov) => mov.tipoMovimentacao.toLowerCase() === filtro);

  return (
    <Card
      sx={{
        width: '100%',
        height: 480,
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        p: 2,
        boxShadow: 3,
        borderRadius: 3,
        transition: 'box-shadow 0.3s ease',
        '&:hover': { boxShadow: 6 },
      }}
    >
      <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, textAlign: 'center' }}>
        Últimas Movimentações de Estoque
      </Typography>
      <Box sx={{ mb: 2, display: 'flex', gap: 1, justifyContent: 'center' }}>
        {['todos', 'entrada', 'saida', 'ajuste'].map((tipo) => (
          <Button
            key={tipo}
            variant="outlined"
            onClick={() => setFiltro(tipo)}
            sx={{
              borderColor: '#4CAF50',
              color: '#4CAF50',
              borderRadius: '12px',
              textTransform: 'capitalize',
              '&:hover': { bgcolor: '#E8F5E9', borderColor: '#4CAF50' },
            }}
            aria-label={`Filtrar por ${tipo}`}
          >
            {tipo.charAt(0).toUpperCase() + tipo.slice(1)}
          </Button>
        ))}
      </Box>
      <Box sx={{ flex: 1, overflowY: 'auto', minHeight: 0 }}>
        {loading ? (
          <Box display="flex" justifyContent="center" p={3}>
            <CircularProgress size={24} sx={{ color: '#4CAF50' }} />
          </Box>
        ) : movimentacoesFiltradas.length === 0 ? (
          <Typography variant="body2" color="text.secondary" textAlign="center">
            Nenhuma movimentação encontrada.
          </Typography>
        ) : (
          movimentacoesFiltradas.map((mov, index) => (
            <Box key={mov.id} sx={{ mb: 2 }}>
              <Card sx={{ display: 'flex', justifyContent: 'space-between', padding: 1, boxShadow: 2 }}>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                    {mov.nomeReagente}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'gray' }}>
                    {formatarDataHora(mov.dataMovimentacao)}
                  </Typography>
                </Box>
                <Chip
                  label={`${TIPO_LABEL[mov.tipoMovimentacao] ?? mov.tipoMovimentacao} (${mov.quantidadeAlterada > 0 ? '+' : ''}${mov.quantidadeAlterada} ${mov.unidadeReagente ?? ''})`}
                  size="small"
                  sx={{
                    backgroundColor: `${TIPO_COR[mov.tipoMovimentacao] ?? '#999'}1A`,
                    color: TIPO_COR[mov.tipoMovimentacao] ?? '#333',
                    fontWeight: 'bold',
                  }}
                />
              </Card>
              {index !== movimentacoesFiltradas.length - 1 && <Divider sx={{ mt: 1 }} />}
            </Box>
          ))
        )}
      </Box>
    </Card>
  );
};

export default ListaMovimentacoes;

import React, { useState, useEffect, useCallback } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, Typography, CircularProgress, Box, Chip,
    Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Alert,
    Tooltip, IconButton
} from '@mui/material';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { getFrascosPorReagente, getFrascosPorConferencia } from '../../services/frascoReagenteService';
import { formatarData } from '../../utils/formatarData';
import AjustarFrascoDialog from './AjustarFrascoDialog';

const MARCADOR_NAO_CONFIRMADO = 'Não confirmado';

const STATUS_LABEL = {
    CHEIO: 'Lacrado',
    EM_USO: 'Em uso',
    VAZIO: 'Vazio',
};

const STATUS_COR = {
    CHEIO: 'success',
    EM_USO: 'warning',
    VAZIO: 'default',
};

// Vencido/próximo do vencimento só importa pra frasco com conteúdo — um
// frasco vazio não tem nada a perder, mesmo com validade passada.
const situacaoValidade = (f) => {
    if (!f.dataValidade || f.status === 'VAZIO') return null;
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const validade = new Date(f.dataValidade + 'T00:00:00');
    const diasRestantes = Math.round((validade - hoje) / 86400000);
    if (diasRestantes < 0) return 'vencido';
    if (diasRestantes <= 30) return 'proximo';
    return null;
};

const SITUACAO_ESTILO = {
    vencido: { color: '#C62828', fontWeight: 'bold' },
    proximo: { color: '#E65100', fontWeight: 'bold' },
};

// Detalhamento por frasco — status, quantidade restante, lote e validade
// individuais. Tem dois modos:
// - reagente: lista todos os frascos de um reagente (chip "Frascos" na
//   listagem do Inventário).
// - conferencia: lista apenas o(s) frasco(s) que uma conferência
//   específica criou ou alterou (tabela de Últimas Conferências).
const FrascosDetalheDialog = ({ open, onClose, reagente, conferencia, onFrascoAjustado }) => {
    const [frascos, setFrascos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [frascoEmEdicao, setFrascoEmEdicao] = useState(null);

    const modoConferencia = !!conferencia;
    const nome = modoConferencia ? conferencia.nomeReagente : reagente?.nome;
    const unidade = modoConferencia ? conferencia.unidadeReagente : reagente?.unidade;

    const carregarFrascos = useCallback(() => {
        setLoading(true);
        const busca = modoConferencia
            ? getFrascosPorConferencia(conferencia.id)
            : reagente ? getFrascosPorReagente(reagente.id) : Promise.resolve([]);
        return busca
            .then((lista) => setFrascos(lista || []))
            .catch(() => setFrascos([]))
            .finally(() => setLoading(false));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [reagente, conferencia]);

    useEffect(() => {
        if (!open) return;
        carregarFrascos();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, reagente, conferencia]);

    if (!reagente && !conferencia) return null;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>Frascos — {nome}</DialogTitle>
            <DialogContent>
                {modoConferencia && conferencia.detalheContagem && (
                    <Alert severity="info" sx={{ mb: 2 }}>
                        {conferencia.detalheContagem}
                    </Alert>
                )}
                {loading ? (
                    <Box display="flex" justifyContent="center" p={3}>
                        <CircularProgress size={24} sx={{ color: '#4CAF50' }} />
                    </Box>
                ) : frascos.length === 0 ? (
                    <Typography color="text.secondary">
                        {modoConferencia
                            ? conferencia.diferenca === 0
                                ? 'Esta conferência não alterou nenhum frasco (sem divergência).'
                                : 'Não foi possível recuperar o(s) frasco(s) desta conferência — provavelmente um registro anterior a esta funcionalidade.'
                            : 'Nenhum frasco registrado para este reagente.'}
                    </Typography>
                ) : (
                    <TableContainer component={Paper} elevation={0}>
                        <Table size="small">
                            <TableHead>
                                <TableRow sx={{ bgcolor: '#4CAF50' }}>
                                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Status</TableCell>
                                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Quantidade</TableCell>
                                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Lote</TableCell>
                                    <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Validade</TableCell>
                                    {!modoConferencia && (
                                        <TableCell sx={{ color: 'white', fontWeight: 'bold' }}>Ações</TableCell>
                                    )}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {frascos.map((f) => {
                                    const naoConfirmado = f.lote && f.lote.startsWith(MARCADOR_NAO_CONFIRMADO);
                                    const situacao = situacaoValidade(f);
                                    return (
                                        <TableRow key={f.id} hover sx={naoConfirmado ? { bgcolor: '#FFF8E1' } : undefined}>
                                            <TableCell>
                                                <Chip
                                                    label={STATUS_LABEL[f.status] || f.status}
                                                    color={STATUS_COR[f.status] || 'default'}
                                                    size="small"
                                                />
                                            </TableCell>
                                            <TableCell sx={{ fontSize: '0.85rem' }}>
                                                {f.quantidadeAtual} / {f.capacidadeMaxima} {unidade || ''}
                                                {f.observacaoAjuste && (
                                                    <Tooltip title={f.observacaoAjuste}>
                                                        <Chip label="ajustado" size="small" color="warning" variant="outlined" sx={{ ml: 0.5 }} />
                                                    </Tooltip>
                                                )}
                                            </TableCell>
                                            {naoConfirmado ? (
                                                <TableCell colSpan={2} sx={{ fontSize: '0.8rem' }}>
                                                    <Tooltip title="Este frasco foi criado a partir de um ajuste de conferência. O lote e a validade reais não são conhecidos; os valores exibidos são apenas os mais recentes cadastrados para o reagente.">
                                                        <Chip label="Lote e validade não confirmados" size="small" color="warning" variant="outlined" />
                                                    </Tooltip>
                                                </TableCell>
                                            ) : (
                                                <>
                                                    <TableCell sx={{ fontSize: '0.85rem' }}>{f.lote || '-'}</TableCell>
                                                    <TableCell sx={{ fontSize: '0.85rem', ...(SITUACAO_ESTILO[situacao] || {}) }}>
                                                        {formatarData(f.dataValidade)}
                                                        {situacao === 'vencido' && (
                                                            <Tooltip title="Este frasco tem conteúdo e já venceu.">
                                                                <span> — vencido</span>
                                                            </Tooltip>
                                                        )}
                                                        {situacao === 'proximo' && (
                                                            <Tooltip title="Este frasco tem conteúdo e vence em até 30 dias.">
                                                                <span> — vence em breve</span>
                                                            </Tooltip>
                                                        )}
                                                    </TableCell>
                                                </>
                                            )}
                                            {!modoConferencia && (
                                                <TableCell>
                                                    <Tooltip title="Editar frasco">
                                                        <IconButton size="small" onClick={() => setFrascoEmEdicao(f)}>
                                                            <EditOutlinedIcon fontSize="small" sx={{ color: '#4CAF50' }} />
                                                        </IconButton>
                                                    </Tooltip>
                                                </TableCell>
                                            )}
                                        </TableRow>
                                    );
                                })}
                            </TableBody>
                        </Table>
                    </TableContainer>
                )}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Fechar</Button>
            </DialogActions>

            <AjustarFrascoDialog
                open={!!frascoEmEdicao}
                frasco={frascoEmEdicao}
                unidade={unidade}
                onClose={() => setFrascoEmEdicao(null)}
                onSuccess={() => {
                    carregarFrascos();
                    if (onFrascoAjustado) onFrascoAjustado();
                }}
            />
        </Dialog>
    );
};

export default FrascosDetalheDialog;

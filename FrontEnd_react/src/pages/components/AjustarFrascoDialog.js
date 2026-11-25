import React, { useState, useEffect } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    TextField, Button, Typography, Alert, CircularProgress,
    MenuItem, Select, InputLabel, FormControl, Box
} from '@mui/material';
import { ajustarFrasco } from '../../services/frascoReagenteService';
import { getMotivosAjuste } from '../../services/reagenteService';
import { MOTIVO_AJUSTE_LABELS } from './ConferenciaEstoqueDialog';

// Ajusta um frasco específico — diferente da conferência (que reconcilia o
// reagente inteiro e deixa o sistema escolher os frascos pelo FEFO), aqui
// quem registra decide qual frasco é afetado: para marcar que ESSE frasco
// quebrou, derramou, ou teve parte consumida fora do fluxo normal, e/ou
// para corrigir lote e validade quando eles não são conhecidos com certeza
// (ex.: frasco criado a partir de uma sobra de conferência).
const AjustarFrascoDialog = ({ open, onClose, frasco, unidade, onSuccess }) => {
    const [lote, setLote] = useState('');
    const [dataValidade, setDataValidade] = useState('');
    const [quantidadeAtual, setQuantidadeAtual] = useState('');
    const [motivo, setMotivo] = useState('');
    const [observacao, setObservacao] = useState('');
    const [motivos, setMotivos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [erro, setErro] = useState('');

    useEffect(() => {
        getMotivosAjuste().then(setMotivos).catch(() => setMotivos([]));
    }, []);

    useEffect(() => {
        if (open && frasco) {
            setLote(frasco.lote || '');
            setDataValidade(frasco.dataValidade || '');
            setQuantidadeAtual(String(frasco.quantidadeAtual));
            setMotivo('');
            setObservacao('');
            setErro('');
        }
    }, [open, frasco]);

    if (!frasco) return null;

    const reduzindo = Number(quantidadeAtual) < frasco.quantidadeAtual;

    const handleSalvar = async () => {
        setErro('');

        const novaQuantidade = Number(quantidadeAtual);
        if (Number.isNaN(novaQuantidade) || novaQuantidade < 0) {
            setErro('Quantidade inválida.');
            return;
        }
        if (novaQuantidade > frasco.quantidadeAtual) {
            setErro('Este ajuste só permite reduzir a quantidade do frasco. Para repor estoque, use a reposição.');
            return;
        }
        if (reduzindo && !motivo) {
            setErro('Motivo é obrigatório para reduzir a quantidade do frasco.');
            return;
        }
        if (motivo === 'OUTRO' && !observacao.trim()) {
            setErro('Descreva o motivo em "Observação" ao selecionar "Outro".');
            return;
        }

        setLoading(true);
        try {
            await ajustarFrasco(frasco.id, {
                lote: lote || null,
                dataValidade: dataValidade || null,
                quantidadeAtual: novaQuantidade,
                motivo: reduzindo ? motivo : null,
                observacao: reduzindo ? observacao || null : null,
            });
            if (onSuccess) onSuccess();
            onClose();
        } catch (error) {
            setErro(error?.mensagem || error?.message || 'Erro ao ajustar frasco.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
            <DialogTitle>Editar Frasco</DialogTitle>
            <DialogContent>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                    Corrija o lote e a validade se não estiverem certos, e/ou reduza a quantidade
                    restante para registrar quebra, derrame, extravio ou consumo pontual desse frasco
                    específico. Não é possível aumentar a quantidade aqui — para repor estoque, use a
                    reposição.
                </Typography>

                <TextField
                    fullWidth
                    label="Lote"
                    value={lote}
                    onChange={(e) => setLote(e.target.value)}
                    margin="normal"
                />
                <TextField
                    fullWidth
                    label="Validade"
                    type="date"
                    value={dataValidade}
                    onChange={(e) => setDataValidade(e.target.value)}
                    margin="normal"
                    InputLabelProps={{ shrink: true }}
                />
                <TextField
                    fullWidth
                    label={`Quantidade restante nesse frasco${unidade ? ` (${unidade})` : ''}`}
                    type="number"
                    value={quantidadeAtual}
                    onChange={(e) => setQuantidadeAtual(e.target.value)}
                    margin="normal"
                    helperText={`Atualmente: ${frasco.quantidadeAtual} / ${frasco.capacidadeMaxima} ${unidade || ''}`}
                />

                {reduzindo && (
                    <Box>
                        <FormControl fullWidth margin="normal">
                            <InputLabel>Motivo</InputLabel>
                            <Select value={motivo} label="Motivo" onChange={(e) => setMotivo(e.target.value)}>
                                {motivos.map((m) => (
                                    <MenuItem key={m} value={m}>
                                        {MOTIVO_AJUSTE_LABELS[m] || m}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                        <TextField
                            fullWidth
                            label={motivo === 'OUTRO' ? 'Observação (obrigatória para "Outro")' : 'Observação (opcional)'}
                            value={observacao}
                            onChange={(e) => setObservacao(e.target.value)}
                            margin="normal"
                            multiline
                            rows={2}
                        />
                    </Box>
                )}

                {erro && <Alert severity="error" sx={{ mt: 1 }}>{erro}</Alert>}
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose}>Cancelar</Button>
                <Button
                    variant="contained"
                    onClick={handleSalvar}
                    disabled={loading}
                    startIcon={loading ? <CircularProgress size={16} /> : null}
                >
                    Salvar
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default AjustarFrascoDialog;

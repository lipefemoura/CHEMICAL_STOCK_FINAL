import React, { useState, useEffect } from 'react';
import {
    Dialog, DialogTitle, DialogContent, DialogActions,
    TextField, Button, Typography, Alert, CircularProgress,
    MenuItem, Select, InputLabel, FormControl
} from '@mui/material';
import { editarConferencia, getMotivosAjuste } from '../../services/reagenteService';
import { MOTIVO_AJUSTE_LABELS } from './ConferenciaEstoqueDialog';

// Corrige motivo/observação de uma conferência já registrada. Nunca mexe
// em quantidade/diferença — isso reescreveria o que de fato aconteceu no
// estoque. Se o usuário já tinha corrigido antes, o valor original
// continua sendo o da primeira vez (não é sobrescrito de novo).
const EditarConferenciaDialog = ({ open, onClose, conferencia, onSuccess }) => {
    const [motivo, setMotivo] = useState('');
    const [observacao, setObservacao] = useState('');
    const [motivos, setMotivos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [erro, setErro] = useState('');

    useEffect(() => {
        getMotivosAjuste().then(setMotivos).catch(() => setMotivos([]));
    }, []);

    useEffect(() => {
        if (open && conferencia) {
            setMotivo(conferencia.motivo || '');
            setObservacao(conferencia.observacao || '');
            setErro('');
        }
    }, [open, conferencia]);

    if (!conferencia) return null;

    const handleSalvar = async () => {
        setLoading(true);
        setErro('');
        try {
            await editarConferencia(conferencia.id, {
                motivo: motivo || null,
                observacao: observacao || null,
            });
            if (onSuccess) onSuccess();
            onClose();
        } catch (error) {
            setErro(error?.mensagem || error?.message || 'Erro ao corrigir conferência.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
            <DialogTitle>Corrigir Conferência — {conferencia.nomeReagente}</DialogTitle>
            <DialogContent>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                    Só o motivo e a observação podem ser corrigidos. A quantidade contada e a diferença
                    registradas não mudam — elas refletem o que de fato foi encontrado nessa conferência.
                </Typography>

                {conferencia.editadoEm && (
                    <Alert severity="info" sx={{ mt: 1, mb: 1 }}>
                        Já corrigida antes por {conferencia.editadoPor}. Motivo original:{' '}
                        {conferencia.motivoOriginal ? (MOTIVO_AJUSTE_LABELS[conferencia.motivoOriginal] || conferencia.motivoOriginal) : '—'}.
                    </Alert>
                )}

                <FormControl fullWidth margin="normal">
                    <InputLabel>Motivo</InputLabel>
                    <Select value={motivo} label="Motivo" onChange={(e) => setMotivo(e.target.value)}>
                        <MenuItem value="">
                            <em>Sem divergência</em>
                        </MenuItem>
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
                    Salvar correção
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default EditarConferenciaDialog;

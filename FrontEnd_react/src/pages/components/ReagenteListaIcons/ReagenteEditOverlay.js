import React, { useState, useEffect } from 'react';
import {
    Box, Modal, Typography, Autocomplete, IconButton,
    TextField, Button, Alert, MenuItem, Select, InputLabel, FormControl
} from '@mui/material';
import { FaTimes } from 'react-icons/fa';
import { atualizarReagenteParcial, verificarIncompatibilidade } from '../../../services/reagenteService';

const ReagenteEditOverlay = ({ open, onClose, reagente, onSave }) => {

    const [editReagente, setEditReagente] = useState({
        nome: reagente?.nome || '',
        dataValidade: reagente?.dataValidade || '',
        marca: reagente?.marca || '',
        lote: reagente?.lote || '',
        localizacao: reagente?.localizacao || '',
        quantidadeMinima: reagente?.quantidadeMinima ?? '',
        unidadeQuantidadeMinima: reagente?.unidadeQuantidadeMinima || 'FRASCOS',
        id: reagente?.id || null
    });

    const [message, setMessage] = useState('');
    const [avisosIncompatibilidade, setAvisosIncompatibilidade] = useState([]);

    // Atualiza quando o reagente muda
    useEffect(() => {
        if (reagente) {
            setEditReagente({
                nome: reagente.nome || '',
                dataValidade: reagente.dataValidade || '',
                marca: reagente.marca || '',
                lote: reagente.lote || '',
                localizacao: reagente.localizacao || '',
                quantidadeMinima: reagente.quantidadeMinima ?? '',
                unidadeQuantidadeMinima: reagente.unidadeQuantidadeMinima || 'FRASCOS',
                id: reagente.id
            });
        }
    }, [reagente]);

    // Verifica incompatibilidade química quando a localização muda
    useEffect(() => {
        const verificar = async () => {
            if (!editReagente.localizacao || !reagente?.tipo) {
                setAvisosIncompatibilidade([]);
                return;
            }
            try {
                const avisos = await verificarIncompatibilidade(
                    editReagente.localizacao,
                    reagente.tipo,
                    editReagente.id
                );
                setAvisosIncompatibilidade(avisos || []);
            } catch (error) {
                console.error('Erro ao verificar incompatibilidade:', error);
            }
        };
        verificar();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [editReagente.localizacao]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setEditReagente((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSave = async () => {
        try {
            if (!editReagente.id) {
                setMessage('ID do reagente não está definido.');
                return;
            }

            const updatedData = {
                nome: editReagente.nome,
                dataValidade: editReagente.dataValidade,
                marca: editReagente.marca,
                lote: editReagente.lote,
                localizacao: editReagente.localizacao,
                quantidadeMinima: editReagente.quantidadeMinima === '' ? null : Number(editReagente.quantidadeMinima),
                unidadeQuantidadeMinima: editReagente.quantidadeMinima === '' ? null : editReagente.unidadeQuantidadeMinima
            };

            const updatedReagente = await atualizarReagenteParcial(editReagente.id, updatedData);
            if (typeof onSave === 'function') onSave(updatedReagente);
            setMessage('Reagente atualizado com sucesso!');
            setTimeout(() => setMessage(''), 3000);
            onClose();
        } catch (error) {
            setMessage('Erro ao atualizar reagente: ' + (error?.mensagem || error?.message || ''));
        }
    };

    return (
        <Modal open={open} onClose={onClose}>
            <Box sx={{
                position: 'absolute', top: '50%', left: '50%',
                transform: 'translate(-50%, -50%)',
                bgcolor: 'white', boxShadow: 24, p: 4,
                borderRadius: 2, maxWidth: '800px', width: '100%'
            }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6">Editar Reagente</Typography>
                    <IconButton onClick={onClose}>
                        <FaTimes style={{ color: '#666', fontSize: '20px' }} />
                    </IconButton>
                </Box>

                <TextField
                    label="Nome"
                    name="nome"
                    value={editReagente.nome}
                    onChange={handleChange}
                    fullWidth
                    margin="normal"
                />
                <TextField
                    label="Data de Validade"
                    name="dataValidade"
                    type="date"
                    value={editReagente.dataValidade}
                    onChange={handleChange}
                    fullWidth
                    margin="normal"
                    InputLabelProps={{ shrink: true }}
                />
                <TextField
                    label="Marca"
                    name="marca"
                    value={editReagente.marca}
                    onChange={handleChange}
                    fullWidth
                    margin="normal"
                />
                <TextField
                    label="Lote"
                    name="lote"
                    value={editReagente.lote}
                    onChange={handleChange}
                    fullWidth
                    margin="normal"
                />
                <TextField
                    label="Localização"
                    name="localizacao"
                    value={editReagente.localizacao}
                    onChange={handleChange}
                    fullWidth
                    margin="normal"
                />
                <Box display="flex" gap={2} mt={2}>
                    <TextField
                        label="Quantidade mínima em estoque (opcional)"
                        name="quantidadeMinima"
                        type="number"
                        value={editReagente.quantidadeMinima}
                        onChange={handleChange}
                        fullWidth
                        helperText="Quando o estoque cair para esse valor ou abaixo, o reagente aparece como estoque baixo no inventário."
                    />
                    <FormControl sx={{ minWidth: 200 }} disabled={editReagente.quantidadeMinima === ''}>
                        <InputLabel>Medido em</InputLabel>
                        <Select
                            name="unidadeQuantidadeMinima"
                            value={editReagente.unidadeQuantidadeMinima}
                            label="Medido em"
                            onChange={handleChange}
                        >
                            <MenuItem value="FRASCOS">Frascos</MenuItem>
                            <MenuItem value="VOLUME">Volume total ({reagente?.unidadeReagente || 'unidade do reagente'})</MenuItem>
                        </Select>
                    </FormControl>
                </Box>

                {avisosIncompatibilidade.length > 0 && (
                    <Alert severity="warning" sx={{ mt: 1 }}>
                        Já há reagente(s) quimicamente incompatível(is) nesta localização: {avisosIncompatibilidade.join(', ')}.
                    </Alert>
                )}

                {message && (
                    <Typography variant="body2" color="error" mt={2}>
                        {message}
                    </Typography>
                )}

                <Box display="flex" justifyContent="flex-end" mt={3}>
                    <Button variant="contained" color="primary" onClick={handleSave}>
                        Salvar
                    </Button>
                </Box>
            </Box>
        </Modal>
    );
};

export default ReagenteEditOverlay;

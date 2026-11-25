import React, { useState, useEffect } from 'react';
import {
    Box, Modal, Typography, IconButton,
    TextField, Button
} from '@mui/material';
import { FaTimes } from 'react-icons/fa';
import { atualizarProcedimentoParcial } from '../../../services/ProcedimentoService';

const ProcedimentoEditOverlay = ({ open, onClose, procedimento, onSave }) => {
    // Estado para armazenar os dados do procedimento a ser editado
    const [editProcedimento, setEditProcedimento] = useState({
        nomeProcedimento: procedimento?.nomeProcedimento || '',
        descricaoProcedimento: procedimento?.descricaoProcedimento || '',
        id: procedimento?.id || null,
    });

    const [message, setMessage] = useState('');

    // Atualiza o estado quando o componente recebe um novo procedimento como prop
    useEffect(() => {
        if (procedimento) {
            setEditProcedimento({
                nomeProcedimento: procedimento.nomeProcedimento || '',
                descricaoProcedimento: procedimento.descricaoProcedimento || '',
                id: procedimento.id,
            });
        }
    }, [procedimento]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setEditProcedimento((prev) => ({
            ...prev,
            [name]: value || '',
        }));
    };

    const handleSave = async () => {
        try {
            if (!editProcedimento || !editProcedimento.id) {
                console.error('ID do procedimento não está definido');
                setMessage('ID do procedimento não está definido.');
                return;
            }

            const updatedData = {
                nomeProcedimento: editProcedimento.nomeProcedimento,
                descricaoProcedimento: editProcedimento.descricaoProcedimento,
            };

            const updatedProcedimento = await atualizarProcedimentoParcial(editProcedimento.id, updatedData);

            if (typeof onSave === 'function') {
                onSave(updatedProcedimento);
            } else {
                console.warn("Função onSave não foi passada para o componente ProcedimentoEditOverlay");
            }

            setMessage('Procedimento atualizado com sucesso!');
            setTimeout(() => setMessage(''), 3000);
            onClose();
        } catch (error) {
            console.error('Erro ao atualizar procedimento:', error);
            setMessage('Erro ao atualizar procedimento: ' + (error?.mensagem || error?.message || ''));
        }
    };

    return (
        <Modal open={open} onClose={onClose}>
            <Box
                sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    bgcolor: 'white',
                    boxShadow: 24,
                    p: 4,
                    borderRadius: 2,
                    outline: 'none',
                    maxWidth: '800px',
                    width: '100%',
                }}
            >
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6" component="h2">
                        Editar Procedimento
                    </Typography>
                    <IconButton onClick={onClose}>
                        <FaTimes style={{ color: '#666', fontSize: '20px' }} />
                    </IconButton>
                </Box>

                <TextField
                    label="Nome do Procedimento"
                    name="nomeProcedimento"
                    value={editProcedimento.nomeProcedimento}
                    onChange={handleChange}
                    fullWidth
                    margin="normal"
                />
                <TextField
                    label="Descrição Geral"
                    name="descricaoProcedimento"
                    value={editProcedimento.descricaoProcedimento}
                    onChange={handleChange}
                    fullWidth
                    multiline
                    rows={4}
                    margin="normal"
                />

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

export default ProcedimentoEditOverlay;

import React, { useState, useEffect } from 'react';
import { Box, Modal, Typography, IconButton, TextField, Button } from '@mui/material';
import { FaTimes } from 'react-icons/fa';
import { atualizarMatriz } from '../../../services/MatrizService';

const MatrizEditOverlay = ({ open, onClose, matriz, onSave }) => {
    const [nomeMatriz, setNomeMatriz] = useState(matriz?.nomeMatriz || '');
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (matriz) setNomeMatriz(matriz.nomeMatriz || '');
    }, [matriz]);

    const handleSave = async () => {
        try {
            if (!matriz?.id) {
                setMessage('ID da matriz não está definido.');
                return;
            }

            const atualizada = await atualizarMatriz(matriz.id, { nomeMatriz });

            if (typeof onSave === 'function') onSave(atualizada);

            setMessage('Matriz atualizada com sucesso!');
            setTimeout(() => setMessage(''), 2000);
            onClose();
        } catch (error) {
            setMessage('Erro ao atualizar matriz: ' + (error?.mensagem || error?.message || ''));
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
                    maxWidth: '500px',
                    width: '95%',
                }}
            >
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6">Editar Matriz</Typography>
                    <IconButton onClick={onClose}>
                        <FaTimes style={{ color: '#666', fontSize: 20 }} />
                    </IconButton>
                </Box>

                <TextField
                    label="Nome da Matriz"
                    value={nomeMatriz}
                    onChange={(e) => setNomeMatriz(e.target.value)}
                    fullWidth
                    margin="normal"
                />

                {message && (
                    <Typography color="error" mt={2}>{message}</Typography>
                )}

                <Box mt={3} display="flex" justifyContent="flex-end">
                    <Button variant="contained" color="primary" onClick={handleSave}>
                        Salvar
                    </Button>
                </Box>
            </Box>
        </Modal>
    );
};

export default MatrizEditOverlay;

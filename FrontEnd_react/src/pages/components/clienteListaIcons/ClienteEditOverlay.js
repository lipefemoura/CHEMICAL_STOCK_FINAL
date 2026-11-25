import React, { useState, useEffect } from 'react';
import { Box, Modal, Typography, IconButton, TextField, Button } from '@mui/material';
import { FaTimes } from 'react-icons/fa';
import { atualizarCliente } from '../../../services/ClienteService';

const ClienteEditOverlay = ({ open, onClose, cliente, onSave }) => {
    const [editCliente, setEditCliente] = useState({
        nome: cliente?.nome || '',
        email: cliente?.email || '',
        CNPJ: cliente?.CNPJ || '',
        telefone: cliente?.telefone || '',
        id: cliente?.id || null,
    });

    const [message, setMessage] = useState('');

    useEffect(() => {
        if (cliente) {
            setEditCliente({
                nome: cliente.nome || '',
                email: cliente.email || '',
                CNPJ: cliente.CNPJ || '',
                telefone: cliente.telefone || '',
                id: cliente.id,
            });
        }
    }, [cliente]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setEditCliente((prev) => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
        try {
            if (!editCliente.id) {
                setMessage('ID do cliente não está definido.');
                return;
            }

            const atualizado = await atualizarCliente(editCliente.id, {
                nome: editCliente.nome,
                email: editCliente.email,
                CNPJ: editCliente.CNPJ,
                telefone: editCliente.telefone,
            });

            if (typeof onSave === 'function') onSave(atualizado);

            setMessage('Cliente atualizado com sucesso!');
            setTimeout(() => setMessage(''), 2000);
            onClose();
        } catch (error) {
            setMessage('Erro ao atualizar cliente: ' + (error?.mensagem || error?.message || ''));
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
                    maxWidth: '600px',
                    width: '95%',
                }}
            >
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6">Editar Cliente</Typography>
                    <IconButton onClick={onClose}>
                        <FaTimes style={{ color: '#666', fontSize: 20 }} />
                    </IconButton>
                </Box>

                <TextField
                    label="Nome"
                    name="nome"
                    value={editCliente.nome}
                    onChange={handleChange}
                    fullWidth
                    margin="normal"
                />
                <TextField
                    label="Email"
                    name="email"
                    value={editCliente.email}
                    onChange={handleChange}
                    fullWidth
                    margin="normal"
                />
                <TextField
                    label="CNPJ"
                    name="CNPJ"
                    value={editCliente.CNPJ}
                    onChange={handleChange}
                    fullWidth
                    margin="normal"
                />
                <TextField
                    label="Telefone"
                    name="telefone"
                    value={editCliente.telefone}
                    onChange={handleChange}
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

export default ClienteEditOverlay;

import React, { useState } from 'react';
import { Alert, Box, Button, Modal, Typography } from '@mui/material';

const AnaliseExcluirOverlay = ({ open, onClose, onDelete, reagente }) => {
    const [erro, setErro] = useState('');
    const [excluindo, setExcluindo] = useState(false);

    const handleClose = () => {
        setErro('');
        onClose();
    };

    const handleDelete = async () => {
        setErro('');
        setExcluindo(true);
        try {
            if (onDelete && typeof onDelete === 'function') {
                await onDelete(reagente.id); // Passa o ID da análise para a função de delete
            }
            onClose(); // Fecha o overlay após a exclusão
            window.location.reload(); // Recarrega a página para refletir as mudanças
        } catch (error) {
            setErro(error?.mensagem || 'Não foi possível excluir o reagente.');
        } finally {
            setExcluindo(false);
        }
    };

    return (
        <Modal open={open} onClose={handleClose}>
            <Box
                sx={{
                    position: 'absolute',
                    top: '50%',
                    left: '50%',
                    transform: 'translate(-50%, -50%)',
                    width: 400,
                    bgcolor: 'background.paper',
                    boxShadow: 24,
                    p: 4,
                    borderRadius: 2,
                }}
            >
                <Typography variant="h6" component="h2">
                    Confirmar Exclusão
                </Typography>
                <Typography sx={{ mt: 2 }}>
                    Você tem certeza que deseja excluir a análise "{reagente.nome}"?
                </Typography>
                {erro && (
                    <Alert severity="error" sx={{ mt: 2 }}>
                        {erro}
                    </Alert>
                )}
                <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                    {erro ? (
                        <Button variant="contained" color="primary" onClick={handleClose}>
                            Entendi
                        </Button>
                    ) : (
                        <>
                            <Button variant="outlined" color="primary" onClick={handleClose}>
                                Cancelar
                            </Button>
                            <Button
                                variant="contained"
                                color="error"
                                onClick={handleDelete}
                                disabled={excluindo}
                                sx={{ ml: 2 }}
                            >
                                {excluindo ? 'Excluindo...' : 'Excluir'}
                            </Button>
                        </>
                    )}
                </Box>
            </Box>
        </Modal>
    );
};

export default AnaliseExcluirOverlay;

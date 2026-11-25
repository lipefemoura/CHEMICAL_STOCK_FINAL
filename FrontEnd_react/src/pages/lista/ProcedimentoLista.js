import { FaEye, FaEdit, FaTrashAlt } from 'react-icons/fa';
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import ProcedimentoDetailOverlay from '../components/procedimentosListaIcons/ProcedimentoDetailOverlay';
import ProcedimentoEditOverlay from '../components/procedimentosListaIcons/ProcedimentoEditOverlay';
import ProcedimentoExcluirOverlay from '../components/procedimentosListaIcons/ProcedimentoExcluirOverlay';
import { getTodosProcedimentos, deleteProcedimento } from '../../services/ProcedimentoService.js';
import { formatarData } from '../../utils/formatarData';

import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button,
    Box,
    IconButton,
    Typography,
    Paper,
} from '@mui/material';

const ProcedimentoLista = () => {
    const [procedimentos, setProcedimentos] = useState([]);
    const [openDeleteOverlay, setOpenDeleteOverlay] = useState(false);
    const [selectedProcedimento, setSelectedProcedimento] = useState(null);
    const [editOverlayOpen, setEditOverlayOpen] = useState(false);
    const [procedimentoToEdit, setProcedimentoToEdit] = useState(null);
    const [open, setOpen] = useState(false);

    const navigate = useNavigate();

    const handleOpenDeleteOverlay = (procedimento) => {
        setSelectedProcedimento(procedimento);
        setOpenDeleteOverlay(true);
    };

    const handleCloseDeleteOverlay = () => {
        setOpenDeleteOverlay(false);
        setSelectedProcedimento(null);
    };

    const handleDeleteProcedimento = async (id) => {
        await deleteProcedimento(id);
        setProcedimentos(prev => prev.filter(p => p.id !== id));
        handleCloseDeleteOverlay();
    };

    const handleEditClick = (procedimento) => {
        setProcedimentoToEdit(procedimento);
        setEditOverlayOpen(true);
    };

    const handleSave = (updatedProcedimento) => {
        setEditOverlayOpen(false);
        // Atualiza lista local
        setProcedimentos(prev =>
            prev.map(p => p.id === updatedProcedimento.id ? updatedProcedimento : p)
        );
    };

    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);

    useEffect(() => {
        const fetchProcedimentos = async () => {
            try {
                const data = await getTodosProcedimentos();
                setProcedimentos(Array.isArray(data) ? data : []);
            } catch (error) {
                console.error('Erro ao buscar procedimentos:', error);
            }
        };

        fetchProcedimentos();
    }, []);

    return (
        <PageLayout title="Lista de Procedimentos">
                <Box textAlign="center" mt={2} mb={2}>
                    <Typography variant="h4" component="h1" fontWeight="bold">
                        Lista de Procedimentos
                    </Typography>
                </Box>

                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Button
                        variant="contained"
                        color="success"
                        style={{ backgroundColor: '#4CAF50', color: '#fff', textTransform: 'none', fontWeight: 'bold' }}
                        startIcon={<span style={{ fontSize: '20px', fontWeight: 'bold' }}>+</span>}
                        onClick={() => navigate('/procedimentoCadastro')}
                    >
                        Cadastrar Procedimento
                    </Button>
                </Box>

                <Box display="flex" justifyContent="space-around" mt={2}>
                    <TableContainer component={Paper} style={{ marginTop: '20px', borderRadius: '10px', boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.1)' }}>
                        <Table>
                            <TableHead>
                                <TableRow style={{ backgroundColor: '#4CAF50' }}>
                                    {['Nome', 'Data Cadastro', 'Ações'].map((header) => (
                                        <TableCell key={header} style={{ color: '#fff', fontWeight: 'bold', fontSize: '16px', textAlign: 'center' }}>
                                            {header}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {procedimentos.map((procedimento) => (
                                    <TableRow
                                        key={procedimento.id}
                                        style={{ backgroundColor: '#fff', transition: 'background-color 0.3s' }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f1f1'}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#fff'}
                                    >
                                        <TableCell style={{ fontSize: '14px', textAlign: 'center' }}>{procedimento.nomeProcedimento}</TableCell>
                                        <TableCell style={{ fontSize: '14px', textAlign: 'center' }}>{formatarData(procedimento.dataCadastro)}</TableCell>
                                        <TableCell style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
                                            <IconButton onClick={() => { handleOpen(); setSelectedProcedimento(procedimento); }}>
                                                <FaEye style={{ color: '#666', fontSize: '18px' }} />
                                            </IconButton>
                                            <IconButton onClick={() => { handleEditClick(procedimento); }}>
                                                <FaEdit style={{ color: '#4CAF50', fontSize: '18px' }} />
                                            </IconButton>
                                            <IconButton onClick={() => handleOpenDeleteOverlay(procedimento)}>
                                                <FaTrashAlt style={{ color: '#e74c3c', fontSize: '18px' }} />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))}

                                {selectedProcedimento && (
                                    <ProcedimentoDetailOverlay
                                        open={open}
                                        onClose={handleClose}
                                        procedimento={selectedProcedimento}
                                    />
                                )}

                                <ProcedimentoEditOverlay
                                    open={editOverlayOpen}
                                    onClose={() => setEditOverlayOpen(false)}
                                    procedimento={procedimentoToEdit}
                                    onSave={handleSave}
                                />

                                {selectedProcedimento && (
                                    <ProcedimentoExcluirOverlay
                                        open={openDeleteOverlay}
                                        onClose={handleCloseDeleteOverlay}
                                        onDelete={handleDeleteProcedimento}
                                        procedimento={selectedProcedimento}
                                    />
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>
        </PageLayout>
    );
};

export default ProcedimentoLista;

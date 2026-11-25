
import { FaEye, FaEdit, FaTrashAlt } from 'react-icons/fa';
import React, { useState, useEffect } from 'react';
import FilterOverlay from '../components/FilterOverlay';
import { useNavigate } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import ContratoDetailOverlay from '../components/contratoListaIcons/ContratoDetailOverlay';
import ContratoEditOverlay from '../components/contratoListaIcons/ContratoEditOverlay';
import ContratoExcluirOverlay from '../components/contratoListaIcons/ContratoExcluirOverlay';
import { getContratos, deleteContrato } from '../../services/contratoService.js';
import { formatarData } from '../../utils/formatarData';



import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button,
    Typography,
    Paper,
    Box,
    IconButton,
} from '@mui/material';


const ContratoTable = () => {

    const [contratos, setContratos] = useState([]);
    const [contratoToEdit, setContratoToEdit] = useState(null);
    const [editOverlayOpen, setEditOverlayOpen] = useState(false);
    const [showFilter, setShowFilter] = useState(false);
    const navigate = useNavigate();
    const [selectedContratos, setSelectedContratos] = useState(null);
    const [openDeleteOverlay, setOpenDeleteOverlay] = useState(false);
    const [selectedContrato, setSelectedContrato] = useState(null);
    const [open, setOpen] = useState(false);
    const handleOpen = () => setOpen(true);
    const handleClose = () => setOpen(false);


    const handleOpenDeleteOverlay = (contratos) => {
        setSelectedContrato(contratos);
        setOpenDeleteOverlay(true);
    };

    const handleCloseDeleteOverlay = () => {
        setOpenDeleteOverlay(false);
        setSelectedContrato(null);
    };

    const fetchContratos = async () => {
        try {
            const data = await getContratos();
            setContratos(data);
        } catch (error) {
            console.error('Erro ao buscar contratos:', error);
        }
    };

    useEffect(() => {
        fetchContratos();
    }, []);

    const handleDeleteContrato = async (id) => {
        await deleteContrato(id);
        fetchContratos();
        handleCloseDeleteOverlay();
    };


    const handleEditClick = (contrato) => {
        setContratoToEdit(contrato);
        setEditOverlayOpen(true);
    };

    const handleSave = (updatedContratos) => {
        setEditOverlayOpen(false);
    };





    const handleCancelFilter = () => {
        setShowFilter(false);
    };
    const getStatusColor = (status) => {
        switch (status) {
            case 'ATIVO':
                return { backgroundColor: 'green', color: '#fff' };
            case 'CANCELADO':
                return { backgroundColor: 'yellow', color: '#000' };
            case 'PENDENTE':
                return { backgroundColor: 'red', color: '#fff' };
            default:
                return {};
        }
    };

    return (
        <PageLayout title="Lista de Ordens de Serviço">
            {({ toggleDrawer }) => (
              <>
                {/* Título da Página */}
                <Box textAlign="center" mt={2} mb={2}>
                    <Typography variant="h4" component="h1" fontWeight="bold">
                        Lista de Ordens de Serviço
                    </Typography>
                </Box>
                {/* Botões de Ação */}
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Button
                        variant="contained"
                        color="success"
                        style={{ backgroundColor: '#4CAF50', color: '#fff', textTransform: 'none', fontWeight: 'bold' }}
                        startIcon={<span style={{ fontSize: '20px', fontWeight: 'bold' }}>+</span>}
                        onClick={() => navigate('/contratoCadastro')}
                    >
                        Cadastrar Ordem de Serviço
                    </Button>

                    <Box display="flex" gap={2}>
                        <Button
                            variant="outlined"
                            style={{ color: '#4CAF50', borderColor: '#4CAF50', textTransform: 'none', fontWeight: 'bold' }}
                        >
                            Gerar Relatório
                        </Button>
                        <Button
                            variant="contained"
                            color="success"
                            style={{ backgroundColor: '#4CAF50', color: '#fff', textTransform: 'none', fontWeight: 'bold' }}
                            onClick={toggleDrawer}
                        >
                            Filtro
                        </Button>
                    </Box>
                </Box>



                <Box display="flex" justifyContent="space-around" mt={2}>

                    {/* Tabela de Contratos */}
                    <TableContainer component={Paper} style={{ marginTop: '20px', borderRadius: '10px', boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.1)' }}>
                        <Table>
                            <TableHead>
                                <TableRow style={{ backgroundColor: '#4CAF50' }}>
                                    {['Nome Contrato', 'Número Contrato', 'Quantidade de Análises', 'Data de Entrega', 'Nome Cliente', 'Status', 'Ações'].map((header) => (
                                        <TableCell key={header} style={{ color: '#fff', fontWeight: 'bold', fontSize: '16px', textAlign: 'center' }}>
                                            {header}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {contratos.map((contrato) => (
                                    <TableRow
                                        key={contrato.id}
                                        style={{ backgroundColor: '#fff', transition: 'background-color 0.3s' }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f1f1'}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#fff'}
                                    >
                                        <TableCell style={{ fontSize: '14px', textAlign: 'center' }}>{contrato.nomeContrato}</TableCell>
                                        <TableCell style={{ fontSize: '14px', textAlign: 'center' }}>{contrato.numeroContrato}</TableCell>
                                        <TableCell style={{ fontSize: '14px', textAlign: 'center' }}>{contrato.quantidadeAnalises}</TableCell>
                                        <TableCell style={{ fontSize: '14px', textAlign: 'center' }}>{formatarData(contrato.dataEntrega)}</TableCell>
                                        <TableCell style={{ fontSize: '14px', textAlign: 'center' }}>{contrato.cliente ? contrato.cliente.nome : ''}</TableCell>

                                        <TableCell>
                                            <Box
                                                sx={{
                                                    ...getStatusColor(contrato.statusContrato),
                                                    padding: '5px',
                                                    borderRadius: '15px',
                                                    textAlign: 'center',
                                                    fontSize: '14px',
                                                    width: '100px',
                                                    margin: '0 auto',
                                                    color: '#fff',
                                                    fontWeight: 'bold',
                                                }}
                                            >
                                                {contrato.statusContrato}
                                            </Box>
                                        </TableCell>
                                        <TableCell style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
                                            <IconButton
                                                onClick={() => {
                                                    handleOpen();
                                                    setSelectedContrato(contrato);
                                                }}
                                            >
                                                <FaEye style={{ color: '#666', fontSize: '18px' }} />
                                            </IconButton>

                                            <IconButton onClick={() => handleEditClick(contrato)}>
                                                <FaEdit style={{ color: '#666', fontSize: '18px' }} />
                                            </IconButton>

                                            <IconButton onClick={() => handleOpenDeleteOverlay(contrato)}>
                                                <FaTrashAlt style={{ color: '#e74c3c', fontSize: '18px' }} />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {selectedContrato && (
                                    <ContratoDetailOverlay
                                        open={open}
                                        onClose={handleClose}
                                        contratos={selectedContrato}
                                    />
                                )}

                                {contratoToEdit && (
                                    <ContratoEditOverlay
                                        open={editOverlayOpen}
                                        onClose={() => setEditOverlayOpen(false)}
                                        contrato={contratoToEdit}
                                        onSave={handleSave}
                                    />
                                )}


                                {selectedContrato && (
                                    <ContratoExcluirOverlay
                                        open={openDeleteOverlay}
                                        onClose={handleCloseDeleteOverlay}
                                        onDelete={handleDeleteContrato}
                                        contrato={selectedContrato}
                                    />
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>
              </>
            )}
        </PageLayout>
    );
};

export default ContratoTable;

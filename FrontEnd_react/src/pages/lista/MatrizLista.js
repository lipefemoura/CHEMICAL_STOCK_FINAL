
import { FaEdit, FaTrashAlt } from 'react-icons/fa';
import React, { useEffect, useState } from 'react';
import FilterOverlay from '../components/FilterOverlay';
import { useNavigate } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import MatrizEditOverlay from '../components/matrizListaIcons/MatrizEditOverlay';
import MatrizExcluirOverlay from '../components/matrizListaIcons/MatrizExcluirOverlay';
import { getCadastroMatrizes, deleteMatriz } from '../../services/MatrizService';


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





const MatrizTable = () => {

    const [matrizes, setMatrizes] = useState([]);

    const fetchMatrizes = async () => {
        try {
            const data = await getCadastroMatrizes();
            setMatrizes(data);
        } catch (error) {
            console.error('Erro ao buscar matrizes:', error);
        }
    };

    useEffect(() => {
        fetchMatrizes();
    }, []);

    const [showFilter, setShowFilter] = useState(false);
    const navigate = useNavigate();

    const [matrizToEdit, setMatrizToEdit] = useState(null);
    const [editOverlayOpen, setEditOverlayOpen] = useState(false);
    const [matrizToDelete, setMatrizToDelete] = useState(null);
    const [deleteOverlayOpen, setDeleteOverlayOpen] = useState(false);

    const handleDeleteMatriz = async (id) => {
        await deleteMatriz(id);
        setMatrizes((prev) => prev.filter((m) => m.id !== id));
    };

    return (
        <PageLayout title="Lista de Matrizes">
            {({ toggleDrawer }) => (
              <>
                {/* Título da Página */}
                <Box textAlign="center" mt={2} mb={2}>
                    <Typography variant="h4" component="h1" fontWeight="bold">
                        Lista de Matrizes
                    </Typography>
                </Box>
                {/* Botões de Ação */}
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Button
                        variant="contained"
                        color="success"
                        style={{ backgroundColor: '#4CAF50', color: '#fff', textTransform: 'none', fontWeight: 'bold' }}
                        startIcon={<span style={{ fontSize: '20px', fontWeight: 'bold' }}>+</span>}
                        onClick={() => navigate('/matrizCadastro')} // Adicione esta linha para redirecionar
                    >
                        Cadastrar Matriz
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
                            onClick={toggleDrawer} // Chama a função para alternar a sidebar
                        >
                            Filtro
                        </Button>
                    </Box>
                </Box>

                {/* Drawer para o filtro */}
              
              
                <Box display="flex" justifyContent="space-around" mt={2}>
                    <TableContainer component={Paper} style={{ marginTop: '20px', borderRadius: '10px', boxShadow: '0px 4px 20px rgba(0, 0, 0, 0.1)' }}>
                        <Table>
                            <TableHead>
                                <TableRow style={{ backgroundColor: '#4CAF50' }}>
                                    {/* Cabeçalhos da tabela */}
                                    {['ID', 'Nome', 'Ações'].map((header) => (
                                        <TableCell key={header} style={{ color: '#fff', fontWeight: 'bold', fontSize: '16px', textAlign: 'center' }}>
                                            {header}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {matrizes.map((matriz) => (
                                    <TableRow
                                        key={matriz.id}
                                        style={{ backgroundColor: '#fff', transition: 'background-color 0.3s' }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f1f1'}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#fff'}
                                    >
                                        <TableCell style={{ fontSize: '14px', textAlign: 'center' }}>{matriz.id}</TableCell>
                                        <TableCell style={{ fontSize: '14px', textAlign: 'center' }}>{matriz.nomeMatriz}</TableCell>
                                        <TableCell style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
                                            <IconButton onClick={() => { setMatrizToEdit(matriz); setEditOverlayOpen(true); }}>
                                                <FaEdit style={{ color: '#4CAF50', fontSize: '18px' }} />
                                            </IconButton>
                                            <IconButton onClick={() => { setMatrizToDelete(matriz); setDeleteOverlayOpen(true); }}>
                                                <FaTrashAlt style={{ color: '#e74c3c', fontSize: '18px' }} />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>

                {matrizToEdit && (
                    <MatrizEditOverlay
                        open={editOverlayOpen}
                        onClose={() => setEditOverlayOpen(false)}
                        matriz={matrizToEdit}
                        onSave={() => {
                            setEditOverlayOpen(false);
                            fetchMatrizes();
                        }}
                    />
                )}

                {matrizToDelete && (
                    <MatrizExcluirOverlay
                        open={deleteOverlayOpen}
                        onClose={() => setDeleteOverlayOpen(false)}
                        onDelete={handleDeleteMatriz}
                        matriz={matrizToDelete}
                    />
                )}
              </>
            )}
        </PageLayout>
    );
};

export default MatrizTable;

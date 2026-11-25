
import { FaEye, FaEdit, FaTrashAlt } from 'react-icons/fa';
import React, { useEffect, useState } from 'react';
import FilterOverlay from '../components/FilterOverlay';
import { useNavigate } from 'react-router-dom';
import PageLayout from '../components/PageLayout';
import { getAnalitos } from '../../services/AnalitoService';


import {
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button,
    Drawer,
    Typography,
    Pagination,
    Paper,
    Box,
    IconButton,
} from '@mui/material';





const AnalitoTable = () => {

    const [analitos, setAnalitos] = useState([]);

    useEffect(() => {
        const fetchAnalitos = async () => {
            try {
                const data = await getAnalitos();
                setAnalitos(data);
            } catch (error) {
                console.error('Erro ao buscar analitos:', error);
            }
        };

        fetchAnalitos();
    }, []);



    const [showFilter, setShowFilter] = useState(false);
    const navigate = useNavigate();

    return (
        <PageLayout title="Lista de Analitos">
            {({ toggleDrawer }) => (
              <>
                {/* Título da Página */}
                <Box textAlign="center" mt={2} mb={2}>
                    <Typography variant="h4" component="h1" fontWeight="bold">
                        Lista de Analitos
                    </Typography>
                </Box>
                {/* Botões de Ação */}
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Button
                        variant="contained"
                        color="success"
                        style={{ backgroundColor: '#4CAF50', color: '#fff', textTransform: 'none', fontWeight: 'bold' }}
                        startIcon={<span style={{ fontSize: '20px', fontWeight: 'bold' }}>+</span>}
                        onClick={() => navigate('/analitoCadastro')}
                    >
                        Cadastrar Analito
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
                                    {['ID', 'Classificação', 'Tipo', 'Subtipos', 'Ações'].map((header) => (
                                        <TableCell key={header} style={{ color: '#fff', fontWeight: 'bold', fontSize: '16px', textAlign: 'center' }}>
                                            {header}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {analitos.map((analito) => (
                                    <TableRow
                                        key={analito.id}
                                        style={{ backgroundColor: '#fff', transition: 'background-color 0.3s' }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f1f1'}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#fff'}
                                    >
                                        <TableCell style={{ fontSize: '14px', textAlign: 'center' }}>{analito.id}</TableCell>
                                        <TableCell style={{ fontSize: '14px', textAlign: 'center' }}>{analito.classificacao}</TableCell>
                                        <TableCell style={{ fontSize: '14px', textAlign: 'center' }}>{analito.tipoAnalito}</TableCell>
                                        <TableCell style={{ fontSize: '14px', textAlign: 'center' }}>{(analito.subtipos || []).join(', ')}</TableCell>
                                        <TableCell style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
                                            <IconButton>
                                                <FaEye style={{ color: '#666', fontSize: '18px' }} />
                                            </IconButton>
                                            <IconButton>
                                                <FaEdit style={{ color: '#4CAF50', fontSize: '18px' }} />
                                            </IconButton>
                                            <IconButton>
                                                <FaTrashAlt style={{ color: '#e74c3c', fontSize: '18px' }} />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>
              </>
            )}
        </PageLayout>
    );
};

export default AnalitoTable;

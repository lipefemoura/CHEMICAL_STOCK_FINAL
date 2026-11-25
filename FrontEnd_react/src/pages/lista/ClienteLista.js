import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaEdit, FaTrashAlt } from 'react-icons/fa';
import {
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Button, Box, IconButton, Typography, Paper, CircularProgress
} from '@mui/material';
import PageLayout from '../components/PageLayout';
import ClienteEditOverlay from '../components/clienteListaIcons/ClienteEditOverlay';
import ClienteExcluirOverlay from '../components/clienteListaIcons/ClienteExcluirOverlay';
import { getClientes, deleteCliente } from '../../services/ClienteService.js';

const ClienteLista = () => {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [clienteToEdit, setClienteToEdit] = useState(null);
  const [editOverlayOpen, setEditOverlayOpen] = useState(false);
  const [clienteToDelete, setClienteToDelete] = useState(null);
  const [deleteOverlayOpen, setDeleteOverlayOpen] = useState(false);
  const navigate = useNavigate();

  // 🔹 Função para carregar clientes do backend
  const fetchClientes = async () => {
    try {
      setLoading(true);
      const data = await getClientes();
      setClientes(data);
    } catch (error) {
      console.error('Erro ao buscar clientes:', error);
      alert('❌ Erro ao carregar a lista de clientes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClientes();
  }, []);

  // 🔹 Deletar cliente
  const handleDelete = async (id) => {
    await deleteCliente(id);
    fetchClientes();
  };

  return (
    <PageLayout title="Lista de Clientes">
        <Box textAlign="center" mt={2} mb={2}>
          <Typography variant="h4" fontWeight="bold">Lista de Clientes</Typography>
        </Box>

        {/* 🔹 Botão para cadastrar */}
        <Box display="flex" justifyContent="flex-end" mb={2}>
          <Button
            variant="contained"
            color="success"
            sx={{ backgroundColor: '#4CAF50', textTransform: 'none', fontWeight: 'bold' }}
            onClick={() => navigate('/clienteCadastro')}
          >
            + Cadastrar Cliente
          </Button>
        </Box>

        {/* 🔹 Loader enquanto busca dados */}
        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" mt={5}>
            <CircularProgress color="success" />
          </Box>
        ) : (
          <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: '0px 4px 20px rgba(0,0,0,0.1)' }}>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: '#4CAF50' }}>
                  {['ID', 'Nome', 'Email', 'CNPJ', 'Telefone', 'Ações'].map(header => (
                    <TableCell
                      key={header}
                      sx={{ color: '#fff', fontWeight: 'bold', textAlign: 'center' }}
                    >
                      {header}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>

              <TableBody>
                {clientes.length > 0 ? (
                  clientes.map(cliente => (
                    <TableRow key={cliente.id} sx={{ '&:hover': { backgroundColor: '#f1f1f1' } }}>
                      <TableCell align="center">{cliente.id}</TableCell>
                      <TableCell align="center">{cliente.nome}</TableCell>
                      <TableCell align="center">{cliente.email}</TableCell>
                      <TableCell align="center">{cliente.CNPJ}</TableCell>
                      <TableCell align="center">{cliente.telefone}</TableCell>
                      <TableCell align="center" sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
                        <IconButton onClick={() => { setClienteToEdit(cliente); setEditOverlayOpen(true); }}>
                          <FaEdit style={{ color: '#4CAF50' }} />
                        </IconButton>
                        <IconButton onClick={() => { setClienteToDelete(cliente); setDeleteOverlayOpen(true); }}>
                          <FaTrashAlt style={{ color: '#e74c3c' }} />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} align="center">
                      Nenhum cliente cadastrado.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {clienteToEdit && (
          <ClienteEditOverlay
            open={editOverlayOpen}
            onClose={() => setEditOverlayOpen(false)}
            cliente={clienteToEdit}
            onSave={() => {
              setEditOverlayOpen(false);
              fetchClientes();
            }}
          />
        )}

        {clienteToDelete && (
          <ClienteExcluirOverlay
            open={deleteOverlayOpen}
            onClose={() => setDeleteOverlayOpen(false)}
            onDelete={handleDelete}
            cliente={clienteToDelete}
          />
        )}
    </PageLayout>
  );
};

export default ClienteLista;

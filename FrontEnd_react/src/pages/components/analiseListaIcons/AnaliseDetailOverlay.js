import React, { useState, useEffect } from 'react';
import { Box, Modal, Typography, IconButton, Button, TextField } from '@mui/material';
import { FaTimes } from 'react-icons/fa';
import jsPDF from 'jspdf';
import { getQuantidadeAmostrasDaAnalise } from '../../../services/AnaliseService';

const AnaliseDetailOverlay = ({ open, onClose, analise }) => {
    const [quantidadeEtiquetas, setQuantidadeEtiquetas] = useState(1);
    const [quantidadeAmostras, setQuantidadeAmostras] = useState(0);

    useEffect(() => {
        if (analise?.id) {
            getQuantidadeAmostrasDaAnalise(analise.id)
                .then(qtd => setQuantidadeAmostras(qtd))
                .catch(err => {
                    console.error("Erro ao buscar quantidade de amostras:", err);
                    setQuantidadeAmostras(0);
                });
        }
    }, [analise]);


    const handleDownloadPDF = () => {
        const doc = new jsPDF({
            orientation: 'portrait',
            unit: 'mm',
            format: 'a4'
        });

        const labelWidth = 60; 
        const labelHeight = 70;
        const margin = 5;
        let x = margin;
        let y = margin;

        for (let i = 0; i < quantidadeEtiquetas; i++) {
            doc.setFillColor(40, 167, 69); // #28a745  fundo
            doc.setDrawColor(0, 0, 0); // Borda preta
            doc.setLineWidth(0.5);
            doc.rect(x, y, labelWidth, labelHeight, 'FD');

            doc.setTextColor(255, 255, 255);
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(16);
            doc.text('ChemLab', x + labelWidth / 2, y + 10, { align: 'center' });

            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal');
            const fields = [
                { label: 'Nº Análise', value: analise.id?.toString() || 'N/A' },
                { label: 'Cliente', value: analise.nomeCliente || 'N/A' },
                { label: 'Data', value: analise.dataCadastro || 'N/A' },
                { label: 'Matriz', value: analise.nomeMatriz || 'N/A' },
                { label: 'Qtd Amostras', value: analise.quantidadeAmostras?.toString() || quantidadeAmostras?.toString() || '0' }];

            fields.forEach((field, index) => {
                doc.text(field.label + ':', x + 5, y + 20 + (index * 10));
                doc.text(field.value, x + labelWidth - 5, y + 20 + (index * 10), { align: 'right' });
            });

            doc.setDrawColor(255, 255, 255);
            doc.line(x + 5, y + 15, x + labelWidth - 5, y + 15);

            x += labelWidth + margin;
            if (x + labelWidth > doc.internal.pageSize.width - margin) {
                x = margin;
                y += labelHeight + margin;
                if (y + labelHeight > doc.internal.pageSize.height - margin) {
                    doc.addPage();
                    x = margin;
                    y = margin;
                }
            }
        }

        doc.save('etiquetas.pdf');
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
                    width: '90%',
                }}
            >
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6" component="h2">
                        Detalhes da Análise
                    </Typography>
                    <IconButton onClick={onClose}>
                        <FaTimes style={{ color: '#666', fontSize: '20px' }} />
                    </IconButton>
                </Box>

                <Typography variant="body1">
                    <strong>Nome:</strong> {analise.nome || 'N/A'}
                </Typography>
                <Typography variant="body1">
                    <strong>Data de Cadastro:</strong> {analise.dataCadastro || 'N/A'}
                </Typography>
                <Typography variant="body1">
                    <strong>Cliente:</strong> {analise.nomeCliente || 'N/A'}
                </Typography>
                <Typography variant="body1">
                    <strong>Matriz:</strong> {analise.nomeMatriz || 'N/A'}
                </Typography>
                <Typography variant="body1">
                    <strong>Analitos:</strong> {analise.analitos ? analise.analitos.join(', ') : 'N/A'}
                </Typography>
                <Typography variant="body1">
                    <strong>Quantidade de Amostras:</strong> {analise.quantidadeAmostras}
                </Typography>
                <Typography variant="body1">
                    <strong>Status:</strong> {analise.statusAnalise || 'N/A'}
                </Typography>
                <Typography variant="body1">
                    <strong>contrato:</strong> {analise.contrato ? analise.contrato.nomeContrato : '' || 'N/A'}
                </Typography>

                <Box mt={3} display="flex" alignItems="center">
                    <TextField
                        label="Quantidade de Etiquetas"
                        type="number"
                        value={quantidadeEtiquetas}
                        onChange={(e) => setQuantidadeEtiquetas(parseInt(e.target.value) || 1)}
                        sx={{ mr: 2 }}
                    />
                    <Button variant="contained" color="primary" onClick={handleDownloadPDF}>
                        Baixar Etiquetas
                    </Button>
                </Box>
            </Box>
        </Modal>
    );
};

export default AnaliseDetailOverlay;
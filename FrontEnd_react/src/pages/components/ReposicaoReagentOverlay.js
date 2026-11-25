import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  TextField,
  Autocomplete,
  Grid,
  Divider,
} from "@mui/material";
import PageLayout from "../components/PageLayout.js";
import {
  getReagentes,
  atualizarReagente,
} from "../../services/reagenteService.js";

// Repor estoque é adicionar frascos novos a um reagente que já existe — não
// editar o reagente. Por isso nome/marca/tipo/unidade só aparecem como
// confirmação (somente leitura); o que é editável aqui é só o que muda a
// cada entrega: lote, validade e a quantidade/volume dos frascos novos.
const ReposicaoReagentOverlay = ({ onClose }) => {
  const [reagentes, setReagentes] = useState([]);
  const [selectedReagente, setSelectedReagente] = useState(null);
  const [lote, setLote] = useState("");
  const [dataValidade, setDataValidade] = useState("");
  const [quantidadeDeFrascos, setQuantidadeDeFrascos] = useState("");
  const [quantidadePorFrasco, setQuantidadePorFrasco] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    getReagentes()
      .then(setReagentes)
      .catch((error) => console.error("Erro ao carregar reagentes:", error));
  }, []);

  const handleSelecionarReagente = (event, value) => {
    setSelectedReagente(value);
    setLote("");
    setDataValidade("");
    setQuantidadeDeFrascos("");
    setQuantidadePorFrasco(value?.quantidadePorFrasco ?? "");
    setMessage("");
  };

  const handleSubmit = async () => {
    if (!selectedReagente) {
      setMessage("Selecione um reagente para repor o estoque.");
      return;
    }
    if (!lote || !dataValidade || !quantidadeDeFrascos || !quantidadePorFrasco) {
      setMessage("Preencha lote, validade, quantidade de frascos e volume por frasco.");
      return;
    }

    try {
      await atualizarReagente(selectedReagente.id, {
        lote,
        dataValidade,
        quantidadeDeFrascos: Number(quantidadeDeFrascos),
        quantidadePorFrasco: Number(quantidadePorFrasco),
      });

      setMessage("Estoque reposto com sucesso!");
      setSelectedReagente(null);
      setLote("");
      setDataValidade("");
      setQuantidadeDeFrascos("");
      setQuantidadePorFrasco("");
    } catch (error) {
      console.error("Erro ao repor estoque:", error);
      setMessage("Erro ao repor estoque. Tente novamente.");
    }
  };

  return (
    <PageLayout title="Reposição de Reagentes">
      <Box
        sx={{
          backgroundColor: "white",
          padding: "30px",
          borderRadius: "8px",
          boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
          maxWidth: "700px",
          margin: "0 auto",
        }}
      >
        <Typography variant="h4" gutterBottom align="center">
          Reposição de Reagentes
        </Typography>

        <Box component="form" sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <Autocomplete
            options={reagentes}
            getOptionLabel={(option) => option.nome}
            value={selectedReagente}
            onChange={handleSelecionarReagente}
            renderInput={(params) => (
              <TextField {...params} label="Reagente a repor" required margin="normal" />
            )}
          />

          {selectedReagente && (
            <>
              <Box sx={{ bgcolor: "#F5F5F5", borderRadius: 2, p: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Você está repondo estoque de:
                </Typography>
                <Grid container spacing={1}>
                  <Grid item xs={6}><Typography variant="body2"><strong>Nome:</strong> {selectedReagente.nome}</Typography></Grid>
                  <Grid item xs={6}><Typography variant="body2"><strong>Marca:</strong> {selectedReagente.marca}</Typography></Grid>
                  <Grid item xs={6}><Typography variant="body2"><strong>Tipo:</strong> {selectedReagente.tipo}</Typography></Grid>
                  <Grid item xs={6}><Typography variant="body2"><strong>Unidade:</strong> {selectedReagente.unidadeReagente}</Typography></Grid>
                </Grid>
              </Box>

              <Divider />

              <Typography variant="subtitle1" fontWeight="bold">
                Dados desta entrega
              </Typography>

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Lote (deste lote que está chegando)"
                    required
                    value={lote}
                    onChange={(e) => setLote(e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Validade deste lote"
                    type="date"
                    required
                    InputLabelProps={{ shrink: true }}
                    value={dataValidade}
                    onChange={(e) => setDataValidade(e.target.value)}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label="Quantidade de Frascos"
                    type="number"
                    required
                    fullWidth
                    value={quantidadeDeFrascos}
                    onChange={(e) => setQuantidadeDeFrascos(e.target.value)}
                  />
                </Grid>
                <Grid item xs={6}>
                  <TextField
                    label={`Volume por Frasco${selectedReagente.unidadeReagente ? ` (${selectedReagente.unidadeReagente})` : ""}`}
                    type="number"
                    required
                    fullWidth
                    value={quantidadePorFrasco}
                    onChange={(e) => setQuantidadePorFrasco(e.target.value)}
                  />
                </Grid>
              </Grid>
            </>
          )}

          {message && (
            <Typography variant="body2" color={message.includes("sucesso") ? "success.main" : "error"}>
              {message}
            </Typography>
          )}

          <Box display="flex" justifyContent="center" marginTop={2}>
            <Button variant="contained" onClick={handleSubmit} disabled={!selectedReagente}>
              Confirmar Reposição
            </Button>
          </Box>
        </Box>
      </Box>
    </PageLayout>
  );
};

export default ReposicaoReagentOverlay;

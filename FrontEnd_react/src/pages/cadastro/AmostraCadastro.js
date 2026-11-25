import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Button,
  Box,
  Typography,
  List,
  ListItem,
  TextField,
  Snackbar,
  Alert,
  DialogTitle,
  DialogActions,
  Dialog,
  DialogContentText,
  DialogContent,
  Autocomplete,
} from "@mui/material";
import AnalitoSelector from "../components/AnalitoSelector";
import ProcedimentoSelector from "../components/ProcedimentoSelector";
import EquipamentoSelector from "../components/EquipamentoSelector";

import PageLayout from "../components/PageLayout";
import { salvarAmostra } from "../../services/amostraService.js";
import Amostra from "../../models/AmostraModel.js";

import { getAnalises } from "../../services/AnaliseService.js";
import { getProcedimentos } from "../../services/ProcedimentoService.js";

function AmostraCadastro({ onSuccess, embedded }) {
  const [showAnalitoSelector, setShowAnalitoSelector] = useState(false);
  const [showProcedureSelector, setShowProcedureSelector] = useState(false);
  const [selectedAnalitos, setSelectedAnalitos] = useState([]);
  const [selectedProcedures, setSelectedProcedures] = useState([]);
  const [selectedEquipamentos, setSelectedEquipamentos] = useState([]);

  const [showEquipamentoSelector, setShowEquipamentoSelector] = useState(false);

  const [procedimentos, setProcedimentos] = useState([]);
  const [analise, setAnalise] = useState([]);
  const [nome, setNome] = useState("");
  const [dataColeta, setDataColeta] = useState("");
  const [prazoFinalizacao, setPrazoFinalizacao] = useState("");
  const [descricao, setDescricao] = useState("");
  const [enderecoColeta, setEnderecoColeta] = useState("");
  const [coordenadaColeta, setCoordenadaColeta] = useState("");
  const location = useLocation();

  const [erroEstoque, setErroEstoque] = useState([]);
  const [openErro, setOpenErro] = useState(false);

  const { selectedAnalise: analiseFromNav } = location.state || {};
  const [selectedAnalise, setSelectedAnalise] = useState(analiseFromNav || null);
  const navigate = useNavigate();
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const analisesData = await getAnalises();
        setAnalise(analisesData);

        const procedimentosData = await getProcedimentos();
        setProcedimentos(procedimentosData);
      } catch (error) {
        console.error("Erro ao buscar dados do backend:", error);
      }
    };

    fetchData();
  }, [
    showAnalitoSelector,
    showProcedureSelector,
    selectedAnalise,
    selectedProcedures,
    selectedAnalitos,
  ]);

  const handleCloseOverlay = () => {
    setShowAnalitoSelector(false);
  };

  const handleCloseProcedureSelector = () => {
    setShowProcedureSelector(false);
  };

  const handleSaveProcedures = (procedures) => {
    setSelectedProcedures(procedures || []);
    setShowProcedureSelector(false);
  };
 const handleSubmit = async (e) => {
  e.preventDefault();

  if (!selectedProcedures?.length) {
    alert("Por favor, selecione pelo menos um procedimento.");
    return;
  }

  if (!selectedAnalise) {
    alert("Por favor, selecione uma análise.");
    return;
  }

  if (!selectedAnalitos?.length) {
    alert("Por favor, selecione pelo menos um analito com subtipo.");
    return;
  }

  const currentDate = new Date().toISOString().split("T")[0];

  const novaAmostra = new Amostra(
    nome,
    dataColeta,
    prazoFinalizacao,
    enderecoColeta,
    descricao,
    currentDate,
    coordenadaColeta,
    selectedAnalise.id,
    selectedProcedures.map((p) => p.id),
    "EM_ANDAMENTO",
    selectedAnalitos
  );

  try {
    await salvarAmostra(novaAmostra);


    // limpa formulário
    setNome("");
    setDescricao("");
    setCoordenadaColeta("");
    setSelectedProcedures([]);
    setSelectedAnalitos([]);
    setShowAnalitoSelector(false);
    setShowProcedureSelector(false);

    setSnackbar({
      open: true,
      severity: "success",
      message: "Amostra cadastrada com sucesso!",
    });

    if (onSuccess) onSuccess();
    else navigate("/home");

  } catch (err) {
    console.error("Erro ao salvar a amostra:", err);


    if (err.erro === "ESTOQUE_INSUFICIENTE") {

      setErroEstoque(err.detalhes || []);
      setOpenErro(true);
      return;
    }

    setSnackbar({
      open: true,
      severity: "error",
      message: err.mensagem || "Erro ao salvar a amostra. Tente novamente.",
    });
  }
};


  return (
    <PageLayout title="Cadastro de Amostras" embedded={embedded}>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

        <Box
          sx={{
            backgroundColor: "white",
            padding: "30px",
            borderRadius: "8px",
            boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
            maxWidth: "800px",
            mx: "auto",
          }}
        >
          <Typography variant="h4" gutterBottom>
            Cadastrar Amostra
          </Typography>

          {analiseFromNav ? (
            <Box sx={{ mb: 2, p: 2, backgroundColor: "#f5f5f5", borderRadius: "8px" }}>
              <Typography variant="subtitle1">
                <strong>Análise selecionada:</strong> {selectedAnalise?.nome}
              </Typography>
            </Box>
          ) : (
            <Autocomplete
              options={analise}
              getOptionLabel={(option) => option.nome || ""}
              value={selectedAnalise}
              onChange={(_, value) => setSelectedAnalise(value)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Análise *"
                  margin="normal"
                  fullWidth
                  helperText="Selecione a análise à qual esta amostra pertence"
                />
              )}
              sx={{ mb: 1 }}
            />
          )}

          <form onSubmit={handleSubmit}>
            <Box display="flex" justifyContent="flex-start" gap={2}>
              <TextField
                label="Nome"
                required
                margin="normal"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                sx={{ width: "350px" }}
              />
              <TextField
                label="Endereço"
                required
                margin="normal"
                value={enderecoColeta}
                onChange={(e) => setEnderecoColeta(e.target.value)}
                sx={{ width: "350px" }}
              />
            </Box>

            <Box display="flex" justifyContent="flex-start" gap={2}>
              <TextField
                label="Data de Início"
                type="date"
                required
                margin="normal"
                value={dataColeta}
                onChange={(e) => setDataColeta(e.target.value)}
                InputLabelProps={{ shrink: true }}
                sx={{ width: "350px" }}
              />
              <TextField
                label="Prazo de Finalização"
                type="date"
                required
                margin="normal"
                value={prazoFinalizacao}
                onChange={(e) => setPrazoFinalizacao(e.target.value)}
                InputLabelProps={{ shrink: true }}
                sx={{ width: "300px" }}
              />
            </Box>
            {/* 🔽 CAMPO DE COORDENADAS ABAIXO DA DATA DE INÍCIO */}
            <Box display="flex" justifyContent="flex-start">
              <TextField
                label="Coordenadas da Coleta"
                margin="normal"
                value={coordenadaColeta}
                onChange={(e) => setCoordenadaColeta(e.target.value)}
                sx={{ width: "350px" }}
                placeholder="Ex: 123.456;789.012"
                helperText="Digite as coordenadas no formato: xxx;yyy"
              />
            </Box>

            <Box display="flex" flexDirection="column" gap={2}>
              <Button
                onClick={() => setShowProcedureSelector(true)}
                sx={{
                  width: "350px",
                  height: "50px",
                  backgroundColor: "#4caf50",
                  color: "white",
                  "&:hover": { backgroundColor: "#45a049" },
                }}
              >
                Selecionar Procedimentos
              </Button>

              {selectedProcedures?.length > 0 && (
                <Box
                  sx={{
                    backgroundColor: "#f9f9f9",
                    padding: "10px",
                    borderRadius: "8px",
                    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                    width: "350px",
                  }}
                >
                  <Typography variant="subtitle1">
                    Procedimentos Selecionados:
                  </Typography>
                  <List>
                    {selectedProcedures.map((procedure, index) => (
                      <ListItem key={index}>
                        <Typography variant="body2">
                          {procedure.nomeProcedimento}
                        </Typography>
                      </ListItem>
                    ))}
                  </List>
                </Box>
              )}

              <Button
                onClick={() => setShowAnalitoSelector(true)}
                sx={{
                  width: "350px",
                  height: "50px",
                  backgroundColor: "#4caf50",
                  color: "white",
                  "&:hover": { backgroundColor: "#45a049" },
                }}
              >
                Selecionar Analitos
              </Button>

              {/* Botão Selecionar Equipamentos */}
              {/* Botão Selecionar Equipamentos */}
              <Button
                onClick={() => {
                  setShowEquipamentoSelector(true);
                }}
                sx={{
                  width: "350px",
                  height: "50px",
                  backgroundColor: "#ff9800",
                  color: "white",
                  "&:hover": { backgroundColor: "#e68900" },
                }}
              >
                Selecionar Equipamentos
              </Button>

              {/* ✅ EXIBIÇÃO DOS EQUIPAMENTOS SELECIONADOS */}
              {selectedEquipamentos?.length > 0 && (
                <Box
                  sx={{
                    backgroundColor: "#f9f9f9",
                    padding: "10px",
                    borderRadius: "8px",
                    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                    width: "350px",
                    mt: 1,
                  }}
                >
                  <Typography variant="subtitle1">
                    Equipamentos Selecionados:
                  </Typography>

                  <List>
                    {selectedEquipamentos.map((equipamento) => (
                      <ListItem key={equipamento.id}>
                        <Typography variant="body2">
                          {equipamento.nome}
                        </Typography>
                      </ListItem>
                    ))}
                  </List>
                </Box>
              )}

              {selectedAnalitos?.length > 0 && (
                <Box
                  sx={{
                    backgroundColor: "#f9f9f9",
                    padding: "10px",
                    borderRadius: "8px",
                    boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
                    width: "350px",
                  }}
                >
                  <Typography variant="subtitle1">
                    Analitos Selecionados:
                  </Typography>
                  <List>
                    {Object.entries(
                      selectedAnalitos.reduce((acc, analito) => {
                        if (!acc[analito.classificacao]) {
                          acc[analito.classificacao] = [];
                        }
                        acc[analito.classificacao].push(analito.subtipo);
                        return acc;
                      }, {})
                    ).map(([classificacao, subtipos], index) => (
                      <ListItem key={index}>
                        <Typography variant="body2">
                          {classificacao} - {subtipos.join(", ")}
                        </Typography>
                      </ListItem>
                    ))}
                  </List>
                </Box>
              )}

              {showProcedureSelector && (
                <ProcedimentoSelector
                  open={showProcedureSelector}
                  onSave={handleSaveProcedures}
                  onClose={handleCloseProcedureSelector}
                />
              )}

              {showAnalitoSelector && (
                <AnalitoSelector
                  open={showAnalitoSelector}
                  selectedAnalitos={selectedAnalitos}
                  onAnalitoSelect={setSelectedAnalitos}
                  handleClose={handleCloseOverlay}
                />
              )}

              {/* ✅ Modal de Equipamentos */}
              {showEquipamentoSelector && (
                <EquipamentoSelector
                  open={showEquipamentoSelector}
                  selectedEquipamentos={selectedEquipamentos}
                  onEquipamentoSelect={setSelectedEquipamentos}
                  handleClose={() => setShowEquipamentoSelector(false)}
                />
              )}
            </Box>

            <Box display="flex" justifyContent="center" marginTop={2}>
              <Button type="submit" variant="contained" color="primary">
                Cadastrar
              </Button>
            </Box>
          </form>
          <Dialog open={openErro} onClose={() => setOpenErro(false)}>
            <DialogTitle>⚠️ Estoque insuficiente</DialogTitle>

            <DialogContent>
              <DialogContentText>
                Não foi possível cadastrar a amostra porque os seguintes
                reagentes estão em falta:
              </DialogContentText>

              <ul>
                {erroEstoque.map((item, index) => (
                  <li key={index}>
                    <strong>Procedimento:</strong> {item.procedimento}
                    <br />
                    <strong>Reagente:</strong> {item.reagente}
                    <br />
                    <strong>Disponível:</strong> {item.quantidadeDisponivel}
                    <br />
                    <strong>Necessário:</strong> {item.quantidadeNecessaria}
                  </li>
                ))}
              </ul>
            </DialogContent>

            <DialogActions>
              <Button onClick={() => setOpenErro(false)}>Fechar</Button>
            </DialogActions>
          </Dialog>
        </Box>
    </PageLayout>
  );
}

export default AmostraCadastro;

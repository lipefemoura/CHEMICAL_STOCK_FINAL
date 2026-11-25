import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Box,
  Typography,
  Button,
  TextField,
  Autocomplete,
  Grid,
  Alert,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import IconButton from "@mui/material/IconButton";
import PageLayout from "../components/PageLayout.js";
import {
  registrarEmprestimo,
  getEquipamentosDisponiveis,
} from "../../services/emprestimoService.js";

const novoItem = () => ({ equipamento: null, dataPrevistaDevolucao: "" });

// Formato "YYYY-MM-DD" (o que o <input type="date"> espera) do dia de hoje —
// usado como piso pra não deixar escolher uma devolução prevista no passado.
const hojeISO = () => {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
};

// Modelo "balcão de biblioteca": o aluno vai fisicamente ao laboratório (ou
// liga/manda e-mail), o funcionário atende e registra a retirada aqui —
// o empréstimo já sai ativo, não existe aprovação separada.
export default function RegistrarEmprestimo() {
  const navigate = useNavigate();
  const location = useLocation();
  const equipamentoPreSelecionado = location.state?.equipamentoPreSelecionado || null;

  const [equipamentosDisponiveis, setEquipamentosDisponiveis] = useState([]);
  const [nomeSolicitante, setNomeSolicitante] = useState("");
  const [matriculaSolicitante, setMatriculaSolicitante] = useState("");
  const [emailSolicitante, setEmailSolicitante] = useState("");
  const [telefoneContato, setTelefoneContato] = useState("");
  const [finalidade, setFinalidade] = useState("");
  const [itens, setItens] = useState([
    equipamentoPreSelecionado
      ? { equipamento: equipamentoPreSelecionado, dataPrevistaDevolucao: "" }
      : novoItem(),
  ]);
  const [enviando, setEnviando] = useState(false);
  const [mensagem, setMensagem] = useState(null);

  useEffect(() => {
    getEquipamentosDisponiveis()
      .then((lista) => setEquipamentosDisponiveis(lista || []))
      .catch((error) => console.error("Erro ao carregar equipamentos disponíveis:", error));
  }, []);

  const handleItemChange = (index, campo, valor) => {
    setItens((prev) => {
      const copia = [...prev];
      copia[index] = { ...copia[index], [campo]: valor };
      return copia;
    });
  };

  const adicionarItem = () => setItens((prev) => [...prev, novoItem()]);

  const removerItem = (index) =>
    setItens((prev) => prev.filter((_, i) => i !== index));

  const opcoesParaLinha = (index) => {
    const escolhidosEmOutrasLinhas = itens
      .filter((_, i) => i !== index)
      .map((item) => item.equipamento?.id)
      .filter(Boolean);
    return equipamentosDisponiveis.filter(
      (eq) => !escolhidosEmOutrasLinhas.includes(eq.id)
    );
  };

  const handleSubmit = async () => {
    setMensagem(null);

    if (!nomeSolicitante || !matriculaSolicitante || !emailSolicitante) {
      setMensagem({ tipo: "error", texto: "Nome, matrícula e e-mail são obrigatórios." });
      return;
    }
    if (itens.some((item) => !item.equipamento || !item.dataPrevistaDevolucao)) {
      setMensagem({ tipo: "error", texto: "Selecione o equipamento e a data prevista de devolução em cada item." });
      return;
    }

    setEnviando(true);
    try {
      await registrarEmprestimo({
        nomeSolicitante,
        matriculaSolicitante,
        emailSolicitante,
        telefoneContato: telefoneContato || null,
        finalidade: finalidade || null,
        itens: itens.map((item) => ({
          equipamentoId: item.equipamento.id,
          dataPrevistaDevolucao: item.dataPrevistaDevolucao,
        })),
      });

      setMensagem({ tipo: "success", texto: "Empréstimo registrado com sucesso!" });
      setTimeout(() => navigate("/emprestimos"), 1200);
    } catch (error) {
      setMensagem({
        tipo: "error",
        texto: error?.mensagem || error?.message || "Erro ao registrar o empréstimo. Tente novamente.",
      });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <PageLayout title="Registrar Empréstimo" contentSx={{ bgcolor: "#f5f5f5", minHeight: "100vh" }}>
      <Box sx={{ maxWidth: 800, mx: "auto" }}>
        <Box sx={{ bgcolor: "white", borderRadius: 2, boxShadow: 2, p: 4 }}>
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            Registrar Empréstimo
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Preencha com os dados de quem está retirando o equipamento no balcão.
          </Typography>
          {equipamentoPreSelecionado && (
            <Alert severity="info" sx={{ mt: 1 }}>
              Equipamento pré-selecionado: <strong>{equipamentoPreSelecionado.nome}</strong>. Você pode trocar ou adicionar outros abaixo.
            </Alert>
          )}

          {mensagem && (
            <Alert severity={mensagem.tipo} sx={{ mt: 2, mb: 1 }}>
              {mensagem.texto}
            </Alert>
          )}

          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Nome completo"
                required
                value={nomeSolicitante}
                onChange={(e) => setNomeSolicitante(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Matrícula"
                required
                value={matriculaSolicitante}
                onChange={(e) => setMatriculaSolicitante(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Telefone (opcional)"
                value={telefoneContato}
                onChange={(e) => setTelefoneContato(e.target.value)}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="E-mail"
                type="email"
                required
                value={emailSolicitante}
                onChange={(e) => setEmailSolicitante(e.target.value)}
                helperText="Usado para confirmar a retirada e avisar sobre atraso na devolução."
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Finalidade (opcional)"
                value={finalidade}
                onChange={(e) => setFinalidade(e.target.value)}
              />
            </Grid>
          </Grid>

          <Typography variant="subtitle1" fontWeight="bold" sx={{ mt: 3, mb: 1 }}>
            Equipamentos
          </Typography>

          {itens.map((item, index) => (
            <Grid container spacing={2} key={index} sx={{ mb: 1, alignItems: "center" }}>
              <Grid item xs={12} sm={6}>
                <Autocomplete
                  options={opcoesParaLinha(index)}
                  getOptionLabel={(option) => option.nome}
                  value={item.equipamento}
                  onChange={(event, valor) => handleItemChange(index, "equipamento", valor)}
                  renderInput={(params) => (
                    <TextField {...params} label="Equipamento" required />
                  )}
                />
              </Grid>
              <Grid item xs={10} sm={5}>
                <TextField
                  fullWidth
                  label="Devolução prevista"
                  type="date"
                  required
                  InputLabelProps={{ shrink: true }}
                  inputProps={{ min: hojeISO() }}
                  value={item.dataPrevistaDevolucao}
                  onChange={(e) => handleItemChange(index, "dataPrevistaDevolucao", e.target.value)}
                />
              </Grid>
              <Grid item xs={2} sm={1}>
                <IconButton
                  onClick={() => removerItem(index)}
                  disabled={itens.length === 1}
                  aria-label="Remover equipamento"
                >
                  <DeleteOutlineIcon />
                </IconButton>
              </Grid>
            </Grid>
          ))}

          <Button
            startIcon={<AddIcon />}
            onClick={adicionarItem}
            sx={{ color: "#4CAF50", textTransform: "none" }}
          >
            Adicionar equipamento
          </Button>

          <Box display="flex" justifyContent="center" mt={3}>
            <Button
              variant="contained"
              sx={{ bgcolor: "#4CAF50" }}
              onClick={handleSubmit}
              disabled={enviando}
            >
              {enviando ? "Registrando..." : "Registrar Empréstimo"}
            </Button>
          </Box>
        </Box>
      </Box>
    </PageLayout>
  );
}

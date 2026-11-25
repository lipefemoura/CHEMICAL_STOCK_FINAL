import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Collapse,
  Button,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  InputAdornment,
  Tooltip,
  FormControlLabel,
  Checkbox,
  Alert,
  Tabs,
  Tab,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import KeyboardArrowUpIcon from "@mui/icons-material/KeyboardArrowUp";
import AssignmentReturnIcon from "@mui/icons-material/AssignmentReturn";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import HandshakeIcon from "@mui/icons-material/Handshake";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import VisibilityIcon from "@mui/icons-material/Visibility";
import ReportProblemIcon from "@mui/icons-material/ReportProblem";
import SearchIcon from "@mui/icons-material/Search";
import PageLayout from "../components/PageLayout.js";
import {
  getEmprestimos,
  devolverItem,
  cancelarItem,
} from "../../services/emprestimoService.js";
import { getEquipamentos } from "../../services/EquipamentoService.js";

function formatarDataHora(valor) {
  if (!valor) return "-";
  return new Date(valor).toLocaleString("pt-BR");
}

function formatarData(valor) {
  if (!valor) return "-";
  const [ano, mes, dia] = valor.split("-");
  return `${dia}-${mes}-${ano}`;
}

// Situação de um item de empréstimo já concluído/em aberto — usado tanto na
// linha expandida de "Por Empréstimo" quanto nos históricos por equipamento
// e por matrícula, pra manter o mesmo critério em todo lugar.
const situacaoItem = (item) => {
  if (item.cancelado) {
    return { label: "Cancelado", color: "default", variant: "outlined", tooltip: item.motivoCancelamento || "Sem motivo registrado" };
  }
  if (item.dataDevolucaoReal) {
    if (item.comAvaria) {
      return {
        label: "Devolvido c/ avaria",
        color: "error",
        variant: "filled",
        tooltip: item.observacaoDevolucao || "Sem observação registrada",
        avaria: true,
      };
    }
    return { label: "Devolvido", color: "default", variant: "filled", tooltip: item.observacaoDevolucao || null };
  }
  if (item.atrasado) {
    return { label: "Atrasado", color: "error", variant: "filled", tooltip: null };
  }
  return { label: "Emprestado", color: "warning", variant: "filled", tooltip: null };
};

const ChipSituacao = ({ item }) => {
  const s = situacaoItem(item);
  const chip = (
    <Chip
      label={s.label}
      size="small"
      color={s.color}
      variant={s.variant}
      icon={s.avaria ? <ReportProblemIcon fontSize="small" /> : undefined}
    />
  );
  return s.tooltip ? <Tooltip title={s.tooltip}>{chip}</Tooltip> : chip;
};

const IconeOrdenacao = ({ coluna, colunaAtiva, direcao }) => {
  if (coluna !== colunaAtiva) {
    return <span style={{ opacity: 0.3, marginLeft: 4, fontSize: 12 }}>▲▼</span>;
  }
  return <span style={{ marginLeft: 4, fontSize: 12 }}>{direcao === "asc" ? "▲" : "▼"}</span>;
};

const COLUNAS_EMPRESTIMO = [
  { key: "nomeSolicitante", label: "Solicitante" },
  { key: "matriculaSolicitante", label: "Matrícula" },
  { key: "dataRegistro", label: "Registrado em" },
  { key: "registradoPor", label: "Atendido por" },
  { key: "itens", label: "Itens" },
  { key: "situacao", label: "Situação" },
];

const valorOrdenacao = (emprestimo, coluna) => {
  switch (coluna) {
    case "dataRegistro":
      return new Date(emprestimo.dataRegistro).getTime();
    case "itens":
      return emprestimo.itens?.length ?? 0;
    case "situacao":
      return emprestimo.itens?.filter((i) => !i.dataDevolucaoReal && !i.cancelado).length ?? 0;
    case "registradoPor":
      return (emprestimo.registradoPor || "").toLowerCase();
    default:
      return (emprestimo[coluna] || "").toString().toLowerCase();
  }
};

const ordenarEmprestimos = (lista, coluna, direcao) => {
  if (!coluna) return lista;
  return [...lista].sort((a, b) => {
    const valA = valorOrdenacao(a, coluna);
    const valB = valorOrdenacao(b, coluna);
    if (valA < valB) return direcao === "asc" ? -1 : 1;
    if (valA > valB) return direcao === "asc" ? 1 : -1;
    return 0;
  });
};

/* ======================================================
   RESUMO (KPIs)
====================================================== */
const StatCard = ({ label, valor, cor, icon }) => (
  <Card sx={{ height: "100%", borderLeft: `6px solid ${cor}` }}>
    <CardContent sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
      <Box>
        <Typography variant="subtitle2" color="text.secondary" fontWeight="bold">
          {label}
        </Typography>
        <Typography variant="h4" fontWeight="bold" sx={{ color: cor }}>
          {valor}
        </Typography>
      </Box>
      <Box sx={{ color: cor, opacity: 0.6 }}>{icon}</Box>
    </CardContent>
  </Card>
);

/* ======================================================
   ABA "POR EMPRÉSTIMO" — histórico de transações
====================================================== */
const LinhaEmprestimo = ({ emprestimo, onAbrirDevolucao, onAbrirCancelamento, onVerHistoricoAluno }) => {
  const [aberto, setAberto] = useState(false);
  const totalItens = emprestimo.itens?.length ?? 0;
  const pendentes = emprestimo.itens?.filter((i) => !i.dataDevolucaoReal && !i.cancelado).length ?? 0;

  return (
    <>
      <TableRow hover>
        <TableCell>
          <IconButton size="small" onClick={() => setAberto((v) => !v)}>
            {aberto ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell>{emprestimo.nomeSolicitante}</TableCell>
        <TableCell>
          <Tooltip title="Ver histórico deste solicitante">
            <Typography
              variant="body2"
              sx={{ textDecoration: "underline", cursor: "pointer", color: "#2E7D32", fontWeight: 500 }}
              onClick={() => onVerHistoricoAluno(emprestimo.matriculaSolicitante)}
            >
              {emprestimo.matriculaSolicitante}
            </Typography>
          </Tooltip>
        </TableCell>
        <TableCell>{formatarDataHora(emprestimo.dataRegistro)}</TableCell>
        <TableCell>{emprestimo.registradoPor || "-"}</TableCell>
        <TableCell>{totalItens}</TableCell>
        <TableCell>
          {pendentes === 0 ? (
            <Chip label="Sem pendência" size="small" color="default" />
          ) : (
            <Chip label={`${pendentes} em aberto`} size="small" color="warning" />
          )}
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell colSpan={7} sx={{ py: 0, borderBottom: aberto ? undefined : "none" }}>
          <Collapse in={aberto} timeout="auto" unmountOnExit>
            <Box sx={{ p: 2, bgcolor: "#FAFAFA" }}>
              {emprestimo.finalidade && (
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  <strong>Finalidade:</strong> {emprestimo.finalidade}
                </Typography>
              )}
              <Typography variant="body2" color="text.secondary" gutterBottom>
                <strong>Contato:</strong> {emprestimo.emailSolicitante}
                {emprestimo.telefoneContato ? ` — ${emprestimo.telefoneContato}` : ""}
              </Typography>
              <Table size="small" sx={{ mt: 1 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>Equipamento</TableCell>
                    <TableCell>Devolução prevista</TableCell>
                    <TableCell>Devolvido em</TableCell>
                    <TableCell>Situação</TableCell>
                    <TableCell>Ações</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {emprestimo.itens?.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.equipamentoNome}</TableCell>
                      <TableCell>{formatarData(item.dataPrevistaDevolucao)}</TableCell>
                      <TableCell>{formatarData(item.dataDevolucaoReal)}</TableCell>
                      <TableCell>
                        <ChipSituacao item={item} />
                      </TableCell>
                      <TableCell>
                        {!item.dataDevolucaoReal && !item.cancelado && (
                          <Box display="flex" gap={0.5}>
                            <Tooltip title="Registrar devolução">
                              <IconButton size="small" onClick={() => onAbrirDevolucao(item)}>
                                <AssignmentReturnIcon fontSize="small" sx={{ color: "#4CAF50" }} />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Cancelar (registrado por engano)">
                              <IconButton size="small" onClick={() => onAbrirCancelamento(item)}>
                                <CancelOutlinedIcon fontSize="small" sx={{ color: "#9e9e9e" }} />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
};

/* ======================================================
   ABA "POR EQUIPAMENTO" — visão tipo prateleira de biblioteca
====================================================== */
const STATUS_EQUIPAMENTO_COR = { ATIVO: "default", MANUTENCAO: "default", INATIVO: "default" };
const STATUS_EQUIPAMENTO_LABEL = { ATIVO: "Ativo", MANUTENCAO: "Manutenção", INATIVO: "Inativo" };

const COLUNAS_POR_EQUIPAMENTO = [
  { key: "nome", label: "Equipamento" },
  { key: "status", label: "Status" },
  { key: "situacao", label: "Situação de empréstimo" },
];

// Prioridade de urgência: atrasado primeiro, depois emprestado, depois
// disponível — o resto (manutenção/inativo) por último.
const prioridadeSituacao = (equipamento, emprestado) => {
  if (emprestado?.item.atrasado) return 0;
  if (emprestado) return 1;
  if (equipamento.status === "ATIVO") return 2;
  return 3;
};

const TabelaPorEquipamento = ({ equipamentos, emprestadosPorEquipamento, onEmprestar, onAbrirDevolucao, onVerDetalhe }) => {
  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState("asc");

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const equipamentosOrdenados = useMemo(() => {
    if (!sortKey) return equipamentos;
    return [...equipamentos].sort((a, b) => {
      let valA;
      let valB;
      if (sortKey === "nome") {
        valA = (a.nome || "").toLowerCase();
        valB = (b.nome || "").toLowerCase();
      } else if (sortKey === "status") {
        valA = STATUS_EQUIPAMENTO_LABEL[a.status] || a.status || "";
        valB = STATUS_EQUIPAMENTO_LABEL[b.status] || b.status || "";
      } else {
        valA = prioridadeSituacao(a, emprestadosPorEquipamento[a.id]);
        valB = prioridadeSituacao(b, emprestadosPorEquipamento[b.id]);
      }
      if (valA < valB) return sortDir === "asc" ? -1 : 1;
      if (valA > valB) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
  }, [equipamentos, sortKey, sortDir, emprestadosPorEquipamento]);

  if (equipamentos.length === 0) {
    return <Typography color="text.secondary">Nenhum equipamento cadastrado.</Typography>;
  }

  return (
    <TableContainer component={Paper} elevation={0}>
      <Table size="small">
        <TableHead>
          <TableRow sx={{ bgcolor: "#4CAF50" }}>
            {COLUNAS_POR_EQUIPAMENTO.map((col) => (
              <TableCell
                key={col.key}
                onClick={() => handleSort(col.key)}
                sx={{
                  color: "white",
                  fontWeight: "bold",
                  cursor: "pointer",
                  userSelect: "none",
                  whiteSpace: "nowrap",
                  "&:hover": { bgcolor: "#43A047" },
                }}
              >
                {col.label}
                <IconeOrdenacao coluna={col.key} colunaAtiva={sortKey} direcao={sortDir} />
              </TableCell>
            ))}
            <TableCell sx={{ color: "white", fontWeight: "bold" }}>Ação</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {equipamentosOrdenados.map((equipamento) => {
            const emprestado = emprestadosPorEquipamento[equipamento.id];
            const disponivel = equipamento.status === "ATIVO" && !emprestado;

            return (
              <TableRow key={equipamento.id} hover>
                <TableCell>{equipamento.nome}</TableCell>
                <TableCell>
                  <Chip
                    label={STATUS_EQUIPAMENTO_LABEL[equipamento.status] || equipamento.status}
                    size="small"
                    color={STATUS_EQUIPAMENTO_COR[equipamento.status]}
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>
                  {emprestado ? (
                    <Box display="flex" alignItems="center" gap={0.5}>
                      <Chip
                        label={emprestado.item.atrasado ? "Emprestado (atrasado)" : "Emprestado"}
                        size="small"
                        color={emprestado.item.atrasado ? "error" : "warning"}
                      />
                      <Tooltip title="Ver detalhes">
                        <IconButton size="small" onClick={() => onVerDetalhe(emprestado)}>
                          <VisibilityIcon fontSize="small" sx={{ color: "#666" }} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  ) : equipamento.status === "ATIVO" ? (
                    <Chip label="Disponível" size="small" color="success" variant="outlined" />
                  ) : (
                    <Typography variant="caption" color="text.secondary">—</Typography>
                  )}
                </TableCell>
                <TableCell>
                  {disponivel && (
                    <Button
                      size="small"
                      variant="contained"
                      startIcon={<HandshakeIcon fontSize="small" />}
                      onClick={() => onEmprestar(equipamento)}
                      sx={{ textTransform: "none", bgcolor: "#4CAF50", fontWeight: "bold", boxShadow: 2, "&:hover": { bgcolor: "#388E3C" } }}
                    >
                      Emprestar
                    </Button>
                  )}
                  {emprestado && (
                    <Button
                      size="small"
                      variant="contained"
                      color="warning"
                      startIcon={<AssignmentReturnIcon fontSize="small" />}
                      onClick={() => onAbrirDevolucao(emprestado.item)}
                      sx={{ textTransform: "none", fontWeight: "bold", boxShadow: 2 }}
                    >
                      Registrar devolução
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

/* ======================================================
   PÁGINA PRINCIPAL
====================================================== */
export default function EmprestimosLista() {
  const navigate = useNavigate();
  const [aba, setAba] = useState(0);

  const [emprestimos, setEmprestimos] = useState([]);
  const [equipamentos, setEquipamentos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processando, setProcessando] = useState(false);
  const [erro, setErro] = useState("");

  const [itemParaDevolver, setItemParaDevolver] = useState(null);
  const [observacaoDevolucao, setObservacaoDevolucao] = useState("");
  const [problemaNaDevolucao, setProblemaNaDevolucao] = useState(false);

  const [itemParaCancelar, setItemParaCancelar] = useState(null);
  const [motivoCancelamento, setMotivoCancelamento] = useState("");

  const [detalheEmprestado, setDetalheEmprestado] = useState(null);
  const [historicoEquipamento, setHistoricoEquipamento] = useState(null);
  const [matriculaHistorico, setMatriculaHistorico] = useState(null);

  // Sub-aba dentro de "Histórico": 0 = ranking por equipamento, 1 = por aluno.
  const [historicoSubaba, setHistoricoSubaba] = useState(0);
  const [filtroRankingEquipamento, setFiltroRankingEquipamento] = useState("");
  const [filtroRankingAluno, setFiltroRankingAluno] = useState("");

  const [sortKey, setSortKey] = useState(null);
  const [sortDir, setSortDir] = useState("asc");

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  };

  const carregar = () => {
    setLoading(true);
    Promise.all([getEmprestimos(), getEquipamentos()])
      .then(([listaEmprestimos, listaEquipamentos]) => {
        setEmprestimos(
          (listaEmprestimos || []).sort((a, b) => new Date(b.dataRegistro) - new Date(a.dataRegistro))
        );
        setEquipamentos(listaEquipamentos || []);
      })
      .catch((error) => console.error("Erro ao carregar empréstimos/equipamentos:", error))
      .finally(() => setLoading(false));
  };

  useEffect(carregar, []);

  const resumo = useMemo(() => {
    const todosItens = emprestimos.flatMap((e) => e.itens || []);
    const ativos = todosItens.filter((i) => !i.dataDevolucaoReal && !i.cancelado);
    const atrasados = ativos.filter((i) => i.atrasado);
    const umaSemanaAtras = new Date();
    umaSemanaAtras.setDate(umaSemanaAtras.getDate() - 7);
    const devolvidosSemana = todosItens.filter(
      (i) => i.dataDevolucaoReal && new Date(i.dataDevolucaoReal) >= umaSemanaAtras
    );
    return {
      emprestados: ativos.length,
      atrasados: atrasados.length,
      devolvidosSemana: devolvidosSemana.length,
    };
  }, [emprestimos]);

  const emprestimosOrdenados = useMemo(
    () => ordenarEmprestimos(emprestimos, sortKey, sortDir),
    [emprestimos, sortKey, sortDir]
  );

  // equipamentoId -> { nomeSolicitante, item } — item ativo (não devolvido,
  // não cancelado) mais recente daquele equipamento.
  const emprestadosPorEquipamento = useMemo(() => {
    const mapa = {};
    emprestimos.forEach((emprestimo) => {
      (emprestimo.itens || []).forEach((item) => {
        if (!item.dataDevolucaoReal && !item.cancelado) {
          mapa[item.equipamentoId] = { emprestimo, item };
        }
      });
    });
    return mapa;
  }, [emprestimos]);

  // Todo item já lançado (devolvido, atrasado, cancelado ou ainda emprestado)
  // pra um equipamento específico — histórico completo, não só o ativo.
  const itensHistoricoEquipamento = useMemo(() => {
    if (!historicoEquipamento) return [];
    const linhas = [];
    emprestimos.forEach((emprestimo) => {
      (emprestimo.itens || []).forEach((item) => {
        if (item.equipamentoId === historicoEquipamento.id) {
          linhas.push({ emprestimo, item });
        }
      });
    });
    return linhas.sort((a, b) => new Date(b.emprestimo.dataRegistro) - new Date(a.emprestimo.dataRegistro));
  }, [emprestimos, historicoEquipamento]);

  const avariasHistoricoEquipamento = useMemo(
    () => itensHistoricoEquipamento.filter((l) => l.item.comAvaria).length,
    [itensHistoricoEquipamento]
  );

  // Todo item já lançado pra uma matrícula específica, cruzando equipamentos
  // diferentes — pra flagrar aluno que quebra equipamento com frequência.
  const itensHistoricoMatricula = useMemo(() => {
    if (!matriculaHistorico) return [];
    const alvo = matriculaHistorico.trim().toLowerCase();
    const linhas = [];
    emprestimos.forEach((emprestimo) => {
      if ((emprestimo.matriculaSolicitante || "").trim().toLowerCase() !== alvo) return;
      (emprestimo.itens || []).forEach((item) => {
        linhas.push({ emprestimo, item });
      });
    });
    return linhas.sort((a, b) => new Date(b.emprestimo.dataRegistro) - new Date(a.emprestimo.dataRegistro));
  }, [emprestimos, matriculaHistorico]);

  const avariasHistoricoMatricula = useMemo(
    () => itensHistoricoMatricula.filter((l) => l.item.comAvaria).length,
    [itensHistoricoMatricula]
  );

  const abrirHistoricoAluno = (matricula) => {
    const valor = (matricula || "").trim();
    if (!valor) return;
    setMatriculaHistorico(valor);
  };

  // Ranking por equipamento: total de empréstimos (não cancelados) e quantas
  // devoluções vieram com avaria — ordenado pra já mostrar o pior caso primeiro,
  // sem precisar já suspeitar de um equipamento específico.
  const rankingEquipamentos = useMemo(() => {
    const linhas = equipamentos.map((equipamento) => {
      let total = 0;
      let avarias = 0;
      emprestimos.forEach((emprestimo) => {
        (emprestimo.itens || []).forEach((item) => {
          if (item.equipamentoId !== equipamento.id || item.cancelado) return;
          total += 1;
          if (item.comAvaria) avarias += 1;
        });
      });
      return { equipamento, total, avarias };
    });
    return linhas.sort((a, b) => b.avarias - a.avarias || b.total - a.total);
  }, [equipamentos, emprestimos]);

  const rankingEquipamentosFiltrado = useMemo(() => {
    const termo = filtroRankingEquipamento.trim().toLowerCase();
    if (!termo) return rankingEquipamentos;
    return rankingEquipamentos.filter((linha) => linha.equipamento.nome.toLowerCase().includes(termo));
  }, [rankingEquipamentos, filtroRankingEquipamento]);

  // Ranking por aluno (agrupado por matrícula, já que não há vínculo com
  // Usuario cadastrado) — mesma lógica, ordenado por avarias primeiro.
  const rankingAlunos = useMemo(() => {
    const mapa = {};
    // emprestimos já vem ordenado do mais recente pro mais antigo (carregar()),
    // então o primeiro encontro de cada matrícula fixa o nome/matrícula mais atual.
    emprestimos.forEach((emprestimo) => {
      const chave = (emprestimo.matriculaSolicitante || "").trim().toLowerCase();
      if (!chave) return;
      if (!mapa[chave]) {
        mapa[chave] = {
          matricula: emprestimo.matriculaSolicitante,
          nome: emprestimo.nomeSolicitante,
          total: 0,
          avarias: 0,
        };
      }
      (emprestimo.itens || []).forEach((item) => {
        if (item.cancelado) return;
        mapa[chave].total += 1;
        if (item.comAvaria) mapa[chave].avarias += 1;
      });
    });
    return Object.values(mapa).sort((a, b) => b.avarias - a.avarias || b.total - a.total);
  }, [emprestimos]);

  const rankingAlunosFiltrado = useMemo(() => {
    const termo = filtroRankingAluno.trim().toLowerCase();
    if (!termo) return rankingAlunos;
    return rankingAlunos.filter(
      (linha) => linha.nome.toLowerCase().includes(termo) || linha.matricula.toLowerCase().includes(termo)
    );
  }, [rankingAlunos, filtroRankingAluno]);

  const fecharDialogoDevolucao = () => {
    setItemParaDevolver(null);
    setObservacaoDevolucao("");
    setProblemaNaDevolucao(false);
    setErro("");
  };

  const confirmarDevolucao = async () => {
    if (!itemParaDevolver) return;
    if (problemaNaDevolucao && !observacaoDevolucao.trim()) {
      setErro("Descreva o problema na observação.");
      return;
    }
    setProcessando(true);
    setErro("");
    try {
      await devolverItem(itemParaDevolver.id, {
        observacaoDevolucao: observacaoDevolucao || null,
        problemaNaDevolucao,
      });
      fecharDialogoDevolucao();
      carregar();
    } catch (error) {
      setErro(error?.mensagem || error?.message || "Erro ao registrar devolução.");
    } finally {
      setProcessando(false);
    }
  };

  const fecharDialogoCancelamento = () => {
    setItemParaCancelar(null);
    setMotivoCancelamento("");
    setErro("");
  };

  const confirmarCancelamento = async () => {
    if (!itemParaCancelar) return;
    setProcessando(true);
    setErro("");
    try {
      await cancelarItem(itemParaCancelar.id, { motivoCancelamento: motivoCancelamento || null });
      fecharDialogoCancelamento();
      carregar();
    } catch (error) {
      setErro(error?.mensagem || error?.message || "Erro ao cancelar item.");
    } finally {
      setProcessando(false);
    }
  };

  const handleEmprestar = (equipamento) => {
    navigate("/emprestimos/registrar", { state: { equipamentoPreSelecionado: equipamento } });
  };

  return (
    <PageLayout title="Empréstimo de Equipamentos" contentSx={{ bgcolor: "#f5f5f5", minHeight: "100vh" }}>
      <Box mb={3} display="flex" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={2}>
        <Box>
          <Typography variant="h4" fontWeight="bold">
            Empréstimo de Equipamentos
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Retiradas registradas no balcão do laboratório e controle de devolução.
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          component={Link}
          to="/emprestimos/registrar"
          sx={{ bgcolor: "#4CAF50", textTransform: "none", fontWeight: "bold" }}
        >
          Registrar Empréstimo
        </Button>
      </Box>

      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={4}>
          <StatCard label="Emprestados agora" valor={resumo.emprestados} cor="#FF9800" icon={<HandshakeIcon fontSize="large" />} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard label="Atrasados" valor={resumo.atrasados} cor="#C62828" icon={<WarningAmberIcon fontSize="large" />} />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatCard label="Devolvidos nos últimos 7 dias" valor={resumo.devolvidosSemana} cor="#2E7D32" icon={<CheckCircleOutlineIcon fontSize="large" />} />
        </Grid>
      </Grid>

      <Box
        sx={{
          display: "inline-flex",
          bgcolor: "white",
          borderRadius: "999px",
          p: 0.5,
          mb: 2,
          boxShadow: 1,
        }}
      >
        <Tabs
          value={aba}
          onChange={(e, v) => setAba(v)}
          TabIndicatorProps={{ style: { display: "none" } }}
          sx={{ minHeight: 0 }}
        >
          {["Por Empréstimo", "Por Equipamento", "Histórico"].map((label) => (
            <Tab
              key={label}
              label={label}
              disableRipple
              sx={{
                textTransform: "none",
                fontWeight: "bold",
                minHeight: 0,
                px: 3,
                py: 1,
                borderRadius: "999px",
                color: "text.secondary",
                "&.Mui-selected": {
                  bgcolor: "#4CAF50",
                  color: "white",
                },
              }}
            />
          ))}
        </Tabs>
      </Box>

      {loading ? (
        <Box display="flex" justifyContent="center" p={4}>
          <CircularProgress sx={{ color: "#4CAF50" }} />
        </Box>
      ) : aba === 0 ? (
        emprestimos.length === 0 ? (
          <Typography color="text.secondary">Nenhum empréstimo registrado ainda.</Typography>
        ) : (
          <TableContainer component={Paper} elevation={0}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: "#4CAF50" }}>
                  <TableCell />
                  {COLUNAS_EMPRESTIMO.map((col) => (
                    <TableCell
                      key={col.key}
                      onClick={() => handleSort(col.key)}
                      sx={{
                        color: "white",
                        fontWeight: "bold",
                        cursor: "pointer",
                        userSelect: "none",
                        whiteSpace: "nowrap",
                        "&:hover": { bgcolor: "#43A047" },
                      }}
                    >
                      {col.label}
                      <IconeOrdenacao coluna={col.key} colunaAtiva={sortKey} direcao={sortDir} />
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {emprestimosOrdenados.map((emprestimo) => (
                  <LinhaEmprestimo
                    key={emprestimo.id}
                    emprestimo={emprestimo}
                    onAbrirDevolucao={setItemParaDevolver}
                    onAbrirCancelamento={setItemParaCancelar}
                    onVerHistoricoAluno={abrirHistoricoAluno}
                  />
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )
      ) : aba === 1 ? (
        <TabelaPorEquipamento
          equipamentos={equipamentos}
          emprestadosPorEquipamento={emprestadosPorEquipamento}
          onEmprestar={handleEmprestar}
          onAbrirDevolucao={setItemParaDevolver}
          onVerDetalhe={setDetalheEmprestado}
        />
      ) : (
        <Box>
          <Box sx={{ display: "inline-flex", bgcolor: "white", borderRadius: "999px", p: 0.5, mb: 2, boxShadow: 1 }}>
            {["Equipamentos", "Alunos"].map((label, index) => (
              <Button
                key={label}
                disableRipple
                onClick={() => setHistoricoSubaba(index)}
                sx={{
                  textTransform: "none",
                  fontWeight: "bold",
                  borderRadius: "999px",
                  px: 3,
                  py: 0.75,
                  minWidth: 0,
                  color: historicoSubaba === index ? "white" : "text.secondary",
                  bgcolor: historicoSubaba === index ? "#4CAF50" : "transparent",
                  "&:hover": { bgcolor: historicoSubaba === index ? "#43A047" : "#eeeeee" },
                }}
              >
                {label}
              </Button>
            ))}
          </Box>

          {historicoSubaba === 0 ? (
            <>
              <Box mb={2}>
                <TextField
                  size="small"
                  placeholder="Buscar por nome do equipamento..."
                  value={filtroRankingEquipamento}
                  onChange={(e) => setFiltroRankingEquipamento(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ fontSize: 16 }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ width: 280, bgcolor: "white" }}
                />
              </Box>
              {rankingEquipamentosFiltrado.length === 0 ? (
                <Typography color="text.secondary">Nenhum equipamento encontrado.</Typography>
              ) : (
                <TableContainer component={Paper} elevation={0}>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: "#4CAF50" }}>
                        <TableCell sx={{ color: "white", fontWeight: "bold" }}>Equipamento</TableCell>
                        <TableCell sx={{ color: "white", fontWeight: "bold" }}>Empréstimos</TableCell>
                        <TableCell sx={{ color: "white", fontWeight: "bold" }}>Avarias</TableCell>
                        <TableCell sx={{ color: "white", fontWeight: "bold" }} />
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {rankingEquipamentosFiltrado.map((linha) => (
                        <TableRow
                          key={linha.equipamento.id}
                          hover
                          onClick={() => setHistoricoEquipamento(linha.equipamento)}
                          sx={{ cursor: "pointer" }}
                        >
                          <TableCell>{linha.equipamento.nome}</TableCell>
                          <TableCell>{linha.total}</TableCell>
                          <TableCell>
                            {linha.avarias > 0 ? (
                              <Chip
                                icon={<ReportProblemIcon fontSize="small" />}
                                label={linha.avarias}
                                size="small"
                                color="error"
                              />
                            ) : (
                              <Typography variant="body2" color="text.secondary">0</Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            <Tooltip title="Ver histórico completo">
                              <IconButton size="small">
                                <VisibilityIcon fontSize="small" sx={{ color: "#666" }} />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </>
          ) : (
            <>
              <Box mb={2}>
                <TextField
                  size="small"
                  placeholder="Buscar por nome ou matrícula..."
                  value={filtroRankingAluno}
                  onChange={(e) => setFiltroRankingAluno(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ fontSize: 16 }} />
                      </InputAdornment>
                    ),
                  }}
                  sx={{ width: 280, bgcolor: "white" }}
                />
              </Box>
              {rankingAlunosFiltrado.length === 0 ? (
                <Typography color="text.secondary">Nenhum aluno encontrado.</Typography>
              ) : (
                <TableContainer component={Paper} elevation={0}>
                  <Table size="small">
                    <TableHead>
                      <TableRow sx={{ bgcolor: "#4CAF50" }}>
                        <TableCell sx={{ color: "white", fontWeight: "bold" }}>Aluno</TableCell>
                        <TableCell sx={{ color: "white", fontWeight: "bold" }}>Matrícula</TableCell>
                        <TableCell sx={{ color: "white", fontWeight: "bold" }}>Empréstimos</TableCell>
                        <TableCell sx={{ color: "white", fontWeight: "bold" }}>Avarias</TableCell>
                        <TableCell sx={{ color: "white", fontWeight: "bold" }} />
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {rankingAlunosFiltrado.map((linha) => (
                        <TableRow
                          key={linha.matricula}
                          hover
                          onClick={() => setMatriculaHistorico(linha.matricula)}
                          sx={{ cursor: "pointer" }}
                        >
                          <TableCell>{linha.nome}</TableCell>
                          <TableCell>{linha.matricula}</TableCell>
                          <TableCell>{linha.total}</TableCell>
                          <TableCell>
                            {linha.avarias > 0 ? (
                              <Chip
                                icon={<ReportProblemIcon fontSize="small" />}
                                label={linha.avarias}
                                size="small"
                                color="error"
                              />
                            ) : (
                              <Typography variant="body2" color="text.secondary">0</Typography>
                            )}
                          </TableCell>
                          <TableCell>
                            <Tooltip title="Ver histórico completo">
                              <IconButton size="small">
                                <VisibilityIcon fontSize="small" sx={{ color: "#666" }} />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </>
          )}
        </Box>
      )}

      <Dialog open={!!itemParaDevolver} onClose={fecharDialogoDevolucao} maxWidth="xs" fullWidth>
        <DialogTitle>Registrar devolução — {itemParaDevolver?.equipamentoNome}</DialogTitle>
        <DialogContent>
          <FormControlLabel
            control={
              <Checkbox
                checked={problemaNaDevolucao}
                onChange={(e) => setProblemaNaDevolucao(e.target.checked)}
              />
            }
            label="Voltou com problema (quebrado, incompleto...)"
            sx={{ mt: 1 }}
          />
          <TextField
            fullWidth
            label={problemaNaDevolucao ? "Descreva o problema (obrigatório)" : "Observação (opcional)"}
            multiline
            rows={2}
            margin="normal"
            value={observacaoDevolucao}
            onChange={(e) => setObservacaoDevolucao(e.target.value)}
            placeholder={problemaNaDevolucao ? "Ex.: eletrodo quebrado" : "Ex.: devolvido em bom estado"}
          />
          {problemaNaDevolucao && (
            <Alert severity="warning" sx={{ mt: 1 }}>
              O equipamento vai pra manutenção e fica indisponível até alguém reativar manualmente no cadastro.
            </Alert>
          )}
          {erro && <Alert severity="error" sx={{ mt: 1 }}>{erro}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button onClick={fecharDialogoDevolucao}>Cancelar</Button>
          <Button variant="contained" onClick={confirmarDevolucao} disabled={processando}>
            Confirmar devolução
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={!!itemParaCancelar} onClose={fecharDialogoCancelamento} maxWidth="xs" fullWidth>
        <DialogTitle>Cancelar registro — {itemParaCancelar?.equipamentoNome}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Use quando o empréstimo foi registrado por engano (equipamento errado, pessoa desistiu etc.). O registro
            fica no histórico marcado como cancelado, não é apagado.
          </Typography>
          <TextField
            fullWidth
            label="Motivo (opcional)"
            multiline
            rows={2}
            margin="normal"
            value={motivoCancelamento}
            onChange={(e) => setMotivoCancelamento(e.target.value)}
          />
          {erro && <Alert severity="error" sx={{ mt: 1 }}>{erro}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button onClick={fecharDialogoCancelamento}>Voltar</Button>
          <Button variant="contained" color="warning" onClick={confirmarCancelamento} disabled={processando}>
            Confirmar cancelamento
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={!!detalheEmprestado} onClose={() => setDetalheEmprestado(null)} maxWidth="xs" fullWidth>
        <DialogTitle>Detalhes do empréstimo</DialogTitle>
        <DialogContent>
          {detalheEmprestado && (
            <Box display="flex" flexDirection="column" gap={0.75}>
              <Typography variant="body2"><strong>Equipamento:</strong> {detalheEmprestado.item.equipamentoNome}</Typography>
              <Typography variant="body2"><strong>Solicitante:</strong> {detalheEmprestado.emprestimo.nomeSolicitante}</Typography>
              <Typography variant="body2"><strong>Matrícula:</strong> {detalheEmprestado.emprestimo.matriculaSolicitante}</Typography>
              <Typography variant="body2"><strong>E-mail:</strong> {detalheEmprestado.emprestimo.emailSolicitante}</Typography>
              {detalheEmprestado.emprestimo.telefoneContato && (
                <Typography variant="body2"><strong>Telefone:</strong> {detalheEmprestado.emprestimo.telefoneContato}</Typography>
              )}
              {detalheEmprestado.emprestimo.finalidade && (
                <Typography variant="body2"><strong>Finalidade:</strong> {detalheEmprestado.emprestimo.finalidade}</Typography>
              )}
              <Typography variant="body2"><strong>Registrado em:</strong> {formatarDataHora(detalheEmprestado.emprestimo.dataRegistro)}</Typography>
              <Typography variant="body2"><strong>Atendido por:</strong> {detalheEmprestado.emprestimo.registradoPor || "-"}</Typography>
              <Typography variant="body2"><strong>Devolução prevista:</strong> {formatarData(detalheEmprestado.item.dataPrevistaDevolucao)}</Typography>
              {detalheEmprestado.item.atrasado && (
                <Alert severity="error" sx={{ mt: 1 }}>Este item está atrasado.</Alert>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetalheEmprestado(null)}>Fechar</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={!!historicoEquipamento} onClose={() => setHistoricoEquipamento(null)} maxWidth="sm" fullWidth>
        <DialogTitle>Histórico — {historicoEquipamento?.nome}</DialogTitle>
        <DialogContent>
          {itensHistoricoEquipamento.length === 0 ? (
            <Typography color="text.secondary">Nenhum empréstimo registrado para este equipamento ainda.</Typography>
          ) : (
            <>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {itensHistoricoEquipamento.length} empréstimo(s) no total
                {avariasHistoricoEquipamento > 0 && (
                  <>
                    {" — "}
                    <Box component="span" sx={{ color: "#C62828", fontWeight: "bold" }}>
                      {avariasHistoricoEquipamento} devolução(ões) com avaria
                    </Box>
                  </>
                )}
              </Typography>
              {avariasHistoricoEquipamento >= 2 && (
                <Alert severity="warning" sx={{ mb: 1 }}>
                  Este equipamento já voltou com avaria mais de uma vez — vale conferir se é desgaste recorrente
                  (equipamento com defeito crônico) ou má utilização.
                </Alert>
              )}
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Solicitante</TableCell>
                    <TableCell>Matrícula</TableCell>
                    <TableCell>Retirado em</TableCell>
                    <TableCell>Devolvido em</TableCell>
                    <TableCell>Situação</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {itensHistoricoEquipamento.map(({ emprestimo, item }) => (
                    <TableRow key={item.id}>
                      <TableCell>{emprestimo.nomeSolicitante}</TableCell>
                      <TableCell>{emprestimo.matriculaSolicitante}</TableCell>
                      <TableCell>{formatarDataHora(emprestimo.dataRegistro)}</TableCell>
                      <TableCell>{formatarData(item.dataDevolucaoReal)}</TableCell>
                      <TableCell>
                        <ChipSituacao item={item} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setHistoricoEquipamento(null)}>Fechar</Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={!!matriculaHistorico}
        onClose={() => setMatriculaHistorico(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Histórico — matrícula {matriculaHistorico}</DialogTitle>
        <DialogContent>
          {itensHistoricoMatricula.length === 0 ? (
            <Typography color="text.secondary">Nenhum empréstimo encontrado para esta matrícula.</Typography>
          ) : (
            <>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                {itensHistoricoMatricula.length} item(ns) emprestado(s) no total
                {avariasHistoricoMatricula > 0 && (
                  <>
                    {" — "}
                    <Box component="span" sx={{ color: "#C62828", fontWeight: "bold" }}>
                      {avariasHistoricoMatricula} devolvido(s) com avaria
                    </Box>
                  </>
                )}
              </Typography>
              {avariasHistoricoMatricula >= 2 && (
                <Alert severity="warning" sx={{ mb: 1 }}>
                  Este aluno já devolveu mais de um equipamento com avaria — vale conversar sobre cuidado no manuseio.
                </Alert>
              )}
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Equipamento</TableCell>
                    <TableCell>Retirado em</TableCell>
                    <TableCell>Devolvido em</TableCell>
                    <TableCell>Situação</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {itensHistoricoMatricula.map(({ emprestimo, item }) => (
                    <TableRow key={item.id}>
                      <TableCell>{item.equipamentoNome}</TableCell>
                      <TableCell>{formatarDataHora(emprestimo.dataRegistro)}</TableCell>
                      <TableCell>{formatarData(item.dataDevolucaoReal)}</TableCell>
                      <TableCell>
                        <ChipSituacao item={item} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMatriculaHistorico(null)}>Fechar</Button>
        </DialogActions>
      </Dialog>
    </PageLayout>
  );
}

import { useEffect, useState } from "react";
import {
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
  Pagination,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Button,
  Collapse,
  Tooltip,
} from "@mui/material";

import ScienceIcon from "@mui/icons-material/Science";
import BuildIcon from "@mui/icons-material/Build";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import HistoryIcon from "@mui/icons-material/History";
import FactCheckIcon from "@mui/icons-material/FactCheck";
import AssessmentIcon from "@mui/icons-material/Assessment";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

import PageLayout from "../components/PageLayout";
import ConferenciaEstoqueDialog from "../components/ConferenciaEstoqueDialog";
import FrascosDetalheDialog from "../components/FrascosDetalheDialog";
import PainelConferencias from "./PainelConferencias";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";

import {
  getInventarioReagentes,
  getInventarioEquipamentos,
  getInventarioResumo,
  getDashboardConferencias,
} from "../../services/inventarioService";

import {
  getMovimentacoesReagentes,
} from "../../services/movimentacaoInventarioService";
import { formatarDataHora } from "../../utils/formatarData";

const PAGE_SIZE = 10;

/* Ordenação movida para o backend via sort/direction params */

/* ======================================================
   ÍCONE DE ORDENAÇÃO
====================================================== */
const IconeOrdenacao = ({ coluna, colunaAtiva, direcao }) => {
  if (coluna !== colunaAtiva) {
    return (
      <span style={{ opacity: 0.3, marginLeft: 4, fontSize: 12 }}>▲▼</span>
    );
  }
  return (
    <span style={{ marginLeft: 4, fontSize: 12 }}>
      {direcao === "asc" ? "▲" : "▼"}
    </span>
  );
};

/* ======================================================
   TABELA GENÉRICA COM ORDENAÇÃO
====================================================== */
const TabelaInventario = ({ itens, colunas, sortKey, sortDir, onSort }) => {
  if (!itens || itens.length === 0) {
    return (
      <Typography color="text.secondary" sx={{ p: 2 }}>
        Nenhum item encontrado.
      </Typography>
    );
  }

  return (
    <TableContainer component={Paper} elevation={0}>
      <Table size="small">
        <TableHead>
          <TableRow sx={{ bgcolor: "#4CAF50" }}>
            {colunas.map((col) => (
              <TableCell
                key={col.key}
                sx={{
                  fontWeight: "bold",
                  color: "white",
                  cursor: col.ordenavel !== false ? "pointer" : "default",
                  userSelect: "none",
                  whiteSpace: "nowrap",
                  "&:hover":
                    col.ordenavel !== false ? { bgcolor: "#43A047" } : {},
                }}
                onClick={() => col.ordenavel !== false && onSort(col.key)}
              >
                {col.label}
                {col.ordenavel !== false && (
                  <IconeOrdenacao
                    coluna={col.key}
                    colunaAtiva={sortKey}
                    direcao={sortDir}
                  />
                )}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {itens.map((item) => (
            <TableRow key={item.id} hover>
              {colunas.map((col) => (
                <TableCell key={col.key}>
                  {col.render ? col.render(item) : (item[col.key] ?? "-")}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

/* ======================================================
   ABA CARD — bloco clicável que funciona como aba
====================================================== */
const AbaCard = ({ title, icon, color, total, alertas, ativo, onClick }) => (
  <Card
    onClick={onClick}
    sx={{
      height: "100%",
      borderLeft: `6px solid ${color}`,
      cursor: "pointer",
      outline: ativo ? `2px solid ${color}` : "2px solid transparent",
      boxShadow: ativo ? 6 : 2,
      transition: "all 0.2s ease",
      "&:hover": { boxShadow: 6, transform: "translateY(-2px)" },
    }}
  >
    <CardContent sx={{ pb: "12px !important" }}>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="flex-start"
      >
        <Box>
          <Typography
            variant="subtitle2"
            color="text.secondary"
            fontWeight="bold"
          >
            {title}
          </Typography>
          {total !== null && total !== undefined && (
            <Typography variant="h4" fontWeight="bold" sx={{ color, my: 0.5 }}>
              {total}
            </Typography>
          )}
        </Box>
        <Box sx={{ color, opacity: ativo ? 1 : 0.5 }}>{icon}</Box>
      </Box>
      {alertas && (
        <Box mt={1} display="flex" flexDirection="column" gap={0.8}>
          {alertas.map((a, i) => (
            <Chip
              key={i}
              label={`${a.label}: ${a.valor ?? "—"}`}
              color={a.valor > 0 ? a.cor : "default"}
              sx={{
                fontSize: "0.75rem",
                height: "auto",
                minHeight: 26,
                width: "100%",
                justifyContent: "center",
                "& .MuiChip-label": {
                  px: 1,
                  py: 0.5,
                  whiteSpace: "normal",
                  textAlign: "center",
                },
              }}
            />
          ))}
        </Box>
      )}
    </CardContent>
  </Card>
);

/* ======================================================
   CHIP DE STATUS (equipamentos)
====================================================== */
const StatusChip = ({ status }) => {
  const cores = {
    ATIVO: "success",
    MANUTENCAO: "warning",
    INATIVO: "default",
  };
  return (
    <Chip
      label={status ?? "-"}
      color={cores[status] ?? "default"}
      size="small"
    />
  );
};

/* ======================================================
   FILTROS
====================================================== */
const sxInput = { fontSize: "0.78rem" };
const sxMenuItem = { fontSize: "0.78rem" };

const FiltrosReagentes = ({ filtros, onChange, onLimpar }) => (
  <Grid container spacing={1} alignItems="center">
    <Grid item xs={12} sm={6} md={3}>
      <TextField
        fullWidth size="small" label="Nome" name="nome"
        value={filtros.nome} onChange={onChange}
        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 14 }} /></InputAdornment>, style: sxInput }}
        InputLabelProps={{ style: sxInput }}
      />
    </Grid>
    <Grid item xs={6} sm={3} md={2}>
      <FormControl fullWidth size="small">
        <InputLabel sx={sxInput}>Tipo</InputLabel>
        <Select name="tipo" value={filtros.tipo} onChange={onChange} label="Tipo" sx={sxInput}>
          <MenuItem value="" sx={sxMenuItem}>Todos</MenuItem>
          {["ÁCIDO","BASE","SAL","ÓXIDO","PERÓXIDO","INDICADOR","HIDRETO","OUTRO"].map(t => (
            <MenuItem key={t} value={t} sx={sxMenuItem}>{t.charAt(0) + t.slice(1).toLowerCase()}</MenuItem>
          ))}
        </Select>
      </FormControl>
    </Grid>
    <Grid item xs={6} sm={3} md={2}>
      <FormControl fullWidth size="small">
        <InputLabel sx={sxInput}>Controlado</InputLabel>
        <Select name="controlado" value={filtros.controlado} onChange={onChange} label="Controlado" sx={sxInput}>
          <MenuItem value="" sx={sxMenuItem}>Todos</MenuItem>
          <MenuItem value="sim" sx={sxMenuItem}>Sim</MenuItem>
          <MenuItem value="nao" sx={sxMenuItem}>Não</MenuItem>
        </Select>
      </FormControl>
    </Grid>
    <Grid item xs={6} sm={3} md={2}>
      <TextField fullWidth size="small" label="Validade de" name="validadeInicio"
        value={filtros.validadeInicio} onChange={onChange} type="date"
        InputProps={{ style: sxInput }} InputLabelProps={{ style: sxInput, shrink: true }} />
    </Grid>
    <Grid item xs={6} sm={3} md={2}>
      <TextField fullWidth size="small" label="Validade até" name="validadeFim"
        value={filtros.validadeFim} onChange={onChange} type="date"
        InputProps={{ style: sxInput }} InputLabelProps={{ style: sxInput, shrink: true }} />
    </Grid>
    <Grid item xs={12} sm={6} md={1}>
      <Button fullWidth variant="outlined" size="small" onClick={onLimpar}
        sx={{ borderColor: "#4CAF50", color: "#4CAF50", height: "40px", fontSize: "0.72rem", textTransform: "none" }}>
        Limpar
      </Button>
    </Grid>
  </Grid>
);

const FiltrosEquipamentos = ({ filtros, onChange, onLimpar }) => (
  <Grid container spacing={1} alignItems="center">
    <Grid item xs={12} sm={6} md={7}>
      <TextField
        fullWidth size="small" label="Nome" name="nome"
        value={filtros.nome} onChange={onChange}
        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 14 }} /></InputAdornment>, style: sxInput }}
        InputLabelProps={{ style: sxInput }}
      />
    </Grid>
    <Grid item xs={12} sm={4} md={4}>
      <FormControl fullWidth size="small">
        <InputLabel sx={sxInput}>Status</InputLabel>
        <Select name="status" value={filtros.status} onChange={onChange} label="Status" sx={sxInput}>
          <MenuItem value="" sx={sxMenuItem}>Todos</MenuItem>
          <MenuItem value="ATIVO" sx={sxMenuItem}>Ativo</MenuItem>
          <MenuItem value="INATIVO" sx={sxMenuItem}>Inativo</MenuItem>
          <MenuItem value="MANUTENCAO" sx={sxMenuItem}>Manutenção</MenuItem>
        </Select>
      </FormControl>
    </Grid>
    <Grid item xs={12} sm={2} md={1}>
      <Button fullWidth variant="outlined" size="small" onClick={onLimpar}
        sx={{ borderColor: "#4CAF50", color: "#4CAF50", height: "40px", fontSize: "0.72rem", textTransform: "none" }}>
        Limpar
      </Button>
    </Grid>
  </Grid>
);

/* ======================================================
   COLUNAS
====================================================== */
const labelMinimo = (item) =>
  item.unidadeQuantidadeMinima === "FRASCOS"
    ? `${item.quantidadeMinima} frasco(s)`
    : `${item.quantidadeMinima} ${item.unidade ?? ""}`;

const colunasReagentes = [
  { key: "nome", label: "Nome", ordenavel: true },
  { key: "descricao", label: "Marca / Lote", ordenavel: true },
  {
    key: "quantidade",
    label: "Quantidade em Estoque",
    ordenavel: true,
    render: (item) =>
      item.estoqueBaixo ? (
        <Tooltip title={`Estoque baixo — mínimo configurado: ${labelMinimo(item)}`}>
          <Box display="flex" alignItems="center" gap={0.5} sx={{ color: "#C62828" }}>
            <WarningAmberIcon fontSize="small" />
            {item.quantidade} {item.unidade ?? ""}
          </Box>
        </Tooltip>
      ) : (
        `${item.quantidade} ${item.unidade ?? ""}`
      ),
  },
  { key: "informacaoExtra", label: "Validade", ordenavel: true },
  {
    key: "status", label: "Tipo", ordenavel: true,
    render: (item) => <Chip label={item.status} size="small" color="primary" variant="outlined" />,
  },
];

const colunasEquipamentos = [
  { key: "nome", label: "Nome", ordenavel: true },
  { key: "descricao", label: "Modelo / Fabricante", ordenavel: true },
  { key: "informacaoExtra", label: "Nº Série", ordenavel: true },
  {
    key: "status", label: "Status", ordenavel: true,
    render: (item) => <StatusChip status={item.status} />,
  },
];

/* ======================================================
   FILTROS INICIAIS POR ABA
====================================================== */
const filtrosIniciais = {
  reagentes: { nome: "", tipo: "", controlado: "", validadeInicio: "", validadeFim: "" },
  equipamentos: { nome: "", status: "" },
};

/* ======================================================
   TABELA DE MOVIMENTAÇÕES (reagentes)
====================================================== */
const tipoChipColor = {
  ENTRADA: "success",
  SAIDA: "error",
  AJUSTE: "warning",
};

const tipoLabel = {
  ENTRADA: "Entrada",
  SAIDA: "Saída",
  AJUSTE: "Ajuste",
};

const colunasMov = [
  { key: "dataMovimentacao", label: "Data" },
  { key: "nome", label: "Reagente" },
  { key: "tipo", label: "Tipo" },
  { key: "quantidadeAlterada", label: "Quantidade" },
  { key: "motivo", label: "Motivo" },
  { key: "registradoPor", label: "Registrado por" },
];

const ordenarMovimentacoes = (itens, coluna, direcao) => {
  if (!coluna) return itens;
  return [...itens].sort((a, b) => {
    let valA = a[coluna] ?? "";
    let valB = b[coluna] ?? "";
    if (coluna === "dataMovimentacao") {
      return direcao === "asc"
        ? new Date(valA) - new Date(valB)
        : new Date(valB) - new Date(valA);
    }
    return direcao === "asc"
      ? String(valA).localeCompare(String(valB), "pt-BR", {
          sensitivity: "base",
        })
      : String(valB).localeCompare(String(valA), "pt-BR", {
          sensitivity: "base",
        });
  });
};

const MOV_PAGE_SIZE = 10;

const TabelaMovimentacoes = ({ movimentacoes, loadingMov }) => {
  const [filtroBusca, setFiltroBusca] = useState("");
  const [colunaOrdem, setColunaOrdem] = useState("dataMovimentacao");
  const [direcao, setDirecao] = useState("desc");
  const [paginaAtual, setPaginaAtual] = useState(1);

  const handleOrdenar = (key) => {
    if (colunaOrdem === key) {
      setDirecao((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setColunaOrdem(key);
      setDirecao("asc");
    }
    setPaginaAtual(1);
  };

  const itensFiltradosOrdenados = ordenarMovimentacoes(
    movimentacoes.filter((m) => {
      return (
        !filtroBusca ||
        m.nome?.toLowerCase().includes(filtroBusca.toLowerCase()) ||
        m.motivo?.toLowerCase().includes(filtroBusca.toLowerCase())
      );
    }),
    colunaOrdem,
    direcao,
  );

  const totalPaginas = Math.ceil(
    itensFiltradosOrdenados.length / MOV_PAGE_SIZE,
  );
  const itensPagina = itensFiltradosOrdenados.slice(
    (paginaAtual - 1) * MOV_PAGE_SIZE,
    paginaAtual * MOV_PAGE_SIZE,
  );

  const handleFiltroBusca = (e) => {
    setFiltroBusca(e.target.value);
    setPaginaAtual(1);
  };
  const handleLimpar = () => {
    setFiltroBusca("");
    setPaginaAtual(1);
  };

  if (loadingMov) {
    return (
      <Box display="flex" justifyContent="center" p={4}>
        <CircularProgress sx={{ color: "#4CAF50" }} />
      </Box>
    );
  }

  const thStyle = (key) => ({
    fontWeight: "bold",
    color: "white",
    cursor: "pointer",
    userSelect: "none",
    whiteSpace: "nowrap",
    "&:hover": { bgcolor: "#43A047" },
  });

  return (
    <Box>
      <Box display="flex" gap={2} mb={2} alignItems="center" flexWrap="wrap">
        <TextField
          size="small"
          placeholder="Buscar por nome ou motivo..."
          value={filtroBusca}
          onChange={handleFiltroBusca}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ fontSize: 14 }} />
              </InputAdornment>
            ),
            style: { fontSize: "0.78rem" },
          }}
          sx={{ width: 280 }}
        />
        <Button
          size="small"
          variant="outlined"
          onClick={handleLimpar}
          sx={{ borderColor: "#4CAF50", color: "#4CAF50", fontSize: "0.72rem", textTransform: "none" }}
        >
          Limpar
        </Button>
      </Box>

      {itensFiltradosOrdenados.length === 0 ? (
        <Typography color="text.secondary" sx={{ p: 2 }}>
          Nenhuma movimentação encontrada.
        </Typography>
      ) : (
        <TableContainer component={Paper} elevation={0}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: "#4CAF50" }}>
                {colunasMov.map((col) => (
                  <TableCell
                    key={col.key}
                    sx={thStyle(col.key)}
                    onClick={() => handleOrdenar(col.key)}
                  >
                    {col.label}
                    {colunaOrdem === col.key ? (
                      <span style={{ marginLeft: 4, fontSize: 12 }}>
                        {direcao === "asc" ? "▲" : "▼"}
                      </span>
                    ) : (
                      <span
                        style={{ opacity: 0.3, marginLeft: 4, fontSize: 12 }}
                      >
                        ▲▼
                      </span>
                    )}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {itensPagina.map((mov, index) => (
                <TableRow key={index} hover>
                  <TableCell sx={{ whiteSpace: "nowrap", fontSize: "0.8rem" }}>
                    {formatarDataHora(mov.dataMovimentacao)}
                  </TableCell>
                  <TableCell sx={{ fontSize: "0.8rem" }}>
                    {mov.nome ?? "-"}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={tipoLabel[mov.tipoMovimentacao] ?? mov.tipoMovimentacao}
                      size="small"
                      color={tipoChipColor[mov.tipoMovimentacao] ?? "default"}
                      sx={{ fontSize: "0.7rem" }}
                    />
                  </TableCell>
                  <TableCell sx={{ fontSize: "0.8rem" }}>
                    {mov.quantidadeAlterada != null
                      ? `${mov.quantidadeAlterada} ${mov.unidadeReagente ?? ""}`
                      : "-"}
                  </TableCell>
                  <TableCell sx={{ fontSize: "0.8rem" }}>
                    {mov.motivo ?? "-"}
                  </TableCell>
                  <TableCell sx={{ fontSize: "0.8rem" }}>
                    {mov.registradoPor ?? "-"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {totalPaginas > 1 && (
        <Box display="flex" justifyContent="center" mt={3}>
          <Pagination
            count={totalPaginas}
            page={paginaAtual}
            onChange={(_, p) => setPaginaAtual(p)}
            color="primary"
            shape="rounded"
          />
        </Box>
      )}
    </Box>
  );
};

/* ======================================================
   MAIN
====================================================== */
const CHAVES = ["reagentes", "equipamentos"];

const SERVICE_POR_ABA = {
  reagentes: getInventarioReagentes,
  equipamentos: getInventarioEquipamentos,
};

const COLUNAS_POR_ABA = {
  reagentes: colunasReagentes,
  equipamentos: colunasEquipamentos,
};

export default function Inventario() {
  const [abaAtiva, setAbaAtiva] = useState(0); // 0 = reagentes, 1 = equipamentos, 2 = movimentações
  const [loading, setLoading] = useState(true);
  const [loadingMov, setLoadingMov] = useState(true);
  const [filtrosVisiveis, setFiltrosVisiveis] = useState(true);
  const [filtros, setFiltros] = useState(filtrosIniciais);
  const [movimentacoes, setMovimentacoes] = useState([]);
  const [resumo, setResumo] = useState(null);
  const [conferenciasResumo, setConferenciasResumo] = useState(null);
  const [conferenciaReagente, setConferenciaReagente] = useState(null);
  const [frascosDetalheReagente, setFrascosDetalheReagente] = useState(null);

  const [dados, setDados] = useState({
    reagentes: { content: [], totalElements: 0, totalPages: 0 },
    equipamentos: { content: [], totalElements: 0, totalPages: 0 },
  });
  const [paginas, setPaginas] = useState({ reagentes: 1, equipamentos: 1 });
  const [ordenacao, setOrdenacao] = useState({
    reagentes: { sort: "nome", direction: "asc" },
    equipamentos: { sort: "nome", direction: "asc" },
  });

  const isAbaMovimentacoes = abaAtiva === 2;
  const isAbaConferencias = abaAtiva === 3;
  const chaveAtiva = CHAVES[abaAtiva] ?? null;

  const carregarAba = async (chave, page = 1, sort = null, direction = null) => {
    setLoading(true);
    try {
      const ord = ordenacao[chave];
      const s = sort ?? ord.sort;
      const d = direction ?? ord.direction;
      const resultado = await SERVICE_POR_ABA[chave](page - 1, PAGE_SIZE, s, d);
      setDados((prev) => ({ ...prev, [chave]: resultado }));
    } catch (error) {
      console.error(`Erro ao carregar ${chave}:`, error);
    } finally {
      setLoading(false);
    }
  };

  const carregarMovimentacoes = async () => {
    setLoadingMov(true);
    try {
      const movReag = await getMovimentacoesReagentes();
      const formatadas = (movReag ?? []).map((m) => ({
        ...m,
        nome: m.nomeReagente,
        registradoPor: m.registradoPor ?? "-",
      }));
      setMovimentacoes(
        formatadas.sort((a, b) => new Date(b.dataMovimentacao) - new Date(a.dataMovimentacao))
      );
    } catch (error) {
      console.error("Erro ao carregar movimentações:", error);
    } finally {
      setLoadingMov(false);
    }
  };

  const carregarResumo = async () => {
    try {
      const data = await getInventarioResumo();
      setResumo(data);
    } catch (error) {
      console.error("Erro ao carregar resumo:", error);
    }
  };

  const carregarConferenciasResumo = async () => {
    try {
      const data = await getDashboardConferencias();
      setConferenciasResumo(data);
    } catch (error) {
      console.error("Erro ao carregar resumo de conferências:", error);
    }
  };

  useEffect(() => {
    CHAVES.forEach((chave) => carregarAba(chave, 1));
    carregarMovimentacoes();
    carregarResumo();
    carregarConferenciasResumo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePaginaChange = (_, novaPagina) => {
    if (!chaveAtiva) return;
    setPaginas((prev) => ({ ...prev, [chaveAtiva]: novaPagina }));
    carregarAba(chaveAtiva, novaPagina);
  };

  const handleFiltroChange = (e) => {
    if (!chaveAtiva) return;
    const { name, value } = e.target;
    setFiltros((prev) => ({
      ...prev,
      [chaveAtiva]: { ...prev[chaveAtiva], [name]: value },
    }));
  };

  const handleLimparFiltros = () => {
    if (!chaveAtiva) return;
    setFiltros((prev) => ({ ...prev, [chaveAtiva]: filtrosIniciais[chaveAtiva] }));
  };

  const handleSort = (key) => {
    if (!chaveAtiva) return;
    const atual = ordenacao[chaveAtiva];
    const newDirection = atual.sort === key && atual.direction === "asc" ? "desc" : "asc";
    setOrdenacao((prev) => ({ ...prev, [chaveAtiva]: { sort: key, direction: newDirection } }));
    setPaginas((prev) => ({ ...prev, [chaveAtiva]: 1 }));
    carregarAba(chaveAtiva, 1, key, newDirection);
  };

  const aplicarFiltros = (itens) => {
    if (!chaveAtiva) return itens;
    const f = filtros[chaveAtiva];
    if (chaveAtiva === "reagentes") {
      return itens.filter((item) => {
        const nomeOk = !f.nome || item.nome?.toLowerCase().includes(f.nome.toLowerCase());
        const tipoOk = !f.tipo || item.status === f.tipo;
        const controladoOk =
          !f.controlado ||
          (f.controlado === "sim" && item.descricao?.includes("controlado")) ||
          f.controlado === "nao";
        return nomeOk && tipoOk && controladoOk;
      });
    }
    if (chaveAtiva === "equipamentos") {
      return itens.filter((item) => {
        const nomeOk = !f.nome || item.nome?.toLowerCase().includes(f.nome.toLowerCase());
        const statusOk = !f.status || item.status === f.status;
        return nomeOk && statusOk;
      });
    }
    return itens;
  };

  const itensFiltrados = chaveAtiva ? aplicarFiltros(dados[chaveAtiva].content) : [];

  const colunasComAcoes =
    chaveAtiva === "reagentes"
      ? [
          ...colunasReagentes,
          {
            key: "frascos",
            label: "Frascos",
            ordenavel: false,
            render: (item) => (
              <Button
                size="small"
                variant="outlined"
                startIcon={<VisibilityOutlinedIcon fontSize="small" />}
                onClick={() => setFrascosDetalheReagente(item)}
                sx={{
                  textTransform: "none",
                  fontWeight: "bold",
                  whiteSpace: "nowrap",
                  color: "#2E7D32",
                  borderColor: "#4CAF50",
                  "&:hover": { borderColor: "#388E3C", bgcolor: "#E8F5E9" },
                }}
              >
                Detalhes
              </Button>
            ),
          },
          {
            key: "acoes",
            label: "Ações",
            ordenavel: false,
            render: (item) => (
              <Button
                size="small"
                variant="contained"
                startIcon={<FactCheckIcon fontSize="small" />}
                onClick={() => setConferenciaReagente(item)}
                sx={{
                  textTransform: "none",
                  fontWeight: "bold",
                  whiteSpace: "nowrap",
                  bgcolor: "#4CAF50",
                  boxShadow: 2,
                  "&:hover": { bgcolor: "#388E3C" },
                }}
              >
                Conferência
              </Button>
            ),
          },
        ]
      : chaveAtiva
      ? COLUNAS_POR_ABA[chaveAtiva]
      : [];

  const renderFiltros = () => {
    if (!chaveAtiva) return null;
    const props = {
      filtros: filtros[chaveAtiva],
      onChange: handleFiltroChange,
      onLimpar: handleLimparFiltros,
    };
    if (chaveAtiva === "reagentes") return <FiltrosReagentes {...props} />;
    if (chaveAtiva === "equipamentos") return <FiltrosEquipamentos {...props} />;
    return null;
  };

  return (
    <PageLayout
      title="Inventário Geral"
      contentSx={{ bgcolor: "#f5f5f5", minHeight: "100vh" }}
    >
        {/* HEADER */}
        <Box mb={3}>
          <Typography variant="h4" fontWeight="bold">
            Inventário Geral
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Visão consolidada de reagentes e equipamentos do laboratório
          </Typography>
        </Box>

        {/* KPI CARDS */}
        <Grid container spacing={2} mb={3}>
          <Grid item xs={12} sm={6} md={3}>
            <AbaCard
              title="Reagentes"
              icon={<ScienceIcon fontSize="large" />}
              color="#4CAF50"
              total={resumo?.totalReagentes ?? dados.reagentes.totalElements}
              ativo={abaAtiva === 0}
              onClick={() => setAbaAtiva(0)}
              alertas={[
                { label: "Vencidos", valor: resumo?.reagentesVencidos, cor: "error" },
                { label: "Vencendo nos próximos 30 dias", valor: resumo?.reagentesProximosVencimento, cor: "warning" },
                { label: "Estoque baixo", valor: resumo?.reagentesEstoqueBaixo, cor: "error" },
                { label: "Controlados", valor: resumo?.reagentesControlados, cor: "secondary" },
              ]}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <AbaCard
              title="Equipamentos"
              icon={<BuildIcon fontSize="large" />}
              color="#FF9800"
              total={resumo?.totalEquipamentos ?? dados.equipamentos.totalElements}
              ativo={abaAtiva === 1}
              onClick={() => setAbaAtiva(1)}
              alertas={[
                { label: "Ativos", valor: resumo?.equipamentosAtivos, cor: "success" },
                { label: "Manutenção", valor: resumo?.equipamentosEmManutencao, cor: "warning" },
                { label: "Inativos", valor: resumo?.equipamentosInativos, cor: "error" },
              ]}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <AbaCard
              title="Movimentações"
              icon={<HistoryIcon fontSize="large" />}
              color="#607D8B"
              total={null}
              ativo={abaAtiva === 2}
              onClick={() => setAbaAtiva(2)}
              alertas={[
                { label: "Hoje", valor: resumo?.movimentacoesHoje, cor: "primary" },
                { label: "7 dias", valor: resumo?.movimentacoes7Dias, cor: "info" },
                { label: "30 dias", valor: resumo?.movimentacoes30Dias, cor: "default" },
              ]}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <AbaCard
              title="Conferências"
              icon={<AssessmentIcon fontSize="large" />}
              color="#9C27B0"
              total={conferenciasResumo?.totalConferencias ?? 0}
              ativo={abaAtiva === 3}
              onClick={() => setAbaAtiva(3)}
              alertas={[
                { label: "Divergências", valor: conferenciasResumo?.totalDivergencias, cor: "warning" },
                {
                  label: "Acurácia (%)",
                  valor: conferenciasResumo ? Math.round(conferenciasResumo.taxaAcuracia) : undefined,
                  cor: "success",
                },
              ]}
            />
          </Grid>
        </Grid>

        {/* CONTEÚDO */}
        <Card>
          <CardContent>
            {isAbaMovimentacoes ? (
              <TabelaMovimentacoes movimentacoes={movimentacoes} loadingMov={loadingMov} />
            ) : isAbaConferencias ? (
              <PainelConferencias />
            ) : (
              <>
                <Box display="flex" justifyContent="flex-end" mb={1}>
                  <Button
                    size="small"
                    startIcon={<FilterListIcon />}
                    onClick={() => setFiltrosVisiveis((prev) => !prev)}
                    sx={{ color: "#4CAF50", textTransform: "none" }}
                  >
                    {filtrosVisiveis ? "Ocultar filtros" : "Mostrar filtros"}
                  </Button>
                </Box>

                <Collapse in={filtrosVisiveis}>
                  <Box sx={{ bgcolor: "#f9f9f9", border: "1px solid #e0e0e0", borderRadius: 2, p: 2, mb: 2 }}>
                    {renderFiltros()}
                  </Box>
                </Collapse>

                {loading ? (
                  <Box display="flex" justifyContent="center" p={4}>
                    <CircularProgress sx={{ color: "#4CAF50" }} />
                  </Box>
                ) : (
                  <TabelaInventario
                    itens={itensFiltrados}
                    colunas={colunasComAcoes}
                    sortKey={chaveAtiva ? ordenacao[chaveAtiva].sort : "nome"}
                    sortDir={chaveAtiva ? ordenacao[chaveAtiva].direction : "asc"}
                    onSort={handleSort}
                  />
                )}

                {!loading && chaveAtiva && dados[chaveAtiva].totalPages > 1 && (
                  <Box display="flex" justifyContent="center" mt={3}>
                    <Pagination
                      count={dados[chaveAtiva].totalPages}
                      page={paginas[chaveAtiva]}
                      onChange={handlePaginaChange}
                      color="primary"
                      shape="rounded"
                    />
                  </Box>
                )}
              </>
            )}
          </CardContent>
        </Card>

        <ConferenciaEstoqueDialog
          open={!!conferenciaReagente}
          reagente={conferenciaReagente}
          onClose={() => setConferenciaReagente(null)}
          onSuccess={() => {
            carregarAba("reagentes", paginas.reagentes);
            carregarMovimentacoes();
            carregarResumo();
            carregarConferenciasResumo();
          }}
        />

        <FrascosDetalheDialog
          open={!!frascosDetalheReagente}
          reagente={frascosDetalheReagente}
          onClose={() => setFrascosDetalheReagente(null)}
          onFrascoAjustado={() => {
            carregarAba("reagentes", paginas.reagentes);
            carregarMovimentacoes();
            carregarResumo();
          }}
        />
    </PageLayout>
  );
}

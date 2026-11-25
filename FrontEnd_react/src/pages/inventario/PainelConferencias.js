import { useEffect, useState } from "react";
import {
  Box,
  Grid,
  Typography,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Tooltip as MuiTooltip,
  IconButton,
} from "@mui/material";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import Inventory2OutlinedIcon from "@mui/icons-material/Inventory2Outlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { formatarData, formatarDataHora } from "../../utils/formatarData";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

import { getDashboardConferencias } from "../../services/inventarioService";
import { MOTIVO_AJUSTE_LABELS } from "../components/ConferenciaEstoqueDialog";
import FrascosDetalheDialog from "../components/FrascosDetalheDialog";
import EditarConferenciaDialog from "../components/EditarConferenciaDialog";

// Ícone "i" com explicação + exemplo ao passar o mouse (funciona por toque
// também, já é o comportamento padrão do Tooltip do MUI).
const InfoTip = ({ title }) => (
  <MuiTooltip title={title} arrow placement="top" enterTouchDelay={0}>
    <InfoOutlinedIcon
      fontSize="inherit"
      sx={{ fontSize: 15, color: "text.disabled", ml: 0.5, verticalAlign: "middle", cursor: "help" }}
    />
  </MuiTooltip>
);

// Card branco arredondado com sombra — mesmo padrão visual usado no
// painel inicial (Home.js / LineChartDashboard.js).
const PainelCard = ({ title, children }) => (
  <Box
    sx={{
      bgcolor: "white",
      borderRadius: 3,
      p: 3,
      boxShadow: 2,
      height: "100%",
      transition: "box-shadow 0.3s ease",
      "&:hover": { boxShadow: 4 },
    }}
  >
    {title && (
      <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, fontSize: "1.05rem" }}>
        {title}
      </Typography>
    )}
    {children}
  </Box>
);

const StatBox = ({ label, valor, cor, legenda, info }) => (
  <PainelCard>
    <Typography variant="subtitle2" color="text.secondary" fontWeight="bold">
      {label}
      {info && <InfoTip title={info} />}
    </Typography>
    <Typography variant="h4" fontWeight="bold" sx={{ color: cor, mt: 0.5 }}>
      {valor}
    </Typography>
    {legenda && (
      <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
        {legenda}
      </Typography>
    )}
  </PainelCard>
);

const formatQtd = (n) => {
  if (n === null || n === undefined || Number.isNaN(n)) return '—';
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
};

const CORES_MOTIVO = ["#4CAF50", "#FF9800", "#EF5350", "#42A5F5", "#AB47BC", "#8D6E63"];

// Dias crus só são legíveis em valores pequenos — a partir de um mês,
// mostra em meses (e em anos, se passar de um ano).
const formatDias = (dias) => {
  if (dias < 30) {
    return `${dias} ${dias === 1 ? "dia" : "dias"}`;
  }
  if (dias < 365) {
    const meses = Math.round(dias / 30);
    return `${meses} ${meses === 1 ? "mês" : "meses"}`;
  }
  const anos = Math.round(dias / 365);
  return `${anos} ${anos === 1 ? "ano" : "anos"}`;
};

// Categoriza há quanto tempo um reagente não é conferido, em faixas com
// significado prático em vez de um número solto de dias.
const categorizarCobertura = (dias) => {
  if (dias === null || dias === undefined) {
    return { label: "Nunca conferido", cor: "error" };
  }
  if (dias <= 90) {
    return { label: `Em dia (conferido há ${formatDias(dias)})`, cor: "success" };
  }
  if (dias <= 240) {
    return { label: `Atenção (conferido há ${formatDias(dias)})`, cor: "warning" };
  }
  return { label: `Crítico (conferido há ${formatDias(dias)})`, cor: "error" };
};

export default function PainelConferencias() {
  const [dados, setDados] = useState(null);
  const [loading, setLoading] = useState(true);
  const [conferenciaDetalhe, setConferenciaDetalhe] = useState(null);
  const [conferenciaEmEdicao, setConferenciaEmEdicao] = useState(null);

  const carregarDados = () => {
    getDashboardConferencias()
      .then(setDados)
      .catch((error) => console.error("Erro ao carregar painel de conferências:", error))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    carregarDados();
  }, []);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" p={4}>
        <CircularProgress sx={{ color: "#4CAF50" }} />
      </Box>
    );
  }

  if (!dados || dados.totalConferencias === 0) {
    return (
      <Typography color="text.secondary" sx={{ p: 2 }}>
        Nenhuma conferência de estoque registrada ainda. Use o botão de conferir
        estoque na aba Reagentes para começar a alimentar este painel.
      </Typography>
    );
  }

  const dadosPorMotivo = (dados.porMotivo || []).map((m) => ({
    motivo: MOTIVO_AJUSTE_LABELS[m.motivo] || m.motivo,
    quantidade: m.quantidade,
  }));

  const perdasPorReagente = dados.perdasPorReagente || [];
  const sobrasPorReagente = dados.sobrasPorReagente || [];
  const cobertura = dados.coberturaConferencias || [];

  return (
    <Box>
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={4}>
          <StatBox
            label="Conferências realizadas"
            valor={dados.totalConferencias}
            cor="#607D8B"
            legenda="no total"
            info="Quantidade de vezes que o estoque físico foi conferido e comparado com o sistema. Exemplo: conferir o Ácido Nítrico duas vezes neste mês conta como 2 conferências."
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatBox
            label="Divergências"
            valor={dados.totalDivergencias}
            cor="#FF9800"
            legenda="identificadas até agora"
            info="Conferências em que a contagem física divergiu do valor registrado no sistema. Exemplo: o sistema registrava 500 ml e a contagem indicou 480 ml — isso é considerado 1 divergência."
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <StatBox
            label="Taxa de acurácia"
            valor={`${dados.taxaAcuracia.toFixed(0)}%`}
            cor="#4CAF50"
            legenda="das conferências realizadas"
            info="Percentual das conferências em que a contagem física correspondeu exatamente ao valor registrado no sistema, sem necessidade de ajuste. Exemplo: 8 de 10 conferências sem divergência resultam em 80% de acurácia."
          />
        </Grid>
      </Grid>

      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} md={6}>
          <PainelCard title="Divergências por motivo">
            {dadosPorMotivo.length === 0 ? (
              <Typography color="text.secondary">Nenhuma divergência registrada.</Typography>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={dadosPorMotivo} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E0E0E0" />
                  <XAxis dataKey="motivo" tick={{ fontSize: 11 }} interval={0} />
                  <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#fff", borderRadius: "8px", boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }}
                  />
                  <Bar dataKey="quantidade" radius={[6, 6, 0, 0]}>
                    {dadosPorMotivo.map((_, index) => (
                      <Cell key={index} fill={CORES_MOTIVO[index % CORES_MOTIVO.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </PainelCard>
        </Grid>

        <Grid item xs={12} md={3}>
          <PainelCard title="Reagentes com mais divergência">
            {(dados.rankingDivergencias || []).length === 0 ? (
              <Typography color="text.secondary">Nenhuma divergência registrada.</Typography>
            ) : (
              <Box display="flex" flexDirection="column" gap={1.5}>
                {dados.rankingDivergencias.map((r, i) => (
                  <Box key={i} display="flex" justifyContent="space-between" alignItems="center">
                    <Typography variant="body2">{i + 1}. {r.nomeReagente}</Typography>
                    <Chip label={r.quantidade} size="small" color="warning" />
                  </Box>
                ))}
              </Box>
            )}
          </PainelCard>
        </Grid>

        <Grid item xs={12} md={3}>
          <PainelCard
            title={
              <>
                Perdas e sobras por reagente
                <InfoTip title="Total perdido ou encontrado a mais em cada reagente, somando todas as conferências. Exemplo: se duas conferências do Ácido Nítrico apontaram falta de 50 ml e 30 ml, a linha mostra 80 ml perdidos nesse reagente." />
              </>
            }
          >
            {perdasPorReagente.length === 0 && sobrasPorReagente.length === 0 ? (
              <Typography color="text.secondary">Nenhuma divergência registrada.</Typography>
            ) : (
              <Box display="flex" flexDirection="column" gap={1}>
                {perdasPorReagente.map((p, i) => (
                  <Box key={`perda-${i}`} display="flex" justifyContent="space-between">
                    <Typography variant="body2">{p.nomeReagente}</Typography>
                    <Typography variant="body2" sx={{ color: "#EF5350", whiteSpace: "nowrap", ml: 1 }}>
                      − {formatQtd(Math.abs(p.valor))} {p.unidade}
                    </Typography>
                  </Box>
                ))}
                {sobrasPorReagente.map((s, i) => (
                  <Box key={`sobra-${i}`} display="flex" justifyContent="space-between">
                    <Typography variant="body2">{s.nomeReagente}</Typography>
                    <Typography variant="body2" sx={{ color: "#4CAF50", whiteSpace: "nowrap", ml: 1 }}>
                      + {formatQtd(s.valor)} {s.unidade}
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}
          </PainelCard>
        </Grid>
      </Grid>

      <Box mb={3}>
      <PainelCard
        title={
          <>
            Cobertura de conferências
            <InfoTip title="Mostra há quanto tempo cada reagente foi conferido pela última vez, priorizando reagentes controlados e os que nunca foram conferidos. Exemplo: um reagente controlado que nunca foi conferido aparece no topo da lista." />
          </>
        }
      >
        {cobertura.length === 0 ? (
          <Typography color="text.secondary">Nenhum reagente cadastrado.</Typography>
        ) : (
          <TableContainer component={Paper} elevation={0}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: "#4CAF50" }}>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>Reagente</TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>Controlado</TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>Última conferência</TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>Situação</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {cobertura.map((c, i) => {
                  const situacao = categorizarCobertura(c.diasSemConferencia);
                  return (
                    <TableRow key={i} hover>
                      <TableCell sx={{ fontSize: "0.8rem" }}>{c.nomeReagente}</TableCell>
                      <TableCell sx={{ fontSize: "0.8rem" }}>
                        {c.controlado ? <Chip label="Sim" size="small" color="secondary" /> : "-"}
                      </TableCell>
                      <TableCell sx={{ fontSize: "0.8rem", whiteSpace: "nowrap" }}>
                        {formatarData(c.ultimaConferencia)}
                      </TableCell>
                      <TableCell sx={{ fontSize: "0.8rem" }}>
                        <Chip label={situacao.label} size="small" color={situacao.cor} sx={{ fontSize: "0.7rem" }} />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </PainelCard>
      </Box>

      <PainelCard title="Últimas conferências">
        {(dados.ultimasConferencias || []).length === 0 ? (
          <Typography color="text.secondary">Nenhuma conferência registrada.</Typography>
        ) : (
          <TableContainer component={Paper} elevation={0}>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ bgcolor: "#4CAF50" }}>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>Data</TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>Reagente</TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>Diferença</TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>Motivo</TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>Registrado por</TableCell>
                  <TableCell sx={{ color: "white", fontWeight: "bold" }}>Ações</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {dados.ultimasConferencias.map((c, i) => (
                  <TableRow key={i} hover>
                    <TableCell sx={{ fontSize: "0.8rem", whiteSpace: "nowrap" }}>
                      {formatarDataHora(c.dataConferencia)}
                    </TableCell>
                    <TableCell sx={{ fontSize: "0.8rem" }}>{c.nomeReagente}</TableCell>
                    <TableCell sx={{ fontSize: "0.8rem" }}>
                      {c.diferenca === 0 ? (
                        <Chip label="Sem divergência" size="small" color="success" sx={{ fontSize: "0.7rem" }} />
                      ) : (
                        `${c.diferenca > 0 ? "+" : ""}${formatQtd(c.diferenca)} ${c.unidadeReagente ?? ""}`
                      )}
                    </TableCell>
                    <TableCell sx={{ fontSize: "0.8rem" }}>
                      {c.motivo ? (MOTIVO_AJUSTE_LABELS[c.motivo] || c.motivo) : "-"}
                      {c.editadoEm && (
                        <MuiTooltip title={`Corrigido por ${c.editadoPor} em ${formatarDataHora(c.editadoEm)}`}>
                          <Chip label="corrigido" size="small" variant="outlined" sx={{ ml: 0.5, fontSize: "0.65rem", height: 18 }} />
                        </MuiTooltip>
                      )}
                    </TableCell>
                    <TableCell sx={{ fontSize: "0.8rem" }}>{c.registradoPor ?? "-"}</TableCell>
                    <TableCell>
                      <MuiTooltip title="Ver composição da contagem e frascos afetados">
                        <IconButton size="small" onClick={() => setConferenciaDetalhe(c)}>
                          <Inventory2OutlinedIcon fontSize="small" sx={{ color: "#4CAF50" }} />
                        </IconButton>
                      </MuiTooltip>
                      <MuiTooltip title="Corrigir motivo/observação">
                        <IconButton size="small" onClick={() => setConferenciaEmEdicao(c)}>
                          <EditOutlinedIcon fontSize="small" sx={{ color: "#607D8B" }} />
                        </IconButton>
                      </MuiTooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </PainelCard>

      <FrascosDetalheDialog
        open={!!conferenciaDetalhe}
        conferencia={conferenciaDetalhe}
        onClose={() => setConferenciaDetalhe(null)}
      />

      <EditarConferenciaDialog
        open={!!conferenciaEmEdicao}
        conferencia={conferenciaEmEdicao}
        onClose={() => setConferenciaEmEdicao(null)}
        onSuccess={carregarDados}
      />
    </Box>
  );
}

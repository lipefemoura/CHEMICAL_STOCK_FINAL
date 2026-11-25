import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Typography,
  Box,
  Grid,
  Button,
  Card,
  CardContent,
  Chip,
} from "@mui/material";

import Inventory2Icon from "@mui/icons-material/Inventory2";
import WarningIcon from "@mui/icons-material/Warning";
import SecurityIcon from "@mui/icons-material/Security";
import ScheduleIcon from "@mui/icons-material/Schedule";

import { FaPlus } from "react-icons/fa";

import PageLayout from "../components/PageLayout";
import KpiCard from "./components/KpiCard";
import GraficoTiposReagente from "./graficos/GraficoTiposReagente";
import GraficoValidadeReagentes from "./graficos/GraficoValidadeReagentes";
import TabelaListaReagentes from "./tabelas/TabelaListaReagentes";

import { apiGet } from "../../services/api";
import {
  getReagentes,
  getQuantidadeReagentesVencidos,
  getQuantidadeControlados,
  getGraficoValidade
} from "../../services/reagenteService";

import {
  getTotalFrascos
} from "../../services/frascoReagenteService";

/* ======================================================
   HEADER
====================================================== */
const EstoqueHeader = () => (
  <Box
    mb={3}
    display="flex"
    justifyContent="space-between"
    alignItems="center"
    flexWrap="wrap"
    gap={2}
  >
    <Box>
      <Typography variant="h4" fontWeight="bold">
        Estoque de Reagentes
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Visão geral, alertas e controle de reagentes laboratoriais
      </Typography>
    </Box>

    <Button
      component={Link}
      to="/reagenteCadastro"
      variant="contained"
      startIcon={<FaPlus />}
      sx={{
        bgcolor: "#4CAF50",
        fontWeight: "bold",
        textTransform: "none",
      }}
    >
      Novo Reagente
    </Button>
  </Box>
);

/* ======================================================
   MAIN
====================================================== */
export default function EstoqueReagentes() {
  const [reagentes, setReagentes] = useState([]);

  const [kpis, setKpis] = useState({
    frascos: 0,
    vencidos: 0,
    proximos: 0,
    controlados: 0,
  });

  useEffect(() => {
    carregarDados();
  }, []);

const carregarDados = async () => {
  try {
    const [
      dadosReagentes,
      totalFrascos,
      quantidadeVencidos,
      quantidadeControlados,
      dadosGrafico
    ] = await Promise.all([
      getReagentes(),
      getTotalFrascos(),                 // vem do FrascoService
      getQuantidadeReagentesVencidos(), // vem do ReagenteService
      getQuantidadeControlados(),       // vem do ReagenteService
      getGraficoValidade()              // vem do ReagenteService
    ]);

    setReagentes(dadosReagentes);

    setKpis({
      frascos: totalFrascos,
      vencidos: quantidadeVencidos,
      proximos: dadosGrafico.proximos ?? 0,
      controlados: quantidadeControlados,
    });

  } catch (error) {
    console.error("Erro ao carregar estoque:", error);
  }
};
  return (
    <PageLayout
      title="Estoque de Reagentes"
      contentSx={{ bgcolor: "#f5f5f5", minHeight: "100vh" }}
    >
        <EstoqueHeader />

        {/* KPIs */}
        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} sm={6} md={3}>
            <KpiCard
              title="Total de Frascos"
              value={kpis.frascos}
              color="#4CAF50"
              icon={<Inventory2Icon fontSize="large" />}
              modalContent={
                <Typography>Totais consolidados do estoque.</Typography>
              }
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <KpiCard
              title="Vencidos"
              value={kpis.vencidos}
              color="#f44336"
              icon={<WarningIcon fontSize="large" />}
              subtitle="Ação imediata"
              modalContent={
                <TabelaListaReagentes
                  reagentes={reagentes.filter(
                    (r) => new Date(r.dataValidade) < new Date(),
                  )}
                />
              }
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <KpiCard
              title="Próx. Vencimento"
              value={kpis.proximos}
              color="#ff9800"
              icon={<ScheduleIcon fontSize="large" />}
              subtitle="Até 30 dias"
              modalContent={
                <TabelaListaReagentes
                  reagentes={reagentes.filter((r) => {
                    const d = new Date(r.dataValidade);
                    const diff = (d - new Date()) / (1000 * 60 * 60 * 24);
                    return diff > 0 && diff <= 30;
                  })}
                />
              }
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <KpiCard
              title="Controlados"
              value={kpis.controlados}
              color="#9c27b0"
              icon={<SecurityIcon fontSize="large" />}
              modalContent={
                <TabelaListaReagentes
                  reagentes={reagentes.filter((r) => r.controlado)}
                />
              }
            />
          </Grid>
        </Grid>

        {/* ALERTAS */}
        <Box mb={3} display="flex" gap={2} flexWrap="wrap">
          {kpis.vencidos > 0 && (
            <Chip
              color="error"
              icon={<WarningIcon />}
              label={`${kpis.vencidos} vencidos`}
            />
          )}
          {kpis.proximos > 0 && (
            <Chip
              color="warning"
              icon={<ScheduleIcon />}
              label={`${kpis.proximos} próximos`}
            />
          )}
          {kpis.controlados > 0 && (
            <Chip
              color="secondary"
              icon={<SecurityIcon />}
              label={`${kpis.controlados} controlados`}
            />
          )}
        </Box>

        {/* GRÁFICOS */}
        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" mb={2}>
                  Distribuição por Tipo
                </Typography>
                <GraficoTiposReagente />
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" mb={2}>
                  Validade dos Reagentes
                </Typography>
                <GraficoValidadeReagentes />
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* TABELA */}
        <Card>
          <CardContent>
            <Typography variant="h6" mb={2}>
              Lista de Reagentes
            </Typography>
            <TabelaListaReagentes reagentes={reagentes} />
          </CardContent>
        </Card>
    </PageLayout>
  );
}

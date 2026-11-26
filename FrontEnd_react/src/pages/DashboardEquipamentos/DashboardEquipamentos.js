import React, { useState, useEffect, useMemo } from "react";
import {
  Box,
  Typography,
  Grid,
  Fade,
  Button,
} from "@mui/material";

import PlayCircleIcon from "@mui/icons-material/PlayCircle";
import ScheduleIcon from "@mui/icons-material/Schedule";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import HandshakeIcon from "@mui/icons-material/Handshake";

import { Link } from "react-router-dom";
import { FaPlus } from "react-icons/fa";

// Componentes
import PageLayout from "../components/PageLayout";
import IndicadoresEquipamentos from "./componentes/IndicadoresEquipamentos";
import TabelaListaEquipamentos from "./TabelaListaEquipamentos";

// Serviços
import { getEquipamentos } from "../../services/EquipamentoService";
import { getEmprestimos } from "../../services/emprestimoService";
import { useAuth } from "../../context/AuthContext";

import DistribuicaoProcedimento from "./componentes/DistribuicaoProcedimento";
import ContagemUsoEquipamentos from "./componentes/ContagemUsoEquipamentos";
import Top5MaisUsados from "./componentes/Top5MaisUsados";


// ================== HEADER ==================
const EquipamentosHeader = () => (
  <Box
    display="flex"
    justifyContent="space-between"
    alignItems="center"
    mb={4}
    sx={{ ml: "60px" }}
  >
    <Typography variant="h4" component="h1" fontWeight="bold">
      Dashboard de Equipamentos
    </Typography>

    <Button
      component={Link}
      to="/equipamentoCadastro"
      variant="contained"
      startIcon={<FaPlus />}
      sx={{
        backgroundColor: "#4CAF50",
        color: "#fff",
        textTransform: "none",
        fontWeight: "bold",
      }}
    >
      Novo Equipamento
    </Button>
  </Box>
);


// ================== DASHBOARD PRINCIPAL ==================
const DashboardEquipamentos = () => {
  const [equipamentos, setEquipamentos] = useState([]);
  const [emprestimos, setEmprestimos] = useState([]);
  const [filtroStatus, setFiltroStatus] = useState("");
  const { role } = useAuth();
  const isAdmin = role === "ADMIN";

  // A lista de empréstimos tem dados pessoais dos alunos e só o
  // administrador pode consultá-la; para os demais usuários o painel
  // mostra apenas os equipamentos.
  const carregar = async () => {
    try {
      const [respEquip, respEmp] = await Promise.all([
        getEquipamentos(),
        isAdmin ? getEmprestimos() : Promise.resolve([]),
      ]);
      setEquipamentos(respEquip || []);
      setEmprestimos(respEmp || []);
    } catch (error) {
      console.error("Erro ao buscar dados de equipamentos/empréstimos:", error);
    }
  };

  useEffect(() => {
    carregar();
  }, []);

  // equipamentoId -> { nomeSolicitante, item } — item ativo (não devolvido,
  // não cancelado) mais recente daquele equipamento.
  const emprestadosPorEquipamento = useMemo(() => {
    const mapa = {};
    emprestimos.forEach((emprestimo) => {
      (emprestimo.itens || []).forEach((item) => {
        if (!item.dataDevolucaoReal && !item.cancelado) {
          mapa[item.equipamentoId] = { nomeSolicitante: emprestimo.nomeSolicitante, item };
        }
      });
    });
    return mapa;
  }, [emprestimos]);

  const contagens = useMemo(
    () => ({
      total: equipamentos.length,
      ativos: equipamentos.filter((e) => e.status === "ATIVO").length,
      manutencao: equipamentos.filter((e) => e.status === "MANUTENCAO").length,
      emprestados: Object.keys(emprestadosPorEquipamento).length,
    }),
    [equipamentos, emprestadosPorEquipamento]
  );

  const indicadores = [
    { titulo: "Total de Equipamentos", valor: contagens.total, cor: "#4CAF50", icon: <PlayCircleIcon fontSize="large" />, filtro: "" },
    { titulo: "Ativos", valor: contagens.ativos, cor: "#2196F3", icon: <CheckCircleIcon fontSize="large" />, filtro: "ATIVO" },
    { titulo: "Em Manutenção", valor: contagens.manutencao, cor: "#FFC107", icon: <ScheduleIcon fontSize="large" />, filtro: "MANUTENCAO" },
    ...(isAdmin
      ? [{ titulo: "Emprestados agora", valor: contagens.emprestados, cor: "#F44336", icon: <HandshakeIcon fontSize="large" />, filtro: "EMPRESTADO" }]
      : []),
  ];

  const equipamentosFiltrados = useMemo(() => {
    if (!filtroStatus) return equipamentos;
    if (filtroStatus === "EMPRESTADO") return equipamentos.filter((e) => emprestadosPorEquipamento[e.id]);
    return equipamentos.filter((e) => e.status === filtroStatus);
  }, [equipamentos, filtroStatus, emprestadosPorEquipamento]);

  return (
    <PageLayout title="Painel de Monitoramento de Equipamentos" contentSx={{ p: 0 }}>
      <Fade in timeout={600}>
        <Box sx={{ bgcolor: "#f5f5f5", px: 6, pb: 6 }}>
          <EquipamentosHeader />

          {/* Indicadores — clicáveis, filtram a tabela abaixo */}
          <Box mt={2} sx={{ ml: "60px", mr: "40px" }}>
            <IndicadoresEquipamentos
              indicadores={indicadores}
              filtroAtivo={filtroStatus}
              onFiltrar={setFiltroStatus}
            />
          </Box>

          {/* GRID PRINCIPAL */}
          <Grid container spacing={3} sx={{ mt: 4, px: 10 }}>
            {/* Tabela */}
            <Grid item xs={12} lg={8}>
              <Box
                sx={{
                  bgcolor: "#fff",
                  p: 3,
                  borderRadius: 3,
                  boxShadow: 3,
                }}
              >
                <TabelaListaEquipamentos
                  equipamentos={equipamentosFiltrados}
                  emprestadosPorEquipamento={emprestadosPorEquipamento}
                  onSave={carregar}
                />
              </Box>
            </Grid>

            {/* Painel lateral (gráficos) */}
            <Grid item xs={12} lg={4}>
              <DistribuicaoProcedimento />
              <ContagemUsoEquipamentos />
              <Top5MaisUsados />
            </Grid>
          </Grid>
        </Box>
      </Fade>
    </PageLayout>
  );
};

export default DashboardEquipamentos;

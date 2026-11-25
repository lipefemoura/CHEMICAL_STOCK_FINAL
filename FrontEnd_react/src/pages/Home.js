import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  Grid,
  CircularProgress,
} from "@mui/material";
import ListAltIcon from "@mui/icons-material/ListAlt";
import AddCircleIcon from "@mui/icons-material/AddCircle";
import AssessmentIcon from "@mui/icons-material/Assessment";
import EmojiNatureIcon from "@mui/icons-material/EmojiNature";
import LocalHospitalIcon from "@mui/icons-material/LocalHospital";
import { useNavigate, Link } from "react-router-dom";
import PageLayout from "./components/PageLayout.js";
import Dashboard from "./components/MenuComponents/Dashboard.js";
import AmostraCardContainer from "./components/MenuComponents/AmostraCardContainer.js";
import CardReabastecimentoEstoque from "./components/MenuComponents/CardReabastecimentoEstoque.js";
import ListaMovimentacoes from "./components/MenuComponents/ListaMovimentacoes.js";
import LineChartDashboard from "./components/MenuComponents/LineChartDashboard.js";
import { getReagentesEstoqueBaixo } from "../services/inventarioService.js";
import { getAmostras } from "../services/amostraService.js";

// Amostras com prazo no futuro, mais próximas primeiro — status concluído
// ou já atrasado não entra aqui (atrasado já é alerta por si só, concluído
// não precisa mais de atenção).
const amostrasProximasAVencer = (amostras) => {
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  return (amostras ?? [])
    .filter((a) => a.status === "EM_ANDAMENTO")
    .map((a) => {
      const prazo = new Date(a.prazoFinalizacao + "T00:00:00");
      const diasParaVencer = Math.round((prazo - hoje) / 86400000);
      return {
        dataVencimento: a.prazoFinalizacao,
        nome: a.nome,
        diasParaVencer,
        endereco: a.enderecoColeta,
      };
    })
    .filter((a) => a.diasParaVencer >= 0)
    .sort((a, b) => a.diasParaVencer - b.diasParaVencer);
};

// Componente para a barra de botões
const ButtonBar = ({ navigate }) => {
  const [loading, setLoading] = useState({
    analiseLista: false,
    cadastrarProcesso: false,
    cadastrarReagente: false,
    cadastrarAnalise: false,
    cadastrarAmostra: false,
  });

  const handleNavigate = (path, key) => {
    setLoading((prev) => ({ ...prev, [key]: true }));
    setTimeout(() => {
      navigate(path);
      setLoading((prev) => ({ ...prev, [key]: false }));
    }, 500);
  };

  return (
    <Grid container spacing={2} justifyContent="center" sx={{ mb: 4 }}>
      {[
        {
          icon: <ListAltIcon sx={{ fontSize: "32px" }} />,
          label: "Lista de Análises",
          path: "/analiseLista",
          key: "analiseLista",
        },
        {
          icon: <AddCircleIcon sx={{ fontSize: "32px" }} />,
          label: "Cadastrar Reagente",
          path: "/ReagenteCadastro",
          key: "cadastrarReagente",
        },
        {
          icon: <AssessmentIcon sx={{ fontSize: "32px" }} />,
          label: "Cadastrar Análise",
          path: "/analiseCadastro",
          key: "cadastrarAnalise",
        },
        {
          icon: <EmojiNatureIcon sx={{ fontSize: "32px" }} />,
          label: "Cadastrar Amostra",
          path: "/amostraCadastro",
          key: "cadastrarAmostra",
        },
        {
          icon: <LocalHospitalIcon sx={{ fontSize: "32px" }} />,
          label: "Cadastrar Processo",
          path: "/cadastrarProcesso",
          key: "cadastrarProcesso",
          bgcolor: "#1976D2",
        },
      ].map((btn) => (
        <Grid item xs={6} sm={4} md={2.4} key={btn.key}>
          <Button
            variant="contained"
            startIcon={
              loading[btn.key] ? <CircularProgress size={20} /> : btn.icon
            }
            disabled={loading[btn.key]}
            sx={{
              borderRadius: "16px",
              bgcolor: btn.bgcolor || "#4CAF50",
              height: "48px",
              fontWeight: "600",
              fontSize: "14px",
              boxShadow: 2,
              transition: "box-shadow 0.3s ease, transform 0.3s ease",
              "&:hover": { boxShadow: 4, transform: "scale(1.03)" },
              width: "100%",
              textTransform: "none",
            }}
            component={Link}
            to={btn.path}
            onClick={() => handleNavigate(btn.path, btn.key)}
            aria-label={btn.label}
          >
            {btn.label}
          </Button>
        </Grid>
      ))}
    </Grid>
  );
};

// Título de seção — só pra agrupar visualmente, sem virar mais uma caixa
const TituloSecao = ({ children }) => (
  <Typography
    variant="overline"
    sx={{ color: "text.secondary", fontWeight: 700, letterSpacing: 1, mb: 1, display: "block" }}
  >
    {children}
  </Typography>
);

// Alertas que pedem ação — vem logo depois dos atalhos, antes de qualquer
// gráfico/overview, porque é o que o usuário mais precisa notar de cara.
const AlertasSection = ({ reagentes, amostras }) => (
  <Box sx={{ mb: 4 }}>
    <TituloSecao>Alertas</TituloSecao>
    <Grid container spacing={3} alignItems="stretch">
      <Grid item xs={12} md={6}>
        <CardReabastecimentoEstoque reagentes={reagentes} />
      </Grid>
      <Grid item xs={12} md={6}>
        <AmostraCardContainer amostras={amostras} />
      </Grid>
    </Grid>
  </Box>
);

// Componente para a seção de visão geral
const OverviewSection = () => (
  <Box sx={{ mb: 4 }}>
    <TituloSecao>Visão Geral</TituloSecao>
    <Grid container spacing={3} alignItems="stretch">
      <Grid item xs={12} md={5}>
        <Dashboard />
      </Grid>
      <Grid item xs={12} md={7}>
        <ListaMovimentacoes />
      </Grid>
    </Grid>
  </Box>
);

// Componente para a seção de tendências
const TrendsSection = () => (
  <Box sx={{ mb: 4 }}>
    <TituloSecao>Tendências</TituloSecao>
    <LineChartDashboard />
  </Box>
);

function Menu() {
  const navigate = useNavigate();
  const [reagentesEstoqueBaixo, setReagentesEstoqueBaixo] = useState([]);
  const [amostras, setAmostras] = useState([]);

  useEffect(() => {
    getReagentesEstoqueBaixo()
      .then(setReagentesEstoqueBaixo)
      .catch((error) => console.error("Erro ao carregar reagentes com estoque baixo:", error));

    getAmostras()
      .then((dados) => setAmostras(amostrasProximasAVencer(dados)))
      .catch((error) => console.error("Erro ao carregar amostras:", error));
  }, []);

  return (
    <PageLayout
      title="Menu Inicial"
      contentSx={{
        p: { xs: 2, sm: 3 },
        mt: 0,
        maxWidth: "1400px",
        mx: "auto",
      }}
    >
      <Typography
        variant="h4"
        sx={{
          fontWeight: 700,
          fontSize: { xs: "1.5rem", sm: "2rem" },
          mb: 3,
        }}
      >
        Painel de Controle
      </Typography>

      <ButtonBar navigate={navigate} />
      <TrendsSection />
      <AlertasSection reagentes={reagentesEstoqueBaixo} amostras={amostras} />
      <OverviewSection />
    </PageLayout>
  );
}

export default Menu;

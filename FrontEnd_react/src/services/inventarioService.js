import { apiGet } from "./api.js";

const BASE_ENDPOINT = "/inventario";

// Buscar reagentes no inventário (paginado + ordenado)
export async function getInventarioReagentes(
  page = 0,
  size = 10,
  sort = "nome",
  direction = "asc",
) {
  return apiGet(
    `${BASE_ENDPOINT}/reagentes?page=${page}&size=${size}&sort=${sort}&direction=${direction}`,
  );
}

// Buscar equipamentos no inventário (paginado + ordenado)
export async function getInventarioEquipamentos(
  page = 0,
  size = 10,
  sort = "nome",
  direction = "asc",
) {
  return apiGet(
    `${BASE_ENDPOINT}/equipamentos?page=${page}&size=${size}&sort=${sort}&direction=${direction}`,
  );
}

// Buscar resumo para KPI cards
export async function getInventarioResumo() {
  return apiGet("/inventario/resumo");
}

// Buscar só os reagentes com estoque baixo (card de reposição da Home)
export async function getReagentesEstoqueBaixo() {
  return apiGet("/inventario/reagentes/estoque-baixo");
}

// Distribuição mensal de cadastro/vencimento de reagentes (gráfico de Tendências da Home)
export async function getTendenciasReagentes() {
  return apiGet("/inventario/tendencias");
}

// Buscar painel de conferências de estoque (acurácia, divergências, ranking)
export async function getDashboardConferencias() {
  return apiGet("/inventario/conferencias/resumo");
}

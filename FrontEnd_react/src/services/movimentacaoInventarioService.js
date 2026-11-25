import { apiGet } from "./api.js";

export async function getMovimentacoesReagentes() {
  return apiGet("/movimentacoes/dto");
}

export async function getMovimentacoesReagente(reagenteId) {
  return apiGet(`/movimentacoes/reagente/${reagenteId}`);
}

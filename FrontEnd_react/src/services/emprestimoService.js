import { apiGet, apiPost, apiPatch } from "./api.js";

const BASE_ENDPOINT = "/emprestimos";

// Registra um empréstimo já como retirado (modelo balcão) — quem chama
// precisa estar logado (o backend usa isso pra saber quem atendeu).
export async function registrarEmprestimo(dados) {
  return apiPost(BASE_ENDPOINT, dados);
}

export async function getEmprestimos() {
  return apiGet(BASE_ENDPOINT);
}

export async function getEmprestimoById(id) {
  return apiGet(`${BASE_ENDPOINT}/${id}`);
}

export async function devolverItem(itemId, dados) {
  return apiPatch(`${BASE_ENDPOINT}/itens/${itemId}/devolver`, dados);
}

export async function cancelarItem(itemId, dados) {
  return apiPatch(`${BASE_ENDPOINT}/itens/${itemId}/cancelar`, dados);
}

export async function verificarDisponibilidade(equipamentoId) {
  return apiGet(`${BASE_ENDPOINT}/equipamento/${equipamentoId}/disponivel`);
}

export async function getEquipamentosDisponiveis() {
  return apiGet(`${BASE_ENDPOINT}/equipamentos-disponiveis`);
}

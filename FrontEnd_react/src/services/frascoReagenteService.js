import { apiGet, apiPost, apiPut, apiDelete, apiPatch } from "./api.js";

const BASE_ENDPOINT = "/frascos";

export async function getTotalFrascos() {
  return apiGet(`${BASE_ENDPOINT}/total`);
}

export async function getFrascosPorReagente(reagenteId) {
  return apiGet(`${BASE_ENDPOINT}/reagente/${reagenteId}`);
}

export async function getFrascosPorConferencia(conferenciaId) {
  return apiGet(`${BASE_ENDPOINT}/conferencia/${conferenciaId}`);
}

// Corrige lote/validade e/ou reduz a quantidade de um frasco específico
// (quebra, derrame, extravio, consumo pontual fora do fluxo normal).
export async function ajustarFrasco(frascoId, dados) {
  return apiPatch(`${BASE_ENDPOINT}/${frascoId}`, dados);
}
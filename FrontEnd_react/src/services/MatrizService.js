// services/MatrizService.js
import { apiGet, apiPost, apiPut, apiDelete } from "./api";

export async function getMatrizes() {
  return apiGet("/matriz");
}

// Usado pela tela de listagem. O endpoint /cadastroMatrizes nunca existiu no
// backend (nenhum controller mapeava essa rota) — toda chamada retornava 403
// e derrubava a sessão do usuário. /matriz já devolve o formato esperado
// ({id, nomeMatriz}), então reaproveitamos ele aqui.
export async function getCadastroMatrizes() {
  return apiGet("/matriz");
}

export async function getMatrizById(id) {
  return apiGet(`/matriz/${id}`);
}

export async function salvarMatriz(matriz) {
  return apiPost("/matriz", matriz);
}

export async function atualizarMatriz(id, matriz) {
  return apiPut(`/matriz/${id}`, matriz);
}

export async function deleteMatriz(id) {
  return apiDelete(`/matriz/${id}`);
}

// src/services/AmostraService.js
import { apiGet, apiPost, apiPut, apiPatch, apiDelete } from "./api";

export async function getAmostras() {
  return apiGet("/amostra");
}

export async function getAmostraById(id) {
  if (!id || isNaN(Number(id))) {
    throw new Error("ID inválido");
  }

  return apiGet(`/amostra/${id}`); // rota com id numérico
}

export async function salvarAmostra(amostra) {
  return apiPost("/amostra", amostra);
}

export async function atualizarAmostra(id, amostra) {
  return apiPut(`/amostra/${id}`, amostra);
}

export async function atualizarAmostraParcial(id, dadosParciais) {
  return apiPatch(`/amostra/${id}`, dadosParciais);
}

export async function deleteAmostra(id) {
  return apiDelete(`/amostra/${id}`);
}

export async function getAmostrasComAnalises() {
  return apiGet("/amostra/com-analises");
}
export async function encerrarAmostra(id) {
  return apiPut(`/amostra/${id}/encerrar`);
}
export async function getStatusAmostras() {
  return apiGet('/amostras/status/contagem');
}

// Amostras atrasadas por mês (gráfico de Tendências da Home)
export async function getTendenciasAtrasadas() {
  return apiGet('/amostra/tendencias-atrasadas');
}

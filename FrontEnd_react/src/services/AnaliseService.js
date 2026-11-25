// src/services/AnaliseService.js
import { apiGet, apiDelete, apiPost, apiPut, apiPatch } from "./api";

export async function getAnalises() {
  return apiGet("/analise");
}

export async function deleteAnalise(id) {
  return apiDelete(`/analise/${id}`);
}

export async function salvarAnalise(analise) {
  return apiPost("/analise", analise);
}

export async function atualizarAnalise(id, analise) {
  return apiPut(`/analise/${id}`, analise);
}

export async function atualizarAnaliseParcial(id, dadosParciais) {
  return apiPatch(`/analise/${id}`, dadosParciais);
}

export async function buscarAnalisePorNome(nome) {
  return apiGet(`/analise/buscar?nome=${encodeURIComponent(nome)}`);
}

export async function getQuantidadeAmostrasDaAnalise(id) {
  return apiGet(`/analise/${id}/quantidade-amostras`);
}

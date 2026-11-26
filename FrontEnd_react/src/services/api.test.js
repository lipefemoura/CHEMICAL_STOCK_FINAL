jest.mock("axios", () => {
  const instancia = {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
    interceptors: { request: { use: jest.fn() } },
  };
  return { create: () => instancia, __instancia: instancia };
});

import axios from "axios";
import { apiGet } from "./api";

function gravarSessao() {
  localStorage.setItem("token", "token-valido");
  localStorage.setItem("tokenExp", String(Date.now() + 60_000));
  localStorage.setItem("nome", "Fulano");
  localStorage.setItem("role", "USER");
}

describe("tratamento de erro da API", () => {
  beforeEach(() => {
    // o jsdom não navega de verdade; evita o aviso de "navigation" no console
    jest.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    localStorage.clear();
    jest.restoreAllMocks();
  });

  test("403 (sem permissão) mantém a sessão e repassa a mensagem do backend", async () => {
    gravarSessao();
    axios.__instancia.get.mockRejectedValueOnce({
      response: {
        status: 403,
        data: { status: 403, erro: "ACESSO_NEGADO", mensagem: "Apenas administradores podem realizar esta ação." },
      },
    });

    await expect(apiGet("/emprestimos")).rejects.toEqual(
      expect.objectContaining({ erro: "ACESSO_NEGADO" })
    );
    expect(localStorage.getItem("token")).toBe("token-valido");
    expect(localStorage.getItem("role")).toBe("USER");
  });

  test("401 (sessão inválida) limpa a sessão", async () => {
    gravarSessao();
    axios.__instancia.get.mockRejectedValueOnce({ response: { status: 401, data: "" } });

    await expect(apiGet("/reagentes")).rejects.toBeDefined();
    expect(localStorage.getItem("token")).toBeNull();
    expect(localStorage.getItem("tokenExp")).toBeNull();
    expect(localStorage.getItem("nome")).toBeNull();
    expect(localStorage.getItem("role")).toBeNull();
  });
});

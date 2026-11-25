import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "../../context/AuthContext";
import LoginPage from "./LoginPage";

// Resposta real capturada do backend em execução local (POST /auth/login)
const RESPOSTA_REAL_DO_BACKEND = {
  nome: "Administrador do Sistema",
  email: "admin@lab.com",
  token:
    "eyJhbGciOiJIUzI1NiJ9.eyJyb2xlIjoiVVNFUiIsIm5vbWUiOiJBZG1pbmlzdHJhZG9yIGRvIFNpc3RlbWEiLCJpZCI6MSwiY2FyZ28iOiJQRVNRVUlTQURPUiIsInN1YiI6ImFkbWluQGxhYi5jb20iLCJpYXQiOjE3ODczMjE2NDUsImV4cCI6MTc4NzMyNDA0NX0.Rw0J34U4DaTyi4HqW614VjvqJshTguVGwGdNK-kQshU",
  exp: 1787324045220,
  role: "USER",
  cargo: "PESQUISADOR",
};

function renderLoginPage() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={["/loginPage"]}>
        <Routes>
          <Route path="/loginPage" element={<LoginPage />} />
          <Route path="/home" element={<div>home autenticada</div>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
}

describe("LoginPage", () => {
  beforeEach(() => {
    global.fetch = jest.fn();
  });

  afterEach(() => {
    localStorage.clear();
    jest.restoreAllMocks();
  });

  test("login com sucesso grava a sessão e navega para /home", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => RESPOSTA_REAL_DO_BACKEND,
    });

    renderLoginPage();

    fireEvent.change(screen.getByPlaceholderText("Email"), {
      target: { value: "admin@lab.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Senha"), {
      target: { value: "123456" },
    });
    fireEvent.click(screen.getByRole("button", { name: /entrar/i }));

    await waitFor(() => {
      expect(screen.getByText("home autenticada")).toBeInTheDocument();
    });

    expect(localStorage.getItem("token")).toBe(RESPOSTA_REAL_DO_BACKEND.token);
    expect(localStorage.getItem("nome")).toBe(RESPOSTA_REAL_DO_BACKEND.nome);
    expect(localStorage.getItem("role")).toBe("USER");
    expect(localStorage.getItem("tokenExp")).toBe(
      String(RESPOSTA_REAL_DO_BACKEND.exp)
    );

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/auth/login"),
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ email: "admin@lab.com", senha: "123456" }),
      })
    );
  });

  test("depois do login, volta para a página pedida antes (link de aprovação)", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ ...RESPOSTA_REAL_DO_BACKEND, role: "ADMIN" }),
    });

    render(
      <AuthProvider>
        <MemoryRouter
          initialEntries={[
            { pathname: "/loginPage", state: { from: { pathname: "/aprovar-usuario/7" } } },
          ]}
        >
          <Routes>
            <Route path="/loginPage" element={<LoginPage />} />
            <Route path="/aprovar-usuario/:id" element={<div>tela de aprovação</div>} />
            <Route path="/home" element={<div>home autenticada</div>} />
          </Routes>
        </MemoryRouter>
      </AuthProvider>
    );

    fireEvent.change(screen.getByPlaceholderText("Email"), {
      target: { value: "admin@lab.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Senha"), {
      target: { value: "123456" },
    });
    fireEvent.click(screen.getByRole("button", { name: /entrar/i }));

    expect(await screen.findByText("tela de aprovação")).toBeInTheDocument();
  });

  test("login com credenciais inválidas mostra erro e não grava sessão", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      text: async () => "Email ou senha inválidos",
    });

    renderLoginPage();

    fireEvent.change(screen.getByPlaceholderText("Email"), {
      target: { value: "admin@example.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Senha"), {
      target: { value: "123456" },
    });
    fireEvent.click(screen.getByRole("button", { name: /entrar/i }));

    expect(
      await screen.findByText("Email ou senha inválidos")
    ).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBeNull();
  });
});

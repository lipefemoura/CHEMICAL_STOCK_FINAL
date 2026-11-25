import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import PrivateRoute from "./PrivateRoute";

function renderProtectedRoute(initialPath = "/protegida") {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/loginPage" element={<div>tela de login</div>} />
          <Route
            path="/protegida"
            element={
              <PrivateRoute>
                <div>conteúdo protegido</div>
              </PrivateRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
}

describe("PrivateRoute", () => {
  afterEach(() => {
    localStorage.clear();
  });

  test("sem sessão, redireciona para a tela de login", () => {
    renderProtectedRoute();

    expect(screen.getByText("tela de login")).toBeInTheDocument();
    expect(screen.queryByText("conteúdo protegido")).not.toBeInTheDocument();
  });

  test("com token expirado, redireciona e limpa o localStorage", () => {
    localStorage.setItem("token", "token-antigo");
    localStorage.setItem("tokenExp", String(Date.now() - 1000));
    localStorage.setItem("nome", "Fulano");
    localStorage.setItem("role", "ADMIN");

    renderProtectedRoute();

    expect(screen.getByText("tela de login")).toBeInTheDocument();
    expect(localStorage.getItem("token")).toBeNull();
    expect(localStorage.getItem("tokenExp")).toBeNull();
    expect(localStorage.getItem("nome")).toBeNull();
    expect(localStorage.getItem("role")).toBeNull();
  });

  test("com sessão válida, renderiza o conteúdo protegido", () => {
    localStorage.setItem("token", "token-valido");
    localStorage.setItem("tokenExp", String(Date.now() + 60_000));

    renderProtectedRoute();

    expect(screen.getByText("conteúdo protegido")).toBeInTheDocument();
  });
});

function renderRotaDeAdmin() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={["/aprovar-usuario/7"]}>
        <Routes>
          <Route path="/loginPage" element={<div>tela de login</div>} />
          <Route
            path="/aprovar-usuario/:id"
            element={
              <PrivateRoute requireAdmin>
                <div>tela de aprovação</div>
              </PrivateRoute>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
}

describe("PrivateRoute com requireAdmin", () => {
  afterEach(() => {
    localStorage.clear();
  });

  test("usuário comum não vê a página de administrador", () => {
    localStorage.setItem("token", "token-valido");
    localStorage.setItem("tokenExp", String(Date.now() + 60_000));
    localStorage.setItem("role", "USER");

    renderRotaDeAdmin();

    expect(screen.getByText("Esta página é restrita a administradores.")).toBeInTheDocument();
    expect(screen.queryByText("tela de aprovação")).not.toBeInTheDocument();
  });

  test("administrador vê a página", () => {
    localStorage.setItem("token", "token-valido");
    localStorage.setItem("tokenExp", String(Date.now() + 60_000));
    localStorage.setItem("role", "ADMIN");

    renderRotaDeAdmin();

    expect(screen.getByText("tela de aprovação")).toBeInTheDocument();
  });

  test("sem sessão, manda para o login", () => {
    renderRotaDeAdmin();

    expect(screen.getByText("tela de login")).toBeInTheDocument();
  });
});

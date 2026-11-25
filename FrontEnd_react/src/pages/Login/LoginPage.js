import React, { useState } from "react";
import "../../css/login.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import { useLocation, useNavigate } from "react-router-dom";
import CadastroUsuario from "./CadastroUsuario";
import { useAuth } from "../../context/AuthContext";

export default function LoginRegister() {
  const [isSignIn, setIsSignIn] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  // Página que a pessoa tentou abrir antes do login (ex.: link de aprovação)
  const destino = location.state?.from?.pathname || "/home";

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha: password }),
      });

      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg);
      }

      const data = await res.json();

      login(data);

      navigate(destino, { replace: true });
    } catch (err) {
      setError(err.message || "Erro ao fazer login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`login-container ${isSignIn ? "login-sign-in-js" : "login-sign-up-js"}`}>
      {/* Login */}
      {isSignIn && (
        <div className="login-content login-second-content">
          <div className="login-first-column">
            <h2 className="login-title login-title-primary">Olá, primeira vez?</h2>
            <p className="login-description login-description-primary">
              Insira seus dados pessoais
            </p>
            <button
              id="signup"
              className="login-btn login-btn-primary"
              onClick={() => setIsSignIn(false)}
            >
              Cadastrar
            </button>
          </div>
          <div className="login-second-column">
            <img
              src="/images/lab_control_logo.jpeg"
              alt="LabControl"
              className="logo"
              style={{ width: "120px", marginBottom: "15px" }}
            />

            <h2 className="login-title login-title-second">Bem vindo de volta!</h2>
            <p className="login-description login-description-second">
              Entre com seu email cadastrado:
            </p>
            <form className="login-form" onSubmit={handleLogin}>
              <label className="login-label-input">
                <i className="far fa-envelope login-icon-modify"></i>
                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </label>
              <label className="login-label-input">
                <i className="fas fa-lock login-icon-modify"></i>
                <input
                  type="password"
                  placeholder="Senha"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </label>

              {error && <p className="text-red-500 text-sm">{error}</p>}

              <button
                className="login-btn login-btn-second"
                type="submit"
                disabled={loading}
              >
                {loading ? "Entrando..." : "Entrar"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Cadastro */}
      {!isSignIn && (
        <div className="login-content login-first-content">
          <div className="login-first-column">
            <h2 className="login-title login-title-primary">Olá, Novamente!</h2>
            <p className="login-description login-description-primary">
              Para começar, preencha os dados:
            </p>
            <button
              className="login-btn login-btn-primary"
              onClick={() => setIsSignIn(true)}
            >
              Voltar ao Login
            </button>
          </div>
          <div className="login-second-column">
            <h2 className="login-title login-title-second">Criar Conta</h2>
            <CadastroUsuario onCadastroSucesso={() => setIsSignIn(true)} />
          </div>
        </div>
      )}
    </div>
  );
}

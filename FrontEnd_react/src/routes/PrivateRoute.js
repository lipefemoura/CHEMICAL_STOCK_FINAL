import { useEffect } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// requireAdmin: a página só abre para quem tem perfil de administrador
// (ex.: aprovação de usuários e de reservas, empréstimos).
const PrivateRoute = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, role, logout } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      logout();
    }
  }, [isAuthenticated, logout]);

  if (!isAuthenticated) {
    // Guarda a página pedida para voltar a ela depois do login — é o caso
    // do link de aprovação que chega por e-mail.
    return <Navigate to="/loginPage" replace state={{ from: location }} />;
  }

  if (requireAdmin && role !== "ADMIN") {
    return (
      <div style={{ textAlign: "center", marginTop: 50 }}>
        <p>Esta página é restrita a administradores.</p>
        <Link to="/home">Voltar ao início</Link>
      </div>
    );
  }

  return children;
};

export default PrivateRoute;

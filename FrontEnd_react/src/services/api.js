import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptor para adicionar token em todas as requisições
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Funções utilitárias
export async function apiGet(endpoint) {
  try {
    const response = await api.get(endpoint);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
}

export async function apiPost(endpoint, body) {
  try {
    const response = await api.post(endpoint, body);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
}

export async function apiPut(endpoint, body, isFormData = false) {
  try {
    const config = {};

    if (isFormData) {
      config.headers = { "Content-Type": "multipart/form-data" };
    }

    const response = await api.put(endpoint, body, config);
    return response.data;

  } catch (error) {
    handleApiError(error);
  }
}

export async function apiPatch(endpoint, body, isFormData = false) {
  try {
    const config = {};

    if (isFormData) {
      config.headers = { "Content-Type": "multipart/form-data" };
    }

    const response = await api.patch(endpoint, body, config);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
}

export async function apiDelete(endpoint) {
  try {
    const response = await api.delete(endpoint);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
}

// Tratamento centralizado de erros.
// 401 = sessão inválida ou expirada: limpa a sessão e volta para o login.
// 403 = logado, mas sem permissão: mantém a sessão e repassa a mensagem
// para a tela mostrar.
function handleApiError(error) {
  if (error.response?.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("tokenExp");
    localStorage.removeItem("nome");
    localStorage.removeItem("role");
    window.location.href = "/loginPage";
  }

  // lança o JSON inteiro, não só uma string
  throw error.response?.data || {
    mensagem: error.message || "Erro inesperado",
  };
}


export default api;

import React, { useState, useEffect } from "react";
import { Paper, IconButton } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEdit, FaTrashAlt } from "react-icons/fa";
import ReagenteDetailOverlay from "../../../components/reagenteListaIcons/ReagenteDetailOverlay";
import ReagenteEditOverlay from "../../../components/reagenteListaIcons/ReagenteEditOverlay";
import ReagenteExcluirOverlay from "../../../components/reagenteListaIcons/ReagenteExcluirOverlay";
import OverlayFiltroReagente from "../../../components/OverlayFiltroReagente";
import {
  getReagentes,
  buscarReagentePorNome,
  buscarReagentesFiltrados,
  deletarReagente,
} from "../../../../services/reagenteService";
import { formatarData } from "../../../../utils/formatarData";

const ListaReagentesCompleta = ({ reagentes = [], onClose, onSave }) => {
  const navigate = useNavigate();
  const handleClose = onClose ?? (() => navigate("/estoque"));
  const [selectedReagente, setSelectedReagente] = useState(null);
  const [editOverlayOpen, setEditOverlayOpen] = useState(false);
  const [deleteOverlayOpen, setDeleteOverlayOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredReagentes, setFilteredReagentes] = useState(reagentes);
  const [allReagentes, setAllReagentes] = useState([]);
  const [showFiltroOverlay, setShowFiltroOverlay] = useState(false);

  useEffect(() => {
    const buscar =
      searchTerm.trim() === ""
        ? getReagentes()
        : buscarReagentePorNome(searchTerm);

    buscar
      .then((data) => {
        setAllReagentes(data);
        setFilteredReagentes(data);
      })
      .catch((err) => console.error(err));
  }, [searchTerm]);

  const handleApplyFilters = (filtros) => {
    setShowFiltroOverlay(false);
  };

  const handleClearFilters = () => {
  };

  const handleFiltroAplicado = async (filtros) => {
    try {
      const data = await buscarReagentesFiltrados(filtros);
      setFilteredReagentes(data);
    } catch (error) {
      console.error("Erro ao buscar reagentes filtrados:", error);
    }
  };

  const handleEdit = (reagente) => {
    setSelectedReagente(reagente);
    setEditOverlayOpen(true);
  };

  const handleView = (reagente) => {
    setSelectedReagente(reagente);
    setDetailOpen(true);
  };

  const handleDelete = (reagente) => {
    setSelectedReagente(reagente);
    setDeleteOverlayOpen(true);
  };

  const handleConfirmDelete = async () => {
    await deletarReagente(selectedReagente.id);

    setDeleteOverlayOpen(false);
    setSelectedReagente(null);
  };

  return (
    <div style={overlayStyle}>
      <div style={modalStyle}>
        <button
          onClick={handleClose}
          style={{
            alignSelf: "flex-end",
            background: "transparent",
            border: "none",
            fontSize: "18px",
            cursor: "pointer",
            color: "#444",
            marginBottom: "10px",
          }}
        >
          ✕
        </button>

        {/* Campo de busca e botões + tabela no mesmo container */}
        <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
          <input
            type="text"
            placeholder="Buscar por nome..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              flex: 1,
              padding: "10px",
              borderRadius: "8px",
              border: "1px solid #ccc",
            }}
          />
          <button
            onClick={() => {}}
            style={{
              backgroundColor: "#4CAF50",
              color: "#fff",
              border: "none",
              padding: "10px 20px",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            Buscar
          </button>
          <button
            onClick={() => setShowFiltroOverlay(true)}
            style={{
              backgroundColor: "#13529bff",
              color: "#fff",
              border: "none",
              padding: "10px 20px",
              borderRadius: "8px",
              cursor: "pointer",
            }}
          >
            Filtrar
          </button>
        </div>

        {/* Tabela dentro do mesmo modal */}
        <Paper
          elevation={4}
          sx={{ overflowX: "auto", borderRadius: "12px", width: "100%" }}
        >
          <table style={{ width: "100%" }}>
            <thead style={{ backgroundColor: "#4CAF50" }}>
              <tr>
                <th style={thStyle}>Nome</th>
                <th style={thStyle}>Tipo</th>
                <th style={thStyle}>Validade</th>
                <th style={thStyle}>Quantidade Frascos</th>
                <th style={thStyle}>Lote</th>
                <th style={thStyle}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredReagentes.map((r) => (
                <tr
                  key={r.id}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.backgroundColor = "#f0f0f0")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.backgroundColor = "#fff")
                  }
                >
                  <td style={tdStyle}>{r.nome}</td>
                  <td style={tdStyle}>{r.tipo}</td>
                  <td style={tdStyle}>{formatarData(r.dataValidade)}</td>
                  <td style={tdStyle}>{r.quantidadeDeFrascos}</td>
                  <td style={tdStyle}>{r.lote}</td>
                  <td style={tdStyle}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        gap: "10px",
                      }}
                    >
                      <IconButton onClick={() => handleView(r)}>
                        <FaEye style={{ color: "#666" }} />
                      </IconButton>
                      <IconButton onClick={() => handleEdit(r)}>
                        <FaEdit style={{ color: "#4CAF50" }} />
                      </IconButton>
                      <IconButton onClick={() => handleDelete(r)}>
                        <FaTrashAlt style={{ color: "#e74c3c" }} />
                      </IconButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Paper>
      </div>

      {/* Overlays */}
      {selectedReagente && detailOpen && (
        <ReagenteDetailOverlay
          open={detailOpen}
          onClose={() => setDetailOpen(false)}
          reagente={selectedReagente}
        />
      )}
      {selectedReagente && editOverlayOpen && (
        <ReagenteEditOverlay
          open={editOverlayOpen}
          onClose={() => setEditOverlayOpen(false)}
          reagente={selectedReagente}
          onSave={onSave}
        />
      )}
      {selectedReagente && deleteOverlayOpen && (
        <ReagenteExcluirOverlay
          open={deleteOverlayOpen}
          onClose={() => setDeleteOverlayOpen(false)}
          onDelete={handleConfirmDelete}
          reagente={selectedReagente}
        />
      )}
      {showFiltroOverlay && (
        <OverlayFiltroReagente
          open={showFiltroOverlay}
          onApplyFilters={handleApplyFilters}
          onClearFilters={handleClearFilters}
          onClose={() => setShowFiltroOverlay(false)}
        />
      )}
    </div>
  );
};

const overlayStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100vw",
  height: "100vh",
  background: "rgba(0, 0, 0, 0.4)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 1300,
};

const modalStyle = {
  background: "#fff",
  padding: "30px",
  borderRadius: "20px",
  maxWidth: "90%",
  maxHeight: "90%",
  overflowY: "auto",
  display: "flex",
  flexDirection: "column",
  boxShadow: "0 8px 24px rgba(0, 0, 0, 0.2)",
};

const thStyle = {
  color: "#fff",
  padding: "12px 24px",
  textAlign: "left",
  fontWeight: "bold",
};

const tdStyle = {
  padding: "12px 24px",
};

export default ListaReagentesCompleta;

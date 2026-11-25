import React, { useState } from "react";
import {
  Paper,
  IconButton,
  Box,
  TextField,
  InputAdornment,
  Chip,
  Tooltip,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import { FaEye, FaEdit, FaTrashAlt } from "react-icons/fa";

import EquipamentoExcluirOverlay from "../components/equiapamentosListaIcons/EquipamentoExcluirOverlay";
import EquipamentoDetailOverlay from "../components/equiapamentosListaIcons/EquipamentoDetailOverlay";
import EquipamentoEditOverlay from "../components/equiapamentosListaIcons/EquipamentoditOverlay";
import { deletarEquipamento } from "../../services/EquipamentoService";

function formatarData(valor) {
  if (!valor) return "-";
  const [ano, mes, dia] = valor.split("-");
  return `${dia}-${mes}-${ano}`;
}

const STATUS_LABEL = { ATIVO: "Ativo", MANUTENCAO: "Manutenção", INATIVO: "Inativo" };

// Lista de equipamentos por completo, sem overlay escondendo o conteúdo —
// busca embutida, todas as linhas visíveis, ações de sempre (ver/editar/
// excluir) mais um selo de "emprestado" quando aplicável.
const TabelaListaEquipamentos = ({ equipamentos, emprestadosPorEquipamento = {}, onSave }) => {
  const [selectedEquipamento, setSelectedEquipamento] = useState(null);
  const [openDetail, setOpenDetail] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [busca, setBusca] = useState("");

  const handleOpenDetail = (equipamento) => {
    setSelectedEquipamento(equipamento);
    setOpenDetail(true);
  };

  const handleOpenEdit = (equipamento) => {
    setSelectedEquipamento(equipamento);
    setOpenEdit(true);
  };

  const handleOpenDelete = (equipamento) => {
    setSelectedEquipamento(equipamento);
    setOpenDelete(true);
  };

  const handleDeleteEquipamento = async (id) => {
    await deletarEquipamento(id);
    setOpenDelete(false);
    setSelectedEquipamento(null);
    onSave?.();
  };

  const equipamentosFiltrados = equipamentos.filter((e) =>
    !busca || (e.nome || "").toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <>
      <Box mb={2}>
        <TextField
          size="small"
          placeholder="Buscar por nome..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ fontSize: 16 }} />
              </InputAdornment>
            ),
          }}
          sx={{ width: 280 }}
        />
      </Box>

      <Paper elevation={2} sx={{ overflowX: "auto", borderRadius: "10px" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead style={{ backgroundColor: "#4CAF50" }}>
            <tr>
              <th style={thStyle}>Nome</th>
              <th style={thStyle}>Modelo</th>
              <th style={thStyle}>Status</th>
              <th style={thStyle}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {equipamentosFiltrados.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ ...tdStyle, textAlign: "center", color: "#999", padding: "24px" }}>
                  Nenhum equipamento encontrado.
                </td>
              </tr>
            ) : (
              equipamentosFiltrados.map((e) => {
                const emprestado = emprestadosPorEquipamento[e.id];
                return (
                  <tr
                    key={e.id}
                    style={{ transition: "background-color 0.3s" }}
                    onMouseEnter={(ev) => (ev.currentTarget.style.backgroundColor = "#f9f9f9")}
                    onMouseLeave={(ev) => (ev.currentTarget.style.backgroundColor = "#fff")}
                  >
                    <td style={tdStyle}>{e.nome || "—"}</td>
                    <td style={tdStyle}>{e.modelo || "—"}</td>
                    <td style={tdStyle}>
                      {STATUS_LABEL[e.status] || e.status || "—"}
                      {emprestado && (
                        <Tooltip
                          title={`Com ${emprestado.nomeSolicitante} — devolução prevista ${formatarData(emprestado.item.dataPrevistaDevolucao)}`}
                        >
                          <Chip
                            label={emprestado.item.atrasado ? "Emprestado (atrasado)" : "Emprestado"}
                            size="small"
                            color={emprestado.item.atrasado ? "error" : "warning"}
                            sx={{ ml: 1, fontSize: "0.7rem" }}
                          />
                        </Tooltip>
                      )}
                    </td>
                    <td style={tdStyle}>
                      <div style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
                        <IconButton onClick={() => handleOpenDetail(e)}>
                          <FaEye style={{ color: "#666", fontSize: "18px" }} />
                        </IconButton>
                        <IconButton onClick={() => handleOpenEdit(e)}>
                          <FaEdit style={{ color: "#4CAF50", fontSize: "18px" }} />
                        </IconButton>
                        <IconButton onClick={() => handleOpenDelete(e)}>
                          <FaTrashAlt style={{ color: "#e74c3c", fontSize: "18px" }} />
                        </IconButton>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </Paper>

      {/* Overlays */}
      {selectedEquipamento && openDetail && (
        <EquipamentoDetailOverlay
          open={openDetail}
          onClose={() => setOpenDetail(false)}
          equipamento={selectedEquipamento}
        />
      )}
      {selectedEquipamento && openEdit && (
        <EquipamentoEditOverlay
          open={openEdit}
          onClose={() => setOpenEdit(false)}
          equipamento={selectedEquipamento}
          onSave={(updated) => {
            onSave?.(updated);
          }}
        />
      )}
      {selectedEquipamento && openDelete && (
        <EquipamentoExcluirOverlay
          open={openDelete}
          onClose={() => setOpenDelete(false)}
          onDelete={() => handleDeleteEquipamento(selectedEquipamento.id)}
          equipamento={selectedEquipamento}
        />
      )}
    </>
  );
};

const thStyle = {
  color: "#fff",
  padding: "10px 16px",
  textAlign: "left",
  fontWeight: "bold",
  whiteSpace: "nowrap",
};

const tdStyle = {
  padding: "10px 16px",
  fontSize: "0.85rem",
  borderBottom: "1px solid #f0f0f0",
};

export default TabelaListaEquipamentos;

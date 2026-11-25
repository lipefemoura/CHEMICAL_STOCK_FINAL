package com.laboratorio.labanalise.DTO;

import java.util.List;

public class TendenciasReagenteDTO {

    private List<TendenciaMensalDTO> reagentesCadastrados;
    private List<TendenciaMensalDTO> reagentesVencidos;

    public TendenciasReagenteDTO() {
    }

    public TendenciasReagenteDTO(List<TendenciaMensalDTO> reagentesCadastrados, List<TendenciaMensalDTO> reagentesVencidos) {
        this.reagentesCadastrados = reagentesCadastrados;
        this.reagentesVencidos = reagentesVencidos;
    }

    public List<TendenciaMensalDTO> getReagentesCadastrados() {
        return reagentesCadastrados;
    }

    public void setReagentesCadastrados(List<TendenciaMensalDTO> reagentesCadastrados) {
        this.reagentesCadastrados = reagentesCadastrados;
    }

    public List<TendenciaMensalDTO> getReagentesVencidos() {
        return reagentesVencidos;
    }

    public void setReagentesVencidos(List<TendenciaMensalDTO> reagentesVencidos) {
        this.reagentesVencidos = reagentesVencidos;
    }
}

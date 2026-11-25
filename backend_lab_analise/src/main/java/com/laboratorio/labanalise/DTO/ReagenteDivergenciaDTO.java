package com.laboratorio.labanalise.DTO;

public class ReagenteDivergenciaDTO {

    private String nomeReagente;
    private Long quantidade;

    public ReagenteDivergenciaDTO() {}

    public ReagenteDivergenciaDTO(String nomeReagente, Long quantidade) {
        this.nomeReagente = nomeReagente;
        this.quantidade = quantidade;
    }

    public String getNomeReagente() {
        return nomeReagente;
    }

    public void setNomeReagente(String nomeReagente) {
        this.nomeReagente = nomeReagente;
    }

    public Long getQuantidade() {
        return quantidade;
    }

    public void setQuantidade(Long quantidade) {
        this.quantidade = quantidade;
    }
}

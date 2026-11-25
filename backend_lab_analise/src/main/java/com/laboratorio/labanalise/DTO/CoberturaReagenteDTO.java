package com.laboratorio.labanalise.DTO;

import java.time.LocalDateTime;

public class CoberturaReagenteDTO {

    private String nomeReagente;
    private boolean controlado;
    private LocalDateTime ultimaConferencia; // null = nunca foi conferido
    private Long diasSemConferencia; // null = nunca foi conferido

    public CoberturaReagenteDTO() {}

    public CoberturaReagenteDTO(String nomeReagente, boolean controlado,
                                 LocalDateTime ultimaConferencia, Long diasSemConferencia) {
        this.nomeReagente = nomeReagente;
        this.controlado = controlado;
        this.ultimaConferencia = ultimaConferencia;
        this.diasSemConferencia = diasSemConferencia;
    }

    public String getNomeReagente() {
        return nomeReagente;
    }

    public void setNomeReagente(String nomeReagente) {
        this.nomeReagente = nomeReagente;
    }

    public boolean isControlado() {
        return controlado;
    }

    public void setControlado(boolean controlado) {
        this.controlado = controlado;
    }

    public LocalDateTime getUltimaConferencia() {
        return ultimaConferencia;
    }

    public void setUltimaConferencia(LocalDateTime ultimaConferencia) {
        this.ultimaConferencia = ultimaConferencia;
    }

    public Long getDiasSemConferencia() {
        return diasSemConferencia;
    }

    public void setDiasSemConferencia(Long diasSemConferencia) {
        this.diasSemConferencia = diasSemConferencia;
    }
}

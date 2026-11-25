package com.laboratorio.labanalise.DTO.request;

import com.laboratorio.labanalise.model.enums.MotivoAjusteEstoque;

public class EditarConferenciaRequestDTO {

    private MotivoAjusteEstoque motivo;
    private String observacao;

    public MotivoAjusteEstoque getMotivo() {
        return motivo;
    }

    public void setMotivo(MotivoAjusteEstoque motivo) {
        this.motivo = motivo;
    }

    public String getObservacao() {
        return observacao;
    }

    public void setObservacao(String observacao) {
        this.observacao = observacao;
    }
}

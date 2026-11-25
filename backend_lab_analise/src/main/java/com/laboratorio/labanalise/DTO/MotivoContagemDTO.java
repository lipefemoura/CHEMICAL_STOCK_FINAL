package com.laboratorio.labanalise.DTO;

import com.laboratorio.labanalise.model.enums.MotivoAjusteEstoque;

public class MotivoContagemDTO {

    private MotivoAjusteEstoque motivo;
    private Long quantidade;

    public MotivoContagemDTO() {}

    public MotivoContagemDTO(MotivoAjusteEstoque motivo, Long quantidade) {
        this.motivo = motivo;
        this.quantidade = quantidade;
    }

    public MotivoAjusteEstoque getMotivo() {
        return motivo;
    }

    public void setMotivo(MotivoAjusteEstoque motivo) {
        this.motivo = motivo;
    }

    public Long getQuantidade() {
        return quantidade;
    }

    public void setQuantidade(Long quantidade) {
        this.quantidade = quantidade;
    }
}

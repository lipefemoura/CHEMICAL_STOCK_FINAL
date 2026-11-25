package com.laboratorio.labanalise.DTO.request;

import java.time.LocalDate;

public class ItemSolicitacaoEmprestimoDTO {

    private Long equipamentoId;
    private LocalDate dataPrevistaDevolucao;

    public ItemSolicitacaoEmprestimoDTO() {
    }

    public Long getEquipamentoId() {
        return equipamentoId;
    }

    public void setEquipamentoId(Long equipamentoId) {
        this.equipamentoId = equipamentoId;
    }

    public LocalDate getDataPrevistaDevolucao() {
        return dataPrevistaDevolucao;
    }

    public void setDataPrevistaDevolucao(LocalDate dataPrevistaDevolucao) {
        this.dataPrevistaDevolucao = dataPrevistaDevolucao;
    }
}

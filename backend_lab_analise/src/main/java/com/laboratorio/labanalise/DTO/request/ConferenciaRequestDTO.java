package com.laboratorio.labanalise.DTO.request;

import com.laboratorio.labanalise.model.enums.MotivoAjusteEstoque;

public class ConferenciaRequestDTO {

    private Double quantidadeContada;
    private MotivoAjusteEstoque motivo;
    private String observacao;
    private String detalheContagem;

    public Double getQuantidadeContada() {
        return quantidadeContada;
    }

    public void setQuantidadeContada(Double quantidadeContada) {
        this.quantidadeContada = quantidadeContada;
    }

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

    public String getDetalheContagem() {
        return detalheContagem;
    }

    public void setDetalheContagem(String detalheContagem) {
        this.detalheContagem = detalheContagem;
    }
}

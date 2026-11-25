package com.laboratorio.labanalise.DTO.request;

import java.time.LocalDate;

import com.laboratorio.labanalise.model.enums.MotivoAjusteEstoque;

public class AjustarFrascoRequestDTO {

    // Novo valor absoluto de quantidadeAtual nesse frasco (não é um
    // incremento). Nulo = não mexe na quantidade, só corrige lote/validade.
    private Double quantidadeAtual;

    private String lote;
    private LocalDate dataValidade;

    // Obrigatório quando quantidadeAtual reduz o valor já registrado.
    private MotivoAjusteEstoque motivo;
    private String observacao;

    public Double getQuantidadeAtual() {
        return quantidadeAtual;
    }

    public void setQuantidadeAtual(Double quantidadeAtual) {
        this.quantidadeAtual = quantidadeAtual;
    }

    public String getLote() {
        return lote;
    }

    public void setLote(String lote) {
        this.lote = lote;
    }

    public LocalDate getDataValidade() {
        return dataValidade;
    }

    public void setDataValidade(LocalDate dataValidade) {
        this.dataValidade = dataValidade;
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
}

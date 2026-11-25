package com.laboratorio.labanalise.DTO;

public class ValorPorUnidadeDTO {

    private String unidade;
    private Double valor;

    public ValorPorUnidadeDTO() {}

    public ValorPorUnidadeDTO(String unidade, Double valor) {
        this.unidade = unidade;
        this.valor = valor;
    }

    public String getUnidade() {
        return unidade;
    }

    public void setUnidade(String unidade) {
        this.unidade = unidade;
    }

    public Double getValor() {
        return valor;
    }

    public void setValor(Double valor) {
        this.valor = valor;
    }
}

package com.laboratorio.labanalise.DTO;

public class PerdaSobraReagenteDTO {

    private String nomeReagente;
    private String unidade;
    private Double valor;

    public PerdaSobraReagenteDTO() {}

    public PerdaSobraReagenteDTO(String nomeReagente, String unidade, Double valor) {
        this.nomeReagente = nomeReagente;
        this.unidade = unidade;
        this.valor = valor;
    }

    public String getNomeReagente() {
        return nomeReagente;
    }

    public void setNomeReagente(String nomeReagente) {
        this.nomeReagente = nomeReagente;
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

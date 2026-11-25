package com.laboratorio.labanalise.DTO;

public class ConferenciaResultDTO {

    private Double quantidadeSistema;
    private Double quantidadeContada;
    private Double diferenca;
    private boolean divergente;

    public Double getQuantidadeSistema() {
        return quantidadeSistema;
    }

    public void setQuantidadeSistema(Double quantidadeSistema) {
        this.quantidadeSistema = quantidadeSistema;
    }

    public Double getQuantidadeContada() {
        return quantidadeContada;
    }

    public void setQuantidadeContada(Double quantidadeContada) {
        this.quantidadeContada = quantidadeContada;
    }

    public Double getDiferenca() {
        return diferenca;
    }

    public void setDiferenca(Double diferenca) {
        this.diferenca = diferenca;
    }

    public boolean isDivergente() {
        return divergente;
    }

    public void setDivergente(boolean divergente) {
        this.divergente = divergente;
    }
}

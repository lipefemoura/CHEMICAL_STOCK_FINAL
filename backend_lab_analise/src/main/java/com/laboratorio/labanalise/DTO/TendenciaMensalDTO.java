package com.laboratorio.labanalise.DTO;

// Contagem de um evento (cadastro, vencimento, atraso...) num mês do
// calendário (1-12), independente do ano — usado nos gráficos de tendência.
public class TendenciaMensalDTO {

    private int mes;
    private long quantidade;

    public TendenciaMensalDTO() {
    }

    public TendenciaMensalDTO(int mes, long quantidade) {
        this.mes = mes;
        this.quantidade = quantidade;
    }

    public int getMes() {
        return mes;
    }

    public void setMes(int mes) {
        this.mes = mes;
    }

    public long getQuantidade() {
        return quantidade;
    }

    public void setQuantidade(long quantidade) {
        this.quantidade = quantidade;
    }
}

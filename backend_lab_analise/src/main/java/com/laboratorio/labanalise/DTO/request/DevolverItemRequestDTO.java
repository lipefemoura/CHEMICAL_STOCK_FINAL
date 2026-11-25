package com.laboratorio.labanalise.DTO.request;

public class DevolverItemRequestDTO {

    private String observacaoDevolucao;

    // Quando true, o equipamento volta com algum problema (quebrado,
    // incompleto etc.) — o backend marca o equipamento como em manutenção
    // em vez de deixá-lo disponível de novo. observacaoDevolucao vira
    // obrigatória nesse caso (é o relato do problema).
    private boolean problemaNaDevolucao;

    public DevolverItemRequestDTO() {
    }

    public String getObservacaoDevolucao() {
        return observacaoDevolucao;
    }

    public void setObservacaoDevolucao(String observacaoDevolucao) {
        this.observacaoDevolucao = observacaoDevolucao;
    }

    public boolean isProblemaNaDevolucao() {
        return problemaNaDevolucao;
    }

    public void setProblemaNaDevolucao(boolean problemaNaDevolucao) {
        this.problemaNaDevolucao = problemaNaDevolucao;
    }
}

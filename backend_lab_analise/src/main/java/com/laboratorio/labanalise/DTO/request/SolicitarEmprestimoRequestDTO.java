package com.laboratorio.labanalise.DTO.request;

import java.util.List;

public class SolicitarEmprestimoRequestDTO {

    private String nomeSolicitante;
    private String matriculaSolicitante;
    private String emailSolicitante;
    private String telefoneContato;
    private String finalidade;
    private List<ItemSolicitacaoEmprestimoDTO> itens;

    public SolicitarEmprestimoRequestDTO() {
    }

    public String getNomeSolicitante() {
        return nomeSolicitante;
    }

    public void setNomeSolicitante(String nomeSolicitante) {
        this.nomeSolicitante = nomeSolicitante;
    }

    public String getMatriculaSolicitante() {
        return matriculaSolicitante;
    }

    public void setMatriculaSolicitante(String matriculaSolicitante) {
        this.matriculaSolicitante = matriculaSolicitante;
    }

    public String getEmailSolicitante() {
        return emailSolicitante;
    }

    public void setEmailSolicitante(String emailSolicitante) {
        this.emailSolicitante = emailSolicitante;
    }

    public String getTelefoneContato() {
        return telefoneContato;
    }

    public void setTelefoneContato(String telefoneContato) {
        this.telefoneContato = telefoneContato;
    }

    public String getFinalidade() {
        return finalidade;
    }

    public void setFinalidade(String finalidade) {
        this.finalidade = finalidade;
    }

    public List<ItemSolicitacaoEmprestimoDTO> getItens() {
        return itens;
    }

    public void setItens(List<ItemSolicitacaoEmprestimoDTO> itens) {
        this.itens = itens;
    }
}

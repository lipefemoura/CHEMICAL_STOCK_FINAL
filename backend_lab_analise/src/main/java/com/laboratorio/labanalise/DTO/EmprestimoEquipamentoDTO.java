package com.laboratorio.labanalise.DTO;

import java.time.LocalDateTime;
import java.util.List;

public class EmprestimoEquipamentoDTO {

    private Long id;
    private String nomeSolicitante;
    private String matriculaSolicitante;
    private String emailSolicitante;
    private String telefoneContato;
    private String finalidade;
    private LocalDateTime dataRegistro;
    private String registradoPor;
    private List<ItemEmprestimoDTO> itens;

    public EmprestimoEquipamentoDTO() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public LocalDateTime getDataRegistro() {
        return dataRegistro;
    }

    public void setDataRegistro(LocalDateTime dataRegistro) {
        this.dataRegistro = dataRegistro;
    }

    public String getRegistradoPor() {
        return registradoPor;
    }

    public void setRegistradoPor(String registradoPor) {
        this.registradoPor = registradoPor;
    }

    public List<ItemEmprestimoDTO> getItens() {
        return itens;
    }

    public void setItens(List<ItemEmprestimoDTO> itens) {
        this.itens = itens;
    }
}

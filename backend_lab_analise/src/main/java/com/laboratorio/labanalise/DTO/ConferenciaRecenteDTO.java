package com.laboratorio.labanalise.DTO;

import java.time.LocalDateTime;

public class ConferenciaRecenteDTO {

    private Long id;
    private String nomeReagente;
    private Double diferenca;
    private String unidadeReagente;
    private String motivo;
    private String observacao;
    private String detalheContagem;
    private String registradoPor;
    private LocalDateTime dataConferencia;
    private String motivoOriginal;
    private String observacaoOriginal;
    private String editadoPor;
    private LocalDateTime editadoEm;

    public ConferenciaRecenteDTO() {}

    public ConferenciaRecenteDTO(Long id, String nomeReagente, Double diferenca, String unidadeReagente,
                                  String motivo, String observacao, String detalheContagem, String registradoPor,
                                  LocalDateTime dataConferencia, String motivoOriginal, String observacaoOriginal,
                                  String editadoPor, LocalDateTime editadoEm) {
        this.id = id;
        this.nomeReagente = nomeReagente;
        this.diferenca = diferenca;
        this.unidadeReagente = unidadeReagente;
        this.motivo = motivo;
        this.observacao = observacao;
        this.detalheContagem = detalheContagem;
        this.registradoPor = registradoPor;
        this.dataConferencia = dataConferencia;
        this.motivoOriginal = motivoOriginal;
        this.observacaoOriginal = observacaoOriginal;
        this.editadoPor = editadoPor;
        this.editadoEm = editadoEm;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNomeReagente() {
        return nomeReagente;
    }

    public void setNomeReagente(String nomeReagente) {
        this.nomeReagente = nomeReagente;
    }

    public Double getDiferenca() {
        return diferenca;
    }

    public void setDiferenca(Double diferenca) {
        this.diferenca = diferenca;
    }

    public String getUnidadeReagente() {
        return unidadeReagente;
    }

    public void setUnidadeReagente(String unidadeReagente) {
        this.unidadeReagente = unidadeReagente;
    }

    public String getMotivo() {
        return motivo;
    }

    public void setMotivo(String motivo) {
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

    public String getRegistradoPor() {
        return registradoPor;
    }

    public void setRegistradoPor(String registradoPor) {
        this.registradoPor = registradoPor;
    }

    public LocalDateTime getDataConferencia() {
        return dataConferencia;
    }

    public void setDataConferencia(LocalDateTime dataConferencia) {
        this.dataConferencia = dataConferencia;
    }

    public String getMotivoOriginal() {
        return motivoOriginal;
    }

    public void setMotivoOriginal(String motivoOriginal) {
        this.motivoOriginal = motivoOriginal;
    }

    public String getObservacaoOriginal() {
        return observacaoOriginal;
    }

    public void setObservacaoOriginal(String observacaoOriginal) {
        this.observacaoOriginal = observacaoOriginal;
    }

    public String getEditadoPor() {
        return editadoPor;
    }

    public void setEditadoPor(String editadoPor) {
        this.editadoPor = editadoPor;
    }

    public LocalDateTime getEditadoEm() {
        return editadoEm;
    }

    public void setEditadoEm(LocalDateTime editadoEm) {
        this.editadoEm = editadoEm;
    }
}

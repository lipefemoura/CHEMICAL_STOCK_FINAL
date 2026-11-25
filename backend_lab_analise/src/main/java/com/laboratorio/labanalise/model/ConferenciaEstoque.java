package com.laboratorio.labanalise.model;

import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.laboratorio.labanalise.model.enums.MotivoAjusteEstoque;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * Registro de cada conferência de estoque realizada (contagem física x
 * quantidade do sistema), independentemente de ter gerado ajuste ou não.
 * É a fonte de dados do painel de acurácia de estoque — separada de
 * MovimentacaoReagente porque uma única conferência pode gerar zero ou
 * várias linhas de movimentação (uma por frasco afetado).
 */
@Entity
@Table(name = "conferencia_estoque")
public class ConferenciaEstoque {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "reagente_id", nullable = false)
    @JsonIgnore
    private Reagente reagente;

    @Column(nullable = false)
    private Double quantidadeSistema;

    @Column(nullable = false)
    private Double quantidadeContada;

    @Column(nullable = false)
    private Double diferenca;

    @Enumerated(EnumType.STRING)
    private MotivoAjusteEstoque motivo;

    @Column(length = 255)
    private String observacao;

    // Composição da contagem no momento do registro — ex: "3 frasco(s)
    // lacrado(s) (3000 ml) + frasco em uso mantido conforme sistema (800 ml)".
    // Congelado no momento da conferência; não é recalculado depois.
    @Column(length = 500)
    private String detalheContagem;

    @Column(length = 50)
    private String registradoPor;

    @Column(nullable = false)
    private LocalDateTime dataConferencia;

    // Correção de motivo/observação preserva o valor original em vez de
    // sobrescrever — a quantidade/diferença nunca é editável (isso
    // reescreveria o que de fato aconteceu no estoque; para corrigir uma
    // contagem errada, faz-se uma nova conferência por cima).
    @Enumerated(EnumType.STRING)
    private MotivoAjusteEstoque motivoOriginal;

    @Column(length = 255)
    private String observacaoOriginal;

    @Column(length = 50)
    private String editadoPor;

    private LocalDateTime editadoEm;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Reagente getReagente() {
        return reagente;
    }

    public void setReagente(Reagente reagente) {
        this.reagente = reagente;
    }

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

    public MotivoAjusteEstoque getMotivoOriginal() {
        return motivoOriginal;
    }

    public void setMotivoOriginal(MotivoAjusteEstoque motivoOriginal) {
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

package com.laboratorio.labanalise.model;

import java.time.LocalDate;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

// Um equipamento dentro de um pedido de empréstimo. Um pedido pode conter
// vários itens, cada um com sua própria data prevista de devolução e seu
// próprio retorno — por isso o item, não o pedido, é o dono do status de
// "emprestado/devolvido/atrasado" (esse status é sempre calculado a partir
// de dataPrevistaDevolucao/dataDevolucaoReal, nunca armazenado).
@Entity
@Table(name = "item_emprestimo")
public class ItemEmprestimo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "emprestimo_id", nullable = false)
    private EmprestimoEquipamento emprestimo;

    @ManyToOne
    @JoinColumn(name = "equipamento_id", nullable = false)
    private Equipamento equipamento;

    @Column(nullable = false)
    private LocalDate dataPrevistaDevolucao;

    private LocalDate dataDevolucaoReal;

    @Column(length = 500)
    private String observacaoDevolucao;

    // Marcado quando a devolução veio com problema (quebrado, incompleto...).
    // Persistido — não só o status do equipamento — porque o equipamento
    // pode voltar pra ATIVO depois (manutenção concluída), mas o histórico
    // desse item específico precisa continuar mostrando que essa devolução,
    // na época, teve avaria (base pra detectar equipamento ou aluno problemático).
    @Column(nullable = false)
    private boolean comAvaria = false;

    // Evita reenviar o e-mail de atraso todo dia depois do primeiro envio.
    @Column(nullable = false)
    private boolean alertaAtrasoEnviado = false;

    // Registro feito por engano (equipamento errado, pessoa desistiu etc.)
    // — mantém o rastro em vez de apagar. Um item cancelado não conta pra
    // disponibilidade do equipamento nem pra alerta de atraso.
    @Column(nullable = false)
    private boolean cancelado = false;

    @Column(length = 300)
    private String motivoCancelamento;

    public ItemEmprestimo() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public EmprestimoEquipamento getEmprestimo() {
        return emprestimo;
    }

    public void setEmprestimo(EmprestimoEquipamento emprestimo) {
        this.emprestimo = emprestimo;
    }

    public Equipamento getEquipamento() {
        return equipamento;
    }

    public void setEquipamento(Equipamento equipamento) {
        this.equipamento = equipamento;
    }

    public LocalDate getDataPrevistaDevolucao() {
        return dataPrevistaDevolucao;
    }

    public void setDataPrevistaDevolucao(LocalDate dataPrevistaDevolucao) {
        this.dataPrevistaDevolucao = dataPrevistaDevolucao;
    }

    public LocalDate getDataDevolucaoReal() {
        return dataDevolucaoReal;
    }

    public void setDataDevolucaoReal(LocalDate dataDevolucaoReal) {
        this.dataDevolucaoReal = dataDevolucaoReal;
    }

    public String getObservacaoDevolucao() {
        return observacaoDevolucao;
    }

    public void setObservacaoDevolucao(String observacaoDevolucao) {
        this.observacaoDevolucao = observacaoDevolucao;
    }

    public boolean isComAvaria() {
        return comAvaria;
    }

    public void setComAvaria(boolean comAvaria) {
        this.comAvaria = comAvaria;
    }

    public boolean isAlertaAtrasoEnviado() {
        return alertaAtrasoEnviado;
    }

    public void setAlertaAtrasoEnviado(boolean alertaAtrasoEnviado) {
        this.alertaAtrasoEnviado = alertaAtrasoEnviado;
    }

    public boolean isCancelado() {
        return cancelado;
    }

    public void setCancelado(boolean cancelado) {
        this.cancelado = cancelado;
    }

    public String getMotivoCancelamento() {
        return motivoCancelamento;
    }

    public void setMotivoCancelamento(String motivoCancelamento) {
        this.motivoCancelamento = motivoCancelamento;
    }
}

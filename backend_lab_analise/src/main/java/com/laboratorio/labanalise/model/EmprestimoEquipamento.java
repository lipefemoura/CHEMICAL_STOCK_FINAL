package com.laboratorio.labanalise.model;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

// Registro de empréstimo físico de equipamento, modelo "balcão de
// biblioteca": o funcionário do laboratório atende o aluno presencialmente
// e registra o empréstimo já como retirado — não existe pedido pendente
// nem aprovação separada, o próprio registro é a decisão.
@Entity
@Table(name = "emprestimo_equipamento")
public class EmprestimoEquipamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Quem retira não precisa ter conta no sistema — identificação é por
    // nome + matrícula + e-mail, os três obrigatórios (nome sozinho
    // duplica/erra fácil; e-mail também é o canal do alerta de atraso).
    @Column(nullable = false)
    private String nomeSolicitante;

    @Column(nullable = false)
    private String matriculaSolicitante;

    @Column(nullable = false)
    private String emailSolicitante;

    private String telefoneContato;

    @Column(length = 500)
    private String finalidade;

    @Column(nullable = false)
    private LocalDateTime dataRegistro;

    // Funcionário logado que atendeu o aluno e fez o registro no balcão.
    private String registradoPor;

    @OneToMany(mappedBy = "emprestimo", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ItemEmprestimo> itens = new ArrayList<>();

    public EmprestimoEquipamento() {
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

    public List<ItemEmprestimo> getItens() {
        return itens;
    }

    public void setItens(List<ItemEmprestimo> itens) {
        this.itens = itens;
    }
}

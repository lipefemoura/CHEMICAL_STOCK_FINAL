package com.laboratorio.labanalise.repositories;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.laboratorio.labanalise.model.ItemEmprestimo;

public interface ItemEmprestimoRepository extends JpaRepository<ItemEmprestimo, Long> {

    // Um equipamento está indisponível pra novo empréstimo se tiver algum
    // item ativo (não devolvido, não cancelado) associado a ele.
    @Query("""
        SELECT COUNT(i) > 0
        FROM ItemEmprestimo i
        WHERE i.equipamento.id = :equipamentoId
          AND i.dataDevolucaoReal IS NULL
          AND i.cancelado = false
    """)
    boolean existeItemAtivoParaEquipamento(@Param("equipamentoId") Long equipamentoId);

    // Itens emprestados, já vencidos, que ainda não dispararam o e-mail de
    // atraso — usado pelo scheduler diário.
    @Query("""
        SELECT i
        FROM ItemEmprestimo i
        WHERE i.dataDevolucaoReal IS NULL
          AND i.cancelado = false
          AND i.dataPrevistaDevolucao < :hoje
          AND i.alertaAtrasoEnviado = false
    """)
    List<ItemEmprestimo> buscarAtrasadosSemAlerta(@Param("hoje") LocalDate hoje);

    // Usado pra bloquear novo empréstimo de quem já está com item atrasado
    // — mesma lógica de biblioteca (não empresta livro novo pra quem tem
    // livro atrasado).
    @Query("""
        SELECT COUNT(i) > 0
        FROM ItemEmprestimo i
        WHERE i.emprestimo.matriculaSolicitante = :matricula
          AND i.dataDevolucaoReal IS NULL
          AND i.cancelado = false
          AND i.dataPrevistaDevolucao < :hoje
    """)
    boolean existeItemAtrasadoParaMatricula(@Param("matricula") String matricula, @Param("hoje") LocalDate hoje);
}

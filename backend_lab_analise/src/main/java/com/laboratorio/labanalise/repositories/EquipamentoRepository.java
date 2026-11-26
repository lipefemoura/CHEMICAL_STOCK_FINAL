package com.laboratorio.labanalise.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import jakarta.persistence.LockModeType;

import com.laboratorio.labanalise.DTO.projection.EquipamentoEstatisticasProjection;
import com.laboratorio.labanalise.model.Equipamento;
import com.laboratorio.labanalise.model.enums.StatusEquipamento;

@Repository
public interface EquipamentoRepository extends JpaRepository<Equipamento, Long> {

    // =========================
    // MÉTODOS ORIGINAIS
    // =========================
    @Query("""
        SELECT e.status AS nome, COUNT(e) AS quantidade
        FROM Equipamento e
        GROUP BY e.status
    """)
    List<EquipamentoEstatisticasProjection> contarPorStatus();

    @Query("""
        SELECT p.nomeProcedimento AS nome, COUNT(e) AS quantidade
        FROM Procedimento p
        JOIN p.equipamentos e
        GROUP BY p.nomeProcedimento
    """)
    List<EquipamentoEstatisticasProjection> distribuicaoPorProcedimento();

    @Query("""
        SELECT e.nome AS nome, COUNT(a.id) AS quantidade
        FROM AmostraEquipamento ae
        JOIN ae.equipamento e
        JOIN ae.amostra a
        GROUP BY e.nome
        ORDER BY COUNT(a.id) DESC
    """)
    List<EquipamentoEstatisticasProjection> contagemDeUso();

    @Query("""
        SELECT e.nome AS nome, COUNT(a.id) AS quantidade
        FROM AmostraEquipamento ae
        JOIN ae.equipamento e
        JOIN ae.amostra a
        GROUP BY e.nome
        ORDER BY COUNT(a.id) DESC
    """)
    List<EquipamentoEstatisticasProjection> top5MaisUsados();

    // =========================
    // NOVO — usado pelo resumo do inventário
    // =========================
    long countByStatus(StatusEquipamento status);

    // Busca o equipamento travando a linha até o fim da transação (SELECT
    // ... FOR UPDATE). Usado no registro de empréstimo: se dois
    // administradores emprestarem o mesmo equipamento ao mesmo tempo, o
    // segundo espera o primeiro terminar e então vê que ele já saiu.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT e FROM Equipamento e WHERE e.id = :id")
    Optional<Equipamento> buscarPorIdComTrava(@Param("id") Long id);
}
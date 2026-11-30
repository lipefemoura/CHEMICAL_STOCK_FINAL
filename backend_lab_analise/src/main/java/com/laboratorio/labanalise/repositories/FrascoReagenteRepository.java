package com.laboratorio.labanalise.repositories;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.laboratorio.labanalise.model.FrascoReagente;
import com.laboratorio.labanalise.model.Reagente;
import com.laboratorio.labanalise.model.enums.StatusFrasco;

public interface FrascoReagenteRepository extends JpaRepository<FrascoReagente, Long> {

    // =========================
    // MÉTODOS ORIGINAIS
    // =========================
    List<FrascoReagente> findByReagenteAndStatusIn(
            Reagente reagente,
            List<StatusFrasco> status
    );

    List<FrascoReagente> findByReagenteId(Long reagenteId);

    @Query("""
        SELECT f FROM FrascoReagente f
        WHERE f.reagente = :reagente
        AND f.status <> 'VAZIO'
        ORDER BY f.id
    """)
    List<FrascoReagente> buscarFrascosDisponiveis(Reagente reagente);

    @Query("""
        SELECT f FROM FrascoReagente f
        WHERE f.reagente = :reagente
          AND f.status IN (:cheio, :emUso)
          AND f.quantidadeAtual > 0
        ORDER BY f.dataValidade ASC
    """)
    List<FrascoReagente> buscarFrascosDisponiveisOrdenadoPorValidade(
            @Param("reagente") Reagente reagente,
            @Param("cheio") StatusFrasco cheio,
            @Param("emUso") StatusFrasco emUso
    );

    // Frascos que podem ser usados: com conteúdo e dentro da validade (vence
    // hoje ainda pode). Ordem FEFO: o que vence primeiro sai primeiro.
    @Query("""
        SELECT f FROM FrascoReagente f
        WHERE f.reagente = :reagente
          AND f.status IN (:cheio, :emUso)
          AND f.quantidadeAtual > 0
          AND f.dataValidade >= :hoje
        ORDER BY f.dataValidade ASC, f.id ASC
    """)
    List<FrascoReagente> buscarFrascosUtilizaveis(
            @Param("reagente") Reagente reagente,
            @Param("cheio") StatusFrasco cheio,
            @Param("emUso") StatusFrasco emUso,
            @Param("hoje") LocalDate hoje
    );

    @Query("""
        SELECT COALESCE(SUM(f.quantidadeAtual), 0)
        FROM FrascoReagente f
        WHERE f.reagente = :reagente
    """)
    Double somarQuantidadeAtualPorReagente(@Param("reagente") Reagente reagente);

    List<FrascoReagente> findByReagente(Reagente reagente);

    @Query("""
        SELECT COUNT(f)
        FROM FrascoReagente f
        WHERE f.status IN ('CHEIO', 'EM_USO')
        AND f.quantidadeAtual > 0
    """)
    Long contarFrascosDisponiveis();

    // =========================
    // NOVOS — usados pelo resumo do inventário
    // =========================
    long countByStatus(StatusFrasco status);

    @Query("SELECT COUNT(f) FROM FrascoReagente f")
    long getTotalFrascos();

    // Conta reagentes com ao menos um frasco em estoque (CHEIO/EM_USO)
    // vencido, ou vencendo até uma data-limite — a data do próprio Reagente
    // não serve mais pra isso: uma reposição com lote novo sobrescreve esse
    // campo agregado e esconde frascos antigos ainda vencidos na prateleira.
    @Query("""
        SELECT COUNT(DISTINCT f.reagente.id)
        FROM FrascoReagente f
        WHERE f.status IN :statusDisponivel
        AND f.dataValidade < :hoje
    """)
    long contarReagentesComFrascoVencido(@Param("hoje") LocalDate hoje,
                                          @Param("statusDisponivel") List<StatusFrasco> statusDisponivel);

    @Query("""
        SELECT COUNT(DISTINCT f.reagente.id)
        FROM FrascoReagente f
        WHERE f.status IN :statusDisponivel
        AND f.dataValidade BETWEEN :hoje AND :limite
    """)
    long contarReagentesComFrascoProximoVencimento(@Param("hoje") LocalDate hoje,
                                                    @Param("limite") LocalDate limite,
                                                    @Param("statusDisponivel") List<StatusFrasco> statusDisponivel);
}
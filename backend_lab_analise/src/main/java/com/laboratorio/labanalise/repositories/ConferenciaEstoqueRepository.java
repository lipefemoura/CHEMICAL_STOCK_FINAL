package com.laboratorio.labanalise.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.laboratorio.labanalise.model.ConferenciaEstoque;

@Repository
public interface ConferenciaEstoqueRepository extends JpaRepository<ConferenciaEstoque, Long> {

    @Query("SELECT COUNT(c) FROM ConferenciaEstoque c WHERE c.diferenca <> 0")
    long countDivergentes();

    // Agrupado por reagente, não por unidade — "150 ml perdidos" sozinho não
    // diz se é um reagente comum ou um controlado caro; por reagente aponta
    // exatamente onde investigar.
    @Query("SELECT c.reagente.nome, c.reagente.unidadeReagente, COALESCE(SUM(c.diferenca), 0) FROM ConferenciaEstoque c "
            + "WHERE c.diferenca < 0 GROUP BY c.reagente.id, c.reagente.nome, c.reagente.unidadeReagente "
            + "ORDER BY SUM(c.diferenca) ASC")
    List<Object[]> perdasPorReagente();

    @Query("SELECT c.reagente.nome, c.reagente.unidadeReagente, COALESCE(SUM(c.diferenca), 0) FROM ConferenciaEstoque c "
            + "WHERE c.diferenca > 0 GROUP BY c.reagente.id, c.reagente.nome, c.reagente.unidadeReagente "
            + "ORDER BY SUM(c.diferenca) DESC")
    List<Object[]> sobrasPorReagente();

    // Última conferência de cada reagente que já foi conferido ao menos uma
    // vez — reagentes nunca conferidos simplesmente não aparecem aqui.
    @Query("SELECT c.reagente.id, MAX(c.dataConferencia) FROM ConferenciaEstoque c GROUP BY c.reagente.id")
    List<Object[]> ultimaConferenciaPorReagente();

    @Query("SELECT c.motivo, COUNT(c) FROM ConferenciaEstoque c WHERE c.motivo IS NOT NULL GROUP BY c.motivo")
    List<Object[]> countPorMotivo();

    @Query("SELECT c.reagente.nome, COUNT(c) FROM ConferenciaEstoque c WHERE c.diferenca <> 0 "
            + "GROUP BY c.reagente.nome ORDER BY COUNT(c) DESC")
    List<Object[]> rankingReagentesDivergentes();

    List<ConferenciaEstoque> findTop10ByOrderByDataConferenciaDesc();
}

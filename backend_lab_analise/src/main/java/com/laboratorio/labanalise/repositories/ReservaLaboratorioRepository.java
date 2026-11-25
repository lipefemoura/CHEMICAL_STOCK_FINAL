package com.laboratorio.labanalise.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import com.laboratorio.labanalise.model.ReservaLaboratorio;

public interface ReservaLaboratorioRepository extends JpaRepository<ReservaLaboratorio, Long> {

    long countByEquipamentoId(Long equipamentoId);
}

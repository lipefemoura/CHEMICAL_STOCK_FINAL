package com.laboratorio.labanalise.repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import com.laboratorio.labanalise.model.ReagenteUsadoReserva;

public interface ReagenteUsadoReservaRepository extends JpaRepository<ReagenteUsadoReserva, Long> {

    long countByReagenteId(Long reagenteId);
}

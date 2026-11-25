package com.laboratorio.labanalise.repositories;

import com.laboratorio.labanalise.model.Contrato;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ContratoRepository extends JpaRepository<Contrato, Long> {

    long countByClienteId(Long clienteId);

}

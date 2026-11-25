package com.laboratorio.labanalise.repositories;

import com.laboratorio.labanalise.model.AmostraAnalito;
import com.laboratorio.labanalise.model.pk.AmostraAnalitoPK;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AmostraAnalitoRepository extends JpaRepository<AmostraAnalito, AmostraAnalitoPK> {

    long countByAnalitoId(Long analitoId);
}
    


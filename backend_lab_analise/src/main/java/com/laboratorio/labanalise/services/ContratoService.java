package com.laboratorio.labanalise.services;

import com.laboratorio.labanalise.exceptions.ContratoVinculadoException;
import com.laboratorio.labanalise.model.Contrato;
import com.laboratorio.labanalise.repositories.AnaliseRepository;
import com.laboratorio.labanalise.repositories.ContratoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ContratoService {

    @Autowired
    public ContratoRepository repository;

    @Autowired
    private AnaliseRepository analiseRepository;

    public Contrato salvar(Contrato contrato) {
        return repository.save(contrato);
    }

    public void remover(Long id) {
        Contrato contrato = repository.findById(id).orElse(null);
        if (contrato == null) {
            repository.deleteById(id);
            return;
        }

        long analises = analiseRepository.countByContratoId(id);
        if (analises > 0) {
            throw new ContratoVinculadoException(
                    "O contrato \"" + contrato.getNomeContrato() + "\" não pode ser excluído porque está vinculado a "
                            + analises + " análise(s).");
        }

        repository.deleteById(id);
    }

    public Contrato buscarPorId(Long id) {
        return repository.findById(id).orElse(null);
    }

    public List<Contrato> buscarTodos() {
        return repository.findAll();
    }
}

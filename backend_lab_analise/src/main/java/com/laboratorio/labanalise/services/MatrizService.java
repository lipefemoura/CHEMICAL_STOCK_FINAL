package com.laboratorio.labanalise.services;

import com.laboratorio.labanalise.exceptions.MatrizVinculadaException;
import com.laboratorio.labanalise.model.Matriz;
import com.laboratorio.labanalise.repositories.AnaliseRepository;
import com.laboratorio.labanalise.repositories.MatrizRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MatrizService {

    @Autowired
    public MatrizRepository repository;

    @Autowired
    private AnaliseRepository analiseRepository;

    public Matriz salvar(Matriz matriz) {
        return repository.save(matriz);
    }

    public void remover(Long id) {
        Matriz matriz = repository.findById(id).orElse(null);
        if (matriz == null) {
            repository.deleteById(id);
            return;
        }

        long analises = analiseRepository.countByMatrizId(id);
        if (analises > 0) {
            throw new MatrizVinculadaException(
                    "A matriz \"" + matriz.getNomeMatriz() + "\" não pode ser excluída porque está vinculada a "
                            + analises + " análise(s).");
        }

        repository.deleteById(id);
    }

    public Matriz buscarPorId(Long id) {
        return repository.findById(id).orElse(null);
    }

    public List<Matriz> buscarTodos() {
        return repository.findAll();
    }


}

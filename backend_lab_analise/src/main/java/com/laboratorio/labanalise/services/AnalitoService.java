package com.laboratorio.labanalise.services;

import com.laboratorio.labanalise.model.Analito;
import com.laboratorio.labanalise.DTO.AnalitoListDTO;
import com.laboratorio.labanalise.DTO.TipoAnalitoDto; // Certifique-se de que este DTO esteja criado
import com.laboratorio.labanalise.exceptions.AnalitoVinculadoException;
import com.laboratorio.labanalise.repositories.AmostraAnalitoRepository;
import com.laboratorio.labanalise.repositories.AnalitoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class AnalitoService {

    @Autowired
    private AnalitoRepository repository;

    @Autowired
    private AmostraAnalitoRepository amostraAnalitoRepository;

    public Analito salvar(Analito analito) {
        return repository.save(analito);
    }

    public void remover(Long id) {
        Analito analito = repository.findById(id).orElse(null);
        if (analito == null) {
            repository.deleteById(id);
            return;
        }

        long vinculos = amostraAnalitoRepository.countByAnalitoId(id);
        if (vinculos > 0) {
            throw new AnalitoVinculadoException(
                    "O analito \"" + analito.getClassificacao() + "\" não pode ser excluído porque está vinculado a "
                            + vinculos + " amostra(s).");
        }

        repository.deleteById(id);
    }

    public Analito buscarPorId(Long id) {
        return repository.findById(id).orElse(null);
    }

    public List<Analito> buscarTodos() {
        return repository.findAll();
    }

    // Métodos para buscar classificações, tipos e subtipos
    public List<String> buscarClassificacoesDistintas() {
        return repository.findDistinctClassificacoes();
    }

    public List<String> buscarTiposDistintos() {
        return repository.findDistinctTipos();
    }

    public List<String> buscarSubtiposDistintos() {
        return repository.findDistinctSubtipos();
    }
    
    public Long buscarIdPorClassificacao(String classificacao) {
        List<Long> ids = repository.findIdsByClassificacao(classificacao);
        return ids.isEmpty() ? null : ids.get(0);
    }

    public List<Analito> buscarAnalitosPorIds(List<Long> ids) {
        return repository.findAllById(ids);
    }

    // Novo método para adicionar tipoAnalito a uma classificação existente
    public void adicionarTipoAnalito(Long classificacaoId, TipoAnalitoDto tipoAnalitoDto) {
        Optional<Analito> analitoOptional = repository.findById(classificacaoId);

        if (analitoOptional.isPresent()) {
            Analito analito = analitoOptional.get();
            analito.adicionarTipo(tipoAnalitoDto.getTipoAnalito(), tipoAnalitoDto.getSubtipos());
            repository.save(analito);
        } else {
            throw new RuntimeException("Classificação não encontrada com o ID: " + classificacaoId);
        }
    }

       public List<AnalitoListDTO> listarAnalitos() {

        List<Analito> analitos = repository.findAll();

        return analitos.stream()
                .map(analito -> new AnalitoListDTO(
                        analito.getId(),
                        analito.getClassificacao(),
                        analito.getTipoAnalito(),
                        analito.getSubtipos()
                ))
                .collect(Collectors.toList());
    }
}

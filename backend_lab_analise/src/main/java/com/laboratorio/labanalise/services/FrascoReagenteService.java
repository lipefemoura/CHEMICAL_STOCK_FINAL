package com.laboratorio.labanalise.services;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.laboratorio.labanalise.exceptions.QuantidadeInsuficienteException;
import com.laboratorio.labanalise.model.FrascoReagente;
import com.laboratorio.labanalise.model.Procedimento;
import com.laboratorio.labanalise.model.Reagente;
import com.laboratorio.labanalise.model.enums.StatusFrasco;
import com.laboratorio.labanalise.repositories.FrascoReagenteRepository;

import jakarta.transaction.Transactional;

@Service
public class FrascoReagenteService {

    private final FrascoReagenteRepository repository;

    public FrascoReagenteService(FrascoReagenteRepository repository) {
        this.repository = repository;
    }

    public FrascoReagente salvar(FrascoReagente frasco) {
        return repository.save(frasco);
    }

    // Todos os frascos com conteúdo na prateleira, inclusive vencidos. Usado
    // na conferência física, porque o frasco vencido continua lá até ser
    // descartado.
    public List<FrascoReagente> listarComConteudoPorReagente(Reagente reagente) {
        return repository.buscarFrascosDisponiveisOrdenadoPorValidade(
                reagente,
                StatusFrasco.CHEIO,
                StatusFrasco.EM_USO
        );
    }

    // Regra de negócio: frasco vencido não conta como estoque e não é
    // consumido em saídas nem em procedimentos.
    public List<FrascoReagente> listarUtilizaveisPorReagente(Reagente reagente) {
        return repository.buscarFrascosUtilizaveis(
                reagente,
                StatusFrasco.CHEIO,
                StatusFrasco.EM_USO,
                LocalDate.now()
        );
    }

    public double somarQuantidadeUtilizavel(Reagente reagente) {
        return listarUtilizaveisPorReagente(reagente).stream()
                .mapToDouble(FrascoReagente::getQuantidadeAtual)
                .sum();
    }

    @Transactional
    public List<FrascoReagente> descontarQuantidade(Reagente reagente, Double quantidade, Procedimento procedimento) {
        return descontarDosFrascos(listarUtilizaveisPorReagente(reagente), quantidade);
    }

    // Usado só na falta apontada pela conferência física: o que sumiu da
    // prateleira pode ter sido um frasco vencido, então ele também entra.
    @Transactional
    public List<FrascoReagente> descontarQuantidadeIncluindoVencidos(Reagente reagente, Double quantidade) {
        return descontarDosFrascos(listarComConteudoPorReagente(reagente), quantidade);
    }

    private List<FrascoReagente> descontarDosFrascos(List<FrascoReagente> frascos, Double quantidade) {

        // Confere antes de mexer nos frascos: assim a mensagem informa o
        // disponível real (depois do laço os frascos já estariam zerados).
        double totalDisponivel = frascos.stream()
                .mapToDouble(FrascoReagente::getQuantidadeAtual)
                .sum();
        if (totalDisponivel < quantidade) {
            throw new QuantidadeInsuficienteException(totalDisponivel);
        }

        double restante = quantidade;
        List<FrascoReagente> usados = new ArrayList<>();

        for (FrascoReagente frasco : frascos) {

            if (restante <= 0) {
                break;
            }

            double disponivel = frasco.getQuantidadeAtual();
            double usado = Math.min(disponivel, restante);

            frasco.setQuantidadeAtual(disponivel - usado);
            frasco.setQuantidadeMovimentada(usado);
            restante -= usado;

            frasco.setStatus(
                    frasco.getQuantidadeAtual() == 0
                    ? StatusFrasco.VAZIO
                    : StatusFrasco.EM_USO
            );

            repository.save(frasco);
            usados.add(frasco);
        }
        return usados;
    }

    public Double somarQuantidadeAtualPorReagente(Reagente reagente) {
        return repository.findByReagente(reagente)
                .stream()
                .mapToDouble(FrascoReagente::getQuantidadeAtual)
                .sum();
    }

    public List<FrascoReagente> listarTodos() {
        return repository.findAll();
    }

    public List<FrascoReagente> listarPorReagenteId(Long reagenteId) {
        return repository.findByReagenteId(reagenteId);
    }

    private static final List<StatusFrasco> STATUS_COM_ESTOQUE = List.of(StatusFrasco.CHEIO, StatusFrasco.EM_USO);

    public long contarReagentesComFrascoVencido(LocalDate hoje) {
        return repository.contarReagentesComFrascoVencido(hoje, STATUS_COM_ESTOQUE);
    }

    public long contarReagentesComFrascoProximoVencimento(LocalDate hoje, LocalDate limite) {
        return repository.contarReagentesComFrascoProximoVencimento(hoje, limite, STATUS_COM_ESTOQUE);
    }

    public void validarQuantidadeDisponivel(Reagente reagente, Double quantidade) {

        if (quantidade == null || quantidade <= 0) {
            throw new IllegalArgumentException("Quantidade inválida para validação.");
        }

        // Só frascos dentro da validade contam como disponíveis.
        double totalDisponivel = somarQuantidadeUtilizavel(reagente);

        if (totalDisponivel < quantidade) {
            throw new QuantidadeInsuficienteException(totalDisponivel);
        }
    }

    //sobrecarga
    @Transactional
    public List<FrascoReagente> descontarQuantidade(
            Reagente reagente,
            Double quantidade
    ) {
        return descontarQuantidade(reagente, quantidade, null);
    }

    public Long obterTotalDeFrascos() {
        return repository.contarFrascosDisponiveis();
    }
}

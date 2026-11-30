package com.laboratorio.labanalise.services;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.laboratorio.labanalise.exceptions.QuantidadeInsuficienteException;
import com.laboratorio.labanalise.model.FrascoReagente;
import com.laboratorio.labanalise.model.Reagente;
import com.laboratorio.labanalise.model.enums.StatusFrasco;
import com.laboratorio.labanalise.repositories.FrascoReagenteRepository;

@ExtendWith(MockitoExtension.class)
class FrascoReagenteServiceTest {

    @Mock
    private FrascoReagenteRepository repository;

    @InjectMocks
    private FrascoReagenteService service;

    private final Reagente reagente = new Reagente();
    private final LocalDate hoje = LocalDate.now();

    @Test
    void consumoUsaSoFrascosDentroDaValidadeNaOrdemFefo() {
        FrascoReagente venceAntes = frasco(1L, 30.0, hoje.plusDays(5));
        FrascoReagente venceDepois = frasco(2L, 100.0, hoje.plusDays(60));
        when(repository.buscarFrascosUtilizaveis(reagente, StatusFrasco.CHEIO, StatusFrasco.EM_USO, hoje))
                .thenReturn(List.of(venceAntes, venceDepois));

        List<FrascoReagente> usados = service.descontarQuantidade(reagente, 50.0);

        assertEquals(2, usados.size());
        assertEquals(0.0, venceAntes.getQuantidadeAtual());
        assertEquals(StatusFrasco.VAZIO, venceAntes.getStatus());
        assertEquals(80.0, venceDepois.getQuantidadeAtual());
        assertEquals(StatusFrasco.EM_USO, venceDepois.getStatus());
        // a lista com frascos vencidos nem é consultada no consumo normal
        verify(repository, never()).buscarFrascosDisponiveisOrdenadoPorValidade(any(), any(), any());
    }

    @Test
    void faltaDeEstoqueInformaODisponivelRealSemAlterarFrascos() {
        FrascoReagente unico = frasco(1L, 30.0, hoje.plusDays(5));
        when(repository.buscarFrascosUtilizaveis(eq(reagente), any(), any(), eq(hoje)))
                .thenReturn(List.of(unico));

        QuantidadeInsuficienteException erro = assertThrows(QuantidadeInsuficienteException.class,
                () -> service.descontarQuantidade(reagente, 50.0));

        assertEquals(30.0, erro.getDisponivel());
        assertEquals(30.0, unico.getQuantidadeAtual());
        verify(repository, never()).save(any());
    }

    @Test
    void validacaoDoProcedimentoNaoContaFrascoVencido() {
        // o repositório de utilizáveis já devolve só o frasco válido
        when(repository.buscarFrascosUtilizaveis(eq(reagente), any(), any(), eq(hoje)))
                .thenReturn(List.of(frasco(2L, 20.0, hoje.plusDays(10))));

        QuantidadeInsuficienteException erro = assertThrows(QuantidadeInsuficienteException.class,
                () -> service.validarQuantidadeDisponivel(reagente, 50.0));

        assertEquals(20.0, erro.getDisponivel());
    }

    @Test
    void faltaNaConferenciaPodeSairDeFrascoVencido() {
        FrascoReagente vencido = frasco(1L, 40.0, hoje.minusDays(3));
        FrascoReagente valido = frasco(2L, 100.0, hoje.plusDays(30));
        when(repository.buscarFrascosDisponiveisOrdenadoPorValidade(reagente, StatusFrasco.CHEIO, StatusFrasco.EM_USO))
                .thenReturn(List.of(vencido, valido));

        service.descontarQuantidadeIncluindoVencidos(reagente, 40.0);

        assertEquals(0.0, vencido.getQuantidadeAtual());
        assertEquals(100.0, valido.getQuantidadeAtual());
    }

    private FrascoReagente frasco(Long id, double quantidade, LocalDate validade) {
        FrascoReagente f = new FrascoReagente();
        f.setId(id);
        f.setReagente(reagente);
        f.setCapacidadeMaxima(100.0);
        f.setQuantidadeAtual(quantidade);
        f.setStatus(StatusFrasco.CHEIO);
        f.setDataValidade(validade);
        return f;
    }
}

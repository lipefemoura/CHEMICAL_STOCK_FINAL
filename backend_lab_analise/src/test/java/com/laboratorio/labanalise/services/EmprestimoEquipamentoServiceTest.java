package com.laboratorio.labanalise.services;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.lenient;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import com.laboratorio.labanalise.DTO.EmprestimoEquipamentoDTO;
import com.laboratorio.labanalise.DTO.request.DevolverItemRequestDTO;
import com.laboratorio.labanalise.DTO.request.ItemSolicitacaoEmprestimoDTO;
import com.laboratorio.labanalise.DTO.request.SolicitarEmprestimoRequestDTO;
import com.laboratorio.labanalise.model.EmprestimoEquipamento;
import com.laboratorio.labanalise.model.Equipamento;
import com.laboratorio.labanalise.model.ItemEmprestimo;
import com.laboratorio.labanalise.model.enums.StatusEquipamento;
import com.laboratorio.labanalise.repositories.EmprestimoEquipamentoRepository;
import com.laboratorio.labanalise.repositories.EquipamentoRepository;
import com.laboratorio.labanalise.repositories.ItemEmprestimoRepository;

@ExtendWith(MockitoExtension.class)
class EmprestimoEquipamentoServiceTest {

    @Mock
    private EmprestimoEquipamentoRepository emprestimoRepository;
    @Mock
    private ItemEmprestimoRepository itemRepository;
    @Mock
    private EquipamentoRepository equipamentoRepository;
    @Mock
    private EmprestimoEmailService emailService;

    @InjectMocks
    private EmprestimoEquipamentoService service;

    private final LocalDate semanaQueVem = LocalDate.now().plusDays(7);

    @BeforeEach
    void semAtrasoPorPadrao() {
        // lenient: os testes de devolução não passam por esta consulta
        lenient().when(itemRepository.existeItemAtrasadoParaMatricula(anyString(), any())).thenReturn(false);
    }

    @Test
    void registraEmprestimoComDoisEquipamentosDisponiveis() {
        when(equipamentoRepository.buscarPorIdComTrava(1L)).thenReturn(Optional.of(equipamento(1L, StatusEquipamento.ATIVO)));
        when(equipamentoRepository.buscarPorIdComTrava(2L)).thenReturn(Optional.of(equipamento(2L, StatusEquipamento.ATIVO)));
        when(itemRepository.existeItemAtivoParaEquipamento(anyLong())).thenReturn(false);
        when(emprestimoRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        EmprestimoEquipamentoDTO resultado = service.registrar(pedido(item(1L), item(2L)));

        assertEquals(2, resultado.getItens().size());
        verify(emailService).enviarConfirmacaoRetirada(any(EmprestimoEquipamento.class));
    }

    @Test
    void recusaMesmoEquipamentoRepetidoNoPedido() {
        IllegalArgumentException erro = assertThrows(IllegalArgumentException.class,
                () -> service.registrar(pedido(item(1L), item(1L))));

        assertTrue(erro.getMessage().contains("mais de uma vez"));
        verify(emprestimoRepository, never()).save(any());
        verify(emailService, never()).enviarConfirmacaoRetirada(any());
    }

    @Test
    void recusaEquipamentoQueJaEstaEmprestado() {
        when(equipamentoRepository.buscarPorIdComTrava(1L)).thenReturn(Optional.of(equipamento(1L, StatusEquipamento.ATIVO)));
        when(itemRepository.existeItemAtivoParaEquipamento(1L)).thenReturn(true);

        assertThrows(IllegalArgumentException.class, () -> service.registrar(pedido(item(1L))));
        verify(emprestimoRepository, never()).save(any());
    }

    @Test
    void recusaEquipamentoNaoLiberadoParaEmprestimo() {
        Equipamento fixo = equipamento(1L, StatusEquipamento.ATIVO);
        fixo.setEmprestavel(null); // cadastrado antes do campo existir
        when(equipamentoRepository.buscarPorIdComTrava(1L)).thenReturn(Optional.of(fixo));

        IllegalArgumentException erro = assertThrows(IllegalArgumentException.class,
                () -> service.registrar(pedido(item(1L))));

        assertTrue(erro.getMessage().contains("não está liberado"));
        verify(emprestimoRepository, never()).save(any());
    }

    @Test
    void recusaEquipamentoEmManutencao() {
        when(equipamentoRepository.buscarPorIdComTrava(1L)).thenReturn(Optional.of(equipamento(1L, StatusEquipamento.MANUTENCAO)));

        assertThrows(IllegalArgumentException.class, () -> service.registrar(pedido(item(1L))));
        verify(emprestimoRepository, never()).save(any());
    }

    @Test
    void recusaAlunoComDevolucaoAtrasada() {
        when(itemRepository.existeItemAtrasadoParaMatricula(anyString(), any())).thenReturn(true);

        assertThrows(IllegalArgumentException.class, () -> service.registrar(pedido(item(1L))));
        verify(equipamentoRepository, never()).buscarPorIdComTrava(anyLong());
    }

    @Test
    void recusaDataDeDevolucaoNoPassado() {
        ItemSolicitacaoEmprestimoDTO ontem = item(1L);
        ontem.setDataPrevistaDevolucao(LocalDate.now().minusDays(1));

        assertThrows(IllegalArgumentException.class, () -> service.registrar(pedido(ontem)));
        verify(emprestimoRepository, never()).save(any());
    }

    @Test
    void devolucaoComProblemaMandaEquipamentoParaManutencao() {
        ItemEmprestimo item = itemEmprestado(equipamento(1L, StatusEquipamento.ATIVO));
        when(itemRepository.findById(10L)).thenReturn(Optional.of(item));
        when(itemRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        DevolverItemRequestDTO dto = new DevolverItemRequestDTO();
        dto.setProblemaNaDevolucao(true);
        dto.setObservacaoDevolucao("Tela trincada");

        service.devolverItem(10L, dto);

        assertEquals(StatusEquipamento.MANUTENCAO, item.getEquipamento().getStatus());
        assertEquals(LocalDate.now(), item.getDataDevolucaoReal());
        assertTrue(item.isComAvaria());
    }

    @Test
    void devolucaoComProblemaExigeObservacao() {
        when(itemRepository.findById(10L)).thenReturn(Optional.of(itemEmprestado(equipamento(1L, StatusEquipamento.ATIVO))));

        DevolverItemRequestDTO dto = new DevolverItemRequestDTO();
        dto.setProblemaNaDevolucao(true);

        assertThrows(IllegalArgumentException.class, () -> service.devolverItem(10L, dto));
        verify(itemRepository, never()).save(any());
    }

    @Test
    void naoDevolveItemJaDevolvido() {
        ItemEmprestimo item = itemEmprestado(equipamento(1L, StatusEquipamento.ATIVO));
        item.setDataDevolucaoReal(LocalDate.now().minusDays(2));
        when(itemRepository.findById(10L)).thenReturn(Optional.of(item));

        assertThrows(IllegalArgumentException.class, () -> service.devolverItem(10L, null));
    }

    // ---------- montagem dos dados de teste ----------

    private SolicitarEmprestimoRequestDTO pedido(ItemSolicitacaoEmprestimoDTO... itens) {
        SolicitarEmprestimoRequestDTO dto = new SolicitarEmprestimoRequestDTO();
        dto.setNomeSolicitante("Aluno Teste");
        dto.setMatriculaSolicitante("20231SI0001");
        dto.setEmailSolicitante("aluno@exemplo.com");
        dto.setFinalidade("Aula prática");
        dto.setItens(List.of(itens));
        return dto;
    }

    private ItemSolicitacaoEmprestimoDTO item(Long equipamentoId) {
        ItemSolicitacaoEmprestimoDTO dto = new ItemSolicitacaoEmprestimoDTO();
        dto.setEquipamentoId(equipamentoId);
        dto.setDataPrevistaDevolucao(semanaQueVem);
        return dto;
    }

    private Equipamento equipamento(Long id, StatusEquipamento status) {
        Equipamento e = new Equipamento();
        e.setId(id);
        e.setNome("Equipamento " + id);
        e.setStatus(status);
        e.setEmprestavel(true);
        return e;
    }

    private ItemEmprestimo itemEmprestado(Equipamento equipamento) {
        ItemEmprestimo item = new ItemEmprestimo();
        item.setId(10L);
        item.setEquipamento(equipamento);
        item.setDataPrevistaDevolucao(semanaQueVem);
        return item;
    }
}

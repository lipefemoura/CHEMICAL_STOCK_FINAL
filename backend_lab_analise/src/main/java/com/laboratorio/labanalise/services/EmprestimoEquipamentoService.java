package com.laboratorio.labanalise.services;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import com.laboratorio.labanalise.DTO.EmprestimoEquipamentoDTO;
import com.laboratorio.labanalise.DTO.ItemEmprestimoDTO;
import com.laboratorio.labanalise.DTO.request.CancelarItemRequestDTO;
import com.laboratorio.labanalise.DTO.request.DevolverItemRequestDTO;
import com.laboratorio.labanalise.DTO.request.ItemSolicitacaoEmprestimoDTO;
import com.laboratorio.labanalise.DTO.request.SolicitarEmprestimoRequestDTO;
import com.laboratorio.labanalise.model.Equipamento;
import com.laboratorio.labanalise.model.EmprestimoEquipamento;
import com.laboratorio.labanalise.model.ItemEmprestimo;
import com.laboratorio.labanalise.model.enums.StatusEquipamento;
import com.laboratorio.labanalise.repositories.EmprestimoEquipamentoRepository;
import com.laboratorio.labanalise.repositories.EquipamentoRepository;
import com.laboratorio.labanalise.repositories.ItemEmprestimoRepository;

// Modelo "balcão de biblioteca": o funcionário do laboratório atende o
// aluno presencialmente e registra o empréstimo diretamente — não há
// pedido pendente nem aprovação separada. Quem registra é quem decide.
@Service
public class EmprestimoEquipamentoService {

    private static final Logger logger = LoggerFactory.getLogger(EmprestimoEquipamentoService.class);

    private final EmprestimoEquipamentoRepository emprestimoRepository;
    private final ItemEmprestimoRepository itemRepository;
    private final EquipamentoRepository equipamentoRepository;
    private final EmprestimoEmailService emailService;

    public EmprestimoEquipamentoService(EmprestimoEquipamentoRepository emprestimoRepository,
                                         ItemEmprestimoRepository itemRepository,
                                         EquipamentoRepository equipamentoRepository,
                                         EmprestimoEmailService emailService) {
        this.emprestimoRepository = emprestimoRepository;
        this.itemRepository = itemRepository;
        this.equipamentoRepository = equipamentoRepository;
        this.emailService = emailService;
    }

    // READ_COMMITTED: depois de esperar a trava do equipamento, a consulta de
    // disponibilidade precisa enxergar o empréstimo que a outra transação
    // acabou de gravar. No REPEATABLE READ (padrão do MySQL) ela continuaria
    // lendo os dados como estavam no início da transação.
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public EmprestimoEquipamentoDTO registrar(SolicitarEmprestimoRequestDTO dto) {
        if (dto.getNomeSolicitante() == null || dto.getNomeSolicitante().isBlank()) {
            throw new IllegalArgumentException("Nome do aluno/solicitante é obrigatório.");
        }
        if (dto.getMatriculaSolicitante() == null || dto.getMatriculaSolicitante().isBlank()) {
            throw new IllegalArgumentException("Matrícula do aluno/solicitante é obrigatória.");
        }
        if (dto.getEmailSolicitante() == null || dto.getEmailSolicitante().isBlank()) {
            throw new IllegalArgumentException("E-mail do aluno/solicitante é obrigatório.");
        }
        if (dto.getItens() == null || dto.getItens().isEmpty()) {
            throw new IllegalArgumentException("Selecione ao menos um equipamento.");
        }

        // Mesma regra de biblioteca: não empresta equipamento novo pra
        // quem já está com algo atrasado.
        if (itemRepository.existeItemAtrasadoParaMatricula(dto.getMatriculaSolicitante(), LocalDate.now())) {
            throw new IllegalArgumentException(
                    "Esta matrícula tem equipamento em atraso. Regularize a devolução pendente antes de um novo empréstimo.");
        }

        EmprestimoEquipamento emprestimo = new EmprestimoEquipamento();
        emprestimo.setNomeSolicitante(dto.getNomeSolicitante());
        emprestimo.setMatriculaSolicitante(dto.getMatriculaSolicitante());
        emprestimo.setEmailSolicitante(dto.getEmailSolicitante());
        emprestimo.setTelefoneContato(dto.getTelefoneContato());
        emprestimo.setFinalidade(dto.getFinalidade());
        emprestimo.setDataRegistro(LocalDateTime.now());
        emprestimo.setRegistradoPor(getUsuarioLogado());

        Set<Long> equipamentosDoPedido = new HashSet<>();
        for (ItemSolicitacaoEmprestimoDTO itemDto : dto.getItens()) {
            if (itemDto.getEquipamentoId() == null || itemDto.getDataPrevistaDevolucao() == null) {
                throw new IllegalArgumentException("Cada item precisa de equipamento e data prevista de devolução.");
            }
            if (itemDto.getDataPrevistaDevolucao().isBefore(LocalDate.now())) {
                throw new IllegalArgumentException("Data de devolução inválida.");
            }
            if (!equipamentosDoPedido.add(itemDto.getEquipamentoId())) {
                throw new IllegalArgumentException("O mesmo equipamento foi selecionado mais de uma vez no empréstimo.");
            }
        }

        // Trava os equipamentos sempre em ordem crescente de id: se dois
        // registros pedirem os mesmos equipamentos em ordem diferente, um
        // espera o outro em vez de cada um ficar com metade das travas
        // (deadlock).
        List<ItemSolicitacaoEmprestimoDTO> itensOrdenados = dto.getItens().stream()
                .sorted(Comparator.comparing(ItemSolicitacaoEmprestimoDTO::getEquipamentoId))
                .toList();

        for (ItemSolicitacaoEmprestimoDTO itemDto : itensOrdenados) {
            Equipamento equipamento = equipamentoRepository.buscarPorIdComTrava(itemDto.getEquipamentoId())
                    .orElseThrow(() -> new IllegalArgumentException("Equipamento não encontrado."));

            if (!equipamento.isEmprestavel()) {
                throw new IllegalArgumentException(
                        "O equipamento \"" + equipamento.getNome() + "\" não está liberado para empréstimo.");
            }

            if (!disponivel(equipamento)) {
                throw new IllegalArgumentException(
                        "O equipamento \"" + equipamento.getNome() + "\" não está disponível pra empréstimo no momento.");
            }

            ItemEmprestimo item = new ItemEmprestimo();
            item.setEmprestimo(emprestimo);
            item.setEquipamento(equipamento);
            item.setDataPrevistaDevolucao(itemDto.getDataPrevistaDevolucao());
            emprestimo.getItens().add(item);
        }

        EmprestimoEquipamento salvo = emprestimoRepository.save(emprestimo);
        enviarEmailAposSalvar(() -> emailService.enviarConfirmacaoRetirada(salvo), "confirmação de retirada");

        return toDTO(salvo);
    }

    public List<EmprestimoEquipamentoDTO> listarTodos() {
        return emprestimoRepository.findAll().stream()
                .map(this::toDTO)
                .toList();
    }

    public EmprestimoEquipamentoDTO buscarPorId(Long id) {
        return toDTO(buscarEntidade(id));
    }

    @Transactional
    public ItemEmprestimoDTO devolverItem(Long itemId, DevolverItemRequestDTO dto) {
        ItemEmprestimo item = itemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("Item de empréstimo não encontrado."));

        if (item.getDataDevolucaoReal() != null) {
            throw new IllegalArgumentException("Este item já foi devolvido.");
        }
        if (item.isCancelado()) {
            throw new IllegalArgumentException("Este item foi cancelado, não pode ser devolvido.");
        }

        boolean problema = dto != null && dto.isProblemaNaDevolucao();
        if (problema && (dto.getObservacaoDevolucao() == null || dto.getObservacaoDevolucao().isBlank())) {
            throw new IllegalArgumentException("Descreva o problema na observação da devolução.");
        }

        item.setDataDevolucaoReal(LocalDate.now());
        if (dto != null) {
            item.setObservacaoDevolucao(dto.getObservacaoDevolucao());
        }
        item.setComAvaria(problema);

        // Equipamento devolvido com problema não fica disponível pra
        // próximo empréstimo — vai pra manutenção até alguém reativar
        // manualmente no cadastro de equipamentos.
        if (problema) {
            Equipamento equipamento = item.getEquipamento();
            equipamento.setStatus(StatusEquipamento.MANUTENCAO);
            equipamentoRepository.save(equipamento);
        }

        return toDTO(itemRepository.save(item));
    }

    @Transactional
    public ItemEmprestimoDTO cancelarItem(Long itemId, CancelarItemRequestDTO dto) {
        ItemEmprestimo item = itemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("Item de empréstimo não encontrado."));

        if (item.getDataDevolucaoReal() != null) {
            throw new IllegalArgumentException("Este item já foi devolvido, não pode ser cancelado.");
        }
        if (item.isCancelado()) {
            throw new IllegalArgumentException("Este item já está cancelado.");
        }

        item.setCancelado(true);
        item.setMotivoCancelamento(dto != null ? dto.getMotivoCancelamento() : null);

        return toDTO(itemRepository.save(item));
    }

    // Disponível = equipamento liberado para empréstimo, ativo (não em
    // manutenção/inativo) e sem nenhum item de empréstimo em aberto.
    public boolean estaDisponivel(Long equipamentoId) {
        Equipamento equipamento = equipamentoRepository.findById(equipamentoId)
                .orElseThrow(() -> new IllegalArgumentException("Equipamento não encontrado."));
        return disponivel(equipamento);
    }

    public List<Equipamento> listarDisponiveis() {
        return equipamentoRepository.findAll().stream()
                .filter(this::disponivel)
                .toList();
    }

    private boolean disponivel(Equipamento equipamento) {
        return equipamento.isEmprestavel()
                && equipamento.getStatus() == StatusEquipamento.ATIVO
                && !itemRepository.existeItemAtivoParaEquipamento(equipamento.getId());
    }

    private EmprestimoEquipamento buscarEntidade(Long id) {
        return emprestimoRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Empréstimo não encontrado."));
    }

    private EmprestimoEquipamentoDTO toDTO(EmprestimoEquipamento e) {
        EmprestimoEquipamentoDTO dto = new EmprestimoEquipamentoDTO();
        dto.setId(e.getId());
        dto.setNomeSolicitante(e.getNomeSolicitante());
        dto.setMatriculaSolicitante(e.getMatriculaSolicitante());
        dto.setEmailSolicitante(e.getEmailSolicitante());
        dto.setTelefoneContato(e.getTelefoneContato());
        dto.setFinalidade(e.getFinalidade());
        dto.setDataRegistro(e.getDataRegistro());
        dto.setRegistradoPor(e.getRegistradoPor());
        dto.setItens(e.getItens().stream().map(this::toDTO).toList());
        return dto;
    }

    private ItemEmprestimoDTO toDTO(ItemEmprestimo item) {
        ItemEmprestimoDTO dto = new ItemEmprestimoDTO();
        dto.setId(item.getId());
        dto.setEquipamentoId(item.getEquipamento().getId());
        dto.setEquipamentoNome(item.getEquipamento().getNome());
        dto.setDataPrevistaDevolucao(item.getDataPrevistaDevolucao());
        dto.setDataDevolucaoReal(item.getDataDevolucaoReal());
        dto.setObservacaoDevolucao(item.getObservacaoDevolucao());
        dto.setComAvaria(item.isComAvaria());
        dto.setCancelado(item.isCancelado());
        dto.setMotivoCancelamento(item.getMotivoCancelamento());
        dto.setAtrasado(!item.isCancelado() && item.getDataDevolucaoReal() == null
                && item.getDataPrevistaDevolucao().isBefore(LocalDate.now()));
        return dto;
    }

    // Só envia o e-mail depois que a transação foi confirmada no banco. Se o
    // registro falhar no commit, o aluno não recebe a confirmação de um
    // empréstimo que não existe.
    private void enviarEmailAposSalvar(Runnable envio, String contexto) {
        if (!TransactionSynchronizationManager.isSynchronizationActive()) {
            enviarEmailSemFalhar(envio, contexto);
            return;
        }
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                enviarEmailSemFalhar(envio, contexto);
            }
        });
    }

    // O e-mail é uma notificação, não a ação em si. Se o envio falhar (SMTP
    // fora do ar, credencial expirada etc.), o empréstimo continua valendo;
    // só registra o erro no log.
    private void enviarEmailSemFalhar(Runnable envio, String contexto) {
        try {
            envio.run();
        } catch (Exception e) {
            logger.error("Falha ao enviar e-mail de {} para empréstimo de equipamento: {}", contexto, e.getMessage());
        }
    }

    private String getUsuarioLogado() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated()) {
            return auth.getName();
        }
        return "sistema";
    }
}

package com.laboratorio.labanalise.services;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.laboratorio.labanalise.DTO.ConferenciaResultDTO;
import com.laboratorio.labanalise.DTO.ReagenteDTO;
import com.laboratorio.labanalise.DTO.SaidaReagenteDTO;
import com.laboratorio.labanalise.DTO.request.AjustarFrascoRequestDTO;
import com.laboratorio.labanalise.exceptions.ReagenteVinculadoException;
import com.laboratorio.labanalise.mapper.ReagenteMapper;
import com.laboratorio.labanalise.model.ConferenciaEstoque;
import com.laboratorio.labanalise.model.FrascoReagente;
import com.laboratorio.labanalise.model.MovimentacaoReagente;
import com.laboratorio.labanalise.model.Reagente;
import com.laboratorio.labanalise.model.enums.MotivoAjusteEstoque;
import com.laboratorio.labanalise.model.enums.StatusFrasco;
import com.laboratorio.labanalise.model.enums.TipoMovimentacao;
import com.laboratorio.labanalise.model.enums.TipoReagente;
import com.laboratorio.labanalise.repositories.ConferenciaEstoqueRepository;
import com.laboratorio.labanalise.repositories.FrascoReagenteRepository;
import com.laboratorio.labanalise.repositories.MovimentacaoReagenteRepository;
import com.laboratorio.labanalise.repositories.ReagenteRepository;
import com.laboratorio.labanalise.repositories.ReagenteUsadoProcedimentoRepository;
import com.laboratorio.labanalise.repositories.ReagenteUsadoReservaRepository;
import com.laboratorio.labanalise.util.IncompatibilidadeQuimicaUtil;

import jakarta.transaction.Transactional;

@Service
public class ReagenteService {

    private final ReagenteRepository repository;
    private final MovimentacaoReagenteService movimentacaoReagenteService;
    private final ReagenteMapper reagenteMapper;
    private final FrascoReagenteService frascoReagenteService;

    private final FrascoReagenteRepository frascoReagenteRepository;
    private final MovimentacaoReagenteRepository movimentacaoReagenteRepository;
    private final ReagenteUsadoProcedimentoRepository reagenteUsadoProcedimentoRepository;
    private final ReagenteUsadoReservaRepository reagenteUsadoReservaRepository;
    private final ConferenciaEstoqueRepository conferenciaEstoqueRepository;

    public ReagenteService(
            ReagenteRepository repository,
            MovimentacaoReagenteService movimentacaoReagenteService,
            ReagenteMapper reagenteMapper,
            FrascoReagenteService frascoReagenteService,
            FrascoReagenteRepository frascoReagenteRepository,
            MovimentacaoReagenteRepository movimentacaoReagenteRepository,
            ReagenteUsadoProcedimentoRepository reagenteUsadoProcedimentoRepository,
            ReagenteUsadoReservaRepository reagenteUsadoReservaRepository,
            ConferenciaEstoqueRepository conferenciaEstoqueRepository
    ) {
        this.repository = repository;
        this.movimentacaoReagenteService = movimentacaoReagenteService;
        this.reagenteMapper = reagenteMapper;
        this.frascoReagenteService = frascoReagenteService;
        this.frascoReagenteRepository = frascoReagenteRepository;
        this.movimentacaoReagenteRepository = movimentacaoReagenteRepository;
        this.reagenteUsadoProcedimentoRepository = reagenteUsadoProcedimentoRepository;
        this.reagenteUsadoReservaRepository = reagenteUsadoReservaRepository;
        this.conferenciaEstoqueRepository = conferenciaEstoqueRepository;
    }

    // =========================
    // CADASTRO DE REAGENTE
    // =========================
    @Transactional
    public Reagente salvar(Reagente reagente) {

        Reagente reagenteSalvo = repository.save(reagente);

        criarFrascosIniciais(reagenteSalvo);

        return reagenteSalvo;
    }

    // =========================
    // ATUALIZAÇÃO DE REAGENTE
    // =========================
    @Transactional
    public Reagente atualizarReagente(Long id, Reagente reagenteNovo) {

        Reagente reagente = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Reagente não encontrado"));

        int frascosEntrada = reagenteNovo.getQuantidadeDeFrascos();

        if (frascosEntrada <= 0) {
            throw new IllegalArgumentException("Quantidade de frascos inválida");
        }

        // 🔹 SOMA ao estoque existente (regra de negócio correta)
        int totalFrascos = reagente.getQuantidadeDeFrascos() + frascosEntrada;
        reagente.setQuantidadeDeFrascos(totalFrascos);
        reagente.setQuantidadePorFrasco(reagenteNovo.getQuantidadePorFrasco());

        // Lote e validade do lote que está entrando NÃO são gravados no
        // reagente — só nos frascos novos (abaixo). O reagente pode ter
        // frascos de vários lotes/validades em estoque ao mesmo tempo;
        // sobrescrever esses campos aqui escondia lotes antigos ainda
        // vencidos atrás do lote mais recente.
        Reagente reagenteSalvo = repository.save(reagente);

        criarNovosFrascos(reagenteSalvo, frascosEntrada,
                reagenteNovo.getLote(), reagenteNovo.getDataValidade(), reagenteNovo.getQuantidadePorFrasco());

        double quantidadeEntrada = frascosEntrada * reagenteNovo.getQuantidadePorFrasco();
        movimentacaoReagenteService.registrarMovimentacaoDeEntrada(reagenteSalvo, quantidadeEntrada);

        return reagenteSalvo;
    }

    // =========================
    // MÉTODOS AUXILIARES
    // =========================
    private void atualizarDadosBasicos(Reagente reagente, Reagente reagenteNovo) {
        reagente.setNome(reagenteNovo.getNome());
        reagente.setDataValidade(reagenteNovo.getDataValidade());
        reagente.setQuantidadePorFrasco(reagenteNovo.getQuantidadePorFrasco());
        reagente.setQuantidadeDeFrascos(reagenteNovo.getQuantidadeDeFrascos());
        reagente.setLote(reagenteNovo.getLote());
    }

    private void criarFrascosIniciais(Reagente reagente) {
        criarNovosFrascos(reagente, reagente.getQuantidadeDeFrascos(),
                reagente.getLote(), reagente.getDataValidade(), reagente.getQuantidadePorFrasco());
    }

    // Lote/validade/volume vêm como parâmetro (não lidos do reagente) porque
    // uma reposição não deve gravar o lote que está entrando no reagente —
    // só nos frascos que estão sendo criados agora.
    private void criarNovosFrascos(Reagente reagente, int quantidade,
                                    String lote, LocalDate dataValidade, Double capacidadeFrasco) {

        for (int i = 0; i < quantidade; i++) {

            FrascoReagente frasco = new FrascoReagente();
            frasco.setReagente(reagente);
            frasco.setCapacidadeMaxima(capacidadeFrasco);
            frasco.setQuantidadeAtual(capacidadeFrasco);
            frasco.setStatus(StatusFrasco.CHEIO);
            frasco.setDataValidade(dataValidade);
            frasco.setLote(lote);
            frasco.setNumeroControlado(reagente.isControlado() ? reagente.getNumeroControlado() : null);

            frascoReagenteService.salvar(frasco);
        }
    }

    // =========================
    // CONSULTAS / DASHBOARD
    // =========================
    @Transactional
    public void remover(Long id) {
        Reagente reagente = repository.findById(id).orElse(null);
        if (reagente == null) {
            repository.deleteById(id);
            return;
        }

        List<String> vinculos = new java.util.ArrayList<>();
        long movimentacoes = movimentacaoReagenteRepository.countByReagenteId(id);
        if (movimentacoes > 0) {
            vinculos.add(movimentacoes + " movimentação(ões) de estoque");
        }
        long usosEmProcedimentos = reagenteUsadoProcedimentoRepository.countByReagenteId(id);
        if (usosEmProcedimentos > 0) {
            vinculos.add(usosEmProcedimentos + " procedimento(s)");
        }
        long usosEmReservas = reagenteUsadoReservaRepository.countByReagenteId(id);
        if (usosEmReservas > 0) {
            vinculos.add(usosEmReservas + " reserva(s) de laboratório");
        }

        if (!vinculos.isEmpty()) {
            throw new ReagenteVinculadoException(
                    "O reagente \"" + reagente.getNome() + "\" não pode ser excluído porque está vinculado a "
                            + String.join(", ", vinculos) + ".");
        }

        // Os frascos são criados junto com o reagente e não têm valor
        // fora dele, então são removidos antes para não violar a FK.
        frascoReagenteRepository.deleteAll(frascoReagenteRepository.findByReagente(reagente));
        repository.deleteById(id);
    }

    public Reagente buscarPorId(Long id) {
        return repository.findById(id).orElse(null);
    }

    public Reagente atualizarParcial(Long id, Reagente dadosAtualizados) {
        Reagente existente = repository.findById(id).orElse(null);
        if (existente == null) return null;

        if (dadosAtualizados.getNome() != null) existente.setNome(dadosAtualizados.getNome());
        if (dadosAtualizados.getMarca() != null) existente.setMarca(dadosAtualizados.getMarca());
        if (dadosAtualizados.getLote() != null) existente.setLote(dadosAtualizados.getLote());
        if (dadosAtualizados.getDataValidade() != null) existente.setDataValidade(dadosAtualizados.getDataValidade());
        if (dadosAtualizados.getLocalizacao() != null) existente.setLocalizacao(dadosAtualizados.getLocalizacao());
        if (dadosAtualizados.getQuantidadeMinima() != null) existente.setQuantidadeMinima(dadosAtualizados.getQuantidadeMinima());
        if (dadosAtualizados.getUnidadeQuantidadeMinima() != null) existente.setUnidadeQuantidadeMinima(dadosAtualizados.getUnidadeQuantidadeMinima());

        return repository.save(existente);
    }

    public List<Reagente> buscarTodos() {
        return repository.findAll();
    }

    public List<Reagente> listarReagentesVencidos() {
        return repository.reagentesVencidos();
    }

    public Integer obterTotalDeFrascos() {
        return repository.somarTodosOsFrascos();
    }

    public Map<TipoReagente, Long> contarPorTipo() {
        List<Object[]> resultados = repository.countReagentesByTipo();
        Map<TipoReagente, Long> mapa = new HashMap<>();
        for (Object[] obj : resultados) {
            mapa.put((TipoReagente) obj[0], (Long) obj[1]);
        }
        return mapa;
    }

    public long contarProximosAVencer15Dias() {
        LocalDate hoje = LocalDate.now();
        return repository.proximosAVencer15Dias(hoje, hoje.plusDays(15)).size();
    }

    public long contarVencemEm30Dias() {
        return repository.vencemEm30Dias(
                LocalDate.now().plusDays(15),
                LocalDate.now().plusDays(30)
        ).size();
    }

    public Map<String, Long> getDadosGraficoValidade() {

        Map<String, Long> resultado = new HashMap<>();
        resultado.put("vencidos", (long) repository.reagentesVencidos().size());
        resultado.put("vencemEm15Dias", contarProximosAVencer15Dias());
        resultado.put("vencemEntre15e30Dias", contarVencemEm30Dias());

        return resultado;
    }

    public long contarReagentesControlados() {
        return repository.contarReagentesControlados();
    }

    public List<ReagenteDTO> buscarPorNome(String nome) {
        return repository.findByNomeContainingIgnoreCase(nome)
                .stream()
                .map(reagenteMapper::toDTO)
                .collect(Collectors.toList());
    }

    public List<ReagenteDTO> buscarFiltrados(String nome, TipoReagente tipo,
            LocalDate dataInicio, LocalDate dataFim) {

        return repository.buscarFiltrados(nome, tipo, dataInicio, dataFim)
                .stream()
                .map(reagenteMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public void registrarSaida(Long reagenteId, SaidaReagenteDTO dto) {

        Reagente reagente = repository.findById(reagenteId)
                .orElseThrow(() -> new RuntimeException("Reagente não encontrado"));

        // 1️⃣ Desconta dos frascos (FIFO, validade, etc.)
        List<FrascoReagente> frascosUsados
                = frascoReagenteService.descontarQuantidade(reagente, dto.getQuantidade());

        //  Registra UMA movimentação por frasco
        for (FrascoReagente frasco : frascosUsados) {

            MovimentacaoReagente mov = new MovimentacaoReagente();
            mov.setTipoMovimentacao(TipoMovimentacao.SAIDA);
            mov.setReagente(reagente);
            mov.setFrasco(frasco);
            mov.setQuantidadeAlterada(frasco.getQuantidadeMovimentada());
            mov.setDataMovimentacao(LocalDateTime.now());
            //mov.setDataMovimentacao(null);
            mov.setMotivo(dto.getMotivo());

            movimentacaoReagenteService.salvar(mov);
        }
    }

    // =========================
// DTO PARA FRONT
// =========================
    public List<ReagenteDTO> buscarTodosDTO() {
        return repository.findAll()
                .stream()
                .map(reagenteMapper::toDTO)
                .toList();
    }

 public Long contarReagentesVencidos() {
    return repository.contarReagentesVencidos(LocalDate.now());
}

    // =========================
    // INCOMPATIBILIDADE DE ARMAZENAMENTO
    // =========================
    /**
     * Verifica se já existe, na mesma localização física, algum reagente
     * cadastrado com tipo quimicamente incompatível (heurística — ver
     * {@link IncompatibilidadeQuimicaUtil}). Não bloqueia o cadastro, apenas
     * retorna avisos para a tela exibir ao usuário.
     */
    public List<String> verificarIncompatibilidade(String localizacao, TipoReagente tipo, Long excluirReagenteId) {
        if (localizacao == null || localizacao.isBlank() || tipo == null) {
            return List.of();
        }

        return repository.findByLocalizacaoIgnoreCase(localizacao).stream()
                .filter(r -> excluirReagenteId == null || !r.getId().equals(excluirReagenteId))
                .filter(r -> IncompatibilidadeQuimicaUtil.saoIncompativeis(tipo, r.getTipo()))
                .map(r -> r.getNome() + " (" + r.getTipo() + ")")
                .distinct()
                .toList();
    }

    // =========================
    // CONFERÊNCIA DE ESTOQUE (contagem física x sistema)
    // =========================
    @Transactional
    public ConferenciaResultDTO registrarConferencia(Long reagenteId, Double quantidadeContada,
                                                       MotivoAjusteEstoque motivo, String observacao,
                                                       String detalheContagem) {
        Reagente reagente = repository.findById(reagenteId)
                .orElseThrow(() -> new RuntimeException("Reagente não encontrado"));

        if (quantidadeContada == null || quantidadeContada < 0) {
            throw new IllegalArgumentException("Quantidade contada inválida.");
        }

        double quantidadeSistema = frascoReagenteService.somarQuantidadeAtualPorReagente(reagente);
        double diferenca = quantidadeContada - quantidadeSistema;
        boolean divergente = diferenca != 0;

        if (divergente) {
            if (motivo == null) {
                throw new IllegalArgumentException("Motivo é obrigatório quando há divergência na conferência.");
            }
            if (motivo == MotivoAjusteEstoque.OUTRO && (observacao == null || observacao.isBlank())) {
                throw new IllegalArgumentException("Descreva o motivo em \"Observação\" ao selecionar \"Outro\".");
            }
        }

        // Registra o evento de conferência em si — sempre, mesmo sem
        // divergência, para sustentar a taxa de acurácia do painel.
        ConferenciaEstoque conferencia = new ConferenciaEstoque();
        conferencia.setReagente(reagente);
        conferencia.setQuantidadeSistema(quantidadeSistema);
        conferencia.setQuantidadeContada(quantidadeContada);
        conferencia.setDiferenca(diferenca);
        conferencia.setMotivo(divergente ? motivo : null);
        conferencia.setObservacao(observacao);
        conferencia.setDetalheContagem(detalheContagem);
        conferencia.setRegistradoPor(getUsuarioLogado());
        conferencia.setDataConferencia(LocalDateTime.now());
        conferenciaEstoqueRepository.save(conferencia);

        ConferenciaResultDTO resultado = new ConferenciaResultDTO();
        resultado.setQuantidadeSistema(quantidadeSistema);
        resultado.setQuantidadeContada(quantidadeContada);
        resultado.setDiferenca(diferenca);
        resultado.setDivergente(divergente);

        if (!divergente) {
            return resultado;
        }

        String motivoDescrito = formatarMotivo(motivo, observacao);

        if (diferenca < 0) {
            // Falta: desconta dos frascos existentes seguindo a mesma ordem
            // FEFO usada no consumo normal (vence primeiro, sai primeiro).
            // A contagem é física, então frascos vencidos também entram.
            List<FrascoReagente> frascosUsados = frascoReagenteService.descontarQuantidadeIncluindoVencidos(reagente, -diferenca);
            for (FrascoReagente frasco : frascosUsados) {
                MovimentacaoReagente mov = new MovimentacaoReagente();
                mov.setTipoMovimentacao(TipoMovimentacao.AJUSTE);
                mov.setReagente(reagente);
                mov.setFrasco(frasco);
                mov.setConferencia(conferencia);
                mov.setQuantidadeAlterada(-frasco.getQuantidadeMovimentada());
                mov.setDataMovimentacao(LocalDateTime.now());
                mov.setMotivo("Conferência de estoque — falta: " + motivoDescrito);
                movimentacaoReagenteService.salvar(mov);
            }
        } else {
            // Sobra: quantidade de origem desconhecida vira um novo frasco
            // próprio, rastreável separadamente do estoque já existente.
            FrascoReagente frascoAjuste = new FrascoReagente();
            frascoAjuste.setReagente(reagente);
            frascoAjuste.setCapacidadeMaxima(diferenca);
            frascoAjuste.setQuantidadeAtual(diferenca);
            // Cheio, não "em uso": acabou de ser encontrado intocado.
            frascoAjuste.setStatus(StatusFrasco.CHEIO);
            // Lote/validade reais são desconhecidos — herdam o valor mais
            // recente do reagente apenas como estimativa (a coluna não
            // aceita nulo), sinalizados como não confirmados para quem for
            // exibir esse frasco depois.
            frascoAjuste.setDataValidade(reagente.getDataValidade());
            frascoAjuste.setLote("Não confirmado (origem: ajuste de conferência)");
            frascoAjuste.setNumeroControlado(reagente.isControlado() ? reagente.getNumeroControlado() : null);
            frascoReagenteService.salvar(frascoAjuste);

            MovimentacaoReagente mov = new MovimentacaoReagente();
            mov.setTipoMovimentacao(TipoMovimentacao.AJUSTE);
            mov.setReagente(reagente);
            mov.setFrasco(frascoAjuste);
            mov.setConferencia(conferencia);
            mov.setQuantidadeAlterada(diferenca);
            mov.setDataMovimentacao(LocalDateTime.now());
            mov.setMotivo("Conferência de estoque — sobra: " + motivoDescrito);
            movimentacaoReagenteService.salvar(mov);
        }

        return resultado;
    }

    // Corrige motivo/observação de uma conferência já registrada. Nunca
    // toca em quantidade/diferença — isso reescreveria o que de fato
    // aconteceu no estoque. O valor original é preservado na primeira
    // edição, para manter visível o que foi corrigido.
    @Transactional
    public void editarConferencia(Long conferenciaId, MotivoAjusteEstoque novoMotivo, String novaObservacao) {
        ConferenciaEstoque conferencia = conferenciaEstoqueRepository.findById(conferenciaId)
                .orElseThrow(() -> new RuntimeException("Conferência não encontrada"));

        if (conferencia.getDiferenca() != 0 && novoMotivo == null) {
            throw new IllegalArgumentException("Motivo é obrigatório para uma conferência com divergência.");
        }
        if (novoMotivo == MotivoAjusteEstoque.OUTRO && (novaObservacao == null || novaObservacao.isBlank())) {
            throw new IllegalArgumentException("Descreva o motivo em \"Observação\" ao selecionar \"Outro\".");
        }

        if (conferencia.getEditadoEm() == null) {
            conferencia.setMotivoOriginal(conferencia.getMotivo());
            conferencia.setObservacaoOriginal(conferencia.getObservacao());
        }

        conferencia.setMotivo(novoMotivo);
        conferencia.setObservacao(novaObservacao);
        conferencia.setEditadoPor(getUsuarioLogado());
        conferencia.setEditadoEm(LocalDateTime.now());

        conferenciaEstoqueRepository.save(conferencia);
    }

    // Ajusta um frasco específico: corrige lote/validade e/ou reduz a
    // quantidade restante nele (quebra, derrame, extravio, consumo pontual
    // fora do fluxo normal). Diferente da conferência — que reconcilia o
    // reagente como um todo e deixa o FEFO escolher os frascos —, aqui é
    // quem registra o ajuste que decide qual frasco é afetado. Por isso só
    // permite reduzir (nunca aumentar: reposição tem fluxo próprio) e exige
    // motivo sempre que a quantidade for reduzida.
    @Transactional
    public FrascoReagente ajustarFrasco(Long frascoId, AjustarFrascoRequestDTO dto) {
        FrascoReagente frasco = frascoReagenteRepository.findById(frascoId)
                .orElseThrow(() -> new RuntimeException("Frasco não encontrado"));

        if (dto.getLote() != null) {
            frasco.setLote(dto.getLote());
        }
        if (dto.getDataValidade() != null) {
            frasco.setDataValidade(dto.getDataValidade());
        }

        if (dto.getQuantidadeAtual() != null) {
            double atual = frasco.getQuantidadeAtual();
            double novo = dto.getQuantidadeAtual();
            double capacidade = frasco.getCapacidadeMaxima();

            if (novo < 0) {
                throw new IllegalArgumentException("Quantidade não pode ser negativa.");
            }
            if (novo > capacidade) {
                throw new IllegalArgumentException("Quantidade não pode ultrapassar a capacidade do frasco.");
            }
            if (novo > atual) {
                throw new IllegalArgumentException(
                        "Este ajuste só permite reduzir a quantidade do frasco. Para repor estoque, use a reposição.");
            }

            double diferenca = novo - atual;
            if (diferenca != 0) {
                if (dto.getMotivo() == null) {
                    throw new IllegalArgumentException("Motivo é obrigatório para reduzir a quantidade do frasco.");
                }
                if (dto.getMotivo() == MotivoAjusteEstoque.OUTRO
                        && (dto.getObservacao() == null || dto.getObservacao().isBlank())) {
                    throw new IllegalArgumentException("Descreva o motivo em \"Observação\" ao selecionar \"Outro\".");
                }

                String motivoDescrito = formatarMotivo(dto.getMotivo(), dto.getObservacao());

                frasco.setQuantidadeAtual(novo);
                frasco.setStatus(novo <= 0 ? StatusFrasco.VAZIO
                        : novo >= capacidade ? StatusFrasco.CHEIO
                        : StatusFrasco.EM_USO);
                frasco.setObservacaoAjuste(motivoDescrito);
                frascoReagenteRepository.save(frasco);

                MovimentacaoReagente mov = new MovimentacaoReagente();
                mov.setTipoMovimentacao(TipoMovimentacao.AJUSTE);
                mov.setReagente(frasco.getReagente());
                mov.setFrasco(frasco);
                mov.setQuantidadeAlterada(diferenca);
                mov.setDataMovimentacao(LocalDateTime.now());
                mov.setMotivo("Ajuste manual de frasco — " + motivoDescrito);
                movimentacaoReagenteService.salvar(mov);

                return frasco;
            }
        }

        return frascoReagenteRepository.save(frasco);
    }

    private String formatarMotivo(MotivoAjusteEstoque motivo, String observacao) {
        String label = switch (motivo) {
            case EVAPORACAO -> "Evaporação";
            case QUEBRA -> "Quebra";
            case ERRO_PESAGEM_ANTERIOR -> "Erro de pesagem anterior";
            case EXTRAVIO -> "Extravio";
            case DERRAME -> "Derrame";
            case FRASCO_ENCONTRADO -> "Frasco encontrado";
            case OUTRO -> "Outro";
        };
        return (observacao != null && !observacao.isBlank()) ? label + " — " + observacao : label;
    }

    private String getUsuarioLogado() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated()) {
            return auth.getName();
        }
        return "sistema";
    }
}

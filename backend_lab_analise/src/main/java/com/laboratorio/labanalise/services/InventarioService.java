package com.laboratorio.labanalise.services;

import com.laboratorio.labanalise.DTO.CoberturaReagenteDTO;
import com.laboratorio.labanalise.DTO.ConferenciaDashboardDTO;
import com.laboratorio.labanalise.DTO.ConferenciaRecenteDTO;
import com.laboratorio.labanalise.DTO.InventarioItemDTO;
import com.laboratorio.labanalise.DTO.InventarioResumoDTO;
import com.laboratorio.labanalise.DTO.MotivoContagemDTO;
import com.laboratorio.labanalise.DTO.PerdaSobraReagenteDTO;
import com.laboratorio.labanalise.DTO.ReagenteDivergenciaDTO;
import com.laboratorio.labanalise.DTO.TendenciaMensalDTO;
import com.laboratorio.labanalise.DTO.TendenciasReagenteDTO;
import com.laboratorio.labanalise.model.Equipamento;
import com.laboratorio.labanalise.model.FrascoReagente;
import com.laboratorio.labanalise.model.Reagente;
import com.laboratorio.labanalise.model.enums.MotivoAjusteEstoque;
import com.laboratorio.labanalise.model.enums.StatusEquipamento;
import com.laboratorio.labanalise.model.enums.TipoQuantidadeMinima;
import com.laboratorio.labanalise.model.enums.UnidadeReagente;
import com.laboratorio.labanalise.repositories.ConferenciaEstoqueRepository;
import com.laboratorio.labanalise.repositories.EquipamentoRepository;
import com.laboratorio.labanalise.repositories.MovimentacaoReagenteRepository;
import com.laboratorio.labanalise.repositories.ReagenteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class InventarioService {

    @Autowired
    private ReagenteRepository reagenteRepository;

    @Autowired
    private EquipamentoRepository equipamentoRepository;

    @Autowired
    private MovimentacaoReagenteRepository movimentacaoReagenteRepository;

    @Autowired
    private ConferenciaEstoqueRepository conferenciaEstoqueRepository;

    @Autowired
    private FrascoReagenteService frascoReagenteService;

    private static final DateTimeFormatter FORMATO_DATA = DateTimeFormatter.ofPattern("dd-MM-yyyy");

    // -------------------------
    // Mapeamento sort DTO → entidade
    // -------------------------
    private static final Map<String, String> REAGENTE_SORT_MAP = Map.of(
            "nome",            "nome",
            "descricao",       "marca",
            "quantidade",      "quantidadeDeFrascos",
            "unidade",         "unidadeReagente",
            "informacaoExtra", "dataValidade",
            "status",          "tipo"
    );

    private static final Map<String, String> EQUIPAMENTO_SORT_MAP = Map.of(
            "nome",            "nome",
            "descricao",       "modelo",
            "informacaoExtra", "numeroSerie",
            "status",          "status"
    );

    // -------------------------
    // Listagens paginadas
    // -------------------------
    public Page<InventarioItemDTO> listarReagentes(Pageable pageable) {
        return reagenteRepository.findAll(remapSort(pageable, REAGENTE_SORT_MAP, "nome"))
                .map(this::reagenteToDTO);
    }

    public Page<InventarioItemDTO> listarEquipamentos(Pageable pageable) {
        return equipamentoRepository.findAll(remapSort(pageable, EQUIPAMENTO_SORT_MAP, "nome"))
                .map(this::equipamentoToDTO);
    }

    // Só os reagentes com estoque baixo, já prontos pra exibir — usado no
    // card de reposição da Home.
    public List<InventarioItemDTO> listarReagentesEstoqueBaixo() {
        return reagenteRepository.findAll().stream()
                .map(this::reagenteToDTO)
                .filter(dto -> Boolean.TRUE.equals(dto.getEstoqueBaixo()))
                .toList();
    }

    // Distribuição mensal de cadastro/vencimento de reagentes — usada no
    // gráfico de Tendências da Home.
    public TendenciasReagenteDTO tendencias() {
        List<TendenciaMensalDTO> cadastrados = reagenteRepository.contarCadastradosPorMes().stream()
                .map(row -> new TendenciaMensalDTO(((Number) row[0]).intValue(), ((Number) row[1]).longValue()))
                .toList();
        List<TendenciaMensalDTO> vencidos = reagenteRepository.contarVencidosPorMes().stream()
                .map(row -> new TendenciaMensalDTO(((Number) row[0]).intValue(), ((Number) row[1]).longValue()))
                .toList();
        return new TendenciasReagenteDTO(cadastrados, vencidos);
    }

    // -------------------------
    // Resumo para KPI cards
    // -------------------------
    public InventarioResumoDTO resumo() {
        LocalDate hojeDate = LocalDate.now();
        LocalDate limite30dias = hojeDate.plusDays(30);

        InventarioResumoDTO dto = new InventarioResumoDTO();

        // Reagentes
        dto.setTotalReagentes(reagenteRepository.count());
        dto.setReagentesVencidos(frascoReagenteService.contarReagentesComFrascoVencido(hojeDate));
        dto.setReagentesProximosVencimento(frascoReagenteService.contarReagentesComFrascoProximoVencimento(hojeDate, limite30dias));
        dto.setReagentesControlados(reagenteRepository.countControlados());
        dto.setReagentesEstoqueBaixo(contarReagentesEstoqueBaixo());

        // Equipamentos
        dto.setTotalEquipamentos(equipamentoRepository.count());
        dto.setEquipamentosAtivos(equipamentoRepository.countByStatus(StatusEquipamento.ATIVO));
        dto.setEquipamentosEmManutencao(equipamentoRepository.countByStatus(StatusEquipamento.MANUTENCAO));
        dto.setEquipamentosInativos(equipamentoRepository.countByStatus(StatusEquipamento.INATIVO));

        // Movimentações de reagentes por período
        LocalDateTime inicioHoje = hojeDate.atStartOfDay();
        LocalDateTime inicio7Dias = inicioHoje.minusDays(7);
        LocalDateTime inicio30Dias = inicioHoje.minusDays(30);

        dto.setMovimentacoesHoje(movimentacaoReagenteRepository.countByDataMovimentacaoAfter(inicioHoje));
        dto.setMovimentacoes7Dias(movimentacaoReagenteRepository.countByDataMovimentacaoAfter(inicio7Dias));
        dto.setMovimentacoes30Dias(movimentacaoReagenteRepository.countByDataMovimentacaoAfter(inicio30Dias));

        return dto;
    }

    // Conta reagentes com limite de reposição configurado cujo estoque real
    // (frascos ou volume, conforme configurado) já caiu para esse limite ou
    // abaixo.
    private long contarReagentesEstoqueBaixo() {
        return reagenteRepository.findAll().stream()
                .filter(r -> r.getQuantidadeMinima() != null)
                .filter(r -> {
                    List<FrascoReagente> utilizaveis = frascoReagenteService.listarUtilizaveisPorReagente(r);
                    double quantidade = utilizaveis.stream().mapToDouble(FrascoReagente::getQuantidadeAtual).sum();
                    return isEstoqueBaixo(r, utilizaveis.size(), quantidade);
                })
                .count();
    }

    // -------------------------
    // Auxiliares
    // -------------------------
    private Pageable remapSort(Pageable pageable, Map<String, String> sortMap, String defaultField) {
        Sort sort = pageable.getSort();
        if (sort.isUnsorted()) return pageable;
        Sort.Order order = sort.iterator().next();
        String entityField = sortMap.getOrDefault(order.getProperty(), defaultField);
        Sort newSort = order.isAscending()
                ? Sort.by(entityField).ascending()
                : Sort.by(entityField).descending();
        return PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), newSort);
    }

    private InventarioItemDTO reagenteToDTO(Reagente r) {
        // Frascos com conteúdo, já ordenados por validade (FEFO). A validade
        // exibida é a do primeiro frasco da prateleira, mesmo vencido, para
        // o alerta aparecer. O campo Reagente.dataValidade não serve para
        // isso: uma reposição com lote novo o sobrescreve e esconde frascos
        // antigos ainda vencidos na prateleira.
        List<FrascoReagente> comConteudo = frascoReagenteService.listarComConteudoPorReagente(r);
        LocalDate validadeMaisProxima = comConteudo.isEmpty() ? r.getDataValidade() : comConteudo.get(0).getDataValidade();

        // Estoque e estoque mínimo consideram só os frascos dentro da validade.
        List<FrascoReagente> utilizaveis = frascoReagenteService.listarUtilizaveisPorReagente(r);
        double quantidadeEmEstoque = utilizaveis.stream().mapToDouble(FrascoReagente::getQuantidadeAtual).sum();
        int frascosVencidos = comConteudo.size() - utilizaveis.size();

        String informacaoValidade = "Validade: " + validadeMaisProxima.format(FORMATO_DATA)
                + (frascosVencidos > 0 ? " (" + frascosVencidos + " frasco(s) vencido(s) fora do estoque)" : "");

        InventarioItemDTO dto = new InventarioItemDTO(
                r.getId(), r.getNome(), "REAGENTE",
                r.getMarca() + " — Lote: " + r.getLote(),
                quantidadeEmEstoque, r.getUnidadeReagente().name(),
                r.getTipo().name(), informacaoValidade);
        dto.setQuantidadeFrascos(utilizaveis.size());
        dto.setQuantidadeMinima(r.getQuantidadeMinima());
        dto.setUnidadeQuantidadeMinima(r.getUnidadeQuantidadeMinima() != null ? r.getUnidadeQuantidadeMinima().name() : null);
        dto.setEstoqueBaixo(isEstoqueBaixo(r, utilizaveis.size(), quantidadeEmEstoque));
        return dto;
    }

    // Compara o limite configurado contra frascos (contagem) ou volume/massa
    // (soma), dependendo do que r.unidadeQuantidadeMinima diz que o limite
    // representa. Nula = trata como VOLUME, por compatibilidade com os
    // poucos valores já salvos antes dessa distinção existir.
    private boolean isEstoqueBaixo(Reagente r, int quantidadeFrascosDisponiveis, double quantidadeEmEstoque) {
        if (r.getQuantidadeMinima() == null) return false;
        TipoQuantidadeMinima tipo = r.getUnidadeQuantidadeMinima() != null
                ? r.getUnidadeQuantidadeMinima() : TipoQuantidadeMinima.VOLUME;
        double valorAtual = tipo == TipoQuantidadeMinima.FRASCOS ? quantidadeFrascosDisponiveis : quantidadeEmEstoque;
        return valorAtual <= r.getQuantidadeMinima();
    }

    private InventarioItemDTO equipamentoToDTO(Equipamento e) {
        return new InventarioItemDTO(
                e.getId(), e.getNome(), "EQUIPAMENTO",
                e.getModelo() + " — " + e.getFabricante(),
                null, null, e.getStatus().name(),
                "Nº Série: " + e.getNumeroSerie());
    }

    // -------------------------
    // Painel de conferências (acurácia de estoque)
    // -------------------------
    public ConferenciaDashboardDTO dashboardConferencias() {
        ConferenciaDashboardDTO dto = new ConferenciaDashboardDTO();

        long total = conferenciaEstoqueRepository.count();
        long divergentes = conferenciaEstoqueRepository.countDivergentes();

        dto.setTotalConferencias(total);
        dto.setTotalDivergencias(divergentes);
        dto.setTaxaAcuracia(total == 0 ? 100.0 : (100.0 * (total - divergentes) / total));

        dto.setPerdasPorReagente(
                conferenciaEstoqueRepository.perdasPorReagente().stream()
                        .limit(5)
                        .map(row -> new PerdaSobraReagenteDTO((String) row[0], ((UnidadeReagente) row[1]).name(), (Double) row[2]))
                        .toList()
        );
        dto.setSobrasPorReagente(
                conferenciaEstoqueRepository.sobrasPorReagente().stream()
                        .limit(5)
                        .map(row -> new PerdaSobraReagenteDTO((String) row[0], ((UnidadeReagente) row[1]).name(), (Double) row[2]))
                        .toList()
        );

        dto.setPorMotivo(
                conferenciaEstoqueRepository.countPorMotivo().stream()
                        .map(row -> new MotivoContagemDTO((MotivoAjusteEstoque) row[0], (Long) row[1]))
                        .toList()
        );

        dto.setRankingDivergencias(
                conferenciaEstoqueRepository.rankingReagentesDivergentes().stream()
                        .limit(5)
                        .map(row -> new ReagenteDivergenciaDTO((String) row[0], (Long) row[1]))
                        .toList()
        );

        List<ConferenciaRecenteDTO> recentes = conferenciaEstoqueRepository.findTop10ByOrderByDataConferenciaDesc()
                .stream()
                .map(c -> new ConferenciaRecenteDTO(
                        c.getId(),
                        c.getReagente().getNome(),
                        c.getDiferenca(),
                        c.getReagente().getUnidadeReagente().name(),
                        c.getMotivo() != null ? c.getMotivo().name() : null,
                        c.getObservacao(),
                        c.getDetalheContagem(),
                        c.getRegistradoPor(),
                        c.getDataConferencia(),
                        c.getMotivoOriginal() != null ? c.getMotivoOriginal().name() : null,
                        c.getObservacaoOriginal(),
                        c.getEditadoPor(),
                        c.getEditadoEm()))
                .toList();
        dto.setUltimasConferencias(recentes);

        dto.setCoberturaConferencias(montarCobertura());

        return dto;
    }

    // Quais reagentes já foram conferidos, quando pela última vez, e quais
    // nunca foram — é o que orienta "o que conferir a seguir", já que o
    // resto do painel só descreve conferências que já aconteceram.
    private List<CoberturaReagenteDTO> montarCobertura() {
        Map<Long, LocalDateTime> ultimaPorReagente = conferenciaEstoqueRepository.ultimaConferenciaPorReagente().stream()
                .collect(Collectors.toMap(
                        row -> (Long) row[0],
                        row -> (LocalDateTime) row[1]
                ));

        LocalDate hoje = LocalDate.now();

        List<CoberturaReagenteDTO> cobertura = reagenteRepository.findAll().stream()
                .map(r -> {
                    LocalDateTime ultima = ultimaPorReagente.get(r.getId());
                    Long dias = ultima != null
                            ? ChronoUnit.DAYS.between(ultima.toLocalDate(), hoje)
                            : null;
                    return new CoberturaReagenteDTO(r.getNome(), r.isControlado(), ultima, dias);
                })
                .sorted(
                        Comparator.comparing(CoberturaReagenteDTO::isControlado, Comparator.reverseOrder())
                                .thenComparing(c -> c.getDiasSemConferencia() == null ? Long.MAX_VALUE : c.getDiasSemConferencia(),
                                        Comparator.reverseOrder())
                )
                .toList();

        return cobertura;
    }

}
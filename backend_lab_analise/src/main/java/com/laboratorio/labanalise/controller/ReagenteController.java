package com.laboratorio.labanalise.controller;

import java.net.URI;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import com.laboratorio.labanalise.DTO.ConferenciaResultDTO;
import com.laboratorio.labanalise.DTO.ReagenteDTO;
import com.laboratorio.labanalise.DTO.SaidaReagenteDTO;
import com.laboratorio.labanalise.DTO.request.ConferenciaRequestDTO;
import com.laboratorio.labanalise.DTO.request.EditarConferenciaRequestDTO;
import com.laboratorio.labanalise.model.Reagente;
import com.laboratorio.labanalise.model.enums.MotivoAjusteEstoque;
import com.laboratorio.labanalise.model.enums.TipoReagente;
import com.laboratorio.labanalise.model.enums.UnidadeReagente;
import com.laboratorio.labanalise.services.ReagenteService;

@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/reagente")
public class ReagenteController {

    @Autowired
    private ReagenteService service;

    @PostMapping
    public ResponseEntity<Reagente> salvar(@RequestBody Reagente reagente) {

        Reagente salvo = service.salvar(reagente);

        URI uri = ServletUriComponentsBuilder
                .fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(salvo.getId())
                .toUri();

        return ResponseEntity.created(uri).body(salvo);
    }

    @GetMapping
    public ResponseEntity<List<ReagenteDTO>> listar() {
        return ResponseEntity.ok(service.buscarTodosDTO());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Reagente> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(service.buscarPorId(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable Long id) {
        service.remover(id);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}")
    public ResponseEntity<Void> atualizar(
            @PathVariable Long id,
            @RequestBody Reagente reagente) {

        service.atualizarReagente(id, reagente);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}")
    public ResponseEntity<Reagente> atualizarParcial(
            @PathVariable Long id,
            @RequestBody Reagente reagente) {

        Reagente atualizado = service.atualizarParcial(id, reagente);
        if (atualizado == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(atualizado);
    }

    @GetMapping("/tipos")
    public ResponseEntity<TipoReagente[]> tipos() {
        return ResponseEntity.ok(TipoReagente.values());
    }

    @GetMapping("/unidades")
    public ResponseEntity<List<String>> unidades() {
        return ResponseEntity.ok(
                Arrays.stream(UnidadeReagente.values())
                        .map(Enum::name)
                        .toList()
        );
    }

    @GetMapping("/vencidos")
    public ResponseEntity<List<Reagente>> vencidos() {
        return ResponseEntity.ok(service.listarReagentesVencidos());
    }

    @GetMapping("/total-frascos")
    public ResponseEntity<Integer> totalFrascos() {
        return ResponseEntity.ok(service.obterTotalDeFrascos());
    }

    @GetMapping("/quantidade-por-tipo")
    public ResponseEntity<Map<TipoReagente, Long>> quantidadePorTipo() {
        return ResponseEntity.ok(service.contarPorTipo());
    }

    @GetMapping("/grafico-validade")
    public ResponseEntity<Map<String, Long>> graficoValidade() {
        return ResponseEntity.ok(service.getDadosGraficoValidade());
    }

    @GetMapping("/quantidade-controlados")
    public ResponseEntity<Long> controlados() {
        return ResponseEntity.ok(service.contarReagentesControlados());
    }

    @GetMapping("/buscar")
    public ResponseEntity<List<ReagenteDTO>> buscarPorNome(@RequestParam String nome) {
        return ResponseEntity.ok(service.buscarPorNome(nome));
    }

    @GetMapping("/filtro")
    public ResponseEntity<List<ReagenteDTO>> filtrar(
            @RequestParam(required = false) String nome,
            @RequestParam(required = false) TipoReagente tipo,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataInicio,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataFim) {

        return ResponseEntity.ok(
                service.buscarFiltrados(nome, tipo, dataInicio, dataFim)
        );
    }

    /**
     * Registrar saída de reagente (consumo)
     */
    @PostMapping("/{id}/saida")
    public ResponseEntity<?> registrarSaida(
            @PathVariable Long id,
            @RequestBody SaidaReagenteDTO dto
    ) {
        service.registrarSaida(id, dto);
        return ResponseEntity.ok("Saída registrada com sucesso");
    }

    @GetMapping("/vencidos/quantidade")
    public ResponseEntity<Long> quantidadeVencidos() {
        return ResponseEntity.ok(service.contarReagentesVencidos());
    }

    /**
     * Verifica, antes de salvar, se já existe reagente de tipo quimicamente
     * incompatível na mesma localização informada. Não bloqueia — só avisa.
     */
    @GetMapping("/verificar-incompatibilidade")
    public ResponseEntity<List<String>> verificarIncompatibilidade(
            @RequestParam String localizacao,
            @RequestParam TipoReagente tipo,
            @RequestParam(required = false) Long excluirId) {
        return ResponseEntity.ok(service.verificarIncompatibilidade(localizacao, tipo, excluirId));
    }

    /**
     * Registra a conferência (contagem física) de um reagente, comparando
     * com o estoque atual do sistema e registrando um ajuste se necessário.
     */
    @PostMapping("/{id}/conferencia")
    public ResponseEntity<ConferenciaResultDTO> registrarConferencia(
            @PathVariable Long id,
            @RequestBody ConferenciaRequestDTO dto) {
        return ResponseEntity.ok(
                service.registrarConferencia(id, dto.getQuantidadeContada(), dto.getMotivo(),
                        dto.getObservacao(), dto.getDetalheContagem()));
    }

    @GetMapping("/motivos-ajuste")
    public ResponseEntity<MotivoAjusteEstoque[]> motivosAjuste() {
        return ResponseEntity.ok(MotivoAjusteEstoque.values());
    }

    /**
     * Corrige motivo/observação de uma conferência já registrada. Nunca
     * altera quantidade/diferença — só o registro em si é corrigível.
     */
    @PatchMapping("/conferencia/{conferenciaId}")
    public ResponseEntity<Void> editarConferencia(
            @PathVariable Long conferenciaId,
            @RequestBody EditarConferenciaRequestDTO dto) {
        service.editarConferencia(conferenciaId, dto.getMotivo(), dto.getObservacao());
        return ResponseEntity.noContent().build();
    }
}

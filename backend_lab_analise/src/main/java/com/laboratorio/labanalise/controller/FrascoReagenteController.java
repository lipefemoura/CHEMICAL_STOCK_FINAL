package com.laboratorio.labanalise.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.laboratorio.labanalise.DTO.FrascoReagenteDTO;
import com.laboratorio.labanalise.DTO.request.AjustarFrascoRequestDTO;
import com.laboratorio.labanalise.model.FrascoReagente;
import com.laboratorio.labanalise.services.FrascoReagenteService;
import com.laboratorio.labanalise.services.MovimentacaoReagenteService;
import com.laboratorio.labanalise.services.ReagenteService;

@RestController
@RequestMapping("/frascos")
public class FrascoReagenteController {

    private final FrascoReagenteService service;
    private final MovimentacaoReagenteService movimentacaoReagenteService;
    private final ReagenteService reagenteService;

    public FrascoReagenteController(FrascoReagenteService service,
                                     MovimentacaoReagenteService movimentacaoReagenteService,
                                     ReagenteService reagenteService) {
        this.service = service;
        this.movimentacaoReagenteService = movimentacaoReagenteService;
        this.reagenteService = reagenteService;
    }

    @GetMapping
    public List<FrascoReagenteDTO> listar() {
        return service.listarTodos()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    private FrascoReagenteDTO toDTO(FrascoReagente frasco) {
        FrascoReagenteDTO dto = new FrascoReagenteDTO();
        dto.setId(frasco.getId());
        dto.setReagenteId(frasco.getReagente().getId());
        dto.setNomeReagente(frasco.getReagente().getNome());
        dto.setCapacidadeMaxima(frasco.getCapacidadeMaxima());
        dto.setQuantidadeAtual(frasco.getQuantidadeAtual());
        dto.setStatus(frasco.getStatus());
        dto.setDataValidade(frasco.getDataValidade());
        dto.setLote(frasco.getLote());
        dto.setNumeroControlado(frasco.getNumeroControlado());
        dto.setObservacaoAjuste(frasco.getObservacaoAjuste());
        return dto;
    }

    // Corrige lote/validade e/ou reduz a quantidade de um frasco específico
    // (quebra, derrame, extravio, consumo pontual) — ver ReagenteService.ajustarFrasco.
    @PatchMapping("/{id}")
    public ResponseEntity<FrascoReagenteDTO> ajustar(@PathVariable Long id,
                                                       @RequestBody AjustarFrascoRequestDTO dto) {
        FrascoReagente frasco = reagenteService.ajustarFrasco(id, dto);
        return ResponseEntity.ok(toDTO(frasco));
    }

    @GetMapping("/total")
    public ResponseEntity<Long> totalFrascosDisponiveis() {
        return ResponseEntity.ok(service.obterTotalDeFrascos());
    }

    // Frascos de um reagente específico — usado na conferência de estoque
    // pra distinguir frascos lacrados (contagem exata) de frascos em uso
    // (quantidade estimada).
    @GetMapping("/reagente/{reagenteId}")
    public List<FrascoReagenteDTO> listarPorReagente(@PathVariable Long reagenteId) {
        return service.listarPorReagenteId(reagenteId)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    // Frasco(s) que uma conferência específica criou ou alterou.
    @GetMapping("/conferencia/{conferenciaId}")
    public List<FrascoReagenteDTO> listarPorConferencia(@PathVariable Long conferenciaId) {
        return movimentacaoReagenteService.listarFrascosPorConferencia(conferenciaId)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }
}

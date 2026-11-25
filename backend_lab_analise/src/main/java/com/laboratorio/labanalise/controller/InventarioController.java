package com.laboratorio.labanalise.controller;

import com.laboratorio.labanalise.DTO.ConferenciaDashboardDTO;
import com.laboratorio.labanalise.DTO.InventarioItemDTO;
import com.laboratorio.labanalise.DTO.InventarioResumoDTO;
import com.laboratorio.labanalise.DTO.TendenciasReagenteDTO;
import com.laboratorio.labanalise.services.InventarioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/inventario")
public class InventarioController {

    @Autowired
    private InventarioService inventarioService;

    // GET /inventario/resumo
    @GetMapping("/resumo")
    public ResponseEntity<InventarioResumoDTO> resumo() {
        return ResponseEntity.ok(inventarioService.resumo());
    }

    @GetMapping("/reagentes")
    public ResponseEntity<Page<InventarioItemDTO>> listarReagentes(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "nome") String sort,
            @RequestParam(defaultValue = "asc") String direction) {
        return ResponseEntity.ok(
                inventarioService.listarReagentes(buildPageable(page, size, sort, direction)));
    }

    // GET /inventario/reagentes/estoque-baixo — usado no card da Home
    @GetMapping("/reagentes/estoque-baixo")
    public ResponseEntity<List<InventarioItemDTO>> reagentesEstoqueBaixo() {
        return ResponseEntity.ok(inventarioService.listarReagentesEstoqueBaixo());
    }

    @GetMapping("/equipamentos")
    public ResponseEntity<Page<InventarioItemDTO>> listarEquipamentos(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "nome") String sort,
            @RequestParam(defaultValue = "asc") String direction) {
        return ResponseEntity.ok(
                inventarioService.listarEquipamentos(buildPageable(page, size, sort, direction)));
    }

    // GET /inventario/tendencias — usado no gráfico de Tendências da Home
    @GetMapping("/tendencias")
    public ResponseEntity<TendenciasReagenteDTO> tendencias() {
        return ResponseEntity.ok(inventarioService.tendencias());
    }

    // GET /inventario/conferencias/resumo
    @GetMapping("/conferencias/resumo")
    public ResponseEntity<ConferenciaDashboardDTO> dashboardConferencias() {
        return ResponseEntity.ok(inventarioService.dashboardConferencias());
    }

    private Pageable buildPageable(int page, int size, String sort, String direction) {
        Sort sortObj = direction.equalsIgnoreCase("desc")
                ? Sort.by(sort).descending()
                : Sort.by(sort).ascending();
        return PageRequest.of(page, size, sortObj);
    }
}
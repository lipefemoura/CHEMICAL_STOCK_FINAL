package com.laboratorio.labanalise.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.laboratorio.labanalise.DTO.EmprestimoEquipamentoDTO;
import com.laboratorio.labanalise.DTO.ItemEmprestimoDTO;
import com.laboratorio.labanalise.DTO.request.CancelarItemRequestDTO;
import com.laboratorio.labanalise.DTO.request.DevolverItemRequestDTO;
import com.laboratorio.labanalise.DTO.request.SolicitarEmprestimoRequestDTO;
import com.laboratorio.labanalise.model.Equipamento;
import com.laboratorio.labanalise.services.EmprestimoEquipamentoService;

// Ferramenta interna de balcão. Todos os endpoints são restritos a
// administradores: empréstimo é custódia de patrimônio e a lista traz dados
// pessoais dos alunos (matrícula, e-mail e telefone).
@RestController
@RequestMapping("/emprestimos")
@PreAuthorize("hasAuthority('ROLE_ADMIN')")
public class EmprestimoEquipamentoController {

    private final EmprestimoEquipamentoService service;

    public EmprestimoEquipamentoController(EmprestimoEquipamentoService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<EmprestimoEquipamentoDTO> registrar(@RequestBody SolicitarEmprestimoRequestDTO dto) {
        return ResponseEntity.status(201).body(service.registrar(dto));
    }

    @GetMapping
    public ResponseEntity<List<EmprestimoEquipamentoDTO>> listar() {
        return ResponseEntity.ok(service.listarTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<EmprestimoEquipamentoDTO> buscarPorId(@PathVariable Long id) {
        return ResponseEntity.ok(service.buscarPorId(id));
    }

    @PatchMapping("/itens/{itemId}/devolver")
    public ResponseEntity<ItemEmprestimoDTO> devolverItem(@PathVariable Long itemId,
                                                            @RequestBody(required = false) DevolverItemRequestDTO dto) {
        return ResponseEntity.ok(service.devolverItem(itemId, dto));
    }

    @PatchMapping("/itens/{itemId}/cancelar")
    public ResponseEntity<ItemEmprestimoDTO> cancelarItem(@PathVariable Long itemId,
                                                            @RequestBody(required = false) CancelarItemRequestDTO dto) {
        return ResponseEntity.ok(service.cancelarItem(itemId, dto));
    }

    @GetMapping("/equipamento/{id}/disponivel")
    public ResponseEntity<Boolean> disponivel(@PathVariable Long id) {
        return ResponseEntity.ok(service.estaDisponivel(id));
    }

    @GetMapping("/equipamentos-disponiveis")
    public ResponseEntity<List<Equipamento>> equipamentosDisponiveis() {
        return ResponseEntity.ok(service.listarDisponiveis());
    }
}

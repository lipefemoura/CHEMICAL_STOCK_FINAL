package com.laboratorio.labanalise.services;

import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.laboratorio.labanalise.DTO.EquipamentoDTO;
import com.laboratorio.labanalise.exceptions.EquipamentoVinculadoException;
import com.laboratorio.labanalise.model.Equipamento;
import com.laboratorio.labanalise.model.MovimentacaoEquipamento;
import com.laboratorio.labanalise.model.enums.TipoMovimentacaoEquipamento;
import com.laboratorio.labanalise.repositories.EquipamentoRepository;
import com.laboratorio.labanalise.repositories.MovimentacaoEquipamentoRepository;
import com.laboratorio.labanalise.repositories.ProcedimentoRepository;
import com.laboratorio.labanalise.repositories.ReservaLaboratorioRepository;

@Service
public class EquipamentoService {

    private final EquipamentoRepository equipamentoRepository;
    private final ProcedimentoRepository procedimentoRepository;

    @Autowired
    private MovimentacaoEquipamentoRepository movimentacaoEquipamentoRepository;

    @Autowired
    private ReservaLaboratorioRepository reservaLaboratorioRepository;

    public EquipamentoService(EquipamentoRepository equipamentoRepository,
                              ProcedimentoRepository procedimentoRepository) {
        this.equipamentoRepository = equipamentoRepository;
        this.procedimentoRepository = procedimentoRepository;
    }

    @Transactional
    public EquipamentoDTO salvarEquipamento(EquipamentoDTO dto) {
        Equipamento equipamento = new Equipamento();
        equipamento.setNome(dto.getNome());
        equipamento.setFabricante(dto.getFabricante());
        equipamento.setModelo(dto.getModelo());
        equipamento.setNumeroSerie(dto.getNumeroSerie());
        equipamento.setNumeroPatrimonio(dto.getNumeroPatrimonio());
        equipamento.setDescricao(dto.getDescricao());
        equipamento.setLocalizacao(dto.getLocalizacao());
        equipamento.setStatus(dto.getStatus());
        equipamento.setEmprestavel(Boolean.TRUE.equals(dto.getEmprestavel()));

        if (dto.getProcedimentosIds() != null) {
            equipamento.setProcedimentos(
                    dto.getProcedimentosIds().stream()
                            .map(id -> procedimentoRepository.findById(id).orElse(null))
                            .filter(p -> p != null)
                            .collect(Collectors.toSet())
            );
        }

        Equipamento salvo = equipamentoRepository.save(equipamento);

        // Registra movimentação de cadastro usando criadoEm da entidade
        MovimentacaoEquipamento mov = new MovimentacaoEquipamento();
        mov.setEquipamento(salvo);
        mov.setTipo(TipoMovimentacaoEquipamento.CADASTRO);
        mov.setMotivo("Cadastro inicial do equipamento");
        mov.setRegistradoPor(getUsuarioLogado());
        // Usa criadoEm da entidade para ter a data real do cadastro
        mov.setDataMovimentacao(
                salvo.getCriadoEm() != null
                        ? LocalDateTime.ofInstant(salvo.getCriadoEm(), ZoneId.systemDefault())
                        : LocalDateTime.now()
        );
        movimentacaoEquipamentoRepository.save(mov);

        return new EquipamentoDTO(salvo);
    }

    public List<EquipamentoDTO> listarEquipamentos() {
        return equipamentoRepository.findAll().stream()
                .map(EquipamentoDTO::new)
                .collect(Collectors.toList());
    }

    public Optional<EquipamentoDTO> buscarPorId(Long id) {
        return equipamentoRepository.findById(id).map(EquipamentoDTO::new);
    }

    public void deletarEquipamento(Long id) {
        Equipamento equipamento = equipamentoRepository.findById(id).orElse(null);
        if (equipamento == null) {
            equipamentoRepository.deleteById(id);
            return;
        }

        java.util.List<String> vinculos = new java.util.ArrayList<>();
        long procedimentos = procedimentoRepository.countByEquipamentosId(id);
        if (procedimentos > 0) {
            vinculos.add(procedimentos + " procedimento(s)");
        }
        long reservas = reservaLaboratorioRepository.countByEquipamentoId(id);
        if (reservas > 0) {
            vinculos.add(reservas + " reserva(s) de laboratório");
        }

        if (!vinculos.isEmpty()) {
            throw new EquipamentoVinculadoException(
                    "O equipamento \"" + equipamento.getNome() + "\" não pode ser excluído porque está vinculado a "
                            + String.join(" e ", vinculos) + ".");
        }

        equipamentoRepository.deleteById(id);
    }

    @Transactional
    public EquipamentoDTO atualizarEquipamento(Long id, EquipamentoDTO dto) {
        Optional<Equipamento> opt = equipamentoRepository.findById(id);
        if (opt.isEmpty()) return null;

        Equipamento equipamento = opt.get();
        equipamento.setNome(dto.getNome());
        equipamento.setFabricante(dto.getFabricante());
        equipamento.setModelo(dto.getModelo());
        equipamento.setNumeroSerie(dto.getNumeroSerie());
        equipamento.setNumeroPatrimonio(dto.getNumeroPatrimonio());
        equipamento.setDescricao(dto.getDescricao());
        equipamento.setLocalizacao(dto.getLocalizacao());
        equipamento.setStatus(dto.getStatus());
        if (dto.getEmprestavel() != null) equipamento.setEmprestavel(dto.getEmprestavel());

        if (dto.getProcedimentosIds() != null) {
            equipamento.setProcedimentos(
                    dto.getProcedimentosIds().stream()
                            .map(pid -> procedimentoRepository.findById(pid).orElse(null))
                            .filter(p -> p != null)
                            .collect(Collectors.toSet())
            );
        }

        return new EquipamentoDTO(equipamentoRepository.save(equipamento));
    }

    @Transactional
    public EquipamentoDTO atualizarParcialEquipamento(Long id, EquipamentoDTO dto) {
        Optional<Equipamento> opt = equipamentoRepository.findById(id);
        if (opt.isEmpty()) return null;

        Equipamento equipamento = opt.get();
        if (dto.getNome() != null) equipamento.setNome(dto.getNome());
        if (dto.getFabricante() != null) equipamento.setFabricante(dto.getFabricante());
        if (dto.getModelo() != null) equipamento.setModelo(dto.getModelo());
        if (dto.getNumeroSerie() != null) equipamento.setNumeroSerie(dto.getNumeroSerie());
        if (dto.getNumeroPatrimonio() != null) equipamento.setNumeroPatrimonio(dto.getNumeroPatrimonio());
        if (dto.getDescricao() != null) equipamento.setDescricao(dto.getDescricao());
        if (dto.getLocalizacao() != null) equipamento.setLocalizacao(dto.getLocalizacao());
        if (dto.getStatus() != null) equipamento.setStatus(dto.getStatus());
        if (dto.getEmprestavel() != null) equipamento.setEmprestavel(dto.getEmprestavel());

        return new EquipamentoDTO(equipamentoRepository.save(equipamento));
    }

    // -------------------------
    // Auxiliar
    // -------------------------
    private String getUsuarioLogado() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.isAuthenticated()) {
            return auth.getName();
        }
        return "sistema";
    }
}
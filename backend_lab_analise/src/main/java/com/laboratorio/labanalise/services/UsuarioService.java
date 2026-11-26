package com.laboratorio.labanalise.services;

import java.io.IOException;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
import java.util.Base64;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.laboratorio.labanalise.DTO.UsuarioCreateDTO;
import com.laboratorio.labanalise.DTO.UsuarioDTO;
import com.laboratorio.labanalise.model.Usuario;
import com.laboratorio.labanalise.model.enums.StatusUsuario;
import com.laboratorio.labanalise.repositories.UsuarioRepository;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final String emailAdmin;

    public UsuarioService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder,
            EmailService emailService, @Value("${app.email.admin}") String emailAdmin) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
        this.emailAdmin = emailAdmin;
    }

    // LISTAR TODOS
    public List<UsuarioDTO> listarTodos() {
        return usuarioRepository.findAll()
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    // BUSCAR POR ID
    public Optional<UsuarioDTO> buscarPorId(Long id) {
        return usuarioRepository.findById(id).map(this::toDTO);
    }

    // BUSCAR POR EMAIL
    public Optional<Usuario> buscarPorEmail(String email) {
        return usuarioRepository.findByEmail(email);
    }

    // CRIAR USUÁRIO (status PENDENTE)
    public UsuarioDTO salvar(UsuarioCreateDTO dto) {
        Usuario usuario = new Usuario();
        usuario.setNome(dto.getNome());
        usuario.setCpf(dto.getCpf());
        usuario.setEmail(dto.getEmail());
        usuario.setCrq(dto.getCrq());
        usuario.setDataAdmissao(dto.getDataAdmissao());
        usuario.setCargo(dto.getCargo());
        usuario.setSenha(passwordEncoder.encode(dto.getSenha()));
        usuario.setStatus(StatusUsuario.PENDENTE);

        Usuario usuarioSalvo = usuarioRepository.save(usuario);

        // avisa o administrador (app.email.admin) com o link de aprovação
        emailService.enviarEmailAprovacao(emailAdmin, usuarioSalvo);

        return toDTO(usuarioSalvo);
    }

    // ATUALIZAR USUARIO
  public UsuarioDTO atualizar(Long id, UsuarioCreateDTO dto) {

    Usuario usuario = usuarioRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

    if (dto.getNome() != null && !dto.getNome().isBlank()) {
        usuario.setNome(dto.getNome());
    }
    if (dto.getEmail() != null && !dto.getEmail().isBlank()) {
        usuario.setEmail(dto.getEmail());
    }
   if (dto.getCargo() != null) {
    usuario.setCargo(dto.getCargo());
}
    if (dto.getCrq() != null && !dto.getCrq().isBlank()) {
        usuario.setCrq(dto.getCrq());
    }
    if (dto.getDataAdmissao() != null) {
        usuario.setDataAdmissao(dto.getDataAdmissao());
    }

    usuarioRepository.save(usuario);

    return converterParaDTO(usuario);
}


    // APROVAR USUÁRIO (método novo)
    public UsuarioDTO aprovarUsuario(Long id) {
        return usuarioRepository.findById(id).map(usuario -> {
            usuario.setStatus(StatusUsuario.ATIVO);
            return toDTO(usuarioRepository.save(usuario));
        }).orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
    }

    // DELETAR USUÁRIO
    public void deletar(Long id) {
        usuarioRepository.deleteById(id);
    }

    // CONVERSÃO ENTITY -> DTO
private UsuarioDTO toDTO(Usuario usuario) {
    return new UsuarioDTO(
            usuario.getId(),
            usuario.getNome(),
            usuario.getCpf(),
            usuario.getEmail(),
            usuario.getCrq(),
            usuario.getDataAdmissao(),
            usuario.getCargo(),
            usuario.getStatus(),
            usuario.getFotoPerfil() 
    );
}


    public UsuarioDTO converterParaDTO(Usuario usuario) {
        return toDTO(usuario);
    }

    public Usuario salvar(Usuario usuario) {
        return usuarioRepository.save(usuario);
    }

public void salvarFoto(Long id, MultipartFile foto) throws IOException {
    Usuario usuario = usuarioRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

    String base64 = Base64.getEncoder().encodeToString(foto.getBytes());
    usuario.setFotoPerfil(base64);

    usuarioRepository.save(usuario);
}


}

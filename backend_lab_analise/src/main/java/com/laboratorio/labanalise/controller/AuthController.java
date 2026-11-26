package com.laboratorio.labanalise.controller;

import java.util.Optional;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.laboratorio.labanalise.DTO.LoginDTO;
import com.laboratorio.labanalise.DTO.LoginResponseDTO;
import com.laboratorio.labanalise.config.JWTUtil;
import com.laboratorio.labanalise.model.Usuario;
import com.laboratorio.labanalise.model.enums.StatusUsuario;
import com.laboratorio.labanalise.services.UsuarioService;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private final UsuarioService usuarioService;
    private final PasswordEncoder passwordEncoder;

    public AuthController(UsuarioService usuarioService, PasswordEncoder passwordEncoder) {
        this.usuarioService = usuarioService;
        this.passwordEncoder = passwordEncoder;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginDTO loginDTO) {
        Optional<Usuario> userOpt = usuarioService.buscarPorEmail(loginDTO.getEmail());
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Email ou senha inválidos");
        }

        Usuario user = userOpt.get();

        if (!passwordEncoder.matches(loginDTO.getSenha(), user.getSenha())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Email ou senha inválidos");
        }

        if (user.getStatus() != StatusUsuario.ATIVO) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body("Cadastro pendente: aguarde aprovação do administrador");
        }

        // gerar token + exp
        JWTUtil.TokenInfo tokenInfo = JWTUtil.gerarToken(user);

        return ResponseEntity.ok(new LoginResponseDTO(
                user.getNome(),
                user.getEmail(),
                tokenInfo.getToken(),
                tokenInfo.getExp(),
                user.getRole().name(),
                user.getCargo().name()
        ));
    }

}

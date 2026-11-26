package com.laboratorio.labanalise;

import java.time.LocalDate;
import java.util.UUID;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.EnableAspectJAutoProxy;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.laboratorio.labanalise.model.Usuario;
import com.laboratorio.labanalise.model.enums.Cargo;
import com.laboratorio.labanalise.model.enums.Role;
import com.laboratorio.labanalise.model.enums.StatusUsuario;
import com.laboratorio.labanalise.repositories.UsuarioRepository;

@SpringBootApplication
@EnableAspectJAutoProxy
@EnableScheduling
public class LabanaliseApplication {

    private static final Logger logger = LoggerFactory.getLogger(LabanaliseApplication.class);
    private static final String EMAIL_ADMIN_INICIAL = "admin@lab.com";

    public static void main(String[] args) {
        SpringApplication.run(LabanaliseApplication.class, args);
    }

    // Cria o administrador inicial quando o banco ainda não tem nenhum. A
    // senha vem de app.admin.senha-inicial; sem ela, é gerada uma senha
    // aleatória, mostrada uma única vez no log, para ser trocada depois do
    // primeiro login.
    @Bean
    public CommandLineRunner initDatabase(UsuarioRepository usuarioRepository,
                                          PasswordEncoder passwordEncoder,
                                          @Value("${app.admin.senha-inicial:}") String senhaInicial) {
        return args -> {
            if (usuarioRepository.findByEmail(EMAIL_ADMIN_INICIAL).isPresent()) {
                return;
            }

            String senha = senhaInicial;
            if (senha.isBlank()) {
                senha = UUID.randomUUID().toString().substring(0, 12);
                logger.warn("app.admin.senha-inicial não definida. Senha gerada para {}: {}", EMAIL_ADMIN_INICIAL, senha);
            }

            Usuario admin = new Usuario();
            admin.setNome("Administrador do Sistema");
            admin.setCpf("00000000000");
            admin.setEmail(EMAIL_ADMIN_INICIAL);
            admin.setCrq("CRQ123");
            admin.setDataAdmissao(LocalDate.now());
            admin.setCargo(Cargo.PESQUISADOR);
            admin.setRole(Role.ADMIN);
            admin.setSenha(passwordEncoder.encode(senha));
            admin.setStatus(StatusUsuario.ATIVO);
            usuarioRepository.save(admin);
            logger.info("Administrador inicial criado: {}", EMAIL_ADMIN_INICIAL);
        };
    }
}

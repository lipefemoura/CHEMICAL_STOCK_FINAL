package com.laboratorio.labanalise.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;


import java.util.List;

@EnableMethodSecurity
@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http, JWTAuthenticationFilter jwtFilter) throws Exception {
        http
            .cors().and()
            .csrf().disable()
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/error").permitAll()
                .requestMatchers("/auth/**").permitAll()
                // Rotas públicas: só o que a pessoa sem conta precisa fazer.
                // Aprovar ou negar usuários e reservas exige login de
                // administrador (@PreAuthorize nos controladores).
                .requestMatchers(HttpMethod.POST, "/usuarios").permitAll() // cadastro de nova conta
                .requestMatchers(HttpMethod.POST, "/reserva-laboratorio").permitAll() // pedido de reserva
                .requestMatchers(HttpMethod.GET, "/reserva-laboratorio/naturezas-projeto").permitAll()
                // A página pública de reserva lista os equipamentos; criar,
                // alterar e excluir exige login.
                .requestMatchers(HttpMethod.GET, "/equipamentos", "/equipamentos/**").permitAll()
                .requestMatchers("/swagger-ui/**", "/v3/api-docs/**").permitAll()
                .anyRequest().authenticated()
            )
            // Sem login (ou token ausente) responde 401. O 403 fica só para
            // quem está logado mas não tem permissão, e o frontend só faz
            // logout no 401.
            .exceptionHandling(ex -> ex.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
            .addFilterBefore(jwtFilter, org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    // Única configuração de CORS do backend: vale para todas as rotas. O
    // endereço do frontend vem de app.frontend.url.
    @Bean
    public CorsFilter corsFilter(@Value("${app.frontend.url:http://localhost:3000}") String frontendUrl) {
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowCredentials(true);
        config.setAllowedOrigins(List.of(frontendUrl));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("*"));
        source.registerCorsConfiguration("/**", config);
        return new CorsFilter(source);
    }
}

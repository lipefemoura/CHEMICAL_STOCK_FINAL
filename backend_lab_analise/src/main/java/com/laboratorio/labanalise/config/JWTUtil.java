package com.laboratorio.labanalise.config;

import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

import javax.crypto.SecretKey;

import com.laboratorio.labanalise.model.Usuario;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;

public class JWTUtil {

    // Chave fixa usada apenas quando a variável de ambiente JWT_SECRET não
    // está definida (ex.: desenvolvimento local). Precisa ter pelo menos 32
    // bytes para o HS256. Em produção, defina JWT_SECRET para que a chave
    // não dependa deste valor.
    private static final String DEV_FALLBACK_SECRET =
            "lab-analise-dev-fallback-secret-key-nao-usar-em-producao-2026";

    private static final SecretKey SECRET_KEY = resolveSecretKey();
    private static final long EXPIRATION_TIME = 2_400_000; // 40 minutos

    private static SecretKey resolveSecretKey() {
        String configured = System.getenv("JWT_SECRET");
        String secret = (configured != null && !configured.isBlank())
                ? configured
                : DEV_FALLBACK_SECRET;
        return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }

    public static TokenInfo gerarToken(Usuario user) {
        long expMillis = System.currentTimeMillis() + EXPIRATION_TIME;
        Date expDate = new Date(expMillis);

        Map<String, Object> claims = new HashMap<>();
        claims.put("role", user.getRole().name());
        claims.put("cargo", user.getCargo().name());
        claims.put("nome", user.getNome());
        claims.put("id", user.getId());

        String token = Jwts.builder()
                .setClaims(claims)
                .setSubject(user.getEmail())
                .setIssuedAt(new Date())
                .setExpiration(expDate)
                .signWith(SECRET_KEY, SignatureAlgorithm.HS256)
                .compact();

        return new TokenInfo(token, expMillis);
    }

    public static SecretKey getSecretKey() {
        return SECRET_KEY;
    }

    // Classe auxiliar para carregar token + expiração
    public static class TokenInfo {
        private final String token;
        private final long exp;

        public TokenInfo(String token, long exp) {
            this.token = token;
            this.exp = exp;
        }

        public String getToken() {
            return token;
        }

        public long getExp() {
            return exp;
        }
    }
}

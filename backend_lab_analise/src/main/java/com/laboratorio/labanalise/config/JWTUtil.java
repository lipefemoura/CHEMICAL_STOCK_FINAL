package com.laboratorio.labanalise.config;

import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

import javax.crypto.SecretKey;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import com.laboratorio.labanalise.model.Usuario;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;

public class JWTUtil {

    private static final Logger logger = LoggerFactory.getLogger(JWTUtil.class);

    private static final SecretKey SECRET_KEY = resolveSecretKey();
    private static final long EXPIRATION_TIME = 2_400_000; // 40 minutos

    // A chave vem da variável de ambiente JWT_SECRET (mínimo de 32
    // caracteres para o HS256). Sem ela, gera uma chave aleatória a cada
    // inicialização: serve para desenvolvimento, mas os tokens deixam de
    // valer quando o backend reinicia. Não existe chave fixa no código
    // porque o repositório é público e qualquer pessoa poderia assinar um
    // token de administrador com ela.
    private static SecretKey resolveSecretKey() {
        String configured = System.getenv("JWT_SECRET");
        if (configured == null || configured.isBlank()) {
            logger.warn("JWT_SECRET não definida: usando chave aleatória; os logins expiram quando o backend reinicia.");
            return Keys.secretKeyFor(SignatureAlgorithm.HS256);
        }
        return Keys.hmacShaKeyFor(configured.getBytes(StandardCharsets.UTF_8));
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

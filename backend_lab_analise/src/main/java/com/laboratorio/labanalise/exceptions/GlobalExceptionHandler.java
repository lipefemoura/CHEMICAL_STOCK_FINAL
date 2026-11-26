package com.laboratorio.labanalise.exceptions;

import java.util.HashMap;
import java.util.Map;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, Object>> handleDataIntegrityError(DataIntegrityViolationException ex) {
        Map<String, Object> body = new HashMap<>();
        body.put("status", 400);
        body.put("erro", "REGISTRO_VINCULADO");
        body.put("mensagem", "Não é possível excluir: este registro está vinculado a outros dados do sistema.");
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(body);
    }

    @ExceptionHandler(ReagenteVinculadoException.class)
    public ResponseEntity<Map<String, Object>> handleReagenteVinculado(ReagenteVinculadoException ex) {
        Map<String, Object> body = new HashMap<>();
        body.put("status", 409);
        body.put("erro", "REAGENTE_VINCULADO");
        body.put("mensagem", ex.getMessage());
        return ResponseEntity.status(HttpStatus.CONFLICT).body(body);
    }

    @ExceptionHandler(ClienteVinculadoException.class)
    public ResponseEntity<Map<String, Object>> handleClienteVinculado(ClienteVinculadoException ex) {
        Map<String, Object> body = new HashMap<>();
        body.put("status", 409);
        body.put("erro", "CLIENTE_VINCULADO");
        body.put("mensagem", ex.getMessage());
        return ResponseEntity.status(HttpStatus.CONFLICT).body(body);
    }

    @ExceptionHandler(ContratoVinculadoException.class)
    public ResponseEntity<Map<String, Object>> handleContratoVinculado(ContratoVinculadoException ex) {
        Map<String, Object> body = new HashMap<>();
        body.put("status", 409);
        body.put("erro", "CONTRATO_VINCULADO");
        body.put("mensagem", ex.getMessage());
        return ResponseEntity.status(HttpStatus.CONFLICT).body(body);
    }

    @ExceptionHandler(MatrizVinculadaException.class)
    public ResponseEntity<Map<String, Object>> handleMatrizVinculada(MatrizVinculadaException ex) {
        Map<String, Object> body = new HashMap<>();
        body.put("status", 409);
        body.put("erro", "MATRIZ_VINCULADA");
        body.put("mensagem", ex.getMessage());
        return ResponseEntity.status(HttpStatus.CONFLICT).body(body);
    }

    @ExceptionHandler(AnaliseVinculadaException.class)
    public ResponseEntity<Map<String, Object>> handleAnaliseVinculada(AnaliseVinculadaException ex) {
        Map<String, Object> body = new HashMap<>();
        body.put("status", 409);
        body.put("erro", "ANALISE_VINCULADA");
        body.put("mensagem", ex.getMessage());
        return ResponseEntity.status(HttpStatus.CONFLICT).body(body);
    }

    @ExceptionHandler(AnalitoVinculadoException.class)
    public ResponseEntity<Map<String, Object>> handleAnalitoVinculado(AnalitoVinculadoException ex) {
        Map<String, Object> body = new HashMap<>();
        body.put("status", 409);
        body.put("erro", "ANALITO_VINCULADO");
        body.put("mensagem", ex.getMessage());
        return ResponseEntity.status(HttpStatus.CONFLICT).body(body);
    }

    @ExceptionHandler(ProcedimentoVinculadoException.class)
    public ResponseEntity<Map<String, Object>> handleProcedimentoVinculado(ProcedimentoVinculadoException ex) {
        Map<String, Object> body = new HashMap<>();
        body.put("status", 409);
        body.put("erro", "PROCEDIMENTO_VINCULADO");
        body.put("mensagem", ex.getMessage());
        return ResponseEntity.status(HttpStatus.CONFLICT).body(body);
    }

    @ExceptionHandler(EquipamentoVinculadoException.class)
    public ResponseEntity<Map<String, Object>> handleEquipamentoVinculado(EquipamentoVinculadoException ex) {
        Map<String, Object> body = new HashMap<>();
        body.put("status", 409);
        body.put("erro", "EQUIPAMENTO_VINCULADO");
        body.put("mensagem", ex.getMessage());
        return ResponseEntity.status(HttpStatus.CONFLICT).body(body);
    }

    @ExceptionHandler(QuantidadeInsuficienteException.class)
    public ResponseEntity<Map<String, Object>> handleQuantidadeInsuficiente(QuantidadeInsuficienteException ex) {
        Map<String, Object> body = new HashMap<>();
        body.put("status", 400);
        body.put("erro", "QUANTIDADE_INSUFICIENTE");
        body.put("mensagem", "Quantidade insuficiente em estoque. Disponível: " + ex.getDisponivel());
        return ResponseEntity.badRequest().body(body);
    }

    // Usuário logado, mas sem permissão para a ação: 403, não 500.
    // AccessDeniedException vem do @PreAuthorize; SecurityException vem do
    // AccessControlAspect (deletar*/atualizar* nos services).
    @ExceptionHandler({ AccessDeniedException.class, SecurityException.class })
    public ResponseEntity<Map<String, Object>> handleAcessoNegado(RuntimeException ex) {
        Map<String, Object> body = new HashMap<>();
        body.put("status", 403);
        body.put("erro", "ACESSO_NEGADO");
        body.put("mensagem", "Apenas administradores podem realizar esta ação.");
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(body);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, Object>> handleIllegalArgument(IllegalArgumentException ex) {
        Map<String, Object> body = new HashMap<>();
        body.put("status", 400);
        body.put("erro", "REQUISICAO_INVALIDA");
        body.put("mensagem", ex.getMessage());
        return ResponseEntity.badRequest().body(body);
    }

   @ExceptionHandler(EstoqueInsuficienteException.class)
public ResponseEntity<Map<String, Object>> handleEstoqueInsuficiente(
        EstoqueInsuficienteException ex) {

    Map<String, Object> body = new HashMap<>();
    body.put("status", 400);
    body.put("erro", "ESTOQUE_INSUFICIENTE");
    body.put("mensagem", ex.getMessage());
    body.put("detalhes", ex.getFaltas()); 
    return ResponseEntity.badRequest().body(body);
}

}

package com.laboratorio.labanalise.services;

import java.time.LocalDate;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.laboratorio.labanalise.model.ItemEmprestimo;
import com.laboratorio.labanalise.repositories.ItemEmprestimoRepository;

// Roda 1x por dia: acha itens de empréstimo vencidos e ainda não devolvidos,
// manda o alerta de atraso e marca pra não mandar de novo no dia seguinte.
@Component
public class EmprestimoAtrasoScheduler {

    private static final Logger logger = LoggerFactory.getLogger(EmprestimoAtrasoScheduler.class);

    private final ItemEmprestimoRepository itemRepository;
    private final EmprestimoEmailService emailService;

    public EmprestimoAtrasoScheduler(ItemEmprestimoRepository itemRepository, EmprestimoEmailService emailService) {
        this.itemRepository = itemRepository;
        this.emailService = emailService;
    }

    @Scheduled(cron = "0 0 8 * * *")
    @Transactional
    public void enviarAlertasDeAtraso() {
        List<ItemEmprestimo> atrasados = itemRepository.buscarAtrasadosSemAlerta(LocalDate.now());
        for (ItemEmprestimo item : atrasados) {
            try {
                emailService.enviarAtraso(item);
                // Só marca como enviado se o e-mail realmente saiu — se o
                // envio falhar (SMTP fora do ar, credencial inválida etc.),
                // o item continua elegível e tenta de novo amanhã.
                item.setAlertaAtrasoEnviado(true);
                itemRepository.save(item);
            } catch (Exception e) {
                logger.error("Falha ao enviar e-mail de atraso do item de empréstimo {}: {}", item.getId(), e.getMessage());
            }
        }
    }
}

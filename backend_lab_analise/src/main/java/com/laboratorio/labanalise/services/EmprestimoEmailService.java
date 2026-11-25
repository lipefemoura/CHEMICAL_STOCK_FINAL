package com.laboratorio.labanalise.services;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import com.laboratorio.labanalise.model.EmprestimoEquipamento;
import com.laboratorio.labanalise.model.ItemEmprestimo;

import java.time.format.DateTimeFormatter;
import java.util.stream.Collectors;

// E-mails do fluxo de empréstimo de equipamento — independente do
// EmailService existente (que é de outra feature, Reserva de Laboratório).
@Service
public class EmprestimoEmailService {

    private static final DateTimeFormatter FORMATO_DATA = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final JavaMailSender mailSender;

    public EmprestimoEmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    private String listaItens(EmprestimoEquipamento emprestimo) {
        return emprestimo.getItens().stream()
                .map(i -> "- " + i.getEquipamento().getNome() + " (devolução prevista: "
                        + i.getDataPrevistaDevolucao().format(FORMATO_DATA) + ")")
                .collect(Collectors.joining("\n"));
    }

    // Confirma pro aluno que a retirada foi registrada no balcão do
    // laboratório — enviado no momento do registro (o empréstimo já está
    // ativo, não é um pedido esperando aprovação).
    public void enviarConfirmacaoRetirada(EmprestimoEquipamento emprestimo) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(emprestimo.getEmailSolicitante());
        message.setSubject("Retirada de equipamento registrada");
        message.setText(
                "Sua retirada de equipamento foi registrada no laboratório.\n\n"
                + "Solicitante: " + emprestimo.getNomeSolicitante() + "\n"
                + "Matrícula: " + emprestimo.getMatriculaSolicitante() + "\n"
                + "Finalidade: " + (emprestimo.getFinalidade() != null ? emprestimo.getFinalidade() : "-") + "\n\n"
                + "Equipamentos retirados:\n" + listaItens(emprestimo) + "\n\n"
                + "Lembre-se da data prevista de devolução de cada equipamento."
        );
        mailSender.send(message);
    }

    // Alerta de atraso — enviado 1x por item, quando a data prevista de
    // devolução passa sem que o item tenha sido devolvido.
    public void enviarAtraso(ItemEmprestimo item) {
        EmprestimoEquipamento emprestimo = item.getEmprestimo();
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(emprestimo.getEmailSolicitante());
        message.setSubject("Devolução de equipamento em atraso");
        message.setText(
                "O prazo de devolução do equipamento abaixo já passou:\n\n"
                + "Equipamento: " + item.getEquipamento().getNome() + "\n"
                + "Devolução prevista: " + item.getDataPrevistaDevolucao().format(FORMATO_DATA) + "\n\n"
                + "Por favor, providencie a devolução o quanto antes ou entre em contato com o laboratório."
        );
        mailSender.send(message);
    }
}

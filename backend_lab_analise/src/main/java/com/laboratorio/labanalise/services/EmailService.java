package com.laboratorio.labanalise.services;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import com.laboratorio.labanalise.model.ReservaLaboratorio;
import com.laboratorio.labanalise.model.Usuario;

@Service
public class EmailService {

    private final JavaMailSender mailSender;
    private final String frontendUrl;

    public EmailService(JavaMailSender mailSender,
                        @Value("${app.frontend.url:http://localhost:3000}") String frontendUrl) {
        this.mailSender = mailSender;
        this.frontendUrl = frontendUrl;
    }

    public void enviarEmailAprovacao(String emailAdmin, Usuario usuario) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(emailAdmin);
        message.setSubject("Novo cadastro pendente");
        message.setText(
            "Um novo usuário se cadastrou:\n\n"
            + "Nome: " + usuario.getNome() + "\n"
            + "Email: " + usuario.getEmail() + "\n\n"
            + "Para aprovar ou negar, acesse: "
            + frontendUrl + "/aprovar-usuario/" + usuario.getId()
        );

        mailSender.send(message);
    }
    // Envia e-mail para o administrador quando uma nova reserva é feita
    public void enviarEmailNovaReserva(String emailAdmin, ReservaLaboratorio reserva) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(emailAdmin);
        message.setSubject("Nova Solicitação de Reserva de Equipamento");
        message.setText(
            "Uma nova solicitação de reserva foi feita:\n\n" +
            "Solicitante: " + reserva.getNomeSolicitante() + "\n" +
            "Email: " + reserva.getEmailSolicitante() + "\n" +
            "Instituição: " + reserva.getInstituicao() + "\n" +
            "Natureza do projeto: " + reserva.getNaturezaProjeto() + "\n" +
            "Orientadores: " + reserva.getOrientadores() + "\n" +
            "Equipamento: " + reserva.getEquipamento().getNome() + "\n" +
            "Data: " + reserva.getDataInicio() + " a " + reserva.getDataFim() + "\n" +
            "Horário: " + reserva.getHorarioUso() + "\n" +
            "Analise: " + reserva.getAnalise() + "\n" +
            "Amostra: " + reserva.getAmostra() + "\n" +
            "Telefone de contato: " + reserva.getTelefoneContato() + "\n\n" +
            "Para aprovar ou negar, acesse: " + frontendUrl + "/reserva-laboratorio/" + reserva.getId()
        );

        mailSender.send(message);
    }

    public void enviarEmailReservaAprovada(ReservaLaboratorio reserva) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(reserva.getEmailSolicitante());
        message.setSubject("Reserva de Utilização do Laboratório Aprovada");
        message.setText(
            "Sua solicitação de reserva foi aprovada!\n\n" +
            "Equipamento: " + reserva.getEquipamento().getNome() + "\n" +
            "Data: " + reserva.getDataInicio() + " a " + reserva.getDataFim() + "\n" +
            "Horário: " + reserva.getHorarioUso() + "\n\n" +
            "Compareça no laboratório no horário agendado."
        );

        mailSender.send(message);
    }

    public void enviarEmailReservaNegada(ReservaLaboratorio reserva) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(reserva.getEmailSolicitante());
        message.setSubject("Reserva de Utilização do Laboratório Negada");
        message.setText(
            "Sua solicitação de reserva foi negada pelo administrador.\n\n" +
            "Caso queira, entre em contato para mais informações."
        );

        mailSender.send(message);
    }
}

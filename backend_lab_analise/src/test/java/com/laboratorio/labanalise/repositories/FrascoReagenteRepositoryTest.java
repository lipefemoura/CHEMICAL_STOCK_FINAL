package com.laboratorio.labanalise.repositories;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.LocalDate;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.TestPropertySource;

import com.laboratorio.labanalise.model.FrascoReagente;
import com.laboratorio.labanalise.model.Reagente;
import com.laboratorio.labanalise.model.enums.StatusFrasco;
import com.laboratorio.labanalise.model.enums.TipoReagente;
import com.laboratorio.labanalise.model.enums.UnidadeReagente;

// Testa as consultas de frasco num banco H2 em memória (MODE=MySQL), sem
// depender do MySQL local nem do application.properties.
@DataJpaTest
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:h2:mem:frascos;MODE=MySQL;DB_CLOSE_DELAY=-1",
        "spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.H2Dialect",
        "spring.jpa.hibernate.ddl-auto=create-drop"
})
class FrascoReagenteRepositoryTest {

    // A classe principal cria o admin inicial e precisa de um PasswordEncoder,
    // que fica no SecurityConfig (fora do recorte do @DataJpaTest).
    @TestConfiguration
    static class Config {
        @Bean
        PasswordEncoder passwordEncoder() {
            return new BCryptPasswordEncoder();
        }
    }

    @Autowired
    private TestEntityManager em;

    @Autowired
    private FrascoReagenteRepository repository;

    private final LocalDate hoje = LocalDate.now();

    @Test
    void frascosUtilizaveisIgnoramVencidosEVazios() {
        Reagente reagente = em.persist(reagente());
        FrascoReagente vencido = em.persist(frasco(reagente, hoje.minusDays(1), 100.0, StatusFrasco.CHEIO));
        FrascoReagente venceHoje = em.persist(frasco(reagente, hoje, 50.0, StatusFrasco.EM_USO));
        FrascoReagente valido = em.persist(frasco(reagente, hoje.plusDays(30), 100.0, StatusFrasco.CHEIO));
        em.persist(frasco(reagente, hoje.plusDays(60), 0.0, StatusFrasco.VAZIO));
        em.flush();

        List<FrascoReagente> utilizaveis = repository.buscarFrascosUtilizaveis(
                reagente, StatusFrasco.CHEIO, StatusFrasco.EM_USO, hoje);

        // o que vence hoje ainda pode ser usado; o vencido e o vazio ficam de fora
        assertEquals(List.of(venceHoje.getId(), valido.getId()), ids(utilizaveis));

        // na conferência física o vencido continua na prateleira
        List<FrascoReagente> comConteudo = repository.buscarFrascosDisponiveisOrdenadoPorValidade(
                reagente, StatusFrasco.CHEIO, StatusFrasco.EM_USO);
        assertEquals(List.of(vencido.getId(), venceHoje.getId(), valido.getId()), ids(comConteudo));
    }

    private List<Long> ids(List<FrascoReagente> frascos) {
        return frascos.stream().map(FrascoReagente::getId).toList();
    }

    private Reagente reagente() {
        Reagente r = new Reagente();
        r.setNome("Ácido clorídrico");
        r.setMarca("Marca Teste");
        r.setLote("L-001");
        r.setControlado(false);
        r.setDataValidade(hoje.plusDays(30));
        r.setTipo(TipoReagente.values()[0]);
        r.setUnidadeReagente(UnidadeReagente.values()[0]);
        r.setQuantidadeDeFrascos(3);
        r.setQuantidadePorFrasco(100.0);
        return r;
    }

    private FrascoReagente frasco(Reagente reagente, LocalDate validade, double quantidade, StatusFrasco status) {
        FrascoReagente f = new FrascoReagente();
        f.setReagente(reagente);
        f.setCapacidadeMaxima(100.0);
        f.setQuantidadeAtual(quantidade);
        f.setStatus(status);
        f.setDataValidade(validade);
        f.setLote("L-001");
        return f;
    }
}

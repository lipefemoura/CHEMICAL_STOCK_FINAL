# LabControl (CHEMICAL_STOCK_FINAL)

Sistema web de gestão para o Laboratório de Análises Cromatográficas do IFMA
Campus Monte Castelo: reagentes e frascos, procedimentos e análises, reservas
de laboratório, inventário (estoque mínimo e conferência de estoque) e
empréstimo de equipamentos.

## Autoria

- A versão inicial do sistema foi desenvolvida por Kateriny Bispo de Deus
  (TCC, Sistemas de Informação, 2025), com contribuições de outros
  colaboradores registradas no histórico do Git.
- Os módulos de inventário (estoque mínimo e conferência de estoque) e de
  empréstimo de equipamentos, e as correções de segurança e de regras de
  negócio feitas em 2026, são de Felipe Moura de Oliveira (bolsa PIBITI/FAPEMA
  e TCC).

## Tecnologias

| Camada | Tecnologias |
|---|---|
| Backend | Java 17, Spring Boot 3.3 (Web, Data JPA, Security), JWT (jjwt), springdoc-openapi |
| Banco de dados | MySQL 8 ou MariaDB (por exemplo, o do XAMPP) |
| Frontend | React 18 (Create React App), Material UI, Axios |
| Testes | JUnit 5, Mockito e H2 (backend); Jest e Testing Library (frontend) |

## Pré-requisitos

- JDK 17 ou mais recente
- Node.js 18 ou mais recente
- MySQL ou MariaDB rodando, com o banco criado:

  ```sql
  CREATE DATABASE lab_chemical;
  ```

## Como rodar

### 1. Backend (porta 8080)

```bash
cd backend_lab_analise
cp src/main/resources/application.properties.example src/main/resources/application.properties
# edite o application.properties: senha do banco, conta SMTP e e-mail do administrador
./mvnw spring-boot:run        # no Windows: mvnw.cmd spring-boot:run
```

- As tabelas são criadas e atualizadas automaticamente na inicialização.
- Na primeira execução é criado o administrador `admin@lab.com`. A senha vem
  de `app.admin.senha-inicial`; se ela não estiver definida, uma senha
  aleatória é gerada e mostrada uma única vez no log.
- A documentação da API fica em `http://localhost:8080/swagger-ui/index.html`.

### 2. Frontend (porta 3000)

```bash
cd FrontEnd_react
cp .env.example .env          # REACT_APP_API_URL=http://localhost:8080
npm install
npm start
```

## Configuração

O `application.properties` não vai para o Git (tem senhas). Todas as chaves
estão descritas em `application.properties.example`. As principais:

| Chave | Para que serve |
|---|---|
| `spring.datasource.*` | Conexão com o banco |
| `spring.mail.*` | Conta SMTP usada para enviar e-mails (no Gmail, senha de app) |
| `app.email.admin` | Quem recebe os avisos de novo cadastro e de nova reserva |
| `app.frontend.url` | Endereço do frontend, usado no CORS e nos links dos e-mails |
| `app.admin.senha-inicial` | Senha do administrador criado na primeira execução |

A chave de assinatura dos tokens JWT vem da variável de ambiente `JWT_SECRET`
(mínimo de 32 caracteres). Sem ela, o backend gera uma chave aleatória a cada
inicialização e os usuários precisam entrar de novo depois de reiniciá-lo.

## Testes

```bash
cd backend_lab_analise && ./mvnw test     # JUnit 5 + Mockito + H2 em memória
cd FrontEnd_react && npm test             # Jest + Testing Library
```

Os testes do backend não dependem do MySQL nem do `application.properties`.

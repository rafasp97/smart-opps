# Smart Opps

**Análise inteligente de logs utilizando Inteligência Artificial.**

O Smart Opps é uma API desenvolvida com NestJS que utiliza Inteligência Artificial para analisar logs de aplicações, identificar possíveis problemas e auxiliar equipes técnicas na investigação e resolução de falhas.

A aplicação recebe logs de diferentes níveis de severidade, envia seu conteúdo para um modelo de IA através da Groq Cloud e retorna uma análise estruturada em português. Além disso, armazena os logs recebidos e suas respectivas análises em um banco de dados PostgreSQL.

## Objetivo

O objetivo do Smart Opps é facilitar a identificação e investigação de problemas em aplicações, reduzindo o tempo necessário para interpretar logs e encontrar possíveis causas de falhas.

A ferramenta pode receber logs simples ou extensos, incluindo mensagens de erro, stack traces, informações de banco de dados, requisições HTTP e outros detalhes técnicos.

## Funcionalidades

- Recebimento de logs através de uma API REST.
- Análise inteligente de logs utilizando IA.
- Identificação de possíveis causas dos problemas.
- Classificação da gravidade dos erros.
- Sugestão de ações para resolução dos problemas.
- Armazenamento dos logs e análises no PostgreSQL.
- Consulta dos logs armazenados.
- Documentação interativa da API com Swagger.

## Tecnologias utilizadas

- **Node.js** — ambiente de execução.
- **NestJS** — framework para desenvolvimento da API.
- **TypeScript** — linguagem de programação.
- **Groq Cloud** — processamento de inteligência artificial.
- **PostgreSQL** — banco de dados relacional.
- **Docker** — execução do banco de dados em container.
- **TypeORM** — mapeamento objeto-relacional.
- **Swagger** — documentação e testes da API.

## Pré-requisitos

Antes de iniciar, você precisa ter instalado:

- Node.js e npm.
- Docker Desktop.

## Instalação

### 1. Clone o repositório

```bash
git clone URL_DO_REPOSITORIO
```

Entre na pasta do projeto:

```bash
cd smart-opps
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Inicie o PostgreSQL com Docker

Execute o comando abaixo no terminal para criar e iniciar um container PostgreSQL:

**PowerShell (Windows):**

```powershell
docker run --name smart-opps-db `
  -e POSTGRES_USER=postgres `
  -e POSTGRES_PASSWORD=123456 `
  -e POSTGRES_DB=smart_opps `
  -p 5432:5432 `
  -v smart-opps-data:/var/lib/postgresql/data `
  -d postgres:17
```

Esse comando:

- Cria um container chamado `smart-opps-db`.
- Define o usuário do banco como `postgres`.
- Configura a senha do PostgreSQL.
- Cria o banco `smart_opps`.
- Disponibiliza o PostgreSQL na porta `5432`.
- Cria um volume Docker para persistir os dados.

Para verificar se o container está funcionando:

```bash
docker ps
```

Se o container já tiver sido criado anteriormente e estiver parado, utilize:

```bash
docker start smart-opps-db
```

### 4. Configure as variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto.

Adicione as seguintes variáveis:

```env
GROQ_API_KEY=sua_chave_groq
DATABASE_URL=postgresql://postgres:SUA_SENHA@localhost:5432/smart_opps
```

**Descrição das variáveis:**

| Variável | Descrição |
|---|---|
| `GROQ_API_KEY` | Chave de autenticação da Groq Cloud. |
| `DATABASE_URL` | String de conexão com o PostgreSQL. |

Para obter sua chave da Groq, acesse:

https://console.groq.com/keys

### 5. Execute a aplicação

Com o PostgreSQL iniciado e as variáveis configuradas, execute:

```bash
npm run start:dev
```

A aplicação será iniciada em:

```text
http://localhost:3000
```

## Documentação da API

O Smart Opps utiliza Swagger para disponibilizar uma documentação interativa dos endpoints.

Após iniciar a aplicação, acesse:

http://localhost:3000/swagger

Por meio do Swagger, é possível visualizar e testar as operações disponíveis na API.

## Endpoints

### POST /logs

Recebe um log, realiza sua análise utilizando IA e armazena o resultado no PostgreSQL.

**Exemplo de requisição:**

```json
{
  "level": "ERROR",
  "environment": "production",
  "app": "payment-api",
  "value": "ERROR: Connection refused to PostgreSQL. Failed to establish database connection after 5 retries."
}
```

**Campos:**

| Campo | Descrição |
|---|---|
| `level` | Nível de severidade do log. |
| `environment` | Ambiente em que ocorreu o evento. |
| `app` | Aplicação que gerou o log. |
| `value` | Conteúdo completo do log, incluindo stack traces. |

**Análise esperada:**

A IA retorna informações como:

- Resumo do problema.
- Possível causa.
- Gravidade.
- Ações recomendadas.

### GET /logs

Retorna os logs armazenados no banco de dados.

### GET /logs/:id

Busca um log específico pelo seu identificador.

## Banco de dados

O PostgreSQL é utilizado para armazenar os dados recebidos e as análises realizadas pela Inteligência Artificial.

Cada registro contém:

- Identificador único.
- Nível do log.
- Ambiente.
- Aplicação de origem.
- Conteúdo original do log.
- Resultado da análise da IA.
- Data de criação.

## Estrutura do projeto

```text
smart-opps/
├── src/
│   ├── dto/
│   │   └── log.dto.ts
│   ├── entities/
│   │   └── log.entity.ts
│   ├── app.controller.ts
│   ├── app.module.ts
│   ├── app.repository.ts
│   ├── app.service.ts
│   └── main.ts
├── .env
├── .gitignore
├── package.json
└── README.md
```

## Executando em ambiente de desenvolvimento

Inicie o NestJS em um terminal, com PostgreSQL e as variáveis de ambiente configuradas:

```bash
npm run start:dev
```

Instale as dependências do front uma vez e inicie o Vite em outro terminal:

```bash
npm install --prefix frontend
npm run frontend:dev
```

O front ficará disponível em `http://localhost:5173`. Durante o desenvolvimento, o Vite encaminha as chamadas `/api` para `http://localhost:3000`, então a API e suas credenciais Groq/PostgreSQL continuam necessárias para analisar e persistir logs.

Para compilar a interface:

```bash
npm run frontend:build
```

Em outro ambiente, defina `VITE_API_BASE_URL` no build do front com a URL da API. O proxy `/api` é usado apenas pelo servidor de desenvolvimento do Vite.

### Popular com dados de demonstração

Com o PostgreSQL, a API e a chave Groq ativos, execute no PowerShell:

```powershell
.\scripts\seed-demo-logs.ps1
```

O script envia 24 logs variados pelo endpoint `POST /logs`. Cada chamada solicita uma análise real à Groq e cria um registro no banco; executar novamente adiciona cópias. Ao terminar, atualize o dashboard para carregar o histórico.

---

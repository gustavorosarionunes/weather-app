<div align="center">

# 🌤️ Weather App

**Aplicação full stack de previsão do tempo — TypeScript de ponta a ponta**

Busca de cidades, clima em tempo real, gráficos horários, autenticação com JWT e favoritos por usuário.

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
[![Express](https://img.shields.io/badge/Express-4-black?logo=express)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38B2AC?logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](#-licença)

</div>

---

## 📋 Sumário

- [Sobre o projeto](#-sobre-o-projeto)
- [Funcionalidades](#-funcionalidades)
- [Stack](#-stack)
- [Arquitetura](#-arquitetura)
- [Como rodar](#-como-rodar)
- [Variáveis de ambiente](#-variáveis-de-ambiente)
- [Scripts disponíveis](#-scripts-disponíveis)
- [Estrutura de pastas](#-estrutura-de-pastas)
- [Endpoints da API](#-endpoints-da-api)
- [Testes](#-testes)
- [Decisões técnicas](#-decisões-técnicas)
- [Roadmap](#-roadmap)
- [Licença](#-licença)

---

## 🎯 Sobre o projeto

Um app de previsão do tempo construído como projeto full stack de portfólio, com atenção a boas práticas do mundo real: tipos compartilhados entre front e back, cache, autenticação segura, tratamento de erros consistente e testes automatizados.

Os dados de clima vêm da API pública e gratuita da **[Open-Meteo](https://open-meteo.com/)**, sem necessidade de chave de API.

## ✨ Funcionalidades

| | |
|---|---|
| 🔍 | Busca de cidade com sugestões em tempo real (debounce) |
| 🌡️ | Clima atual: temperatura, sensação térmica, umidade e vento |
| 📈 | Gráfico das próximas 24 horas |
| 📅 | Previsão para os próximos 7 dias |
| 🔐 | Cadastro e login com JWT em cookie httpOnly |
| ⭐ | Favoritar cidades e acessá-las rapidamente |
| 🕘 | Histórico de buscas registrado automaticamente por usuário |
| 🎯 | Latitude/longitude na consulta evitam pegar a cidade errada quando o nome se repete |
| ⚡ | Cache de 10 minutos por cidade no back-end |
| 💀 | Estados de carregamento (skeleton) e erro com nova tentativa |

## 🛠️ Stack

**Front-end**
- [Next.js 14](https://nextjs.org/) (App Router) + TypeScript
- [Tailwind CSS](https://tailwindcss.com/)
- [TanStack Query](https://tanstack.com/query) para cache e estado de requisições
- [Recharts](https://recharts.org/) para os gráficos

**Back-end**
- [Node.js](https://nodejs.org/) + [Express](https://expressjs.com/) + TypeScript
- [Prisma ORM](https://www.prisma.io/) com **SQLite** no desenvolvimento (troca simples para **PostgreSQL** em produção)
- **JWT** em cookie `httpOnly` para autenticação
- **Zod** para validação de entrada
- **Vitest** + **Supertest** para testes

**Infra**
- Monorepo com **pnpm workspaces**
- `docker-compose.yml` com PostgreSQL, pronto para produção

## 🏗️ Arquitetura

```mermaid
flowchart LR
    subgraph Cliente
        A[Next.js<br/>localhost:3000]
    end
    subgraph Servidor
        B[Express API<br/>localhost:3333]
        C[(SQLite / PostgreSQL)]
    end
    D[[Open-Meteo API]]

    A -- fetch + cookie httpOnly --> B
    B -- Prisma --> C
    B -- clima e geocoding --> D
```

O pacote `packages/shared` centraliza os **schemas Zod** e os **tipos TypeScript** usados tanto pela API quanto pelo front, garantindo que os dois lados falem o mesmo idioma.

## 🚀 Como rodar

### Pré-requisitos
- [Node.js](https://nodejs.org/) 20 ou superior
- [pnpm](https://pnpm.io/) (`npm install -g pnpm`)

### Passo a passo

```bash
# 1. Instale as dependências de todo o monorepo
pnpm install

# 2. Configure as variáveis de ambiente da API
cp apps/api/.env.example apps/api/.env

# 3. Crie as tabelas do banco (SQLite local)
pnpm --filter @weather/api db:migrate

# 4. Suba a API (terminal 1)
pnpm dev:api

# 5. Suba o front-end (terminal 2)
pnpm dev:web
```

Abra **http://localhost:3000** 🎉

> 💡 Quer usar PostgreSQL? Suba o banco com `docker compose up -d`, troque o `provider` em `apps/api/prisma/schema.prisma` para `"postgresql"` e ajuste a `DATABASE_URL` no `.env`.

## 🔑 Variáveis de ambiente

**`apps/api/.env`**

| Variável | Descrição | Padrão |
|---|---|---|
| `PORT` | Porta da API | `3333` |
| `CORS_ORIGIN` | Origem permitida pelo CORS | `http://localhost:3000` |
| `WEATHER_CACHE_TTL_SECONDS` | Tempo de cache do clima, em segundos | `600` |
| `DATABASE_URL` | String de conexão do Prisma | `file:./dev.db` |
| `JWT_SECRET` | Segredo para assinar os tokens (mín. 32 caracteres) | — |
| `JWT_EXPIRES_IN_DAYS` | Validade do login, em dias | `7` |

Gere um segredo forte com:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

**`apps/web/.env.local`** *(opcional)*

| Variável | Descrição | Padrão |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | URL da API | `http://localhost:3333` |

## 📜 Scripts disponíveis

Na raiz do monorepo:

| Comando | O que faz |
|---|---|
| `pnpm dev:api` | Sobe a API em modo desenvolvimento |
| `pnpm dev:web` | Sobe o front-end em modo desenvolvimento |
| `pnpm test` | Roda os testes de todos os pacotes |
| `pnpm typecheck` | Checa os tipos de todos os pacotes |
| `pnpm --filter @weather/api db:migrate` | Cria/atualiza as tabelas do banco |
| `pnpm --filter @weather/api db:generate` | Regenera o client do Prisma |
| `pnpm --filter @weather/web build` | Build de produção do front-end |

## 📁 Estrutura de pastas

```
weather-app/
├── apps/
│   ├── api/                    # API Express
│   │   ├── prisma/
│   │   │   ├── schema.prisma   # modelos: User, Favorite, SearchHistory
│   │   │   └── migrations/
│   │   ├── src/
│   │   │   ├── modules/        # auth, weather, favorites, history
│   │   │   ├── middlewares/    # autenticação, tratamento de erros
│   │   │   └── lib/            # cache, jwt, prisma client, provider de clima
│   │   └── tests/
│   └── web/                    # Next.js
│       └── src/
│           ├── app/            # rotas (/, /login, /register)
│           ├── components/     # UI (busca, clima, gráfico, favoritos...)
│           ├── contexts/       # AuthContext
│           ├── hooks/
│           └── lib/            # cliente da API
├── packages/
│   └── shared/                 # schemas Zod e tipos compartilhados
└── docker-compose.yml          # PostgreSQL, para produção
```

## 🔌 Endpoints da API

| Método | Rota | Auth? | Descrição |
|---|---|:---:|---|
| `GET` | `/health` | — | Health check |
| `GET` | `/weather?city=` | — | Clima atual + previsão (com cache) |
| `GET` | `/weather/geocode?q=` | — | Busca de cidades |
| `POST` | `/auth/register` | — | Cria conta |
| `POST` | `/auth/login` | — | Login, define cookie JWT |
| `POST` | `/auth/logout` | — | Encerra a sessão |
| `GET` | `/auth/me` | ✅ | Dados do usuário logado |
| `GET` | `/favorites` | ✅ | Lista favoritos |
| `POST` | `/favorites` | ✅ | Adiciona favorito |
| `DELETE` | `/favorites/:id` | ✅ | Remove favorito |
| `GET` | `/history` | ✅ | Últimas buscas do usuário |

## 🧪 Testes

```bash
pnpm test        # Vitest + Supertest
pnpm typecheck   # tsc --noEmit em todos os pacotes
```

Cobrem cache com TTL, geração/validação de JWT, validação de entrada (Zod) e proteção das rotas autenticadas.

## 🧠 Decisões técnicas

- **Cache com TTL (10 min):** o clima muda devagar, então cachear reduz chamadas ao provedor externo e a latência percebida.
- **SQLite no desenvolvimento, PostgreSQL em produção:** zero configuração para rodar localmente, mesma API do Prisma nos dois ambientes.
- **JWT em cookie `httpOnly`:** o token não fica acessível via JavaScript no navegador, o que reduz a superfície de ataque a XSS.
- **Comparação de senha em tempo constante:** um login com e-mail inexistente ainda compara contra um hash "falso", para não revelar quais e-mails têm conta pelo tempo de resposta.
- **Latitude/longitude na consulta de clima:** ao clicar numa sugestão, o front envia as coordenadas exatas, evitando ambiguidade quando duas cidades têm o mesmo nome (ex.: "Santa Cruz").
- **Pacote `shared`:** o contrato de dados entre API e front vive em um único lugar, eliminando duplicação de tipos.

## 🗺️ Roadmap

- [ ] Deploy (Vercel para o front, Render/Railway para a API)
- [ ] Docker Compose único para subir tudo com um comando
- [ ] CI com GitHub Actions (lint, testes e build a cada push)
- [ ] Tela de histórico de buscas no front-end
- [ ] Tema claro/escuro

## 📄 Licença

Distribuído sob a licença MIT. Sinta-se livre para usar este projeto como base para o seu próprio portfólio.

---

<div align="center">

Feito com TypeScript, café e algumas idas ao Stack Overflow ☕

</div>

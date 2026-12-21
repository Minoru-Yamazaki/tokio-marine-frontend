# Agendamento de Transferências — Frontend

Aplicação frontend do sistema de agendamento de transferências financeiras,
construída com Vue 3, Quasar 2, TypeScript e Vite (Quasar CLI).

Funcionalidades:

- Extrato de agendamentos com paginação server-side (`GET /api/transfers`).
- Agendamento de novas transferências (`POST /api/transfers`).
- Detalhes de um agendamento pelo identificador (`GET /api/transfers/{id}`).

As regras de negócio, o cálculo de taxas e a persistência permanecem no
backend. O frontend apenas apresenta dados, valida entradas para experiência
do usuário e consome a API.

## Configuração

A URL base da API é definida pela variável de ambiente `VITE_API_BASE_URL`,
lida dos arquivos `.env` do Quasar CLI. Copie `.env.example` para `.env` e
ajuste o valor conforme o ambiente:

```env
VITE_API_BASE_URL=http://localhost:8080
```

## Comandos

```bash
npm install        # instala dependências
npm run dev        # servidor de desenvolvimento (Quasar CLI)
npm run build      # build de produção
npm run test        # executa a suíte de testes (Vitest)
npm run test:watch  # testes em modo observação
npm run typecheck   # verificação de tipos (vue-tsc, strict)
npm run lint        # análise estática (ESLint + Vue + TypeScript)
npm run format      # formatação com Prettier
npm run format:check # verificação de formatação
```

## Estrutura

```text
src/
├── boot/axios.ts                    # registro do cliente HTTP centralizado
├── components/shared/               # AppLoading, AppError, AppEmptyState
├── layouts/MainLayout.vue           # layout principal e navegação
├── modules/shared/http/             # instância Axios e tratamento de erros
├── modules/transfers/
│   ├── api/                         # serviço da API de transferências
│   ├── components/                  # TransferForm, TransferTable, TransferSummary
│   ├── composables/                 # useTransferForm, useTransferList, useTransferDetails
│   ├── types/                       # contratos TypeScript da API
│   ├── utils/                       # formatadores de moeda e datas
│   └── validators/                  # validações do formulário
├── pages/transfers/                 # páginas de extrato, criação e detalhes
└── router/                          # rotas em modo hash
```

Rotas:

| Caminho          | Página                  |
| ---------------- | ----------------------- |
| `/`              | Extrato de agendamentos |
| `/transfers/new` | Novo agendamento        |
| `/transfers/:id` | Detalhes do agendamento |
| Demais caminhos  | Página não encontrada   |

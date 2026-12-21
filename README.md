# Agendamento de Transferências — Frontend

Aplicação frontend do sistema de agendamento de transferências financeiras,
construída com Vue 3, Quasar 2, TypeScript e Vite (Quasar CLI).

Funcionalidades:

- Extrato de agendamentos com paginação server-side (`GET /api/transfers`).
- Agendamento de novas transferências (`POST /api/transfers`).
- Detalhes de um agendamento pelo identificador (`GET /api/transfers/{id}`).
- Exclusão de um agendamento com confirmação (`DELETE /api/transfers/{id}`).

As regras de negócio, o cálculo de taxas e a persistência permanecem no
backend. O frontend apenas apresenta dados, valida entradas para experiência
do usuário e consome a API.

## Decisões arquiteturais

- **Organização modular por funcionalidade.** O domínio de transferências vive
  em `src/modules/transfers`, com subpastas dedicadas a `api`, `components`,
  `composables`, `types`, `utils` e `validators`. Cada camada tem uma
  responsabilidade única e explícita.
- **Serviço de API isolado de componentes.** Somente `transferApi.ts` conhece os
  caminhos HTTP (`/api/transfers`). Nenhum componente ou página executa
  requisições Axios diretamente, o que facilita mockar os contratos em testes.
- **Cliente HTTP centralizado.** Uma única instância Axios em
  `src/modules/shared/http/httpClient.ts` define base URL, timeout e um
  interceptor que converte qualquer falha em um `ApiError` com mensagem pronta
  para exibição (distinção entre validação, 404, 5xx, timeout e falha de rede).
- **Composables concentram estado e lógica.** `useTransferForm`,
  `useTransferList` e `useTransferDetails` controlam carregamento, erros e
  operações; páginas e componentes ficam enxutos. Não há estado global
  compartilhado, então Pinia não foi necessário (YAGNI).
- **Componentes de apresentação apenas emitem eventos.** `TransferTable` e
  `TransferForm` não falam com a API: emitem `view`, `delete`, `submitted` etc.,
  e a página decide a navegação, confirmação e feedback (Notify/Dialog).
- **Regras de negócio permanecem no backend.** Taxas e valores totais vêm
  sempre da resposta da API; validações frontend (`transfer.validators.ts`)
  existem apenas para experiência do usuário e são funções puras testáveis.
- **Formatação compartilhada.** Moeda e datas usam `Intl.NumberFormat` e
  `Intl.DateTimeFormat` via `transfer.formatters.ts`, evitando conversões UTC
  para valores somente-data.
- **Paginação e ordenação server-side.** O `QTable` opera em modo controlado
  pelo backend (Spring Data), sem duplicar paginação ou ordenação no cliente.

## Versões e ferramentas

| Ferramenta        | Versão | Papel                                               |
| ----------------- | ------ | --------------------------------------------------- |
| Node.js           | >= 20  | Runtime de build e execução dos scripts             |
| Vue               | ^3.4   | Framework reativo (Composition API, `script setup`) |
| Quasar            | ^2.16  | Componentes de UI, plugins Dialog e Notify          |
| Vue Router        | ^4     | Roteamento em modo hash                             |
| Axios             | ^1.10  | Cliente HTTP                                        |
| TypeScript        | ~5.5   | Linguagem, modo strict                              |
| Quasar CLI (Vite) | ^2.1   | Build com Vite                                      |
| Vitest            | ^2.1   | Testes unitários e de componentes                   |
| Vue Test Utils    | ^2.6   | Montagem de componentes nos testes                  |
| ESLint            | ^9     | Análise estática (flat config + plugin Vue/TS)      |
| Prettier          | ^3     | Formatação de código                                |

## Como subir o projeto

Pré-requisitos: Node.js 20 ou superior e npm.

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Configure a URL do backend. Copie `.env.example` para `.env` e ajuste o
   valor conforme o ambiente:

   ```env
   VITE_API_BASE_URL=http://localhost:8080
   ```

3. Suba o backend em `http://localhost:8080` (ou aponte `VITE_API_BASE_URL`
   para o endereço correto).

4. Inicie o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

   A aplicação abre automaticamente no navegador (modo SPA com hot reload).

### Build de produção

```bash
npm run build
```

O resultado é gerado em `dist/spa` e pode ser servido por qualquer servidor
estático. Como o roteamento usa modo hash, não é necessário configurar rewrites
de URL no servidor.

## Comandos

```bash
npm install         # instala dependências
npm run dev         # servidor de desenvolvimento (Quasar CLI)
npm run build       # build de produção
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
├── test/                            # helper de montagem com Quasar nos testes
└── router/                          # rotas em modo hash
```

Rotas:

| Caminho          | Página                  |
| ---------------- | ----------------------- |
| `/`              | Extrato de agendamentos |
| `/transfers/new` | Novo agendamento        |
| `/transfers/:id` | Detalhes do agendamento |
| Demais caminhos  | Página não encontrada   |

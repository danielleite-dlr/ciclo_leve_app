# Ciclo Leve App — AGENTS.md (Operações do Projeto)

Guia operacional para rodar, testar e evoluir o **Ciclo Leve App**.

## Estrutura

- `mobile/` → Expo (expo-router) + NativeWind
- `backend/` → Node.js + Express + Prisma (Postgres) + Redis
- `docker-compose.yml` → Postgres + Redis + API

## Subir tudo (Docker)

```bash
cd /root/ciclo_leve_app

docker compose up -d --build

docker ps
```

Portas (host):
- API: http://localhost:3000
- Postgres: localhost:5433
- Redis: localhost:6379

## Backend (fora do docker — opcional)

```bash
cd /root/ciclo_leve_app/backend

npm install
npx prisma generate
npx prisma migrate dev
npm run dev
```

## Smoke test (API)

```bash
curl -i -X POST http://localhost:3000/api/v1/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"nome":"Teste Teste","email":"teste+1@exemplo.com","senha":"teste123"}'
```

## Mobile (Expo)

```bash
cd /root/ciclo_leve_app/mobile

npm install
npx expo start -c
```

### Painel admin

- `https://<api>/api/v1/admin` (pede `ADMIN_USUARIO`/`ADMIN_SENHA` do `.env`; sem elas o painel fica desligado)
- **Usuárias** (`/admin/usuarias`): busca, filtros, detalhe da conta e ações:
  - premium **cortesia** (7d / 30d / 3m / 1 ano / sem prazo): campos `cortesia*` separados do plano da loja; o RevenueCat não apaga
  - bloquear/desbloquear (login → 403; chamadas autenticadas → 401 em até 1 min)
  - marcar e-mail como verificado; sincronizar com o RevenueCat
- **Histórico de ações** (`/admin/acoes`): tabela `admin_acoes` com quem, o quê, em quem e quando
- **Divulgação** (`/admin/divulgacao`): quadro de trabalho dos agentes do Claude Code, em
  quatro colunas (Rodando, Em revisão, Devolvidas, Aprovadas). O cartão abre com o conteúdo
  inteiro da entrega: copiar, editar, comentar e decidir (aprovar, salvar alteração,
  reprovar). As entregas ficam na tabela `divulgacao_entregas`; a atividade ao vivo (passos
  e relatórios) fica em memória. O comando `/decisoes`, no Claude Code, busca o que foi
  decidido e aplica. Alimentado pelo hook `.claude/hooks/registro-agente.py`,
  que faz `POST /admin/divulgacao/atividade` com `x-divulgacao-token` (`DIVULGACAO_TOKEN` do `.env`).
  A lista fica na memória da API e zera quando ela reinicia
- **Funil** (`/admin/funil`) e **Retenção** (`/admin/retencao`): aceitam `?origem=<utm_source>` (ou `origem=sem`) para comparar canais de divulgação. A origem vem do referrer da Play Store (`utm_*` do link em `site/baixar.html`), lido pelo app e enviado no cadastro (`users.origem_*`)
- Sem dados de saúde no painel: só conta, plano, pagamentos, contagens e status dos consentimentos

### Observações de rede (mobile ↔ backend)

- IPs privados (`192.168.x.x`) não funcionam em 4G/5G.
- Se o celular não acessa `http://<ip>:3000`, é firewall/isolamento → usar hotspot ou túnel.

#### Túnel do backend (ngrok)

```bash
ngrok http 3000
```

Depois configurar no mobile (sem mexer em código):
- criar `mobile/.env` (baseado no `mobile/.env.example`)
- definir:
  - `EXPO_PUBLIC_API_URL=https://<subdominio>.ngrok-free.app/api/v1`

## Time (agents)

- Comunicação: PT-BR
- Formato: bullets + checklist
- Aliases: @arq, @tl, @po, @sm, @ba, @dev, @ux, @qa, @devops

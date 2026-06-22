# Sistema Web SM Unitur

Sistema web completo para a empresa **SM Unitur**, especializada em confecção de uniformes, camisetas, moletons e jalecos personalizados.

## Documentação

**Comece aqui:**
- [`docs/CASE-STUDY.md`](docs/CASE-STUDY.md) — o problema real, a solução, decisões técnicas e resultados
- [`CONTRIBUTING.md`](CONTRIBUTING.md) — **setup passo a passo** do ambiente local (Docker + WSL2), fluxo de trabalho e convenções de commit

**Referência técnica:**
- [`ARCHITECTURE.md`](ARCHITECTURE.md) — visão arquitetural, modelo de dados, fluxos
- [`docs/DOCKER.md`](docs/DOCKER.md) — referência completa de comandos Docker, volumes, performance WSL2

**Operacional e roadmap:**
1. Deploy em VPS (Node + PM2 + MySQL + Nginx) — runbook operacional mantido no repositório privado
2. [`docs/ROADMAP.md`](docs/ROADMAP.md) — funcionalidades planejadas para depois da versão atual

> **Primeira vez no projeto?** Siga o [`CONTRIBUTING.md`](CONTRIBUTING.md) — cobre desde a instalação do WSL2 até o sistema rodando no browser.

---

## Objetivo do Projeto

Plataforma web que permite:

- Clientes conhecerem os modelos e serviços da SM Unitur
- Solicitar orçamentos personalizados em 3 etapas (modelo → detalhes → dados)
- Acompanhar o status de produção pelo número do orçamento
- Gerenciamento completo via painel administrativo (linhas, especificações, modelos, orçamentos, produção, usuários)

---

## Tecnologias Utilizadas

### Frontend

- **Next.js 16** (App Router, SSR/SSG, Turbopack)
- **React 19**
- **TypeScript**
- **Tailwind CSS v4**
- **Framer Motion** (animações on-scroll via componente `Reveal`)
- **React Hook Form + Zod** (formulários e validação)
- **Axios** (HTTP client)
- **Lucide React** (ícones)

### Backend

- **Node.js + Express**
- **TypeScript**
- **Prisma ORM** (migrations versionadas: `migrate dev` em desenvolvimento / `migrate deploy` em produção)
- **MySQL 8** (em container Docker no desenvolvimento; nativo na VM em produção)
- **Multer** (upload de arquivos com validação por magic bytes)
- **JWT** (autenticação stateless)
- **Bcryptjs** (hash de senhas)
- **Helmet + express-rate-limit** (hardening de segurança)
- **Pino** (logs estruturados)

---

## Estrutura do Projeto

```
smunitur-platform/
├── frontend/               # Next.js App
│   └── src/
│       ├── app/
│       │   ├── admin/      # Painel administrativo (protegido por JWT)
│       │   └── page.tsx    # Landing page pública
│       ├── components/
│       │   ├── admin/      # Sidebar, layout do painel
│       │   └── landing/    # Seções da landing (Hero, Modelos, Serviços, etc.)
│       └── lib/            # api.ts, whatsapp.ts
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma   # Fonte da verdade do banco
│   │   └── seed.ts         # Dados iniciais
│   └── src/
│       ├── routes/         # especificações, auth, linhas, orcamentos, modelos, ...
│       ├── middleware/      # auth (JWT), logger
│       └── utils/          # prisma client, upload (multer)
└── README.md
```

---

## Painel Administrativo

Login com JWT (níveis: `super_admin`, `admin`, `operador`).

| Página | Acesso | Descrição |
|---|---|---|
| `/admin/dashboard` | Todos | Estatísticas gerais |
| `/admin/orcamentos` | Todos | Listagem, busca, filtros, detalhes |
| `/admin/producao` | Todos | Atualização de status com histórico |
| `/admin/linhas` | admin+ | CRUD de linhas de modelos |
| `/admin/especificacoes` | admin+ | Biblioteca global de especificações e variações |
| `/admin/modelos` | Todos | CRUD de modelos + associação de especificações |
| `/admin/usuarios` | admin+ | Cadastro e gestão de administradores |
| `/admin/perfil` | Todos | Trocar senha, foto de perfil |

---

## Fluxo de Especificações

As especificações seguem uma hierarquia de 3 níveis:

1. **Especificação global** (ex: "Tipo de Gola") — criado em `/admin/especificacoes`
2. **Variações globais** (ex: "Careca", "V", "Polo") — cadastradas na mesma especificação
3. **Associação ao modelo** — em `/admin/modelos`, cada modelo seleciona quais especificações usa e quais variações ficam disponíveis para o cliente escolher

Isso permite criar "Gola" uma vez e reutilizar em Camiseta Polo, Camiseta Básica, Jaleco etc., com variações diferentes em cada um.

---

## Formulário de Orçamento (3 etapas)

**Etapa 1 — Modelo:**
- Seleciona a linha (Camisetas, Moletons, Jalecos...)
- Seleciona o modelo específico dentro da linha
- Escolhe as variações das especificações do modelo (ex: Gola Careca, Tamanho M)

**Etapa 2 — Detalhes:**
- Quantidade de peças (contador)
- Tamanhos, cores, detalhes de personalização
- Upload de imagem de referência (opcional)

**Etapa 3 — Dados:**
- Nome, telefone, e-mail, CPF/CNPJ (opcional)
- Resumo visual do pedido
- Ao enviar: salvo no banco + link WhatsApp gerado automaticamente

---

## Integração WhatsApp

- Número configurado em `frontend/src/lib/whatsapp.ts` (constante `WHATSAPP_NUMBER`)
- Mensagem formatada com todos os dados do orçamento, incluindo especificações selecionadas
- Link gerado via `https://wa.me/{numero}?text={mensagem_codificada}`

---

## Decisões de Arquitetura

- **Next.js App Router** para SSR/SSG e melhor SEO
- **Migrations Prisma versionadas** (`migrate dev` em dev, `migrate deploy` em produção) — mesmo schema aplicado em todos os ambientes, com histórico rastreável
- **Especificações globais** reutilizáveis por modelo para evitar duplicação de dados
- **JWT em localStorage** (painel admin interno — sem dados sensíveis expostos publicamente)
- **Multer + magic bytes** para validar uploads de imagem no servidor
- Sem preço fixo nos modelos — sistema baseado em orçamento personalizado

---

## Possíveis Upgrades Futuros

- Integração com gateway de pagamentos
- Envio automático de e-mail na criação/atualização do orçamento
- Notificações push para o admin
- Sistema avançado de produção (etapas, responsáveis, prazos)
- Upload de imagens em CDN/S3 em vez de armazenamento local
- Integrações externas (ERP, estoque)

---

## Próximas Funcionalidades

Para funcionalidades planejadas (cliente como entidade, notificação por e-mail, prazo de entrega no orçamento) veja [`docs/ROADMAP.md`](docs/ROADMAP.md).

---

## Portfólio público

Este repositório é **privado** (contém dados reais da operação da SM Unitur). Existe uma versão pública e sanitizada dele, usada como peça de portfólio:

**https://github.com/LeidsonG/platform-smunitur**

A versão pública preserva o histórico real de commits, mas remove documentos internos/operacionais (runbook de deploy, mapa de arquivos, TCC) e substitui dados de contato reais (telefone, e-mail, endereço) por valores genéricos.

**Como atualizar o portfólio** depois de mudanças neste repositório (branch `portfolio`):

```bash
./scripts/portfolio/publish.sh
```

O script clona a branch atual para um diretório temporário, aplica a sanitização (`scripts/portfolio/replace-rules.txt`) e os filtros de arquivo, e faz `push --force` para o repositório público. Nunca altera nada neste repositório — toda sanitização acontece só no clone temporário. Rodar de novo depois de qualquer atualização relevante mantém o portfólio em dia.

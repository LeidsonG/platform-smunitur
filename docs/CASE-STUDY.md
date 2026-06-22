# Case Study — Plataforma SM Unitur

> Projeto real, para uma cliente real: a **SM Unitur**, confecção de uniformes e
> roupas personalizadas em São José do Rio Preto — SP. Concebido, desenvolvido e
> mantido por mim — do levantamento de requisitos com a proprietária até o deploy
> em produção e a operação contínua.

---

## O problema

Antes deste projeto, o atendimento da SM Unitur era inteiramente manual:

- Clientes pediam orçamento por WhatsApp ou telefone, sem nenhum registro estruturado
- Não havia número de pedido, histórico ou forma de saber em que etapa a produção estava
- Cada solicitação ficava dispersa em conversas separadas no WhatsApp
- A proprietária não tinha visibilidade de métricas básicas: volume de pedidos, modelos mais pedidos, gargalos de produção

## A solução

Uma plataforma web com dois ambientes integrados:

1. **Site público** — landing institucional com catálogo de modelos e formulário de orçamento em 3 etapas
2. **Painel administrativo** — gestão de catálogo, orçamentos e produção, com login e controle de acesso por nível

O cliente final acompanha o status do próprio pedido pelo número do orçamento, sem precisar de login.

## Objetivos

- Landing responsiva com apresentação dos produtos e formulário de orçamento
- Painel administrativo seguro para gestão de catálogo, orçamentos e produção
- Acompanhamento de pedido sem fricção (sem cadastro) para o cliente final
- Boas práticas de segurança desde o início: JWT, controle de acesso por nível, validação de uploads, hardening de headers HTTP
- Operação real: HTTPS, banco relacional, backup automatizado

## Stack e por quê

| Tecnologia | Função | Justificativa |
|---|---|---|
| **Next.js 16** | Frontend (SSR + CSR) | SSR melhora SEO — decisivo para um negócio local que precisa aparecer em buscas como "uniformes Rio Preto" |
| **React 19** | UI | Ecossistema maduro, suporte nativo no Next.js |
| **TypeScript** | Tipagem estática | Reduz bugs em tempo de desenvolvimento |
| **Tailwind CSS v4** | Estilização | Velocidade sem perder organização |
| **React Hook Form + Zod** | Formulários e validação | Validação client-side declarativa e type-safe |
| **Node.js + Express** | API REST | Backend desacoplado do framework de frontend |
| **Prisma ORM** | Acesso ao banco | Migrations versionadas, tipos TypeScript gerados |
| **MySQL 8** | Banco relacional | Maturidade e suporte amplo para o volume do projeto |
| **JWT** | Autenticação | Stateless — não exige sessão no servidor |
| **Multer + Sharp** | Upload de imagens | Multer recebe, Sharp redimensiona e limita o tamanho em disco |
| **Helmet + express-rate-limit** | Hardening HTTP | Headers de segurança automáticos + limitação de requisições |
| **Pino** | Logs estruturados | JSON em produção, facilita auditoria e troubleshooting |
| **Docker** | Ambiente de desenvolvimento | Mesmo ambiente para qualquer máquina, sem instalar dependências locais |

Arquitetura completa, modelo de dados e fluxos detalhados: [`ARCHITECTURE.md`](../ARCHITECTURE.md).

---

## Decisões que um revisor técnico provavelmente perguntaria

**Qual o diferencial em relação a um formulário do Google ou WhatsApp Business?**
Google Forms não tem catálogo de modelos, não gera número de pedido rastreável, não tem histórico de status. WhatsApp Business não centraliza orçamentos nem tem painel de produção. Esta plataforma integra formulário estruturado, catálogo gerenciável, acompanhamento do cliente e gestão administrativa em um único lugar.

**Por que não usar uma solução pronta (Shopify, WooCommerce)?**
A SM Unitur não vende produto pronto — vende confecção personalizada com orçamento fechado após análise. Plataformas de e-commerce convencionais não encaixam nesse fluxo de "solicitar → analisar → orçar → produzir → entregar".

**Por que Next.js e não React puro (Vite/CRA)?**
SSR melhora SEO, essencial para um negócio local. Com React puro a landing seria renderizada só no cliente, prejudicando a indexação.

**Por que ter um backend Express separado, já que o Next.js tem API Routes?**
API Routes funcionam bem para projetos pequenos. Um backend separado permite escalar os serviços de forma independente, manter a lógica de negócio desacoplada do framework de frontend e usar bibliotecas maduras como Multer para upload — mais simples do que via API Routes.

**Por que JWT e não sessão com cookie?**
JWT é stateless, o que facilita escalar horizontalmente. A principal crítica ao JWT — dificuldade de revogar antes do prazo — foi resolvida com `tokenVersion`: um contador no usuário que entra no payload do token; se a senha for trocada ou a conta desativada, o contador muda e qualquer token antigo passa a ser rejeitado mesmo sendo criptograficamente válido. Sem precisar de blacklist.

**Por que validar upload por magic bytes e não só pela extensão?**
A extensão é definida pelo cliente e pode ser manipulada — um executável renomeado para `.jpg` passaria numa checagem por extensão. Magic bytes são os primeiros bytes reais do arquivo; o servidor lê e compara antes de qualquer processamento, rejeitando o que não corresponder a um formato de imagem válido.

**Por que Docker no desenvolvimento mas não em produção?**
Em desenvolvimento, elimina o "funciona na minha máquina" — qualquer pessoa sobe o ambiente completo com um comando. Em produção, numa VM única de recursos limitados, o overhead de containers não se paga; stack nativa com PM2 e Nginx é mais eficiente para o volume atual.

**Por que não ter uma entidade `Cliente` separada desde a v1?**
Decisão consciente de simplificar o modelo inicial: criar essa entidade exige resolver identificador único (e-mail? CPF? telefone?), deduplicação e política de retenção — perguntas que dependem de validação com o negócio, não de tecnologia. Mapeado como evolução futura no [`ROADMAP.md`](ROADMAP.md).

**Por que `SetNull` nas FKs de especificação do orçamento, e não cascade delete?**
Se uma variação for excluída depois (ex.: um tipo de gola descontinuado), os orçamentos antigos não devem perder o registro histórico. Com `SetNull` a FK fica nula, mas o campo `valorLivre` (snapshot textual gravado no momento do orçamento) preserva o que o cliente escolheu — auditoria sem dependência da entidade ainda existir.

---

## Resultados

- Sistema em produção, em uso ativo pela SM Unitur desde junho de 2026
- Formulário de orçamento em 3 etapas, com geração automática de link para WhatsApp
- Painel administrativo com controle de produção e histórico de status por orçamento
- Catálogo gerenciável pela própria proprietária, sem depender do desenvolvedor
- HTTPS com renovação automática de certificado
- Backup diário automatizado do banco de dados
- Segurança em múltiplas camadas: Helmet, rate limiting, validação de upload por magic bytes, CORS restritivo, JWT com `tokenVersion`

## Destaques técnicos

1. **Sistema em produção real** — não é um protótipo, está em uso
2. **Segurança em múltiplas camadas** — nenhum mecanismo único como ponto de falha
3. **Migrations versionadas** — schema do banco controlado como código
4. **Mesmo código em dev e produção** — só muda o empacotamento (Docker vs. nativo)
5. **Roadmap documentado** — decisões já tomadas, perguntas pendentes para o cliente e estimativas, ver [`ROADMAP.md`](ROADMAP.md)
6. **Modelo de dados elegante para o domínio** — especificações globais reutilizáveis entre modelos de produto, evitando duplicação

## Saiba mais

- [`ARCHITECTURE.md`](../ARCHITECTURE.md) — arquitetura completa, modelo de dados e fluxos
- [`ROADMAP.md`](ROADMAP.md) — funcionalidades planejadas, com contexto e perguntas pendentes para o cliente

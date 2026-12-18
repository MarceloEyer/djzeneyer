# 🗺️ Zen Eyer project: AI Context Index & Hierarchy

Este é o **Mapa Mestre** de contexto do repositório. Todos os agentes de IA devem consultar este arquivo para entender a precedência das informações e onde encontrar cada tipo de conhecimento.

## 🏛️ Arquitetura de Camadas (Hierarchy)

A precedência de informação segue esta ordem (do topo para a base):

1. **Código Real** (Verdade absoluta em tempo de execução)
2. **`AGENTS.md`** (Regras operacionais obrigatórias de todos os agentes)
3. **Este arquivo (`AI_CONTEXT_INDEX.md`)** (Mapa mestre)
4. **`.context/CANONICAL_FACTS.md`** (Fatos públicos e guardrails — SSOT factual)
5. **`.agents/GUIDELINES.md`** (Leis técnicas e de comportamento)
6. **`.context/IDENTITY.md`** (Autoridade de marca e branding)
7. **`.context/*.md`** (Conhecimento técnico de domínio)
8. **`LEARNINGS.md`** (Memória operacional e anti-erros)
9. **`.human/`** (Ações humanas e marketing — índice em `.human/README.md`)
10. **`docs/`** (Documentação humana — índice em `docs/README.md`)

```mermaid
graph TD
    CODE["📦 Código Real\n(src/, plugins/, inc/)"]
    IDX["🗺️ AI_CONTEXT_INDEX.md\n(este arquivo)"]
    GL["⚖️ .agents/GUIDELINES.md\n(leis técnicas)"]
    ID["🎭 .context/IDENTITY.md\n(marca e branding)"]
    CTX["📚 .context/*.md\n(domínio técnico)"]
    LRN["🧠 LEARNINGS.md\n(anti-erros)"]
    HUM["🙋 .human/TASK_LIST.md\n(backlog humano)"]
    PERSONAS["🤖 .agents/personas/\n(Claude, Gemini, Jules)"]
    SKILLS["🔧 .agents/skills/\n(procedimentos especializados)"]

    CODE -->|"vence tudo"| IDX
    IDX --> GL
    GL --> ID
    ID --> CTX
    CTX --> LRN
    LRN --> HUM
    IDX -.->|"carregadas sob demanda"| PERSONAS
    IDX -.->|"carregadas sob demanda"| SKILLS
```

---

## 📂 Diretórios de Contexto

### 1. `.context/` (Conhecimento Técnico e de Marca)

- **`CANONICAL_FACTS.md`**: SSOT factual — países, prêmios, BPM, gêneros, setup, números públicos permitidos/proibidos e guardrails (scripts conservadores, nada externo sem "pode enviar").
- **`IDENTITY.md`**: SSOT para Branding, Nomes, Alias e Pronúncia.
- **`PRONUNCIATION.md`**: SSOT específico para pronúncia, voz, desambiguação fonética e limites de uso de erros como `Zen Ayer`.
- **`ARCHITECTURE.md`**: Visão geral do sistema (React + WordPress Headless + SSG + AI discovery).
- **`API.md`**: Mapa curado das rotas REST mais relevantes para agentes e contribuidores.
- **`PROJECT.md`**: Metas de negócio, visão geral e fronteiras de responsabilidade do projeto.
- **`OPERATIONS.md`**: Memória operacional compartilhada entre agentes: cache/deploy, IndexNow, validação local, revisores de IA, PRs e armadilhas de ambiente.
- **`SITE_RESOURCES.md`**: Mapa de capacidades do site: páginas, recursos públicos, AI discovery, plugins, scripts, contexto e limites de exposição.
- **`IMPLEMENTATION_STATUS.md`**: Mapa operacional de recursos recentes implementados e TODOs derivados de PRs recentes. Não é SSOT permanente; deve ser revisado e podado.
- **`SITE_PAGES_STRATEGY.md`**: SSOT estratégico para função, linguagem, marketing, SEO/GEO/IA e relação entre páginas públicas.
- **`I18N_CONTENT_ARCHITECTURE.md`**: Regras para separar namespaces de tradução, manter releases no WordPress/Polylang e evoluir metadados/schema via plugin.

### 2. `.agents/` (Instruções para IAs)

- **`GUIDELINES.md`**: **OBRIGATÓRIO.** Leis técnicas inegociáveis.
- **`personas/`**: Perfis específicos para Claude, Gemini e Jules.
- **`skills/`**: Habilidades especializadas por domínio.

### 3. `.human/` (Interface Humana)

- **`README.md`**: Índice da pasta — separa o que está vivo do que é histórico datado.
- **`TASK_LIST.md`**: Backlog de tarefas que exigem intervenção humana.
- **`MARKETING_OVERVIEW.md`** e **`marketing/`**: Estratégia de SEO, voz, branding e planos de marketing.
- **Auditorias e handoffs**: Arquivos datados são retrato do momento, não instrução vigente. Superseded vai para `.human/archive/` (ou `marketing/archive/`), sem apagar histórico.

### 4. Memória e Histórico

- **`LEARNINGS.md`**: Log de erros cometidos e lições para não repetir.
- **`docs/`**: Documentação humana com índice próprio (`docs/README.md`); documentos datados são retrato, não instrução vigente.

---

## 🚦 Regras de Ouro para Agentes

- **GitHub-first:** Para economizar tokens de agentes, preferir PR pequeno + GitHub Actions/serviços conectados. Não rodar build, teste, Lighthouse, Composer, auditorias amplas ou benchmarks localmente sem pedido explícito. Usar `Maintenance Audit` para auditorias sob demanda.
- **Não Invente:** Fato público vem de `.context/CANONICAL_FACTS.md`; branding, de `.context/IDENTITY.md`. Se não estiver lá, pergunte.
- **Números públicos:** Spotify (retrospectiva 2026) não se divulga; YouTube via Zouk Music aguarda confirmação do Marcelo. Ver CANONICAL_FACTS.
- **Scripts conservadores:** automação em conta gratuita em ritmo fixo bem abaixo do limite, sem subir sozinha, parando ao primeiro freio do serviço.
- **Nada externo sem aprovação:** rascunho completo + "pode enviar" explícito do Marcelo antes de qualquer envio.
- **SafeUrl:** Sempre use fallback explícito: `safeUrl(url, '/fallback.svg')` para imagens, `safeUrl(url, '/')` para links. Nunca `safeUrl(url) || fallback`.
- **GamiPress:** Use `array_values()` antes de acessar `[0]` em arrays de tipos de pontos/ranks.
- **artistData keys:** `social.YouTube` e `social.YouTubeMusic` usam Y e T maiúsculos. Variantes lowercase não existem no objeto.
- **ESLint ignores:** `.claude`, `.agents`, `.bolt`, `.gemini`, `.jules` e `.devcontainer` devem permanecer no array `ignores` de `eslint.config.js`.
- **Sincronia:** Atualize `LEARNINGS.md` quando resolver bug complexo, bug arquitetural ou decisão operacional que previna erro futuro.
- **i18n:** Toda string visível na UI deve usar `t('chave')`. Adicionar em EN e PT simultaneamente.
- **MusicEvent:** `eventStatus`, `endDate`, `location.address`, `description`, `image`, `offers` e `performer` são campos obrigatórios (ver `AGENTS.md`).
- **Páginas públicas:** Antes de alterar navegação, copy, SEO/GEO, schema ou propósito de página, consulte `.context/SITE_PAGES_STRATEGY.md`.
- **Recursos do site:** Antes de adicionar/remover pagina, recurso `.well-known`, script de discovery, plugin, endpoint ou asset machine-readable, consulte `.context/SITE_RESOURCES.md`.
- **Status/TODO:** Para entender recursos recentes e pendências operacionais derivadas de PRs, consulte `.context/IMPLEMENTATION_STATUS.md`, mas valide sempre contra o código real.
- **Memória operacional:** Decisões descobertas em ferramentas locais de agentes devem ser promovidas para `.context/OPERATIONS.md`, `.agents/GUIDELINES.md` ou `LEARNINGS.md`; não deixar conhecimento essencial preso ao Claude/Codex/Antigravity.
- **Política pública de IA:** Conteúdo público do site é deliberadamente disponibilizado para busca, grounding, discovery, indexação e treinamento por IA. Não alterar `Content-Signal: ai-train=yes`, `search=yes`, `ai-input=yes`, `llms.txt`, `llms-full.txt`, `.well-known/*` ou schema para restringir IA sem pedido explícito do usuário.

---

*Assinado: Orquestrador de Contexto (Zen Eyer)*

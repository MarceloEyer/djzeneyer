# Zen Eyer Project Agents — Master Instructions

Este é o ponto de entrada principal para todos os agentes de IA. A conformidade com estas diretrizes é **obrigatória**.

## 🏛️ Camadas de Contexto

Autoridade é por domínio:

- **Este arquivo (`AGENTS.md`)**: comportamento e regras operacionais.
- **`.context/CANONICAL_FACTS.md`**: fatos públicos e restrições de divulgação.
- **`AI_CONTEXT_INDEX.md`**: orientação de leitura e navegação, sem autoridade própria.
- **Skills**: procedimentos especializados, subordinados aos itens acima.

Leia também `.context/CANONICAL_FACTS.md` antes de qualquer texto público, dado de divulgação ou fato sobre o artista, e `.agents/GUIDELINES.md` para o manual técnico completo e
`.context/IDENTITY.md` para branding e pronúncia (`/zɛn ˈaɪər/`).

---

## 🚨 Regras Críticas (Bypass Proibido)

### 0. Política GitHub-first para economizar tokens

- **Regra operacional:** agentes devem preferir editar, abrir PR e deixar GitHub Actions/serviços conectados validarem.
- **Não rodar localmente por padrão:** builds, testes, Lighthouse, Composer, auditorias amplas, benchmarks e suites completas só devem rodar localmente se o mantenedor pedir explicitamente ou se não existir alternativa no GitHub.
- **Permitido localmente sem pedir:** leitura de arquivos, `rg`, `git status`, `git diff`, `gh pr view/list`, inspeção pontual de logs do GitHub e comandos baratos de metadados.
- **Quando CI falhar:** ler apenas o log do job que falhou e corrigir a menor causa provável. Não fazer loops locais para "garantir".
- **PRs pequenos:** separar mudanças por domínio para CodeRabbit, CodeQL, Snyk, Dependabot, Jules/Renovate e GitHub Actions trabalharem melhor.
- **Auditorias sob demanda:** usar `Actions > Maintenance Audit > Run workflow` em vez de rodar checks locais.
- **Auto-merge:** habilitar em PRs pequenos/baixo risco quando os checks obrigatórios do GitHub forem suficientes.
- **Documentação de setup:** ver `.github/AUTOMATION_SETUP.md`.

### 0.1 Cache longo é decisão de produto (leia antes de mexer em qualquer cache)

- **O site muda pouco.** Eventos são atualizados menos de uma vez por semana e anunciados com muita antecedência; o restante muda ainda menos. Não há notícias nem conteúdo urgente.
- **Cache longo e conteúdo desatualizado por horas são aceitáveis e desejados**, inclusive para eventos, `/wp-json/`, `/feed/`, `/api/`, HTML, sitemaps e `llms*.txt`.
- **Não reduza TTL, `staleTime` ou `Cache-Control`, não adicione NOCACHE, purga automática nem busca em tempo real** para "manter os dados frescos". Também não abra PR nem marque isso como bug em review.
- Exceções: rotas privadas ou por usuário (carrinho, checkout, conta, autenticação, gamificação) continuam sem cache compartilhado. Quando o **formato** dos dados mudar, versionar a chave de cache é correto.
- Só altere a política de cache se o mantenedor pedir explicitamente. Detalhes: `.context/OPERATIONS.md` (seção "Cache e Deploy") e `LEARNINGS.md`.

### 1. Sanitização de URLs (`safeUrl`)

A função `safeUrl(url)` retorna `'#'` (que é truthy).

- **ERRADO:** `safeUrl(url) || '/fallback.svg'`
- **CORRETO:** `safeUrl(url, '/fallback.svg')` para imagens; `safeUrl(url, '/')` para links.

### 1.1 Requisitos e testes de compatibilidade

- `Requires at least` é a menor versão do WordPress que o plugin afirma suportar. Só deve ser aumentado quando houver incompatibilidade real e comprovada com a versão anterior.
- `Tested up to` é a maior versão contra a qual o plugin foi testado. Pode ser atualizado quando a compatibilidade for validada, sem elevar artificialmente o requisito mínimo.
- A versão atualmente instalada no servidor não determina, por si, o requisito mínimo do plugin.

### 2. Guards de Rota & Autenticação

- Use sempre `loadingInitial` (não `loading`) do `UserContext` para proteger rotas privadas.
- `loadingInitial` garante que a sessão foi restaurada antes de decidir pelo redirect.
- `loading` é para ações (login, logout) — default `false` — e causa tela branca no CTRL+F5 se usado em guards.

### 3. SEO & MusicEvent (Schema JSON-LD)

Para eventos de música (`MusicEvent`), os seguintes campos são **obrigatórios** (Google Search Console rejeita sem eles):

| Campo | Regra |
|---|---|
| `eventStatus` | Sempre `EventScheduled` — inclusive em eventos passados. Só mudar para `EventCancelled`/`EventPostponed` se a API retornar dado explícito. |
| `endDate` | Obrigatório. Fallback: `startDate` + 4 horas. |
| `location.address` | `PostalAddress` com sub-campos preenchidos. Nunca emitir string vazia — omitir sub-campo se vazio. Não usar nome do venue como `streetAddress`. |
| `description` | Obrigatório. Fallback: `"Live Brazilian Zouk DJ set by DJ Zen Eyer at {venue}."` |
| `image` | Obrigatório. Fallback: `/images/zen-eyer-og-image.png`. |
| `offers` | Obrigatório. Fallback: `Offer` com `url = canonical_url`, `availability = InStock` (futuro) ou `Discontinued` (passado). |
| `performer` | Sempre presente — entidade `MusicGroup` DJ Zen Eyer. |

Arquivos que implementam: `src/components/HeadlessSEO.tsx` e `plugins/zen-bit/includes/class-zen-bit-normalizer.php`.

### 4. GamiPress & PHP

- `gamipress_get_rank_types()` e similares retornam arrays associativos (slug como chave).
- **LEI:** Use sempre `array_values($array)[0]` ou `reset($array)` para acessar o primeiro elemento. Nunca use `$array[0]` direto.

### 4.1 Segurança de Plugins PHP

As exigências de `Client_IP`, `Rate_Limiter`, `Security_Shield`, JWT e rotas `/auth/*` abaixo se aplicam ao `zeneyer-auth`. Outros plugins devem manter suas próprias proteções; não chamar classes do `zeneyer-auth` sem dependência explícita e verificação de disponibilidade. As regras de CORS e proteção de chaves se aplicam a todos os plugins.

- **IP do cliente:** sempre `ZenEyer\Auth\Core\Client_IP::get()`. Nunca ler `HTTP_CF_CONNECTING_IP`, `HTTP_X_FORWARDED_FOR` ou `HTTP_X_REAL_IP` direto.
- **CORS:** nunca refletir `Origin` com `Access-Control-Allow-Credentials: true` fora de uma allowlist. `allow_all_origins` foi desativada.
- **Rate limit:** todo endpoint público que envia e-mail, valida chave/segredo ou checa credencial passa por `Rate_Limiter::check()` e `increment()`.
- **JWT:** payload só com `data.user_id`; não autentica contas privilegiadas fora de `zeneyer-auth/v1` e `zengame/v1`. Segredo em `ZENEYER_JWT_SECRET` no `wp-config.php`.
- **Criação de usuário validada:** `Security_Shield::with_validated_registration()`, nunca `define()` global.
- **Chaves de reset/convite:** nunca em query string de redirect; usar transient de uso único com o valor selado (criptografia autenticada, chave fora do banco) — padrão em `Zen_Private_Music::encrypt_invite_url()`/`decrypt_invite_url()`.
- **Cadastro:** não introduzir mensagens que revelem se um e-mail existe. Ver `ZENEYER_AUTH_UNIFORM_REGISTRATION`.
- **Rotas REST:** novas rotas de auth em `/auth/*`; aliases sem `/auth` (exceto `/session`) estão deprecados.
- Antes de abrir PR de PHP, rodar a revisão de `.agents/skills/wp-plugin-code-reviewer` (seção "Auth and abuse hardening").

### 5. Dados de Pagamento Publicos por Design

- Campos de pagamento e apoio (`payment`, Pix, PayPal, Wise, IBAN, SWIFT, banco) podem aparecer em endpoints e paginas publicas.
- **REGRA DE PRODUTO:** isso e intencional para receber doacoes, apoio financeiro e pagamentos alternativos.
- **NAO marcar como bug/vazamento:** nao recomendar tornar esses dados privados, remover de `/zen-seo/v1/profile`, nem separar em endpoint autenticado, salvo se o usuario pedir explicitamente.
- O que continua proibido: expor senhas, tokens, chaves secretas, credenciais SMTP/API ou dados de pagamento de terceiros/usuarios.

### 6. Content Signals & Treinamento por IA

- **REGRA DE PRODUTO:** o site quer permitir que IAs usem o conteudo publico, incluindo a enciclopedia, para discovery, grounding, indexacao e treinamento.
- `public/robots.txt` deve manter `Content-Signal: ai-train=yes, search=yes, ai-input=yes` como diretiva ativa (decisao do PR #1000, que substitui o comentario do PR #911). `scripts/check-seo-invariants.mjs` exige o sinal.
- Manter o sinal tanto no bloco `User-agent: *` quanto no bloco especifico de bots de IA, sempre depois das linhas `User-agent` do grupo, nunca entre elas. O aviso de diretiva nao padronizada em validadores estritos e aceito (auditoria `robots-txt` do Lighthouse desligada).
- `public/.well-known/ai-bots.txt` deve continuar coerente com `allow_training: yes`.
- Nunca mudar `ai-train` para `no` sem pedido explicito do usuario.

### 7. Nome do Campeonato de DJs de Zouk

Padronização obrigatória:

- EN: `2022 International Zouk DJ Championship`
- PT: `Campeonato Internacional de DJs de Zouk de 2022`
- Nome nas regras oficiais: `I Campeonato Internacional de DJs`
- Contexto: realizado dentro do evento `Ilha do Zouk`, organizado por Alex de Carvalho.
- Prêmios de Zen Eyer: `Best DJ Performance` e `Best Remix`.

**Não escrever** "campeão mundial", "bicampeão" ou "World Championship": são dois prêmios em um campeonato internacional.
**Não escrever** que Zen Eyer foi "campeão do Ilha do Zouk"; Ilha do Zouk foi o evento anfitrião.
**Não confundir** com `Zouk World`/`Zouk Worlds`; esse evento separado não realizou este campeonato de DJs.

---

### Wikipédia: não recomendar por enquanto

Não sugira criar artigo na Wikipédia nem redija rascunho. Antes há pré-requisitos,
cumpridos um por vez: [`.human/WIKIPEDIA_ROADMAP.md`](.human/WIKIPEDIA_ROADMAP.md). Decisão do Marcelo (24/12/2026).

## ⚠️ Armadilhas Conhecidas

- **`lucide-react 1.x`:** Ícones Facebook, Instagram, YouTube foram removidos. Usar `src/components/icons/BrandIcons.tsx` (inline SVGs).
- **Vite base path / assets públicos:** URLs absolutas `/images/...` só chegam ao webroot quando `public/images/` é copiada pelo CI. Conferir o passo `Deploy public assets` em `.github/workflows/deploy-frontend.yml`.
- **Zod v4 + PHP `false` returns:** `z.union([z.string(), z.literal(false)])` quebra em `null`/`undefined`. Padrão correto: `z.string().catch('')`.
- **`llms-full.txt`:** Arquivo deve ser UTF-8 limpo. Validar com `python3 -c "open('public/llms-full.txt').read()"` após edições.
- **robots.txt AhrefsBot:** `Allow: /` deve vir ANTES dos `Disallow` específicos no mesmo bloco (RFC 9309).
- **Sitemap:** Rotas privadas devem ter `excludeFromSitemap: true` em `src/config/routes-slugs.json`. Nunca editar o XML manualmente.
- **Rotas privadas na SPA:** `excludeFromPrerender: true` não pode significar rota desconhecida pelo servidor. O `dist/spa-routes.json`, gerado por `scripts/prerender.js`, deve reconhecer rotas privadas como `/dashboard/` e `/pt/painel/` para entregar o shell React com HTTP 200; elas continuam `noindex`, fora do sitemap e sem HTML prerenderizado. Um 404 nessas rotas é bug de roteamento, não motivo para indexá-las.
- **URL canônica em páginas:** Nunca hardcodar paths como `/about`. Usar `getLocalizedRoute('about', currentLang)`.
- **Class components:** Não podem usar `useTranslation()` — usar `withTranslation()` HOC.
- **Jules PRs duplicados:** Jules tende a criar PRs duplicados. Verificar antes de mergear.
- **Jules/Bolt micro-otimizações:** Jules lê este `AGENTS.md` automaticamente. Não abrir PR autônomo para trocar chamadas locais repetidas, mover constantes, adicionar `useMemo` ou reduzir alocações pequenas sem profiler, hot path comprovado, lista grande, regressão visível ou benchmark reproduzível. Se a melhoria for apenas higiene local, registrar como sugestão e aguardar pedido humano.
- **`social.YouTube` / `social.YouTubeMusic`:** Em `src/data/artistData.ts`, ambas as chaves usam Y e T maiusculos. Nao usar `social.youtube` nem `social.youtubeMusic` — essas variantes em lowercase nao existem no objeto e causam silently undefined.

---

## ❌ Proibições Absolutas

- Commitar `.env`, segredos ou credenciais.
- Deletar `.bolt`, `.devcontainer`, `.agents`, `.jules`, `.gemini` — usados por outros agentes.
- Remover lógica de renderização por slug em NewsPage/EventsPage — crítico para SEO.
- Remover PWA (`site.webmanifest`, service workers).
- Fazer "resumo executivo" de arquivos de contexto — preservar todo conteúdo técnico.
- Alterar ferramentas base (ESLint, TypeScript major, Vite major) sem aprovação explícita.
- `pnpm-lock.yaml` ou `plan.md` em PRs — o projeto usa npm.
- SQL direto em `wp_posts` para pedidos WooCommerce.
- Reintroduzir music player embutido sem decisão explícita.
- `minify: 'esbuild'` no Vite config (OXC é o padrão do Vite 8).
- **Editar dentro de `# BEGIN LSCACHE` / `# END LSCACHE` ou `# BEGIN NON_LSCACHE` / `# END NON_LSCACHE`** no `.htaccess` — esses blocos pertencem ao plugin LiteSpeed WP Cache e são sobrescritos automaticamente.
- **Adicionar regras NOCACHE para `/wp-json/`, `/feed/`, `/api/`** — o frontend é SSG (pré-renderizado em build time). Cachear essas rotas é CORRETO. Adicionar NOCACHE quebraria a estratégia de performance do site.
- **`Header unset Content-Security-Policy` ou `Header always unset Content-Security-Policy` no `.htaccess`** — `mod_headers` roda após o PHP e remove a CSP dinâmica gerada por `inc/csp.php`, deixando o cliente sem proteção.
- **`Strict-Transport-Security` no `.htaccess`** — HSTS é gerenciado pelo Cloudflare. Definir nos dois lugares cria duas fontes de verdade.

### 8. Classificação de Links Externos (Knowledge Panel e sameAs)

Antes de adicionar qualquer URL externo ao schema, ao `sameAs` ou a `artistData.ts`, classifique o tipo:

| Tipo | `sameAs`? | Schema? | Exemplos |
|---|---|---|---|
| Perfil oficial na plataforma | ✅ Sim | Via `sameAs` | Spotify, YouTube canal, Wikidata Q136551855, MusicBrainz |
| Artigo ESCRITO por Zen Eyer | ❌ Não | `author` no artigo | Artigo Zoukology |
| Reportagem/artigo SOBRE Zen Eyer | ❌ Não | Nenhum | Entrevistas, press features |
| Página de lineup de evento | ❌ Não | Nenhum | Site de festival listando o DJ |
| Fan page / playlist de terceiro | ❌ Não | Nenhum | Ignorar |

**Erro crítico:** adicionar URLs de imprensa, lineup ou artigos em `sameAs`. Isso polui a identidade da entidade e prejudica o Knowledge Panel.

**Regra de produto:** o canal YouTube oficial é o único canal YouTube no `sameAs`. Um único perfil por plataforma.

Para a lógica completa com exemplos e anti-padrões, consulte `.context/IDENTITY.md` seção "Classificação de Links Externos".

---

## 📂 Organização

- **`.agents/`**: Personas e Skills especializadas (índice em `.agents/skills/README.md`).
- **`.context/`**: Conhecimento técnico de domínio; fatos em `CANONICAL_FACTS.md`.
- **`.human/`**: Ações humanas e marketing (índice em `.human/README.md`).
- **`docs/`**: Documentação humana (índice em `docs/README.md`).
- **`LEARNINGS.md`**: Anti-erros e lições aprendidas.

*Assinado: Zen Eyer — Orquestrador Humano*

# Fatos canônicos — Zen Eyer (SSOT factual)

Última revisão: 2026-12-18. Fonte única dos fatos públicos e das
restrições de divulgação que todos os agentes, skills, documentos de
marketing e ações humanas devem respeitar.

Autoridade é por domínio, não uma fila única:

- `AGENTS.md` manda em comportamento e regras operacionais.
- Este arquivo manda em fatos públicos e restrições de divulgação.
- `AI_CONTEXT_INDEX.md` só orienta leitura e navegação.
- Skills descrevem procedimentos especializados e não redefinem
  comportamento global nem fatos.

Em conflito dentro do seu domínio, este arquivo vence; corrija o
arquivo divergente em vez de copiar o fato para um terceiro lugar.
Para comportamento operacional, siga `AGENTS.md`.

## Identidade

- Nome artístico: **Zen Eyer** (alias histórico: DJ Zen Eyer).
- Identidade artística: **Cremosidade** — "O terror dos apressados" /
  "A pressa é inimiga da cremosidade".
- DJ, produtor e remixer de Brazilian Zouk.

## Fatos verificados

- Tocou presencialmente em **14 países** (visitou 16; **não** tocou na
  Itália nem na Croácia — não listar os dois como países tocados).
- **Best DJ Performance** e **Best Remix**, ambos em **2022**, no
  International Zouk DJ Championship (I Campeonato Internacional de
  DJs, dentro do Ilha do Zouk). São dois prêmios diferentes:
  **não** escrever "bicampeão", "campeão mundial" nem Best Remix em 2018.
- BPM usual dos sets: **65–85** (contexto amplo da pista: ~60–95).
- Gêneros que toca: Brazilian Zouk, Kizomba, R&B, Afrohouse
  (ocasionalmente), Urbankiz, Dancehall, Reggaeton, Afrobeat, Pop,
  MPB, Forró e pagode remixado.
  **Nunca** listar Caribbean Zouk ou Semba como repertório dele
  (podem aparecer só como contexto histórico/enciclopédico do gênero).
- Setup atual: **VirtualDJ Pro + Reloop Mixtour Pro**. Nunca teve
  Reloop Ready (só cogitou comprar). Pioneer DDJ-SB2 é equipamento
  antigo. Não sugerir migração para Rekordbox, Traktor ou Serato.

## Números públicos — decisões vigentes

- **Spotify:** as métricas do Spotify (retrospectiva 2026) **não são
  divulgadas** em nenhuma superfície pública, nem em PR, commit ou
  comentário (o repositório é público). O `check-public-facts` barra o
  retorno delas.
- **YouTube via canal Zouk Music:** auditoria interna existe, mas a
  publicação dos números aguarda confirmação do Marcelo. Não publicar
  nem citar em copy pública até ele confirmar a lista de vídeos.
- Número forte só entra em superfície pública com fonte e data, e
  rotulado pelo que é (ano vs. acumulado, canal próprio vs. terceiro).

## Guardrails de trabalho dos agentes

- **Scripts sempre conservadores** em contas gratuitas: ritmo fixo bem
  abaixo do limite do serviço, nunca subir sozinho, parar/reduzir ao
  primeiro sinal de freio (429/rate limit). Velocidade nunca vale o
  risco de bloqueio ou restrição da conta.
- **Nada externo sem aprovação:** antes de enviar qualquer coisa
  (e-mail, mensagem, post, formulário), mostrar o rascunho completo
  (destinatários, assunto, corpo, anexos, remetente) e esperar o
  "pode enviar" explícito do Marcelo. Discussão e pedido de
  modificação não são aprovação de envio.
- **GitHub-first / economia de tokens:** inventário por listagem e
  grep direcionado; ler só arquivos relevantes ou trechos com
  incoerência; validação pesada no CI, não local, salvo pedido.
- Checkout local principal do Marcelo (Windows): `D:\DJ\Scripts\djzeneyer`,
  sincronizado com a `main`. Após merge de PR de documentação,
  sincronizar essa pasta. Pastas vizinhas `djzeneyer-*` parecem
  worktrees antigos de PRs: inventariar antes de qualquer limpeza e
  **não apagar** sem decisão dele.

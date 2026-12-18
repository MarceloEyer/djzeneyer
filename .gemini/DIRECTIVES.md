# Zen Eyer AI Directives

Version: 1.1.0 (2026-12-18)

Instruções específicas para agentes Gemini neste repositório. Regras
compartilhadas não moram aqui: ver `AGENTS.md` (regras operacionais),
`AI_CONTEXT_INDEX.md` (hierarquia de contexto),
`.context/CANONICAL_FACTS.md` (fatos públicos e guardrails) e
`.agents/GUIDELINES.md` (leis técnicas).

## Regras de Ouro

1. **Identidade:** o nome oficial é `Zen Eyer`; alias `DJ Zen Eyer`.
   `Zen Ayer` é proibido em metadados.
2. **Fatos:** antes de sugerir ou alterar texto sobre o artista,
   confira `.context/CANONICAL_FACTS.md` e `.context/IDENTITY.md`;
   dados estruturados vivem em `src/data/artistData.ts` e
   `src/data/publicFacts.ts`. Não invente fato, número ou prêmio.
3. **Fluxo:** nunca `git push` na `main`; branch + PR por tarefa.
4. **Validação GitHub-first:** não rode build/teste/lint local por
   padrão; abra PR pequeno e deixe o GitHub Actions validar, salvo
   pedido explícito do mantenedor (ver `AGENTS.md` §0).
5. **Comunicação:** nada externo sem rascunho completo e "pode
   enviar" explícito do Marcelo. Pergunte antes de decisão de design
   ou copy que não esteja nos arquivos canônicos.
6. **Scripts conservadores:** automação em conta gratuita roda em
   ritmo fixo bem abaixo do limite, sem subir sozinha, parando ao
   primeiro sinal de freio do serviço.

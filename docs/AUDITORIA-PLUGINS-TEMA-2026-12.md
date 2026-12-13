# Auditoria dos plugins e do tema contra PHP 8.5, WordPress 7.2 e WooCommerce 11.3

Data: 11/dez/2026. Escopo: plugins `zen-*`, `zeneyer-auth`, `zengame` e tema headless `djzeneyer`. Nenhuma alteração de código foi feita.

Ambiente de referência (lido do servidor Hostinger): PHP 8.5.13, WordPress core 7.2, WooCommerce 11.3.2, GamiPress 8.2.5, LiteSpeed Cache 7.9.5, Polylang 3.9.3, MailPoet 5.48.0.

## 1. Resultado geral

Nenhum problema bloqueante de compatibilidade foi encontrado. O código não usa funções removidas do PHP, não cria reembolsos via REST do WooCommerce e não usa o endpoint MCP que o WooCommerce 11.3 retira. Os achados abaixo são de metadados, consistência e revisão de segurança.

## 2. Compatibilidade (baixo risco)

| # | Achado | Onde | Ação sugerida |
|---|---|---|---|
| C1 | Nenhuma função removida ou deprecada do PHP encontrada (`create_function`, `each`, `mysql_*`, `utf8_encode`, `FILTER_SANITIZE_STRING`, `strftime`, `money_format`, `$HTTP_RAW_POST_DATA`). | `plugins/`, `inc/` | Nenhuma. |
| C2 | Pedidos usam `wc_get_orders()` (compatível com HPOS). | `zengame/includes/Core/class-zengame-engine.php`, `zeneyer-auth/includes/API/class-rest-routes.php` | Nenhuma. |
| C3 | Não há criação de reembolso via REST nem uso de `woocommerce/mcp`. | — | Nenhuma. |
| C4 | Cabeçalho `Requires at least: 7.1.1` em 6 plugins. Não há código que exija 7.2, então por regra do projeto o valor fica como está. | 6 plugins | Nenhuma. |
| C5 | O código PHP, o `composer.json`, o `composer.lock` e o job de qualidade estão alinhados com PHP 8.5: `composer.json` exige **>=8.5**, `platform: 8.5.0` e `.github/workflows/quality-gate.yml` usa PHP 8.5. | plugins, Composer e CI | Manter alinhados em futuras atualizações; não elevar o requisito sem validação correspondente no CI. |
| C6 | `zen-bit` e `zen-plugins-overview` não têm `Requires at least` nem `Requires PHP`. | `zen-bit.php`, `zen-plugins-overview.php` | Adicionar cabeçalhos. |
| C7 | No snapshot original da auditoria, os cabeçalhos não declaravam `Tested up to`. A atualização correspondente está sendo tratada separadamente no PR #1019. | plugins | Manter `Tested up to: 7.2` somente onde a versão foi realmente testada; não alterar `Requires at least` sem incompatibilidade comprovada. |
| C8 | Versão do tema inconsistente: `functions.php` diz `15.0.3`, `header.php` diz `3.1.0`. | `functions.php`, `header.php` | Unificar em uma versão. |

## 3. Revisão de segurança (prioridade média)

**S1. Contagem textual: 31 ocorrências de `'permission_callback' => '__return_true'` no código.** Esse número conta linhas de texto, não rotas registradas. Uma chamada a `register_rest_route` pode registrar várias rotas (aliases), então o total real de rotas públicas é outro e precisa ser contado no código expandido. Qualquer rota com esse callback pode ser chamada por qualquer pessoa. Muitas são leituras públicas legítimas (SEO, eventos), mas algumas tocam autenticação ou comércio e precisam ser revisadas uma a uma.

Rotas que merecem revisão primeiro:
- `plugins/zeneyer-auth/includes/API/class-rest-routes.php` (linhas 44 a 179): rotas públicas de autenticação, incluindo as de redefinição de senha `/auth/password/reset` e `/auth/password/set` (linhas 169 a 179). O logout público está explicado no comentário; as demais precisam de checagem.
- `plugins/zen-commerce/includes/class-rest-controller.php` (linhas 18, 34, 44): 3 rotas públicas de comércio.
- `plugins/zen-bit/zen-bit.php` (linhas 102 a 139): 4 rotas públicas.
- `plugins/zen-seo-lite/includes/class-zen-seo-rest-api.php` (linhas 107 a 128): 4 rotas públicas de SEO. Provavelmente legítimas, confirmar que não expõem dados internos.

Para cada rota: decidir se é leitura pública intencional. Toda rota não pública precisa exigir identidade e autorização adequada (capability ou usuário autenticado). Nonce sozinho não serve para controle de acesso; use-o só como proteção adicional contra CSRF, quando aplicável.

**S2. Não rodei análise estática completa.** Os números acima vêm de contagem por texto, não de um scanner. Antes de mudar, a linha de base deve sair do CI ou do workflow de auditoria de manutenção do GitHub, não de execução local.

## 4. Melhorias de recursos (a confirmar)

Não consegui ler a lista completa de deprecações e novos APIs do WordPress 7.2. A Field Guide oficial (make.wordpress.org/core/wordpress-7-2-field-guide/) não foi acessível pela busca. Por isso, não listo recursos novos específicos do 7.2 como "recomendados". Antes de adotar algo, ler a Field Guide e as dev notes da 7.2.

Do WooCommerce 11.3 (que temos instalado), vale checar se `woocommerce_product_filter_params` ou o filtro de relação de itens no carrinho ajuda o `zen-commerce`. Isso precisa de leitura do código do plugin, que ainda não foi feita.

## 5. O que não foi verificado

- Não executei linter, testes nem análise estática. A validação fica para o CI do GitHub e para o staging, conforme a política do repositório.
- Não li o tema por completo; a auditoria foi por padrões e cabeçalhos.
- A versão do WooCommerce usada para a comparação é a lida no servidor (11.3.2).

## 6. Próximo passo sugerido

1. Aprovar as correções de metadados (C6 a C8). C4 fica sem mudança pela regra do projeto. C5 depende da atualização do CI.
2. Revisar as rotas de S1 uma a uma, começando por `zeneyer-auth`, incluindo as rotas de redefinição de senha.
3. Obter a linha de base pelo GitHub (CI e workflow de auditoria de manutenção) antes de qualquer mudança de código.

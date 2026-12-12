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
| C4 | Cabeçalho `Requires at least: 7.1.1` nos plugins que declaram, mas o site roda 7.2. | 7 plugins | Subir para `7.2`. |
| C5 | Cabeçalho `Requires PHP` diverge: plugins declaram **8.5**; `composer.json` exige **>=8.3** (`platform: 8.3.0`). | plugins vs `composer.json` | Escolher um valor. Recomendo 8.5, que é o que o servidor roda. Alinhar `composer.json`. |
| C6 | `zen-bit` e `zen-plugins-overview` não têm `Requires at least` nem `Requires PHP`. | `zen-bit.php`, `zen-plugins-overview.php` | Adicionar cabeçalhos. |
| C7 | Nenhum plugin tem `Tested up to`. | todos | Adicionar `Tested up to: 7.2`. |
| C8 | Versão do tema inconsistente: `functions.php` diz `15.0.3`, `header.php` diz `3.1.0`. | `functions.php`, `header.php` | Unificar em uma versão. |

## 3. Revisão de segurança (prioridade média)

**S1. 31 de 46 rotas REST usam `permission_callback => '__return_true'`.** Isso significa que qualquer pessoa pode chamar essas rotas. Muitas são leituras públicas legítimas (SEO, eventos), mas algumas tocam autenticação ou comércio e precisam ser revisadas uma a uma.

Rotas que merecem revisão primeiro:
- `plugins/zeneyer-auth/includes/API/class-rest-routes.php` (linhas 60 a 125): 8 rotas públicas de autenticação. O logout público está explicado no comentário; as demais precisam de checagem.
- `plugins/zen-commerce/includes/class-rest-controller.php` (linhas 18, 34, 44): 3 rotas públicas de comércio.
- `plugins/zen-bit/zen-bit.php` (linhas 102 a 139): 4 rotas públicas.
- `plugins/zen-seo-lite/includes/class-zen-seo-rest-api.php` (linhas 107 a 128): 4 rotas públicas de SEO. Provavelmente legítimas, confirmar que não expõem dados internos.

Para cada rota: decidir se é leitura pública intencional. Se não for, trocar por checagem de capability ou nonce.

**S2. Não rodei análise estática completa.** Os números acima vêm de contagem por texto, não de um scanner. Antes de mudar, rodar `npm run security:check` e `composer php:stan`.

## 4. Melhorias de recursos (a confirmar)

Não consegui ler a lista completa de deprecações e novos APIs do WordPress 7.2. A Field Guide oficial (make.wordpress.org/core/wordpress-7-2-field-guide/) não foi acessível pela busca. Por isso, não listo recursos novos específicos do 7.2 como "recomendados". Antes de adotar algo, ler a Field Guide e as dev notes da 7.2.

Do WooCommerce 11.3 (que temos instalado), vale checar se `woocommerce_product_filter_params` ou o filtro de relação de itens no carrinho ajuda o `zen-commerce`. Isso precisa de leitura do código do plugin, que ainda não foi feita.

## 5. O que não foi verificado

- Não executei `php -l` nem testes. O projeto tem PHP 8.4.21 local, mas não há PHP 8.5 local. A validação por execução fica para o staging.
- Não li o tema por completo; a auditoria foi por padrões e cabeçalhos.
- A versão do WooCommerce usada para a comparação é a lida no servidor (11.3.2).

## 6. Próximo passo sugerido

1. Aprovar as correções de metadados (C4 a C8). São baixo risco e podem ir num único commit.
2. Revisar as rotas de S1 uma a uma, começando por `zeneyer-auth`.
3. Rodar `npm run security:check` e `composer php:check` como linha de base antes de qualquer mudança.

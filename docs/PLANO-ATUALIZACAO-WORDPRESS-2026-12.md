# Plano de atualização: WordPress, plugins e tema (dez/2026)

Status: **planejamento apenas**. Nenhuma atualização foi aplicada.

## 1. Estado real do servidor (Hostinger, somente leitura, lido em 11/dez/2026)

- Hospedagem: site `djzeneyer.com`, conta `u790739895`, tipo WordPress.
- **PHP 8.5.13** (suportado). `memory_limit` 1536M, `max_execution_time` 360.
- **WordPress core 7.2**, sem vulnerabilidades conhecidas. Hostinger não lista atualização de core pendente.
- Idioma do site: pt_BR.

### Plugins instalados

| Plugin | Versão instalada | Status | Vulnerabilidades (Hostinger) | Atualização pendente (Hostinger) |
|---|---|---|---|---|
| WooCommerce | 11.3.2 | ativo | nenhuma | nenhuma |
| GamiPress | 8.2.5 | ativo | nenhuma | nenhuma |
| LiteSpeed Cache | 7.9.5 | ativo | nenhuma | nenhuma |
| MailPoet | 5.48.0 | ativo | nenhuma | nenhuma |
| Polylang | 3.9.3 | ativo | nenhuma | nenhuma |
| AI (ai) | 1.6.0 | ativo | nenhuma | nenhuma |
| AI Provider for Anthropic | 1.0.6 | ativo | nenhuma | nenhuma |
| AI Provider for OpenAI | 1.3.1 | ativo | nenhuma | nenhuma |
| zen-bit (Bandsintown Events) | 3.1.0 | ativo | nenhuma | próprio |
| zeneyer-auth (Auth Pro) | 2.4.2 | ativo | nenhuma | próprio |
| zengame (Game Pro) | 1.4.0 | ativo | nenhuma | próprio |
| zen-seo-lite (SEO Lite Pro) | 8.1.1 | ativo | nenhuma | próprio |
| zen-private-music-delivery | 0.1.0 | ativo | nenhuma | próprio |
| zen-plugins-overview | 3.0.0 | ativo | nenhuma | próprio |
| zen-commerce | 1.1.0 | **inativo** | nenhuma | próprio |
| zen-mailer | 1.0.0 | **inativo** | nenhuma | próprio |
| PB Integrações (PagBank Connect) | 5.2.1 | **inativo** | nenhuma | terceiro |

Observação: o Hostinger marca "nenhuma atualização" para todos os plugins de terceiros. Esse dado é do momento da leitura; confirmar no painel do WordPress antes de aplicar.

## 2. Correção em relação à versão anterior deste plano

A primeira versão deste documento estava errada em dois pontos, porque foi escrita antes de ler o servidor:

- **WordPress não está na 7.1.** Está na 7.2, então o aviso de segurança da 7.1.4 não se aplica.
- **As versões que eu tinha como "mais novas" estavam desatualizadas.** O servidor já roda WooCommerce 11.3.2, LiteSpeed 7.9.5, Polylang 3.9.3, MailPoet 5.48.0 e GamiPress 8.2.5. A pesquisa de changelogs continua útil para entender o que mudou, mas a base de comparação é a versão instalada acima.

## 3. Pontos de atenção

- **Plugins inativos** (`zen-commerce`, `zen-mailer`, `PB Integrações`): decidir se ficam instalados ou se são removidos. Um plugin inativo ainda é código exposto no servidor.
- **Cache**: LiteSpeed + Memcached + Cloudflare (ver `project_cache_strategy` e `project_cf_asset_429_cache`). Qualquer atualização do LiteSpeed ou ajuste de cache exige purge e checagem de headers depois.
- **Plugins de IA** (AI, Anthropic, OpenAI): verificar se estão em uso. Se não estiverem, remover reduz superfície.
- **Polylang 3.9+** exige WordPress 6.8 ou superior. Com 7.2 está ok.

## 4. Fases propostas

**Fase 0: backup (obrigatório antes de qualquer mudança).**
- Backup completo de arquivos e banco pelo painel do Hostinger. Confirmar que o backup restaura.

**Fase 1: verificação de versões mais novas (antes de decidir).**
- Confirmar no painel do WordPress se há versão mais nova que a instalada em cada plugin de terceiro. O Hostinger mostrou "nenhuma", mas ele pode estar com cache.
- Ler changelog oficial só das versões que forem subir de versão.

**Fase 2: staging.**
- Criar staging no Hostinger (painel) e aplicar as mudanças lá primeiro.
- Testar: checkout WooCommerce, login (zeneyer-auth), entrega de música (zen-private-music-delivery), e-mails (MailPoet), SEO (zen-seo-lite), endpoints `/wp-json/` e `/api/`, gamificação (GamiPress).
- No repositório: `npm run build:full`, `npm run seo:check`, `npm run security:check`, `npm run facts:check`.

**Fase 3: produção.**
- Janela de baixo tráfego. Subir um grupo por vez: terceiros primeiro, depois plugins próprios.
- Após cada grupo: purgar LiteSpeed e Cloudflare, checar `/wp-json/` e `/feed/`.

**Fase 4: plugins próprios e tema.**
- Plugins `zen-*`, `zeneyer-auth`, `zengame` são código do repositório, não do WordPress.org.
- Rodar `composer php:check` (lint, PHPStan, PHPUnit) e `npm test`.
- Tema `djzeneyer` 15.0.3: revisar dependências npm com `npm outdated`.

## 5. Decisões que precisam de você

1. ~~Manter ou remover os 3 plugins inativos?~~ **Decidido: manter** (zen-commerce, zen-mailer, PB Integrações continuam instalados e inativos).
2. Os plugins de IA (AI, Anthropic, OpenAI) estão em uso?
3. Há staging no Hostinger já criado, ou devo orientar a criação?

## 6. Limitações

- Dados do servidor são de uma leitura única (11/dez/2026). Não há histórico de atualizações.
- Não consegui listar a versão exata de cada tema ativo; a lista de temas não foi lida nesta sessão.
- Changelogs de terceiros da pesquisa pública estão defasados em relação ao que está instalado; use a página oficial de cada plugin.

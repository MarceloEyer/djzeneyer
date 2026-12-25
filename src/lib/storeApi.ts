// src/lib/storeApi.ts
// Cliente da WooCommerce Store API (wc/store/v1).
//
// A Store API exige o cabeçalho `Nonce` (ação `wc_store_api`) para escrever e para
// ler o checkout. Ele NÃO é o `X-WP-Nonce` da REST API do WordPress: o valor vem
// no cabeçalho `Nonce` das próprias respostas da Store API.

import { buildApiUrl, getAuthHeaders } from '../config/api';

const NONCE_ERRORS = ['woocommerce_rest_missing_nonce', 'woocommerce_rest_invalid_nonce'];

let storeNonce = '';

const send = async (path: string, init: RequestInit): Promise<Response> => {
  // Os cabeçalhos de autenticação e o nonce prevalecem sobre os do chamador.
  const headers = new Headers(init.headers);
  new Headers(getAuthHeaders()).forEach((value, name) => headers.set(name, value));
  if (storeNonce) headers.set('Nonce', storeNonce);

  const res = await fetch(buildApiUrl(`wc/store/v1/${path}`), {
    ...init,
    headers,
    credentials: 'include',
  });
  storeNonce = res.headers.get('Nonce') || storeNonce;
  return res;
};

/** GET /cart não exige nonce e devolve um novo no cabeçalho. */
const refreshNonce = () => send('cart', { method: 'GET' });

const isNonceError = async (res: Response): Promise<boolean> => {
  if (res.status !== 401 && res.status !== 403) return false;
  const body = (await res.clone().json().catch(() => null)) as { code?: string } | null;
  return NONCE_ERRORS.includes(body?.code ?? '');
};

export const storeApiFetch = async (path: string, init: RequestInit = {}): Promise<Response> => {
  if (path !== 'cart' && !storeNonce) await refreshNonce();

  const res = await send(path, init);
  if (!(await isNonceError(res))) return res;

  // Reenvio seguro: o servidor recusou pelo nonce, antes de processar a requisição.
  storeNonce = '';
  await refreshNonce();
  return send(path, init);
};

/** Apenas para testes: o nonce vive em memória entre chamadas. */
export const resetStoreNonce = () => {
  storeNonce = '';
};

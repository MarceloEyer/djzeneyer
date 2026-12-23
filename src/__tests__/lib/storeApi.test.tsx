import React from 'react';
import { describe, it, expect, beforeEach } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { http, HttpResponse } from 'msw';
import { server } from '../../test/mocks/server';
import { REST_BASE, mockCart } from '../../test/mocks/fixtures';
import { resetStoreNonce, storeApiFetch } from '../../lib/storeApi';
import { useSubmitOrderMutation } from '../../hooks/useMutations';

const cartWithNonce = (nonce: string) =>
  http.get(`${REST_BASE}/wc/store/v1/cart`, () =>
    HttpResponse.json(mockCart, { headers: { Nonce: nonce } })
  );

describe('storeApiFetch', () => {
  beforeEach(() => resetStoreNonce());

  it('obtém o nonce no carrinho e o envia no cabeçalho Nonce', async () => {
    let sent: string | null = null;
    server.use(
      cartWithNonce('store-1'),
      http.post(`${REST_BASE}/wc/store/v1/cart/add-item`, ({ request }) => {
        sent = request.headers.get('Nonce');
        return HttpResponse.json(mockCart);
      })
    );

    await storeApiFetch('cart/add-item', { method: 'POST', body: '{}' });

    expect(sent).toBe('store-1');
  });

  it('renova o nonce recusado e reenvia uma única vez', async () => {
    const sent: (string | null)[] = [];
    let issued = 0;
    server.use(
      http.get(`${REST_BASE}/wc/store/v1/cart`, () =>
        HttpResponse.json(mockCart, { headers: { Nonce: `store-${++issued}` } })
      ),
      http.post(`${REST_BASE}/wc/store/v1/checkout`, ({ request }) => {
        sent.push(request.headers.get('Nonce'));
        return HttpResponse.json({ code: 'woocommerce_rest_invalid_nonce' }, { status: 403 });
      })
    );

    const res = await storeApiFetch('checkout', { method: 'POST', body: '{}' });

    expect(res.status).toBe(403);
    expect(sent).toEqual(['store-1', 'store-2']);
  });

  it('não reenvia o pedido após erro do servidor, mesmo com retry padrão', async () => {
    let posts = 0;
    server.use(
      cartWithNonce('store-1'),
      http.post(`${REST_BASE}/wc/store/v1/checkout`, () => {
        posts += 1;
        return HttpResponse.json({ message: 'boom' }, { status: 500 });
      })
    );
    const client = new QueryClient({ defaultOptions: { mutations: { retry: 1, retryDelay: 0 } } });
    const { result } = renderHook(() => useSubmitOrderMutation(), {
      wrapper: ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    });

    act(() => {
      result.current.mutate({ billing_address: {}, shipping_address: {}, payment_method: 'bacs' });
    });
    await waitFor(() => expect(result.current.isError).toBe(true));

    expect(posts).toBe(1);
  });
});

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { StoreCartSchema } from '../../lib/storeCart';
import CheckoutPage from '../../pages/CheckoutPage';

const { submit, state } = vi.hoisted(() => ({
  submit: vi.fn(),
  state: { cart: undefined as unknown },
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'pt' } }),
}));
vi.mock('../../components/HeadlessSEO', () => ({ HeadlessSEO: () => null }));
vi.mock('../../hooks/useAuthenticatedQueries', () => ({
  useCartQuery: () => ({ data: state.cart, isLoading: false }),
  useCheckoutQuery: () => ({ data: undefined }),
}));
vi.mock('../../hooks/useMutations', () => ({
  useSubmitOrderMutation: () => ({ mutateAsync: submit, isPending: false }),
  useClearCartMutation: () => ({
    mutate: (_: unknown, options: { onSettled: () => void }) => options.onSettled(),
  }),
}));

const buildCart = (methods: string[]) =>
  StoreCartSchema.parse({
    items: [
      {
        key: 'a',
        id: 1,
        name: 'Ingresso',
        quantity: 1,
        totals: { line_subtotal: '1250', line_subtotal_tax: '0' },
      },
    ],
    totals: {
      total_items: '1250',
      total_discount: '250',
      total_price: '1000',
      currency_code: 'BRL',
      currency_minor_unit: 2,
    },
    needs_payment: true,
    payment_methods: methods,
  });

const view = () => (
  <MemoryRouter>
    <CheckoutPage />
  </MemoryRouter>
);
const submitForm = () => fireEvent.submit(document.getElementById('checkout-form')!);
const money = (text: string | null) => text?.replace(/\s/g, ' ');

describe('CheckoutPage', () => {
  beforeEach(() => {
    submit.mockReset().mockResolvedValue({});
  });

  it('converte a menor unidade e separa subtotal, desconto e total', () => {
    state.cart = buildCart(['bacs']);
    render(view());

    expect(money(screen.getByTestId('cart-subtotal').textContent)).toContain('R$ 12,50');
    expect(money(screen.getByTestId('cart-discount').textContent)).toContain('-R$ 2,50');
    expect(money(screen.getByTestId('cart-total').textContent)).toContain('R$ 10,00');
  });

  it('envia o método marcado sem exigir clique', () => {
    state.cart = buildCart(['bacs']);
    render(view());
    submitForm();

    expect(submit).toHaveBeenCalledWith(expect.objectContaining({ payment_method: 'bacs' }));
  });

  it('envia o método escolhido e volta a um válido se ele sair da lista', () => {
    state.cart = buildCart(['bacs', 'cod']);
    render(view());
    fireEvent.click(screen.getByDisplayValue('cod'));
    submitForm();
    expect(submit).toHaveBeenLastCalledWith(expect.objectContaining({ payment_method: 'cod' }));

    state.cart = buildCart(['bacs']);
    // A página é memoizada: digitar num campo força a releitura do carrinho.
    fireEvent.change(document.getElementById('checkout-city')!, { target: { value: 'Rio' } });
    expect(screen.queryByDisplayValue('cod')).toBeNull();
    submitForm();
    expect(submit).toHaveBeenLastCalledWith(expect.objectContaining({ payment_method: 'bacs' }));
  });

  it('mostra o sucesso em vez de navegar para order-received', async () => {
    submit.mockResolvedValue({
      payment_result: { redirect_url: 'https://djzeneyer.com/checkout/order-received/7/?key=k' },
    });
    state.cart = buildCart(['bacs']);
    render(view());
    submitForm();

    expect(await screen.findByText('common.checkout.success_title')).toBeTruthy();
  });

  it('avisa para conferir o e-mail quando a resposta se perde, sem reenviar', async () => {
    submit.mockRejectedValue(new TypeError('Failed to fetch'));
    const alert = vi.spyOn(window, 'alert').mockImplementation(() => {});
    state.cart = buildCart(['bacs']);
    render(view());
    submitForm();

    await waitFor(() => expect(alert).toHaveBeenCalledWith('common.checkout.unconfirmed_error'));
    expect(submit).toHaveBeenCalledTimes(1);
  });

  it('não envia quando não há método disponível', () => {
    state.cart = buildCart([]);
    render(view());
    vi.spyOn(window, 'alert').mockImplementation(() => {});
    submitForm();

    expect(screen.getByText('common.checkout.no_payments')).toBeTruthy();
    expect(submit).not.toHaveBeenCalled();
  });
});

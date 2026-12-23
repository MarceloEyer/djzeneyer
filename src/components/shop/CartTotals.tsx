import React from 'react';
import { useTranslation } from 'react-i18next';
import { formatStoreAmount, sumStoreAmounts } from '../../utils/currency';
import type { StoreCartTotals } from '../../lib/storeCart';

interface CartTotalsProps {
  totals: StoreCartTotals | undefined;
  /** Texto do frete enquanto ele ainda não foi calculado. */
  pendingShippingLabel?: string;
}

/** Resumo de valores usado no carrinho e no checkout. */
export const CartTotals: React.FC<CartTotalsProps> = ({ totals, pendingShippingLabel }) => {
  const { t, i18n } = useTranslation();
  if (!totals) return null;

  const locale = i18n.language.startsWith('pt') ? 'pt-BR' : 'en-US';
  const format = (value: string | number) => formatStoreAmount(value, totals, locale);

  const subtotal = sumStoreAmounts(totals.total_items, totals.total_items_tax);
  const discount = sumStoreAmounts(totals.total_discount, totals.total_discount_tax);
  const fees = sumStoreAmounts(totals.total_fees, totals.total_fees_tax);
  const hasShipping = totals.total_shipping != null;
  const shipping = sumStoreAmounts(totals.total_shipping, totals.total_shipping_tax);

  const row = (label: string, value: string, testId: string) => (
    <div className="flex justify-between text-text/70" data-testid={testId}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );

  return (
    <>
      <div className="space-y-2 mb-4 text-sm">
        {row(t('common.cart.subtotal'), format(subtotal), 'cart-subtotal')}
        {discount > 0 && row(t('common.cart.discount'), `-${format(discount)}`, 'cart-discount')}
        {fees !== 0 && row(t('common.cart.fees'), format(fees), 'cart-fees')}
        {hasShipping && row(t('common.cart.shipping'), format(shipping), 'cart-shipping')}
        {!hasShipping && pendingShippingLabel &&
          row(t('common.cart.shipping'), pendingShippingLabel, 'cart-shipping')}
      </div>
      <div className="flex justify-between text-xl font-bold border-t border-border/10 pt-4 mb-6" data-testid="cart-total">
        <span>{t('common.cart.total')}</span>
        <span className="text-primary">{format(totals.total_price)}</span>
      </div>
    </>
  );
};

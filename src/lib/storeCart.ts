// src/lib/storeCart.ts
// Contrato do carrinho da Store API. Valores monetários são strings na menor
// unidade da moeda (ex.: "1250" com currency_minor_unit 2 = 12,50).

import { z } from 'zod';

const amount = z.string().optional();

const PaymentMethodSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
});

const CartItemSchema = z.looseObject({
  key: z.string(),
  id: z.number(),
  name: z.string(),
  quantity: z.number(),
  images: z.array(z.looseObject({ src: z.string() })).optional(),
  totals: z.looseObject({ line_subtotal: z.string(), line_subtotal_tax: amount }),
});

const CartTotalsSchema = z.looseObject({
  total_price: z.string(),
  total_items: amount,
  total_items_tax: amount,
  total_discount: amount,
  total_discount_tax: amount,
  total_fees: amount,
  total_fees_tax: amount,
  total_shipping: z.string().nullish(),
  total_shipping_tax: z.string().nullish(),
  currency_code: z.string().default('BRL'),
  currency_minor_unit: z.number().int().min(0).default(2),
});

export const StoreCartSchema = z.looseObject({
  items: z.array(CartItemSchema),
  items_count: z.number().optional(),
  totals: CartTotalsSchema,
  needs_payment: z.boolean().optional(),
  needs_shipping: z.boolean().optional(),
  payment_methods: z.array(z.string()).optional(),
  extensions: z
    .looseObject({
      zen_commerce: z.looseObject({ payment_methods: z.array(PaymentMethodSchema) }).optional(),
    })
    .optional(),
});

export type StoreCart = z.infer<typeof StoreCartSchema>;
export type StoreCartTotals = StoreCart['totals'];
export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;

/**
 * A Store API decide quais métodos estão disponíveis (ids); título e descrição
 * vêm da extensão do plugin Zen Commerce. Sem a extensão, o id é exibido.
 */
export const getPaymentMethods = (cart: StoreCart | undefined): PaymentMethod[] => {
  const details = cart?.extensions?.zen_commerce?.payment_methods ?? [];
  return (cart?.payment_methods ?? []).map(
    (id) => details.find((method) => method.id === id) ?? { id, title: id, description: '' }
  );
};

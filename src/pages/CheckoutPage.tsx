import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { getLocalizedRoute, normalizeLanguage } from '../config/routes';
import { Lock, CheckCircle, AlertCircle } from 'lucide-react';
import { HeadlessSEO } from '../components/HeadlessSEO';
import { useCartQuery, useCheckoutQuery } from '../hooks/useAuthenticatedQueries';
import { useClearCartMutation, useSubmitOrderMutation } from '../hooks/useMutations';
import { sanitizeHtml, safeRedirect } from '../utils/sanitize';
import { formatStoreAmount, sumStoreAmounts } from '../utils/currency';
import { getPaymentMethods } from '../lib/storeCart';
import { CartTotals } from '../components/shop/CartTotals';
import { logger } from '../lib/logger';

const CheckoutPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const currentLang = React.useMemo(() => normalizeLanguage(i18n.language), [i18n.language]);
  const isPortuguese = i18n.language.startsWith('pt');

  const { data: cart, isLoading: cartLoading } = useCartQuery();
  const { data: checkoutData } = useCheckoutQuery();
  const clearCart = useClearCartMutation();
  const submitOrder = useSubmitOrderMutation();

  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    zip: '',
    country: '',
  });
  const [orderSuccess, setOrderSuccess] = useState(false);
  const billingHydrated = useRef(false);

  // O carrinho informa os métodos disponíveis; a seleção manual só vale enquanto
  // o método continuar na lista.
  const paymentMethods = getPaymentMethods(cart);
  const paymentMethod = paymentMethods.some((method) => method.id === selectedPaymentMethod)
    ? selectedPaymentMethod
    : paymentMethods[0]?.id ?? '';
  const needsPayment = cart?.needs_payment !== false;

  // Sync billing address from checkout query.
  // The billing address hydration is guarded by a ref so it only runs once —
  // subsequent React Query refetches will not overwrite user edits.
  React.useEffect(() => {
    if (!checkoutData) return;

    if (checkoutData.billing_address && !billingHydrated.current) {
      billingHydrated.current = true;
      const ba = checkoutData.billing_address;
      setFormData((prev) => ({
        ...prev,
        firstName: ba.first_name || '',
        lastName: ba.last_name || '',
        email: ba.email || '',
        phone: ba.phone || '',
        address: ba.address_1 || '',
        city: ba.city || '',
        state: ba.state || '',
        zip: ba.postcode || '',
        country: ba.country || '',
      }));
    }
  }, [checkoutData]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (needsPayment && !paymentMethod) {
      alert(t('common.checkout.select_payment'));
      return;
    }

    try {
      const data = await submitOrder.mutateAsync({
        billing_address: {
          first_name: formData.firstName,
          last_name: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          address_1: formData.address,
          city: formData.city,
          state: formData.state,
          postcode: formData.zip,
          country: formData.country,
        },
        shipping_address: {
          first_name: formData.firstName,
          last_name: formData.lastName,
          address_1: formData.address,
          city: formData.city,
          state: formData.state,
          postcode: formData.zip,
          country: formData.country,
        },
        payment_method: paymentMethod,
      });

      // Métodos offline (bacs, cod) apontam para a página "order-received" do
      // WooCommerce, que o front headless não tem: o sucesso é exibido aqui.
      const redirectUrl = data.payment_result?.redirect_url;
      if (redirectUrl && !redirectUrl.includes('/order-received/')) {
        window.location.href = safeRedirect(
          redirectUrl,
          getLocalizedRoute('shop', currentLang)
        );
      } else {
        // Order placed successfully — clear the cart but treat failure as non-fatal.
        // Navigate to the success state regardless of whether cart clear succeeds.
        clearCart.mutate(undefined, {
          onSettled: () => setOrderSuccess(true),
        });
      }
    } catch (error) {
      logger.error('CHECKOUT_PAGE', 'Checkout error', { error: String(error) });
      // Sem resposta legível (rede caiu, 502 em HTML) o pedido pode ter sido criado.
      if (error instanceof TypeError || error instanceof SyntaxError) {
        alert(t('common.checkout.unconfirmed_error'));
        return;
      }
      alert(error instanceof Error ? error.message : t('common.checkout.generic_error'));
    }
  };

  if (cartLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-text">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (orderSuccess) {
    return (
      <div className="min-h-screen pt-24 pb-12 bg-background text-text flex flex-col items-center justify-center text-center px-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-surface p-8 rounded-2xl border border-primary/20 max-w-md w-full"
        >
          <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle size={40} className="text-primary" />
          </div>
          <h1 className="text-3xl font-bold mb-4 font-display">{t('common.checkout.success_title')}</h1>
          <p className="text-text/70 mb-8">{t('common.checkout.success_desc')}</p>
          <Link to={getLocalizedRoute('shop', currentLang)} className="btn btn-primary w-full">
            {t('common.checkout.back_shop')}
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <>
      <HeadlessSEO
        title={t('common.checkout.title')}
        description={t('common.checkout.description')}
        noindex
        isHomepage={false}
      />

      <div className="min-h-screen pt-24 pb-12 bg-background text-text">
        <div className="container mx-auto px-4 max-w-6xl">
          <h1 className="text-3xl font-bold mb-8 font-display">{t('common.checkout.title')}</h1>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-surface p-6 md:p-8 rounded-xl border border-border/10 mb-8"
              >
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center text-sm">1</span>
                  {t('common.checkout.billing')}
                </h2>

                <form id="checkout-form" onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="checkout-first-name" className="block text-sm text-text/60 mb-1">{t('common.form.first_name')}</label>
                      <input type="text" id="checkout-first-name" name="firstName" required
                        className="w-full bg-background/20 border border-border/10 rounded-lg p-3 text-text focus:border-primary focus:outline-none transition-colors"
                        value={formData.firstName} onChange={handleInputChange} autoComplete="given-name" />
                    </div>
                    <div>
                      <label htmlFor="checkout-last-name" className="block text-sm text-text/60 mb-1">{t('common.form.last_name')}</label>
                      <input type="text" id="checkout-last-name" name="lastName" required
                        className="w-full bg-background/20 border border-border/10 rounded-lg p-3 text-text focus:border-primary focus:outline-none transition-colors"
                        value={formData.lastName} onChange={handleInputChange} autoComplete="family-name" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="checkout-email" className="block text-sm text-text/60 mb-1">{t('common.form.email')}</label>
                      <input type="email" id="checkout-email" name="email" required
                        className="w-full bg-background/20 border border-border/10 rounded-lg p-3 text-text focus:border-primary focus:outline-none transition-colors"
                        value={formData.email} onChange={handleInputChange} autoComplete="email" />
                    </div>
                    <div>
                      <label htmlFor="checkout-phone" className="block text-sm text-text/60 mb-1">{t('common.form.phone')}</label>
                      <input type="tel" id="checkout-phone" name="phone"
                        className="w-full bg-background/20 border border-border/10 rounded-lg p-3 text-text focus:border-primary focus:outline-none transition-colors"
                        value={formData.phone} onChange={handleInputChange} autoComplete="tel" />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="checkout-address" className="block text-sm text-text/60 mb-1">{t('common.form.address')}</label>
                    <input type="text" id="checkout-address" name="address" required
                      className="w-full bg-background/20 border border-border/10 rounded-lg p-3 text-text focus:border-primary focus:outline-none transition-colors"
                      value={formData.address} onChange={handleInputChange} autoComplete="street-address" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="checkout-city" className="block text-sm text-text/60 mb-1">{t('common.form.city')}</label>
                      <input type="text" id="checkout-city" name="city" required
                        className="w-full bg-background/20 border border-border/10 rounded-lg p-3 text-text focus:border-primary focus:outline-none transition-colors"
                        value={formData.city} onChange={handleInputChange} autoComplete="address-level2" />
                    </div>
                    <div>
                      <label htmlFor="checkout-state" className="block text-sm text-text/60 mb-1">{t('common.form.state')}</label>
                      <input type="text" id="checkout-state" name="state" required
                        className="w-full bg-background/20 border border-border/10 rounded-lg p-3 text-text focus:border-primary focus:outline-none transition-colors"
                        value={formData.state} onChange={handleInputChange} autoComplete="address-level1" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="checkout-zip" className="block text-sm text-text/60 mb-1">{t('common.form.zip')}</label>
                      <input type="text" id="checkout-zip" name="zip" required
                        className="w-full bg-background/20 border border-border/10 rounded-lg p-3 text-text focus:border-primary focus:outline-none transition-colors"
                        value={formData.zip} onChange={handleInputChange} autoComplete="postal-code" />
                    </div>
                    <div>
                      <label htmlFor="checkout-country" className="block text-sm text-text/60 mb-1">{t('common.form.country')}</label>
                      <input type="text" id="checkout-country" name="country" required
                        className="w-full bg-background/20 border border-border/10 rounded-lg p-3 text-text focus:border-primary focus:outline-none transition-colors"
                        value={formData.country} onChange={handleInputChange} autoComplete="country" />
                    </div>
                  </div>
                </form>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-surface p-6 md:p-8 rounded-xl border border-border/10"
              >
                <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center text-sm">2</span>
                  {t('common.checkout.payment')}
                </h2>

                <div className="space-y-4">
                  {paymentMethods.length > 0 ? (
                    paymentMethods.map((method) => (
                      <label
                        key={method.id}
                        className={`p-4 rounded-lg border flex items-start gap-4 cursor-pointer transition-colors ${
                          paymentMethod === method.id
                            ? 'border-primary bg-primary/10'
                            : 'border-border/10 hover:border-border/30 bg-background/20'
                        }`}
                      >
                        <input
                          type="radio"
                          id={`payment-method-${method.id}`}
                          name="paymentMethod"
                          value={method.id}
                          checked={paymentMethod === method.id}
                          onChange={() => setSelectedPaymentMethod(method.id)}
                          className="mt-1"
                        />
                        <div>
                          <div className="font-semibold">{method.title}</div>
                          <div
                            className="text-xs text-text/60 mt-1"
                            dangerouslySetInnerHTML={{ __html: sanitizeHtml(method.description) }}
                          />
                        </div>
                      </label>
                    ))
                  ) : (
                    <div className="text-text/60 italic">{t('common.checkout.no_payments')}</div>
                  )}
                </div>

                <div className="mt-4 flex items-center gap-2 text-sm text-text/60">
                  <Lock size={14} />
                  {t('common.checkout.secure_msg')}
                </div>
              </motion.div>
            </div>

            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-surface p-6 rounded-xl border border-border/10 sticky top-24"
              >
                <h2 className="text-xl font-bold mb-4 border-b border-border/10 pb-4">
                  {t('common.checkout.summary')}
                </h2>

                {cart?.items && cart.items.length > 0 ? (
                  <div className="space-y-4 mb-6">
                    {cart.items.map((item) => (
                      <div key={item.key} className="flex justify-between items-start text-sm">
                        <span className="text-text/80 line-clamp-2 pr-4">{item.quantity}x {item.name}</span>
                        <span className="font-mono text-text/60">
                          {formatStoreAmount(
                            sumStoreAmounts(item.totals.line_subtotal, item.totals.line_subtotal_tax),
                            cart.totals,
                            isPortuguese ? 'pt-BR' : 'en-US'
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4 mb-4 text-text/40">
                    <AlertCircle className="mx-auto mb-2" />
                    {t('common.cart.empty')}
                  </div>
                )}

                <div className="border-t border-border/10 pt-4">
                  <CartTotals
                    totals={cart?.totals}
                    pendingShippingLabel={cart?.needs_shipping ? t('common.checkout.shipping_pending') : undefined}
                  />
                </div>

                <button
                  type="submit"
                  form="checkout-form"
                  disabled={submitOrder.isPending || !cart?.items?.length || (needsPayment && !paymentMethod)}
                  className="btn btn-primary w-full py-3 font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {submitOrder.isPending ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-border"></div>
                  ) : (
                    t('common.checkout.place_order')
                  )}
                </button>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default React.memo(CheckoutPage);

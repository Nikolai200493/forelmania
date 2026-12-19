import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { CustomerFields, Field, FormNotice } from '../components/FormFields';
import { useCart } from '../context/CartContext';
import { postForm, useSubmission } from '../hooks/useSubmission';
import { cartLines } from '../lib/cart';
import { checkoutSchema, deliveryTimes, getTomorrowDate } from '../lib/forms';
import { formatPrice } from '../lib/price';

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const [confirmedId, setConfirmedId] = useState('');
  const tomorrow = getTomorrowDate();

  const { errors, submitError, isSubmitting, handleSubmit, handleInput } = useSubmission(
    checkoutSchema,
    async customer => {
      const { orderId } = await postForm('/api/order', {
        customer, items: cartLines(items), totalPrice,
      });
      setConfirmedId(orderId);
      clearCart(items);
    },
  );

  // The successful request also empties the cart. Choose a single redirect.
  if (confirmedId) return <Navigate to={`/order-success?orderId=${encodeURIComponent(confirmedId)}`} replace />;
  if (!items.length) return <Navigate to="/catalog" replace />;

  return (
    <div className="wrap pb-20">
      <nav className="py-4 text-sm text-text-light">
        <Link to="/" className="hover:text-secondary">Главная</Link>
        <span className="breadcrumb-separator text-text-main">Оформление заказа</span>
      </nav>
      <h1 className="font-display text-3xl sm:text-5xl font-medium tracking-tight mb-8">Оформление заказа</h1>

      <form onSubmit={handleSubmit} onInput={handleInput} noValidate
        className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8">
        <fieldset disabled={isSubmitting} className="space-y-6 min-w-0">
          <section className="bg-white rounded-2xl p-5 sm:p-7 shadow-card">
            <h2 className="text-lg mb-4">Контактные данные</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <CustomerFields errors={errors} />
            </div>
          </section>
          <section className="bg-white rounded-2xl p-5 sm:p-7 shadow-card space-y-4">
            <h2 className="text-lg">Доставка</h2>
            <Field name="address" label="Адрес доставки" placeholder="Город, улица, дом, квартира"
              autoComplete="street-address" required error={errors.address} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field name="deliveryDate" label="Дата доставки" type="date" defaultValue={tomorrow}
                min={tomorrow} required error={errors.deliveryDate} />
              <Field name="deliveryTime" label="Время доставки (МСК)" options={deliveryTimes}
                required error={errors.deliveryTime} />
            </div>
            <Field name="comment" label="Комментарий к заказу" rows={3} placeholder="Пожелания, код домофона и т.д."
              error={errors.comment} />
          </section>
        </fieldset>

        <aside className="lg:sticky lg:top-[96px] lg:self-start min-w-0 bg-white rounded-2xl p-5 sm:p-7 shadow-card space-y-4">
          <h2 className="text-lg">Ваш заказ</h2>
          <div className="space-y-3 max-h-[320px] overflow-y-auto">
            {items.map(({ product, quantity }) => (
              <div key={product.id} className="flex gap-3 py-2 border-b border-border last:border-0">
                <img src={product.image} alt="" className="w-14 h-14 rounded-lg object-cover bg-bg-light shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-primary leading-tight">{product.name}</p>
                  <p className="text-xs text-text-light">{product.weight} × {quantity}</p>
                </div>
                <span className="text-sm font-bold text-primary whitespace-nowrap">
                  {formatPrice(product.price * quantity)}
                </span>
              </div>
            ))}
          </div>
          <div className="border-t border-border pt-4">
            <div className="flex items-center justify-between">
              <span className="font-semibold">За товары</span>
              <span className="font-heading text-xl font-extrabold text-primary">{formatPrice(totalPrice)}</span>
            </div>
            <p className="text-sm text-text-light mt-2">
              Стоимость <Link className="text-secondary underline" to="/delivery" target="_blank">доставки</Link> зависит от адреса. Менеджер уточнит её при подтверждении заказа.
            </p>
          </div>
          <FormNotice error={submitError} />
          <button type="submit" disabled={isSubmitting}
            className="w-full px-4 py-3.5 font-semibold rounded-full bg-accent text-white hover:bg-accent-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
            {isSubmitting ? 'Отправка…' : 'Подтвердить заказ'}
          </button>
        </aside>
      </form>
    </div>
  );
}

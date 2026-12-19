import type { ContactForm } from '../src/lib/forms.js';
import { formatPrice } from '../src/lib/price.js';
import { formatItems, type Order } from './order.js';

function customerLines({ name, phone, email }: Omit<ContactForm, 'message'>) {
  return [`👤 Имя — ${name}`, `📞 Телефон — ${phone}`, ...(email ? [`📧 Email — ${email}`] : [])];
}

async function sendMessage(lines: string[]) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) throw new Error('Telegram is not configured');

  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({
      chat_id: chatId,
      text: lines.join('\n'),
      link_preview_options: { is_disabled: true },
    }),
  });
  if (!response.ok || (await response.json()).ok !== true) {
    throw new Error('Telegram delivery failed');
  }
}

export async function notifyContact(contact: ContactForm) {
  await sendMessage([
    '📩 Новое обращение с сайта', '', ...customerLines(contact), '',
    '💬 Сообщение', contact.message,
  ]);
  return {};
}

export async function notifyOrder(orderId: string, order: Order) {
  const { customer, totalPrice } = order;
  const sheetId = process.env.GOOGLE_SHEETS_ID;
  await sendMessage([
    `🐟 Новый заказ ${orderId}`, '', ...customerLines(customer),
    `📍 Адрес — ${customer.address}`,
    `📅 Доставка — ${customer.deliveryDate} ${customer.deliveryTime}`,
    ...(customer.comment ? [`💬 Комментарий — ${customer.comment}`] : []),
    '', '📦 Товары', formatItems(order), '',
    `💰 Сумма за товары — ${formatPrice(totalPrice)}`,
    ...(sheetId ? ['', `📋 https://docs.google.com/spreadsheets/d/${sheetId}`] : []),
  ]);
}

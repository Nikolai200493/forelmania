import { auth, sheets } from 'googleapis/build/src/apis/sheets/index.js';
import { formatPrice } from '../src/lib/price.js';
import { formatItems, type Order } from './order.js';

export function sheetRow(orderId: string, order: Order) {
  const { customer, totalPrice } = order;
  const timestamp = new Date().toLocaleString('ru-RU', { timeZone: 'Europe/Moscow' });
  return [
    orderId, timestamp, customer.name, customer.phone, customer.email || '—',
    customer.address, formatItems(order), formatPrice(totalPrice), 'Новый',
    customer.deliveryDate, customer.deliveryTime, customer.comment || '',
  ];
}

export async function appendOrder(orderId: string, order: Order) {
  const spreadsheetId = process.env.GOOGLE_SHEETS_ID;
  const key = process.env.GOOGLE_SERVICE_ACCOUNT_KEY;
  if (!spreadsheetId || !key) throw new Error('Google Sheets is not configured');

  const client = sheets({
    version: 'v4',
    auth: new auth.GoogleAuth({
      credentials: JSON.parse(key),
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    }),
    timeout: 8000,
  });
  const { data } = await client.spreadsheets.get({ spreadsheetId, fields: 'sheets.properties.title' });
  const title = data.sheets?.[0]?.properties?.title;
  if (!title) throw new Error('Missing sheet');

  await client.spreadsheets.values.append({
    spreadsheetId,
    range: `'${title.replace(/'/g, "''")}'!A:L`,
    // Text submitted by customers must never be evaluated as a formula.
    valueInputOption: 'RAW',
    requestBody: { values: [sheetRow(orderId, order)] },
  });
}

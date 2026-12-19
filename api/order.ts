import { deliverOrder, orderSchema } from '../server/order.js';
import { post } from '../server/post.js';
import { appendOrder } from '../server/sheets.js';
import { notifyOrder } from '../server/telegram.js';

export default post(orderSchema, order =>
  deliverOrder(order, { Telegram: notifyOrder, 'Google Sheets': appendOrder })
);

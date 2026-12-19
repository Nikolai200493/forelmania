import type { Plugin } from 'vite';
import { contactSchema } from '../src/lib/forms.js';
import { makeOrderId, orderSchema } from './order.js';
import { post } from './post.js';

// Test the production validation rules without loading credentials or contacting providers.
export const devApi: Plugin = {
  name: 'forelmania-demo-api',
  configureServer(server) {
    server.middlewares.use('/api/order', post(orderSchema, async () => ({
      demo: true, orderId: makeOrderId('DEMO'),
    })));
    server.middlewares.use('/api/contact', post(contactSchema, async () => ({ demo: true })));
  },
};

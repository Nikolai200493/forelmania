import { contactSchema } from '../src/lib/forms.js';
import { post } from '../server/post.js';
import { notifyContact } from '../server/telegram.js';

export default post(contactSchema, notifyContact);

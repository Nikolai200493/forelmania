import { z } from 'zod';

export const deliveryTimes = [
  '09:00 - 12:00',
  '12:00 - 15:00',
  '15:00 - 18:00',
  '18:00 - 21:00',
] as const;

const moscowDate = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function getTomorrowDate(now = new Date()): string {
  const tomorrow = new Date(now);
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  return moscowDate.format(tomorrow);
}

const customerSchema = z.object({
  name: z.string().trim().min(1, 'Введите ваше имя').max(100, 'Укажите имя до 100 символов'),
  phone: z.string().trim().max(32, 'Слишком длинный номер телефона')
    .refine(phone => /^\+?[\d ()-]+$/.test(phone) && /^\d{7,15}$/.test(phone.replace(/\D/g, '')),
      'Проверьте номер телефона'),
  email: z.string().trim().max(254, 'Слишком длинный адрес почты')
    .refine(email => !email || z.email().safeParse(email).success, 'Проверьте адрес почты').optional(),
});

export const contactSchema = customerSchema.extend({
  message: z.string().trim().min(1, 'Введите сообщение').max(3000, 'Максимум 3000 символов'),
});

export const checkoutSchema = customerSchema.extend({
  address: z.string().trim().min(1, 'Введите адрес доставки').max(350, 'Максимум 350 символов'),
  deliveryDate: z.iso.date('Выберите дату доставки')
    .refine(value => value >= getTomorrowDate(), 'Доставка возможна начиная с завтрашнего дня'),
  deliveryTime: z.enum(deliveryTimes, 'Выберите время доставки'),
  comment: z.string().trim().max(750, 'Максимум 750 символов').optional(),
});

export type ContactForm = z.infer<typeof contactSchema>;
export type OrderFormData = z.infer<typeof checkoutSchema>;

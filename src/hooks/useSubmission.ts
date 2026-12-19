import { useRef, useState, type FormEvent } from 'react';
import type { ZodType } from 'zod';
import { useToast } from '../context/ToastContext';

export async function postForm(path: '/api/order' | '/api/contact', payload: object) {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).catch(() => { throw new Error('Нет связи с сервером. Проверьте подключение к интернету.'); });

  const data = await response.json().catch(() => null);
  if (!response.ok || data?.success !== true) {
    throw new Error(typeof data?.error === 'string' ? data.error : 'Сервис временно недоступен. Попробуйте позже.');
  }
  if (path === '/api/order' && (typeof data.orderId !== 'string' || !data.orderId.trim())) {
    throw new Error('Не удалось получить номер заказа. Уточните статус по телефону.');
  }
  return { demo: data.demo === true, orderId: String(data.orderId ?? '') };
}

export function useSubmission<T>(schema: ZodType<T>, onSubmit: (values: T) => Promise<void>) {
  const { addToast } = useToast();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const pending = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;

    const form = event.currentTarget;
    setSubmitError('');
    const result = schema.safeParse(Object.fromEntries(new FormData(form)));
    if (!result.success) {
      const fields: Record<string, string> = {};
      for (const issue of result.error.issues) {
        fields[String(issue.path[0])] ??= issue.message;
      }
      setErrors(fields);
      const first = form.elements.namedItem(Object.keys(fields)[0]);
      if (first instanceof HTMLElement) first.focus();
      return;
    }

    setErrors({});
    pending.current = true;
    setIsSubmitting(true);
    try {
      await onSubmit(result.data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Не удалось отправить заявку.';
      setSubmitError(message);
      addToast('error', message);
    } finally {
      pending.current = false;
      setIsSubmitting(false);
    }
  }

  function handleInput(event: FormEvent<HTMLFormElement>) {
    const field = event.target;
    const name = field instanceof HTMLElement && field.getAttribute('name');
    if (name && errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
  }

  return { errors, submitError, isSubmitting, handleSubmit, handleInput };
}

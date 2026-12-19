import clsx from 'clsx';

interface FieldProps {
  name: string;
  label: string;
  error?: string;
  required?: boolean;
  type?: 'text' | 'email' | 'tel' | 'date';
  placeholder?: string;
  autoComplete?: string;
  min?: string;
  defaultValue?: string;
  rows?: number;
  options?: readonly string[];
}

export function Field({ label, error, rows, options, type = 'text', ...props }: FieldProps) {
  const field = {
    ...props,
    id: props.name,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? `${props.name}-error` : undefined,
    className: clsx(
      'w-full min-w-0 px-4 py-2.5 border rounded-lg bg-white text-base sm:text-sm focus:ring-2 focus:ring-secondary/20',
      error ? 'border-accent' : 'border-border focus:border-secondary',
    ),
  };

  return (
    <div className="min-w-0">
      <label htmlFor={props.name} className="block text-sm font-medium text-text-main mb-1">
        {label}{props.required && ' *'}
      </label>
      {options ? (
        <select {...field}>
          {options.map(option => <option key={option}>{option}</option>)}
        </select>
      ) : rows ? (
        <textarea {...field} rows={rows} />
      ) : (
        <input {...field} type={type} />
      )}
      {error && <p id={field['aria-describedby']} className="text-sm text-red-700 mt-1">{error}</p>}
    </div>
  );
}

export function CustomerFields({ errors }: { errors: Record<string, string> }) {
  return (
    <>
      <Field name="name" label="Имя" placeholder="Ваше имя" autoComplete="name" required error={errors.name} />
      <Field name="phone" type="tel" label="Телефон" placeholder="+7 (999) 123-45-67" autoComplete="tel" required error={errors.phone} />
      <div className="sm:col-span-2">
        <Field name="email" type="email" label="Email" placeholder="email@example.com" autoComplete="email" error={errors.email} />
      </div>
    </>
  );
}

export function FormNotice({ error }: { error: string }) {
  return (
    <>
      {import.meta.env.DEV && (
        <p className="text-sm rounded-lg p-3 bg-secondary/10 text-primary">
          Тестовый режим. Данные проверяются локально и не отправляются в магазин.
        </p>
      )}
      {error && <p role="alert" className="text-sm rounded-lg p-3 bg-red-50 text-red-800">{error}</p>}
    </>
  );
}

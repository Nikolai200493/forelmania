import { useState } from 'react';
import { Link } from 'react-router-dom';
import { siteConfig } from '../data/config';
import { CustomerFields, Field, FormNotice } from '../components/FormFields';
import { postForm, useSubmission } from '../hooks/useSubmission';
import { contactSchema } from '../lib/forms';

export default function ContactsPage() {
  const [receipt, setReceipt] = useState<'demo' | 'sent' | null>(null);
  const { errors, submitError, isSubmitting, handleSubmit, handleInput } = useSubmission(
    contactSchema,
    async contact => {
      const { demo } = await postForm('/api/contact', contact);
      setReceipt(demo ? 'demo' : 'sent');
    },
  );

  return (
    <div className="pb-20">
      <div className="w-full max-w-[1280px] mx-auto px-6">
        <div className="py-4 text-sm text-text-light">
          <Link to="/" className="hover:text-secondary transition-colors">Главная</Link>
          <span className="mx-2 text-border">/</span>
          <span className="text-text-main">Контакты</span>
        </div>

        <h1 className="text-3xl mb-8">Контакты</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-md:gap-8 mb-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 content-start">
            <div className="bg-bg-light rounded-xl p-6">
              <div className="mb-3">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-secondary)" strokeWidth="2">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
                </svg>
              </div>
              <h3 className="text-base mb-2">Телефон</h3>
              <a href={`tel:${siteConfig.phone.replace(/[\s()-]/g, '')}`} className="text-secondary font-semibold hover:text-accent transition-colors">{siteConfig.phone}</a>
              <p className="text-[0.8125rem] text-text-light mt-1">Звонок бесплатный по РФ</p>
            </div>

            <div className="bg-bg-light rounded-xl p-6">
              <div className="mb-3">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-secondary)" strokeWidth="2">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
              </div>
              <h3 className="text-base mb-2">Email</h3>
              <a href={`mailto:${siteConfig.email}`} className="text-secondary font-semibold hover:text-accent transition-colors">{siteConfig.email}</a>
              <p className="text-[0.8125rem] text-text-light mt-1">Ответим в течение 2 часов</p>
            </div>

            <div className="bg-bg-light rounded-xl p-6">
              <div className="mb-3">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-secondary)" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
              </div>
              <h3 className="text-base mb-2">Адрес</h3>
              <p>{siteConfig.address}</p>
              <p className="text-[0.8125rem] text-text-light mt-1">{siteConfig.workingHours}</p>
            </div>

            <div className="bg-bg-light rounded-xl p-6">
              <div className="mb-3">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-secondary)" strokeWidth="2">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
                </svg>
              </div>
              <h3 className="text-base mb-2">Мессенджеры</h3>
              <div className="flex gap-3">
                {siteConfig.social.telegram && (
                  <a href={siteConfig.social.telegram} target="_blank" rel="noopener noreferrer" className="text-secondary font-semibold text-[0.9375rem] hover:text-accent transition-colors">
                    Telegram
                  </a>
                )}
              </div>
            </div>
          </div>

          <div>
            <h2 className="mb-2">Напишите нам</h2>
            <p className="text-text-light mb-6">Есть вопросы? Заполните форму, и мы свяжемся с вами.</p>

            {receipt ? (
              <div className="text-center py-10 flex flex-col items-center gap-3">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                  <polyline points="22 4 12 14.01 9 11.01"/>
                </svg>
                <h3 className="text-primary">{receipt === 'demo' ? 'Тест пройден' : 'Спасибо за обращение!'}</h3>
                <p>{receipt === 'demo' ? 'Сообщение проверено локально и не отправлено в магазин.' : 'Мы свяжемся с вами в ближайшее время.'}</p>
                <button
                  className="inline-flex items-center justify-center gap-2 px-7 py-3 font-heading text-[0.9375rem] font-semibold rounded-lg bg-accent text-white border-2 border-accent hover:bg-accent-hover hover:border-accent-hover transition-all duration-300 cursor-pointer mt-2"
                  onClick={() => setReceipt(null)}
                >
                  Отправить ещё
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} onInput={handleInput} noValidate>
                <fieldset disabled={isSubmitting} className="flex flex-col gap-4 min-w-0">
                  <CustomerFields errors={errors} />
                  <Field name="message" label="Сообщение" rows={5} placeholder="Ваш вопрос..." required error={errors.message} />
                  <FormNotice error={submitError} />
                  <button type="submit"
                    className="px-7 py-3 font-heading font-semibold rounded-lg bg-accent text-white hover:bg-accent-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    {isSubmitting ? 'Отправка…' : 'Отправить'}
                  </button>
                </fieldset>
              </form>
            )}
          </div>
        </div>

        <section className="mt-5">
          <h2 className="text-center text-3xl max-md:text-2xl mb-10 pb-4 section-title-underline">Как нас найти</h2>
          <div className="bg-bg-light rounded-xl p-16 text-center flex flex-col items-center gap-3 text-text-light">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>
            <p className="text-lg">Здесь будет карта</p>
            <p className="text-sm">{siteConfig.address}</p>
          </div>
        </section>
      </div>
    </div>
  );
}

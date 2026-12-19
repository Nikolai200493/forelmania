# Forelmania — Интернет-магазин свежих морепродуктов

## Локальный запуск

Откройте терминал в папке с `package.json`. Проверено на Node.js 22.13.0 и npm 11.0.0. Для этой версии Vite подойдёт Node.js 20.19+ из ветки 20 или 22.12 и выше.

```bash
npm ci
npm run dev
```

Откройте [localhost:5173](http://localhost:5173). Если порт занят, Vite напечатает другой адрес в терминале. Оставьте терминал открытым. Для остановки нажмите Ctrl+C. При следующих запусках достаточно `npm run dev`, пока не изменились зависимости.

**Тестовый режим.** Vite проверяет обе формы локально. Ключи и файл `.env` не нужны. Даже при наличии ключей тестовый обработчик не отправляет сообщения и не записывает данные в Google Таблицы.

1. В [каталоге](http://localhost:5173/catalog) добавьте товар в корзину, поменяйте количество и обновите страницу. Количество и сумма должны сохраниться.
2. Оформите заказ с вымышленными данными. Выберите дату начиная с завтрашнего дня по Москве. В подтверждении появится номер с префиксом `DEMO-`.
3. Отправьте тестовое сообщение через [контакты](http://localhost:5173/contacts). На странице появится подтверждение проверки.

## Стек технологий

| Категория | Технология |
|-----------|-----------|
| Frontend | React 19 + TypeScript 5.9 |
| Сборка | Vite 7.3 |
| Стили | Tailwind CSS v4 (CSS-first, `@tailwindcss/vite` плагин) |
| Компоненты | Base UI, Lucide и локальная кнопка на CVA |
| Анимации | Motion для React и CSS с поддержкой уменьшенного движения |
| Роутинг | React Router DOM v7 |
| Backend | Vercel Serverless Functions (`api/`) |
| БД заказов | Google Sheets (googleapis) |
| Уведомления | Telegram Bot API |
| Хостинг | Vercel (авто-деплой из GitHub при `git push`) |

## Структура проекта

```
forelmania/
├── api/                          # Vercel Serverless Functions
│   ├── order.ts                  # POST /api/order — оформление заказа
│   ├── contact.ts                # POST /api/contact — форма обратной связи
│   └── tsconfig.json             # Отдельный TS-конфиг для api (types: ["node"])
├── server/                       # Проверка заказов, Telegram, Google Sheets и локальный API
├── tests/                        # Тесты оформления и отказов интеграций
├── public/images/                # Статические изображения
│   ├── logo.jpg                  # Логотип (круглый, рыба + корона)
│   ├── categories/               # Фото категорий
│   ├── products/                 # Фото товаров
│   └── store/                    # Обложки для компьютера и телефона
├── src/
│   ├── App.tsx                   # Роуты + провайдеры (Toast > Cart)
│   ├── main.tsx                  # Точка входа
│   ├── index.css                 # Tailwind @theme, глобальные стили
│   ├── components/
│   │   ├── Header.tsx            # Шапка: навигация, мега-меню, поиск, корзина
│   │   ├── Footer.tsx            # Подвал: контакты, ссылки, соцсети
│   │   ├── Logo.tsx              # Логотип (header/footer варианты)
│   │   ├── CartDrawer.tsx        # Адаптивная корзина
│   │   ├── Purchase.tsx          # Кнопка покупки и счётчик
│   │   ├── SearchDialog.tsx      # Поиск с подсказками
│   │   ├── MobileMenu.tsx        # Меню для узких экранов
│   │   ├── FormFields.tsx        # Общие поля и сообщения форм
│   │   ├── ProductBadge.tsx      # Метки товаров
│   │   ├── ProductCard.tsx       # Карточка товара
│   │   ├── ScrollToTop.tsx       # Скролл наверх при смене роута
│   │   └── ui/
│   │       ├── Toast.tsx         # Toast-уведомления (success/error/info)
│   │       └── button.tsx        # Кнопка (shadcn-стиль, CVA)
│   ├── context/
│   │   ├── CartContext.tsx        # Корзина: items, addItem, removeItem, totals
│   │   └── ToastContext.tsx       # Тосты: addToast, removeToast, auto-dismiss 5s
│   ├── data/
│   │   ├── types.ts              # Все TypeScript-интерфейсы
│   │   ├── config.ts             # Конфиг сайта (телефон, email, адрес, соцсети)
│   │   ├── categories.ts         # 6 категорий с подкатегориями
│   │   ├── products.ts           # Каталог и цены для интерфейса и API
│   │   ├── articles.ts           # Статьи блога
│   │   └── reviews.ts            # Отзывы клиентов
│   ├── hooks/
│   │   └── useSubmission.ts      # Отправка форм и обработка ошибок
│   ├── lib/
│   │   ├── catalog.ts            # Поиск и сортировка
│   │   ├── forms.ts              # Схемы Zod и интервалы доставки
│   │   ├── cart.ts               # Проверка позиций и расчёт суммы
│   │   ├── price.ts              # Форматирование рублей
│   │   └── utils.ts              # cn() — clsx + tailwind-merge
│   └── pages/
│       ├── HomePage.tsx           # Главная: Hero, категории, хиты, отзывы
│       ├── CatalogPage.tsx        # Каталог: фильтрация по категории/подкатегории
│       ├── ProductPage.tsx        # Карточка товара: описание, КБЖУ, кнопка
│       ├── CheckoutPage.tsx       # Оформление: форма + сайдбар с товарами
│       ├── OrderSuccessPage.tsx   # Успех заказа: номер, кнопки навигации
│       ├── DeliveryPage.tsx       # Доставка и оплата
│       ├── ContactsPage.tsx       # Контакты: инфо-карточки + форма обратной связи
│       ├── ArticlesPage.tsx       # Список статей
│       └── ArticlePage.tsx        # Отдельная статья
├── vercel.json                   # Rewrites: /api/* и SPA fallback
├── tsconfig.json                 # TS-конфиг фронтенда (path alias @/ -> src/)
├── vite.config.ts                # Vite + React + Tailwind + alias @
└── package.json
```

## Роуты

| Путь | Страница | Описание |
|------|----------|----------|
| `/` | HomePage | Главная |
| `/catalog` | CatalogPage | Каталог всех товаров |
| `/catalog/:categorySlug` | CatalogPage | Товары по категории |
| `/catalog/:categorySlug/:subcategorySlug` | CatalogPage | Товары по подкатегории |
| `/product/:slug` | ProductPage | Карточка товара |
| `/checkout` | CheckoutPage | Оформление заказа |
| `/order-success` | OrderSuccessPage | Заказ оформлен |
| `/delivery` | DeliveryPage | Доставка и оплата |
| `/contacts` | ContactsPage | Контакты + форма |
| `/articles` | ArticlesPage | Список статей |
| `/articles/:slug` | ArticlePage | Статья |

## API-эндпоинты (Vercel Serverless)

### POST `/api/order`
Принимает `customer`, массив `items` с полями `productId` и `quantity` и необязательную ожидаемую сумму `totalPrice`. Сервер берёт цену, вес и название из каталога, проверяет наличие и пересчитывает сумму за товары. При расхождении сумм покупатель должен обновить корзину. Доставка рассчитывается отдельно при подтверждении менеджером.

В рабочем режиме заказ с номером `FM-YYMMDD-xxxxxxxxxxxx` отправляется параллельно в Telegram и Google Таблицы. Достаточно подтверждения одного канала. Если оба недоступны, API возвращает 503 и корзина сохраняется. Ошибка одного канала попадает в серверный журнал. Автоматической синхронизации пропущенных записей нет.

### POST `/api/contact`

Принимает `{ name, phone, email?, message }`. В рабочем режиме успешный ответ требует подтверждения Telegram.

## Переменные окружения

Для рабочих обработчиков задайте переменные в Vercel → Settings → Environment Variables. Образец без секретов находится в `.env.example`. Ключи должны оставаться на сервере. Не добавляйте к ним префикс `VITE_`.

| Переменная | Описание |
|-----------|----------|
| `TELEGRAM_BOT_TOKEN` | Токен Telegram-бота |
| `TELEGRAM_CHAT_ID` | Chat ID для получения уведомлений |
| `GOOGLE_SHEETS_ID` | ID Google-таблицы для заказов |
| `GOOGLE_SERVICE_ACCOUNT_KEY` | JSON сервисного аккаунта Google (одной строкой) |

Предоставьте сервисному аккаунту права редактора таблицы. Заказы добавляются на первый лист. Существующие столбцы A–I сохраняют порядок. Убедитесь, что J–L свободны, и добавьте туда три последних заголовка.

| A | B | C | D | E | F | G | H | I | J | K | L |
|---|---|---|---|---|---|---|---|---|---|---|---|
| ID заказа | Дата | Имя | Телефон | Email | Адрес | Товары | Сумма | Статус | Дата доставки | Время доставки | Комментарий |

## Дизайн-система (Tailwind CSS v4)

Цвета и типографика заданы в блоке `@theme` в `src/index.css`. Стили отдельных экранов находятся в `src/styles/`. Основной цвет — тёмно-зелёный #103F36, акцент — #C94428, фон — #FAF9F5. Локальные шрифты Lora и Onest включают кириллицу.

В прототипе используются сгенерированные изображения. [Описание файлов и промпты](docs/storefront-images.md) пригодятся при замене на фотографии магазина.

## Ключевые типы данных (src/data/types.ts)

```typescript
Product { id, name, slug, categoryId, subcategoryId?, price, oldPrice?, weight, image, images?, description, shortDescription, inStock, badge?, nutritionPer100g? }
Category { id, name, slug, image, description, subcategories?: Subcategory[] }
Subcategory { id, name, slug }
CartItem { product: Product, quantity: number }
SiteConfig { name, phone, email, address, workingHours, social }
Article { id, title, slug, excerpt, content, image, date, author }
Review { id, author, text, rating, date }
```

## Контексты React

### CartContext

В `localStorage` под ключом `forelmania.cart.v1` сохраняются только идентификаторы товаров и количество. При загрузке цены берутся из текущего каталога. Если хранилище браузера недоступно, корзина работает в памяти.

`items`, `addItem(product)`, `removeItem(id)`, `updateQuantity(id, qty)`, `clearCart(ordered)`, `totalItems`, `totalPrice`

### ToastContext
`toasts`, `addToast(type, message)`, `removeToast(id)` — авто-удаление через 5 секунд. Типы: `success`, `error`, `info`.

## Как работает витрина

- На главной браузер выбирает широкую или вертикальную обложку в зависимости от ширины экрана.
- Поиск, корзина и мобильное меню загружаются при открытии. Результаты поиска и порядок сортировки можно сохранить ссылкой.
- После добавления товара появляется счётчик. Корзина открывается по нажатию в шапке. На телефоне она выезжает снизу, на компьютере — справа.
- Форма заказа и сервер сверяют цену выбранных позиций. Минимум для доставки из раздела вопросов и ответов не блокирует оформление. Самовывоз в этой версии формы не выбирается.

## Категории товаров

| Категория | Slug | Подкатегории |
|-----------|------|-------------|
| Рыба | `ryba` | лосось, форель, треска, сибас, дорадо |
| Креветки | `krevetki` | королевские, тигровые, очищенные |
| Крабы | `kraby` | камчатский, крабовое мясо |
| Икра | `ikra` | красная, чёрная |
| Моллюски | `mollyuski` | мидии, устрицы, кальмары, осьминоги |
| Наборы | `nabory` | семейные, для гриля, подарочные |

## Команды

```bash
npm run dev       # Локальный сайт и тестовые формы
npm test          # Тесты без обращения к внешним сервисам
npm run build     # Проверка TypeScript для клиента и API, затем сборка в dist/
npm run preview   # Предпросмотр статической сборки без API
```

## Конфигурация сайта (src/data/config.ts)

Для изменения контактов, телефона, email, адреса — редактировать `siteConfig` в `src/data/config.ts`. Значения используются в Header, Footer, ContactsPage.

## Деплой

Проект задеплоен на **Vercel** с привязкой к GitHub-репозиторию. Каждый `git push` в `main` автоматически запускает деплой. Framework Preset: **Vite**, Root Directory: корень проекта, Output: `dist/`.

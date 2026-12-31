# StreetProof — интернет-магазин

## Что внутри
- Адаптивный каталог, поиск и фильтр брендов.
- Корзина и оформление заявки.
- Вход администратора через Supabase Auth.
- Добавление, редактирование и удаление товаров.
- Сохранение заказов в Supabase.

## Важно
Это исходный проект, а не уже опубликованный сайт. Для работы нужны Supabase и хостинг (например, Vercel). Онлайн-оплата не подключена. Демо-карточки показываются, пока Supabase не подключён.

## Подключение Supabase
1. В корне проекта скопируйте `.env.example` в `.env`.
2. В `.env` заполните:
   - `VITE_SUPABASE_URL` — основной Project URL, например `https://YOUR_PROJECT_ID.supabase.co` (без `/rest/v1/`).
   - `VITE_SUPABASE_ANON_KEY` — публичный Publishable key из Supabase API Keys.
3. В Supabase → SQL Editor → New query вставьте `supabase.sql` и нажмите Run.
4. В Supabase → Authentication → Users создайте пользователя администратора.
5. Скопируйте его UID и выполните в SQL Editor запрос из комментария в конце `supabase.sql`, подставив UID.
6. Запустите `npm install`, затем `npm run dev`.

## Безопасность
Никогда не вставляйте `service_role` или Secret key в `.env` фронтенда и не публикуйте их. Используйте только Publishable key. Не отправляйте пароли в чат.

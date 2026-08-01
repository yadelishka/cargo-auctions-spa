# Cargo Auctions SPA

SPA для работы с грузовыми аукционами по OpenAPI-схеме. Список аукционов, детальная страница,
история ставок и установка своей ставки. Бэкенд заменён MSW-моками с реальным изменением состояния.

## Стек

React 18 · TypeScript · Vite · TanStack Router · TanStack Query · React Hook Form + Zod · MSW ·
Feature-Sliced Design · Zustand (заложен под точечный UI-state).

## Запуск

```bash
npm install
npm run prepare:msw   # генерирует public/mockServiceWorker.js (нужно один раз)
npm run dev           # http://localhost:5173
```

Прочие команды:

```bash
npm run typecheck     # tsc --noEmit
npm run test          # vitest (юнит-тесты чистой логики)
npm run build         # прод-сборка
```

> `npm run prepare:msw` уже выполнен — файл воркера лежит в `public/`. Команда указана на случай
> переустановки.

## Источник правды

`openapi.auctions.v0.json` в корне — контракт API. Файл был **восстановлен** по описанию тестового
задания (оригинальная схема не прилагалась). TypeScript-типы в `src/shared/api/types.ts` и MSW-моки
держатся синхронно с этим файлом: структуры запросов/ответов, enum-значения, nullable-поля, формат
ошибки 422 (FastAPI-style `{ detail: [{ loc, msg, type }] }`).

## Архитектура (FSD)

```
src/
├── app/         провайдеры, роутер, QueryClient, MSW bootstrap, root layout
├── pages/       auctions-list, auction-detail, place-bet (модалка по ссылке)
├── widgets/     auction-card, auction-detail, bets-table
├── features/    filter-auctions (search-params + Zod), place-bet (RHF + Zod + mutation)
├── entities/    auction, bet — api, query-хуки, query keys, ViewModel-мапперы
└── shared/      api-client, mocks (MSW store), lib (форматтеры, словари), ui-kit, config
```

Импорты идут только «вниз» по слоям. Все файлы React-компонентов названы с суффиксом
`*.component.tsx` (требование задания).

### MSW-store — ключевая часть

`src/shared/mocks/`:

- `db.ts` — сид-данные (аукционы всех 4 типов, ставки, словарь городов), единый in-memory источник.
- `store.ts` — мутации и пересчёт: `placeBet` проверяет `can_set_bet`, min/max/step и направление
  по типу аукциона, добавляет/обновляет ставку, пересчитывает текущую цену, ранги и торговый статус
  пользователя (leading/losing/winner/loser).
- `serialize.ts` — record → DTO с учётом флагов видимости (`hide_bets_history`,
  `hide_points_address_and_contacts`, `no_view_cargo_price`).
- `handlers.ts` — 4 endpoint'а, фильтрация, пагинация, сортировка, ошибки 404/409/422.

Так как `list`/`detail`/`bets` читают из одного `db`, после инвалидации соответствующих query
все экраны показывают консистентное новое состояние.

## Реализованные требования

- **Список**: загрузка через TanStack Query, пагинация, skeleton / empty / error states,
  prefetch детальной по hover/intent, ~11 фильтров с синхронизацией в URL search params,
  Zod-валидация search params с безопасными fallback (`.catch`/`.default` на каждом поле),
  адаптив desktop/mobile.
- **Карточка**: номер, тип, статус, торговый статус пользователя, маршрут, даты, груз,
  цена/цена за км/шаг, флаг «моя ставка», primary action (Сделать/Изменить/Смотреть/disabled).
- **Детальная**: `GET /auctions/{uuid}` — организатор, контакты (если не скрыты), маршрут,
  груз и требования к ТС, оплата, параметры торгов, состояние своей ставки, все DTO-ограничения.
- **Ставки**: `GET /auctions/{uuid}/bets` — список, участники, цена с/без НДС, перевозчик, ранг,
  победитель, отменённые ставки с причиной, empty state, состояние скрытой истории.
- **Форма ставки**: RHF + Zod, зависит от `can_set_bet`, цена > 0, учёт min/max/step, подсказка по
  доступной цене и шагу, `POST /bets`, инвалидация list/detail/bets, success/error toast,
  обработка 422 (маппинг в поле формы). Открывается по ссылке `/auctions/{uuid}/bet`.

## Проверка

Что проверял:

- `npm run typecheck` — типизация без ошибок.
- `npm run test` — юнит-тесты чистой логики (см. ниже).
- Ручные сценарии в dev: фильтрация + URL sync + перезагрузка страницы (fallback на битом URL),
  пагинация, prefetch по наведению, установка ставки на аукционах разных типов, проверка 422
  (нарушение шага/границ), аукционы со скрытой историей / скрытыми контактами / скрытой ценой /
  `can_set_bet = false`, завершённые и отменённые аукционы.

Тесты (`vitest`):

- `shared/api/request-builder.test.ts` — сборка тела запроса, очистка фильтров.
- `features/filter-auctions/model/search-schema.test.ts` — парсинг search params, fallback, маппинг.
- `entities/auction/model/view-model.test.ts` — ViewModel-мапперы, логика primary action.
- `features/place-bet/model/bet-schema.test.ts` — Zod-схема ставки для всех 4 типов.
- `shared/mocks/store.test.ts` — мутация MSW-store (пересчёт цены/статуса, 422/409).

## Известные ограничения

- Схема API восстановлена, а не оригинальная — при сверке с настоящей `openapi.auctions.v0.json`
  имена полей/enum могут расходиться.
- «Текущий пользователь» захардкожен (`ООО «Мой Автопарк»`), авторизации нет.
- Zustand подключён как зависимость под точечный UI-state, но текущий UI обошёлся URL + Query;
  стор добавляется одной строкой при появлении глобального клиентского состояния.

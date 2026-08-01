import type { AucType, AuctionStatus, BodyType, UserTradingStatus } from '@/shared/api/types';

// Mock city dictionary used both by filters (load_city / unload_city) and by MSW seed data.
export const CITIES: string[] = [
  'Москва',
  'Санкт-Петербург',
  'Екатеринбург',
  'Новосибирск',
  'Казань',
  'Нижний Новгород',
  'Ростов-на-Дону',
  'Краснодар',
  'Самара',
  'Воронеж',
];

export const AUC_TYPE_LABELS: Record<AucType, string> = {
  Request: 'Запрос цены',
  Up: 'На повышение',
  Down: 'На понижение',
  FixPrice: 'Фикс. цена',
};

export const AUCTION_STATUS_LABELS: Record<AuctionStatus, string> = {
  planned: 'Запланирован',
  trading: 'Идут торги',
  completed: 'Завершён',
  cancelled: 'Отменён',
};

export const USER_STATUS_LABELS: Record<UserTradingStatus, string> = {
  leading: 'Лидирую',
  losing: 'Проигрываю',
  winner: 'Победитель',
  loser: 'Проиграл',
  none: 'Не участвую',
};

export const BODY_TYPE_LABELS: Record<BodyType, string> = {
  tent: 'Тент',
  refrigerator: 'Рефрижератор',
  isothermal: 'Изотерма',
  flatbed: 'Бортовой',
  container: 'Контейнер',
  van: 'Фургон',
};

export const ALL_STATUSES: AuctionStatus[] = ['planned', 'trading', 'completed', 'cancelled'];
export const ALL_AUC_TYPES: AucType[] = ['Request', 'Up', 'Down', 'FixPrice'];

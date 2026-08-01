import type { AucType, AuctionStatus, BodyType } from '@/shared/api/types';
import { CITIES } from '@/shared/lib/dictionaries';
import { MY_CARRIER, type AuctionRecord, type BetRecord } from './model';

let seq = 0;
const uuid = (prefix: string) => `${prefix}-0000-0000-0000-${String(++seq).padStart(12, '0')}`;

const BODY_TYPES: BodyType[] = ['tent', 'refrigerator', 'isothermal', 'flatbed', 'container', 'van'];

function daysFromNow(d: number): string {
  const date = new Date();
  date.setDate(date.getDate() + d);
  return date.toISOString().slice(0, 10);
}
function isoAt(minutesAgo: number): string {
  return new Date(Date.now() - minutesAgo * 60_000).toISOString();
}

interface SeedOpts {
  auc_type: AucType;
  status: AuctionStatus;
  loadIdx: number;
  unloadIdx: number;
  cargoName: string;
  bodyType: BodyType;
  startPrice: number;
  bidStep: number;
  minPrice: number | null;
  maxPrice: number | null;
  distanceKm: number;
  bets?: { carrier: string; price: number; cancelled?: string | null }[];
  flags?: Partial<AuctionRecord['flags']>;
  hasContacts?: boolean;
  isAvailable?: boolean;
}

function makeAuction(i: number, o: SeedOpts): AuctionRecord {
  const bets: BetRecord[] = (o.bets ?? []).map((b, idx) => ({
    uuid: uuid('bet'),
    carrier: b.carrier,
    price: b.price,
    is_cancelled: Boolean(b.cancelled),
    cancel_reason: b.cancelled ?? null,
    is_mine: b.carrier === MY_CARRIER,
    created_at: isoAt((o.bets!.length - idx) * 7),
  }));

  const flags = {
    can_set_bet: true,
    hide_bets_history: false,
    hide_points_address_and_contacts: false,
    no_view_cargo_price: false,
    ...(o.flags ?? {}),
  };

  return {
    uuid: uuid('auc'),
    cargo_num: `A-${1000 + i}`,
    auc_type: o.auc_type,
    status: o.status,
    currency: 'RUB',
    organizer: { name: 'ГК «Логистика Плюс»', inn: '7701234567', rating: 4.6 },
    contacts:
      o.hasContacts === false
        ? null
        : { person: 'Иванова А.', phone: '+7 495 000-00-00', email: 'logist@example.com' },
    route: [
      { kind: 'load', city: CITIES[o.loadIdx], address: 'ул. Складская, 1', date: daysFromNow(2) },
      { kind: 'unload', city: CITIES[o.unloadIdx], address: 'пр. Промышленный, 15', date: daysFromNow(4) },
    ],
    distance_km: o.distanceKm,
    cargo: {
      name: o.cargoName,
      weight_kg: 18000 + (i % 3) * 1500,
      volume_m3: 82 + (i % 4) * 4,
      body_type: o.bodyType,
    },
    vehicle_requirements: {
      body_types: [o.bodyType],
      temperature_mode: o.bodyType === 'refrigerator' ? '-18°C' : null,
      loading_type: 'задняя',
    },
    payment: { vat_included: true, delay_days: 15 + (i % 3) * 15, terms: 'по оригиналам документов' },
    start_price: o.startPrice,
    current_price: o.startPrice,
    min_price: o.minPrice,
    max_price: o.maxPrice,
    bid_step: o.bidStep,
    price_per_km: Math.round(o.startPrice / o.distanceKm),
    is_available: o.isAvailable ?? true,
    is_bidder: bets.some((b) => b.is_mine && !b.is_cancelled),
    flags,
    bets,
  };
}

function seedAuctions(): AuctionRecord[] {
  const list: AuctionRecord[] = [];
  let i = 0;

  // Down auction, active, I'm bidding and leading
  list.push(makeAuction(i++, {
    auc_type: 'Down', status: 'trading', loadIdx: 0, unloadIdx: 2,
    cargoName: 'Стройматериалы', bodyType: 'tent', startPrice: 120000, bidStep: 2000,
    minPrice: 90000, maxPrice: 120000, distanceKm: 1780,
    bets: [
      { carrier: 'ООО «ТрансЛайн»', price: 118000 },
      { carrier: MY_CARRIER, price: 112000 },
    ],
  }));

  // Up auction, active, I'm losing
  list.push(makeAuction(i++, {
    auc_type: 'Up', status: 'trading', loadIdx: 1, unloadIdx: 4,
    cargoName: 'Оборудование', bodyType: 'container', startPrice: 80000, bidStep: 2500,
    minPrice: 80000, maxPrice: 140000, distanceKm: 1520,
    bets: [
      { carrier: MY_CARRIER, price: 90000 },
      { carrier: 'ООО «КаргоПро»', price: 95000 },
    ],
  }));

  // Request auction, active, no bids yet
  list.push(makeAuction(i++, {
    auc_type: 'Request', status: 'trading', loadIdx: 3, unloadIdx: 7,
    cargoName: 'Продукты питания', bodyType: 'refrigerator', startPrice: 150000, bidStep: 1000,
    minPrice: 100000, maxPrice: 150000, distanceKm: 1360,
  }));

  // FixPrice auction, active, no bid from me
  list.push(makeAuction(i++, {
    auc_type: 'FixPrice', status: 'trading', loadIdx: 4, unloadIdx: 0,
    cargoName: 'Мебель', bodyType: 'van', startPrice: 96000, bidStep: 0,
    minPrice: 96000, maxPrice: 96000, distanceKm: 1050,
  }));

  // hide_bets_history flag
  list.push(makeAuction(i++, {
    auc_type: 'Down', status: 'trading', loadIdx: 2, unloadIdx: 5,
    cargoName: 'Металлопрокат', bodyType: 'flatbed', startPrice: 210000, bidStep: 5000,
    minPrice: 170000, maxPrice: 210000, distanceKm: 2100,
    bets: [{ carrier: 'ООО «Автодель»', price: 205000 }],
    flags: { hide_bets_history: true },
  }));

  // hidden contacts + addresses
  list.push(makeAuction(i++, {
    auc_type: 'Request', status: 'trading', loadIdx: 5, unloadIdx: 8,
    cargoName: 'Химия (не опасная)', bodyType: 'isothermal', startPrice: 175000, bidStep: 1500,
    minPrice: 130000, maxPrice: 175000, distanceKm: 1620,
    flags: { hide_points_address_and_contacts: true },
    hasContacts: false,
  }));

  // no_view_cargo_price + can_set_bet false
  list.push(makeAuction(i++, {
    auc_type: 'Up', status: 'trading', loadIdx: 6, unloadIdx: 1,
    cargoName: 'Автозапчасти', bodyType: 'tent', startPrice: 70000, bidStep: 2000,
    minPrice: 70000, maxPrice: 130000, distanceKm: 1240,
    flags: { no_view_cargo_price: true, can_set_bet: false },
    isAvailable: false,
  }));

  // completed auction where I won
  list.push(makeAuction(i++, {
    auc_type: 'Down', status: 'completed', loadIdx: 7, unloadIdx: 3,
    cargoName: 'Бытовая техника', bodyType: 'van', startPrice: 130000, bidStep: 2000,
    minPrice: 100000, maxPrice: 130000, distanceKm: 1360,
    bets: [
      { carrier: 'ООО «ТрансЛайн»', price: 126000 },
      { carrier: MY_CARRIER, price: 121000 },
      { carrier: 'ИП Сидоров', price: 124000, cancelled: 'Отозвана перевозчиком' },
    ],
  }));

  // completed auction where I lost
  list.push(makeAuction(i++, {
    auc_type: 'Request', status: 'completed', loadIdx: 8, unloadIdx: 6,
    cargoName: 'Текстиль', bodyType: 'tent', startPrice: 90000, bidStep: 1000,
    minPrice: 70000, maxPrice: 90000, distanceKm: 980,
    bets: [
      { carrier: 'ООО «КаргоПро»', price: 78000 },
      { carrier: MY_CARRIER, price: 82000 },
    ],
  }));

  // cancelled auction
  list.push(makeAuction(i++, {
    auc_type: 'FixPrice', status: 'cancelled', loadIdx: 0, unloadIdx: 9,
    cargoName: 'Стекло', bodyType: 'flatbed', startPrice: 145000, bidStep: 0,
    minPrice: 145000, maxPrice: 145000, distanceKm: 1180,
    flags: { can_set_bet: false },
  }));

  // filler for pagination — planned auctions
  for (let k = 0; k < 8; k++) {
    const t: AucType[] = ['Request', 'Up', 'Down', 'FixPrice'];
    list.push(makeAuction(i++, {
      auc_type: t[k % 4], status: 'planned', loadIdx: k % CITIES.length, unloadIdx: (k + 3) % CITIES.length,
      cargoName: ['Паллеты', 'Зерно', 'Пиломатериалы', 'Напитки'][k % 4], bodyType: BODY_TYPES[k % BODY_TYPES.length],
      startPrice: 85000 + k * 6000, bidStep: 1500, minPrice: 60000, maxPrice: 160000, distanceKm: 900 + k * 120,
    }));
  }

  // recompute current_price to reflect existing bets for active auctions
  return list;
}

// In-memory DB. Reset per module load (dev). Kept as a singleton store.
export const db: { auctions: AuctionRecord[] } = { auctions: seedAuctions() };

export function findAuction(uuid: string): AuctionRecord | undefined {
  return db.auctions.find((a) => a.uuid === uuid);
}

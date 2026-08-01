import type {
  AucType, AuctionStatus, BodyType, Contacts, Currency, Organizer, Payment, VehicleRequirements,
} from '@/shared/api/types';

export const MY_CARRIER = 'ООО «Мой Автопарк»';
export const VAT_RATE = 0.2;

export interface BetRecord {
  uuid: string;
  carrier: string;
  price: number; // with VAT
  is_cancelled: boolean;
  cancel_reason: string | null;
  is_mine: boolean;
  created_at: string;
}

export interface RoutePointRecord {
  kind: 'load' | 'unload';
  city: string;
  address: string | null;
  date: string | null;
}

export interface AuctionRecord {
  uuid: string;
  cargo_num: string;
  auc_type: AucType;
  status: AuctionStatus;
  currency: Currency;
  organizer: Organizer;
  contacts: Contacts | null;
  route: RoutePointRecord[];
  distance_km: number | null;
  cargo: { name: string; weight_kg: number; volume_m3: number | null; body_type: BodyType };
  vehicle_requirements: VehicleRequirements | null;
  payment: Payment;
  // trading params
  start_price: number;
  current_price: number | null;
  min_price: number | null;
  max_price: number | null;
  bid_step: number | null;
  price_per_km: number | null;
  is_available: boolean;
  is_bidder: boolean;
  flags: {
    can_set_bet: boolean;
    hide_bets_history: boolean;
    hide_points_address_and_contacts: boolean;
    no_view_cargo_price: boolean;
  };
  bets: BetRecord[];
}

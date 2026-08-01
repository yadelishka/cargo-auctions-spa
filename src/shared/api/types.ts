// Types mirror openapi.auctions.v0.json. This file is the TS source of truth
// for API DTOs and must stay in sync with the schema.

export type AucType = 'Request' | 'Up' | 'Down' | 'FixPrice';
export type AuctionStatus = 'planned' | 'trading' | 'completed' | 'cancelled';
export type UserTradingStatus = 'leading' | 'losing' | 'winner' | 'loser' | 'none';
export type BodyType = 'tent' | 'refrigerator' | 'isothermal' | 'flatbed' | 'container' | 'van';
export type Currency = 'RUB' | 'USD' | 'EUR';
export type SortField = 'current_price' | '-current_price' | 'load_date' | '-load_date';

export interface PaginationRequest {
  page: number;
  page_size: number;
}

export interface AuctionFilters {
  cargo_num?: string | null;
  status?: AuctionStatus | null;
  statuses?: AuctionStatus[] | null;
  auc_type?: AucType | null;
  load_city?: string | null;
  unload_city?: string | null;
  load_date_from?: string | null;
  load_date_to?: string | null;
  is_available?: boolean | null;
  is_bidder?: boolean | null;
  price_from?: number | null;
  price_to?: number | null;
}

export interface AuctionListRequest {
  pagination: PaginationRequest;
  filters?: AuctionFilters;
  sort?: SortField | null;
}

export interface Trading {
  can_set_bet: boolean;
  has_my_bet: boolean;
  user_status: UserTradingStatus;
  current_price?: number | null;
  available_price?: number | null;
  min_price?: number | null;
  max_price?: number | null;
  bid_step?: number | null;
}

export interface Cargo {
  name: string;
  weight_kg: number;
  volume_m3?: number | null;
  body_type: BodyType;
}

export interface AuctionListItem {
  uuid: string;
  cargo_num: string;
  auc_type: AucType;
  status: AuctionStatus;
  trading: Trading;
  load_city: string;
  unload_city: string;
  load_date?: string | null;
  unload_date?: string | null;
  cargo: Cargo;
  current_price?: number | null;
  price_per_km?: number | null;
  bid_step?: number | null;
  currency: Currency;
  is_available: boolean;
  is_bidder: boolean;
}

export interface AuctionListResponse {
  items: AuctionListItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface RoutePoint {
  kind: 'load' | 'unload';
  city: string;
  address?: string | null;
  date?: string | null;
}

export interface Organizer {
  name: string;
  inn?: string | null;
  rating?: number | null;
}

export interface Contacts {
  person?: string | null;
  phone?: string | null;
  email?: string | null;
}

export interface Payment {
  vat_included: boolean;
  delay_days?: number | null;
  terms?: string | null;
}

export interface VehicleRequirements {
  body_types?: BodyType[];
  temperature_mode?: string | null;
  loading_type?: string | null;
}

export interface MyBet {
  price: number;
  rank?: number | null;
  is_winner: boolean;
}

export interface AuctionFlags {
  can_set_bet: boolean;
  hide_bets_history: boolean;
  hide_points_address_and_contacts: boolean;
  no_view_cargo_price: boolean;
}

export interface AuctionDetail {
  uuid: string;
  cargo_num: string;
  auc_type: AucType;
  status: AuctionStatus;
  organizer: Organizer;
  contacts?: Contacts | null;
  route: RoutePoint[];
  distance_km?: number | null;
  cargo: Cargo;
  vehicle_requirements?: VehicleRequirements | null;
  payment: Payment;
  trading: Trading;
  my_bet?: MyBet | null;
  currency: Currency;
  flags: AuctionFlags;
}

export interface Bet {
  uuid: string;
  carrier: string;
  price: number;
  price_no_vat: number;
  rank?: number | null;
  is_winner: boolean;
  is_cancelled: boolean;
  cancel_reason?: string | null;
  is_mine?: boolean;
  created_at: string;
}

export interface BetsResponse {
  items: Bet[];
  participants_count: number;
  hidden: boolean;
}

export interface PlaceBetRequest {
  price: number;
}

export interface PlaceBetResponse {
  bet: Bet;
  trading: Trading;
}

export interface ValidationErrorItem {
  loc: (string | number)[];
  msg: string;
  type: string;
}

export interface HTTPValidationError {
  detail: ValidationErrorItem[];
}

export interface ErrorResponse {
  detail: string;
}

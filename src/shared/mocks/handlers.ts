import { http, HttpResponse, delay } from 'msw';
import type { AuctionListRequest, PlaceBetRequest } from '@/shared/api/types';
import { API_BASE } from '@/shared/config/env';
import { db, findAuction } from './db';
import { applyFilters } from './filters';
import { toBetsResponse, toDetail, toListItem } from './serialize';
import { MockConflictError, MockValidationError, placeBet } from './store';

const base = API_BASE;

export const handlers = [
  http.post(`${base}/auctions/list`, async ({ request }) => {
    await delay(300);
    const body = (await request.json()) as AuctionListRequest;
    const page = body.pagination?.page ?? 1;
    const pageSize = body.pagination?.page_size ?? 20;

    const filtered = applyFilters(db.auctions, body.filters ?? {});

    const sort = body.sort;
    if (sort) {
      const dir = sort.startsWith('-') ? -1 : 1;
      const field = sort.replace('-', '');
      filtered.sort((a, b) => {
        if (field === 'current_price') return dir * ((a.current_price ?? 0) - (b.current_price ?? 0));
        const ad = a.route.find((p) => p.kind === 'load')?.date ?? '';
        const bd = b.route.find((p) => p.kind === 'load')?.date ?? '';
        return dir * ad.localeCompare(bd);
      });
    }

    const start = (page - 1) * pageSize;
    const items = filtered.slice(start, start + pageSize).map(toListItem);

    return HttpResponse.json({ items, total: filtered.length, page, page_size: pageSize });
  }),

  http.get(`${base}/auctions/:auctionUuid`, async ({ params }) => {
    await delay(250);
    const auc = findAuction(String(params.auctionUuid));
    if (!auc) return HttpResponse.json({ detail: 'Аукцион не найден' }, { status: 404 });
    return HttpResponse.json(toDetail(auc));
  }),

  http.get(`${base}/auctions/:auctionUuid/bets`, async ({ params }) => {
    await delay(250);
    const auc = findAuction(String(params.auctionUuid));
    if (!auc) return HttpResponse.json({ detail: 'Аукцион не найден' }, { status: 404 });
    return HttpResponse.json(toBetsResponse(auc));
  }),

  http.post(`${base}/auctions/:auctionUuid/bets`, async ({ params, request }) => {
    await delay(350);
    const auc = findAuction(String(params.auctionUuid));
    if (!auc) return HttpResponse.json({ detail: 'Аукцион не найден' }, { status: 404 });

    let body: PlaceBetRequest;
    try {
      body = (await request.json()) as PlaceBetRequest;
    } catch {
      return HttpResponse.json(
        { detail: [{ loc: ['body'], msg: 'Некорректное тело запроса', type: 'value_error' }] },
        { status: 422 },
      );
    }

    try {
      const bet = placeBet(auc, Number(body.price));
      const detail = toDetail(auc);
      return HttpResponse.json({
        bet: {
          uuid: bet.uuid,
          carrier: bet.carrier,
          price: bet.price,
          price_no_vat: auc.payment.vat_included ? Math.round(bet.price / 1.2) : bet.price,
          rank: detail.my_bet?.rank ?? null,
          is_winner: detail.my_bet?.is_winner ?? false,
          is_cancelled: false,
          cancel_reason: null,
          is_mine: true,
          created_at: bet.created_at,
        },
        trading: detail.trading,
      });
    } catch (e) {
      if (e instanceof MockValidationError) {
        return HttpResponse.json({ detail: e.detail }, { status: 422 });
      }
      if (e instanceof MockConflictError) {
        return HttpResponse.json({ detail: e.message }, { status: 409 });
      }
      return HttpResponse.json({ detail: 'Внутренняя ошибка мока' }, { status: 500 });
    }
  }),
];

import type { BetsResponse } from '@/shared/api/types';
import { Badge } from '@/shared/ui/Badge.component';
import { EmptyState } from '@/shared/ui/States.component';
import { toBetRowVM } from '@/entities/bet/model/view-model';

export function BetsTable({ data }: { data: BetsResponse }) {
  if (data.hidden) {
    return <EmptyState title="История ставок скрыта" hint="Организатор скрыл историю ставок для этого аукциона." />;
  }
  if (data.items.length === 0) {
    return <EmptyState title="Ставок пока нет" hint="Будьте первым, кто сделает ставку." />;
  }

  return (
    <div>
      <p className="muted" style={{ marginTop: 0 }}>Участников: {data.participants_count}</p>
      <div style={{ overflowX: 'auto' }}>
        <table className="table">
          <thead>
            <tr>
              <th>Место</th>
              <th>Перевозчик</th>
              <th>Цена с НДС</th>
              <th>Без НДС</th>
              <th>Статус</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((bet) => {
              const vm = toBetRowVM(bet);
              return (
                <tr key={vm.uuid} className={[vm.isCancelled ? 'cancelled' : '', vm.isMine ? 'mine' : ''].join(' ').trim()}>
                  <td>{vm.rank}</td>
                  <td>{vm.carrier}{vm.isMine ? ' (вы)' : ''}</td>
                  <td>{vm.priceWithVat}</td>
                  <td>{vm.priceNoVat}</td>
                  <td>
                    {vm.isWinner ? <Badge tone="success">Победитель</Badge> : null}
                    {vm.isCancelled ? <Badge tone="danger">Отменена{vm.cancelReason ? `: ${vm.cancelReason}` : ''}</Badge> : null}
                    {!vm.isWinner && !vm.isCancelled ? <span className="muted">—</span> : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

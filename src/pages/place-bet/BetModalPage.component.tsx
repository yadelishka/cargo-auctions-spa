import { getRouteApi, useNavigate } from '@tanstack/react-router';
import { useAuctionDetail } from '@/entities/auction/api/queries';
import { BetForm } from '@/features/place-bet/ui/BetForm.component';

const routeApi = getRouteApi('/auctions/$auctionUuid/bet');

export function BetModalPage() {
  const { auctionUuid } = routeApi.useParams();
  const navigate = useNavigate();
  const detailQuery = useAuctionDetail(auctionUuid);

  const close = () => navigate({ to: '/auctions/$auctionUuid', params: { auctionUuid } });

  if (!detailQuery.data) return null;

  return (
    <div className="modal-overlay" onClick={close}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <BetForm detail={detailQuery.data} onClose={close} />
      </div>
    </div>
  );
}

import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { auctionKeys } from '@/entities/auction/api/keys';
import { postBet } from '@/entities/bet/api/endpoints';
import type { PlaceBetResponse } from '@/shared/api/types';

export function usePlaceBet(auctionUuid: string) {
  const qc = useQueryClient();
  return useMutation<PlaceBetResponse, unknown, { price: number }>({
    mutationFn: ({ price }) => postBet(auctionUuid, { price }),
    onSuccess: async () => {
      // Invalidate list, detail and bets so all views reflect the new state.
      await Promise.all([
        qc.invalidateQueries({ queryKey: auctionKeys.lists() }),
        qc.invalidateQueries({ queryKey: auctionKeys.detail(auctionUuid) }),
        qc.invalidateQueries({ queryKey: auctionKeys.bets(auctionUuid) }),
      ]);
      toast.success('Ставка принята');
    },
  });
}

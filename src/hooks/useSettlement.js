import { useQuery } from '@tanstack/react-query';
import { getSettlement } from '../api/endpoints';

// Query keys
export const settlementKeys = {
  detail: (listId) => ['lists', listId, 'settlement'],
};

// Get settlement breakdown for a list
export const useSettlement = (listId, options = {}) => {
  return useQuery({
    queryKey: settlementKeys.detail(listId),
    queryFn: () => getSettlement(listId),
    enabled: !!listId && options.enabled !== false,
    staleTime: 30 * 1000, // 30 seconds - settlement data changes with purchases
  });
};

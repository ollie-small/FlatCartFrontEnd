import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getItems, createItem, updateItem, deleteItem, updateItemStatus } from '../api/endpoints';
import { settlementKeys } from './useSettlement';

// Query keys
export const itemKeys = {
  all: (listId) => ['lists', listId, 'items'],
  detail: (listId, itemId) => ['lists', listId, 'items', itemId],
};

// Get all items for a list
export const useItems = (listId) => {
  return useQuery({
    queryKey: itemKeys.all(listId),
    queryFn: () => getItems(listId),
    enabled: !!listId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

// Create item
export const useCreateItem = (listId) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (itemData) => createItem({ listId, ...itemData }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: itemKeys.all(listId) });
    },
  });
};

// Update item
export const useUpdateItem = (listId) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ itemId, ...itemData }) => updateItem({ listId, itemId, ...itemData }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: itemKeys.all(listId) });
    },
  });
};

// Delete item
export const useDeleteItem = (listId) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (itemId) => deleteItem({ listId, itemId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: itemKeys.all(listId) });
      queryClient.invalidateQueries({ queryKey: settlementKeys.detail(listId) });
    },
  });
};

// Toggle item inCart status
export const useToggleItemInCart = (listId) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ itemId, inCart }) => updateItemStatus({ listId, itemId, inCart }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: itemKeys.all(listId) });
    },
  });
};

// Toggle item purchased status
export const useToggleItemPurchased = (listId) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ itemId, purchased }) => updateItemStatus({ listId, itemId, purchased }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: itemKeys.all(listId) });
      queryClient.invalidateQueries({ queryKey: settlementKeys.detail(listId) });
    },
  });
};

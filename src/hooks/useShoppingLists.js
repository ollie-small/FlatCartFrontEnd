import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getLists, getList, createList, updateList, deleteList } from '../api/endpoints';

// Query keys
export const listKeys = {
  all: ['lists'],
  detail: (id) => ['lists', id],
};

// Get all lists
export const useLists = () => {
  return useQuery({
    queryKey: listKeys.all,
    queryFn: getLists,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Get single list
export const useList = (listId) => {
  return useQuery({
    queryKey: listKeys.detail(listId),
    queryFn: () => getList(listId),
    enabled: !!listId,
  });
};

// Create list
export const useCreateList = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: createList,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: listKeys.all });
    },
  });
};

// Update list
export const useUpdateList = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: updateList,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: listKeys.all });
      queryClient.invalidateQueries({ queryKey: listKeys.detail(data.id) });
    },
  });
};

// Delete list
export const useDeleteList = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: deleteList,
    onSuccess: (deletedId) => {
      queryClient.invalidateQueries({ queryKey: listKeys.all });
      queryClient.removeQueries({ queryKey: listKeys.detail(deletedId) });
    },
  });
};

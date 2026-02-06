import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getMembers, removeMember, leaveList } from '../api/endpoints';
import { listKeys } from './useShoppingLists';

// Query keys
export const memberKeys = {
  all: (listId) => ['lists', listId, 'members'],
};

// Get all members of a list
export const useMembers = (listId) => {
  return useQuery({
    queryKey: memberKeys.all(listId),
    queryFn: () => getMembers(listId),
    enabled: !!listId,
  });
};

// Remove a member from a list (owner only)
export const useRemoveMember = (listId) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (userId) => removeMember({ listId, userId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: memberKeys.all(listId) });
    },
  });
};

// Leave a list (current user)
export const useLeaveList = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: leaveList,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: listKeys.all });
    },
  });
};

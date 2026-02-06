import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getInvitation, createInvitation, revokeInvitation, previewInvitation, acceptInvitation } from '../api/endpoints';
import { listKeys } from './useShoppingLists';

// Query keys
export const invitationKeys = {
  forList: (listId) => ['lists', listId, 'invitation'],
  preview: (token) => ['invitations', token],
};

// Get current invitation for a list (if exists)
export const useGetInvitation = (listId) => {
  return useQuery({
    queryKey: invitationKeys.forList(listId),
    queryFn: () => getInvitation(listId),
    enabled: !!listId,
    retry: 1, // Retry once (might not exist yet)
  });
};

// Preview an invitation (no auth required)
export const usePreviewInvitation = (token) => {
  return useQuery({
    queryKey: invitationKeys.preview(token),
    queryFn: () => previewInvitation(token),
    enabled: !!token,
    retry: false, // Don't retry on 404
  });
};

// Create/regenerate invitation (replaces existing one)
export const useCreateInvitation = (listId) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: () => createInvitation(listId),
    onSuccess: (data) => {
      queryClient.setQueryData(invitationKeys.forList(listId), data);
    },
  });
};

// Revoke invitation
export const useRevokeInvitation = (listId) => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: () => revokeInvitation(listId),
    onSuccess: () => {
      queryClient.setQueryData(invitationKeys.forList(listId), null);
    },
  });
};

// Accept invitation
export const useAcceptInvitation = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: acceptInvitation,
    onSuccess: () => {
      // Refresh lists since user may have joined a new one
      queryClient.invalidateQueries({ queryKey: listKeys.all });
    },
  });
};

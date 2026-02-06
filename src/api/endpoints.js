import apiClient, { publicClient } from './client';

// Helper to extract data from API response wrapper
// API returns { data: <actual-data>, message, timestamp, path }
const unwrap = (response) => response.data.data;

// ==================== SHOPPING LISTS ====================

export const getLists = async () => {
  const response = await apiClient.get('/lists');
  return unwrap(response);
};

export const getList = async (listId) => {
  const response = await apiClient.get(`/lists/${listId}`);
  return unwrap(response);
};

export const createList = async ({ name, description }) => {
  const response = await apiClient.post('/lists', { name, description });
  return unwrap(response);
};

export const updateList = async ({ listId, name, description }) => {
  const response = await apiClient.put(`/lists/${listId}`, { name, description });
  return unwrap(response);
};

export const deleteList = async (listId) => {
  await apiClient.delete(`/lists/${listId}`);
  return listId;
};

// ==================== SHOPPING ITEMS ====================

export const getItems = async (listId) => {
  const response = await apiClient.get(`/lists/${listId}/items`);
  return unwrap(response);
};

export const createItem = async ({ listId, name, price, notes, splitUserIds = [] }) => {
  const response = await apiClient.post(`/lists/${listId}/items`, { 
    name, 
    price, 
    notes,
    splitUserIds
  });
  return unwrap(response);
};

export const updateItem = async ({ listId, itemId, name, price, notes, splitUserIds = [] }) => {
  const response = await apiClient.patch(`/lists/${listId}/items/${itemId}`, { 
    name, 
    price, 
    notes,
    splitUserIds
  });
  return unwrap(response);
};

export const deleteItem = async ({ listId, itemId }) => {
  await apiClient.delete(`/lists/${listId}/items/${itemId}`);
  return { listId, itemId };
};

// Update item status (inCart, purchased)
export const updateItemStatus = async ({ listId, itemId, inCart, purchased }) => {
  const body = {};
  if (inCart !== undefined) body.inCart = inCart;
  if (purchased !== undefined) body.purchased = purchased;
  
  const response = await apiClient.patch(`/lists/${listId}/items/${itemId}`, body);
  return unwrap(response);
};

// ==================== SETTLEMENT ====================

export const getSettlement = async (listId) => {
  const response = await apiClient.get(`/lists/${listId}/settlement`);
  return unwrap(response);
};

// ==================== INVITATIONS ====================

// Get current invitation for a list (if exists)
export const getInvitation = async (listId) => {
  const response = await apiClient.get(`/lists/${listId}/invitations`);
  return unwrap(response);
};

// Create/regenerate invitation (replaces existing one)
export const createInvitation = async (listId) => {
  const response = await apiClient.post(`/lists/${listId}/invitations`);
  return unwrap(response);
};

// Revoke current invitation
export const revokeInvitation = async (listId) => {
  await apiClient.delete(`/lists/${listId}/invitations`);
  return listId;
};

// Preview invitation - no auth required
export const previewInvitation = async (token) => {
  const response = await publicClient.get(`/invitations/${token}`);
  return unwrap(response);
};

// Accept invitation - requires auth
export const acceptInvitation = async (token) => {
  const response = await apiClient.post(`/invitations/${token}/accept`);
  return unwrap(response);
};

// ==================== MEMBERS ====================

// Get all members of a list
export const getMembers = async (listId) => {
  const response = await apiClient.get(`/lists/${listId}/members`);
  return unwrap(response);
};

// Remove a member from a list (owner only)
export const removeMember = async ({ listId, userId }) => {
  await apiClient.delete(`/lists/${listId}/members/${userId}`);
  return { listId, userId };
};

// Leave a list (current user)
export const leaveList = async (listId) => {
  await apiClient.post(`/lists/${listId}/leave`);
  return listId;
};

// ==================== AUTHENTICATION ====================

export const syncUserToBackend = async ({ firstName, lastName, email, imageUrl }) => {
  const response = await apiClient.post('/auth/sync', {
    firstName,
    lastName,
    email,
    imageUrl
  });
  return unwrap(response);
};

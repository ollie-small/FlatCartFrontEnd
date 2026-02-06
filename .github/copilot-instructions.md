# Shopping List Frontend - Copilot Instructions

## Architecture Overview

This is a **React + Vite** frontend for a collaborative shopping list app with **Clerk authentication** and a separate backend API (default: `http://localhost:8080`).

**Key Dependencies:**
- `@clerk/clerk-react` - Authentication (JWT tokens)
- `@tanstack/react-query` - Server state management
- `axios` - HTTP client with auth interceptors
- `react-router-dom` - Client-side routing

**Provider Hierarchy (mandatory order):**
```jsx
ClerkProvider → QueryClientProvider → AuthProvider → UserProvider → BrowserRouter
```

## Authentication Pattern

**Token flow:** Clerk manages auth → `AuthProvider` injects `getToken()` into axios interceptor → All API calls auto-include `Bearer <token>` header.

- `AuthProvider` (src/components/AuthProvider.jsx): Sets up token injection via `setGetTokenFn(getToken)`
- `UserProvider` (src/components/UserProvider.jsx): Syncs Clerk user to backend and exposes `userId` via `useCurrentUser()` hook
- `ProtectedRoute`: Wraps private routes, redirects to `/sign-in` if unauthenticated

**Do not manually add Authorization headers** - the axios interceptor in [src/api/client.js](src/api/client.js) handles this automatically.

## API Layer Structure

**Three-layer pattern:**
1. **Client** ([src/api/client.js](src/api/client.js)): Two axios instances - `apiClient` (auth) and `publicClient` (no auth, e.g., invitation previews)
2. **Endpoints** ([src/api/endpoints.js](src/api/endpoints.js)): Raw API functions grouped by resource (lists, items, invitations, members)
3. **Hooks** ([src/hooks/](src/hooks/)): React Query wrappers with cache invalidation

**Pattern for new endpoints:**
```javascript
// 1. Add to endpoints.js
export const doSomething = async (params) => {
  const response = await apiClient.post('/resource', params);
  return response.data;
};

// 2. Create hook in hooks/useResource.js
export const useDoSomething = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: doSomething,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resource'] });
    },
  });
};
```

## React Query Cache Keys

Use **hierarchical query keys** for proper invalidation:
- Lists: `['lists']` (all), `['lists', id]` (single)
- Items: `['lists', listId, 'items']` (all for list), `['lists', listId, 'items', itemId]` (single)
- Members: `['lists', listId, 'members']`
- Invitations: `['lists', listId, 'invitation']`

**Stale times:** Lists (5min), Items (2min), Members/Invitations (30s) - see [src/hooks/](src/hooks/) for specifics.

## Development Workflow

**Start single instance:**
```bash
npm run dev  # Vite dev server on port 3000 (or PORT env var)
```

**Multi-instance testing (shared lists):**
```bash
./start-dev.sh  # Runs ports 3000 + 3001 simultaneously
```
Use separate browser profiles to avoid Clerk cookie conflicts.

**Environment variables:**
```
VITE_CLERK_PUBLISHABLE_KEY=pk_test_...  # Required
VITE_API_BASE_URL=http://localhost:8080  # Optional, defaults to localhost:8080
```

## Component Patterns

**Page components** ([src/components/](src/components/)): Handle routing, state, and layout. Import hooks for data fetching.

**Form components** (`ListForm`, `ItemForm`): Reusable forms with controlled inputs. Accept `onSubmit`, `onCancel`, `initialData` props.

**State management:** Use React Query for server state, local `useState` for UI state (modals, editing modes).

**Owner vs. Member checks:**
```javascript
const { userId: currentUserId } = useCurrentUser();
const currentUserMember = members?.find(m => m.userId === currentUserId);
const isOwner = currentUserMember?.isOwner ?? false;
```

Only owners can delete lists/invite, but all members can add/edit items.

## Backend Integration

API documented in [FRONTEND_INTEGRATION_GUIDE.md](FRONTEND_INTEGRATION_GUIDE.md).

**Key endpoints:**
- `GET /lists` - User's lists (creator or member)
- `GET /lists/:id/items` - List items
- `POST /lists/:id/invitations` - Create shareable invite link
- `POST /invitations/:token/accept` - Join list via invite

**No user ID in requests** - backend extracts from JWT token. Never send `userId` in request bodies.

## Common Pitfalls

1. **Don't bypass providers** - `useCurrentUser()` requires `UserProvider`, Clerk hooks require `ClerkProvider`
2. **Use `publicClient` for unauthenticated endpoints** - e.g., `previewInvitation` (invitation preview before login)
3. **Invalidate queries after mutations** - React Query doesn't auto-refetch without explicit `invalidateQueries`
4. **Check `isLoaded` before Clerk data** - `useAuth().isLoaded` prevents rendering stale/undefined auth state
5. **Import from barrel exports** - Use `import { Component } from './components'` (see [src/components/index.js](src/components/index.js))

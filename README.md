# Shopping List Frontend

A collaborative shopping list web application built with **React + Vite**, featuring real-time list sharing, user authentication via Clerk, and a backend API for data persistence.

## Features

- 🔐 **Secure Authentication** - Clerk-based JWT authentication
- 📝 **Collaborative Lists** - Create, edit, and share shopping lists with others
- 👥 **Member Management** - Invite friends and manage who can edit your lists
- ✅ **Item Tracking** - Add, complete, and remove items from lists
- 🔗 **Shareable Invitations** - Generate invite links for easy collaboration
- ⚡ **Server State Management** - React Query for efficient data caching and synchronization

## Tech Stack

- **Frontend Framework**: React 18 with Vite
- **Authentication**: Clerk (@clerk/clerk-react)
- **State Management**: React Query (@tanstack/react-query)
- **HTTP Client**: Axios with JWT interceptors
- **Routing**: React Router v6
- **Build Tool**: Vite

## Prerequisites

- Node.js 16+ 
- npm or yarn
- Clerk account with publishable API key
- Backend API running (default: `http://localhost:8080`)

## Environment Setup

Create a `.env.local` file in the project root:

```env
VITE_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here
VITE_API_BASE_URL=http://localhost:8080
```

## Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Or run multi-instance for testing shared lists
./start-dev.sh
```

The app will be available at `http://localhost:3000` (or your configured PORT).

## Project Structure

```
src/
├── api/
│   ├── client.js          # Axios instances with auth interceptors
│   └── endpoints.js       # API endpoint definitions
├── components/
│   ├── AuthProvider.jsx   # Token injection for authenticated requests
│   ├── UserProvider.jsx   # User context synchronization
│   ├── ProtectedRoute.jsx # Route protection for authenticated pages
│   ├── ListsPage.jsx      # Main lists view
│   ├── ListDetailPage.jsx # Single list details
│   ├── InvitePage.jsx     # Invitation acceptance page
│   └── ...               # Other UI components
├── hooks/
│   ├── useShoppingLists.js    # List CRUD operations
│   ├── useShoppingItems.js    # Item management
│   ├── useMembers.js          # Member/permission management
│   └── useInvitations.js      # Invitation handling
└── App.jsx               # Main app component with routing
```

## Key Concepts

### Authentication Flow

1. Clerk manages user authentication
2. `AuthProvider` injects JWT token into axios interceptor
3. All API requests automatically include `Authorization: Bearer <token>` header
4. Backend validates token and extracts user ID

### Provider Hierarchy

Providers must be initialized in this order:
```
ClerkProvider → QueryClientProvider → AuthProvider → UserProvider → BrowserRouter
```

### API Pattern

1. **Endpoints** ([src/api/endpoints.js](src/api/endpoints.js)) - Raw API functions
2. **Hooks** ([src/hooks/](src/hooks/)) - React Query wrappers with cache invalidation
3. **Components** - Use hooks for data fetching and mutations

### React Query Caching

Hierarchical query keys enable smart invalidation:
- Lists: `['lists']`, `['lists', id]`
- Items: `['lists', listId, 'items']`, `['lists', listId, 'items', itemId]`
- Members: `['lists', listId, 'members']`
- Invitations: `['lists', listId, 'invitation']`

## Build & Deployment

```bash
# Create production build
npm run build

# Preview production build locally
npm run preview
```

Built files are output to `dist/` directory.

## Development Workflow

### Single Instance
```bash
npm run dev
```

### Multi-Instance Testing (Shared Lists)
```bash
./start-dev.sh
```
Runs two instances simultaneously on ports 3000 and 3001 for testing collaborative features with separate browser profiles.

## Backend Integration

See [FRONTEND_INTEGRATION_GUIDE.md](FRONTEND_INTEGRATION_GUIDE.md) for detailed API documentation.

**Key Endpoints:**
- `GET /lists` - Get user's lists
- `POST /lists` - Create new list
- `GET /lists/:id/items` - Get list items
- `POST /lists/:id/items` - Add item
- `POST /lists/:id/invitations` - Create invite link
- `POST /invitations/:token/accept` - Accept invite

## Common Patterns

### Using Hooks
```jsx
import { useShoppingLists } from '../hooks';

function MyComponent() {
  const { data: lists, isLoading } = useShoppingLists();
  const { mutate: createList } = useCreateList();
  
  return (
    // Your component
  );
}
```

### Checking Ownership
```jsx
import { useCurrentUser } from '../hooks';

function ListActions() {
  const { userId: currentUserId } = useCurrentUser();
  const isOwner = members?.find(m => m.userId === currentUserId)?.isOwner;
  
  return isOwner ? <DeleteButton /> : null;
}
```

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "useCurrentUser is undefined" | Ensure component is wrapped in `UserProvider` |
| API requests failing | Check `VITE_API_BASE_URL` and that backend is running |
| Clerk not showing sign-in | Verify `VITE_CLERK_PUBLISHABLE_KEY` in `.env.local` |
| Data not updating after mutation | Check that hooks include `onSuccess` cache invalidation |

## Contributing

1. Create a feature branch
2. Make your changes
3. Test with `npm run dev`
4. Commit with clear messages
5. Push and create a pull request

## License

MIT

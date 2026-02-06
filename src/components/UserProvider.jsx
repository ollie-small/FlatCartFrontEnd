import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth, useUser } from '@clerk/clerk-react';
import { syncUserToBackend } from '../api/endpoints';

// Create context
const UserContext = createContext();

/**
 * Provider that stores the current user's database userId
 * Makes it available throughout the app via useCurrentUser()
 */
export function UserProvider({ children }) {
  const { getToken } = useAuth();
  const { user, isLoaded } = useUser();
  const [userId, setUserId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Sync user to backend and get their database userId
    if (isLoaded && user) {
      syncUserToBackend({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.primaryEmailAddress?.emailAddress || '',
        imageUrl: user.imageUrl || null
      })
        .then((response) => {
          setUserId(response.userId);
        })
        .catch((error) => {
          console.error('Failed to sync user to backend:', error);
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else if (!isLoaded) {
      setIsLoading(true);
    } else {
      setIsLoading(false);
    }
  }, [user?.id, isLoaded]);

  return (
    <UserContext.Provider value={{ userId, isLoading }}>
      {children}
    </UserContext.Provider>
  );
}

/**
 * Hook to access the current user's database userId
 */
export function useCurrentUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useCurrentUser must be used within UserProvider');
  }
  return context;
}

import { useEffect } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { setGetTokenFn } from '../api/client';

/**
 * Component that sets up the auth token provider for API calls.
 * Must be rendered inside ClerkProvider.
 */
export function AuthProvider({ children }) {
  const { getToken } = useAuth();

  useEffect(() => {
    // Set the token getter function for the API client
    setGetTokenFn(getToken);
  }, [getToken]);

  return children;
}

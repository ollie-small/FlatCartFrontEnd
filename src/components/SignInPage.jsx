import { SignIn } from '@clerk/clerk-react';

export function SignInPage() {
  return (
    <div className="auth-page">
      <h1>Shopping List</h1>
      <p>Sign in to manage your shopping lists</p>
      <SignIn 
        routing="path" 
        path="/sign-in" 
        signUpUrl="/sign-up"
        afterSignInUrl="/"
      />
    </div>
  );
}

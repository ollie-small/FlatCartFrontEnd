import { SignUp } from '@clerk/clerk-react';

export function SignUpPage() {
  return (
    <div className="auth-page">
      <h1>Shopping List</h1>
      <p>Create an account to get started</p>
      <SignUp 
        routing="path" 
        path="/sign-up" 
        signInUrl="/sign-in"
        afterSignUpUrl="/"
      />
    </div>
  );
}

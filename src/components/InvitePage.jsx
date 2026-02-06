import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth, SignInButton } from '@clerk/clerk-react';
import { usePreviewInvitation, useAcceptInvitation } from '../hooks';

export function InvitePage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { isSignedIn, isLoaded } = useAuth();
  const [accepted, setAccepted] = useState(false);

  const { data: preview, isLoading: previewLoading, error: previewError } = usePreviewInvitation(token);
  const acceptInvitation = useAcceptInvitation();

  const handleAccept = async () => {
    try {
      const result = await acceptInvitation.mutateAsync(token);
      setAccepted(true);
      // Redirect to the list after a short delay
      setTimeout(() => {
        navigate(`/lists/${result.listId}`);
      }, 1500);
    } catch (err) {
      console.error('Failed to accept invitation:', err);
      alert('Failed to accept invitation: ' + (err.response?.data?.error || err.message));
    }
  };

  if (previewLoading || !isLoaded) {
    return (
      <div className="page">
        <div className="invite-page">
          <p>Loading invitation...</p>
        </div>
      </div>
    );
  }

  if (previewError) {
    return (
      <div className="page">
        <div className="invite-page">
          <div className="invite-card error-card">
            <h2>Invalid Invitation</h2>
            <p>This invitation link is invalid or has expired.</p>
            <Link to="/" className="btn btn-primary">Go to My Lists</Link>
          </div>
        </div>
      </div>
    );
  }

  if (accepted) {
    return (
      <div className="page">
        <div className="invite-page">
          <div className="invite-card success-card">
            <h2>🎉 You've joined the list!</h2>
            <p>Redirecting you to "{preview?.listName}"...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="invite-page">
        <div className="invite-card">
          <h2>You're invited!</h2>
          <div className="invite-details">
            <p className="invite-list-name">📋 {preview?.listName}</p>
            <p className="invite-creator">Shared by: {preview?.createdBy}</p>
          </div>

          {isSignedIn ? (
            <button
              className="btn btn-primary btn-large"
              onClick={handleAccept}
              disabled={acceptInvitation.isPending}
            >
              {acceptInvitation.isPending ? 'Joining...' : 'Accept & Join List'}
            </button>
          ) : (
            <div className="sign-in-prompt">
              <p>Sign in to accept this invitation</p>
              <SignInButton mode="modal">
                <button className="btn btn-primary btn-large">Sign In to Join</button>
              </SignInButton>
            </div>
          )}

          <Link to="/" className="back-link">← Back to my lists</Link>
        </div>
      </div>
    </div>
  );
}

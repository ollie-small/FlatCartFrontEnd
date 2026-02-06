import { useState } from 'react';
import { Link } from 'react-router-dom';
import { UserButton } from '@clerk/clerk-react';
import { useLists, useCreateList, useDeleteList } from '../hooks';
import { useCurrentUser } from './UserProvider';
import { ListForm } from './ListForm';
import { AlertModal } from './AlertModal';

// Helper to get display name with email fallback
const getDisplayName = (user) => {
  if (!user) return 'Unknown';
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ').trim();
  return fullName || user.email || 'Unknown';
};

export function ListsPage() {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const { data: lists, isLoading, error } = useLists();
  const { userId: currentUserId } = useCurrentUser();
  const createList = useCreateList();
  const deleteList = useDeleteList();

  // Check if current user is owner of a list
  const isOwner = (list) => list.createdBy?.id === currentUserId;

  const handleCreateList = async (data) => {
    try {
      await createList.mutateAsync(data);
      setShowCreateForm(false);
    } catch (err) {
      console.error('Failed to create list:', err);
      alert('Failed to create list: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleDeleteList = (listId, listName) => {
    setConfirmAction({
      title: 'Delete List',
      message: `Delete "${listName}"? This cannot be undone.`,
      onConfirm: async () => {
        try {
          await deleteList.mutateAsync(listId);
        } catch (err) {
          console.error('Failed to delete list:', err);
          alert('Failed to delete list: ' + (err.response?.data?.error || err.message));
        }
      }
    });
  };

  if (isLoading) {
    return (
      <div className="page">
        <p>Loading lists...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <div className="error">
          Error loading lists: {error.response?.data?.error || error.message}
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="header">
        <h1>My Shopping Lists</h1>
        <UserButton afterSignOutUrl="/sign-in" />
      </header>

      <div className="actions">
        <button 
          className="btn btn-primary"
          onClick={() => setShowCreateForm(true)}
        >
          + New List
        </button>
      </div>

      {showCreateForm && (
        <ListForm
          onSubmit={handleCreateList}
          onCancel={() => setShowCreateForm(false)}
          isLoading={createList.isPending}
        />
      )}

      {lists?.length === 0 ? (
        <div className="empty-state">
          <p>No shopping lists yet. Create one to get started!</p>
        </div>
      ) : (
        <div className="list-grid">
          {lists?.map((list) => (
            <div key={list.id} className="list-card">
              <Link to={`/lists/${list.id}`} className="list-card-link">
                <h3>{list.name}</h3>
                {list.description && <p>{list.description}</p>}
                <div className="list-card-meta">
                  <small>Created: {new Date(list.createdAt).toLocaleDateString()}</small>
                  {list.createdBy && (
                    <span className="list-owner-badge">
                      {isOwner(list) ? 'Owner' : `By ${getDisplayName(list.createdBy)}`}
                    </span>
                  )}
                </div>
              </Link>
              {isOwner(list) && (
                <button
                  className="btn btn-danger btn-small"
                  onClick={() => handleDeleteList(list.id, list.name)}
                  disabled={deleteList.isPending}
                >
                  Delete
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {confirmAction && (
        <AlertModal
          title={confirmAction.title}
          message={confirmAction.message}
          type="confirm"
          confirmText="Delete"
          confirmStyle="danger"
          onConfirm={confirmAction.onConfirm}
          onClose={() => setConfirmAction(null)}
        />
      )}
    </div>
  );
}

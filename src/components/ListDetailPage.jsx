import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { UserButton } from '@clerk/clerk-react';
import { useList, useUpdateList, useDeleteList } from '../hooks';
import { useItems, useCreateItem, useUpdateItem, useDeleteItem, useToggleItemInCart, useToggleItemPurchased } from '../hooks';
import { useGetInvitation, useCreateInvitation, useRevokeInvitation } from '../hooks';
import { useMembers, useRemoveMember, useLeaveList } from '../hooks';
import { useSettlement } from '../hooks';
import { useCurrentUser } from './UserProvider';
import { ListForm } from './ListForm';
import { ItemForm } from './ItemForm';
import { AlertModal } from './AlertModal';

// Helper to get display name with email fallback
const getDisplayName = (user) => {
  if (!user) return 'Unknown';
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ').trim();
  return fullName || user.email || 'Unknown';
};

// Helper to get display name from member record
const getMemberDisplayName = (member) => {
  if (!member) return 'Unknown';
  const fullName = [member.firstName, member.lastName].filter(Boolean).join(' ').trim();
  return fullName || member.email || 'Unknown';
};

export function ListDetailPage() {
  const { listId } = useParams();
  const navigate = useNavigate();
  const { userId: currentUserId } = useCurrentUser();
  
  const [showEditForm, setShowEditForm] = useState(false);
  const [showAddItem, setShowAddItem] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showMembersModal, setShowMembersModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showSettlementModal, setShowSettlementModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null); // { action, title, message, onConfirm }

  const { data: list, isLoading: listLoading, error: listError } = useList(listId);
  const { data: items, isLoading: itemsLoading, error: itemsError } = useItems(listId);
  const { data: members } = useMembers(listId);
  
  const updateList = useUpdateList();
  const deleteList = useDeleteList();
  const createItem = useCreateItem(listId);
  const updateItem = useUpdateItem(listId);
  const deleteItem = useDeleteItem(listId);
  const { data: invitation } = useGetInvitation(listId);
  const createInvitation = useCreateInvitation(listId);
  const revokeInvitation = useRevokeInvitation(listId);
  const removeMember = useRemoveMember(listId);
  const leaveList = useLeaveList();
  const toggleItemInCart = useToggleItemInCart(listId);
  const toggleItemPurchased = useToggleItemPurchased(listId);
  const { data: settlement, isLoading: settlementLoading } = useSettlement(listId, { enabled: showSettlementModal });

  // Check if current user is owner - match by userId
  const currentUserMember = members?.find(m => m.userId === currentUserId);
  const isOwner = currentUserMember?.isOwner ?? false;

  // Open share modal
  const handleOpenShareModal = () => {
    setShowShareModal(true);
  };

  // List handlers
  const handleUpdateList = async (data) => {
    try {
      await updateList.mutateAsync({ listId, ...data });
      setShowSettingsModal(false);
    } catch (err) {
      console.error('Failed to update list:', err);
      alert('Failed to update list: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleDeleteList = async () => {
    setConfirmAction({
      action: 'deleteList',
      title: 'Delete List',
      message: `Are you sure you want to delete "${list.name}"? All items will be deleted permanently. This cannot be undone.`,
      onConfirm: async () => {
        try {
          await deleteList.mutateAsync(listId);
          navigate('/');
        } catch (err) {
          console.error('Failed to delete list:', err);
          alert('Failed to delete list: ' + (err.response?.data?.error || err.message));
        }
      }
    });
  };

  // Share/Invite handlers
  const handleCreateInvite = async () => {
    try {
      await createInvitation.mutateAsync();
    } catch (err) {
      console.error('Failed to create invitation:', err);
      alert('Failed to create invitation: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleRevokeInvite = async () => {
    setConfirmAction({
      action: 'revokeInvite',
      title: 'Revoke Invite Link',
      message: 'Are you sure? Anyone with the link will no longer be able to join this list.',
      onConfirm: async () => {
        try {
          await revokeInvitation.mutateAsync();
        } catch (err) {
          console.error('Failed to revoke invitation:', err);
          alert('Failed to revoke invitation: ' + (err.response?.data?.error || err.message));
        }
      }
    });
  };

  const copyInviteLink = (token) => {
    const inviteUrl = `${window.location.origin}/invite/${token}`;
    navigator.clipboard.writeText(inviteUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Member handlers
  const handleRemoveMember = async (userId, memberName) => {
    setConfirmAction({
      action: 'removeMember',
      title: 'Remove Member',
      message: `Remove ${memberName} from this list? They will lose access.`,
      onConfirm: async () => {
        try {
          await removeMember.mutateAsync(userId);
        } catch (err) {
          console.error('Failed to remove member:', err);
          alert('Failed to remove member: ' + (err.response?.data?.error || err.message));
        }
      }
    });
  };

  const handleLeaveList = async () => {
    setConfirmAction({
      action: 'leaveList',
      title: 'Leave List',
      message: isOwner
        ? `Are you sure you want to leave "${list.name}"? Ownership will transfer to the longest serving member. You will lose access.`
        : `Are you sure you want to leave "${list.name}"? You will lose access to this list.`,
      onConfirm: async () => {
        try {
          await leaveList.mutateAsync(listId);
          navigate('/');
        } catch (err) {
          console.error('Failed to leave list:', err);
          alert('Failed to leave list: ' + (err.response?.data?.error || err.message));
        }
      }
    });
  };

  // Item handlers
  const handleAddItem = async (data) => {
    try {
      await createItem.mutateAsync(data);
      setShowAddItem(false);
    } catch (err) {
      console.error('Failed to add item:', err);
      alert('Failed to add item: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleUpdateItem = async (data) => {
    try {
      await updateItem.mutateAsync({ itemId: editingItem.id, ...data });
      setEditingItem(null);
    } catch (err) {
      console.error('Failed to update item:', err);
      alert('Failed to update item: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleDeleteItem = (itemId, itemName) => {
    setConfirmAction({
      action: 'deleteItem',
      title: 'Delete Item',
      message: `Are you sure you want to delete "${itemName}"? This cannot be undone.`,
      onConfirm: async () => {
        try {
          await deleteItem.mutateAsync(itemId);
        } catch (err) {
          console.error('Failed to delete item:', err);
          alert('Failed to delete item: ' + (err.response?.data?.error || err.message));
        }
      }
    });
  };

  // Toggle item in cart status
  const handleToggleInCart = async (item) => {
    try {
      await toggleItemInCart.mutateAsync({ itemId: item.id, inCart: !item.inCart });
    } catch (err) {
      console.error('Failed to update item:', err);
      alert('Failed to update item: ' + (err.response?.data?.error || err.message));
    }
  };

  // Toggle item purchased status
  const handleTogglePurchased = async (item) => {
    // If unpurchasing (going from purchased to not purchased), show warning
    if (item.purchased) {
      setConfirmAction({
        action: 'unpurchaseItem',
        title: 'Undo Purchase',
        message: `Are you sure you want to mark "${item.name}" as not purchased? This will affect settlement calculations and any recorded debts for this item.`,
        onConfirm: async () => {
          try {
            await toggleItemPurchased.mutateAsync({ itemId: item.id, purchased: false });
          } catch (err) {
            console.error('Failed to update item:', err);
            alert('Failed to update item: ' + (err.response?.data?.error || err.message));
          }
        }
      });
      return;
    }
    
    // Purchasing - no warning needed
    try {
      await toggleItemPurchased.mutateAsync({ itemId: item.id, purchased: true });
    } catch (err) {
      console.error('Failed to update item:', err);
      alert('Failed to update item: ' + (err.response?.data?.error || err.message));
    }
  };

  // Purchase all items in cart
  const handlePurchaseAllInCart = async () => {
    const inCartItems = items?.filter(item => item.inCart && !item.purchased) || [];
    if (inCartItems.length === 0) return;
    
    try {
      // Purchase items sequentially to avoid race conditions
      for (const item of inCartItems) {
        await toggleItemPurchased.mutateAsync({ itemId: item.id, purchased: true });
      }
    } catch (err) {
      console.error('Failed to purchase items:', err);
      alert('Failed to purchase some items: ' + (err.response?.data?.error || err.message));
    }
  };

  // Calculate totals
  const totalPrice = items?.reduce((sum, item) => sum + (item.price || 0), 0) || 0;
  const purchasedTotal = items?.reduce((sum, item) => item.purchased ? sum + (item.price || 0) : sum, 0) || 0;
  const unpurchasedCount = items?.filter(item => !item.purchased).length || 0;
  const inCartCount = items?.filter(item => item.inCart && !item.purchased).length || 0;

  if (listLoading || itemsLoading) {
    return (
      <div className="page">
        <p>Loading...</p>
      </div>
    );
  }

  if (listError) {
    return (
      <div className="page">
        <Link to="/" className="back-link">← Back to lists</Link>
        <div className="error">
          Error loading list: {listError.response?.data?.error || listError.message}
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="header">
        <Link to="/" className="back-link">← Back to lists</Link>
        <UserButton afterSignOutUrl="/sign-in" />
      </header>

      <div className="list-header">
        <div>
          <h1>{list.name}</h1>
          {list.description && <p className="description">{list.description}</p>}
        </div>
        <div className="list-actions">
          <button 
            className="btn btn-primary"
            onClick={handleOpenShareModal}
          >
            Share
          </button>
          <button 
            className="btn btn-secondary"
            onClick={() => setShowMembersModal(true)}
          >
            Members{members?.length > 0 && ` (${members.length})`}
          </button>
          {purchasedTotal > 0 && (
            <button 
              className="btn btn-secondary"
              onClick={() => setShowSettlementModal(true)}
            >
              💰 Settlement
            </button>
          )}
          <button 
            className="btn btn-secondary"
            onClick={() => setShowSettingsModal(true)}
            title="Edit, leave, or delete"
          >
            ⚙️ Settings
          </button>
        </div>
      </div>

      {showSettingsModal && (
        <div className="modal-overlay" onClick={() => setShowSettingsModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Settings</h3>
            
            {/* Edit Section */}
            <div className="settings-section">
              <h4>Edit List</h4>
              <ListForm
                initialData={list}
                onSubmit={handleUpdateList}
                onCancel={() => setShowSettingsModal(false)}
                isLoading={updateList.isPending}
              />
            </div>

            {/* Danger Zone */}
            <div className="settings-section danger-zone">
              <h4>Danger Zone</h4>
              <div className="danger-actions">
                <div className="danger-action">
                  <p className="settings-description">
                    Leave this list. You will lose access.
                  </p>
                  <button 
                    className="btn btn-danger"
                    onClick={handleLeaveList}
                    disabled={leaveList.isPending}
                  >
                    {leaveList.isPending ? 'Leaving...' : 'Leave List'}
                  </button>
                </div>
                {isOwner && (
                  <div className="danger-action">
                    <p className="settings-description">
                      Delete this list permanently. This cannot be undone.
                    </p>
                    <button 
                      className="btn btn-danger"
                      onClick={handleDeleteList}
                      disabled={deleteList.isPending}
                    >
                      {deleteList.isPending ? 'Deleting...' : 'Delete List'}
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="form-actions">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowSettingsModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showShareModal && (
        <div className="modal-overlay" onClick={() => setShowShareModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Share List</h3>
            <p className="share-description">
              Create an invite link to share this list with others. They'll be able to view and edit items.
            </p>
            
            {invitation ? (
              <div className="current-invite">
                <div className="invite-link-box">
                  <input 
                    type="text" 
                    readOnly 
                    value={`${window.location.origin}/invite/${invitation.token}`}
                    className="invite-link-input"
                  />
                  <button
                    className="btn btn-primary"
                    onClick={() => copyInviteLink(invitation.token)}
                  >
                    {copiedLink ? 'Copied!' : 'Copy'}
                  </button>
                </div>
                <p className="invite-expiry">
                  Expires: {new Date(invitation.expiresAt).toLocaleDateString()}
                </p>
                <div className="invite-actions">
                  <button 
                    className="btn btn-secondary btn-small"
                    onClick={handleCreateInvite}
                    disabled={createInvitation.isPending}
                  >
                    {createInvitation.isPending ? 'Regenerating...' : 'Regenerate Link'}
                  </button>
                  <button 
                    className="btn btn-danger btn-small"
                    onClick={handleRevokeInvite}
                    disabled={revokeInvitation.isPending}
                  >
                    {revokeInvitation.isPending ? 'Revoking...' : 'Revoke'}
                  </button>
                </div>
              </div>
            ) : (
              <button 
                className="btn btn-primary"
                onClick={handleCreateInvite}
                disabled={createInvitation.isPending}
              >
                {createInvitation.isPending ? 'Creating...' : 'Generate Invite Link'}
              </button>
            )}

            <div className="form-actions">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowShareModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showMembersModal && (
        <div className="modal-overlay" onClick={() => setShowMembersModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h3>Members</h3>
            <p className="share-description">
              People who have access to this list.
            </p>
            
            <div className="members-list">
              {members?.map((member) => (
                <div key={member.userId} className={`member-card ${member.isArchived ? 'member-archived' : ''}`}>
                  <div className="member-info">
                    {member.profileImageUrl && (
                      <img 
                        src={member.profileImageUrl} 
                        alt="" 
                        className="member-avatar"
                      />
                    )}
                    <div>
                      <span className="member-name">
                        {getMemberDisplayName(member)}
                        {member.userId === currentUserId && ' (You)'}
                      </span>
                      {member.isOwner && <span className="owner-badge">Owner</span>}
                      {member.isArchived && <span className="archived-badge">Left</span>}
                    </div>
                  </div>
                  {isOwner && !member.isOwner && !member.isArchived && (
                    <button
                      className="btn btn-danger btn-small"
                      onClick={() => handleRemoveMember(member.userId, getMemberDisplayName(member))}
                      disabled={removeMember.isPending}
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="form-actions">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowMembersModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="items-section">
        <div className="items-header">
          <h2>Items ({items?.length || 0})</h2>
          <div className="items-header-actions">
            {inCartCount > 0 && (
              <button 
                className="btn btn-success"
                onClick={handlePurchaseAllInCart}
                disabled={toggleItemPurchased.isPending}
              >
                🛒 Purchase All in Cart ({inCartCount})
              </button>
            )}
            <button 
              className="btn btn-primary"
              onClick={() => setShowAddItem(true)}
            >
              + Add Item
            </button>
          </div>
        </div>

        {showAddItem && (
          <ItemForm
            onSubmit={handleAddItem}
            onCancel={() => setShowAddItem(false)}
            isLoading={createItem.isPending}
            members={members?.filter(m => !m.isArchived)}
            currentUserId={currentUserId}
          />
        )}

        {itemsError && (
          <div className="error">
            Error loading items: {itemsError.response?.data?.error || itemsError.message}
          </div>
        )}

        {items?.length === 0 ? (
          <div className="empty-state">
            <p>No items in this list yet. Add one!</p>
          </div>
        ) : (
          <>
            <div className="items-list">
              {items?.map((item) => (
                <div key={item.id} className={`item-card ${item.purchased ? 'item-purchased' : ''} ${item.inCart ? 'item-in-cart' : ''}`}>
                  {editingItem?.id === item.id ? (
                    <ItemForm
                      initialData={item}
                      onSubmit={handleUpdateItem}
                      onCancel={() => setEditingItem(null)}
                      isLoading={updateItem.isPending}
                      members={members?.filter(m => !m.isArchived)}
                      isPurchased={item.purchased}
                      currentUserId={currentUserId}
                    />
                  ) : (
                    <>
                      <div className="item-status-toggle">
                        {!item.purchased ? (
                          <button
                            className={`status-btn cart-btn ${item.inCart ? 'active' : ''}`}
                            onClick={() => handleToggleInCart(item)}
                            disabled={toggleItemInCart.isPending}
                            title={item.inCart ? 'Remove from cart' : 'Add to cart'}
                          >
                            🛒
                          </button>
                        ) : (
                          <span className="status-icon purchased-icon" title="Purchased">✓</span>
                        )}
                      </div>
                      <div className="item-info">
                        <div className="item-header">
                          <strong className={item.purchased ? 'purchased-text' : ''}>{item.name}</strong>
                          {item.price > 0 && <span className="price">${item.price.toFixed(2)}</span>}
                        </div>
                        {item.itemSplits && item.itemSplits.length > 0 && (
                          <div className="item-splits">
                            <span className="splits-label">For:</span>
                            <div className="splits-names">
                              {item.itemSplits.map(s => {
                                const memberInfo = members?.find(m => m.userId === s.user.id);
                                const isArchived = memberInfo?.isArchived ?? false;
                                const displayName = getDisplayName(s.user);
                                return (
                                  <span 
                                    key={s.id} 
                                    className={`split-name-badge ${isArchived ? 'split-name-archived' : ''}`}
                                    title={isArchived ? 'This member has left the list' : undefined}
                                  >
                                    {displayName}
                                    {isArchived && ' (left)'}
                                  </span>
                                );
                              })}
                            </div>
                          </div>
                        )}
                        {item.notes && <p className="notes">{item.notes}</p>}
                        {item.purchased && item.purchasedByName && (
                          <p className="purchased-by">
                            Purchased by {item.purchasedByName}
                            {item.purchasedAt && ` • ${new Date(item.purchasedAt).toLocaleDateString()}`}
                          </p>
                        )}
                      </div>
                      <div className="item-actions">
                        {!item.purchased ? (
                          <button
                            className="btn btn-success btn-small"
                            onClick={() => handleTogglePurchased(item)}
                            disabled={toggleItemPurchased.isPending}
                            title="Mark as purchased"
                          >
                            Buy
                          </button>
                        ) : (
                          <button
                            className="btn btn-secondary btn-small"
                            onClick={() => handleTogglePurchased(item)}
                            disabled={toggleItemPurchased.isPending}
                            title="Undo purchase"
                          >
                            Undo
                          </button>
                        )}
                        <button
                          className="btn btn-secondary btn-small"
                          onClick={() => setEditingItem(item)}
                        >
                          Edit
                        </button>
                        {!item.purchased && (
                          <button
                            className="btn btn-danger btn-small"
                            onClick={() => handleDeleteItem(item.id, item.name)}
                            disabled={deleteItem.isPending}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>

            {totalPrice > 0 && (
              <div className="totals-section">
                <div className="totals-row">
                  <span>Items remaining:</span>
                  <span>{unpurchasedCount} {inCartCount > 0 && `(${inCartCount} in cart)`}</span>
                </div>
                <div className="totals-row">
                  <span>Purchased:</span>
                  <span className="purchased-amount">${purchasedTotal.toFixed(2)}</span>
                </div>
                <div className="totals-row total-line">
                  <strong>Total:</strong>
                  <strong>${totalPrice.toFixed(2)}</strong>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {confirmAction && (
        <AlertModal
          title={confirmAction.title}
          message={confirmAction.message}
          type="confirm"
          confirmText="Confirm"
          confirmStyle="danger"
          onConfirm={confirmAction.onConfirm}
          onClose={() => setConfirmAction(null)}
        />
      )}

      {showSettlementModal && (
        <div className="modal-overlay" onClick={() => setShowSettlementModal(false)}>
          <div className="modal-content settlement-modal" onClick={(e) => e.stopPropagation()}>
            <h3>💰 Settlement</h3>
            
            {settlementLoading ? (
              <p>Loading settlement...</p>
            ) : settlement ? (
              <>
                <div className="settlement-summary">
                  <div className="settlement-totals">
                    <div className="settlement-total-row">
                      <span>Total List Cost:</span>
                      <span>${settlement.totalListCost?.toFixed(2) || '0.00'}</span>
                    </div>
                    <div className="settlement-total-row highlight">
                      <span>Total Purchased:</span>
                      <span className="purchased-amount">${settlement.totalPurchased?.toFixed(2) || '0.00'}</span>
                    </div>
                  </div>
                </div>

                {settlement.members && settlement.members.length > 0 && (
                  <div className="settlement-section">
                    <h4>Member Balances</h4>
                    <p className="settlement-help-text">Paid = what they spent · Share = their fair portion · Balance = what they're owed (+) or owe (-)</p>
                    <div className="settlement-members">
                      {settlement.members.map((member) => (
                        <div key={member.userId} className="settlement-member-card">
                          <div className="member-name-col">
                            <span className="member-name">{member.name}</span>
                            {member.userId === currentUserId && <span className="you-badge">(You)</span>}
                          </div>
                          <div className="member-balance-col">
                            <div className="balance-details">
                              <span className="balance-label">Paid:</span>
                              <span>${member.totalPaid?.toFixed(2) || '0.00'}</span>
                            </div>
                            <div className="balance-details">
                              <span className="balance-label">Share:</span>
                              <span>${member.totalOwes?.toFixed(2) || '0.00'}</span>
                            </div>
                            <div className={`net-balance ${member.netBalance > 0 ? 'positive' : member.netBalance < 0 ? 'negative' : ''}`}>
                              {member.netBalance > 0 ? '+' : ''}${member.netBalance?.toFixed(2) || '0.00'}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {settlement.balances && settlement.balances.filter(b => b.amount > 0).length > 0 && (
                  <div className="settlement-section">
                    <h4>Who Owes Whom</h4>
                    <div className="settlement-transfers">
                      {settlement.balances
                        .filter(b => b.amount > 0)
                        .map((balance, idx) => (
                          <div key={idx} className="transfer-row">
                            <span className="transfer-from">{balance.fromName}</span>
                            <span className="transfer-arrow">→</span>
                            <span className="transfer-to">{balance.toName}</span>
                            <span className="transfer-amount">${balance.amount.toFixed(2)}</span>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {(!settlement.balances || settlement.balances.filter(b => b.amount > 0).length === 0) && (
                  <div className="settlement-empty">
                    <p>All settled up! 🎉</p>
                  </div>
                )}
              </>
            ) : (
              <p>No settlement data available.</p>
            )}

            <div className="form-actions">
              <button 
                className="btn btn-secondary"
                onClick={() => setShowSettlementModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

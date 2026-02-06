import { useState, useMemo } from 'react';
import { AlertModal } from './AlertModal';

// Helper to get display name with email fallback
const getMemberDisplayName = (member) => {
  if (!member) return 'Unknown';
  const fullName = [member.firstName, member.lastName].filter(Boolean).join(' ').trim();
  return fullName || member.email || 'Unknown';
};

export function ItemForm({ initialData, onSubmit, onCancel, isLoading, members = [], isPurchased = false, currentUserId }) {
  const [name, setName] = useState(initialData?.name || '');
  const [price, setPrice] = useState(initialData?.price?.toString() || '');
  const [notes, setNotes] = useState(initialData?.notes || '');
  const [validationError, setValidationError] = useState(null);
  
  // Initialize split user IDs:
  // - If editing, use existing itemSplits
  // - If adding new item and currentUserId is provided, default to current user
  const getInitialSplitIds = () => {
    if (initialData?.itemSplits) {
      return initialData.itemSplits.map(split => Number(split.user.id));
    }
    // For new items, default to current user if they're in the members list
    if (currentUserId && members.some(m => Number(m.userId) === Number(currentUserId))) {
      return [Number(currentUserId)];
    }
    return [];
  };
  
  const [selectedSplitUserIds, setSelectedSplitUserIds] = useState(getInitialSplitIds);

  // Helper to check if a userId is selected (handles type coercion)
  const isUserSelected = (userId) => {
    return selectedSplitUserIds.some(id => Number(id) === Number(userId));
  };

  // Calculate amount per person
  const splitAmount = useMemo(() => {
    const priceValue = price ? parseFloat(price) : 0;
    if (selectedSplitUserIds.length === 0 || priceValue === 0) return 0;
    return priceValue / selectedSplitUserIds.length;
  }, [price, selectedSplitUserIds.length]);

  const toggleSplitUser = (userId) => {
    const numUserId = Number(userId);
    setSelectedSplitUserIds(prev => 
      prev.some(id => Number(id) === numUserId)
        ? prev.filter(id => Number(id) !== numUserId)
        : [...prev, numUserId]
    );
  };

  const selectAll = () => {
    setSelectedSplitUserIds(members.map(m => Number(m.userId)));
  };

  const selectNone = () => {
    setSelectedSplitUserIds([]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!name.trim()) {
      setValidationError({
        title: 'Name Required',
        message: 'Please enter a name for this item.'
      });
      return;
    }
    
    const priceValue = price ? parseFloat(price) : 0;
    if (price && isNaN(priceValue)) {
      setValidationError({
        title: 'Invalid Price',
        message: 'Please enter a valid number for the price.'
      });
      return;
    }

    if (selectedSplitUserIds.length === 0 && members.length > 0) {
      setValidationError({
        title: 'Split Required',
        message: 'This item must be assigned to at least one person. Please select who this item is for.'
      });
      return;
    }

    onSubmit({ 
      name: name.trim(), 
      price: priceValue,
      notes: notes.trim(),
      splitUserIds: selectedSplitUserIds
    });
  };

  const priceValue = price ? parseFloat(price) : 0;
  const showSplitSection = members.length > 0;

  return (
    <div className="form-inline">
      <form onSubmit={handleSubmit} className="form">
        <h4>{initialData ? 'Edit Item' : 'Add New Item'}</h4>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="itemName">Name *</label>
            <input
              id="itemName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Milk"
              autoFocus
            />
          </div>

          <div className="form-group form-group-small">
            <label htmlFor="itemPrice">Price ($)</label>
            <input
              id="itemPrice"
              type="number"
              step="0.01"
              min="0"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="0.00"
              disabled={isPurchased}
            />
            {isPurchased && (
              <span className="field-locked-hint">Unpurchase to change price</span>
            )}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="itemNotes">Notes</label>
          <input
            id="itemNotes"
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional notes..."
          />
        </div>

        {showSplitSection && (
          <div className="form-group">
            <div className="split-header">
              <label>Split Cost Between</label>
              {!isPurchased && (
                <div className="split-quick-actions">
                  <button type="button" className="btn-link" onClick={selectAll}>All</button>
                  <span className="separator">|</span>
                  <button type="button" className="btn-link" onClick={selectNone}>None</button>
                </div>
              )}
            </div>
            {isPurchased && (
              <p className="field-locked-hint">Splits cannot be changed on purchased items. Unpurchase first if needed.</p>
            )}
            
            <div className="split-selection">
              {members.length === 0 ? (
                <p className="no-members-hint">No active members available. Members may have left the list.</p>
              ) : (
                members.map(member => {
                  const isSelected = isUserSelected(member.userId);
                  return (
                    <button
                      key={member.userId}
                      type="button"
                      className={`split-chip ${isSelected ? 'selected' : ''} ${isPurchased ? 'locked' : ''}`}
                      onClick={() => !isPurchased && toggleSplitUser(member.userId)}
                      disabled={isLoading || isPurchased}
                    >
                      {getMemberDisplayName(member)}
                      {isSelected && <span className="chip-check">✓</span>}
                    </button>
                  );
                })
              )}
            </div>

            {selectedSplitUserIds.length > 0 && (
              <div className="split-preview">
                <span className="split-amount">${splitAmount.toFixed(2)}</span>
                <span className="split-label">per person ({selectedSplitUserIds.length} {selectedSplitUserIds.length === 1 ? 'person' : 'people'})</span>
              </div>
            )}
          </div>
        )}

        <div className="form-actions">
          <button 
            type="button" 
            className="btn btn-secondary btn-small"
            onClick={onCancel}
            disabled={isLoading}
          >
            Cancel
          </button>
          <button 
            type="submit" 
            className="btn btn-primary btn-small"
            disabled={isLoading}
          >
            {isLoading ? 'Saving...' : (initialData ? 'Update' : 'Add')}
          </button>
        </div>
      </form>

      {validationError && (
        <AlertModal
          title={validationError.title}
          message={validationError.message}
          type="alert"
          onClose={() => setValidationError(null)}
        />
      )}
    </div>
  );
}

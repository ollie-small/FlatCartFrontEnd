# Archived Members & Settlement UI Implementation Plan

## Overview
This document tracks the implementation of two related sets of changes:
1. Settlement Modal UI improvements for better readability
2. Backend integration for archived members and purchased item restrictions

---

## 1. Settlement Modal UI Improvements

### Current Issues (from screenshot)
- "Total List Cost" may be redundant (debatable - shows full list value vs purchased)
- **Member Balances section confusion:**
  - "PAID" column is fine
  - "OWES" column is misleading - it shows how much a member is **responsible for** (their share), not what they currently owe to others
  - The net balance column (red/green) is correct and intuitive
- **Proposed label changes:**
  - "Owes" → "Share" (their fair share of the cost)
  - OR restructure to show: "Paid: $X | Share: $Y | Balance: +/-$Z"

### Implementation
- [x] Change "Owes" label to "Share" (clearer that it's their portion)
- [x] Added help text explaining: "Paid = what they spent · Share = their fair portion · Balance = what they're owed (+) or owe (-)"
- [x] Keep the net balance with color coding (already good)

---

## 2. Backend API Changes to Integrate

### 2.1 Members API - isArchived Field
**Endpoint:** `GET /lists/{id}/members`

Now includes `isArchived` field:
```json
{
  "userId": 2,
  "email": "bob@example.com", 
  "firstName": "Bob",
  "isOwner": false,
  "isArchived": true  // ← Member left but has debt history
}
```

**Frontend changes needed:**
- [x] Members Modal: Show archived members with visual distinction (grayed out, "Left" badge)
- [x] Filter archived members from certain actions (can't remove someone who left)
- [x] Settlement: Include archived members in calculations (they still owe/are owed)

### 2.2 Purchased Item Restrictions

**Cannot delete purchased items:**
```json
// DELETE /lists/{id}/items/{itemId} - 400 Bad Request
{
  "status": 400,
  "error": "Bad Request",
  "message": "Cannot delete a purchased item. Unpurchase it first if needed, or the debt will be lost."
}
```

**Cannot change price/splits on purchased items:**
```json
// PUT /lists/{id}/items/{itemId} - 400 Bad Request
{
  "status": 400,
  "error": "Bad Request", 
  "message": "Cannot change price or splits on a purchased item. Unpurchase it first if needed to make changes."
}
```

**What's still allowed on purchased items:**
| Action | Allowed? |
|--------|----------|
| Edit name | ✅ Yes |
| Edit notes | ✅ Yes |
| Toggle inCart | ✅ Yes |
| Unpurchase | ✅ Yes |
| Change price | ❌ No (400) |
| Change splits | ❌ No (400) |
| Delete | ❌ No (400) |

**Frontend changes needed:**
- [x] ItemForm: Disable price/splits fields when editing a purchased item
- [x] ItemForm: Show warning that unpurchasing may affect debts
- [x] Delete button: Either hide for purchased items or show error from API
- [x] Unpurchase action: Show confirmation warning about debt implications

### 2.3 Archived Member Rejoin Flow
When an archived member accepts an invitation to a list they previously left:
- They regain access immediately
- Historical ItemSplits are preserved (debt history intact)
- They appear with `isArchived: false`

**Frontend impact:** Minimal - just handle the case naturally when API returns updated member list.

### 2.4 ItemSplits for Archived Members
Splits from archived members still appear in item data:
```json
{
  "itemSplits": [
    { "userId": 1, "amountOwed": 50.00 },
    { "userId": 2, "amountOwed": 50.00 }  // ← Archived user still owes
  ]
}
```

**Frontend changes needed:**
- [x] Show archived member names in item splits (with visual distinction)
- [x] Don't allow selecting archived members for new splits

### 2.5 Ownership Transfer
When owner leaves, longest-serving member becomes owner. Backend handles this automatically.

**Frontend impact:** Just show updated data from API.

---

## Implementation Order

### Phase 1: Settlement Modal UI (Quick Win)
1. Change "Owes" to "Share" label
2. Consider adding tooltip/help text explaining the numbers

### Phase 2: Purchased Item Protection
1. Add unpurchase warning modal
2. Disable price/splits in ItemForm for purchased items (with message)
3. Handle 400 errors gracefully (already mostly done via alert)

### Phase 3: Archived Members Display
1. Update Members Modal to show archived members distinctly
2. Update settlement modal to handle archived members
3. Update item splits display

---

## Files to Modify

1. **ListDetailPage.jsx**
   - Settlement modal UI changes
   - Unpurchase confirmation dialog
   - Members modal archived state handling

2. **ItemForm.jsx**
   - Disable price/splits for purchased items
   - Pass `isPurchased` prop

3. **useMembers.js** (if needed)
   - May need helper to filter archived vs active members

4. **index.css** (if needed)
   - Styles for archived member badges

---

## Status: ✅ Complete
Last updated: 6 February 2026

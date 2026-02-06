# Shopping List API - Frontend Integration Guide

## Quick Start - Clerk Authentication

The frontend will use **Clerk** for authentication. This is the main integration method.

### Setup Steps for Frontend Developer

1. **Install Clerk in React**
   ```bash
   npm install @clerk/clerk-react
   ```

2. **Set Environment Variable**
   Create `.env.local`:
   ```
   REACT_APP_CLERK_PUBLISHABLE_KEY=pk_test_...
   ```

3. **Wrap App with ClerkProvider**
   ```jsx
   import { ClerkProvider } from "@clerk/clerk-react";

   function App() {
     return (
       <ClerkProvider publishableKey={process.env.REACT_APP_CLERK_PUBLISHABLE_KEY}>
         <YourApp />
       </ClerkProvider>
     );
   }
   ```

4. **Make API Calls with Valid JWT**
   ```jsx
   import { useAuth } from "@clerk/clerk-react";

   function MyComponent() {
     const { getToken } = useAuth();
     
     const fetchLists = async () => {
       const token = await getToken();
       const response = await fetch('http://localhost:8080/lists', {
         headers: {
           'Authorization': `Bearer ${token}`,
           'Content-Type': 'application/json'
         }
       });
       return response.json();
     };
   }
   ```

---

## How It Works

1. User signs up/logs in with **Clerk on the frontend**
2. Clerk returns a **JWT token** valid for ~60 seconds
3. Frontend includes token in `Authorization: Bearer <token>` header
4. **Backend validates JWT and extracts user ID automatically**
5. All endpoints are now accessible

---

## API Endpoints

### Shopping Lists

**GET /lists** - Get all lists for current user (creator or member)
```javascript
GET http://localhost:8080/lists
Authorization: Bearer <clerk-jwt>

// Response: 200 OK
{
  "data": [
    {
      "id": 1,
      "name": "Weekly Groceries",
      "description": "Shopping for the week",
      "createdAt": "2026-01-23T15:00:00",
      "createdBy": {
        "id": 5,
        "email": "john@example.com",
        "firstName": "John",
        "lastName": "Doe",
        "profileImageUrl": "https://..."
      }
    }
  ],
  "message": "Lists retrieved successfully",
  "timestamp": "2026-02-05T10:30:00",
  "path": "/lists",
  "count": 1
}
```

**POST /lists** - Create a new list
```javascript
POST http://localhost:8080/lists
Authorization: Bearer <clerk-jwt>
Content-Type: application/json

{
  "name": "Weekly Groceries",
  "description": "Shopping for the week"
}

// Response: 201 Created
{
  "data": {
    "id": 1,
    "name": "Weekly Groceries",
    "description": "Shopping for the week",
    "createdAt": "2026-02-05T10:30:00",
    "createdBy": {
      "id": 5,
      "email": "john@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "profileImageUrl": "https://..."
    }
  },
  "message": "List created successfully",
  "timestamp": "2026-02-05T10:30:00",
  "path": "/lists"
}
```

**GET /lists/{id}** - Get specific list
```javascript
GET http://localhost:8080/lists/1
Authorization: Bearer <clerk-jwt>

// Response: 200 OK
{
  "data": {
    "id": 1,
    "name": "Weekly Groceries",
    "description": "Shopping for the week",
    "createdAt": "2026-01-23T15:00:00",
    "createdBy": {
      "id": 5,
      "email": "john@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "profileImageUrl": "https://..."
    }
  },
  "message": "List retrieved successfully",
  "timestamp": "2026-02-05T10:30:00",
  "path": "/lists/1"
}

// Error: 404 NOT_FOUND if list doesn't exist
// Error: 403 FORBIDDEN if user doesn't have access
```

**PUT /lists/{id}** - Update list (owner only)
```javascript
PUT http://localhost:8080/lists/1
Authorization: Bearer <clerk-jwt>
Content-Type: application/json

{
  "name": "Updated Groceries",
  "description": "Updated description"
}

// Response: 200 OK
{
  "data": {
    "id": 1,
    "name": "Updated Groceries",
    "description": "Updated description",
    "createdAt": "2026-01-23T15:00:00",
    "createdBy": {...}
  },
  "message": "List updated successfully",
  "timestamp": "2026-02-05T10:30:00",
  "path": "/lists/1"
}

// Error: 403 FORBIDDEN if user doesn't own list
// Error: 404 NOT_FOUND if list doesn't exist
```

**DELETE /lists/{id}** - Delete list (owner only)
```javascript
DELETE http://localhost:8080/lists/1
Authorization: Bearer <clerk-jwt>

// Response: 204 No Content (empty response)

// Error: 403 FORBIDDEN if user doesn't own list
// Error: 404 NOT_FOUND if list doesn't exist
```

---

### Shopping Items

**GET /lists/{listId}/items** - Get all items in a list
```javascript
GET http://localhost:8080/lists/1/items
Authorization: Bearer <clerk-jwt>

// Response: 200 OK
{
  "data": [
    {
      "id": 1,
      "name": "Milk",
      "price": 3.50,
      "notes": "2% organic milk",
      "createdAt": "2026-02-05T10:00:00",
      "createdBy": {
        "id": 5,
        "email": "john@example.com",
        "firstName": "John",
        "lastName": "Doe",
        "profileImageUrl": "https://..."
      },
      "itemSplits": [
        {
          "id": 1,
          "user": {
            "id": 5,
            "email": "john@example.com",
            "firstName": "John",
            "lastName": "Doe",
            "profileImageUrl": "https://..."
          },
          "amountOwed": 1.75
        },
        {
          "id": 2,
          "user": {
            "id": 6,
            "email": "jane@example.com",
            "firstName": "Jane",
            "lastName": "Smith",
            "profileImageUrl": "https://..."
          },
          "amountOwed": 1.75
        }
      ]
    }
  ],
  "message": "Items retrieved successfully",
  "timestamp": "2026-02-05T10:30:00",
  "path": "/lists/1/items",
  "count": 1
}

// Error: 404 NOT_FOUND if list doesn't exist
// Error: 403 FORBIDDEN if user doesn't have access
```

**POST /lists/{listId}/items** - Add item to list (with cost split assignment)
```javascript
POST http://localhost:8080/lists/1/items
Authorization: Bearer <clerk-jwt>
Content-Type: application/json

{
  "name": "Milk",
  "price": 3.50,
  "notes": "2% organic milk",
  "splitUserIds": [5, 6, 7]  // Assign splits to these users (equal division)
}

// Response: 201 Created
{
  "data": {
    "id": 1,
    "name": "Milk",
    "price": 3.50,
    "notes": "2% organic milk",
    "createdAt": "2026-02-05T10:30:00",
    "createdBy": {
      "id": 5,
      "email": "john@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "profileImageUrl": "https://..."
    },
    "itemSplits": [
      {
        "id": 1,
        "user": {
          "id": 5,
          "email": "john@example.com",
          "firstName": "John",
          "lastName": "Doe",
          "profileImageUrl": "https://..."
        },
        "amountOwed": 1.17
      },
      {
        "id": 2,
        "user": {
          "id": 6,
          "email": "jane@example.com",
          "firstName": "Jane",
          "lastName": "Smith",
          "profileImageUrl": "https://..."
        },
        "amountOwed": 1.17
      },
      {
        "id": 3,
        "user": {
          "id": 7,
          "email": "bob@example.com",
          "firstName": "Bob",
          "lastName": "Johnson",
          "profileImageUrl": "https://..."
        },
        "amountOwed": 1.16
      }
    ]
  },
  "message": "Item added successfully",
  "timestamp": "2026-02-05T10:30:00",
  "path": "/lists/1/items"
}

// Error: 404 NOT_FOUND if list doesn't exist
// Error: 403 FORBIDDEN if user doesn't have access
```
- **splitUserIds**: Required list of user IDs who should split this item cost
- **Split calculation**: Item price is divided equally among all splitUserIds, rounded to 2 decimal places with proper rounding
- **No separate endpoint**: Splits MUST be assigned when creating the item; you cannot add/modify splits after creation

**PATCH /lists/{listId}/items/{itemId}** - Update item (mark as purchased/in-cart)
```javascript
PATCH http://localhost:8080/lists/1/items/1
Authorization: Bearer <clerk-jwt>
Content-Type: application/json

// Update any or all fields
{
  "name": "Whole Milk",
  "price": 4.00,
  "inCart": true,          // Mark as added to cart (for shopping trip tracking)
  "purchased": true        // Mark as purchased - automatically sets purchasedBy to current user
}

// Response: 200 OK
{
  "data": {
    "id": 1,
    "name": "Whole Milk",
    "price": 4.00,
    "notes": "2% organic milk",
    "createdAt": "2026-02-05T10:00:00",
    "inCart": true,
    "purchased": true,
    "purchasedByUserId": 5,
    "purchasedByName": "John Doe",
    "purchasedAt": "2026-02-05T10:35:00",
    "createdBy": {...},
    "itemSplits": [...]
  },
  "message": "Item updated successfully",
  "timestamp": "2026-02-05T10:30:00",
  "path": "/lists/1/items/1"
}

// Error: 404 NOT_FOUND if item or list doesn't exist
// Error: 403 FORBIDDEN if user doesn't have access
```
- **inCart**: Use to track items added to shopping cart during current trip (UI feature)
- **purchased**: Mark when item is actually bought and paid for
- **Important**: When you mark `purchased: true`, the system automatically sets `purchasedByUserId` to your user ID (you can't mark someone else as the purchaser)

**DELETE /lists/{listId}/items/{itemId}** - Remove item
```javascript
DELETE http://localhost:8080/lists/1/items/1
Authorization: Bearer <clerk-jwt>

// Response: 204 No Content (empty response)

// Error: 404 NOT_FOUND if item or list doesn't exist
// Error: 403 FORBIDDEN if user doesn't have access
```

---

### Member Management

**GET /lists/{listId}/members** - Get all members of a list
```javascript
GET http://localhost:8080/lists/1/members
Authorization: Bearer <clerk-jwt>

// Response: 200 OK
{
  "data": [
    {
      "userId": 1,
      "email": "john@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "profileImageUrl": "https://...",
      "joinedAt": "2026-02-01T10:00:00",
      "isOwner": true
    },
    {
      "userId": 2,
      "email": "jane@example.com",
      "firstName": "Jane",
      "lastName": "Smith",
      "profileImageUrl": "https://...",
      "joinedAt": "2026-02-01T10:15:00",
      "isOwner": false
    }
  ],
  "message": "Members retrieved successfully",
  "timestamp": "2026-02-05T10:30:00",
  "path": "/lists/1/members",
  "count": 2
}
```

**DELETE /lists/{listId}/members/{userId}** - Remove a member from list (owner only)
```javascript
DELETE http://localhost:8080/lists/1/members/2
Authorization: Bearer <clerk-jwt>

// Response: 204 No Content

// Error: 403 FORBIDDEN if user doesn't own list
```
- **Use**: Owner wants to remove a specific member
- **Effect**: Member can no longer see or edit this list
- **Important**: Cannot remove the owner; ownership must be transferred first

**POST /lists/{listId}/leave** - Current user leaves the list
```javascript
POST http://localhost:8080/lists/1/leave
Authorization: Bearer <clerk-jwt>

// Response: 204 No Content (empty response)

// Error: 404 NOT_FOUND if list doesn't exist
// Error: 403 FORBIDDEN if user is not a member
```
- **Use**: Member wants to exit a shared list
- **Ownership Transfer**: If owner leaves, ownership automatically transfers to the earliest member (by join date)
- **Special Case**: If owner is the only member, list is deleted when they leave

---

### Settlement & Cost Tracking

**GET /lists/{listId}/settlement** - Get complete settlement breakdown (who owes whom)
```javascript
GET http://localhost:8080/lists/1/settlement
Authorization: Bearer <clerk-jwt>

// Response: 200 OK
{
  "data": {
    "listId": 1,
    "listName": "Weekly Groceries",
    "items": [
      {
        "id": 1,
        "name": "Milk",
        "price": 6.00,
        "notes": "Organic milk",
        "inCart": true,
        "purchased": true,
        "purchasedByUserId": 5,
        "purchasedByName": "John Doe",
        "purchasedAt": "2026-02-05T15:30:00",
        "splits": [
          {
            "id": 1,
            "user": {
              "id": 5,
              "email": "john@example.com",
              "firstName": "John",
              "lastName": "Doe"
            },
            "amountOwed": 2.00
          },
          {
            "id": 2,
            "user": {
              "id": 6,
              "email": "jane@example.com",
              "firstName": "Jane",
              "lastName": "Smith"
            },
            "amountOwed": 2.00
          },
          {
            "id": 3,
            "user": {
              "id": 7,
              "email": "bob@example.com",
              "firstName": "Bob",
              "lastName": "Johnson"
            },
            "amountOwed": 2.00
          }
        ]
      },
      {
        "id": 2,
        "name": "Bread",
        "price": 4.00,
        "notes": null,
        "inCart": false,
        "purchased": false,
        "purchasedByUserId": null,
        "purchasedByName": null,
        "purchasedAt": null,
        "splits": [...]
      }
    ],
    "members": [
      {
        "userId": 5,
        "name": "John Doe",
        "totalPaid": 6.00,      // Total amount John paid for items
        "totalOwes": 5.33,      // Total amount John owes others (sum of splits he's in)
        "netBalance": 0.67      // John is owed £0.67 (he paid more than he owes)
      },
      {
        "userId": 6,
        "name": "Jane Smith",
        "totalPaid": 0.00,
        "totalOwes": 4.00,
        "netBalance": -4.00     // Jane owes £4.00 (negative = she owes)
      },
      {
        "userId": 7,
        "name": "Bob Johnson",
        "totalPaid": 0.00,
        "totalOwes": 4.00,
        "netBalance": -4.00
      }
    ],
    "balances": [
      {
        "fromUserId": 6,
        "fromName": "Jane Smith",
        "toUserId": 5,
        "toName": "John Doe",
        "amount": 0.67          // Jane owes John £0.67
      },
      {
        "fromUserId": 7,
        "fromName": "Bob Johnson",
        "toUserId": 5,
        "toName": "John Doe",
        "amount": 3.33          // Bob owes John £3.33
      },
      {
        "fromUserId": 6,
        "fromName": "Jane Smith",
        "toUserId": 7,
        "toName": "Bob Johnson",
        "amount": 0.00          // (zero balances omitted, showing example)
      }
    ],
    "totalListCost": 10.00,     // Sum of ALL items (purchased + not yet purchased)
    "totalPurchased": 6.00,     // Sum of only PURCHASED items
    "calculatedAt": "2026-02-05T16:00:00"
  },
  "message": "Settlement retrieved successfully",
  "timestamp": "2026-02-05T16:00:00",
  "path": "/lists/1/settlement"
}

// Error: 404 NOT_FOUND if list doesn't exist
// Error: 403 FORBIDDEN if user doesn't have access
```

**What each field means:**
- **totalPaid**: How much this member paid (sum of items where `purchasedBy` is them)
- **totalOwes**: How much they owe others (sum of `amountOwed` in splits they're part of)
- **netBalance**: `totalPaid - totalOwes`
  - Positive = someone owes them money
  - Negative = they owe others money
  - Zero = settled up
- **balances**: Automatically calculated list of who owes whom (with netting applied)
  - Only shows non-zero amounts
  - Optimizes transfer direction to minimize transactions

---

## Complete Shopping Trip Workflow Example

### Scenario: Weekly grocery shopping with 3 people (John, Jane, Bob)

```javascript
// 1. Create shared list
const { id: listId } = await api.createList({
  name: "Weekly Groceries",
  description: "Thursday shopping trip - all in one trip"
});
// listId = 1

// 2. Add members (assumption: they've already joined via invite)
// Members: John (owner), Jane, Bob

// 3. Add items with their cost splits already assigned
// Milk split equally 3 ways
const milkId = await api.addItemToList(listId, {
  name: "Milk",
  price: 6.00,
  notes: "2% organic",
  splitUserIds: [johnId, janeId, bobId]  // £2.00 each
});

// Bread split equally 3 ways
const breadId = await api.addItemToList(listId, {
  name: "Bread",
  price: 4.00,
  splitUserIds: [johnId, janeId, bobId]  // £1.33 each
});

// Coffee only for John (he's paying for it completely)
const coffeeId = await api.addItemToList(listId, {
  name: "John's Coffee",
  price: 3.00,
  notes: "John's favorite blend",
  splitUserIds: [johnId]  // John pays all £3.00
});

// 4. During shopping, track items as they go in cart
// (optional, just for UI tracking)
await api.PATCH(`/lists/${listId}/items/${milkId}`, { inCart: true });
await api.PATCH(`/lists/${listId}/items/${breadId}`, { inCart: true });
await api.PATCH(`/lists/${listId}/items/${coffeeId}`, { inCart: true });

// 5. At checkout, John buys everything
// PATCH to mark purchased - automatically sets John as purchaser
await api.PATCH(`/lists/${listId}/items/${milkId}`, { purchased: true });
await api.PATCH(`/lists/${listId}/items/${breadId}`, { purchased: true });
await api.PATCH(`/lists/${listId}/items/${coffeeId}`, { purchased: true });

// Response includes: 
// { purchased: true, purchasedBy: 5, purchasedByName: "John", 
//   purchasedAt: "2026-02-05T14:32:00" }

// 6. Get full settlement breakdown
const settlement = await api.GET(`/lists/${listId}/settlement`);

// settlement.members:
// [
//   { userId: 5, name: "John", totalPaid: 13.00, totalOwes: 2.00, netBalance: 11.00 },
//   { userId: 6, name: "Jane", totalPaid: 0, totalOwes: 3.33, netBalance: -3.33 },
//   { userId: 7, name: "Bob", totalPaid: 0, totalOwes: 3.33, netBalance: -3.33 }
// ]

// settlement.balances (who owes whom):
// [
//   { from: "Jane", to: "John", amount: 3.33 },
//   { from: "Bob", to: "John", amount: 3.33 }
// ]

// 7. Frontend displays to John: 
//   "Jane owes you £3.33"
//   "Bob owes you £3.33"

// 8. Send settlement details to payment app (Splid, etc.)
// Or manually collect via Venmo/bank transfer using the amounts shown
```

**Key Points for Implementation:**

| Phase | Action | HTTP Method |
|-------|--------|-------------|
| **Planning** | Create list, add items with split assignments | POST /lists, POST /lists/{id}/items |
| **Shopping** | Mark items inCart as you shop | PATCH /lists/{id}/items/{itemId} |
| **Checkout** | Mark items purchased one by one | PATCH /lists/{id}/items/{itemId} |
| **Settlement** | Get settlement data | GET /lists/{id}/settlement |

**Multiple Purchasers Scenario:**

If Jane buys Milk separately and Bob buys Bread (different shopping trips):
```javascript
// Create list with items split across all members
const listId = await api.createList({ name: "Shared Groceries" });

// Add milk split 3 ways, Jane buys it later
const milkId = await api.addItemToList(listId, {
  name: "Milk",
  price: 6.00,
  splitUserIds: [johnId, janeId, bobId]
});

// Add bread split 3 ways, Bob buys it later
const breadId = await api.addItemToList(listId, {
  name: "Bread",
  price: 4.00,
  splitUserIds: [johnId, janeId, bobId]
});

// John marks coffee (his personal item)
const coffeeId = await api.addItemToList(listId, {
  name: "Coffee",
  price: 3.00,
  splitUserIds: [johnId]
});

// Day 1: Jane goes shopping and buys milk
await api.PATCH(`/lists/${listId}/items/${milkId}`, { purchased: true });

// Day 3: Bob goes shopping and buys bread
await api.PATCH(`/lists/${listId}/items/${breadId}`, { purchased: true });

// Day 5: John buys coffee
await api.PATCH(`/lists/${listId}/items/${coffeeId}`, { purchased: true });

// Settlement auto-calculates all balances:
// Jane paid £6 (milk), but is split on milk + bread = owes £0 (milk split covers her share)
// Bob paid £4 (bread), but is split on milk + bread = owes £2 (for his milk split)
// John paid £3 (coffee), but owes £4 (his milk + bread splits) = owes £1
// Final: Bob owes John £2, John owes Bob £1 (net: Bob owes John £1)
```

---

### Create Invitation (List Owner)
**POST /lists/{listId}/invitations** - Generate shareable invite (replaces old one)
```javascript
POST http://localhost:8080/lists/1/invitations
Authorization: Bearer <clerk-jwt>

// Response: 201 Created
{
  "data": {
    "token": "550e8400-e29b-41d4-a716-446655440000",
    "expiresAt": "2026-02-06T10:30:00",
    "maxUses": 10,
    "timesUsed": 0
  },
  "message": "Invitation created successfully",
  "timestamp": "2026-02-05T10:30:00",
  "path": "/lists/1/invitations"
}

// Error: 403 FORBIDDEN if user doesn't own list
```
- **Use**: Owner clicks "Share" → get unique token
- **Duration**: Token valid for 24 hours
- **Important**: Creating a new invite automatically revokes the old one
- **Limit**: Each invite can be used by max 10 people

---

### Revoke Invitation (List Owner)
**DELETE /lists/{listId}/invitations** - Revoke current invite
```javascript
DELETE http://localhost:8080/lists/1/invitations
Authorization: Bearer <clerk-jwt>

// Response: 204 No Content

// Error: 403 FORBIDDEN if user doesn't own list
// Error: 404 NOT_FOUND if list doesn't exist
```
- **Use**: Owner wants to stop sharing the list
- **Effect**: Anyone with old token can no longer join

**GET /lists/{listId}/invitations** - Get current invitation for list
```javascript
GET http://localhost:8080/lists/1/invitations
Authorization: Bearer <clerk-jwt>

// Response: 200 OK
{
  "data": {
    "token": "550e8400-e29b-41d4-a716-446655440000",
    "expiresAt": "2026-02-06T10:30:00",
    "maxUses": 10,
    "timesUsed": 2
  },
  "message": "Invitation retrieved successfully",
  "timestamp": "2026-02-05T10:30:00",
  "path": "/lists/1/invitations"
}

// Error: 403 FORBIDDEN if user doesn't own list
// Error: 404 NOT_FOUND if list doesn't exist
```
- **Use**: Owner wants to check current invitation details
- **Shows**: Token, expiration time, usage stats

---

### Preview Invitation (Public - No Auth Required)
**GET /invitations/{token}** - See what list you're joining
```javascript
GET http://localhost:8080/invitations/550e8400-e29b-41d4-a716-446655440000

// Response: 200 OK
{
  "data": {
    "listName": "Grocery Shopping",
    "createdBy": "John Doe"
  },
  "message": "Invitation details retrieved successfully",
  "timestamp": "2026-02-05T10:30:00",
  "path": "/invitations/550e8400-e29b-41d4-a716-446655440000"
}

// Error: 404 NOT_FOUND if token invalid/expired
```
- **Use**: Show preview before user logs in/accepts
- **When**: User clicks shared link

---

### Accept Invitation (Join List)
**POST /invitations/{token}/accept** - User joins the list
```javascript
POST http://localhost:8080/invitations/550e8400-e29b-41d4-a716-446655440000
Authorization: Bearer <clerk-jwt>

// Response: 200 OK
{
  "data": {
    "message": "Successfully joined the list",
    "listId": 1
  },
  "message": "Invitation accepted successfully",
  "timestamp": "2026-02-05T10:30:00",
  "path": "/invitations/550e8400-e29b-41d4-a716-446655440000/accept"
}

// Error: 400 BAD_REQUEST if expired or max uses reached
// Error: 409 CONFLICT if concurrent accepts exceeded limit
```
- **Use**: User confirms "Accept invite" → becomes list member
- **Next**: Redirect to `/lists/{listId}`

---

## Invitation Flow Example

### Scenario 1: Share a List
```
1. List owner clicks "Share"
2. POST /lists/{id}/invitations → get token
3. Display URL: "https://yourapp.com/invite?token={token}"
4. Owner copies and shares link
```

### Scenario 2: Accept Shared Invite
```
1. Recipient clicks invite link
2. Extract token from URL
3. GET /invitations/{token} → show "Join [ListName] by [Owner]?"
4. Recipient clicks "Accept"
5. POST /invitations/{token}/accept → get listId
6. Redirect to /lists/{listId}
7. List now appears in recipient's list of lists
```

### Scenario 3: Revoke Invite
```
1. List owner wants to stop sharing
2. DELETE /lists/{id}/invitations
3. Old link no longer works
```

---

## Error Responses

**401 Unauthorized** - Missing or invalid JWT token
```json
{
  "status": 401,
  "error": "Unauthorized",
  "message": "No valid authentication provided",
  "timestamp": "2026-02-05T10:30:00",
  "path": "/lists"
}
```

**403 Forbidden** - User lacks permission to access/modify resource
```json
{
  "status": 403,
  "error": "Forbidden",
  "message": "You don't have access to this list",
  "timestamp": "2026-02-05T10:30:00",
  "path": "/lists/1"
}
```

**404 Not Found** - Resource doesn't exist (list was deleted, item not found, invite expired)
```json
{
  "status": 404,
  "error": "Not Found",
  "message": "List not found",
  "timestamp": "2026-02-05T10:30:00",
  "path": "/lists/999"
}
```

**400 Bad Request** - Invalid input or validation error
```json
{
  "status": 400,
  "error": "Bad Request",
  "message": "Invalid or expired invitation",
  "timestamp": "2026-02-05T10:30:00",
  "path": "/invitations/bad-token"
}
```

**409 Conflict** - Concurrent operation exceeded limit (e.g., too many simultaneous invitation accepts)
```json
{
  "status": 409,
  "error": "Conflict",
  "message": "Invitation limit exceeded. Please try again.",
  "timestamp": "2026-02-05T10:30:00",
  "path": "/invitations/token/accept"
}
```

**Key Distinctions for Frontend**:
- **404**: Resource was deleted or never existed → Show "Not found" message
- **403**: User was removed or never had access → Show "You don't have permission" message

---

## What's Fully Implemented

✅ Shopping lists (create, read, update, delete)
✅ Shopping items (add, edit, remove with automatic cost splitting)
✅ Multi-user sharing via invitations
✅ Member management (view, remove, leave)
✅ Automatic ownership transfer when owner leaves
✅ Role-based access control (owner vs member)
✅ 24-hour invitation tokens with max 10 uses per token
✅ Optimistic locking for concurrent invitation accepts
✅ Cost splitting included in item responses (automatic equal split)

---

## What's NOT Yet Implemented

- ❌ Collaborative editing (real-time sync)
- ❌ Comments on items
- ❌ Custom cost split ratios (currently always equal)
- ❌ Assign items to specific members
- ❌ Pagination for large lists
- ❌ Search/filter items

These features can be added based on user feedback!

---

## Frontend Development Tips

### Helper Function for API Calls (with Clerk)
```javascript
// api.js
import { useAuth } from "@clerk/clerk-react";

const API_BASE = 'http://localhost:8080';

export const useApi = () => {
  const { getToken } = useAuth();

  return async (endpoint, options = {}) => {
    const token = await getToken();
    
    if (!token) {
      throw new Error('Not authenticated');
    }

    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers
    };

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    if (response.status === 204) return null; // No content
    return response.json();
  };
};

// Usage in components
function MyComponent() {
  const api = useApi();
  
  const getLists = async () => {
    const lists = await api('/lists');
    return lists;
  };
  
  const createList = async (name, description) => {
    return await api('/lists', {
      method: 'POST',
      body: JSON.stringify({ name, description })
    });
  };

  const createInvite = async (listId) => {
    return await api(`/lists/${listId}/invitations`, {
      method: 'POST'
    });
  };

  const revokeInvite = async (listId) => {
    return await api(`/lists/${listId}/invitations`, {
      method: 'DELETE'
    });
  };

  const acceptInvite = async (token) => {
    return await api(`/invitations/${token}/accept`, {
      method: 'POST'
    });
  };

  const getMembers = async (listId) => {
    return await api(`/lists/${listId}/members`);
  };

  const removeMember = async (listId, userId) => {
    return await api(`/lists/${listId}/members/${userId}`, {
      method: 'DELETE'
    });
  };

  const leaveList = async (listId) => {
    return await api(`/lists/${listId}/leave`, {
      method: 'POST'
    });
  };

  const markItemInCart = async (listId, itemId) => {
    return await api(`/lists/${listId}/items/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify({ inCart: true })
    });
  };

  const markItemNotInCart = async (listId, itemId) => {
    return await api(`/lists/${listId}/items/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify({ inCart: false })
    });
  };

  const markItemPurchased = async (listId, itemId) => {
    // Automatically sets purchasedBy to current user
    return await api(`/lists/${listId}/items/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify({ purchased: true })
    });
  };

  const markItemNotPurchased = async (listId, itemId) => {
    // Clears purchaser info
    return await api(`/lists/${listId}/items/${itemId}`, {
      method: 'PATCH',
      body: JSON.stringify({ purchased: false })
    });
  };

  const getSettlement = async (listId) => {
    // Get complete settlement breakdown showing who owes whom
    return await api(`/lists/${listId}/settlement`);
  };
}
``````

---

## API Base URL
- **Development:** `http://localhost:8080`
- **Production:** (To be deployed)

---

## Troubleshooting

**401 Unauthorized** → JWT is missing or invalid
- Make sure `getToken()` is being called
- Verify user is signed in with Clerk
- Check that header is `Authorization: Bearer <token>`

**403 Forbidden** → User doesn't have access to resource
- User is not the creator of the list
- User is not a member of the list
- (Invites are only processed by list owner)

**404 Not Found** → Resource doesn't exist or expired
- List ID is wrong
- Invitation token is invalid or has expired

---

## Database Models (Reference)

### ShoppingList
```json
{
  "id": number,
  "name": string,
  "description": string,
  "createdBy": User,
  "createdAt": timestamp
}
```

### ShoppingItem
```json
{
  "id": number,
  "name": string,
  "price": number,
  "notes": string,
  "shoppingList": ShoppingList
}
```

### ListMember
```json
{
  "id": number,
  "user": User,
  "shoppingList": ShoppingList
}
```

### Invitation
```json
{
  "id": number,
  "token": string (UUID),
  "shoppingList": ShoppingList,
  "createdBy": User,
  "expireAt": timestamp,
  "maxUses": number,
  "timesUsed": number
}
```

### User
```json
{
  "id": string (Clerk ID),
  "clerkID": string,
  "email": string,
  "firstName": string,
  "lastName": string,
  "profileImageUrl": string
}
```


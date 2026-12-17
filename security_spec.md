# Security Specification — Paikgacha Online Shopping

## Data Invariants
1. **Strict Admin Allowlist**: Only Firebase Auth accounts with `request.auth.token.email_verified == true` and `request.auth.token.email` in `['msivertex@gmail.com', 'paikgachaonlineshopping@gmail.com']` have admin privileges.
2. **Order PII Protection**: `/orders/{orderId}` contains customer PII (`customerName`, `phone`, `email`, `address`). Listing or reading arbitrary orders is restricted strictly to authorized admins (`isAdmin()`). Signed-in non-admin users may only `get` an order document they themselves created (`resource.data.createdByUid == request.auth.uid`).
3. **Immutable Order Identity & Audit Timestamps**: On order creation, `orderId == documentId`, `createdByUid == request.auth.uid`, and `createdAt == request.time`. On order update (admin only), only `status` and `updatedAt` (`== request.time`) may change; `orderId`, `createdByUid`, `createdAt`, `items`, and financial fields are immutable.
4. **Product Inventory Integrity**: `/products/{productId}` overrides are publicly readable (non-PII catalog data) and writable exclusively by verified admins (`isAdmin()`), enforcing non-negative integer `stockCount`, non-negative `price`, and `updatedAt == request.time`.
5. **Admin Session Audit Records**: `/admins/{uid}` is strictly isolated per admin (`isAdmin() && request.auth.uid == uid`), with `list` and `delete` denied and `role` locked to `'admin'`.
6. **Default Deny**: Any unmatched path is denied (`allow read, write: if false`).

## Dirty Dozen Attack Payloads
1. **Unauthenticated Order Scrape**: `list /orders` with `auth == null` -> DENIED.
2. **Non-Admin Gmail Order Scrape**: `list /orders` with `auth.token.email == 'attacker@gmail.com'`, `email_verified == true` -> DENIED.
3. **Unverified Admin Email Spoof**: `list /orders` with `auth.token.email == 'msivertex@gmail.com'`, `email_verified == false` -> DENIED.
4. **Role Escalation via Admin Doc**: `create /admins/attacker-uid` with `{ role: 'admin', email: 'msivertex@gmail.com' }` by non-admin -> DENIED.
5. **Shadow Update on Order Total**: Admin `update /orders/POS-123456` attempting to mutate `total` or `createdAt` -> DENIED (`affectedKeys().hasOnly(['status', 'updatedAt'])`).
6. **Negative Price / Stock Poisoning**: Admin `create /products/honey-1` with `{ stockCount: -5, price: -100 }` -> DENIED.
7. **Timestamp Forgery**: `create /orders/POS-123456` with backdated `createdAt` (`!= request.time`) -> DENIED.
8. **Oversized String DoS**: `create /orders/POS-123456` with `address` > 500 chars or `items.size() > 50` -> DENIED.
9. **Path ID Mismatch**: `create /orders/POS-111111` with `orderId: 'POS-999999'` -> DENIED.
10. **Extra Unexpected Fields**: `create /orders/POS-123456` injecting `isAdmin: true` -> DENIED (`keys().hasOnly(...)`).
11. **Admin Collection Enumeration**: `list /admins` even by an admin -> DENIED.
12. **Unmatched Collection Access**: `read/write /secrets/key` -> DENIED by catch-all rule.

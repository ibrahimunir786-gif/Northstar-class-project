# Northstar Support Tickets — Security Specification

## 1. Data Invariants

1. **Ticket Ownership**: Every ticket in `/tickets/{ticketId}` stores `customerUid` matching the creating user's verified `request.auth.uid`. Customers can never read, list, create, or update another customer's ticket.
2. **Verified Identity**: All reads and writes to tickets, messages, and roles require `request.auth != null && request.auth.token.email_verified == true`.
3. **Immutable Ticket Identity**: After creation, `ticketNumber`, `customerUid`, `customerName`, `customerEmail`, `topic`, `orderId`, `subject`, and `createdAt` cannot be modified.
4. **Atomic Ticket & Message Sync**: Every new message in `/tickets/{ticketId}/messages/{messageId}` must occur in a batch that ensures the parent ticket exists after the commit (`getAfter`) and refreshes `updatedAt == request.time` and `lastSenderRole == incoming().senderRole`.
5. **Immutable Message Audit Trail**: Messages cannot be edited or deleted by clients after creation.
6. **Role Separation**: Customers can only post `senderRole: 'customer'` messages and transition ticket status between `'Open'` and `'Resolved'`. Only verified staff (`ibrahimunir786@gmail.com` or holders of `/roles/{uid}`) can list all tickets, post `senderRole: 'representative'` messages, and assign `'In Progress'` or `'Waiting on Customer'` statuses.
7. **Server Timestamps Only**: `createdAt` and `updatedAt` must equal `request.time`.
8. **Strict Boundaries & No Shadow Fields**: Every collection validates required keys, allowed keys (`hasOnly`), field types, enums, regexes, and string size caps matching `firebase-blueprint.json`.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Spoofed Owner Ticket Create**: Customer A sends `customerUid: "user-b"` on `/tickets/tkt-1` -> **DENY**
2. **Unverified Admin Email Spoof**: User with `email: "ibrahimunir786@gmail.com"` and `email_verified: false` lists `/tickets` -> **DENY**
3. **Customer Reading Another Customer's Ticket**: Customer A calls `get /tickets/tkt-b` where `customerUid == "user-b"` -> **DENY**
4. **Customer Unscoped List Scrape**: Customer A queries `/tickets` without `where('customerUid', '==', 'user-a')` -> **DENY**
5. **Shadow Ghost Field Injection**: Customer A creates a ticket with extra field `isAdminApproved: true` -> **DENY**
6. **Customer Impersonating Representative**: Customer A creates a message with `senderRole: "representative"` -> **DENY**
7. **Client-Spoofed Timestamp**: Customer A sends `createdAt: Timestamp(2020-01-01)` instead of `serverTimestamp()` -> **DENY**
8. **Status Shortcutting by Customer**: Customer A updates ticket status to `"In Progress"` or `"Waiting on Customer"` -> **DENY**
9. **Oversized Message / ID Poisoning**: User writes a 5,000-character message or invalid doc ID (`"../evil"`) -> **DENY**
10. **Orphan Message Without Parent Ticket Sync**: User appends a message without atomically updating parent ticket `updatedAt` / `lastSenderRole` -> **DENY**
11. **Self-Assigned Staff Role**: Regular customer writes `/roles/{ownUid}` with `role: "admin"` -> **DENY**
12. **Message Mutation / Deletion**: Customer or staff calls `update` or `delete` on an existing message -> **DENY**

## 3. Verification Note

Rules are linted with `@firebase/eslint-plugin-security-rules` and audited against every item above before finalizing `firestore.rules` and deploying via `fax.DeployRules`.

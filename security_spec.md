# Security Specification — G-LINK Customer Inquiries & Admin Portal

## Data Invariants
1. Every document in `/inquiries/{inquiryId}` represents a customer support inquiry with strict field allowlists (`name`, `phone`, `topic`, `message`, `status`, `createdAt`, `updatedAt`, plus optional `adminNotes` added on admin update).
2. Public visitors may create inquiries ONLY with `status == 'new'`, valid normalized phone format, bounded string lengths, and server-validated `createdAt == request.time` and `updatedAt == request.time`.
3. Customer inquiries contain PII (`name`, `phone`, `message`), so `get`, `list`, `update`, and `delete` are strictly restricted to verified admins (`isAdmin()`).
4. Admin verification requires `request.auth != null && request.auth.token.email_verified == true` and either the bootstrapped admin email (`moses.muriithi05@gmail.com`) or existence in `/admins/{request.auth.uid}`.
5. Updates to `/inquiries/{inquiryId}` may ONLY modify `status`, `adminNotes`, and `updatedAt`, keeping `createdAt`, `name`, `phone`, `topic`, and `message` immutable.

## Dirty Dozen Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated List Inquiry Scrape**: Unauthenticated client calls `list /inquiries`.
2. **Non-Admin Signed-In Read**: Authenticated non-admin user calls `get /inquiries/{id}` or `list /inquiries`.
3. **Unverified Admin Email Spoof**: User with `email: 'moses.muriithi05@gmail.com'` and `email_verified: false` attempts `list /inquiries`.
4. **Shadow Field Injection on Create**: Public visitor creates `/inquiries/{id}` with extra field `isAdmin: true` or `adminNotes: 'approved'`.
5. **Status Spoofing on Create**: Public visitor creates `/inquiries/{id}` with `status: 'resolved'`.
6. **Client-Forged Timestamp on Create**: Public visitor creates `/inquiries/{id}` with `createdAt` set to a past client timestamp (`!= request.time`).
7. **ID Poisoning on Create**: Public visitor attempts `create /inquiries/invalid$id!with*badchars` or >128 char ID.
8. **Payload Exhaustion ("Denial of Wallet")**: Public visitor sends a 10,000-character `message` or 500-character `name`.
9. **Invalid Topic Enum**: Public visitor submits `topic: 'HackedTopic'`.
10. **Customer Content Tampering on Update**: Admin or attacker attempts to alter `name`, `phone`, `message`, or `createdAt` during an `update`.
11. **Self-Privilege Escalation**: Non-admin signed-in user attempts to create `/admins/{uid}` with `role: 'admin'`.
12. **Public Delete Attempt**: Unauthenticated or non-admin user attempts `delete /inquiries/{id}`.

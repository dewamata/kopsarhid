# Security Specification — KSU SAR Hidayatullah Firestore

## 1. Data Invariants
- Every document write requires a verified Firebase Auth session (`request.auth != null && request.auth.token.email_verified == true`).
- Initial Super Admin access is bootstrapped strictly to verified email `dewamata546@gmail.com` or an explicit UID marker document in `/admins/{uid}`.
- PII fields inside `/volunteers/{volunteerId}` (`nik`, `phone`, `email`, `address`) are never publicly readable; only the document owner (`ownerUid == request.auth.uid`) or active staff/admin may read or list them.
- `/paymentTransactions/{txId}`, `/storeOrders/{orderId}`, and `/loans/{loanId}` strictly enforce `ownerUid == request.auth.uid` on `create` and limit `list`/`get` to owner or active staff/admin.
- Terminal state lock: once a `PaymentTransaction` reaches `status == 'BERHASIL'` or a `LoanRequest` reaches `status == 'DISETUJUI ADMIN'`, non-admin updates are blocked.
- All timestamps (`createdAt`, `updatedAt`) must equal `request.time` on write and `createdAt` is immutable on update.
- All string and numeric fields enforce strict type and boundary validation inside standalone `isValid[Entity]()` helpers.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. **Identity Spoofing on Payment**: User creates `/paymentTransactions/PAY-999` with `ownerUid: "other-uid"`. Expected: `PERMISSION_DENIED`.
2. **Shadow Field Injection**: User creates `/volunteers/REL-999` with extra field `isAdmin: true`. Expected: `PERMISSION_DENIED`.
3. **Unverified Admin Email Spoof**: Caller sets email `dewamata546@gmail.com` with `email_verified: false` to update `/settings/adminParams`. Expected: `PERMISSION_DENIED`.
4. **Oversized Document ID**: Caller targets `/volunteers/${'a'.repeat(500)}`. Expected: `PERMISSION_DENIED`.
5. **Invalid NIK Format**: User submits `/volunteers/REL-100` with `nik: "abc123"`. Expected: `PERMISSION_DENIED`.
6. **Self-Assigned Staff Role**: Regular user writes `/staffProfiles/{theirUid}` with `role: "Super Admin"`. Expected: `PERMISSION_DENIED`.
7. **Client-Spoofed Timestamp**: User creates `/storeOrders/ORD-1` with past `createdAt`. Expected: `PERMISSION_DENIED`.
8. **Blanket List Scraping Volunteers**: Non-staff user runs `list` on `/volunteers` without `where('ownerUid', '==', uid)`. Expected: `PERMISSION_DENIED`.
9. **Terminal State Rollback**: Staff user tries to downgrade a `BERHASIL` payment transaction back to `MENUNGGU_VERIFIKASI`. Expected: `PERMISSION_DENIED`.
10. **Loan Status Escalation by Owner**: Regular member updates their own loan request status from `PENDING` to `DISETUJUI ADMIN`. Expected: `PERMISSION_DENIED`.
11. **Negative Donation/Payment Amount**: User creates `/paymentTransactions/PAY-NEG` with `amount: -50000`. Expected: `PERMISSION_DENIED`.
12. **Type Poisoning on Update**: Staff updates `/paymentTransactions/PAY-1` setting `status: true` (boolean instead of enum string). Expected: `PERMISSION_DENIED`.

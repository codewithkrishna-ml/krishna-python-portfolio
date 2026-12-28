# Firestore Security Specification (`hiring_inquiries`)

## 1. Data Invariants
- Every document in `/hiring_inquiries/{inquiryId}` must have a valid `inquiryId` (`<= 128` chars, `^[a-zA-Z0-9_-]+$`).
- Visitors may create new inquiries (`status == 'new'`), strictly adhering to allowed keys and length bounds (`senderName <= 80`, `senderEmail <= 120`, `companyOrRole <= 100`, `message` 5..2000, `topic` allowlisted).
- Server timestamps (`createdAt == request.time`, `updatedAt == request.time`) are mandatory on creation.
- PII Isolation: `hiring_inquiries` contains sender email addresses and private messages. Public/non-owner `get` and `list` operations MUST be denied.
- Owner Privilege: Only the verified portfolio owner (`request.auth.token.email == 'rajnisunil756@gmail.com' && request.auth.token.email_verified == true`) may `get`, `list`, `update`, or `delete` inquiries.
- Immutability & Action-Based Updates: Owner updates may ONLY change `status` (`'new' | 'reviewed' | 'archived'`) and `updatedAt` (`== request.time`); `senderName`, `senderEmail`, `companyOrRole`, `topic`, `message`, and `createdAt` remain immutable.

## 2. Dirty Dozen Attack Payloads (All Must Return PERMISSION_DENIED)
1. Public visitor `get` on `/hiring_inquiries/inq1` -> Denied (PII protection).
2. Public visitor `list` on `/hiring_inquiries` -> Denied (prevents scraping emails/messages).
3. Signed-in non-owner user `get` or `list` on `/hiring_inquiries` -> Denied.
4. Spoofed email user (`email == 'rajnisunil756@gmail.com'`, `email_verified == false`) `list` -> Denied.
5. Create inquiry with `status: 'reviewed'` instead of `'new'` -> Denied.
6. Create inquiry with shadow field `isAdmin: true` -> Denied (`hasOnly` check).
7. Create inquiry with 5KB `message` -> Denied (`size() <= 2000`).
8. Create inquiry with invalid `senderEmail` (`"not-an-email"`) -> Denied (regex check).
9. Create inquiry with client-forged `createdAt` timestamp != `request.time` -> Denied.
10. Create inquiry with poisoned path ID (`"../admin/x"` or > 128 chars) -> Denied (`isValidId`).
11. Non-owner `update` or `delete` on `/hiring_inquiries/inq1` -> Denied.
12. Owner `update` attempting to alter `message` or `createdAt` -> Denied (`affectedKeys().hasOnly(['status', 'updatedAt'])`).

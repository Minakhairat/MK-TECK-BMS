# MK-Teck Security Specification (Payload-First TDD)

## 1. Data Invariants
1. **Sole Primary Master Admin**: Only `minakhairat1@gmail.com` (with `email_verified == true`) is hardcoded as the primary master admin.
2. **Dynamic Team Admins (`/admin_emails/{adminEmail}`)**: Only active admins can add, list, update, or remove additional admin emails. Nobody can delete or deactivate `minakhairat1@gmail.com`. A signed-in user may only `get` their own `/admin_emails/{selfEmail}` document to verify membership.
3. **Self-Role Escalation Prevention (`/mk_users/{userId}`)**: Users creating their own profile can only set `role: 'client'`. Only an admin can set `role: 'admin'` or mutate another user's profile.
4. **CRM & Suppliers Isolation (`/mk_customers`, `/mk_suppliers`)**: Customer and supplier contact records contain PII (phone, email, address) and are strictly readable and writable only by verified admins (`isAdmin()`).
5. **PII & Project Isolation (`/mk_projects`, `/mk_invoices`, `/mk_quotations`, `/mk_survey_requests`)**: Prospects can submit survey requests with `status == 'pending'`, while reading/listing survey requests, invoices, quotations, and projects is strictly limited to admins or the verified client email matching `resource.data.clientEmail`.
6. **Ticket Master Gate (`/mk_projects/{projectId}/tickets/{ticketId}`)**: Clients can only read/create tickets for projects where their verified email matches the parent project's `clientEmail`, and must set `authorUid == request.auth.uid` and `status == 'open'`.
7. **Public Catalog & Portfolio (`/mk_packages`, `/mk_calculator_items`, `/mk_portfolio`, `/mk_reviews`)**: Only admins may write packages, calculator items, or portfolio records. Public visitors may only read published portfolio items (`isPublished == true`) and approved reviews (`status == 'approved'`).

## 2. Dirty Dozen Attack Payloads (Must Return PERMISSION_DENIED)
1. Non-admin creating `/admin_emails/hacker@evil.com` with `{ email: "hacker@evil.com", isActive: true }`.
2. Any admin attempting to delete `/admin_emails/minakhairat1@gmail.com` or update it to `isActive: false`.
3. Unverified email claim (`email_verified: false`, `email: "minakhairat1@gmail.com"`) trying to read `/mk_invoices` or `/mk_quotations`.
4. Client user registering `/mk_users/{uid}` with `{ id: uid, email: "x@y.com", role: "admin" }`.
5. Client user updating `/mk_users/{uid}` to escalate `role` from `"client"` to `"admin"`.
6. Unauthenticated or non-admin user reading `/mk_customers` or `/mk_suppliers`.
7. Prospect submitting `/mk_survey_requests/{id}` with `status: "completed"` instead of `"pending"`.
8. Client A reading Client B's `/mk_projects/{projectId}` or `/mk_quotations/{quotationId}` document.
9. Client B creating `/mk_projects/{projectA}/tickets/{id}` on Client A's project.
10. Public user reading an unpublished `/mk_portfolio/{id}` (`isPublished: false`) or creating a portfolio entry as non-admin.
11. Signed-in user creating `/mk_reviews/{id}` directly with `status: "approved"` or `isFeatured: true`.
12. Malicious payload injecting oversized 2KB string into document ID, >50 line items, >4 portfolio photos, or shadow key `isAdminOverride: true`.

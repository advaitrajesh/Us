# Security Specification — Our Twinkling Tree

## 1. Data Invariants
1. **Default Deny**: No path outside `/trees/{treeId}` (and its three subcollections `members`, `invites`, `memories`) allows reads or writes.
2. **Verified Identity Only**: Every read and write requires `request.auth != null && request.auth.token.email_verified == true`.
3. **Couple-Only Isolation**: Only the tree owner (`ownerId == request.auth.uid`) or a verified partner present in `/trees/{treeId}/members/{request.auth.uid}` can read or edit the tree and its daily leaf memories.
4. **Partner Invitation PII Isolation**: Only the tree owner or the exact lowercased verified email listed in `invitedEmail` can `get` `/trees/{treeId}/invites/partner`. `list` on invites is strictly denied.
5. **Immutable Identity & Timestamps**: `ownerId`, `authorUid`, `treeId`, `dayNumber`, and `createdAt` cannot be modified after creation. All `createdAt` / `updatedAt` fields must strictly equal `request.time`.
6. **Strict Schema & Bounds**: Every create validates exact required & allowed keys (`hasAll` + `hasOnly`), string length caps, date patterns, and enum values. Every update invokes the full entity validator AND `affectedKeys().hasOnly(...)`.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Be Denied)
1. **Unauthenticated read of `/trees/durga-advait`** -> `PERMISSION_DENIED`
2. **Unverified email (`email_verified: false`) attempting create/update** -> `PERMISSION_DENIED`
3. **Spoofed `ownerId`** creating `/trees/fake` with another user's UID -> `PERMISSION_DENIED`
4. **Shadow/ghost field** (`isAdmin: true`) injected on `/trees/durga-advait/memories/day-1` -> `PERMISSION_DENIED`
5. **Oversized document ID** (200 chars or containing `@`/`.`) on `treeId`, `memberUid`, `inviteId`, or `dayId` -> `PERMISSION_DENIED`
6. **Blanket `list` on `/trees/{treeId}/invites`** -> `PERMISSION_DENIED`
7. **Unauthorized non-member** reading `/trees/durga-advait/memories/day-286` -> `PERMISSION_DENIED`
8. **Self-assigned `owner` role** by an invited partner creating `/trees/durga-advait/members/{uid}` -> `PERMISSION_DENIED`
9. **Client-forged timestamp** (`createdAt: '2024-01-01T00:00:00Z'` instead of `request.time`) -> `PERMISSION_DENIED`
10. **Value poisoning** updating `note` to a 10,000-character string or invalid `glow: 'neon'` -> `PERMISSION_DENIED`
11. **Immutable field tampering** changing `authorUid` or `dayNumber` on an existing memory -> `PERMISSION_DENIED`
12. **Cross-tree `treeId` mismatch** creating a memory under `/trees/durga-advait/memories/day-5` with `treeId: 'other-tree'` -> `PERMISSION_DENIED`

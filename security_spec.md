# Security Specification — SiapSekolah NST

## 1. Data Invariants
- Every assessment at `/users/{userId}/assessments/{assessmentId}` belongs strictly to `userId` (`ownerId == request.auth.uid`), and can only be read, listed, created, updated, or deleted by that verified authenticated owner.
- Every institution setting at `/users/{userId}/settings/{settingId}` belongs strictly to `userId` (`ownerId == request.auth.uid`).
- All 10 NST subtest scores must be integers between `0` and `8`, and all 5 observation scores must be integers between `1` and `4`.
- `createdAt` is immutable and must equal `request.time` on creation; `updatedAt` must equal `request.time` on both create and update.

## 2. Adversarial Payloads ("Dirty Dozen")
1. Unauthenticated read/write to `/users/u1/assessments/a1` -> `PERMISSION_DENIED`.
2. Unverified email (`email_verified: false`) writing to `/users/u1/assessments/a1` -> `PERMISSION_DENIED`.
3. Cross-user read/list from `u2` on `/users/u1/assessments` -> `PERMISSION_DENIED`.
4. Spoofed `ownerId: "u2"` inside `/users/u1/assessments/a1` -> `PERMISSION_DENIED`.
5. Oversized `assessmentId` (>128 chars) or invalid characters (`../bad`) -> `PERMISSION_DENIED`.
6. Ghost field injection (`isAdmin: true`) on create or update -> `PERMISSION_DENIED`.
7. Out-of-range subtest score (`scores.konsentrasi = 99` or `-1`) -> `PERMISSION_DENIED`.
8. Invalid date format (`birthDate = "14-07-2020"`) -> `PERMISSION_DENIED`.
9. Oversized `examinerNotes` (>1000 chars) -> `PERMISSION_DENIED`.
10. Client-forged `createdAt` or `updatedAt` not equal to `request.time` -> `PERMISSION_DENIED`.
11. Mutating `ownerId` or `createdAt` during `update` -> `PERMISSION_DENIED`.
12. Accessing arbitrary root collection `/assessments/a1` -> `PERMISSION_DENIED` (catch-all deny).

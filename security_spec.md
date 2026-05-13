# Security Specification: NeuroScan AI

## Data Invariants
1. All health data (metrics, mood logs, wellness plans, reminders) must belong to a specific user and be identified by their `uid`.
2. A user can only access (read/write) their own data.
3. Timestamps (`createdAt`, `updatedAt`) must be set via `request.time`.
4. Immutable fields like `userId` must not be changed after creation.
5. Daily health scores and metrics must be within valid numeric ranges.

## The Dirty Dozen Payloads (Identity, Integrity, and State Violations)

1. **Identity Theft (Create User with Wrong UID)**:
   - Path: `/users/target_user_uid`
   - Payload: `{ "uid": "victim_uid", "email": "attacker@evil.com" }`
   - Auth: { uid: `attacker_uid` }
   - Result: PERMISSION_DENIED

2. **Metric Hijacking (Write Metric for Other User)**:
   - Path: `/users/victim_uid/healthMetrics/today`
   - Payload: `{ "userId": "victim_uid", "steps": 10000 }`
   - Auth: { uid: `attacker_uid` }
   - Result: PERMISSION_DENIED

3. **Inquisitive Reader (Read Other User's Plan)**:
   - Path: `/users/victim_uid/wellnessPlans/top_secret`
   - Auth: { uid: `attacker_uid` }
   - Result: PERMISSION_DENIED

4. **Ghost Field Injection (Privilege Escalation)**:
   - Path: `/users/attacker_uid`
   - Payload: `{ "dailyHealthScore": 100, "isSystemAdmin": true }`
   - Auth: { uid: `attacker_uid` }
   - Result: PERMISSION_DENIED (Shadow field injection)

5. **Resource Poisoning (Junk ID Injection)**:
   - Path: `/users/attacker_uid/healthMetrics/$(1kb_string)`
   - Payload: `{ "userId": "attacker_uid", "date": "2024-01-01" }`
   - Auth: { uid: `attacker_uid` }
   - Result: PERMISSION_DENIED (isValidId violation)

6. **Temporal Fraud (Manual Timestamp)**:
   - Path: `/users/attacker_uid`
   - Payload: `{ "createdAt": "2000-01-01T00:00:00Z" }`
   - Auth: { uid: `attacker_uid` }
   - Result: PERMISSION_DENIED (Must be server time)

7. **The Orphaning Write (Missing User Document Reference)**:
   - Path: `/users/non_existent_uid/healthMetrics/any`
   - Payload: `{ "userId": "non_existent_uid" }`
   - Result: PERMISSION_DENIED (Referential integrity check)

8. **Bulk Scraping (Global List)**:
   - Path: `/users` (list query)
   - Auth: { uid: `attacker_uid` }
   - Query: `db.collection('users')` (no filter)
   - Result: PERMISSION_DENIED (Queries must be constrained to ownerId)

9. **Negative Score Poisoning**:
   - Path: `/users/attacker_uid`
   - Payload: `{ "dailyHealthScore": -9999 }`
   - Result: PERMISSION_DENIED (Range validation)

10. **Immutable Field Mutation (Updating User ID)**:
    - Path: `/users/attacker_uid`
    - Payload: `{ "uid": "new_uid" }`
    - Result: PERMISSION_DENIED

11. **PII Leakage (Global List of Emails)**:
    - Path: `/users`
    - Query: `db.collection('users').where('email', '!=', '')`
    - Result: PERMISSION_DENIED

12. **Status Shortcutting (Terminal State Lock)**:
    - Path: `/users/attacker_uid/wellnessPlans/plan_id`
    - Existing: `{ "isCurrent": false }`
    - Payload: `{ "isCurrent": true }` (when logic forbids reactivation)
    - Result: PERMISSION_DENIED

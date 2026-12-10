# Week 10 access control review

Your name:Lagavi Dhandapani
Date:10 December 2026

Keep the account, method, path, status and identifying response details together.
Do not copy passwords or a whole profile response into this record. If a result
surprises you, record what you actually saw before trying to explain it.

## 1. The rule for one profile

- Principal: A signed-in staff member
- Action: Read a colleague profile through the API
- Resource: A profile identified by `/api/profile/:id`
- Context that matters: The profile ID must belong to the signed-in account
- My rule, in one testable sentence: A signed-in member may read only their own profile; other profile IDs must return `403 Forbidden`.

## 2. Profile requests before the change

| Signed-in account | Method and path | Status | Identifying response details |
|---|---|---|---|
| Alice, own record | `GET /api/profile/17` | `200 OK` | Returned Alice Nolan, ID 17 |
| Alice, other record | `GET /api/profile/18` | `200 OK` | Returned Bob Keane, ID 18 |
| Bob, own record | `GET /api/profile/18` | `200 OK` | Returned Bob Keane, ID 18 |

What do these three results show about my rule?

They show that signing in is required, but it does not restrict Alice to her own profile. Alice can read Bob's profile, so the owner check is missing.

## 3. Route and decision point

- Route declaration, file and line: `apiRoutes.get("/api/profile/:id", requireAuth, profileJson)` in `src/routes/api.js:8`
- Where the server gets the signed-in identity: `requireAuth` reads `req.session.user` in `src/middleware/auth.js:16-30`
- Where the requested record ID comes from: The ID comes from `req.params.id` in `src/handlers/api.js:10`
- Where the record is looked up: `profileJson` uses `SELECT ... FROM users WHERE id = ?` in `src/handlers/api.js:8-11`
- Where the rule is enforced, or where the check is missing: The route has `requireAuth`, but not an owner check. The handler looks up the requested ID without comparing it with `req.currentUser.id`
- One sentence joining my code reading to my request evidence: The code checks only that Alice is signed in, so the handler returns Bob's profile when Alice requests ID 18.

## 4. The administrator operation

My rule for listing staff accounts:

| Signed-in account | Method and path | Status | Was account data returned? |
|---|---|---|---|
| Alice | `GET /admin/users` | `403 Forbidden` | No |
| Alice | `GET /api/admin/users` | `403 Forbidden` | No |
| Morgan | `GET /admin/users` | `200 OK` | No staff JSON account list |
| Morgan | `GET /api/admin/users` | `200 OK` | Yes |

- Route lines that explain the difference: `/admin/users` uses `requireAdmin` in `src/routes/admin.js:8`. `/api/admin/users` now uses `requireAdmin` in `src/routes/api.js:9`
- Why the navigation link does or does not settle this: The navigation link does not settle the security rule. It only suggests that a page may be intended for administrators. The route guards and the actual responses prove who can access it.

## 5. Profile repair

- File and lines changed: No repair is present in the current code. `src/routes/api.js:8` still uses `requireAuth`, and `src/handlers/api.js:8-20` has no owner check
- How the server now makes the decision: The server currently checks only whether the user is signed in. It does not check whether the requested ID equals `req.currentUser.id`
- Why this check is on the route I tested: The profile API has the route `/api/profile/:id`, so the requested ID should be checked on this route before the profile is returned

| Signed-in account | Method and path | Status after change | Relevant response |
|---|---|---|---|
| Alice, own record | `GET /api/profile/17` | `200 OK` | Alice Nolan's profile |
| Alice, other record | `GET /api/profile/18` | `200 OK` | Bob Keane's profile; repair not yet applied |
| Bob, own record | `GET /api/profile/18` | `200 OK` | Bob Keane's profile |
| No account | `GET /api/profile/17` | `401 Unauthorized` | Sign-in error JSON |

- Does Alice's `/profile` page still show her details? Yes. The page route uses `requireAuth`, and the profile handler uses the signed-in user's ID
- Result of `npm test`: `25` tests passed in the latest Week 9 verification
- Does the existing test suite cover the denied case? No. `tests/functional/profile-api.test.js` tests own access, missing access, password fields, missing profiles and the unauthenticated case, but it has no Alice request for Bob's ID
- What can I now claim, and how far does that claim reach: I can claim that signing in is enforced and missing profiles return 404. I cannot claim that a member is restricted to their own profile because that check is not present

## Optional: the profile form

- Which value chooses the row that POST `/profile` changes?: `req.currentUser.id` in `src/handlers/profile.js:13`
- A test using Alice and Bob, with a reversible biography change: Sign in as Alice, POST a temporary biography, reset it, and repeat with Bob
- What I observed, if I ran it: This optional test was not recorded
- Whether I reset the local data afterwards: Not recorded; reset it with the lab reset command before leaving the database in a normal state

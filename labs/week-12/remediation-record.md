# Week 12 remediation record

Your name: Lagavi Dhandapani
Date: 10 December 2026
Atrium copy and earlier edits that affect this route:
I used the current Atrium copy. The profile edit route already used the signed-in
user's ID, so I only changed the profile API.

Fill this in as you work. Keep passwords, session cookie values and full personal
records out of the file. Record what you actually observed. If a check could not
be run, say which result is missing.

## 1. Chosen route and rule

- Choice A, B or C:
- Choice A
- Signed-in accounts used:
- Alice Nolan (member, ID 17) and Bob Keane (member, ID 18)
- Request method and path, or page and form:
- GET `/api/profile/:id`
- My security property, in one testable sentence:
- A signed-in colleague can read their own profile, but cannot read another colleague's profile.
- What should still be allowed:
- Alice can read her own profile, Bob can read his own profile, and a person who is not signed in receives a 401 response.

## 2. Before evidence

| Case | Account | Method and path or form action | Input or changed field | Status | Meaningful result |
|---|---|---|---|---|---|
| Ordinary or allowed | Alice | GET `/api/profile/17` | Profile ID 17 | 200 | Alice's profile was returned. |
| Case under investigation | Alice | GET `/api/profile/18` | Profile ID 18 | 200 | Bob's profile was returned, including his biography. |

- Where I saw the result, such as page, Network response or API JSON:
- I saw it in the `npm run check:access` report and the API JSON response.
- If B, what Bob's biography showed before and after the controlled post:
- Not applicable because I chose Choice A.
- If B, how I restored the seeded data before editing source:
- Not applicable because I chose Choice A.
- Does this result match the rule? Explain:
- No. Alice was allowed to read Bob's profile, even though the rule says she should only read her own profile.

## 3. Cause and repair plan

- Route file and line:
- `src/handlers/api.js`, around lines 10-29
- Where the relevant value or signed-in identity comes from:
- The requested profile ID comes from `req.params.id`. The signed-in user's ID comes from `req.currentUser.id`, which is set by `requireAuth`.
- Check that already exists:
- `requireAuth` checks that the user is signed in before the route runs.
- Decision or output step that needs to change, with file and line:
- The `profileJson` function in `src/handlers/api.js` returned the requested profile without checking whether it belonged to the signed-in user.
- Why this step causes the observed result:
- The route trusted the ID in the URL. It did not compare that ID with the signed-in user's ID.
- Small change I plan to make:
- After finding the requested profile, check whether its ID matches `req.currentUser.id`. If it does not match, return 403.
- Assistant used, if any, and one claim I checked myself:
- No other helper was used. I checked the result by running the access check and the test suite.

## 4. Source change

- File and line changed:
- `src/handlers/api.js`, around lines 16-18
- What I changed, in my own words:
- I added a check that stops the route when the requested profile belongs to someone else.
- Why this enforces my security property:
- The route now returns the profile only when the profile ID is the same as the signed-in user's ID.
- Did I restart Atrium after editing?
- No. The tests create a fresh Atrium app, so a server restart was not needed.

## 5. After evidence

Repeat the same inputs and accounts from section 2.

| Case | Account | Method and path or form action | Input or changed field | Status | Meaningful result |
|---|---|---|---|---|---|
| Ordinary or allowed | Alice | GET `/api/profile/17` | Profile ID 17 | 200 | Alice's profile was returned. |
| Original case repeated | Alice | GET `/api/profile/18` | Profile ID 18 | 403 | The request was refused with "You can only view your own profile." |

- Additional ordinary feature check for my choice:
- Bob can still read his own profile at `/api/profile/18`, and an unsigned-in request to `/api/profile/17` still receives 401.
- Result of `npm test`, including failing test names if any:
- 26 tests passed and 0 failed. No test names failed.
- If I ran ZAP: Context User, scan scope, one signed-in directory response and relevant alert result:
- I did not run ZAP.
- If I did not run a rescan: why direct checks are the relevant evidence here:
- The direct route checks use the same account and URL as the problem. They show the exact status and response without needing a rescan.
- If B, how I restored the seeded data after checking:
- Not applicable because I chose Choice A.

## 6. Judgement and limits

Choose one: **Repaired for the stated property / Not repaired / Not yet settled**.

**Repaired for the stated property**

- What the before and after results establish:
- Before the change, Alice could read Bob's profile. After the change, Alice receives 403 for Bob's profile, while Alice and Bob can still read their own profiles.
- How far this claim reaches, including route and accounts:
- This claim covers the GET `/api/profile/:id` route for Alice and Bob in the seeded Atrium data.
- One related issue outside my change:
- The profile edit route already used the signed-in user's ID and did not allow Alice to change Bob's profile.
- One check I could not make or uncertainty that remains:
- I did not run ZAP or test the route in a browser, so I cannot claim that those types of checks were completed.
- What another engineer should check next:
- They should test the route with other signed-in accounts, missing IDs, and invalid IDs.

## Optional focused test

- Test file and assertion:
- `tests/functional/profile-api.test.js`: the test named "the profile endpoint refuses a colleague's profile" expects status 403 and the error message.
- Would it fail on the original route? Why?
- Yes. The original route returned status 200 with Bob's profile instead of status 403.
- Result after the repair:
- Passed.

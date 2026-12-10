# Week 11 configuration review

Your name: Lagavi Dhandapani
Date: 10 December 2026

Fill this in as you work. Keep the new session value, passwords and the whole
cookie header out of this file. Record the cookie name and attributes only. If a
check could not be run, say what prevented it.

## 1. Baseline session response

- Signed-in account: Alice
- Request method and path: `POST /login`
- Response status and next page: `302` redirect to `/dashboard`
- Cookie name, with value hidden: `connect.sid` (value not recorded)
- HttpOnly present? Before the repair: No
- SameSite present? If so, what value? Before the repair: No
- Secure present? No
- Source file and line for the session value: `src/config/session.js:5-13`
- Source file and lines for cookie settings: `src/config/session.js:19-22`
- Source file and line where the settings reach Express: `src/app.js:35`
- Do source and response agree? Explain any difference: Before the repair, yes. The source set `httpOnly: false`, `sameSite: false`, and `secure: false`, and the login response had no `HttpOnly` or `SameSite` attribute and no `Secure` attribute.

## 2. Failed request and risks

- Account and exact directory search text: No account; directory search text was not used. The failed request was made without a sign-in session.
- Request path and status: `GET /api/profile/%E0%A4%A`, `500` before the repair
- Short description of response body, with no full stack: The response showed an URI decoding error followed by the full stack trace.
- Error-handler file and line: `src/middleware/errors.js:10-18`

For each item, state a possible consequence. Say what you actually observed.

| Item | Possible consequence | What I observed locally |
|---|---|---|
| Session value | An exposed signing value could let an attacker forge or change session data. | It was hard-coded in source; the application started without an environment value. |
| Cookie settings | Missing `HttpOnly` or `SameSite` could make browser cookie theft or cross-site requests easier. | The baseline cookie had neither attribute. |
| Error response | A full stack trace can reveal paths, library details, and application structure. | The failed request showed the URI error and stack trace. |

- Assistant used, if any: None; I completed the review and checks myself.
- One claim I checked against source or response: The session value came from source, and the cookie settings in source matched the login response.
- Was the claim right? Yes for the baseline configuration.

## 3. Session value repair

- File and lines changed: `src/config/session.js:5-13`
- Environment variable name, without its value: `ATRIUM_SESSION_SECRET`
- How the application behaves if it is absent or too short: It stops with an error.
- Evidence for that behaviour, with no secret shown: Importing the session config without a value or with a short value returned a non-zero exit; the check reported “refuses to start.”
- Result of npm test when a local value is supplied: `25` tests passed.
- Result of a fresh Alice sign-in and GET /dashboard: Alice signed in and `/dashboard` returned `200`.
- What a source reader can see after the edit: They can see the environment variable name and validation, but not the real secret.
- What a real exposure would still require beyond this edit: An attacker would need to obtain or guess a valid secret, or compromise another session-related weakness.

## 4. Cookie setting repair

- File and lines changed: `src/config/session.js:19-22`
- Which attributes I changed and why: Changed `httpOnly` to `true` so page scripts cannot read the cookie, and `sameSite` to `"lax"` to reduce cross-site cookie sending. `secure` remains `false` because the local app uses HTTP.
- Which risk remains after the change: `Secure` is off locally. It must be enabled in a public HTTPS deployment, and stolen or valid session cookies can still be misused.

| Fresh POST /login response | Status | HttpOnly | SameSite | Secure | Did /dashboard load? |
|---|---|---|---|---|---|
| Before edit | `302` | No | No | No | Yes |
| After edit | `302` | Yes | `Lax` | No | Yes |

- Why my local HTTP setting differs from a public HTTPS deployment: A `Secure` cookie is only sent over HTTPS. A public HTTPS deployment should use `secure: true`; local HTTP testing must leave it off or a browser may not send the cookie and sign-in will fail.

## 5. Cryptographic choices

| Situation | Hashing, encryption or signing? | Purpose | Value to protect |
|---|---|---|---|
| Store data to check a login password later | Hashing | Turn a password into a one-way value so it can be checked without storing the password itself | The password |
| Send a confidential report across a network | Encryption | Make the report unreadable to people who should not receive it | The report |
| Check a token's issuer and whether it changed | Signing | Detect changes and confirm the token came from a trusted issuer | The signing key and, for secrecy of token content, the token data |
| Let users check a software package's origin | Signing | Let users verify the package signature and publisher | The private signing key |

- What part of a session protection design can be public? The algorithm and general configuration can be public.
- What value must remain secret? The signing secret or private key must remain secret.
- Why would hiding the algorithm not repair an exposed key? Attackers only need the key to create or change values if they can also learn or guess the format.

## 6. Verification and limits

| Claim I want to make | Source or runtime evidence | What this evidence does not show |
|---|---|---|
| The signing value is outside source | `src/config/session.js:5-13` reads `ATRIUM_SESSION_SECRET`; the session check reported the environment as the source | This does not prove that a real deployment stores or manages the secret securely |
| Startup needs a supplied value | A missing or short value threw an error during import; `npm run check:session` reported `refuses to start` | This does not test every possible deployment startup path |
| Ordinary sign-in still works | Alice received a redirect to `/dashboard`, and `npm test` passed | This does not test all browsers, networks, or deployment settings |
| The browser received the changed cookie attributes | Fresh login response showed `HttpOnly`, `SameSite=Lax`, and no `Secure` in local HTTP | Supertest shows response headers; it does not prove every browser accepted or stored the cookie in a deployed environment |

- Result of npm test: `25` passed, `0` failed.
- What I would still need to check in a public deployment: HTTPS, `Secure=true`, secure secret storage and rotation, session expiry, reverse proxy settings, logs, monitoring, and access controls.

## Optional: error response

- Change made, if any: Updated `src/middleware/errors.js:10-18` to log the error on the server and return a short message to the browser.
- Result of malformed GET `/directory?q=...` after the change: A malformed encoded directory query used in testing returned `200`; it did not expose a full error. The malformed API profile path returned `500` with only `{"error":"Something went wrong."}`.
- Result of ordinary GET `/directory` after the change: `200`
- Where diagnostic detail is kept and who may read it: Full details are written to the server console log. A visitor should not receive it; server operators may read it.

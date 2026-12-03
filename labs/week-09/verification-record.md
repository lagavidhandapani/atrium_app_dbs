# Week 9 verification record

Your name: Lagavi Dhandapani
Date: 18 November 2026
Atrium copy used for the before result: Older code at `0244b364^` (I ran its database query only, not the full app)
Atrium copy used for the after result: Current Atrium v0.1.0 at `df0a5fc`, with the tests listed below

Fill this in as you work. Keep passwords and session cookies out of the record. If a check cannot be run, name the missing evidence instead of writing that it passed.

## 1. The claim I am checking

Search text must be sent to the database as data. It must not be added to or change the database command.

## 2. Original evidence and change

- Account and starting data: The test signs in as Alice Nolan (`alice.nolan`). I ran the old query against a fresh test database with the three lab colleagues. I did not sign in for that query.
- Page or request: The affected page is `GET /directory?q=...`. For the old code, I ran the database query directly, not the page.
- Exact original search text: `Alice Nolan' OR 1=1 --`
- Expected result for an ordinary search: Searching for `Keane` should show Bob Keane only.
- Original status and result-table rows: I did not save an old page response or its status. The old database query returned three rows: Alice Nolan, Bob Keane and Morgan Doyle. This is a query result, not a result from the web page.
- Source file and lines changed in Week 8: `src/handlers/directory.js`, commit `0244b364`. The old code added the search text to the database command. The new code uses `?` markers and sends the search text separately (current lines 8, 11–15).
- How the change is meant to enforce the claim: The database command stays the same. SQLite gets the two search patterns separately as data.

## 3. Original check repeated

- Same search text and account used? Yes. The test signs in as Alice and searches for the same text.
- Address or request: `GET /directory?q=Alice%20Nolan%27%20OR%201%3D1%20--`
- Expected result after repair: The page should load, show no rows, and say “No colleagues found.”
- Actual status and result-table rows: The page returned status 200. The table was empty and “No colleagues found” appeared.
- What changed from the original observation: The old query returned all three people. The current page returns no rows. The old result came from a database query, not from the old web page, so this is not a full before-and-after page comparison.

## 4. Targeted verification

Automated test: `tests/functional/directory.test.js`, run with `npm test`.

| Search text or empty search | Expected result-table rows or empty state | Actual result | Pass or fail |
|---|---|---|---|
| `Alice Nolan' OR 1=1 --` | Empty table; no colleagues found | HTTP 200; empty table and no-results message | Pass |
| `Keane` | Bob Keane only | Bob Keane | Pass |
| `Finance` | Bob Keane only | Bob Keane | Pass |
| `Zawadzki` | Empty table; no colleagues found | No-results message; zero matches | Pass |

Could this check fail on the original handler? Yes. The test expects an empty table. When I ran the old query with this search text, it returned all three people instead.

## 5. Rescan

- Tool and command or scan settings: I ran `npm run scan`. It uses Semgrep and the rules in `scan-rules` to check the code in `src`.
- Was the directory reached as a signed-in user, if using ZAP? Not applicable. This scan checked code; it did not open the site or sign in.
- Rule or alert, file or page, and result: The scan found two possible issues: `src/db/reset.js:12–13` and `src/handlers/resources.js:1–5`. It found none in the directory handler. The older saved scan at `labs/week-03/saved-scan-output.txt` also flagged the old directory code. It showed three alerts in total.
- Before and after difference: The older saved scan flagged the directory code; the current scan does not. These were separate scans, not a matched scan of two running copies.
- What this tool result can and cannot establish: The scan shows what its rules found in the code. It does not show how the site behaves or check sign-in. It may also miss problems or flag safe code, so the two remaining alerts need a person to check them.

## 6. Normal behaviour and a related search

- Empty search result: With no search text, the page returned status 200 and showed all three colleagues. The Week 8 record also says that `q=` showed all three.
- Name search result: `Keane` showed Bob Keane.
- Department search result: `Finance` showed Bob Keane.
- No-match result: `Zawadzki` showed no rows and the “No colleagues found” message.
- `npm test` result, including failing test names if any: All 25 tests passed. None failed.
- Related input or route chosen and why: I also searched for `Alice Nolan'` on `/directory`. This checks how a normal search with a quote is handled.
- Expected and actual result for that variation: The page returned status 200, with no rows and the no-results message. This text does not match a name or department in the test data.
- Code path it reached: The request passed through `requireAuth` and `showDirectory` in `src/handlers/directory.js`. The handler sent the search text to `searchDirectory` as data.

## 7. Final judgement

**Repaired for the checked property.**

The old query returned all three people for the comparison search. The current page returns no rows. The new test, name and department searches, no-match search, and scan support the claim that directory search text is kept out of the database command. This result only covers the directory search and the test data. I did not save a page response from the old version, and I did not check every database query in Atrium.

## 8. Residual risk and limits

- One issue outside this repair: The resource pages show descriptions without safely treating them as text. The Week 8 record lists `views/resources/index.ejs` and `views/resources/show.ejs`.
- One check not run or uncertainty remaining: I did not run a browser or ZAP scan while signed in. I also did not run the old code as a full app. The old result is from its database query only.
- What another engineer should check next: Check that search text and resource descriptions display as text, not as page code. Then run a browser or ZAP check while signed in, using a separate test copy.

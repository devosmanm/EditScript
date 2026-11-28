# Browser tests

Real-browser (end-to-end) tests for DevAPI Studio, using [Playwright](https://playwright.dev). They
drive the real web app in Chrome against a real API and database, the way a person would.

```
npm run e2e                # from the repository root: all tests
npm run e2e -- tabs        # only files whose name contains "tabs"
npm run e2e -- --headed    # watch the browser
npx playwright show-report e2e/playwright-report   # open the last report
```

## What they need

- The Chrome that is already installed (no browser is downloaded). To use another browser, set
  `E2E_BROWSER_CHANNEL`, for example `msedge`, or `chromium` after `npx playwright install chromium`.
- `server/.env` with a database and `ENCRYPTION_KEY`, as for normal development. Locally that is the
  hosted development database.

## What they do not touch

- They start their **own** API (port 3101) and web app (port 5174), so a development server that is
  already running is left alone. The API runs with a higher sign-in rate limit, so repeated runs do
  not lock themselves out.
- **Test data is tagged and cleaned up by id.** Every run gets an 8-character id. Every account a
  run creates has an email ending in `@run-<id>.example.test`. When the run ends,
  `server/scripts/cleanup-e2e-data.ts` removes exactly those accounts and their workspaces. It never
  truncates a table and never touches other data. If cleanup fails, the message says how to run it
  again for that id.
- The tests never contact the internet. A request to a blocked local address is used to show a
  transport failure. Real HTTP responses (headers, cookies, redaction) are covered by the server and
  component tests, which can run a local upstream server that the shipped safety rules would refuse.

## What is covered

| File                            | Covers                                                                                                                 |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `auth.spec.ts`                  | Sign-up, sign-out, sign-in, wrong password, field errors                                                               |
| `tabs.spec.ts`                  | Request tabs: state kept per tab, the close question, 8-tab limit, reload, ids-only storage, drafts, keyboard          |
| `move-reorder.spec.ts`          | Move and Move up/down for requests and folders, checked on screen and on the server                                    |
| `secrets.spec.ts`               | Typed credentials never come back from the server, appear on the page after saving, or reach browser storage           |
| `response.spec.ts`              | A transport failure looks different from an HTTP status; History; collapsing the response                              |
| `navigation.spec.ts`            | Ctrl+K search, sidebar search, collection pages, menus by keyboard, Settings, skip link                                |
| `responsive-and-design.spec.ts` | No sideways scrolling at 4 screen sizes, the tablet drawer, and the approved colours, fonts and focus ring in real CSS |

One test is expected to fail on purpose: white text on the brand indigo measures 4.36:1, below the
4.5:1 target (`docs/design.md`, sections 25 and 27). Playwright reports it as an expected failure and
will flag it when the colour is changed and the test starts passing.

## Not covered yet

Real HTTP responses in the browser, the Documentation screens, the assertion editor, environments,
and a screen-reader pass. These tests do not replace a manual accessibility review.

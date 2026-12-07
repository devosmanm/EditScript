**File:** `design.md`
**Document type:** UI/UX direction and interaction specification
**Version:** 1.1
**Status:** Approved UI direction in sections 19–24 (2026-11-27). Section 25 lists Proposed features that are not approved. Visual styling can still evolve during implementation.
**Product:** DevAPI Studio

# 1. Product experience goal

DevAPI Studio should feel like a focused professional developer tool: efficient, predictable, information-dense without being cluttered, and comfortable for long sessions.

The interface should help a user understand four things at all times:

1. What workspace and request/document are they working in?
2. What configuration will be sent?
3. What happened when they executed it?
4. What should they do next if something failed?

Do not imitate another product pixel-for-pixel. Use familiar API-tool interaction patterns while creating a clear and consistent DevAPI Studio identity.

# 2. Primary users and usage context

- Backend developers composing and debugging HTTP requests.
- Frontend developers inspecting API contracts and responses.
- QA engineers running repeatable assertions.
- Learners exploring HTTP methods, headers, authentication and JSON.

Primary usage is desktop/laptop. The first MVP should be optimized for a 1280px+ viewport while remaining usable on tablets and smaller screens. Mobile is a secondary, read/inspect experience rather than the primary editing target.

# 3. UX principles

- **Clarity:** labels should explain what a field does; avoid unexplained icons.
- **Consistency:** the same action and status should look and behave the same across features.
- **Fast feedback:** Send, Save, Import and Run Test actions should show immediate progress and clear outcomes.
- **User control:** do not silently overwrite unsaved work or switch environments.
- **Progressive disclosure:** advanced settings should not overwhelm the default request flow.
- **Recoverability:** confirm destructive actions and provide useful recovery where feasible.
- **Accessibility:** keyboard access, visible focus, sufficient contrast and semantic controls.
- **Trust:** clearly show the active environment, request destination and security-sensitive settings.

# 4. Information architecture

Primary navigation:

- Dashboard
- Collections
    - Collection
        - Folder
            - Saved request
- Environments
- Documentation
- History
- Settings / Account

The request workspace should be reachable from a collection request and from a new-request action. Documentation projects should have their own navigation and editor/preview experience.

# 5. Main application layout

## 5.1 Desktop workspace

Use a three-region layout:

1. **Left sidebar:** workspace switcher, navigation, collections/folders, environments and history.
2. **Main editor:** request/document tabs, URL and method controls, configuration tabs and editor.
3. **Response panel:** status, timing, size, headers, body and test results.

The response panel may be placed below the request editor or in a resizable split pane. The user should be able to resize or collapse it without losing the current response.

Suggested request-builder hierarchy:

```
┌──────────────────────────────────────────────────────────────┐
│ Workspace / Breadcrumbs / Current request                    │
├───────────────┬──────────────────────────────────────────────┤
│ Sidebar       │ Method  URL                         Send      │
│               ├──────────────────────────────────────────────┤
│ Collections   │ Params | Headers | Auth | Body | Settings    │
│  Collection   ├──────────────────────────────────────────────┤
│   Folder      │ Active request configuration                 │
│    Request    ├──────────────────────────────────────────────┤
│ Environments  │ Response: Status | Time | Size               │
│ History       │ Body | Headers | Cookies | Test Results      │
└───────────────┴──────────────────────────────────────────────┘
```

This is a conceptual layout, not a fixed pixel specification.

## 5.2 Responsive behavior

- On medium screens, the sidebar can collapse into a drawer.
- On narrow screens, use a single-column flow with clearly separated Request and Response views.
- Do not squeeze multi-column request tables until labels and values become unreadable.
- Keep Send and Save actions discoverable.
- Preserve the current request and response when changing layout.

# 6. Request builder UX

The request builder is the core workflow and deserves the most attention.

## 6.1 Request bar

- Method selector with readable method labels.
- URL input with clear validation.
- Send button with loading state.
- Save action and unsaved-change indicator.
- Active environment selector visible near the request bar.

## 6.2 Configuration tabs

Initial tabs:

- Params
- Headers
- Auth
- Body
- Settings

The Auth tab edits the request's structured `auth` setting (section 23).

Use editable key/value rows for parameters and headers. Each row should support enable/disable, edit and remove. Preserve disabled rows when saving so users can temporarily turn values off without losing them.

## 6.3 Body editor

- Start with a multiline textarea for JSON/raw text.
- Provide a JSON formatting action and visible validation feedback.
- Do not require Monaco in the first MVP.
- Show body mode and content type clearly.
- Do not silently change user text while formatting; provide a predictable format action.

## 6.4 Variables and secrets

- Make variable syntax recognizable, such as `{{baseUrl}}`.
- Clearly indicate the selected environment.
- Mark secret variables with a lock icon/label and mask values.
- Warn about unresolved variables before execution.
- Never reveal a secret value in a tooltip, browser console, history or request preview by default.

## 6.5 Unsaved changes

- Show a subtle unsaved indicator.
- If navigation would discard unsaved changes, ask whether to save, discard or stay.
- Sending a request uses a snapshot of the current editor state.
- Saving and sending are separate actions with distinct feedback.

# 7. Response viewer UX

Display a clear summary row:

- HTTP status (success, redirect, client error, server error).
- Duration.
- Response size when available.

Provide tabs:

- Body
- Headers
- Test Results (when assertions exist)

Cookies is an approved tab (2026-11-28): names and attributes only, values are removed by the server. The structure, redaction of sensitive response headers and collapse behavior are specified in section 22.

Body modes:

- Pretty JSON for valid JSON.
- Raw text for other content.
- Clear truncated-response indicator when the configured size limit is reached.
- Copy action with confirmation.

Differentiate:

- **HTTP response:** an upstream server returned a status, including 4xx/5xx.
- **Transport failure:** DNS, TLS, connection, blocked destination or timeout prevented a normal response.

Do not make transport errors look like an HTTP status code. Show safe, actionable messages without internal server details.

# 8. Collections, folders and history

- Use a clear tree/list with nested folders.
- Provide create, rename, move, duplicate and delete actions in predictable menus. The menu contents and the Move and reorder behavior are specified in sections 20.5 and 24.
- Use confirmation for destructive deletion.
- Support empty states with one primary action.
- Keep request names, method badges and optional descriptions readable.
- History should show method, sanitized URL, time, status and duration.
- Do not display secrets in history or preview cards.

# 9. Documentation experience

- Provide a documentation project list and a project detail/editor view.
- Group endpoints by tag or path.
- Show method, path, summary and description clearly.
- Make parameters, request bodies, response schemas and examples easy to scan.
- Provide the reference page with our own viewer (architecture ADR-007): "Read" on a revision.
- Import flow must show validation errors, warnings and unsupported constructs before confirmation.
- Export controls should clearly identify OpenAPI JSON or YAML.
- Do not expose private docs publicly in the MVP.

# 10. Automated tests experience

- Keep assertions understandable to non-expert users.
- Use structured controls for assertion type, target, operator and expected value.
- Display each assertion as Passed or Failed with a concise diagnostic.
- Provide an overall test summary without hiding individual failures.
- Never ask users to paste arbitrary server-side JavaScript in the MVP.

# 11. Visual direction

Use a restrained, professional developer-tool aesthetic:

- Neutral surfaces and clear panel boundaries.
- One consistent accent color for primary actions and active navigation.
- Semantic colors reserved for success, warning, error and informational states.
- Monospaced typography for URLs, headers, JSON and code-like values.
- Readable sans-serif typography for navigation, labels and explanatory text.
- Compact but comfortable spacing; dense data tables must remain scannable.
- Consistent border radius, shadows and icon style.

**Update:** the brand palette is now approved (section 19). Define design tokens for color, spacing, typography, radius and elevation so the theme can be tuned centrally. Support light and dark themes if feasible without duplicating component styles.

# 12. Interaction states

Every data-driven screen should design all of these states:

| State | Expected UX |
| --- | --- |
| Initial/empty | Explain what belongs here and show one clear next action |
| Loading | Show local skeleton/spinner and prevent misleading duplicate actions |
| Success | Confirm save/import/run with concise feedback |
| Validation error | Show the issue beside the relevant field |
| API/network error | Explain the failure and provide retry guidance when safe |
| No results | Explain filters/search and how to clear them |
| Unsaved changes | Make the pending change visible and protect against accidental loss |
| Permission denied | Show a safe access message without leaking resource details |
| Partial/truncated response | Clearly label what is missing and why |

# 13. Accessibility and usability requirements

- All controls must be keyboard reachable.
- Visible focus indicator is required.
- Inputs have persistent labels; placeholders are not labels.
- Use semantic buttons, links, headings and form controls.
- Do not communicate status by color alone; include text or icons with accessible labels.
- Maintain sufficient text/background contrast.
- Provide accessible names for icon-only actions.
- Respect reduced-motion preferences.
- Use confirmation dialogs that can be operated by keyboard.
- Avoid excessive toast notifications; persistent errors belong near the affected content.

# 14. Content and microcopy

- Prefer direct action labels: Send, Save, Import, Export, Run tests, Create collection.
- Use clear empty-state language, not marketing slogans.
- Error messages should say what failed, why when safe, and what the user can do next.
- Avoid blaming the user.
- Use consistent terminology from the PRD: request, collection, environment, documentation project, execution, assertion and history.

# 15. Design system implementation

Create reusable UI primitives only when repeated patterns are established:

- Button, IconButton, Input, Select, Tabs, Dialog, Dropdown.
- StatusBadge, EmptyState, ErrorMessage, LoadingState.
- KeyValueEditor, MethodSelector, ResponseMetadata.
- Layout primitives for sidebar, editor and response panel.

Centralize design tokens in the styling configuration/CSS variables. Do not scatter raw color and spacing values across feature components.

# 16. MVP design priorities

1. Request builder and response viewer.
2. Collections navigation and save/edit flow.
3. Environment selection and secret masking.
4. Documentation preview/import/export.
5. Assertion results.
6. Dashboard polish and advanced responsive refinements.

# 17. Design acceptance checklist

- [ ]  A first-time user can find how to create and send a request.
- [ ]  Method, URL and active environment are always clear.
- [ ]  Request configuration tabs are easy to understand.
- [ ]  Unsaved changes are visible and protected.
- [ ]  Loading, empty, success and error states exist.
- [ ]  HTTP errors and transport failures are visually distinct.
- [ ]  Secrets are masked and never exposed in UI diagnostics.
- [ ]  Response JSON and raw text are readable.
- [ ]  Documentation preview is clear and navigable.
- [ ]  Keyboard focus and accessible labels are implemented.
- [ ]  Desktop layout is usable without horizontal overflow.
- [ ]  Responsive behavior does not hide essential actions.

# 18. Design maintenance

When a UI pattern is reused, update this document or the shared component documentation rather than allowing inconsistent one-off variants. If usability testing changes a key flow, record the decision and update the PRD/architecture where behavior or system structure changes.

# 19. Approved brand direction — monochrome indigo

**Selected primary brand color:** `#6767F3`

This is the approved visual direction for the DevAPI Studio interface. Use a monochromatic indigo system for brand emphasis, with neutral surfaces carrying most of the interface. The palette below extends the original visual direction; it does not replace semantic status colors.

## 19.1 Color palette

| Token | Hex | Intended use |
| --- | --- | --- |
| Indigo 950 | `#20204F` | Deepest brand text or rare high-emphasis dark surface |
| Indigo 900 | `#29296B` | Dark brand emphasis |
| Indigo 800 | `#3F3FB8` | Strong hover/pressed emphasis on light surfaces |
| Indigo 700 | `#5252D9` | Strong brand actions and selected states |
| Indigo 600 | `#6767F3` | Primary brand color; primary buttons, links, active indicators |
| Indigo 500 | `#7A7AF6` | Hover/secondary accent where contrast is sufficient |
| Indigo 400 | `#9696F8` | Decorative accents and focus-ring support |
| Indigo 300 | `#B4B4FA` | Borders and selected outlines |
| Indigo 200 | `#D0D0FC` | Subtle selected backgrounds |
| Indigo 100 | `#E7E7FE` | Soft brand-tinted surfaces |
| Indigo 50 | `#F5F5FF` | Very subtle brand surface |

Use Indigo 600 as the canonical brand token. Do not use every shade equally: 600 and 700 should carry most interactive emphasis; 50–200 should provide quiet backgrounds and borders. Avoid using light shades for small text on white.

## 19.2 Neutral palette

| Token | Hex | Intended use |
| --- | --- | --- |
| Neutral 950 | `#171923` | Main dark text |
| Neutral 900 | `#202331` | Strong text |
| Neutral 800 | `#343849` | Secondary headings |
| Neutral 700 | `#4B5063` | Body text |
| Neutral 600 | `#626879` | Secondary text |
| Neutral 500 | `#7B8192` | Muted labels and metadata |
| Neutral 400 | `#A1A6B3` | Disabled text and subtle icons |
| Neutral 300 | `#D0D3DC` | Strong borders |
| Neutral 200 | `#E2E4EB` | Default borders/dividers |
| Neutral 100 | `#EFF0F5` | Subtle surface |
| Neutral 50 | `#F7F8FC` | App background |
| White | `#FFFFFF` | Cards, editor surfaces and menus |

Use neutral colors for most text and surfaces. A professional developer tool should not look like every panel is a purple card.

## 19.3 Semantic colors

Semantic colors are independent of the monochrome brand palette. Never replace success, warning or error with indigo.

| Meaning | Foreground | Soft background | Use |
| --- | --- | --- | --- |
| Success | `#15803D` | `#DCFCE7` | Successful save, 2xx response, passed assertion |
| Warning | `#B45309` | `#FEF3C7` | Unsaved changes, redirects, caution |
| Danger | `#B91C1C` | `#FEE2E2` | Validation errors, failed assertions, destructive actions |
| Info | `#1D4ED8` | `#DBEAFE` | Helpful guidance and neutral information |

Always pair semantic color with text, an icon, or another non-color cue. HTTP status categories should remain understandable without relying on color alone.

## 19.4 CSS design tokens

Centralize tokens in a global stylesheet or the project's existing theme-token location. Adapt naming to the current codebase rather than creating a second token system.

```css
:root {
  color-scheme: light;

  --color-brand-950: #20204F;
  --color-brand-900: #29296B;
  --color-brand-800: #3F3FB8;
  --color-brand-700: #5252D9;
  --color-brand-600: #6767F3;
  --color-brand-500: #7A7AF6;
  --color-brand-400: #9696F8;
  --color-brand-300: #B4B4FA;
  --color-brand-200: #D0D0FC;
  --color-brand-100: #E7E7FE;
  --color-brand-50: #F5F5FF;

  --color-text-primary: #202331;
  --color-text-secondary: #626879;
  --color-text-muted: #7B8192;
  --color-border: #E2E4EB;
  --color-border-strong: #D0D3DC;
  --color-surface: #FFFFFF;
  --color-surface-subtle: #F7F8FC;
  --color-surface-muted: #EFF0F5;

  --color-success: #15803D;
  --color-success-soft: #DCFCE7;
  --color-warning: #B45309;
  --color-warning-soft: #FEF3C7;
  --color-danger: #B91C1C;
  --color-danger-soft: #FEE2E2;
  --color-info: #1D4ED8;
  --color-info-soft: #DBEAFE;

  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;

  --shadow-sm: 0 1px 2px rgb(16 24 40 / 5%);
  --shadow-md: 0 4px 12px rgb(16 24 40 / 8%);

  --focus-ring: 0 0 0 3px rgb(103 103 243 / 24%);
}
```

Do not copy raw hex values into individual feature components. Components should consume semantic tokens such as `--color-brand-600`, `--color-border` and `--color-text-secondary`.

## 19.5 Color usage rules

- Primary button: Indigo 600 background with white text. Hover: Indigo 700. Disabled: neutral background/text with a clear disabled state.
- Secondary button: white or neutral surface, neutral border and neutral text; hover uses Neutral 50.
- Tertiary/ghost button: transparent background; hover uses Neutral 100 or Indigo 50 when the action is brand-related.
- Active navigation: Indigo 50 background, Indigo 700 text, and an optional narrow Indigo 600 indicator.
- Links: Indigo 700 by default; underline on hover or where link recognition needs reinforcement.
- Focus: visible focus ring based on Indigo 600. Never remove browser focus without a replacement.
- Selected rows/tabs: subtle Indigo 50/100 background and a clear text/indicator change.
- Large content surfaces: white or neutral backgrounds. Reserve indigo fills for small, meaningful emphasis.
- Do not use gradients, glow effects or large purple background areas as default styling.
- Do not use Indigo 400 or lighter for small text on white; use a darker shade for readable text.

## 19.6 Typography

Use a clean sans-serif for application UI and a monospaced font for HTTP/code content.

- UI font: Inter, with a system sans-serif fallback.
- Code font: JetBrains Mono, with a system monospace fallback.
- Page title: 24–28px, semibold.
- Section heading: 16–20px, semibold.
- Body: 14px or 15px, regular.
- Field label: 12px or 13px, medium.
- Helper text/metadata: 12px, regular; maintain sufficient contrast.
- Request URL, headers, JSON, code and response bodies: 13–14px monospace.
- Use a restrained type scale; avoid excessive font-size variation.
- Use tabular numerals for durations, sizes and status metrics when supported.

## 19.7 Spacing and layout

Use a consistent 4px base with an 8px primary rhythm.

| Token | Value | Typical use |
| --- | --- | --- |
| Space 1 | 4px | Tight icon/text gap |
| Space 2 | 8px | Compact control gap |
| Space 3 | 12px | Input internal spacing |
| Space 4 | 16px | Standard component spacing |
| Space 5 | 20px | Related groups |
| Space 6 | 24px | Section spacing |
| Space 8 | 32px | Major section separation |
| Space 10 | 40px | Large layout separation |
| Space 12 | 48px | Page-level spacing |

Recommended desktop shell:

- Sidebar: 196px open and a 49px strip of icons when folded on a wide screen (changed 2026-11-28 from 240–280px).
- Main content: flexible, with a sensible minimum width.
- Request/response split: adjustable; do not force a narrow response editor.
- Page content: use available width for developer workflows, but keep forms and settings at readable line lengths.
- Controls: generally 36–40px high; compact table controls may be smaller if still easy to operate.
- Use consistent alignment across labels, inputs, table columns and action buttons.

These are starting values, not hard constraints. Validate them against real content and the 1280px+ primary viewport.

## 19.8 Components and visual behavior

### Buttons

- Primary: one dominant action per local area, normally Send or Save.
- Secondary: supporting actions such as Format, Cancel or Export.
- Destructive: use danger styling and confirmation when data loss is possible.
- Icon-only: only for universally recognizable actions; always provide an accessible name and tooltip.
- Include hover, active, focus, disabled and loading states.
- Prevent repeated submission while an action is in progress unless concurrent execution is explicitly supported.

### Inputs and editors

- Persistent labels above or beside fields; placeholders are examples, not labels.
- Clear focus border/ring and consistent height.
- Validation feedback directly beside the relevant input or row.
- Preserve entered values after validation errors.
- Key/value rows should visually distinguish enabled and disabled rows without deleting disabled data.
- Use monospace for URLs, header keys/values where appropriate, variables and code editors.
- Do not make the entire form indigo-tinted.

### Tabs and navigation

- Active tab uses clear text emphasis and a bottom border or subtle selected surface.
- Keyboard interaction must be supported; do not rely only on mouse click.
- Preserve tab content and editor state when switching tabs.
- Navigation hierarchy should make workspace, collection, folder and request context obvious.

### Cards, panels and tables

- Prefer white surfaces, subtle neutral borders and restrained shadows.
- Use consistent padding and alignment.
- Tables should have clear headers, row hover, readable density and responsive overflow behavior.
- Avoid excessive nested cards and borders that create visual noise.

### Dialogs, menus and toasts

- Dialogs should state the consequence and offer clearly labeled actions.
- Destructive confirmation must identify the affected resource.
- Menus must support keyboard navigation and dismissal.
- Toasts are for short-lived confirmations; persistent errors belong beside the affected content.

### Status badges

- Use compact badges for HTTP status, assertion outcome and resource state.
- Include readable text such as `200 OK`, `Failed` or `Draft`.
- Do not make every method or label a bright colored pill.

## 19.9 Screen-level visual specifications

### Dashboard

- Show workspace context and a concise page heading.
- Provide a clear primary action such as New Request.
- Show recent requests/collections and useful activity only when data exists.
- Empty state should guide the user to create a collection or request.
- Avoid decorative charts or metrics that do not represent real product data.

### Collections

- Use a tree navigation with clear indentation and expand/collapse affordances.
- Distinguish collections, folders and requests through labels/icons and hierarchy.
- Show HTTP method as a compact text badge.
- Keep create, rename, move and delete actions in predictable menus.
- Show an empty state when a collection has no requests.

### Request builder

- Keep method, URL and Send together in the primary request bar.
- Make the selected environment visible near the request bar.
- Use clear Params, Headers, Auth, Body and Settings tabs.
- Preserve disabled key/value rows.
- Show unsaved state close to the request name or Save action.
- Separate Save from Send; they must not imply the same operation.
- Show request validation beside the exact invalid field or row.
- If the request is executing, show progress and prevent accidental duplicate submission according to execution policy.

### Response viewer

- Put status, duration and response size in a compact summary.
- Separate Body, Headers and Test Results.
- Render valid JSON in a readable formatted view; allow raw text where relevant.
- Clearly mark truncated output.
- Distinguish an upstream HTTP 4xx/5xx response from DNS, TLS, timeout or blocked-destination transport failures.
- Never display internal stack traces, credentials or secret values.

### Environments and secrets

- Make the active environment explicit.
- Mask secret values by default; reveal only through deliberate user action if product policy allows it.
- Provide clear indicators for secret variables.
- Warn about unresolved variables before sending.
- Never put secret values in tooltips, logs, browser console, request history or copied diagnostic output.

### Documentation

- Use a readable endpoint list with method, path, summary and tags.
- Keep endpoint details scannable: parameters, request body, response schemas and examples.
- Separate editor and preview clearly.
- Display import validation, warnings and unsupported constructs before the user confirms.
- Identify export format explicitly.
- Make private/public visibility status unmistakable.

**Reference viewer (2026-11-28, reading layout updated the same day).** Three columns from 1280px: a sticky side list (search box; Overview; Authentication; endpoints grouped by tag, collapsed except the tag of the endpoint on show; schemas), the content filling the middle (text up to about 72rem wide, long paragraphs about 48rem), and a sticky "On this page" list that follows the page and jumps to each part (and each response). From 1024px the "On this page" list folds into the top of the content; below 1024px the side list folds into a "Browse endpoints and schemas" button and closes after a choice. In the list a path breaks only after a "/", the open endpoint has a bar on its left edge, and hover and keyboard focus look alike. Schemas and parameters are tables (Property or Parameter, Type, Description): the name with "required" or "optional" in words, nullable and read only as words under the type, and a button on every property that has parts of its own (first level open, deeper levels closed, "Expand all" and "Collapse all"; closed parts stay in the page, hidden). The schema and the examples of a content type are separate. An example says whether it comes from the document or was generated, is coloured when it is JSON, has a Copy button that confirms or says it could not copy, and a long one is shortened with "Show all N lines". On a phone the tables stack. Method and path lead each endpoint, then summary, tags and description, then Authentication, Parameters, Request body and Responses, with previous and next endpoint at the end. Status codes and "required", "deprecated", "nullable" are words, never colour alone. Generated examples carry the label "generated, not from the document". Brand colour #6767F3 is used for the selected item, links and the primary button, as in the rest of the app. There is no Try It and no sending from this page.

### History

- Display method, sanitized URL, timestamp, status and duration.
- Use filters/search without hiding the active filter state.
- Never show secrets or unsanitized sensitive query parameters.
- Make replaying a request a deliberate action and show which environment will be used.

## 19.10 Responsive behavior

- Desktop (1280px and wider): full sidebar and editor/response workspace.
- Tablet (768–1279px): collapsible sidebar; response panel may stack below the editor.
- Narrow screens (below 768px): single-column navigation and read/inspect-first experience; request editing remains usable but may use dedicated Request and Response views.
- Do not compress key/value editors into unreadable columns; allow controlled horizontal scrolling or row-based layouts.
- Keep primary actions visible and reachable.
- Avoid horizontal page overflow; horizontal scrolling may be limited to code blocks or intentionally wide data tables.
- Preserve current request, response and unsaved state across layout changes.

## 19.11 Accessibility and motion

Target WCAG 2.2 AA for core workflows.

- Verify text and interactive component contrast; do not assume a palette shade is accessible just because it is part of the brand scale.
- Ensure keyboard access for every control, tab, menu, dialog and tree item.
- Use visible focus indicators with sufficient contrast.
- Associate labels and validation messages programmatically with inputs.
- Announce asynchronous execution and save outcomes to assistive technology.
- Do not use color as the only indication of status.
- Respect `prefers-reduced-motion`; motion should be short and functional.
- Avoid focus traps except inside modal dialogs, where focus must be managed correctly.

## 19.12 Dark theme

**Built and approved (2026-11-30, owner request).** The dark theme exists. It is chosen with a sun/moon button in the header or with Light / Dark / Same as my device in Settings, remembered in this browser (`localStorage`, key `devapi.theme`) and applied before the first paint by `client/public/theme-init.js`, so there is no light flash. It only remaps the tokens in `client/src/styles/index.css` (`:root[data-theme='dark']`); components have no dark styles of their own. Brand 600 stays the interactive colour; brand 50-200 become dark tints and 700-950 become the readable text shades. Solid fills use `--color-brand-solid-hover` and `--solid-danger` so white text stays readable. Contrast was checked by eye in Chrome on the main pages, not by an automated audit.

Original guidance: dark theme is not a release blocker unless the product scope changes. Keep tokens semantic so a future dark theme can remap surfaces, borders and text without changing component logic. Do not simply invert the light palette. Indigo 600 may need a lighter interactive counterpart on dark surfaces, and all contrast must be re-tested.

## 19.13 Implementation guidance for Claude Code

1. Read the current `AGENTS.md`, `docs/design.md`, coding rules and existing component structure before changing UI.
2. Inspect the existing styling setup and reuse it. Do not install a new UI library, icon library or font package without approval.
3. Implement the palette as centralized tokens first; then migrate shared primitives; then update feature screens incrementally.
4. Keep React components focused and reuse components only when a pattern is genuinely shared.
5. Do not change API contracts, backend behavior or product scope as part of a visual-only task.
6. Preserve current request-builder functionality, validation, unsaved-change protection and keyboard behavior.
7. Do not use placeholder or fabricated metrics as if they were real data.
8. Test responsive layouts, focus states, form errors, loading states and empty states.
9. Run the existing lint, type-check, tests and production build.
10. Report exactly what was changed and what was actually verified. Do not claim browser testing unless a real browser check was performed.

## 19.14 Visual acceptance checklist

- [ ]  `#6767F3` is the single canonical primary brand color.
- [ ]  Brand shades are centralized as tokens, not scattered hard-coded values.
- [ ]  Neutral surfaces dominate; indigo is used with restraint.
- [ ]  Semantic success, warning, danger and info colors remain distinct.
- [ ]  Text, buttons, focus indicators and status labels meet contrast requirements.
- [ ]  Request builder remains the primary visual priority.
- [ ]  Method, URL, active environment, Send and Save are easy to identify.
- [ ]  Response status, duration, size and body are easy to scan.
- [ ]  HTTP errors and transport failures look different.
- [ ]  Secrets are masked in all UI surfaces and diagnostics.
- [ ]  Empty, loading, success, validation, permission and network-error states are designed.
- [ ]  Keyboard and screen-reader interactions are usable.
- [ ]  Desktop, tablet and narrow-screen layouts are checked.
- [ ]  No unrelated functionality or backend behavior changed during visual implementation.

**Decision note:** The original section 11 asked not to hard-code a brand palette before the first prototype. The primary brand color has now been selected as `#6767F3`; this section supersedes that provisional palette instruction. The broader principles in section 11 remain valid.

# 20. Final approved UI structure

**Status:** Approved on 2026-11-27 by the product owner. Items that are not approved are listed only in section 25. Where this section and an older section disagree, this section wins.

## 20.1 Layout

```
Top bar    ☰  DevAPI Studio                                  account menu
Sidebar             | Request tabs:  [● Get Products ×] [Login ×] [+]
 Workspace name     | Breadcrumb · request name · Saved/Unsaved · Save · …
 [New ▾]            | [Method] [ URL ……………………… ] [ Send ]    Environment [Dev ▾]
 Dashboard          | Params | Headers | Auth | Body | Settings
 Environments       |   configuration ………………………………        | Environment card
 History            |-----------------------------------------------------------
 Settings           | Response: status · time · size                  [collapse]
 Documentation *    | Body | Headers | Test Results *
 Collections tree   |
* shown only when the feature works
```

- The request editor is the main priority. The response sits below it and can be collapsed or resized without losing the response.
- The environment selector stays next to the request bar (section 6.1). The card beside the configuration tabs is titled "Variables in this request". It lists each `{{variable}}` the request uses and whether the selected environment defines it, and which are secret. It does not repeat the environment name, the selector or the Manage link, it is not shown when the request uses no variables, and it never shows a secret value or a Base URL row.
- There is no notifications control, plan or upgrade card, Send split button, HTML Preview, format dropdown, full-screen response button. See section 25. (A theme toggle was added later at the owner's request, see section 19.12.)

## 20.2 Top bar

Sidebar toggle (a rounded frame with a divider on its left, like the panel button of a chat app), product name, and an account menu (Settings, Sign out). The sidebar becomes a drawer below 1024px (sections 5.2 and 19.10).

## 20.3 Sidebar and navigation

1. Workspace name.
2. **+ beside the workspace name** (replaced the big New button, 2026-11-28): opens the New menu with New collection, New request, and New folder when a collection or folder is selected. The folded icon strip has the same round + at its top, with New collection (opens the sidebar with the name field showing) and New request; it has no New folder because the strip does not know the current place.
3. Main navigation: Dashboard, Environments, History, Settings, and Documentation once its screens work.
4. The collections tree with expand and collapse, the active row highlighted, and a menu on every row (section 20.5).

Each main link has its own icon (Dashboard, Environments, Documentation, History, Settings), drawn in the app with no icon library. On a wide screen the sidebar folds to a strip that shows only the icons (the word stays as the accessible name and a tooltip); below 1024px it is a drawer and is hidden when closed. The sidebar has no search box: the top bar search (Ctrl+K) is the one place to search. Active navigation (icon and word) and selected rows use Indigo 50 background, Indigo 700 text and a narrow Indigo 600 edge. HTTP methods are shown as small monospace text with the full method written out, **coloured by method as in Postman** (approved by the product owner 2026-11-28): GET green, POST orange, PUT blue, PATCH purple, DELETE red, HEAD teal, OPTIONS pink. The colour is text only, with no fill and no pill, every colour reaches 4.5:1 on white, and the word is always written out so colour is never the only signal. The tokens are `--color-method-*` and the one component is `MethodBadge`. Do not use gradients or large indigo areas (section 19.5).

## 20.4 Creating things

- A request can be created at the root of a collection or inside any folder. A folder never has to be created first.
- "New request" with no place chosen asks for a collection and an optional folder.
- Selecting a collection or folder shows its folders and requests, with an empty state and one clear first action.

## 20.5 Menus

| Row | Actions |
| --- | --- |
| Collection | New request, New folder, Rename, Delete (with confirmation) |
| Folder | New request, New folder, Rename, Move, Move up, Move down, Delete (with confirmation) |
| Request | Duplicate, Move, Move up, Move down, Delete (with confirmation). Rename is done in the editor, so saving a new name never replaces unsaved edits. |

Menus work by mouse and keyboard: Enter, Space or ArrowDown opens, arrows move, Home and End jump, Escape closes and returns focus, Tab or an outside click closes. See section 24 for Move.

## 20.6 Dashboard, Settings and History

- **Dashboard:** workspace name, a New request action, collections with counts, and recent requests when there are some.
- **Settings:** read-only account and workspace details and sign-out, until the backend offers editable settings (section 26).
- **History:** method, sanitized URL, time, status and duration, with filters, a visible active-filter state and a no-results message. It never shows headers, bodies, query strings or secrets.

# 21. Request tabs

The editor can hold several requests at once, each in its own tab.

## 21.1 Behavior

- Opening a saved request (from the tree, History or search) focuses its tab if it is already open, otherwise opens a new tab.
- **Maximum 8 tabs.** When all 8 are open, opening another shows a clear message and does not close anything.
- "+" opens an unsaved draft tab. The first Save asks where to put it (collection and optional folder).
- The active tab matches the address: `/requests/:id` for a saved request and `/requests/draft/:key` for an unsaved draft. Back and forward move between tabs.
- A saved tab is titled with the **saved** name; unsaved edits are shown by the dot, not by a new title. A draft is titled with the name as it is typed, or "New request".
- When 8 tabs are open and another request is opened, a message says so and nothing is closed. If the user then closes a tab, the request that was waiting opens by itself.
- Tabs reopen after a reload but are not visible on the dashboard, so the dashboard lists the open tabs (Proposed, section 25).

## 21.2 State held per tab (in memory only)

Editor values, the selected configuration tab, the last response, and any send in progress. Switching tabs never asks a question and never loses anything. Closing a tab cancels its send in progress.

## 21.3 Unsaved changes

- A tab with unsaved changes shows a dot and the words "Unsaved changes" for assistive technology.
- Closing such a tab asks **Save**, **Discard** or **Cancel** (section 6.5). Save is focused first, Escape means Cancel, and Tab stays inside the question. If Save fails, or the request has a problem that blocks saving, the tab stays open and says why.
- A draft with no collection chosen cannot be saved from the close question: it says to use Save in the tab first, which asks where to put it.
- Signing out, or closing or reloading the page, warns while any tab has unsaved changes.
- A request deleted elsewhere (found the next time the tab refreshes) shows "This request was deleted elsewhere" in its tab. The user can **Keep as a new request** (its content becomes an unsaved draft in the same tab) or close the tab. Deleting a request on purpose, from the sidebar or the tab, closes its tab together with its edits.
- Renaming or moving a request updates the tab title and breadcrumb but never replaces unsaved edits. The editor is only reset when the **saved content** changes, not when the request is moved or reordered.
- Choosing an environment in one tab changes it in all tabs, so a hidden tab never sends with a different environment.

## 21.4 What is stored in the browser

Only the ids of the open saved requests, their order and the active tab, per workspace. **Unsaved edits, drafts, credentials, responses and environment values are never written to browser storage.** After a reload the tabs reopen from the server's saved versions; unsaved edits and responses are gone, and the browser warns before that happens.

# 22. Response viewer structure

- **Summary:** HTTP status as a number with its category in words, duration and size.
- **Tabs:** Body, Headers, Cookies and Test Results. Test Results appears only when assertions exist (sections 7 and 10). Cookies was approved on 2026-11-28 and shows names and attributes only (section 22.1).
- **Body:** Pretty or Raw, Copy with confirmation, a notice when truncated, and binary content named but not shown. Text is always rendered as plain text, never as HTML.
- **HTTP response versus transport failure** are labeled and styled differently. A transport failure never looks like a status code.
- The panel can be collapsed and resized; the response is kept while collapsed.

## 22.1 Secrets in responses

- **The server redacts sensitive response headers before the result is returned to the browser.** The same definition is used for logs and history: `Set-Cookie`, `Set-Cookie2`, `Authorization`, `Proxy-Authenticate`, `WWW-Authenticate`, `Cookie`, `Proxy-Authorization`, `X-API-Key`, `X-Auth-Token`, `X-Access-Token` (names compared without regard to case).
- Header names, order and repeats are kept, so the user can see that a header was sent.
- For `Set-Cookie` and `Set-Cookie2` the cookie **name and attributes are kept** (`session=[REDACTED]; Path=/; HttpOnly`) and only the value is replaced. For the other sensitive headers the whole value is replaced.
- Because the server never sends the real values, the browser, its network tools and the saved history cannot show them. There is no "show value" control.
- Because redaction happens inside the execution service, every result that contains response headers is covered, including the result of the assertions test endpoint. A header assertion can still check that a credential header is **present** (and, for `Set-Cookie`, a cookie name or attribute such as `HttpOnly`), but it can no longer compare a credential's value.
- A response body is shown as received. It is the user's own upstream data and cannot be scrubbed. Redirect addresses and the final address never include a query string.
- History keeps no headers, bodies or query strings.

# 23. Auth helper (PRD FR-07)

The **Auth** tab sits between Headers and Body. Since 2026-11-28 it edits the request's structured `auth` setting (none, Bearer, Basic, or an API key in a header or a query parameter), which the server stores encrypted, returns masked and applies when it sends the request (`docs/secrets-management.md` section 10). The tab no longer writes Authorization header or parameter rows. A request that still has an Authorization header typed in Headers shows a note, and choosing a type next to it is an error until the header is removed (the server refuses both together).

| Type | What it does |
| --- | --- |
| None | Nothing is added. |
| Bearer token | Sets the `Authorization` header to `Bearer <token>`. |
| Basic | Takes a username and password and sets `Authorization: Basic <base64>`, computed in the browser. |
| API key in a header | Adds a header row with a chosen name and the key. |
| API key in a query parameter | Adds a query parameter row with a chosen name and the key. |

Rules:

- Use a `{{variable}}` for the credential whenever possible; the Auth tab suggests it. A secret environment variable is the safest choice.
- A typed credential in the `Authorization` header, `Proxy-Authorization`, `Cookie`, `X-API-Key`, `X-Auth-Token` or `X-Access-Token` is stored encrypted by the server and comes back masked.
- A header with any other name is **not** encrypted by the server. The Auth tab therefore accepts only a `{{variable}}` there and says why.
- The server refuses a typed credential in a sensitive query parameter name (for example `api_key`, `token`, `key`). The Auth tab therefore accepts only a `{{variable}}` there too.
- A warning appears when credentials would be sent to an `http://` address.
- When the request already has an `Authorization` header, the tab says "Bearer" or "Basic" is in use. It cannot recognise an API key row or remember a chosen type, and after saving it cannot show a Basic username again. These limits come from the missing backend field (section 26).

# 24. Move and reorder (PRD FR-05)

**Supported by the backend today:** a request can change collection, folder and sort order; a folder can change its parent folder and sort order within its own collection, with depth and loop checks.

- **Move** opens a dialog: pick a collection and a folder (or "collection root") for a request; pick a parent folder or the collection root for a folder. A folder cannot be moved into itself or its own subfolders, and the dialog does not list those.
- **Move up** and **Move down** change the order among siblings. Every sibling is renumbered by its position, so duplicate or uneven saved numbers can never make a step do nothing, and only the siblings whose number changes are saved.
- There is no single "reorder" endpoint, so each changed sibling is saved with its own request. If one fails, the sidebar is reloaded and shows what the server holds, and a message says the order could not be changed (section 26).
- A move or reorder asks the server to place the item at the end of its new list or at a given position; the server still checks limits, nesting depth and loops, and its message is shown if it refuses.
- **Moving a folder to another collection is not offered** (no backend support).
- Moving a request with unsaved edits open never discards those edits.
- Drag and drop is a future enhancement and is not part of this design.

# 25. Proposed features (not approved)

These exist or were suggested but are **not approved requirements**. Each can be removed without affecting an approved feature.

| Feature | Status | Notes |
| --- | --- | --- |
| Cookies tab in the response | **Approved 2026-11-28** | Shows cookie names and attributes. Values are redacted by the server (section 22.1). One switch in the response panel code can hide it again. |
| Global search (Ctrl+K) | **Approved 2026-11-30** | Searches the loaded collections, folders and requests. |
| Search box for the collections tree | **Removed 2026-11-28** | The top bar search covers it. |
| Collection and folder pages | **Approved 2026-11-30** | Contents and empty states. |
| Account menu | **Approved 2026-11-30** | Settings and Sign out. |
| Footer connection status | **Approved 2026-11-30** | "Connected to API", "API reachable, database unavailable", "Cannot reach the API". Nothing else in the footer. |
| Duplicate row in Params, Headers and form fields | **Approved 2026-11-30** | Not available for a stored secret. |
| Line numbers and JSON coloring in the response | **Approved 2026-11-30** | Built in-house with text only; no new library. |
| Keyboard-shortcut list in Settings | Not approved (the owner skipped it on 2026-11-30) | It is built and was left as it is; nothing else depends on it. Remove it or approve it when convenient. |
| "Open requests" list on the dashboard | **Approved 2026-11-30** | Shows the open tabs, including ones reopened after a reload, and which have unsaved changes. |
| Dashboard recent requests | Required | PRD FR-01. Listed here only to avoid confusion. |

**Removed from the target mockup, not to be built unless approved:** notifications, Upgrade to Pro and any plans or billing, Send split button, HTML Preview, response format dropdown, full-screen response, "Set as Global" and "Add to Collection" actions, Base URL display, "Last updated" and the display icon in the footer, colored method pills (method text is coloured, see section 20.3), solid indigo navigation and gradient backgrounds, an Info tab, and a Params "Type" column.

# 26. Functional gaps requiring backend support

Each item needs approval before any backend change.

| Gap | Effect on the UI |
| --- | --- |
| ~~A structured `auth` field on the request~~ | **Done 2026-11-28** (backend and Auth tab). |
| Moving a folder to another collection | **Decided 2026-11-30: not doing it for now.** Not offered (section 24). |
| ~~An atomic "set the order of these siblings" call~~ | **Done 2026-11-30.** `PUT /folders/order` and `PUT /requests/order` set the order of a whole list in one transaction; a stale list changes nothing (409). Move up and Move down use them (section 24). |
| Server-side redaction is by header name only | **Decided 2026-11-30: not doing it.** A credential echoed in an unusual header or in the response body is not detected (section 22.1). |
| Request parameter types (query, path, and so on) | **Decided 2026-11-30: not doing it.** No Type column. |
| Response timing breakdown (DNS, connect, TLS, first byte) | **Decided 2026-11-30: not doing it.** Only total duration is shown. |
| ~~Editable account and workspace settings~~ | **Done 2026-11-30** for the workspace name (the owner renames it) and the password (current password asked, other sessions ended). Not built: password reset and email verification (they need an email service), and account deletion (an open product decision about the data). |
| ~~Assertions~~ | **Done.** The assertion editor and the Test Results tab are built (section 22). |
| Notifications | **Decided 2026-11-30: not doing it.** No notifications control. Not in the PRD. |
| Server-side storage of open tabs | **Decided 2026-11-30: not doing it.** Tabs are restored only from this browser's saved request ids (section 21.4). |

# 27. Implementation status

Updated 2026-11-27. "Built" means implemented and covered by automated tests. **No real-browser check has been recorded**, so no item is marked complete in the acceptance checklists (sections 17 and 19.14).

| Area | Status |
| --- | --- |
| Palette and design tokens (section 19) | Built |
| Sidebar, New menu, tree menus, collection and folder pages, request chooser | Built |
| Request builder, environment selector and card, Saved or Unsaved indicator | Built |
| Response viewer: summary, Body, Headers, Cookies (approved 2026-11-28), collapse, resize | Built |
| Server-side redaction of sensitive response headers (section 22.1) | Built, with regression tests through the real endpoints (direct send, saved request, redirect hop, assertions test endpoint, history, logs) |
| Move and Move up / Move down for requests and folders (section 24) | Built, using the existing PATCH endpoints |
| Auth tab (section 23) | Built on the structured `auth` field (2026-11-28); stored credentials show only as "Stored securely" with Replace |
| Request tabs (section 21): 8-tab limit, in-memory state, ids-only browser storage | Built |
| Test Results tab and assertion editor | Not built. The assertions backend is separate work (section 26). |
| Documentation screens | Not started in the client |

# 28. Passing values between requests (owner-approved 2026-12-01)

First of three planned additions so the tool works as a daily API client; the others are importing from cURL and Postman, and a collection runner. See `docs/tasks.md` section 31.

**Purpose.** A login request returns a token; the next request needs it. Without this, the user copies the token by hand every time.

**How it works.**

- A request has an optional list of **"Save values"** rows (tab "Save values", between Body and Settings). Each row names one place in the response (a JSON field, such as `$.data.token`, or a header) and a variable name.
- When the request is sent with an environment selected, the server copies each value into that environment's variable. Other requests use it as `{{name}}`.
- A row can be marked **Secret** (the default). A secret is encrypted like any secret environment variable and is shown masked.
- The response panel lists what was saved (names only, never values) and says why a row could not be saved.

**Decisions.**

- Declarative only. A path names exactly one value (no wildcards, filters or `..`); nothing is computed or run. It uses the same small JSON path as assertions (`server/src/shared/json-path.ts`).
- Only a text, number or true/false can be saved, up to 4096 characters. An object, a list, `null` or a longer value is refused, never cut.
- The values are written to the environment the user selected, inside the caller's workspace. An environment of another workspace gives 404 and nothing is sent or saved.
- A problem while saving never turns a good response into an error: each row reports its own status (`saved`, `not_found`, `not_simple`, `too_long`, `no_environment`, `limit`, `failed`).
- At most 20 rows per request. A new variable is not added to an environment that already has 100 variables.
- The rows are stored in the request's `config.extract`, so they are copied when a request is duplicated and need no database migration.

**Not included.** Reading a value from a cookie or from XML; saving into a variable of a different environment than the selected one; scripts.

# 29. Import from cURL (owner-approved 2026-12-01)

Second of the three planned additions (see section 28 and `docs/tasks.md` section 31).

- **Where:** the sidebar's + menu, "Import from cURL…". A dialog takes a pasted command (for example from a browser's "Copy as cURL (bash)").
- **What it does:** reads the command into a new **unsaved draft**. Nothing is sent and nothing is saved by importing. The user checks the request, then saves it (the normal flow asks where). A credential in the command is encrypted by the server when the request is saved, like any other.
- **Where it runs:** in the browser (`client/src/features/requests/import/curl.ts`). It only reads text: it never runs a command, reads a file or contacts an address, and `$(...)`, `$VAR` and backticks stay as typed. The server validates the saved request as always.
- **Carried over:** method (`-X`, `-I`, or POST when there is a body), address and query parameters, headers, `Authorization: Bearer` and `-u` (as the Auth setting), cookies, user agent, referer, JSON / form / text bodies (`-d`, `--data-*`, `--data-urlencode`, `--json`, `-G`), and `-m` as the timeout.
- **Not carried over, and said so in a list before the request opens:** multipart forms (`-F`), files read with `@file`, proxies, client certificates, `-k`, uploads, a pipe or a second command, a method the app does not have.
- **Refused:** text that does not start with `curl`, an address that is not http or https (so `file://` and `ftp://` are refused), an unclosed quote, a Windows cmd command (the message asks for the bash copy), and a command over 1 million characters.

# 30. Import from Postman (owner-approved 2026-12-01)

The second half of the import step (sections 28 and 29, `docs/tasks.md` section 31).

- **Where:** the sidebar's + menu, "Import from Postman…". The user chooses a collection file exported from Postman (Collection v2.1; v2.0 also works), up to 5 MB.
- **What it does:** the server reads the file and creates **one new collection** with its folders and saved requests, in a single transaction: all of it or nothing. Nothing is sent to any address. The dialog then shows the counts, the variable names the requests use, and what could not be carried over.
- **Where it runs:** on the server (`server/src/modules/imports/`), `POST /api/v1/workspaces/:workspaceId/imports/postman`. The file is untrusted: it is only read, every request is checked with the same rules as one saved by hand, and credentials are encrypted as usual. 10 imports per user per minute.
- **Carried over:** names, descriptions, folder tree and order; method, address, query parameters (switched-off ones too), `:path` variables, headers; raw (JSON or text), urlencoded and GraphQL bodies; Bearer, Basic and API-key logins, including the ones inherited from a folder or the collection; an OAuth 2.0 current access token (as Bearer).
- **Changed on the way in, and said so:** `user:password@` in an address moves to the Auth setting; a secret typed into a query parameter such as `api_key` is **not stored**, it becomes `{{api_key}}`; folders deeper than 5 levels are merged into their parent, with the path in the request name.
- **Not carried over, and said so:** pre-request and test scripts (never run), saved example responses, collection variable values (only the names in use are listed), multipart and file bodies, other login types, non-http addresses, and a request over a limit of this app.
- **Refused:** a file that is not a Postman collection (with a hint for an OpenAPI document, a Postman environment or a v1 export), more than 500 requests or 200 folders, or a workspace that already has 50 collections.
- **Known limit:** as with a request typed by hand, a secret written inside a request **body** is stored as written.

**Not included.** Creating an environment from the file; importing a Postman environment file; adding into an existing collection.

# 31. Collection runner (owner-approved 2026-12-02)

The third of the three planned additions (section 28, `docs/tasks.md` section 31).

- **Where:** a "Run" button on a collection or folder page, opening `/collections/:id/run` or `/folders/:id/run`.
- **What it does:** sends the saved requests one after another and shows, for each, passed or failed, the status, the time, how many tests passed and which values were saved. A summary line says how the run ended.
- **Order:** as in the sidebar (folders first, then requests, in each place). For one run the user can leave requests out or move them up and down; this is not saved.
- **Pass or fail:** with switched-on tests, all of them must pass. Without tests, a status below 400 passes. A request that should save a value but could not is a failure. No response is a failure.
- **Options:** the environment (the same choice as in the editor) and "Stop at the first failure". A Stop button cancels the request in progress; the rest are marked "Not run".
- **Where it runs:** in the browser (`client/src/features/runner/`). Each request is sent by its id through the same endpoints as Send and "Run tests", so destination rules, limits, secrets, history and saved values apply unchanged, and no new server code or table was needed. Response bodies are not shown or kept.
- **Limits:** when the server answers "too many requests", the runner waits 10 seconds and tries the same request again, up to 10 tries. The run ends if sending is switched off, the session has ended or the server cannot be reached.
- **Consequences of running in the browser:** the page must stay open (leaving it stops the run); results are not saved; there is no scheduled or command-line run; unsaved changes in an open tab are not used (the page says so).

**Not included.** Saved run reports, data files (many runs with different values), delays or conditions between requests, scripts.

# 32. History list on narrow screens (owner request 2026-12-02)

The layout follows the width of the page area, so an open sidebar counts too.

- **Under 900px:** each row shows the method, the address, the status, an information button ("i") and a delete button. Name, category word, time taken, size and date move into the details popup.
- **Under 480px (phones):** the address moves to its own full-width line (up to two lines), so it stays readable.
- **900px and up:** unchanged, one line of fixed columns; no information button.
- **Details popup:** method, name, full address, result (with the error code when there was no response), time taken, size (and whether it was cut short), redirects, when it was sent, and "Open request" for a saved one. Escape or Close dismisses it and focus returns to the button.

The owner asked for this under 700px. It applies up to 900px because the one-line layout does not fit between 700 and 900px.

# 33. Password reset, email confirmation and account deletion (owner-approved 2026-12-02)

**Email.** One small piece sends mail (`server/src/infrastructure/email/`). `EMAIL_PROVIDER` is `smtp` (a mail account, see below), `file` (development: each message becomes a file in `server/.outbox/`) or `none`. (A Resend provider was built first and removed on 2026-12-03 at the owner’s request.) Unset means `file` in development and `none` elsewhere; `file` is refused in production.

**Links.** A link carries a random token after `#`, so it never reaches server logs or Referer headers; the app reads it and removes it from the address bar. The database keeps only its SHA-256. A link works once; a newer one of the same kind replaces it; at most 3 of a kind per account per hour. Reset links last 30 minutes, confirmation links 24 hours.

**Forgot password.** "Forgot your password?" on the sign-in page. The answer is the same, and immediate, whether or not the account exists. Choosing a new password ends every session, confirms the address and sends a notice. The reset and confirmation endpoints have their own per-IP limit.

**Confirming the address.** A link is sent on registration. Until it is used, a bar under the top bar says so and can send it again; confirming takes a button press, so a program that only opens links changes nothing. With `REQUIRE_VERIFIED_EMAIL` (default: on with `smtp`) an unconfirmed account can do everything except send requests (Send, Run tests, the collection runner). Accounts created before this existed are unconfirmed.

**Deleting an account.** Settings, "Delete account": the password and the word DELETE. It permanently removes the user and every workspace they created with everything inside, in one transaction. There is no grace period and no restore in the app (database backups are the operator's). It is refused if anyone else belongs to one of those workspaces (not possible today).

**Not included.** Changing the email address; sign-in with another provider; two-step sign-in.

**Gmail and other mail accounts (owner-approved 2026-12-02).** `EMAIL_PROVIDER=smtp` signs in to a mail account over SMTP with `nodemailer` (the one new dependency, approved for this). Gmail is the default host: set `SMTP_USER` and `SMTP_PASSWORD` (an app password, which needs 2-Step Verification). The connection is always encrypted (port 465, or a required STARTTLS upgrade). Failures keep only a short error code. `npm run email:test -w server -- address` checks the settings. Limits of Gmail: about 500 recipients a day for a personal account, it sends from the signed-in address whatever `EMAIL_FROM` says, the Nodemailer guide does not recommend it for production, and some hosts' free plans block SMTP ports.

**How emails look (owner request 2026-12-07).** One layout for every message (`infrastructure/email/layout.ts`): the app wordmark, a white card with an indigo top edge, one button, the same address written out below it, and small print. Tables and inline styles only; no images, web fonts or tracking, so opening a message loads nothing. Each message also has a plain-text version. The button uses indigo 700 (`#5252d9`) rather than the app’s 600, for readable white text. The words of the account emails are in `modules/auth/account.emails.ts`.

**Show password (owner request 2026-12-07).** A checkbox on every account password form (sign in, register, reset, change, delete). One checkbox covers all the fields of its form. Spell checking is off on these fields, and the change and delete forms start hidden again after use.

# 34. Two-step sign-in (owner-approved 2026-12-07)

Chosen by the owner: a **code sent by email** after the password (not an authenticator app).

- **Switching on** (Settings): the password, then a code sent to the confirmed address (which proves codes arrive). It then shows **8 backup codes, once**, and ends the account's other sessions. Offered only when the server can send mail and the address is confirmed.
- **Signing in:** a correct password gives **no session**, only a challenge and an emailed 6-digit code (10 minutes). The code step gives the session. A backup code works instead, once each, including when the email cannot be sent.
- **Limits:** 5 tries per sign-in (counted before the code is checked, so parallel guesses cannot exceed it); 3 messages per sign-in; 10 sign-ins started per account per hour; a per-IP limit on the code endpoints. A new sign-in retires the previous code; a password change or reset retires waiting codes.
- **Storage:** hashes only. The code's hash includes the challenge token, which the database does not hold.
- **Switching off or making new backup codes** needs the password. Turning it on or off, and using a backup code, send a notice.
- **What it does not protect against:** someone who controls the email account (it also receives password resets). If the server stops being able to send mail, only backup codes work.

**Not included.** Authenticator apps, security keys, "remember this device".

# 35. Confirming the address before using the app (owner request 2026-12-07)

Replaces the earlier rule (section 33) where an unconfirmed account could use everything except sending.

- **Sign-up:** the confirmation link is sent automatically and the person lands on "Check your email" (send again, "I have confirmed it", or sign out if the address was mistyped). The page checks every few seconds, so it moves on by itself, also when the link was opened on another device.
- **Confirming** in the signed-in browser goes straight to the dashboard; elsewhere it says so and offers sign-in.
- **Enforced by the server:** every workspace route answers 403 `EMAIL_NOT_VERIFIED` until the address is confirmed. An unconfirmed session can only see its own account, ask for the link, change its password, delete the account and sign out.
- **When it applies:** `REQUIRE_VERIFIED_EMAIL`, on by default with `smtp`. Never when the server cannot send mail (nobody could confirm); a production server in that state logs a warning at startup.
- **Existing accounts** that were never confirmed meet the same page at their next visit.

# 36. Built-in help (owner request 2026-12-07)

For people who are not programmers, separate from the OpenAPI Documentation module (it does not depend on it, so it also belongs on `live`).

- **Help pages** (a "Help" item in the main menu): one layout, a topic with a search box and every topic listed by group beside it (a button opens the list on small screens). `/help` opens the first topic (owner request: no separate card page). No previous/next controls (owner request). The list has three distinct looks: group heading (bold capitals, line above), topic (indented) and the open topic, styled like the active item of the main menu (left bar, light brand background, brand text; owner request).
- **"?" icons** beside harder things (Collections, the environment picker, the request tabs, Response, Environments, History, Run, Two-step sign-in, Delete account). Pointing or tabbing shows one sentence; clicking opens the topic in a pop-up, so the page and anything typed stay, with a link to the full page.
- **The words** are data in `client/src/features/help/content.ts` (no HTML). Keep them in step with the screens.
- **Writing rules:** short plain sentences; **bold** for what you press or choose, code style for what you type or read exactly; numbered steps for actions, tables for comparisons, an example box for addresses and data; "Tip" for advice and "Be careful" for anything that changes or deletes. Names must match the screens.
- **Typography:** lines of about 65 characters, open line spacing, full-strength text colour.

# 37. Closing pop-ups (owner request 2026-12-07)

Every pop-up has a ✕ in its top-right corner (built into `ModalDialog`). It does the same as Escape, so on a question it means "cancel", never a choice. There are no separate "Close" buttons; "Cancel" stays on forms and questions.

# 38. Scrollbars (owner request 2026-12-07)

Slim (6px), in the brand colour, with no track or arrows. A vertical bar is drawn 80px long at most. The browser cannot be told to shorten the real thumb, so its middle is painted: the bar stops a little short of the top and bottom, and the empty part around it can still be dragged. Firefox keeps its own length.

# 39. Limits on text boxes (owner request 2026-12-07)

The numbers are the server's, kept for the app in `client/src/lib/limits.ts`. Names, emails and searches stop at the limit. Passwords, tokens, keys, row values, addresses and bodies are never cut (a shortened secret fails without saying why); they show a message.

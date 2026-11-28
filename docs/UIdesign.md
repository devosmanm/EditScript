> **Superseded by `docs/design.md` (2026-11-27).** The approved design, the final UI structure, request tabs, the response viewer, the Auth helper, Move and reorder, the Proposed features list and the backend gaps now live in `docs/design.md`. This file is kept as the original reference and for its history. Its sections 20 and 21 (the roadmap and the mockup status) describe an earlier state and are no longer maintained: when they disagree with `docs/design.md`, `docs/design.md` wins.

<u>**File:** `design.md`</u>
**Document type:** UI/UX direction and interaction specification
**Version:** 1.0
**Status:** Proposed design baseline — visual styling can evolve during implementation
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
- Provide create, rename, move, duplicate and delete actions in predictable menus.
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
- Provide a live preview using self-hosted Scalar.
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

Do not hard-code a brand palette before the first UI prototype. Define design tokens for color, spacing, typography, radius and elevation so the theme can be tuned centrally. Support light and dark themes if feasible without duplicating component styles.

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

- Sidebar: approximately 240–280px, collapsible.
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

Dark theme is not a release blocker unless the product scope changes. Keep tokens semantic so a future dark theme can remap surfaces, borders and text without changing component logic. Do not simply invert the light palette. Indigo 600 may need a lighter interactive counterpart on dark surfaces, and all contrast must be re-tested.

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

# 20. UI implementation roadmap — four delivery phases

**Purpose:** Turn the existing functional frontend into a polished API development workspace while keeping the existing backend, API contracts, database model and working behavior intact.

**Scope:** This roadmap covers the frontend UI and frontend integration with capabilities already exposed by the backend. It does not authorize a backend rewrite. If a desired interaction requires an API capability that does not exist, document the gap and request approval before changing the backend.

## 20.1 Current UI problems observed

The current request-builder screen has a basic form layout and does not yet communicate the hierarchy of a professional API client. The collection action menu is doing too much of the navigation work, the workspace has substantial unused space, the request name field dominates the page, the Send action is visually secondary/disabled, and there is no prominent response workspace in the shown screen.

A key workflow issue is that request creation appears to depend on first creating a folder. The intended experience is that a user can create a request directly at the collection root or inside a folder. Collection and folder selection should also have useful landing/content views rather than leaving the user with an empty or confusing workspace.

Treat these as observed UI/workflow issues to verify against the current implementation before changing behavior.

## 20.2 Phase 1 — Application shell and navigation

**Goal:** Establish a clear workspace structure and make core navigation/actions discoverable.

### Layout

- Build a consistent application shell with a compact top bar, collapsible left sidebar and main workspace.
- Keep account/history access visible without allowing the top bar to dominate.
- Use the existing monochrome indigo tokens and neutral surfaces.
- Make the sidebar width and collapse behavior predictable; avoid large unused blank regions.

### Sidebar information architecture

- Workspace/brand header.
- Primary action such as **New** with a menu for New collection and New request (and New folder when a collection/folder context is selected).
- Search collections and requests if supported by existing data/query capabilities.
- Expandable collection/folder tree.
- Request rows with HTTP method badges and readable names.
- Environments, Documentation, History and Settings navigation where those routes/features already exist.

### Required request-creation behavior

- Allow creating a request directly under a collection, without requiring a folder.
- Allow creating a request inside an existing folder.
- Allow creating a folder under a collection and nested folders where supported by the backend.
- Provide contextual actions for collection, folder and request: rename, duplicate/move where supported, and delete with confirmation.
- Do not invent unsupported actions. If the backend does not support an action, keep it unavailable and report the gap.

### Landing/content states

- Selecting a collection should show its overview and contained folders/requests.
- Selecting a folder should show its contents.
- An empty collection/folder should show a useful empty state and a clear Create request or Create folder action.
- A new-request action should open a usable request editor without forcing an unnecessary folder-creation step.

### Acceptance checklist

- [ ]  User can create a collection from the primary New action.
- [ ]  User can create a request directly in a collection root.
- [ ]  User can create a request inside a folder.
- [ ]  Collection and folder selection show meaningful content/empty states.
- [ ]  Tree expand/collapse, active selection and contextual menus work by mouse and keyboard.
- [ ]  Existing routes, persistence and authorization behavior remain unchanged.
- [ ]  No existing collection, folder or request data is lost.

## 20.3 Phase 2 — Request builder redesign

**Goal:** Make composing, editing and saving requests the clearest primary workflow.

### Request header and URL bar

- Use a compact request title/header with breadcrumb context and a subtle unsaved indicator.
- Place HTTP method selector, URL input and prominent primary **Send** action in one aligned request bar.
- Place the active environment selector beside the request bar when environment selection is supported.
- Make Save and additional actions easy to find without competing with Send.
- Keep URL text readable and use monospaced typography for URL/code-like values.

### Configuration editor

- Present Params, Headers, Body and Settings as consistent tabs. Show Auth only if it is supported by the current implementation; do not imply an unavailable feature.
- Use aligned key/value rows with enable/disable and remove controls.
- Preserve disabled rows when saving and reloading.
- Show validation beside the affected field and summarize invalid tabs with a visible marker.
- Keep JSON/Text/Form body modes clear, preserve user-entered content when switching modes where the existing data model supports it, and provide a predictable Format JSON action.
- Keep timeout and other advanced settings discoverable but visually secondary.

### Save and navigation behavior

- Distinguish Save from Send.
- Show saved/unsaved state.
- Preserve the existing unsaved-changes warning when switching requests or closing the page.
- Do not silently discard edits.
- Use a snapshot of current editor state when sending, as specified in the existing design direction.

### Acceptance checklist

- [ ]  Method, URL, Send, Save and active environment are easy to identify.
- [ ]  Request configuration tabs are visually consistent.
- [ ]  Params and Headers rows are easy to add, edit, disable and remove.
- [ ]  Existing validation and disabled-row persistence still work.
- [ ]  Body modes and JSON formatting remain functional.
- [ ]  Unsaved changes are visible and protected.
- [ ]  Existing request APIs and payload shapes are reused without contract changes.

## 20.4 Phase 3 — Response viewer and history

**Goal:** Make execution results understandable, inspectable and easy to revisit.

### Response workspace

- Add a dedicated response panel below the request editor or a resizable split pane, following the existing design direction.
- Before execution, show a helpful empty state rather than a blank panel.
- During execution, show progress and prevent misleading duplicate submissions.
- After execution, show status, duration and response size when available.
- Provide Body and Headers views; show Test Results only when assertions are implemented and available.
- Render valid JSON in a readable formatted view; provide raw text for non-JSON responses.
- Include copy controls and clear feedback.
- Clearly label truncated responses.

### Error presentation

- Distinguish an upstream HTTP response (including 4xx/5xx) from a transport failure such as DNS, TLS, connection, blocked destination or timeout.
- Never present a transport failure as if it were an HTTP status code.
- Show safe, actionable messages without leaking internal server details.
- Preserve the actual upstream status code and response metadata returned by the execution API.

### History

- Provide a history list with method, sanitized URL, timestamp, status and duration when available.
- Allow opening a prior execution if the existing backend supports it.
- Do not show Authorization, Cookie, API-key values or environment secrets in history, previews or diagnostics.
- Include loading, empty, filtered/no-results and error states.

### Acceptance checklist

- [ ]  Response panel has clear empty, loading, success and failure states.
- [ ]  Status, duration and response size are shown when available.
- [ ]  JSON and raw response bodies are readable.
- [ ]  Response headers are inspectable.
- [ ]  HTTP responses and transport failures are visually distinct.
- [ ]  Truncation is clearly indicated.
- [ ]  History uses sanitized data and does not expose secrets.
- [ ]  Existing execution and history APIs are used without changing their contracts.

## 20.5 Phase 4 — Visual polish, responsiveness and accessibility

**Goal:** Make all implemented screens feel like one coherent, reliable developer product.

### Visual consistency

- Apply the approved #6767F3 monochromatic palette through centralized design tokens.
- Use neutral backgrounds for most surfaces; reserve indigo for primary actions, active navigation and meaningful selection.
- Standardize typography, spacing, borders, radii, shadows, button sizes, inputs, dropdowns, tabs, dialogs, menus and status badges.
- Use consistent HTTP method badges and status presentation.
- Avoid excessive card borders, oversized headings, unnecessary empty space and decorative gradients.

### Interaction states

Design and implement where relevant:

- Initial/empty states.
- Loading/skeleton states.
- Disabled states with clear reasons.
- Success feedback.
- Field-level validation errors.
- API/network errors with safe retry guidance.
- Permission-denied states.
- Unsaved changes.
- Destructive-action confirmation.
- No-results/search states.

### Responsive behavior

- Desktop is the primary editing target.
- On medium screens, allow the sidebar to collapse into a drawer.
- On narrow screens, use a clear single-column Request/Response flow.
- Do not compress key/value tables until values become unreadable.
- Avoid page-level horizontal overflow.
- Preserve request, response and unsaved state when the layout changes.

### Accessibility

- All controls must be keyboard reachable.
- Provide visible focus indicators.
- Use persistent labels and semantic controls.
- Associate validation messages with their fields.
- Do not communicate status by color alone.
- Give icon-only actions accessible names.
- Respect reduced-motion preferences.
- Ensure dialogs manage focus correctly.

### Acceptance checklist

- [ ]  Brand tokens are centralized; feature components do not scatter raw color values.
- [ ]  Semantic success, warning, danger and info colors remain distinct.
- [ ]  Shared controls look and behave consistently.
- [ ]  Empty, loading, success, disabled and error states are covered.
- [ ]  Desktop, tablet and narrow-screen layouts are checked.
- [ ]  Keyboard navigation and visible focus work.
- [ ]  Labels, accessible names and validation associations are present.
- [ ]  No secrets appear in UI diagnostics or history.
- [ ]  Existing behavior passes regression testing.

## 20.6 Implementation sequence and engineering guardrails

Implement these phases incrementally in the order shown. Each phase should be reviewed and verified before moving to the next.

1. Inspect the current repository, routes, components, data models, API client and existing tests.
2. Map each visible UI action to an existing backend/API capability.
3. Identify missing API capabilities separately; do not silently invent or implement them.
4. Implement Phase 1 navigation and request-creation UX.
5. Implement Phase 2 request-builder presentation using existing request APIs.
6. Implement Phase 3 response and history views using existing execution/history APIs.
7. Implement Phase 4 visual polish, responsive behavior and accessibility.
8. Run lint, type-check, unit/integration tests and production build after each phase.
9. Perform real browser click-through testing for the acceptance checklists.
10. Report any unverified behavior or backend capability gap honestly.

**Non-negotiable constraints**

- Preserve the existing backend, database schema, API contracts, authentication, authorization and security controls.
- Do not rewrite working backend functionality to simplify frontend work.
- Do not remove existing features or change request persistence behavior without approval.
- Do not add dependencies or a new UI framework without approval.
- Do not fabricate response data, timing, status codes or environment values.
- Do not expose secrets in the browser, logs, history or error messages.
- Keep the execution engine's production safety gates intact.
- Preserve the user's uncommitted work; inspect Git status before editing and never discard user changes.
- If an API gap blocks a desired interaction, document the exact endpoint/capability needed and stop for approval before backend changes.

## 20.7 Definition of UI completion

The UI redesign is complete only when:

- The four phases' acceptance checklists have been reviewed.
- Core collection, folder, request, save, edit and navigation workflows work.
- Request execution and response inspection work through the existing backend where enabled.
- History and other visible navigation items lead to working screens, not placeholders.
- All important loading, empty, validation, success and error states are implemented.
- Responsive and keyboard checks are performed.
- Existing backend and frontend tests pass, and the production build succeeds.
- Browser verification is recorded accurately, including anything not tested.

**Status:** Phases 1–3 are implemented in code and Phase 4 is partly done (2026-11-27). They are verified by automated tests, lint, type-check and the production build only; the real-browser check required by section 20.7 has not been done, so the checklists above stay unticked and no phase is marked complete. See section 21 for what is built, what is left and what needs a decision.

# 21. Target visual reference and implementation status

**Date of this assessment:** 2026-11-27
**Reference:** the "final look" mockup supplied by the product owner (a Postman-style workspace: top bar with global search, environment selector, History, notifications and avatar; left navigation plus collections tree; multi-tab request editor; request bar; Params table; environment side card; response panel with Info/Timing side panel; footer status bar).

**How to read this section.** The mockup is the *target look*. It is not an approved requirement list: several elements in it are not in the PRD, need backend work that does not exist, or conflict with rules in sections 19 and 20. Those are marked **Needs decision** so nobody builds them by accident.

**What was and was not verified.** The status below comes from the code, the automated tests (184 client tests passing), lint, type-check and the production build. **No real-browser check has been done**, so nothing here claims the screens already match the mockup pixel-for-pixel. Section 20 checklists were left unticked on purpose until a browser check is recorded.

## 21.1 Status legend

| Status | Meaning |
| --- | --- |
| **Built** | Implemented and covered by automated tests. Visual match to the mockup is not browser-checked. |
| **Partial** | Part of the element exists; the difference is listed. |
| **Frontend only** | Not built. Can be built with data the backend already returns. No approval needed beyond normal review. |
| **Backend needed** | Not built. Needs an API or data that does not exist. Per section 20.6, stop and get approval before changing the backend. |
| **Needs decision** | Conflicts with the PRD, with sections 19/20, with a security rule, or is unclear. Do not build until the owner decides. |

## 21.2 Section 20 phases

| Phase | Status | Notes |
| --- | --- | --- |
| 1 — Shell and navigation | **Built**, browser check pending | Collapsible sidebar (drawer under 1024px), New menu, search, collection and folder landing pages, request creation at the collection root or in a folder, chooser when no place is given, request menu (Duplicate, Delete with confirmation). Move is not offered (no backend action). Rename of a request from the tree is deliberately absent: saving from there would replace the open editor and discard unsaved edits. Rename is done in the editor. |
| 2 — Request builder | **Built**, browser check pending | Breadcrumb, name, Saved / Unsaved indicator, Save, method + URL + Send bar, environment selector, collapsible description, keyboard tabs, reason shown when Send is unavailable, focus-managed unsaved-changes dialog. No Auth tab (unsupported). |
| 3 — Response and history | **Built**, browser check pending | Empty, loading, success and failure states; HTTP responses labelled separately from transport failures; collapsible, vertically resizable body; copy with confirmation; truncation notice; history filters, no-results and permission-denied states. No Test Results tab (assertions are not built). |
| 4 — Polish and accessibility | **Partial** | Tokens, shared controls, skeletons, empty and error states, reduced motion, field-linked validation messages, skip link, dialog focus handling, arrow-key movement in menus, tabs and search results: built. Not done: real-browser responsive and keyboard checks, arrow-key navigation inside the collections tree (Tab works), a contrast decision for white on `#6767F3` (see 21.4). |

## 21.3 Mockup element by element

### Top bar

| Mockup element | Status | Notes |
| --- | --- | --- |
| Logo and product name | **Built** | |
| Global search "Search requests, collections… Ctrl+K" | **Built** | The top-bar search button and Ctrl+K (Cmd+K) open a dialog that searches collections, folders and requests from the already loaded tree. Arrow keys move, Enter opens, Esc closes, and each result shows where it lives. The sidebar search box stays for filtering the tree. |
| Environment selector in the top bar | **Partial** | The selector exists but sits under the request bar, not in the top bar. Moving or duplicating it needs a decision on one active environment per workspace versus per request (today it is chosen in the request editor). |
| History link | **Built** | In the sidebar navigation, not the top bar. |
| Notifications bell with a count | **Backend needed** | There is no notification feature in the backend or the PRD. Treat as **Needs decision** before any backend work. |
| User avatar | **Built** | The avatar (first letter of the email) opens an account menu with Settings and Sign out. The email is also shown beside it on wide screens. |

### Left navigation and collections

| Mockup element | Status | Notes |
| --- | --- | --- |
| "Workspace" (home) | **Built** | Named "Dashboard". |
| History | **Built** | |
| Settings | **Built** (first version) | `/settings` shows the account email and join date, the workspace name, role and creation date, sign out, and the keyboard shortcuts. Nothing is editable because the backend has no settings to change. Changing email, password or workspace name needs backend work and a decision. |
| Documentation | **Backend needed** | A documentation module is being built on the server in a separate work stream. The frontend (project list, import, export, Scalar preview per section 9) is not started. Show the link only when the page works (section 20.7). |
| Collections panel header with "+" | **Partial** | The same action is a **New** menu (collection, request, folder). |
| "Search collections…" with a shortcut hint | **Partial** | Search works (name or method). No keyboard shortcut. |
| Tree with expand/collapse, nested folders, active row | **Built** | |
| Colored method badges (GET blue, POST green, PUT orange, DEL red, filled pills) | **Needs decision** | The built badge is neutral monospace text. Section 19.8 says "Do not make every method or label a bright colored pill". Option: method-colored **text** (not filled pills) with the method always written out, and a contrast check per color. |
| Selected row highlight | **Built** | Indigo 50 background, Indigo 700 text, Indigo 600 edge (section 19.5). The mockup's "Workspace" item looks like a solid indigo fill; that differs from section 19.5 and should be confirmed. |
| "Upgrade to Pro" card | **Needs decision** | Billing and plans are not in the PRD. Out of scope unless the PRD changes. |

### Request editor

| Mockup element | Status | Notes |
| --- | --- | --- |
| Request tabs ("Get Products ×", "New Tab") | **Needs decision** | Multi-tab editing is not built. It changes the unsaved-changes model (several dirty drafts at once, restore after reload) and so needs its own design before work starts. |
| Method badge, title with edit pencil | **Partial** | Name is an always-editable title field; no method badge beside it (the method is in the bar). |
| Save, Duplicate, "…" menu | **Built** | Save is a button; Duplicate and Delete are in a "More actions" (…) menu. Delete still asks for confirmation. |
| Method select, URL, **Send** | **Built** | Send shows progress, Cancel and the Ctrl+Enter shortcut. |
| Send split button (arrow next to Send) | **Needs decision** | No alternative send modes exist. Do not add an empty dropdown. |
| Base URL / environment dropdown beside the bar | **Partial** | The environment selector is under the bar; "Resolves to" preview is shown. |
| Tabs Params, Headers, Body, Settings | **Built** | No Auth tab, as the mockup also omits it. |
| Params table with column headers Key, Value, Type, Actions | **Partial** | A visible header row (On, Name, Value, Actions) now sits above the rows; every field keeps its own accessible name. The Type column is still missing (next row). |
| "Type" column (Query) | **Backend needed** | The saved data has query parameters only. Other types (path, header) would change the data model. |
| Copy-row action | **Built** | "Duplicate row" inserts a copy right after the row and keeps its enabled state. It is disabled for a stored secret (a copy would not carry the credential) and when the row limit is reached. It applies to Params, Headers and form fields. |
| Add Parameter button | **Built** | Reads "Add parameter". |
| Disabled rows kept | **Built** | Dimmed, preserved on save. |
| Environment side card (variable summary, Base URL value, Quick Actions) | **Partial** | Built: a card beside the request configuration (below it on narrower screens) with the active environment's name and variable count, its Base URL (the variable named `baseUrl`), and whether each `{{variable}}` the request uses is defined, with a lock and the word "Secret" for secrets (never their values). It links to "Manage environments". "Set as Global" and "Add to Collection" have no backend meaning: **Needs decision**. |

### Response panel

| Mockup element | Status | Notes |
| --- | --- | --- |
| Status, time, size summary | **Built** | |
| Response / Headers tabs | **Built** | Labelled Body and Headers with a count. |
| Cookies tab | **Built** | "Cookies (n)" lists name, value and attributes read from the `Set-Cookie` headers. Values are hidden by default behind a Show values button, and everything is shown as plain text. |
| Test Results tab | **Backend needed** | Assertions are not built (section 10). Show the tab only when they exist, as section 7 says. |
| Pretty / Raw | **Built** | |
| Preview (rendered HTML) | **Needs decision** | Conflicts with the rule to render upstream content safely and never trust HTML. Only acceptable inside a sandboxed frame with no scripts, and only with approval. |
| "JSON" format dropdown | **Needs decision** | The format is detected from the content type today. A manual override is optional. |
| Copy | **Built** | With "Copied" feedback. |
| Line numbers | **Built** | In a separate hidden column, so the "Response body" text and copying are exactly the response. Long lines scroll sideways. |
| JSON syntax highlighting | **Built** | A small in-house tokenizer colours keys, strings, numbers and true/false/null using text spans only (never HTML). Bodies over 100,000 characters stay plain to keep the page responsive. |
| Info panel (request URL, method, status, time, size) | **Built** | An "Info" tab (not a side panel) with request URL, method, status, response time, size, content type and redirects followed. The query string is left out, because it can carry a secret from a variable. |
| Timing panel (DNS, connect, TLS, first byte) | **Backend needed** | The execution API returns total duration only. |
| Expand (full screen) | **Partial** | The panel can be collapsed and resized, but not maximised. |
| "Request completed successfully" banner | **Partial** | The status badge and text already say this. A banner is optional and low value. |
| HTTP error versus transport failure | **Built** | Not shown in the mockup; kept because section 7 requires it. |

### Footer

| Mockup element | Status | Notes |
| --- | --- | --- |
| "Connected to API" | **Built** | The footer uses the existing `/api/v1/health/ready` every 30 seconds and when the window regains focus. It says "Connected to API", "API reachable, database unavailable" or "Cannot reach the API", with an icon and a Check again button. |
| "Last updated" time | **Needs decision** | Unclear what it refers to. |
| Theme toggle | **Needs decision** | Dark theme is not required (section 19.12). Tokens are semantic, so it is possible later. |
| Display icon | **Needs decision** | Purpose unclear. |

### Built, but not in the mockup

Collapsible sidebar and tablet drawer, keyboard-shortcut list, skip link, dashboard with real collections and recent activity, collection and folder landing pages, new-request chooser, request row menu, saved / unsaved indicator, "Send unavailable" reasons, history filters, shared empty, loading and error states.

## 21.4 What is left, in suggested order

1. **Record a real browser check** of Phases 1–4 and the items added since (desktop 1280px+, tablet, narrow; keyboard only; focus rings; the Ctrl+K dialog; the environment card beside the editor at 1280px). Then tick the section 20 checklists that pass and write down the ones that do not. This is required by section 20.7 before the redesign can be called complete.
2. **Decisions needed from the owner** (one answer each unblocks work):
   - Method badge style: keep neutral text, or colored text per method.
   - White text on `#6767F3` measures 4.36:1, just under the 4.5:1 target. Keep the specified color, or use Indigo 700 (`#5252D9`, 5.89:1) for button fills?
   - Active navigation: Indigo 50 with Indigo 700 text (current spec) or a solid fill as in the mockup.
   - Multi-tab request editor: yes or no, and how unsaved drafts should behave.
   - "Upgrade to Pro", notifications, Send dropdown, Set as Global, Add to Collection, theme toggle, "Last updated" in the footer: in or out of the MVP.
   - Preview tab for HTML responses: allowed in a sandboxed frame, or never.
3. **Frontend only, small:** arrow-key navigation inside the collections tree (Tab works today).
4. **Needs backend work first (approval required):** the Params Type column, Test Results and assertions, response timing breakdown, notifications, editable account and workspace settings, and the Documentation screens that sit on the documentation module being built separately.

## 21.5 Verification record

| Check | Result |
| --- | --- |
| Client tests | 184 of 184 passed |
| Prettier, ESLint on `client` | Clean |
| Type-check (client and server) | Passed |
| Client production build | Succeeded |
| Real-browser click-through | **Not performed** (no browser tool could open the local app). This applies to every item marked Built above. |
| Pixel comparison with the mockup | **Not performed** |
| Contrast, measured | White on `#6767F3` 4.36:1 (below 4.5:1); white on `#5252D9` 5.89:1; `#5252D9` on white 5.89:1; muted text `#6B7183` on white 4.87:1 |
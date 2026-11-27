**File:** `design.md`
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
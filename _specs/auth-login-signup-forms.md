# Spec for auth-login-signup-forms

branch: claude/feature/auth-login-signup-forms

## Summary
Add two new routes, `/login` and `/signup`, each rendering a dedicated authentication form component. Both forms collect an email and a password, expose a "hide password" toggle icon next to the password field, and include a submit button labeled "Login" or "Signup" depending on the route. Submission only logs the form values to the browser console for now — no backend call, no real auth, no navigation away. The two pages must be easy to switch between via an in-form link.

## Functional Requirements
- Add a `/login` route that renders a new `LoginFormComponent`.
- Add a `/signup` route that renders a new `SignupFormComponent`.
- Wildcard fallback continues to redirect to `/` (the existing task list).
- The login form contains:
  - An email input (required, basic email format validation).
  - A password input (required, minimum length 6).
  - A "hide password" toggle icon (eye / eye-slash) immediately adjacent to the password field; toggling switches the password input between `password` and `text` type.
  - A submit button labeled "Login".
- The signup form contains the same fields and toggle, with a submit button labeled "Signup".
- Submitting either form:
  - Logs the email and password values to the browser console (e.g. `console.log('login', { email, password })`).
  - Does not call any service, does not navigate, and does not show a success or error message in the UI.
  - If the form is invalid, submission is blocked and nothing is logged.
- Each form includes a link to the other form (login → signup, signup → login), positioned below the submit button, so users can switch between them without using the address bar.
- Both components are standalone and follow the existing project conventions (Angular 18, reactive forms, `@if` / `@for` control flow where templating is needed).
- `auth.service.ts` and `auth.guard.ts` are not modified in this spec — they remain in-memory placeholders for the existing `/new` task route. If a future spec wires real auth, it can do so without conflicting.

## Possible Edge Cases
- Empty email or empty password on submit — form must be invalid; nothing logged.
- Email not in a valid format — form must be invalid; nothing logged.
- Password shorter than 6 characters — form must be invalid; nothing logged.
- Whitespace-only email or password — must be treated as invalid (matches the existing `noWhitespaceValidator` spirit used on the task form).
- Toggling "hide password" while focused in the password field — focus and cursor position should not be lost.
- Direct navigation to `/login` or `/signup` via URL (including via copy-paste) — the correct form must render without requiring a prior navigation through the app.
- Visiting `/login` or `/signup` while already on that page — no errors, form remains usable.
- Browser autofill populating email and password — the toggle icon must still correctly hide / reveal the password value.
- Pressing Enter inside either field — should submit the form (default form behavior) and only log if valid.
- Rapid clicks on the submit button — only one console log per actual submit; the form's invalid state must not be bypassed.

## Acceptance Criteria
- Navigating to `/login` shows a login form with email, password (masked by default), a hide-password icon, a "Login" button, and a "Don't have an account? Sign up" link.
- Navigating to `/signup` shows a signup form with the same fields, a "Signup" button, and an "Already have an account? Log in" link.
- Clicking the "hide password" icon toggles the password field between masked and visible states; the icon itself reflects the current state.
- Submitting either form with valid data logs the entered email and password to the console and does not navigate or call any service.
- Submitting either form with invalid data does not log anything and surfaces the standard Angular required / format / length validation errors on the relevant fields.
- Clicking the cross-link in either form navigates to the other form's route.
- Visiting an unknown URL (e.g. `/foo`) still redirects to `/` (existing behavior preserved).
- The new components have unit test specs next to them covering: rendering, password toggle, valid submit logs to console, invalid submit does not log, and navigation via the cross-link.
- The full test suite (`npm run test:ci`) passes with the new specs included.

## Open Questions
- Should the password field have a "show password" label accessible to screen readers on the toggle icon (e.g. `aria-label`)? — Yes
- Should the email field enforce a specific TLD or stay with Angular's default `Validators.email`? — *Proposed: default `Validators.email` to keep the form lightweight until real auth is wired.*
- Should the cross-link be a `<a routerLink>` (full SPA navigation) or a `(click)` handler? — *Proposed: `routerLink` for consistency with the rest of the app.*
- Once real auth is introduced in a later spec, do these components become "smart" (own the form and call `AuthService`) and route guards replace the existing `authGuard`? — *Out of scope for this spec; flagged for follow-up.*

## Testing Guidelines
Create a test file(s) in the ./tests folder for the new feature, and create meaningful tests for the following cases, without going too heavy:
- **LoginFormComponent** (unit, with TestBed):
  - Renders email input, password input, submit button labeled "Login", and a "Sign up" link.
  - Password input type is `password` on load; clicking the toggle switches to `text` and back.
  - Submitting a valid form calls `console.log` with the email and password (spy on `console.log`).
  - Submitting with an empty email, empty password, malformed email, or short password does not call `console.log` and marks the relevant control as invalid / touched.
  - Clicking the "Sign up" link navigates to `/signup` (assert via `Router` or `Location`).
- **SignupFormComponent** (unit, with TestBed):
  - Renders email input, password input, submit button labeled "Signup", and a "Log in" link.
  - Password toggle behaves the same as on the login form.
  - Submitting a valid form calls `console.log` with the email and password.
  - Validation cases mirror the login form.
  - Clicking the "Log in" link navigates to `/login`.
- **Route smoke test** (optional, one integration spec mounting both components):
  - Navigating to `/login` shows the login form; navigating to `/signup` shows the signup form; an unknown path still redirects to `/`.

# Plan — Auth Login / Signup Forms

Branch: `claude/feature/auth-login-signup-forms`
Spec: `_specs/auth-login-signup-forms.md`

## Context

The task tracker currently has a stub `AuthService` and an `authGuard` that protects only the `/new` (task-form) route — both are in-memory placeholders intended for a future "real auth" spec. The app has no login or signup UI today.

This spec adds two public routes (`/login`, `/signup`) with dedicated standalone form components that:

- collect `email` and `password`
- show a hide / show password toggle next to the password field
- submit by logging the values to the browser console only — no service call, no navigation, no UI feedback
- cross-link between the two routes

Per the spec, `AuthService` and `authGuard` are **not modified** — they remain placeholders for the existing `/new` task route. No `User` model is introduced.

## Approach

- Two separate components (`LoginFormComponent`, `SignupFormComponent`), each with its own spec file. Matches existing convention (`task-list.component.ts`, `task-form.component.ts`) and the spec's explicit naming.
- Inline templates + inline `styles: [...]` array, mirroring `task-item.component.ts`.
- Reactive forms via `FormBuilder` (constructor-injected, `this.fb.group({...})` at field declaration), mirroring `task-form.component.ts:35-38`.
- Reuse the existing `noWhitespaceValidator` from `src/app/shared/validators/custom-validators.ts` on both fields — satisfies the "whitespace-only treated as invalid" edge case without writing a new validator.
- Password-toggle state is an Angular `signal(false)`; the input's `type` binds to `showPassword()`. Toggle is a `type="button"` placed adjacent to the input with `aria-label` + `aria-pressed`.
- Submit guards on `form.invalid`; button is `[disabled]="form.invalid"` so invalid forms can't fire `ngSubmit` from clicks — but the `if (this.form.invalid) return` guard also defends against Enter submission before the disabled state propagates.
- Cross-link uses `<a routerLink="…">` (SPA navigation), not a `(click)` handler.
- Icon: Unicode emoji `👁` (show) / `🙈` (hide). Zero asset cost; `aria-label` carries the semantic meaning.

## Critical files

**New:**
- `src/app/features/login/login-form.component.ts`
- `src/app/features/login/login-form.component.spec.ts`
- `src/app/features/signup/signup-form.component.ts`
- `src/app/features/signup/signup-form.component.spec.ts`

**Modified (one file only):**
- `src/app/app.routes.ts` — add two routes and the corresponding imports.

**Untouched (deliberately):**
- `src/app/core/services/auth.service.ts`
- `src/app/core/guards/auth.guard.ts`
- `src/app/app.config.ts` (router is already provided)
- `src/app/app.component.ts` (`<router-outlet>` already renders child routes)
- `src/styles.css`

## Implementation details

### `src/app/features/login/login-form.component.ts`

```ts
import { Component, ElementRef, ViewChild, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { noWhitespaceValidator } from '../../shared/validators/custom-validators';

@Component({
  selector: 'app-login-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  styles: [`
    .password-row { display: inline-flex; align-items: center; gap: 0.5rem; }
    .error { color: #b00020; font-size: 0.85rem; margin: 0.25rem 0; }
  `],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()">
      <label>
        Email
        <input type="email" formControlName="email" autocomplete="username" />
      </label>
      @if (form.get('email')?.invalid && form.get('email')?.touched) {
        <p class="error">Please enter a valid email.</p>
      }

      <label>
        Password
        <span class="password-row">
          <input
            #passwordInput
            [type]="showPassword() ? 'text' : 'password'"
            formControlName="password"
            autocomplete="current-password"
          />
          <button
            type="button"
            class="toggle"
            [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'"
            [attr.aria-pressed]="showPassword()"
            (click)="togglePassword(passwordInput)"
          >{{ showPassword() ? '🙈' : '👁' }}</button>
        </span>
      </label>
      @if (form.get('password')?.invalid && form.get('password')?.touched) {
        <p class="error">Password must be at least 6 characters.</p>
      }

      <button type="submit" [disabled]="form.invalid">Login</button>

      <p>
        Don't have an account?
        <a routerLink="/signup">Sign up</a>
      </p>
    </form>
  `
})
export class LoginFormComponent {
  @ViewChild('passwordInput') passwordInput?: ElementRef<HTMLInputElement>;

  readonly showPassword = signal(false);

  readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email, noWhitespaceValidator()]],
    password: ['', [Validators.required, Validators.minLength(6), noWhitespaceValidator()]]
  });

  constructor(private fb: FormBuilder) {}

  togglePassword(input: HTMLInputElement): void {
    this.showPassword.update(v => !v);
    // Preserve focus and cursor across the type flip (browser recreates the
    // input's selection state when type changes).
    queueMicrotask(() => {
      input.focus();
      const len = input.value.length;
      input.setSelectionRange(len, len);
    });
  }

  submit(): void {
    if (this.form.invalid) return;
    const { email, password } = this.form.getRawValue();
    console.log('login', { email, password });
  }
}
```

### `src/app/features/signup/signup-form.component.ts`

Identical structure except:
- `selector: 'app-signup-form'`
- Submit button text `Signup`
- Cross-link: `<a routerLink="/login">Log in</a>` preceded by `"Already have an account?"`
- `console.log('signup', { email, password });`

### `src/app/app.routes.ts`

Insert between the `new` entry and the wildcard:

```ts
import { LoginFormComponent } from './features/login/login-form.component';
import { SignupFormComponent } from './features/signup/signup-form.component';

export const routes: Routes = [
  { path: '', component: TaskListComponent },
  { path: 'new', component: TaskFormComponent, canActivate: [authGuard] },
  { path: 'login', component: LoginFormComponent },
  { path: 'signup', component: SignupFormComponent },
  { path: '**', redirectTo: '' }
];
```

No guard — both routes are public.

## Tests

Mirror `task-form.component.spec.ts`. One spec per component, no service mocks (these components are pure).

### `login-form.component.spec.ts` — test cases
- Renders email input, password input (initial `type === 'password'`), submit button labeled "Login", and a link with `href="/signup"`.
- Clicking the toggle flips password `type` to `'text'` then back to `'password'`.
- Toggling preserves focus on the password input (`document.activeElement === input`).
- Submitting `{ email: 'a@b.co', password: 'secret123' }` calls `console.log('login', { email: 'a@b.co', password: 'secret123' })` (spy on `console.log`).
- Submitting with empty / whitespace-only / malformed email does **not** call `console.log`.
- Submitting with password shorter than 6 chars or whitespace-only does **not** call `console.log`.
- Cross-link `<a>` has `href="/signup"`.

### `signup-form.component.spec.ts`
Identical cases, mirrored for `/login` and `console.log('signup', …)`.

Use `provideRouter([])` in TestBed so `RouterLink` resolves and the rendered `href` is populated (same pattern as `task-form.component.spec.ts`).

## Edge-case coverage map

| Spec edge case | Where handled |
|---|---|
| Empty email/password blocks submit | `Validators.required` + `form.invalid` guard |
| Malformed email blocks submit | `Validators.email` |
| Password < 6 chars blocks submit | `Validators.minLength(6)` |
| Whitespace-only email/password | `noWhitespaceValidator()` on both fields |
| Toggle preserves focus and cursor | `queueMicrotask` + `setSelectionRange` in `togglePassword` |
| Direct URL navigation to /login or /signup | Both routes added to `app.routes.ts` |
| Enter inside field submits only when valid | `(ngSubmit)` + `form.invalid` guard |
| Rapid submit clicks | `[disabled]="form.invalid"` on the button |
| Unknown URL still redirects to `/` | `path: '**'` wildcard unchanged |
| Screen-reader-friendly toggle | `aria-label` + `aria-pressed` on the toggle button |

## Verification

1. `npx tsc -p tsconfig.app.json --noEmit` — catch any strict-template regressions (ViewChild typing, `attr.aria-pressed` boolean coercion).
2. `npm run test:ci` — both new specs pass alongside the existing suite.
3. `npm start`, then in the browser:
   - Navigate to `/login`: verify masked password, 👁 icon, "Login" button, "Sign up" link.
   - Toggle the icon while focused in the password field: confirm focus and cursor stay at end.
   - Submit `a@b.co` / `secret123`: confirm `console.log('login', { … })` fires; URL does not change.
   - Submit empty / malformed / short: confirm nothing is logged and inline errors appear after the field is touched.
   - Click "Sign up": URL changes to `/signup`, signup form renders with "Signup" button and "Log in" link.
   - Visit `/nope`: redirects to `/`.
   - Press Enter in the password field with a valid form: exactly one `console.log` call.

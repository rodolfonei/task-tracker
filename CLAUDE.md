# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this project is

A deliberately small Angular 18 app built to practice unit and integration testing. There is no real backend — `TaskService` targets `/api/tasks` and every test mocks that boundary with `HttpClientTestingModule` / `HttpTestingController`. Smart vs. presentational component split is intentional: it is what makes the unit-vs-integration test distinction meaningful.

## Common commands

```bash
npm install
npm start         # ng serve, dev server
npm run build     # ng build (production by default)
npm test          # ng test — Karma watch mode, opens Chrome
npm run test:ci   # single-run, headless (ChromeHeadlessCI with --no-sandbox)
```

**Running a single test** — Karma's `--include` filter narrows by file path:
```bash
npx ng test --include=src/app/core/services/task.service.spec.ts --watch=false
npx ng test --include='**/task-list.component.integration.spec.ts' --watch=false
```

If headless Chrome fails to launch locally, point `CHROME_BIN` at Puppeteer's bundled Chromium (`npm i -D puppeteer`) or use a system Chrome.

## Architecture

### Bootstrap (`src/main.ts` + `src/app/app.config.ts`)
`bootstrapApplication(AppComponent, appConfig)` — no `NgModule`. `appConfig` wires `provideRouter(routes)` and `provideHttpClient(withInterceptors([errorInterceptor]))`.

### Routes (`src/app/app.routes.ts`)
- `''` → `TaskListComponent`
- `'new'` → `TaskFormComponent`, guarded by `authGuard`
- `'**'` → redirects to `''`

### `src/app/core/`
- **`services/task.service.ts`** — the only HTTP boundary. `getTasks` / `addTask` / `deleteTask` / `toggleDone` against `API_URL = '/api/tasks'`. All tests assert on these four methods.
- **`services/auth.service.ts`** — in-memory `loggedIn` flag, no real auth. Used by `authGuard`.
- **`guards/auth.guard.ts`** — functional `CanActivateFn` (uses `inject()`). Tested via `TestBed.runInInjectionContext`, not as a class.
- **`interceptors/error.interceptor.ts`** — functional `HttpInterceptorFn` that logs failed requests and rethrows. Tests exercise this through `HttpTestingController`.

### `src/app/features/`
- **`task-list/task-list.component.ts`** — the only **smart** component; owns `TaskService`. Owns `tasks`, `loading`, `error` state. Uses Angular 17+ control flow (`@if`, `@for`).
- **`task-list/task-item/task-item.component.ts`** — purely presentational: `@Input() task`, `@Output() toggle`, `@Output() delete`. Imports `PriorityPipe`. The unit spec tests this in isolation; the integration spec mounts it inside the real `TaskListComponent`.
- **`task-form/task-form.component.ts`** — reactive form with `Validators.required` + `noWhitespaceValidator()`. Submits via `TaskService.addTask` and navigates to `/` on success.

### `src/app/shared/`
- **`pipes/priority.pipe.ts`** — `Priority` (`1 | 2 | 3`) → label string. Standalone pipe. Spec is a pure unit test with no TestBed.
- **`validators/custom-validators.ts`** — `noWhitespaceValidator()` rejects whitespace-only titles that `Validators.required` accepts. Tested with a raw `FormControl`.

### Model (`src/app/models/task.model.ts`)
```ts
type Priority = 1 | 2 | 3;
interface Task { id: number; title: string; priority: Priority; done: boolean; }
```

## Testing conventions

- **Jasmine + Karma** (not Jest). Spies via `jasmine.createSpyObj`. `jasmine.SpyObj<T>` is the typed handle.
- **Pure units** — pipes, validators, guards, interceptors — do not need `TestBed` unless they `inject()` something. Functional guards use `TestBed.runInInjectionContext`.
- **HTTP tests** always call `httpMock.verify()` in `afterEach` to fail the test if any request went unasserted.
- **Component tests** — smart components get **two** specs: `*.spec.ts` mocks `TaskService` with `createSpyObj` (true unit); `*.integration.spec.ts` mounts the real `TaskItemComponent` child and only mocks HTTP (integration). Both live next to the source.
- **Reactive forms** — drive interactions through `component.form.get(...)`, assert `valid` / `errors` / `touched`, then call `submit()` and verify the spy.
- **Coverage** reporter is wired in `karma.conf.js` (run with `ng test --code-coverage`).

## TypeScript / Angular config worth knowing

- `strict: true` plus `noImplicitOverride`, `noPropertyAccessFromIndexSignature`, `noImplicitReturns`, `noFallthroughCasesInSwitch` (root `tsconfig.json`).
- Angular compiler: `strictInjectionParameters`, `strictInputAccessModifiers`, `strictTemplates` all on — required `@Input`s are enforced at compile time (see `TaskItemComponent.task!: Task`).
- `moduleResolution: "bundler"`, `target: "ES2022"`.
- Production budgets: initial bundle warn at 500kb / error at 1mb (`angular.json`).

## Where to start when adding a feature

The README's "Suggested exercises" lists concrete next steps (clear-completed, loading-spinner assertions, `@testing-library/angular` rewrite, Jest migration, coverage thresholds). Most new features will touch `TaskService` first (write the service spec with `HttpTestingController`), then the relevant feature component.

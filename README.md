# Task Tracker — Angular Testing Practice Project

A deliberately small Angular 18 (standalone components) app built to practice
unit and integration testing. There's no real backend — the app talks to
`/api/tasks`, and every test mocks that boundary with `HttpClientTestingModule`
/ `HttpTestingController`.

## Setup

```bash
npm install
npm test          # runs Karma in watch mode, opens Chrome
npm run test:ci    # single run, headless (good for CI)
```

If you don't have Chrome installed for headless runs, install
`puppeteer` (`npm i -D puppeteer`) and set `CHROME_BIN` to its bundled
Chromium path, or point `karma.conf.js` at `ChromeHeadless` with your
system Chrome.

## What's in here, and what each test teaches

| File | Pattern practiced |
|---|---|
| `shared/pipes/priority.pipe.spec.ts` | Pure unit test, no TestBed at all — the simplest starting point |
| `shared/validators/custom-validators.spec.ts` | Testing a `ValidatorFn` in isolation with `FormControl` |
| `core/services/task.service.spec.ts` | HTTP service testing with `HttpClientTestingModule` (GET/POST/DELETE/PATCH + error case) |
| `core/interceptors/error.interceptor.spec.ts` | Testing a functional `HttpInterceptorFn` |
| `core/guards/auth.guard.spec.ts` | Testing a functional `CanActivateFn` via `TestBed.runInInjectionContext` |
| `features/task-list/task-item/task-item.component.spec.ts` | Presentational component: `@Input`/`@Output`, DOM queries, event emission |
| `features/task-list/task-list.component.spec.ts` | Smart component with the service **mocked** (`jasmine.createSpyObj`) — true unit test |
| `features/task-list/task-list.component.integration.spec.ts` | Same component, but with the **real** child component and only HTTP mocked — integration test |
| `features/task-form/task-form.component.spec.ts` | Reactive forms: validity state, custom validator errors, submit behavior |
| `app.component.spec.ts` | Basic bootstrap/smoke test |

## Suggested exercises once it's running

1. **Break a test on purpose** — change `PriorityPipe` to return the wrong
   label and watch the pipe spec fail. Get comfortable reading Karma's
   failure output.
2. **Add a "clear completed" feature** — button that calls a new
   `TaskService` method to delete all done tasks. Write the service test
   first (TDD), then the component test.
3. **Add a loading spinner test** — assert the `Loading…` text is present
   before the mocked HTTP call is flushed, and gone after.
4. **Try `@testing-library/angular`** — rewrite `task-item.component.spec.ts`
   using `render()` and `screen.getByText(...)` instead of `By.css`, to feel
   the difference between implementation-detail queries and user-facing
   queries.
5. **Convert to Jest** — swap Karma/Jasmine for `jest` + `jest-preset-angular`
   and see what changes (spies become `jest.fn()`, `jasmine.createSpyObj`
   becomes manual mocks or `jest-mock-extended`).
6. **Add code coverage thresholds** — `karma.conf.js` already has the
   coverage reporter wired up; run `ng test --code-coverage` and set a
   minimum threshold in `angular.json`.

## Architecture notes

- Standalone components (no `NgModule`s) — this is the current Angular
  default, so tests import components directly instead of a test module.
- `TaskListComponent` is the only "smart" component (owns `TaskService`);
  `TaskItemComponent` is purely presentational. This split is what makes
  the unit-vs-integration distinction in the tests meaningful.
- The functional guard/interceptor style (`CanActivateFn`,
  `HttpInterceptorFn`) is the modern replacement for class-based
  guards/interceptors — worth knowing since older codebases (and some
  interview questions) still use the class-based versions.

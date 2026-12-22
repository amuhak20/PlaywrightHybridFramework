name: playwright
description: Write Playwright end-to-end tests following QA automation best practices. Use when creating, editing, or reviewing Playwright tests (TypeScript or JavaScript) for web applications.
---

# Playwright QA Automation

Write tests that verify what a user can see and do, and that fail only when the product is broken.

## 1. Follow QA automation best practices

- Each test checks one user journey or behavior and runs independently. Do not depend on test order or on state left by another test.
- Name tests after the user outcome, e.g. `test('shows an error when the password is too short')`.
- Use Arrange / Act / Assert. Keep setup in `beforeEach` or fixtures, not repeated in every test.
- Put reusable steps in page objects or helper functions, but keep assertions in the test body so the intent stays visible.
- Use fixtures and `storageState` for login instead of logging in through the UI in every test.
- Never use fixed sleeps (`waitForTimeout`). Wait for a condition instead.
- Keep test data explicit and unique per run when the app writes data.

## 2. Prefer user-facing locators

Locate elements the way a user finds them. In priority order:

1. `getByRole()`, with an accessible name: `page.getByRole('button', { name: 'Sign in' })`
2. `getByLabel()` for form fields: `page.getByLabel('Password')`
3. `getByText()` for static text, `getByPlaceholder()` when no label exists
4. `getByTestId()` only when no user-facing option works, and only if the app provides `data-testid`

Avoid XPath and CSS selectors. If you find yourself writing `div > span:nth-child(3)`, stop and either use a user-facing locator or ask the team to add an accessible label or test id.

Scope locators to a region when the page has repeated elements:

```ts
const form = page.getByRole('form', { name: 'Login' });
await form.getByLabel('Email').fill('user@example.com');
```

## 3. Check state before important actions

Playwright's actions auto-wait for visibility and enablement, but make the preconditions explicit for critical steps so failures are clear.

- Confirm an element is visible before interacting with it when the step matters to the flow.
- Confirm a control is enabled before clicking submit or continue.
- Handle loading states. Wait for the spinner, skeleton, or request to finish before asserting on content.

```ts
const submit = page.getByRole('button', { name: 'Submit order' });
await expect(submit).toBeVisible();
await expect(submit).toBeEnabled();
await submit.click();

// Wait for the loading indicator to go away before checking the result
await expect(page.getByRole('progressbar')).toBeHidden();
```

Prefer waiting on a specific network response over a generic loading check when the app makes a clear API call:

```ts
const saved = page.waitForResponse(r => r.url().includes('/api/orders') && r.ok());
await page.getByRole('button', { name: 'Save' }).click();
await saved;
```

## 4. Write meaningful assertions

Assert on the outcome a user cares about, not on implementation details.

Good assertions:
- The success message or confirmation is shown.
- The user lands on the expected page or URL.
- The error message appears next to the field that caused it.
- The item appears in the list with the correct value.
- The count or total is correct after an action.

Avoid:
- Asserting that an element exists and is visible right before an assertion that already checks it.
- Checking CSS classes, styles, or DOM structure unless the style itself is the requirement.
- Asserting on every field of a page when the test is about one behavior.
- Multiple unrelated assertions in one test.
- Snapshot assertions for dynamic content.

```ts
// Meaningful: checks the user outcome
await expect(page.getByRole('alert')).toHaveText('Password must be at least 8 characters');
await expect(page).toHaveURL(/\/login$/);

// Unnecessary: duplicates the action's own auto-wait and checks nothing the user cares about
await expect(page.locator('.btn')).toHaveClass(/btn/);
```

Use web-first assertions (`expect(locator).toBeVisible()`, `toHaveText`, `toHaveValue`, `toHaveURL`). They retry until the condition holds, so they do not need manual waits.

## Test template

```ts
import { test, expect } from '@playwright/test';

test.describe('Login', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test('shows an error for a password shorter than 8 characters', async ({ page }) => {
    await page.getByLabel('Email').fill('user@example.com');
    await page.getByLabel('Password').fill('short');

    const signIn = page.getByRole('button', { name: 'Sign in' });
    await expect(signIn).toBeEnabled();
    await signIn.click();

    await expect(page.getByRole('alert')).toHaveText('Password must be at least 8 characters');
    await expect(page).toHaveURL(/\/login$/);
  });
});
```

## Checklist before finishing a test

- [ ] Locators use `getByRole`, `getByLabel`, or another user-facing option
- [ ] No XPath, brittle CSS, or fixed sleeps
- [ ] Critical actions verify visibility and enablement
- [ ] Loading states are handled
- [ ] Assertions check user outcomes, with no redundant checks
- [ ] Test is independent and named after the behavior it verifies

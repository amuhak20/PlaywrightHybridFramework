name: playwright-api-testing
description: Design, implement, execute, and debug API tests using Playwright Test and APIRequestContext. Use when creating API automation, validating REST endpoints, handling authentication, testing CRUD workflows, checking response contracts, or integrating API tests into CI.
Playwright API Testing Skill
Purpose
Use this skill to build reliable, maintainable API automation with Playwright Test (`@playwright/test`) and its `APIRequestContext` API. Prefer Playwright's built-in request fixtures and assertions unless the project has an established alternative.
When to use
Create or maintain REST API tests in a Playwright project.
Validate HTTP status codes, headers, response bodies, and JSON contracts.
Test authentication, authorization, CRUD operations, and negative scenarios.
Chain API calls and verify data persistence.
Prepare API tests for local execution and CI pipelines.
Diagnose flaky tests, unexpected responses, and environment/configuration issues.
Project setup
Install Playwright Test if it is not already present:
```bash
npm init playwright@latest
# or
npm install -D @playwright/test
npx playwright install
```
A typical structure:
```text
project/
├── playwright.config.ts
├── tests/
│   └── api/
│       ├── health.spec.ts
│       ├── users.spec.ts
│       └── auth.spec.ts
├── fixtures/
│   └── api.fixture.ts
├── helpers/
│   └── api-client.ts
└── .env
```
Keep secrets out of source control. Use environment variables or your CI secret store.
Configuration
Set a base URL and sensible defaults in `playwright.config.ts`:
```ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? 'list' : 'html',
  use: {
    baseURL: process.env.API_BASE_URL ?? 'https://api.example.com',
    extraHTTPHeaders: {
      Accept: 'application/json',
    },
    ignoreHTTPSErrors: false,
  },
});
```
Do not disable TLS verification in normal environments. If a test environment uses a private certificate, fix the trust configuration where possible.
Core API testing pattern
Use the built-in `request` fixture. It is isolated per test and automatically managed by Playwright.
```ts
import { test, expect } from '@playwright/test';

test('GET /health returns healthy status', async ({ request }) => {
  const response = await request.get('/health');

  expect(response.status()).toBe(200);
  expect(response.ok()).toBeTruthy();

  const body = await response.json();
  expect(body.status).toBe('UP');
});
```
HTTP methods
```ts
// GET
const getResponse = await request.get('/users/123');

// POST
const postResponse = await request.post('/users', {
  data: { name: 'Alex', email: 'alex@example.com' },
});

// PUT
const putResponse = await request.put('/users/123', {
  data: { name: 'Alex Updated', email: 'alex@example.com' },
});

// PATCH
const patchResponse = await request.patch('/users/123', {
  data: { name: 'Alex Patched' },
});

// DELETE
const deleteResponse = await request.delete('/users/123');
```
Use `data` for JSON request bodies. Playwright serializes objects as JSON and sets the content type accordingly. For query parameters, use `params`:
```ts
const response = await request.get('/users', {
  params: { page: 1, limit: 20, active: true },
});
```
Assertions
Validate more than the status code. Check the response contract and important business rules.
```ts
test('creates a user', async ({ request }) => {
  const payload = {
    name: 'Alex',
    email: `alex-${Date.now()}@example.com`,
  };

  const response = await request.post('/users', { data: payload });

  expect(response.status()).toBe(201);
  expect(response.headers()['content-type']).toContain('application/json');

  const body = await response.json();
  expect(body).toMatchObject({
    name: payload.name,
    email: payload.email,
  });
  expect(body.id).toBeTruthy();
});
```
Useful checks:
Status: `response.status()`, `response.ok()`.
Headers: `response.headers()` or `response.headersArray()`.
Body: `await response.json()`, `await response.text()`, `await response.body()`.
Timing: `response.status()` and optional elapsed-time measurement around the request.
Contract: required fields, types, allowed values, nullability, and nested structures.
Avoid asserting volatile fields such as timestamps, generated IDs, or ordering unless they are part of the requirement.
Authentication and authorization
Bearer token per request
```ts
const response = await request.get('/profile', {
  headers: {
    Authorization: `Bearer ${process.env.API_TOKEN}`,
  },
});
```
Reusable authenticated API context
Use `playwright.request.newContext()` when you need a dedicated context with shared authentication or headers. Dispose it after use.
```ts
import { test, expect, request as playwrightRequest } from '@playwright/test';

test('gets the authenticated profile', async () => {
  const api = await playwrightRequest.newContext({
    baseURL: process.env.API_BASE_URL,
    extraHTTPHeaders: {
      Authorization: `Bearer ${process.env.API_TOKEN}`,
      Accept: 'application/json',
    },
  });

  try {
    const response = await api.get('/profile');
    expect(response.status()).toBe(200);
  } finally {
    await api.dispose();
  }
});
```
For login-based authentication, call the login endpoint, extract the token, and pass it in subsequent requests. Never print tokens or credentials in logs.
Test authorization separately:
Valid token can access an allowed resource.
Missing token is rejected.
Invalid or expired token is rejected.
A user cannot access another user's protected data.
A role without permission receives the expected `401` or `403`, according to the API contract.
CRUD workflow example
Keep test data unique and clean up resources created by the test. Do not depend on execution order between tests.
```ts
import { test, expect } from '@playwright/test';

test('user CRUD lifecycle', async ({ request }) => {
  const email = `api-test-${Date.now()}@example.com`;

  // Create
  const createResponse = await request.post('/users', {
    data: { name: 'API Test User', email },
  });
  expect(createResponse.status()).toBe(201);

  const created = await createResponse.json();
  expect(created.id).toBeTruthy();

  try {
    // Read
    const getResponse = await request.get(`/users/${created.id}`);
    expect(getResponse.status()).toBe(200);
    expect((await getResponse.json()).email).toBe(email);

    // Update
    const updateResponse = await request.patch(`/users/${created.id}`, {
      data: { name: 'Updated API Test User' },
    });
    expect(updateResponse.status()).toBe(200);
    expect((await updateResponse.json()).name).toBe('Updated API Test User');
  } finally {
    // Cleanup
    const cleanupResponse = await request.delete(`/users/${created.id}`);
    expect([200, 204, 404]).toContain(cleanupResponse.status());
  }
});
```
Adapt cleanup expectations to the actual API contract. If the service supports test-data reset or dedicated test tenants, prefer those mechanisms.
Negative and boundary testing
Cover meaningful failure cases, not just happy paths:
Missing required fields.
Invalid data types and formats.
Malformed JSON (where the client/API setup permits testing it).
Unknown resource IDs.
Duplicate records or unique-key conflicts.
Invalid query parameters and pagination boundaries.
Missing, invalid, expired, or insufficient-permission credentials.
Unsupported HTTP methods and content types.
Rate limiting and documented throttling behavior.
Example:
```ts
test('rejects a user without an email', async ({ request }) => {
  const response = await request.post('/users', {
    data: { name: 'No Email User' },
  });

  expect(response.status()).toBe(400);

  const body = await response.json();
  expect(body).toHaveProperty('message');
});
```
Assert the API's documented error structure. Do not assume every API uses the same status code or error format.
Response schema validation
For lightweight checks, use `toMatchObject`, `toHaveProperty`, and explicit type assertions.
```ts
const body = await response.json();

expect(body).toEqual(expect.objectContaining({
  id: expect.any(String),
  name: expect.any(String),
  active: expect.any(Boolean),
}));
```
For larger contracts, use a schema library such as Zod if it is already approved by the project:
```ts
import { z } from 'zod';

const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  active: z.boolean(),
});

const body = await response.json();
expect(() => UserSchema.parse(body)).not.toThrow();
```
Do not add a dependency solely for one trivial assertion.
Reusable API client
When multiple specs share endpoint logic, encapsulate it in a small client. Keep assertions in tests where practical.
```ts
import type { APIRequestContext, APIResponse } from '@playwright/test';

export class UsersApi {
  constructor(private readonly api: APIRequestContext) {}

  getUser(id: string): Promise<APIResponse> {
    return this.api.get(`/users/${id}`);
  }

  createUser(payload: { name: string; email: string }): Promise<APIResponse> {
    return this.api.post('/users', { data: payload });
  }

  deleteUser(id: string): Promise<APIResponse> {
    return this.api.delete(`/users/${id}`);
  }
}
```
Avoid building an oversized abstraction that hides HTTP details or makes debugging difficult.
Test isolation and reliability
Make each test independent; do not rely on test execution order.
Use unique test data to avoid collisions in parallel runs.
Clean up created data with `try/finally` or project fixtures.
Use `baseURL`, `params`, and `extraHTTPHeaders` rather than repeating configuration.
Prefer deterministic test environments and controlled test data.
Do not add arbitrary sleeps (`waitForTimeout`) to API tests.
Set explicit timeouts only when justified by service behavior.
Retry only transient failures; retries must not conceal product defects.
Avoid tests that depend on production data or mutate production systems.
Do not log secrets, personal data, or full sensitive response bodies.
Debugging
When a test fails:
Identify the failing endpoint, method, environment, and test data.
Inspect status, response headers, and a safe/redacted response body.
Check the request payload, query parameters, and authentication.
Verify environment configuration and service availability.
Reproduce with a minimal test or approved API client.
Decide whether the issue is a product defect, test defect, or environment issue.
Run with useful diagnostics:
```bash
npx playwright test tests/api
npx playwright test tests/api/users.spec.ts --headed
npx playwright test tests/api/users.spec.ts --debug
npx playwright show-report
```
API tests normally do not need a browser UI, so `--headed` is usually unnecessary.
CI execution
Use environment variables for environment-specific configuration and secrets. A typical CI command is:
```bash
npx playwright test tests/api
```
Publish the Playwright report and test artifacts according to the organization's data-retention and security policies. Keep CI credentials in the platform's secret manager.
Definition of done
An API test change is ready when:
The test covers the stated acceptance criteria and important negative cases.
Assertions verify status, relevant headers, response body, and business rules.
Test data is isolated and cleaned up.
No secrets or sensitive data are committed or logged.
Tests pass locally against the intended environment.
The suite is stable under parallel execution.
The test names clearly describe behavior and expected outcomes.
Agent operating instructions
When asked to create or modify API tests:
Inspect the existing project structure, `package.json`, Playwright configuration, fixtures, and naming conventions before changing files.
Reuse existing utilities and dependencies; do not introduce a new framework unnecessarily.
Confirm the API base URL, authentication approach, endpoint contract, and test-data strategy from project configuration or supplied specifications. Do not invent endpoint behavior.
Implement tests using TypeScript and Playwright Test unless the repository uses JavaScript.
Include positive, negative, boundary, and authorization cases relevant to the requirement.
Make tests independent and safe for parallel execution.
Run the narrowest relevant test command first, then the broader API suite when feasible.
Report files changed, commands executed, pass/fail results, and any assumptions or blocked checks.
Never call destructive endpoints against production. Confirm the target environment is safe before running tests that create, update, or delete data.
References
Playwright API testing: https://playwright.dev/docs/api-testing
APIRequestContext: https://playwright.dev/docs/api/class-apirequestcontext
Playwright Test fixtures: https://playwright.dev/docs/test-fixtures
Playwright assertions: https://playwright.dev/docs/test-assertions
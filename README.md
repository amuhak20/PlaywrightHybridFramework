# Playwright API and UI Testing

This project contains Playwright API and UI automation tests.

## Prerequisites

- Node.js
- npm

## Installation

```powershell
npm install
npx playwright install
```

## Test Structure

```text
tests/
  api/                         API test specifications
  ui/                          UI test specifications
pages/
  ui/                          OpenWeather page object models
helpers/
  api-helper.ts                Reusable API request methods
test-data/
  weather-cities.ts            Data-driven UI test data
```

## Running Tests

Run all tests:

```powershell
npx playwright test
```

Run API tests:

```powershell
npx playwright test --project=api
```

Run UI tests:

```powershell
npx playwright test --project=ui
```

Run a specific test file:

```powershell
npx playwright test tests/api/post-comments.spec.ts
npx playwright test tests/ui/open-weather.spec.ts --project=ui
```

## API Test Coverage

- Gets posts limited to 10
- Selects a random post
- Gets comments for the selected post
- Validates comment count, comment IDs, and post IDs

## UI Test Coverage

- Opens the OpenWeather page
- Searches for Dubai
- Validates inline search results
- Opens the Dubai forecast
- Validates an evening temperature two days later

City search data is maintained in `test-data/weather-cities.ts`.

## Reports

After a test run, view the HTML report with:

```powershell
npx playwright show-report
```

import type { Locator, Page } from '@playwright/test';

export class OpenWeatherSearchResultsPage {
  readonly resultLinks: Locator;

  constructor(private readonly page: Page) {
    this.resultLinks = page.getByRole('button', { name: /Dubai/i });
  }

  async waitForResultsPage(): Promise<void> {
    await this.resultLinks.first().waitFor({ state: 'visible' });
  }

  async openFirstMatchingResult(city: string, country: string): Promise<void> {
    const cityResult = this.page.getByRole('button', {
      name: new RegExp(`^${city},\\s*${city}\\s`, 'i'),
    });

    if (await cityResult.first().isVisible()) {
      await cityResult.first().click();
      return;
    }

    const genericCityResult = this.page.getByRole('link', {
      name: new RegExp(city, 'i'),
    });
    await genericCityResult.first().click();
  }
}

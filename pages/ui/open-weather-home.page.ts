import type { Locator, Page } from '@playwright/test';

export class OpenWeatherHomePage {
  readonly searchInput: Locator;
  readonly searchButton: Locator;

  constructor(private readonly page: Page) {
    this.searchInput = page.getByRole('textbox', { name: 'Search City' });
    this.searchButton = page.getByRole('button', { name: /search/i });
  }

  async open(): Promise<void> {
    await this.page.goto('/');
  }

  async searchCity(city: string): Promise<void> {
    await this.searchInput.waitFor({ state: 'visible' });
    await this.searchInput.fill(city);

    if (await this.searchButton.isVisible()) {
      await this.searchButton.click();
      return;
    }

    await this.searchInput.press('Enter');
  }
}

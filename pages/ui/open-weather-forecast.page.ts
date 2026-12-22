import type { Locator, Page } from '@playwright/test';

export class OpenWeatherForecastPage {
  readonly locationHeading: Locator;
  readonly temperatureText: Locator;
  readonly eveningTimeText: Locator;

  constructor(private readonly page: Page) {
    this.locationHeading = page.getByText(/Dubai/i);
    this.temperatureText = page.getByText(/-?\d+(?:\.\d+)?\s*[°]?[CF]/);
    this.eveningTimeText = page.getByText(/(?:20|21|22|23):(?:00|15|30|45)/);
  }

  getTargetDateText(): string {
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 2);

    return targetDate.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  }

  async waitForForecast(): Promise<void> {
    await this.locationHeading.first().waitFor({ state: 'visible' });
    await this.page.getByRole('button', { name: /^Today\b/i }).waitFor({ state: 'visible' });
  }

  async hasEveningTemperatureTwoDaysLater(): Promise<boolean> {
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 2);

    const targetDayName = targetDate.toLocaleDateString('en-US', { weekday: 'short' });
    const targetDayButton = this.page.getByRole('button', {
      name: new RegExp(`^${targetDayName}\\b`, 'i'),
    });

    await targetDayButton.click();

    const eveningTime = this.page.getByText(/^(?:20|21|22|23):(?:00|15|30|45)$/)
      .or(this.page.getByText(/^(?:8|9|10|11)\s*p\.m$/i));

    if (!await eveningTime.first().isVisible()) {
      return false;
    }

    const temperature = eveningTime.first().locator('..').getByText(/^-?\d+°$/);
    return await temperature.first().isVisible();
  }
}

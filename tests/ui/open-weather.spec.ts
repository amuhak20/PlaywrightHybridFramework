import { test, expect } from '@playwright/test';
import { weatherCities } from '../../test-data/weather-cities';
import { OpenWeatherHomePage } from '../../pages/ui/open-weather-home.page';
import { OpenWeatherSearchResultsPage } from '../../pages/ui/open-weather-search-results.page';
import { OpenWeatherForecastPage } from '../../pages/ui/open-weather-forecast.page';

test.describe('OpenWeather city search', () => {
  for (const cityData of weatherCities) {
    test(`navigates to the OpenWeather home page for ${cityData.city}, ${cityData.country}`, async ({ page }) => {
      const homePage = new OpenWeatherHomePage(page);

      await homePage.open();

      await expect(page).toHaveURL(/openweathermap\.org\/?$/);
    });

    test(`searches for ${cityData.city} in the Search city field`, async ({ page }) => {
      const homePage = new OpenWeatherHomePage(page);

      await homePage.open();
      await homePage.searchCity(cityData.searchText);

      await expect(homePage.searchInput).toHaveValue(cityData.searchText);
    });

    test(`redirects to results after searching for ${cityData.city}`, async ({ page }) => {
      const homePage = new OpenWeatherHomePage(page);
      const resultsPage = new OpenWeatherSearchResultsPage(page);

      await homePage.open();
      await homePage.searchCity(cityData.searchText);
      await resultsPage.waitForResultsPage();

      await expect(resultsPage.resultLinks.first()).toBeVisible();
    });

    test(`shows an evening temperature two days later for ${cityData.city}, ${cityData.country}`, async ({ page }) => {
      const homePage = new OpenWeatherHomePage(page);
      const resultsPage = new OpenWeatherSearchResultsPage(page);
      const forecastPage = new OpenWeatherForecastPage(page);

      await homePage.open();
      await homePage.searchCity(cityData.searchText);
      await resultsPage.waitForResultsPage();

      await resultsPage.openFirstMatchingResult(cityData.city, cityData.country);
      await forecastPage.waitForForecast();

      expect(await forecastPage.hasEveningTemperatureTwoDaysLater()).toBeTruthy();
    });
  }
});

import { type Locator, type Page } from '@playwright/test';

export class ApplicationsSection {
  readonly marketplaceTab: Locator;
  readonly installedTab: Locator;
  readonly searchApplicationField: Locator;
  readonly filterButton: Locator;

  constructor(public readonly page: Page) {
    this.marketplaceTab = page.getByTestId('tab-marketplace');
    this.installedTab = page.getByTestId('tab-installed');
    this.searchApplicationField = page.getByRole('textbox', {
      name: 'Search an application',
      exact: true,
    });
    this.filterButton = page.getByRole('button', {
      name: 'Filter applications',
      exact: true,
    });
  }

  getApplicationLink(applicationName: string) {
    return this.page
      .getByRole('link')
      .filter({ hasText: applicationName })
      .first();
  }
}

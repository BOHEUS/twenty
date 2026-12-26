import { type Locator, type Page } from '@playwright/test';

export class LayoutSection {
  readonly customizeButton: Locator;
  readonly overviewHeading: Locator;

  constructor(public readonly page: Page) {
    this.customizeButton = page.getByRole('button', {
      name: 'Customize',
      exact: true,
    });
    this.overviewHeading = page.getByRole('heading', {
      name: 'Overview',
      exact: true,
    });
  }
}

import { type Locator, type Page } from '@playwright/test';

export class ApprovedAccessDomainSection {
  readonly domainField: Locator;
  readonly verificationEmailField: Locator;

  constructor(public readonly page: Page) {
    this.domainField = page.getByRole('textbox', {
      name: 'yourdomain.com',
      exact: true,
    });
    this.verificationEmailField = page.getByRole('textbox').nth(1);
  }
}

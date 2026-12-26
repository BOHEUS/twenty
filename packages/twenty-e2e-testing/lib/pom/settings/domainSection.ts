import { type Locator, type Page } from '@playwright/test';

export class DomainSection {
  readonly subdomainField: Locator;
  readonly customDomainField: Locator;

  constructor(public readonly page: Page) {
    this.subdomainField = page.getByRole('textbox');
    this.customDomainField = page.getByRole('textbox', {
      name: 'crm.yourdomain.com',
      exact: true,
    });
  }
}

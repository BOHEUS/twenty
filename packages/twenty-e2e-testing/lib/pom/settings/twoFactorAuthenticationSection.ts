import { type Locator, type Page } from '@playwright/test';

export class TwoFactorAuthenticationSection {
  readonly setupKeyButton: Locator;
  readonly codeField: Locator;

  constructor(public readonly page: Page) {
    this.setupKeyButton = page.getByRole('button', {
      name: 'setup key',
      exact: true,
    });
    this.codeField = page.getByRole('textbox');
  }
}

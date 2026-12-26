import { type Locator, type Page } from '@playwright/test';

export class SecuritySection {
  readonly addSsoIdentityProviderLink: Locator;
  readonly passwordSwitch: Locator;
  readonly inviteByLinkSwitch: Locator;
  readonly twoFactorAuthenticationSwitch: Locator;
  readonly editableProfileFieldsSelect: Locator;
  readonly softDeletedRecordsErasureField: Locator;

  constructor(public readonly page: Page) {
    this.addSsoIdentityProviderLink = page.getByRole('link', {
      name: 'Add SSO Identity Provider',
      exact: true,
    });
    this.passwordSwitch = page.getByRole('switch', {
      name: 'Password',
      exact: true,
    });
    this.inviteByLinkSwitch = page.getByRole('switch', {
      name: 'Invite by Link',
      exact: true,
    });
    this.twoFactorAuthenticationSwitch = page.getByRole('switch', {
      name: 'Two Factor Authentication',
      exact: true,
    });
    this.editableProfileFieldsSelect = page.getByRole('button', {
      name: 'Editable Profile Fields',
      exact: true,
    });
    this.softDeletedRecordsErasureField = page.getByRole('textbox', {
      name: 'Erasure of soft-deleted records',
      exact: true,
    });
  }
}

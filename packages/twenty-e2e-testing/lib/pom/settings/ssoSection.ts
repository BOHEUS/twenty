import { type Locator, type Page } from '@playwright/test';

export class SsoSection {
  readonly nameField: Locator;
  readonly oidcRadio: Locator;
  readonly samlRadio: Locator;
  readonly authorizedUriField: Locator;
  readonly redirectionUriField: Locator;
  readonly clientIdField: Locator;
  readonly clientSecretField: Locator;
  readonly issuerUriField: Locator;

  constructor(public readonly page: Page) {
    this.nameField = page.getByRole('textbox', { name: 'Name', exact: true });
    this.oidcRadio = page.getByRole('radio', { name: 'OIDC', exact: true });
    this.samlRadio = page.getByRole('radio', { name: 'SAML', exact: true });
    this.authorizedUriField = page.getByRole('textbox', {
      name: 'Authorized URI',
      exact: true,
    });
    this.redirectionUriField = page.getByRole('textbox', {
      name: 'Redirection URI',
      exact: true,
    });
    this.clientIdField = page.getByRole('textbox', {
      name: 'Client ID',
      exact: true,
    });
    this.clientSecretField = page.getByRole('textbox', {
      name: 'Client Secret',
      exact: true,
    });
    this.issuerUriField = page.getByRole('textbox', {
      name: 'Issuer URI',
      exact: true,
    });
  }
}

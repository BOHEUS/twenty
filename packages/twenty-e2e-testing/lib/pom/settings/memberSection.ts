import { type Locator, type Page } from '@playwright/test';

export class MemberSection {
  readonly infosTab: Locator;
  readonly permissionsTab: Locator;
  readonly firstNameField: Locator;
  readonly lastNameField: Locator;
  readonly impersonateButton: Locator;
  readonly deleteAccountButton: Locator;

  constructor(public readonly page: Page) {
    this.infosTab = page.getByTestId('tab-infos');
    this.permissionsTab = page.getByTestId('tab-permissions');
    this.firstNameField = page.getByRole('textbox', {
      name: 'First Name',
      exact: true,
    });
    this.lastNameField = page.getByRole('textbox', {
      name: 'Last name',
      exact: true,
    });
    this.impersonateButton = page.getByRole('button', {
      name: 'Impersonate',
      exact: true,
    });
    this.deleteAccountButton = page.getByRole('button', {
      name: 'Delete account',
      exact: true,
    });
  }
}

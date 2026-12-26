import { Locator, Page } from '@playwright/test';

export class ProfileSection {
  readonly firstNameField: Locator;
  readonly lastNameField: Locator;
  readonly emailField: Locator;
  readonly passwordLinkButton: Locator;
  readonly deleteAccountButton: Locator;
  readonly twoFactorAuthenticationLink: Locator;
  readonly logOutOtherDevicesButton: Locator;
  readonly leaveWorkspaceButton: Locator;

  constructor(public readonly page: Page) {
    this.page = page;
    this.firstNameField = page.getByPlaceholder('Tim');
    this.lastNameField = page.getByPlaceholder('Cook');
    this.emailField = page.getByRole('textbox').nth(2);
    this.passwordLinkButton = page.getByRole('button', {
      name: /Change Password|Set Password/,
    });
    this.deleteAccountButton = page.getByRole('button', {
      name: 'Delete account',
    });
    this.twoFactorAuthenticationLink = page.getByRole('link', {
      name: /^Authenticator App/,
    });
    this.logOutOtherDevicesButton = page.getByRole('button', {
      name: 'Log out all other devices',
      exact: true,
    });
    this.leaveWorkspaceButton = page.getByRole('button', {
      name: 'Leave workspace',
      exact: true,
    });
  }

  async changeFirstName(firstName: string) {
    await this.firstNameField.clear();
    await this.firstNameField.fill(firstName);
  }

  async changeLastName(lastName: string) {
    await this.lastNameField.clear();
    await this.lastNameField.fill(lastName);
  }

  async getEmail() {
    return this.emailField.inputValue();
  }

  async sendPasswordSetOrChangeEmail() {
    await this.passwordLinkButton.click();
  }

  async deleteAccount() {
    await this.deleteAccountButton.click();
  }
}

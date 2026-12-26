import { Locator, Page } from '@playwright/test';

export class MembersSection {
  readonly inviteTab: Locator;
  readonly inviteMembersField: Locator;
  readonly inviteMembersButton: Locator;
  readonly inviteLinkButton: Locator;
  readonly teamTab: Locator;
  readonly rolesTab: Locator;
  readonly searchMemberField: Locator;
  readonly defaultRoleSelect: Locator;
  readonly addApprovedAccessDomainLink: Locator;

  constructor(public readonly page: Page) {
    this.page = page;
    this.inviteTab = page.getByTestId('tab-invite');
    this.inviteMembersField = page.getByPlaceholder(
      'tim@apple.com, jony.ive@apple',
    );
    this.inviteMembersButton = page.getByRole('button', {
      name: 'Invite',
      exact: true,
    });
    this.inviteLinkButton = page.getByRole('button', { name: 'Copy link' });
    this.teamTab = page.getByTestId('tab-team');
    this.rolesTab = page.getByTestId('tab-roles');
    this.searchMemberField = page.getByRole('textbox', {
      name: 'Search by name, email or role...',
      exact: true,
    });
    this.defaultRoleSelect = page.getByRole('button', {
      name: 'Default role',
      exact: true,
    });
    this.addApprovedAccessDomainLink = page.getByRole('link', {
      name: 'Add Approved Access Domain',
      exact: true,
    });
  }

  async goToInviteTab() {
    await this.inviteTab.click();
  }

  async copyInviteLink() {
    await this.goToInviteTab();
    await this.inviteLinkButton.click();
  }

  async sendInviteEmail(email: string) {
    await this.goToInviteTab();
    await this.inviteMembersField.click();
    await this.inviteMembersField.fill(email);
    await this.inviteMembersButton.click();
  }

  async deleteInviteEmail(email: string) {
    await this.getInvitationRow(email)
      .getByRole('button', { name: 'Remove invitation', exact: true })
      .click();
  }

  async refreshInviteEmail(email: string) {
    await this.getInvitationRow(email)
      .getByRole('button', { name: 'Resend invitation', exact: true })
      .click();
  }

  getMember(email: string) {
    return this.page.getByText(email, { exact: true });
  }

  private getInvitationRow(email: string) {
    return this.page
      .locator('div')
      .filter({ has: this.page.getByText(email, { exact: true }) })
      .filter({
        has: this.page.getByRole('button', {
          name: 'Remove invitation',
          exact: true,
        }),
      })
      .last();
  }
}

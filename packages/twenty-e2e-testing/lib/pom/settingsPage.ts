import { type Locator, type Page } from '@playwright/test';

export class SettingsPage {
  readonly closeSettingsButton: Locator;
  readonly profileLink: Locator;
  readonly experienceLink: Locator;
  readonly appsPreferencesLink: Locator;
  readonly generalLink: Locator;
  readonly dataModelLink: Locator;
  readonly layoutLink: Locator;
  readonly membersLink: Locator;
  readonly developersLink: Locator;
  readonly appsLink: Locator;
  readonly aiLink: Locator;
  readonly communicationLink: Locator;
  readonly adminPanelLink: Locator;
  readonly communityLink: Locator;
  readonly documentationButton: Locator;
  readonly logoutButton: Locator;
  readonly breadcrumb: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;

  constructor(public readonly page: Page) {
    this.closeSettingsButton = page.getByRole('button', {
      name: 'Close settings',
      exact: true,
    });
    this.profileLink = page
      .getByRole('link', { name: 'Profile', exact: true })
      .first();
    this.experienceLink = page
      .getByRole('link', { name: 'Experience', exact: true })
      .first();
    this.appsPreferencesLink = page
      .getByRole('link', { name: 'Apps preferences', exact: true })
      .first();
    this.generalLink = page
      .getByRole('link', { name: 'General', exact: true })
      .first();
    this.dataModelLink = page
      .getByRole('link', { name: 'Data model', exact: true })
      .first();
    this.layoutLink = page
      .getByRole('link', { name: 'Layout', exact: true })
      .first();
    this.membersLink = page
      .getByRole('link', { name: 'Members', exact: true })
      .first();
    this.developersLink = page
      .getByRole('link', { name: 'Developers', exact: true })
      .first();
    this.appsLink = page
      .getByRole('link', { name: 'Apps', exact: true })
      .first();
    this.aiLink = page.getByRole('link', { name: 'AI', exact: true }).first();
    this.communicationLink = page
      .getByRole('link', { name: 'Communication', exact: true })
      .first();
    this.adminPanelLink = page
      .getByRole('link', { name: 'Admin Panel', exact: true })
      .first();
    this.communityLink = page
      .getByRole('link', { name: 'Community', exact: true })
      .first();
    this.documentationButton = page.getByRole('button', {
      name: 'Documentation',
      exact: true,
    });
    this.logoutButton = page.getByRole('button', {
      name: 'Logout',
      exact: true,
    });
    this.breadcrumb = page.getByRole('navigation', {
      name: 'Breadcrumb',
      exact: true,
    });
    this.saveButton = page.getByRole('button', { name: 'Save', exact: true });
    this.cancelButton = page.getByRole('button', {
      name: 'Cancel',
      exact: true,
    });
  }

  async leaveSettingsPage() {
    await this.closeSettingsButton.click();
  }

  async goToProfileSection() {
    await this.profileLink.click();
  }

  async goToExperienceSection() {
    await this.experienceLink.click();
  }

  async goToAppsPreferencesSection() {
    await this.appsPreferencesLink.click();
  }

  async goToGeneralSection() {
    await this.generalLink.click();
  }

  async goToDataModelSection() {
    await this.dataModelLink.click();
  }

  async goToLayoutSection() {
    await this.layoutLink.click();
  }

  async goToMembersSection() {
    await this.membersLink.click();
  }

  async goToDevelopersSection() {
    await this.developersLink.click();
  }

  async goToAppsSection() {
    await this.appsLink.click();
  }

  async goToAiSection() {
    await this.aiLink.click();
  }

  async goToCommunicationSection() {
    await this.communicationLink.click();
  }

  async goToAdminPanelSection() {
    await this.adminPanelLink.click();
  }

  async goToCommunitySection() {
    await this.communityLink.click();
  }

  async logout() {
    await this.logoutButton.click();
  }
}

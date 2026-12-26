import { type Locator, type Page } from '@playwright/test';

export class GeneralSection {
  readonly generalTab: Locator;
  readonly securityTab: Locator;
  readonly privacyTab: Locator;
  readonly removePictureButton: Locator;
  readonly workspaceNameField: Locator;
  readonly accentColorSelect: Locator;
  readonly scaleSelect: Locator;
  readonly subdomainLink: Locator;
  readonly deleteWorkspaceButton: Locator;
  readonly supportTeamAccessSwitch: Locator;

  constructor(public readonly page: Page) {
    this.generalTab = page.getByTestId('tab-general');
    this.securityTab = page.getByTestId('tab-security');
    this.privacyTab = page.getByTestId('tab-privacy');
    this.removePictureButton = page.getByRole('button', {
      name: 'Remove',
      exact: true,
    });
    this.workspaceNameField = page.getByRole('textbox', {
      name: 'Name',
      exact: true,
    });
    this.accentColorSelect = page.getByRole('button', {
      name: /^Accent color/,
    });
    this.scaleSelect = page.getByRole('button', { name: /^Scale/ });
    this.subdomainLink = page.getByRole('link', {
      name: 'Subdomain',
      exact: true,
    });
    this.deleteWorkspaceButton = page.getByRole('button', {
      name: 'Delete workspace',
      exact: true,
    });
    this.supportTeamAccessSwitch = page.getByRole('switch', {
      name: 'Allow Support Team Access',
      exact: true,
    });
  }
}

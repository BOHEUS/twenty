import { type Locator, type Page } from '@playwright/test';

export class AgentPage {
  readonly nameHeading: Locator;
  readonly testAgentButton: Locator;
  readonly deleteButton: Locator;
  readonly changeAvatarButton: Locator;
  readonly overviewTab: Locator;
  readonly settingsTab: Locator;
  readonly turnsTab: Locator;

  constructor(public readonly page: Page) {
    this.nameHeading = page.getByRole('heading', { level: 3 });
    this.testAgentButton = page.getByRole('button', {
      name: 'Test Agent',
      exact: true,
    });
    this.deleteButton = page.getByRole('button', {
      name: 'Delete',
      exact: true,
    });
    this.changeAvatarButton = page.getByRole('button', {
      name: 'Change avatar',
      exact: true,
    });
    this.overviewTab = page.getByTestId('tab-overview');
    this.settingsTab = page.getByTestId('tab-settings');
    this.turnsTab = page.getByTestId('tab-turns');
  }
}

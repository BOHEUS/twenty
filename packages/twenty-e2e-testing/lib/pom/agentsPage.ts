import { type Locator, type Page } from '@playwright/test';

export class AgentsPage {
  readonly createAgentButton: Locator;
  readonly newAgentRowButton: Locator;
  readonly filterButton: Locator;
  readonly selectAllCheckbox: Locator;
  readonly rowCheckboxes: Locator;
  readonly commandMenuButton: Locator;

  constructor(public readonly page: Page) {
    this.createAgentButton = page.getByRole('button', {
      name: 'Create Agent',
      exact: true,
    });
    this.newAgentRowButton = page.getByRole('button', {
      name: 'New Agent',
      exact: true,
    });
    this.filterButton = page.getByRole('button', {
      name: 'Filter',
      exact: true,
    });
    this.selectAllCheckbox = page.getByRole('checkbox', {
      name: 'Select all loaded rows',
      exact: true,
    });
    this.rowCheckboxes = page.getByRole('checkbox', {
      name: 'Select row',
      exact: true,
    });
    this.commandMenuButton = page.getByRole('button', {
      name: 'Command Menu',
      exact: true,
    });
  }

  getAgentLink(agentName: string) {
    return this.page.getByRole('link').filter({ hasText: agentName });
  }
}

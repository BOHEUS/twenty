import { type Locator, type Page } from '@playwright/test';

export class WorkflowsPage {
  readonly createWorkflowButton: Locator;
  readonly newWorkflowRowButton: Locator;
  readonly filterButton: Locator;
  readonly selectAllCheckbox: Locator;
  readonly rowCheckboxes: Locator;
  readonly commandMenuButton: Locator;

  constructor(public readonly page: Page) {
    this.createWorkflowButton = page.getByRole('button', {
      name: 'Create Workflow',
      exact: true,
    });
    this.newWorkflowRowButton = page.getByRole('button', {
      name: 'New Workflow',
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

  getWorkflowLink(workflowName: string) {
    return this.page.getByRole('link').filter({ hasText: workflowName });
  }
}

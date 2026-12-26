import { type Locator, type Page } from '@playwright/test';

export class DashboardPage {
  readonly title: Locator;
  readonly editButton: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;
  readonly newTabButton: Locator;
  readonly activeTabPanel: Locator;

  constructor(public readonly page: Page) {
    this.title = page.getByTestId('top-bar-title');
    this.editButton = page.getByRole('button', {
      name: 'Edit Dashboard',
      exact: true,
    });
    this.saveButton = page.getByRole('button', {
      name: 'Save Dashboard',
      exact: true,
    });
    this.cancelButton = page.getByRole('button', {
      name: 'Cancel Edition',
      exact: true,
    });
    this.newTabButton = page.getByRole('button', {
      name: 'New Tab',
      exact: true,
    });
    this.activeTabPanel = page.getByRole('tabpanel');
  }

  // Dashboard tabs are links in view mode and ARIA tabs in edit mode
  getTab(label: string) {
    return this.page.getByTestId(/^tab-/).filter({ hasText: label });
  }

  getEditableTab(label: string) {
    return this.page.getByRole('tab', { name: label, exact: true });
  }

  getWidgetTitle(title: string) {
    return this.page.getByText(title, { exact: true });
  }
}

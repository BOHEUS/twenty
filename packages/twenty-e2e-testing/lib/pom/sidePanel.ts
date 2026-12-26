import { type Locator, type Page } from '@playwright/test';

export class SidePanel {
  readonly container: Locator;
  readonly closeButton: Locator;
  readonly searchField: Locator;
  readonly exportViewCommand: Locator;
  readonly seeDeletedRecordsCommand: Locator;
  readonly importRecordsCommand: Locator;
  readonly createViewCommand: Locator;
  readonly editLayoutCommand: Locator;
  readonly composeEmailCommand: Locator;
  readonly copyLinkCommand: Locator;
  readonly expandGoToButton: Locator;
  readonly createRecordButton: Locator;

  constructor(public readonly page: Page) {
    this.container = page.getByRole('complementary');
    this.closeButton = this.container.getByRole('button', {
      name: 'Close side panel',
      exact: true,
    });
    this.searchField = this.container.getByRole('textbox', {
      name: 'Search',
      exact: true,
    });
    this.exportViewCommand = this.container.getByRole('button', {
      name: 'Export View',
      exact: true,
    });
    this.seeDeletedRecordsCommand = this.container.getByRole('button', {
      name: /^See deleted/,
    });
    this.importRecordsCommand = this.container.getByRole('button', {
      name: /^Import/,
    });
    this.createViewCommand = this.container.getByRole('button', {
      name: 'Create View',
      exact: true,
    });
    this.editLayoutCommand = this.container.getByRole('button', {
      name: 'Edit Layout',
      exact: true,
    });
    this.composeEmailCommand = this.container.getByRole('button', {
      name: 'Compose Email',
      exact: true,
    });
    this.copyLinkCommand = this.container.getByRole('button', {
      name: 'Copy link to page',
      exact: true,
    });
    this.expandGoToButton = this.container.getByRole('button', {
      name: 'Expand Go to',
      exact: true,
    });
    this.createRecordButton = page.getByTestId(
      'record-creation-form-create-button',
    );
  }

  getCommand(label: string) {
    return this.container.getByRole('button', { name: label, exact: true });
  }

  getField(label: string) {
    return this.container.getByRole('textbox', { name: label, exact: true });
  }
}

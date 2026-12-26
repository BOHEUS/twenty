import { type Locator, type Page } from '@playwright/test';

export class KanbanBoard {
  readonly cardCheckboxes: Locator;

  constructor(public readonly page: Page) {
    this.cardCheckboxes = page.getByRole('checkbox', {
      name: 'Select card',
      exact: true,
    });
  }

  getColumn(columnLabel: string) {
    return this.page.getByRole('button', {
      name: new RegExp(`^${columnLabel} .*Add new$`),
    });
  }

  getAddCardButton(columnLabel: string) {
    return this.getColumn(columnLabel).getByRole('button', {
      name: 'Add new',
      exact: true,
    });
  }

  getCard(recordName: string) {
    return this.page.getByRole('button').filter({
      has: this.page.getByRole('link', { name: recordName, exact: true }),
    });
  }
}

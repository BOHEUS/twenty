import { type Locator, type Page } from '@playwright/test';

export class InboxPage {
  readonly newChatButton: Locator;
  readonly commandMenuButton: Locator;
  readonly openFilter: Locator;
  readonly needsInputFilter: Locator;
  readonly mentionsFilter: Locator;
  readonly assignedToMeFilter: Locator;
  readonly unassignedFilter: Locator;
  readonly snoozedFilter: Locator;
  readonly doneFilter: Locator;

  constructor(public readonly page: Page) {
    this.newChatButton = page.getByRole('button', {
      name: 'New chat',
      exact: true,
    });
    this.commandMenuButton = page
      .getByRole('button', { name: 'Command Menu', exact: true })
      .first();
    this.openFilter = page.getByRole('button', { name: 'Open', exact: true });
    this.needsInputFilter = page.getByRole('button', {
      name: 'Needs input',
      exact: true,
    });
    this.mentionsFilter = page.getByRole('button', {
      name: 'Mentions',
      exact: true,
    });
    this.assignedToMeFilter = page.getByRole('button', {
      name: 'Assigned to me',
      exact: true,
    });
    this.unassignedFilter = page.getByRole('button', {
      name: 'Unassigned',
      exact: true,
    });
    this.snoozedFilter = page.getByRole('button', {
      name: 'Snoozed',
      exact: true,
    });
    this.doneFilter = page.getByRole('button', { name: 'Done', exact: true });
  }

  getChatLink(title: string) {
    return this.page.getByRole('link', { name: title, exact: true });
  }
}

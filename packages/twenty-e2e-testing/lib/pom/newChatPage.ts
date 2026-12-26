import { type Locator, type Page } from '@playwright/test';

export class NewChatPage {
  readonly closeSplitViewButton: Locator;
  readonly openFullPageButton: Locator;
  readonly recipientsField: Locator;
  readonly messageField: Locator;
  readonly addContextButton: Locator;
  readonly dictationButton: Locator;
  readonly sendMessageButton: Locator;

  constructor(public readonly page: Page) {
    this.closeSplitViewButton = page.getByRole('button', {
      name: 'Close split view',
      exact: true,
    });
    this.openFullPageButton = page.getByRole('button', {
      name: 'Open in full page',
      exact: true,
    });
    this.recipientsField = page.getByRole('combobox', {
      name: 'Add people or a channel',
      exact: true,
    });
    this.messageField = page.getByRole('textbox');
    this.addContextButton = page.getByRole('button', {
      name: 'Add files, records or skills',
      exact: true,
    });
    this.dictationButton = page.getByRole('button', {
      name: 'Start dictation',
      exact: true,
    });
    this.sendMessageButton = page.getByRole('button', {
      name: 'Send message',
      exact: true,
    });
  }

  getRemoveRecipientButton(recipientName: string) {
    return this.page.getByRole('button', {
      name: `Remove ${recipientName}`,
      exact: true,
    });
  }
}

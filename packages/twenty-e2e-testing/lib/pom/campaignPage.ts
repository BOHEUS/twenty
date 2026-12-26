import { type Locator, type Page } from '@playwright/test';

export class CampaignPage {
  readonly nameHeading: Locator;
  readonly sendButton: Locator;
  readonly sendTestEmailButton: Locator;
  readonly insertButton: Locator;
  readonly emailStyleButton: Locator;
  readonly fromSelect: Locator;
  readonly toSelect: Locator;
  readonly topicSelect: Locator;
  readonly subjectField: Locator;
  readonly insertVariableButton: Locator;

  constructor(public readonly page: Page) {
    this.nameHeading = page.getByRole('heading', { level: 3 }).first();
    this.sendButton = page.getByRole('button', {
      name: 'Send Campaign',
      exact: true,
    });
    this.sendTestEmailButton = page.getByRole('button', {
      name: 'Send Test Email',
      exact: true,
    });
    this.insertButton = page.getByRole('button', {
      name: 'Insert',
      exact: true,
    });
    this.emailStyleButton = page.getByRole('button', {
      name: 'Email Style',
      exact: true,
    });
    this.fromSelect = page
      .getByRole('group', { name: 'From', exact: true })
      .getByRole('button')
      .first();
    this.toSelect = page
      .getByRole('group', { name: 'To', exact: true })
      .getByRole('button')
      .first();
    this.topicSelect = page
      .getByRole('group', { name: 'Topic', exact: true })
      .getByRole('button')
      .first();
    this.subjectField = page.getByRole('textbox', {
      name: 'Subject',
      exact: true,
    });
    this.insertVariableButton = page.getByRole('button', {
      name: 'Insert variable',
      exact: true,
    });
  }
}

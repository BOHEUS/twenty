import { type Locator, type Page } from '@playwright/test';

export class RecordPage {
  readonly title: Locator;
  readonly nextRecordButton: Locator;
  readonly previousRecordButton: Locator;
  readonly addToFavoritesButton: Locator;
  readonly askAiButton: Locator;
  readonly sendEmailButton: Locator;
  readonly commandMenuButton: Locator;
  readonly fieldsWidget: Locator;
  readonly timelineTab: Locator;
  readonly tasksTab: Locator;
  readonly notesTab: Locator;
  readonly filesTab: Locator;
  readonly messagesTab: Locator;
  readonly conversationsTab: Locator;
  readonly calendarTab: Locator;
  readonly filterTimelineButton: Locator;
  readonly createRelatedButton: Locator;

  constructor(public readonly page: Page) {
    this.title = page.getByTestId('top-bar-title');
    this.nextRecordButton = page.getByRole('button', {
      name: /^Navigate to next/,
    });
    this.previousRecordButton = page.getByRole('button', {
      name: /^Navigate to previous/,
    });
    this.addToFavoritesButton = page.getByRole('button', {
      name: 'Add to Favorites',
      exact: true,
    });
    this.askAiButton = page.getByRole('button', {
      name: 'Ask AI',
      exact: true,
    });
    this.sendEmailButton = page.getByRole('button', {
      name: 'Send Email',
      exact: true,
    });
    this.commandMenuButton = page.getByRole('button', {
      name: 'Command Menu',
      exact: true,
    });
    this.fieldsWidget = page.getByTestId('record-fields-widget');
    this.timelineTab = this.getTab('Timeline');
    this.tasksTab = this.getTab('Tasks');
    this.notesTab = this.getTab('Notes');
    this.filesTab = this.getTab('Files');
    this.messagesTab = this.getTab('Messages');
    this.conversationsTab = this.getTab('Conversations');
    this.calendarTab = this.getTab('Calendar');
    this.filterTimelineButton = page.getByRole('button', {
      name: 'Filter timeline',
      exact: true,
    });
    this.createRelatedButton = page.getByRole('button', {
      name: 'Create related',
      exact: true,
    });
  }

  // Tab test ids are generated per workspace, and the sidebar repeats some of these labels
  getTab(label: string) {
    return this.page
      .getByTestId(/^tab-/)
      .filter({ has: this.page.getByText(label, { exact: true }) });
  }

  getFieldsSection(label: string) {
    return this.fieldsWidget.getByRole('button', { name: label, exact: true });
  }

  getField(label: string) {
    return this.fieldsWidget.getByText(label, { exact: true }).first();
  }
}

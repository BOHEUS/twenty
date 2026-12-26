import { type Locator, type Page } from '@playwright/test';

export class CommunicationSection {
  readonly emailsTab: Locator;
  readonly whatsappTab: Locator;
  readonly callsTab: Locator;
  readonly addEmailChannelButton: Locator;
  readonly syncInternalEmailsSwitch: Locator;
  readonly trackOpensSwitch: Locator;
  readonly trackLinkClicksSwitch: Locator;
  readonly manageBlocklistButton: Locator;
  readonly manageUnsubscribeButton: Locator;
  readonly blocklistField: Locator;
  readonly addToBlocklistButton: Locator;
  readonly optOutsTab: Locator;
  readonly topicsTab: Locator;
  readonly unsubscribePageTab: Locator;
  readonly searchOptOutField: Locator;
  readonly filterOptOutsButton: Locator;

  constructor(public readonly page: Page) {
    this.emailsTab = page.getByTestId('tab-emails');
    this.whatsappTab = page.getByTestId('tab-whatsapp');
    this.callsTab = page.getByTestId('tab-calls');
    this.addEmailChannelButton = page.getByRole('button', {
      name: 'Add email channel',
      exact: true,
    });
    this.syncInternalEmailsSwitch = page.getByRole('switch', {
      name: 'Sync Internal Emails',
      exact: true,
    });
    this.trackOpensSwitch = page.getByRole('switch', {
      name: 'Track opens',
      exact: true,
    });
    this.trackLinkClicksSwitch = page.getByRole('switch', {
      name: 'Track link clicks',
      exact: true,
    });
    this.manageBlocklistButton = page.getByRole('button', {
      name: 'Manage blocklist',
      exact: true,
    });
    this.manageUnsubscribeButton = page.getByRole('button', {
      name: 'Manage unsubscribe',
      exact: true,
    });
    this.blocklistField = page.getByRole('textbox', {
      name: 'eddy@gmail.com, @apple.com',
      exact: true,
    });
    this.addToBlocklistButton = page.getByRole('button', {
      name: 'Add to blocklist',
      exact: true,
    });
    this.optOutsTab = page.getByTestId('tab-unsubscribers');
    this.topicsTab = page.getByTestId('tab-topics');
    this.unsubscribePageTab = page.getByTestId('tab-preview');
    this.searchOptOutField = page.getByRole('textbox', {
      name: 'Search by email address',
      exact: true,
    });
    this.filterOptOutsButton = page.getByRole('button', {
      name: 'Filter opt-outs',
      exact: true,
    });
  }
}

import { type Locator, type Page } from '@playwright/test';

export class AccountsSection {
  readonly appsTab: Locator;
  readonly accountsTab: Locator;
  readonly searchApplicationField: Locator;
  readonly connectWithImapSmtpLink: Locator;
  readonly nameField: Locator;
  readonly emailAddressField: Locator;
  readonly imapServerField: Locator;
  readonly imapUsernameField: Locator;
  readonly imapPasswordField: Locator;
  readonly imapPortField: Locator;
  readonly smtpServerField: Locator;
  readonly smtpUsernameField: Locator;
  readonly smtpPasswordField: Locator;
  readonly smtpPortField: Locator;
  readonly caldavServerField: Locator;
  readonly caldavUsernameField: Locator;
  readonly caldavPasswordField: Locator;

  constructor(public readonly page: Page) {
    this.appsTab = page.getByTestId('tab-apps');
    this.accountsTab = page.getByTestId('tab-accounts');
    this.searchApplicationField = page.getByRole('textbox', {
      name: 'Search an application',
      exact: true,
    });
    this.connectWithImapSmtpLink = page.getByRole('link', {
      name: 'Connect via IMAP/SMTP',
      exact: true,
    });
    this.nameField = page.getByRole('textbox', { name: 'Name', exact: true });
    this.emailAddressField = page.getByRole('textbox', {
      name: 'Email Address',
      exact: true,
    });
    this.imapServerField = page.getByRole('textbox', {
      name: 'IMAP Server',
      exact: true,
    });
    this.imapUsernameField = page.getByRole('textbox', {
      name: 'IMAP Username (Optional)',
      exact: true,
    });
    this.imapPasswordField = page.getByRole('textbox', {
      name: 'IMAP Password',
      exact: true,
    });
    this.imapPortField = page.getByRole('spinbutton', {
      name: 'IMAP Port',
      exact: true,
    });
    this.smtpServerField = page.getByRole('textbox', {
      name: 'SMTP Server',
      exact: true,
    });
    this.smtpUsernameField = page.getByRole('textbox', {
      name: 'SMTP Username',
      exact: true,
    });
    this.smtpPasswordField = page.getByRole('textbox', {
      name: 'SMTP Password',
      exact: true,
    });
    this.smtpPortField = page.getByRole('spinbutton', {
      name: 'SMTP Port',
      exact: true,
    });
    this.caldavServerField = page.getByRole('textbox', {
      name: 'CalDAV Server',
      exact: true,
    });
    this.caldavUsernameField = page.getByRole('textbox', {
      name: 'CalDAV Username',
      exact: true,
    });
    this.caldavPasswordField = page.getByRole('textbox', {
      name: 'CalDAV Password',
      exact: true,
    });
  }

  getAccountLink(email: string) {
    return this.page.getByRole('link', { name: email, exact: true });
  }
}

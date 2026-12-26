import { type Locator, type Page } from '@playwright/test';

export class DevelopersSection {
  readonly apiTab: Locator;
  readonly webhooksTab: Locator;
  readonly appsTab: Locator;
  readonly cliTab: Locator;
  readonly launchPlaygroundButton: Locator;
  readonly createApiKeyLink: Locator;
  readonly logConsoleSwitch: Locator;
  readonly createWebhookLink: Locator;
  readonly apiKeyNameField: Locator;
  readonly webhookUrlField: Locator;
  readonly webhookDescriptionField: Locator;
  readonly webhookSecretField: Locator;
  readonly copyCommandsButtons: Locator;
  readonly readDocumentationButton: Locator;
  readonly commandReferenceButton: Locator;
  readonly searchApplicationField: Locator;
  readonly claimApplicationField: Locator;
  readonly syncCatalogButton: Locator;
  readonly lookUpApplicationButton: Locator;

  constructor(public readonly page: Page) {
    this.apiTab = page.getByTestId('tab-api');
    this.webhooksTab = page.getByTestId('tab-webhooks');
    this.appsTab = page.getByTestId('tab-apps');
    this.cliTab = page.getByTestId('tab-cli');
    this.launchPlaygroundButton = page.getByRole('button', {
      name: 'Launch',
      exact: true,
    });
    this.createApiKeyLink = page.getByRole('link', {
      name: 'Create API key',
      exact: true,
    });
    this.logConsoleSwitch = page.getByRole('switch', {
      name: 'Log console',
      exact: true,
    });
    this.createWebhookLink = page.getByRole('link', {
      name: 'Create webhook',
      exact: true,
    });
    this.apiKeyNameField = page.getByRole('textbox', {
      name: 'E.g. backoffice integration',
      exact: true,
    });
    this.webhookUrlField = page.getByRole('textbox', {
      name: 'https://example.com/webhook',
      exact: true,
    });
    this.webhookDescriptionField = page.getByRole('textbox', {
      name: 'Write a description',
      exact: true,
    });
    this.webhookSecretField = page.getByRole('textbox', {
      name: 'Secret (optional)',
      exact: true,
    });
    this.copyCommandsButtons = page.getByRole('button', {
      name: 'Copy commands',
      exact: true,
    });
    this.readDocumentationButton = page.getByRole('button', {
      name: 'Read documentation',
      exact: true,
    });
    this.commandReferenceButton = page.getByRole('button', {
      name: 'Command reference',
      exact: true,
    });
    this.searchApplicationField = page.getByRole('textbox', {
      name: 'Search an application',
      exact: true,
    });
    this.claimApplicationField = page.getByRole('textbox', {
      name: 'Package name or universal identifier',
      exact: true,
    });
    this.syncCatalogButton = page.getByRole('button', {
      name: 'Sync catalog',
      exact: true,
    });
    this.lookUpApplicationButton = page.getByRole('button', {
      name: 'Look up',
      exact: true,
    });
  }
}

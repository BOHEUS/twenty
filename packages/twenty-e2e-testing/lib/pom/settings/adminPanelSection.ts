import { type Locator, type Page } from '@playwright/test';

export class AdminPanelSection {
  readonly generalTab: Locator;
  readonly appsTab: Locator;
  readonly aiTab: Locator;
  readonly configVariablesTab: Locator;
  readonly healthStatusTab: Locator;
  readonly organizationTab: Locator;
  readonly searchUserField: Locator;
  readonly searchWorkspaceField: Locator;
  readonly synchronizeCatalogButton: Locator;
  readonly searchRegistrationField: Locator;
  readonly addCustomProviderLink: Locator;
  readonly searchConfigVariableField: Locator;
  readonly configVariableOptionsButton: Locator;
  readonly databaseHealthLink: Locator;
  readonly redisHealthLink: Locator;
  readonly workerHealthLink: Locator;
  readonly connectedAccountsHealthLink: Locator;
  readonly appHealthLink: Locator;
  readonly inferredVersionLink: Locator;
  readonly instanceStatusLink: Locator;
  readonly workspacesStatusLink: Locator;

  constructor(public readonly page: Page) {
    this.generalTab = page.getByTestId('tab-general');
    this.appsTab = page.getByTestId('tab-apps');
    this.aiTab = page.getByTestId('tab-ai');
    this.configVariablesTab = page.getByTestId('tab-config-variables');
    this.healthStatusTab = page.getByTestId('tab-health-status');
    this.organizationTab = page.getByTestId('tab-organization');
    this.searchUserField = page.getByRole('textbox', {
      name: 'Search by name, email, or user ID...',
      exact: true,
    });
    this.searchWorkspaceField = page.getByRole('textbox', {
      name: 'Search by workspace name, subdomain, or ID...',
      exact: true,
    });
    this.synchronizeCatalogButton = page.getByRole('button', {
      name: 'Synchronize catalog',
      exact: true,
    });
    this.searchRegistrationField = page.getByRole('textbox', {
      name: 'Search registrations...',
      exact: true,
    });
    this.addCustomProviderLink = page.getByRole('link', {
      name: 'Add Custom Provider',
      exact: true,
    });
    this.searchConfigVariableField = page.getByRole('textbox', {
      name: 'Search config variables',
      exact: true,
    });
    this.configVariableOptionsButton = page.getByRole('button', {
      name: 'Options',
      exact: true,
    });
    this.databaseHealthLink = page.getByRole('link', {
      name: 'Database',
      exact: true,
    });
    this.redisHealthLink = page.getByRole('link', {
      name: 'Redis',
      exact: true,
    });
    this.workerHealthLink = page.getByRole('link', {
      name: 'Worker',
      exact: true,
    });
    this.connectedAccountsHealthLink = page.getByRole('link', {
      name: 'Connected Accounts',
      exact: true,
    });
    this.appHealthLink = page.getByRole('link', { name: 'App', exact: true });
    this.inferredVersionLink = page.getByRole('link', {
      name: 'Inferred version',
      exact: true,
    });
    this.instanceStatusLink = page.getByRole('link', {
      name: 'Instance status',
      exact: true,
    });
    this.workspacesStatusLink = page.getByRole('link', {
      name: 'Workspaces status',
      exact: true,
    });
  }

  getConfigVariableLink(variableName: string) {
    return this.page.getByRole('link', {
      name: new RegExp(`^${variableName} `),
    });
  }

  getAiProviderLink(providerName: string) {
    return this.page.getByRole('link', { name: providerName, exact: true });
  }
}

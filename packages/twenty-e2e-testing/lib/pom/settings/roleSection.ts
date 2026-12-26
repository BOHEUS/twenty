import { type Locator, type Page } from '@playwright/test';

export class RoleSection {
  readonly permissionsTab: Locator;
  readonly assignmentTab: Locator;
  readonly settingsTab: Locator;
  readonly searchObjectField: Locator;
  readonly addObjectButton: Locator;
  readonly settingsPagesLink: Locator;
  readonly actionsLink: Locator;
  readonly allAppsSwitch: Locator;
  readonly allChannelsSwitch: Locator;
  readonly assignToMemberButton: Locator;
  readonly assignToAgentButton: Locator;
  readonly assignToApiKeyButton: Locator;
  readonly searchAssignedMemberField: Locator;
  readonly iconButton: Locator;
  readonly nameField: Locator;
  readonly descriptionField: Locator;
  readonly assignableToMembersCheckbox: Locator;
  readonly assignableToAgentsCheckbox: Locator;
  readonly assignableToApiKeysCheckbox: Locator;

  constructor(public readonly page: Page) {
    this.permissionsTab = page.getByTestId('tab-permissions');
    this.assignmentTab = page.getByTestId('tab-assignment');
    this.settingsTab = page.getByTestId('tab-settings');
    this.searchObjectField = page.getByRole('textbox', {
      name: 'Search an object...',
      exact: true,
    });
    this.addObjectButton = page.getByRole('button', {
      name: 'Add object',
      exact: true,
    });
    this.settingsPagesLink = page.getByRole('link', {
      name: /^Settings pages/,
    });
    this.actionsLink = page.getByRole('link', { name: /^Actions/ });
    this.allAppsSwitch = page.getByRole('switch', {
      name: 'All apps',
      exact: true,
    });
    this.allChannelsSwitch = page.getByRole('switch', {
      name: 'All channels',
      exact: true,
    });
    this.assignToMemberButton = page.getByRole('button', {
      name: 'Assign to member',
      exact: true,
    });
    this.assignToAgentButton = page.getByRole('button', {
      name: 'Assign to agent',
      exact: true,
    });
    this.assignToApiKeyButton = page.getByRole('button', {
      name: 'Assign to API key',
      exact: true,
    });
    this.searchAssignedMemberField = page.getByRole('textbox', {
      name: 'Search an assigned Members...',
      exact: true,
    });
    this.iconButton = page.getByRole('button', {
      name: /^Click to select icon/,
    });
    this.nameField = page.getByRole('textbox', {
      name: 'Role name',
      exact: true,
    });
    this.descriptionField = page.getByRole('textbox', {
      name: 'Write a description',
      exact: true,
    });
    this.assignableToMembersCheckbox = page.getByRole('checkbox', {
      name: 'Assignable to Workspace Members',
      exact: true,
    });
    this.assignableToAgentsCheckbox = page.getByRole('checkbox', {
      name: 'Assignable to Agents',
      exact: true,
    });
    this.assignableToApiKeysCheckbox = page.getByRole('checkbox', {
      name: 'Assignable to API Keys',
      exact: true,
    });
  }
}

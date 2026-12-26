import { type Locator, type Page } from '@playwright/test';

export class LeftMenu {
  readonly workspaceDropdown: Locator;
  readonly customizeSidebarButton: Locator;
  readonly collapseSidebarButton: Locator;
  readonly searchButton: Locator;
  readonly inboxButton: Locator;
  readonly homeTab: Locator;
  readonly chatsTab: Locator;
  readonly settingsTab: Locator;
  readonly companiesTab: Locator;
  readonly peopleTab: Locator;
  readonly opportunitiesTab: Locator;
  readonly tasksTab: Locator;
  readonly notesTab: Locator;
  readonly dashboardsTab: Locator;
  readonly automationsFolder: Locator;
  readonly campaignsFolder: Locator;
  readonly workflowsTab: Locator;
  readonly workflowRunsTab: Locator;
  readonly agentsTab: Locator;
  readonly inviteUserMenuItem: Locator;
  readonly workspaceSettingsMenuItem: Locator;

  constructor(public readonly page: Page) {
    this.workspaceDropdown = page.getByTestId('workspace-dropdown');
    this.customizeSidebarButton = page.getByRole('button', {
      name: 'Customize sidebar',
      exact: true,
    });
    this.collapseSidebarButton = page.getByRole('button', {
      name: 'Collapse sidebar',
      exact: true,
    });
    this.searchButton = page.getByRole('button', { name: /^Search or ask/ });
    this.inboxButton = page.getByRole('button', { name: /^Inbox/ });
    this.homeTab = page.getByRole('button', { name: /^Home/ });
    this.chatsTab = page.getByRole('button', { name: /^Chats/ });
    this.settingsTab = page.getByRole('button', {
      name: 'Settings',
      exact: true,
    });
    this.companiesTab = page
      .getByRole('link', { name: 'Companies', exact: true })
      .first();
    this.peopleTab = page
      .getByRole('link', { name: 'People', exact: true })
      .first();
    this.opportunitiesTab = page
      .getByRole('link', { name: 'Opportunities', exact: true })
      .first();
    this.tasksTab = page
      .getByRole('link', { name: 'Tasks', exact: true })
      .first();
    this.notesTab = page
      .getByRole('link', { name: 'Notes', exact: true })
      .first();
    this.dashboardsTab = page
      .getByRole('link', { name: 'Dashboards', exact: true })
      .first();
    this.automationsFolder = page.getByRole('button', {
      name: 'Automations',
      exact: true,
    });
    this.campaignsFolder = page.getByRole('button', {
      name: 'Campaigns',
      exact: true,
    });
    this.workflowsTab = page
      .getByRole('link', { name: 'Workflows', exact: true })
      .first();
    this.workflowRunsTab = page
      .getByRole('link', { name: 'Workflow Runs', exact: true })
      .first();
    this.agentsTab = page
      .getByRole('link', { name: 'Agents', exact: true })
      .first();
    this.inviteUserMenuItem = page.getByRole('menuitem', {
      name: 'Invite user',
      exact: true,
    });
    this.workspaceSettingsMenuItem = page.getByRole('menuitem', {
      name: 'Settings',
      exact: true,
    });
  }

  async selectWorkspace(workspaceName: string) {
    await this.workspaceDropdown.click();
    await this.page
      .getByRole('menuitemradio', { name: workspaceName, exact: true })
      .click();
  }

  async openSearch() {
    await this.searchButton.click();
  }

  async goToSettings() {
    await this.settingsTab.click();
  }

  async goToCompaniesTab() {
    await this.companiesTab.click();
  }

  async goToPeopleTab() {
    await this.peopleTab.click();
  }

  async goToOpportunitiesTab() {
    await this.opportunitiesTab.click();
  }

  async goToTasksTab() {
    await this.tasksTab.click();
  }

  async goToNotesTab() {
    await this.notesTab.click();
  }

  async goToDashboardsTab() {
    await this.dashboardsTab.click();
  }

  async goToWorkflowsTab() {
    await this.automationsFolder.click();
    await this.workflowsTab.click();
  }

  async goToCustomObject(customObjectName: string) {
    await this.page
      .getByRole('link', { name: customObjectName, exact: true })
      .first()
      .click();
  }
}

export default LeftMenu;

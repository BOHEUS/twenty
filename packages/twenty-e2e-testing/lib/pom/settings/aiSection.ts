import { type Locator, type Page } from '@playwright/test';

export class AiSection {
  readonly overviewTab: Locator;
  readonly mcpTab: Locator;
  readonly modelsTab: Locator;
  readonly skillsTab: Locator;
  readonly toolsTab: Locator;
  readonly usageTab: Locator;
  readonly customizeAvatarButton: Locator;
  readonly directMessagesSelect: Locator;
  readonly globalInboxSelect: Locator;
  readonly setUpMcpLink: Locator;
  readonly workspaceInstructionsField: Locator;
  readonly readSystemPromptsLink: Locator;
  readonly copyMcpConfigurationButton: Locator;
  readonly chooseModelsAutomaticallySwitch: Locator;
  readonly newSkillLink: Locator;
  readonly searchSkillField: Locator;
  readonly newToolButton: Locator;
  readonly addMcpServerLink: Locator;
  readonly searchToolField: Locator;

  constructor(public readonly page: Page) {
    this.overviewTab = page.getByTestId('tab-overview');
    this.mcpTab = page.getByTestId('tab-mcp');
    this.modelsTab = page.getByTestId('tab-models');
    this.skillsTab = page.getByTestId('tab-skills');
    this.toolsTab = page.getByTestId('tab-tools');
    this.usageTab = page.getByTestId('tab-usage');
    this.customizeAvatarButton = page.getByRole('button', {
      name: 'Customize',
      exact: true,
    });
    this.directMessagesSelect = page.getByRole('combobox', {
      name: 'DMs',
      exact: true,
    });
    this.globalInboxSelect = page.getByRole('combobox', {
      name: 'Global inbox',
      exact: true,
    });
    this.setUpMcpLink = page.getByRole('link', {
      name: 'Set up MCP',
      exact: true,
    });
    this.workspaceInstructionsField = page.getByRole('textbox', {
      name: 'Workspace Instructions',
      exact: true,
    });
    this.readSystemPromptsLink = page.getByRole('link', {
      name: 'Read system prompts',
      exact: true,
    });
    this.copyMcpConfigurationButton = page.getByRole('button', {
      name: 'Copy to Clipboard',
      exact: true,
    });
    this.chooseModelsAutomaticallySwitch = page.getByRole('switch', {
      name: 'Choose automatically',
      exact: true,
    });
    this.newSkillLink = page.getByRole('link', {
      name: 'New Skill',
      exact: true,
    });
    this.searchSkillField = page.getByRole('textbox', {
      name: 'Search a skill...',
      exact: true,
    });
    this.newToolButton = page.getByRole('button', {
      name: 'New Tool',
      exact: true,
    });
    this.addMcpServerLink = page.getByRole('link', {
      name: 'Add MCP server',
      exact: true,
    });
    this.searchToolField = page.getByRole('textbox', {
      name: 'Search a tool...',
      exact: true,
    });
  }

  getAvatarRadio(avatarName: string) {
    return this.page.getByRole('radio', { name: avatarName, exact: true });
  }

  getSkillLink(skillName: string) {
    return this.page.getByRole('link').filter({ hasText: skillName });
  }

  getToolLink(toolName: string) {
    return this.page.getByRole('link').filter({ hasText: toolName });
  }
}

import { type Locator, type Page } from '@playwright/test';

export class CommunitySection {
  readonly discordLink: Locator;
  readonly xLink: Locator;
  readonly browsePartnersLink: Locator;
  readonly inboxSwitch: Locator;
  readonly mcpServersSwitch: Locator;
  readonly readChangelogLink: Locator;

  constructor(public readonly page: Page) {
    this.discordLink = page.getByRole('link', {
      name: 'Join our Discord',
      exact: true,
    });
    this.xLink = page.getByRole('link', {
      name: 'Follow us on X',
      exact: true,
    });
    this.browsePartnersLink = page.getByRole('link', {
      name: 'Browse partners',
      exact: true,
    });
    this.inboxSwitch = page.getByRole('switch', { name: 'Inbox', exact: true });
    this.mcpServersSwitch = page.getByRole('switch', {
      name: 'MCP servers',
      exact: true,
    });
    this.readChangelogLink = page.getByRole('link', {
      name: 'Read changelog',
      exact: true,
    });
  }
}

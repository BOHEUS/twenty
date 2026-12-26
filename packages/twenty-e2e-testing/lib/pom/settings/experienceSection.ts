import { type Locator, type Page } from '@playwright/test';

export class ExperienceSection {
  readonly generalTab: Locator;
  readonly notificationsTab: Locator;
  readonly lightThemeRadio: Locator;
  readonly darkThemeRadio: Locator;
  readonly systemThemeRadio: Locator;
  readonly languageSelect: Locator;
  readonly scaleSelect: Locator;
  readonly sidePanelRadio: Locator;
  readonly fullPageRadio: Locator;
  readonly splitViewRadio: Locator;
  readonly allowPushNotificationsButton: Locator;
  readonly showMessagePreviewSwitch: Locator;

  constructor(public readonly page: Page) {
    this.generalTab = page.getByTestId('tab-general');
    this.notificationsTab = page.getByTestId('tab-notifications');
    this.lightThemeRadio = page.getByRole('radio', {
      name: 'Light',
      exact: true,
    });
    this.darkThemeRadio = page.getByRole('radio', {
      name: 'Dark',
      exact: true,
    });
    this.systemThemeRadio = page.getByRole('radio', {
      name: 'System settings',
      exact: true,
    });
    this.languageSelect = page.getByRole('button', { name: /^Language/ });
    this.scaleSelect = page.getByRole('button', { name: /^Scale/ });
    this.sidePanelRadio = page.getByRole('radio', {
      name: 'Side panel',
      exact: true,
    });
    this.fullPageRadio = page.getByRole('radio', {
      name: 'Full page',
      exact: true,
    });
    this.splitViewRadio = page.getByRole('radio', {
      name: 'Split view',
      exact: true,
    });
    this.allowPushNotificationsButton = page.getByRole('button', {
      name: 'Allow',
      exact: true,
    });
    this.showMessagePreviewSwitch = page.getByRole('switch', {
      name: 'Show message preview',
      exact: true,
    });
  }

  getPushSwitch(eventLabel: string) {
    return this.page.getByRole('switch', {
      name: `Push for ${eventLabel}`,
      exact: true,
    });
  }
}

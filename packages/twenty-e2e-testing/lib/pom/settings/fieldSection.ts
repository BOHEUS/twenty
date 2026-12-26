import { type Locator, type Page } from '@playwright/test';

export class FieldSection {
  readonly iconButton: Locator;
  readonly nameField: Locator;
  readonly uniqueSwitch: Locator;
  readonly descriptionField: Locator;
  readonly advancedSettingsButton: Locator;
  readonly deactivateButton: Locator;

  constructor(public readonly page: Page) {
    this.iconButton = page.getByRole('button', {
      name: /^Click to select icon/,
    });
    this.nameField = page.getByRole('textbox', {
      name: 'Employees',
      exact: true,
    });
    this.uniqueSwitch = page.getByRole('switch', {
      name: 'Unique',
      exact: true,
    });
    this.descriptionField = page.getByRole('textbox', {
      name: 'Write a description',
      exact: true,
    });
    this.advancedSettingsButton = page.getByRole('button', {
      name: /^Show advanced settings/,
    });
    this.deactivateButton = page.getByRole('button', {
      name: 'Deactivate',
      exact: true,
    });
  }
}

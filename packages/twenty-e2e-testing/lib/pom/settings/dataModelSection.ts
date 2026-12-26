import { type Locator, type Page } from '@playwright/test';

export class DataModelSection {
  readonly addObjectLink: Locator;
  readonly searchObjectField: Locator;
  readonly filterButton: Locator;
  readonly visualizeLink: Locator;
  readonly objectIconButton: Locator;
  readonly singularNameField: Locator;
  readonly pluralNameField: Locator;
  readonly descriptionField: Locator;
  readonly skipNameFieldSwitch: Locator;
  readonly advancedSettingsButton: Locator;

  constructor(public readonly page: Page) {
    this.addObjectLink = page.getByRole('link', {
      name: 'Add object',
      exact: true,
    });
    this.searchObjectField = page.getByRole('textbox', {
      name: 'Search for an object...',
      exact: true,
    });
    this.filterButton = page.getByRole('button', {
      name: 'Filter',
      exact: true,
    });
    this.visualizeLink = page.getByRole('link', {
      name: 'Visualize',
      exact: true,
    });
    this.objectIconButton = page.getByRole('button', {
      name: /^Click to select icon/,
    });
    this.singularNameField = page.getByRole('textbox', {
      name: 'Singular',
      exact: true,
    });
    this.pluralNameField = page.getByRole('textbox', {
      name: 'Plural',
      exact: true,
    });
    this.descriptionField = page.getByRole('textbox', {
      name: 'Write a description',
      exact: true,
    });
    this.skipNameFieldSwitch = page.getByRole('switch', {
      name: 'Skip creating a Name field',
      exact: true,
    });
    this.advancedSettingsButton = page.getByRole('button', {
      name: /^Show advanced settings/,
    });
  }

  getObjectLink(objectLabelPlural: string) {
    return this.page
      .getByRole('link')
      .filter({ has: this.page.getByText(objectLabelPlural, { exact: true }) });
  }
}

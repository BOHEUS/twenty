import { type Locator, type Page } from '@playwright/test';

export class ObjectSection {
  readonly fieldsTab: Locator;
  readonly settingsTab: Locator;
  readonly layoutTab: Locator;
  readonly seeRecordsLink: Locator;
  readonly newFieldLink: Locator;
  readonly addRelationLink: Locator;
  readonly searchRelationField: Locator;
  readonly searchFieldField: Locator;
  readonly previousButton: Locator;
  readonly fieldIconButton: Locator;
  readonly fieldNameField: Locator;
  readonly fieldTypeSelect: Locator;
  readonly uniqueSwitch: Locator;
  readonly formulaField: Locator;
  readonly singularNameField: Locator;
  readonly pluralNameField: Locator;
  readonly descriptionField: Locator;
  readonly recordImageSelect: Locator;
  readonly customizeRecordPageButton: Locator;
  readonly resetLayoutButton: Locator;

  constructor(public readonly page: Page) {
    this.fieldsTab = page.getByTestId('tab-fields');
    this.settingsTab = page.getByTestId('tab-settings');
    this.layoutTab = page.getByTestId('tab-layout');
    this.seeRecordsLink = page.getByRole('link', {
      name: 'See records',
      exact: true,
    });
    this.newFieldLink = page.getByRole('link', {
      name: 'New Field',
      exact: true,
    });
    this.addRelationLink = page.getByRole('link', {
      name: 'Add relation',
      exact: true,
    });
    this.searchRelationField = page
      .getByRole('textbox', { name: 'Search a field...', exact: true })
      .first();
    this.searchFieldField = page
      .getByRole('textbox', { name: 'Search a field...', exact: true })
      .last();
    this.previousButton = page.getByRole('button', {
      name: 'Previous',
      exact: true,
    });
    this.fieldIconButton = page.getByRole('button', {
      name: /^Click to select icon/,
    });
    this.fieldNameField = page.getByRole('textbox', {
      name: 'Employees',
      exact: true,
    });
    this.fieldTypeSelect = page.getByRole('button', { name: /^Type / });
    this.uniqueSwitch = page.getByRole('switch', {
      name: 'Unique',
      exact: true,
    });
    this.formulaField = page.getByRole('textbox', {
      name: 'Formula',
      exact: true,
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
    this.recordImageSelect = page.getByRole('button', {
      name: /^Record image/,
    });
    this.customizeRecordPageButton = page.getByRole('button', {
      name: 'Customize',
      exact: true,
    });
    this.resetLayoutButton = page.getByRole('button', {
      name: 'Reset to default',
      exact: true,
    });
  }

  getFieldLink(fieldLabel: string) {
    return this.page.getByRole('link', { name: fieldLabel, exact: true });
  }

  getOpenInRadio(label: string) {
    return this.page.getByRole('radio', { name: label, exact: true });
  }
}

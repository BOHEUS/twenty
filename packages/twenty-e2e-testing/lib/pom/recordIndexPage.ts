import { type Locator, type Page } from '@playwright/test';

export class RecordIndexPage {
  readonly viewPickerButton: Locator;
  readonly addViewButton: Locator;
  readonly viewNameField: Locator;
  readonly viewIconButton: Locator;
  readonly createViewButton: Locator;
  readonly dropdownBackButton: Locator;
  readonly filterButton: Locator;
  readonly filterSearchField: Locator;
  readonly sortButton: Locator;
  readonly sortDialog: Locator;
  readonly sortDirectionButton: Locator;
  readonly sortSearchField: Locator;
  readonly optionsButton: Locator;
  readonly layoutOption: Locator;
  readonly visibilityOption: Locator;
  readonly fieldsOption: Locator;
  readonly groupOption: Locator;
  readonly deleteViewOption: Locator;
  readonly selectAllCheckbox: Locator;
  readonly rowCheckboxes: Locator;
  readonly addColumnButton: Locator;
  readonly addToFavoritesButton: Locator;
  readonly sendEmailButton: Locator;
  readonly commandMenuButton: Locator;
  readonly viewTypeSelect: Locator;

  constructor(public readonly page: Page) {
    this.viewPickerButton = page.getByRole('button', { name: / · [\d,]+$/ });
    this.addViewButton = page.getByRole('button', {
      name: 'Add view',
      exact: true,
    });
    this.viewNameField = page.getByRole('listbox').getByRole('textbox');
    this.viewIconButton = page.getByRole('button', {
      name: /^Click to select icon/,
    });
    this.createViewButton = page.getByRole('button', {
      name: 'Create new view',
      exact: true,
    });
    this.dropdownBackButton = page.getByRole('button', {
      name: 'Go back',
      exact: true,
    });
    this.filterButton = page
      .getByRole('button', { name: 'Filter', exact: true })
      .first();
    this.filterSearchField = page.getByRole('textbox', {
      name: 'Search fields',
      exact: true,
    });
    this.sortButton = page.getByRole('button', { name: 'Sort', exact: true });
    this.sortDialog = page.getByRole('dialog', { name: 'Sort', exact: true });
    this.sortDirectionButton = this.sortDialog.getByRole('button', {
      name: /^(Ascending|Descending)$/,
    });
    this.sortSearchField = this.sortDialog.getByRole('searchbox', {
      name: 'Search fields',
      exact: true,
    });
    this.optionsButton = page
      .getByRole('button', { name: 'Options', exact: true })
      .first();
    this.layoutOption = page.getByRole('button', { name: /^Layout/ });
    this.visibilityOption = page.getByRole('button', { name: /^Visibility/ });
    this.fieldsOption = page.getByRole('button', { name: /^Fields/ });
    this.groupOption = page.getByRole('button', { name: /^Group/ });
    this.deleteViewOption = page.getByRole('button', {
      name: 'Delete view',
      exact: true,
    });
    this.selectAllCheckbox = page.getByRole('checkbox', {
      name: 'Select all rows',
      exact: true,
    });
    this.rowCheckboxes = page.getByRole('checkbox', {
      name: 'Select row',
      exact: true,
    });
    this.addColumnButton = page.getByRole('button', {
      name: 'Add column',
      exact: true,
    });
    this.addToFavoritesButton = page.getByRole('button', {
      name: 'Add to Favorites',
      exact: true,
    });
    this.sendEmailButton = page.getByRole('button', {
      name: 'Send Email',
      exact: true,
    });
    this.commandMenuButton = page.getByRole('button', {
      name: 'Command Menu',
      exact: true,
    });
    this.viewTypeSelect = page
      .getByRole('listbox')
      .getByRole('button', { name: /^(Table|Kanban|Calendar|List)$/ });
  }

  getCreateRecordButton(objectLabelSingular: string) {
    return this.page.getByRole('button', {
      name: `Create ${objectLabelSingular}`,
      exact: true,
    });
  }

  getColumnHeader(fieldLabel: string) {
    return this.page
      .getByRole('button', { name: fieldLabel, exact: true })
      .first();
  }

  getRow(recordId: string) {
    return this.page.getByTestId(`row-id-${recordId}`);
  }

  getRecordLink(recordName: string) {
    return this.page.getByRole('link', { name: recordName, exact: true });
  }

  getViewTypeOption(viewType: string) {
    return this.page.getByRole('option', { name: viewType, exact: true });
  }
}

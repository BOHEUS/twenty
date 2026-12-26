import { type Locator, type Page } from '@playwright/test';

export class RolesSection {
  readonly rolesTab: Locator;
  readonly searchRoleField: Locator;
  readonly filterButton: Locator;
  readonly createRoleButton: Locator;

  constructor(public readonly page: Page) {
    this.rolesTab = page.getByTestId('tab-roles');
    this.searchRoleField = page.getByRole('textbox', {
      name: 'Search a role...',
      exact: true,
    });
    this.filterButton = page.getByRole('button', {
      name: 'Filter',
      exact: true,
    });
    this.createRoleButton = page.getByRole('button', {
      name: 'Create Role',
      exact: true,
    });
  }

  getRoleLink(roleName: string) {
    return this.page
      .getByRole('link')
      .filter({ has: this.page.getByText(roleName, { exact: true }) });
  }
}

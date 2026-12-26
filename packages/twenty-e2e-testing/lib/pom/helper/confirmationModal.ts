import { Locator, Page } from '@playwright/test';

export class ConfirmationModal {
  readonly input: Locator;
  readonly cancelButton: Locator;
  readonly confirmButton: Locator;

  constructor(public readonly page: Page) {
    this.page = page;
    this.input = page.getByTestId('confirmation-modal-input');
    this.cancelButton = page.getByTestId('confirmation-modal-cancel-button');
    this.confirmButton = page.getByTestId('confirmation-modal-confirm-button');
  }

  async typePlaceholderToInput() {
    await this.page
      .getByTestId('confirmation-modal-input')
      .fill(
        await this.page
          .getByTestId('confirmation-modal-input')
          .getAttribute('placeholder'),
      );
  }

  async typePhraseToInput(value: string) {
    await this.page.getByTestId('confirmation-modal-input').fill(value);
  }

  async clickCancelButton() {
    await this.cancelButton.click();
  }

  async clickConfirmButton() {
    await this.page.getByTestId('confirmation-modal-confirm-button').click();
  }
}

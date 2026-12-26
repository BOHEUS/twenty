import { type Locator, type Page } from '@playwright/test';

export class CalendarView {
  readonly periodTypeSelect: Locator;
  readonly periodPicker: Locator;
  readonly previousPeriodButton: Locator;
  readonly todayButton: Locator;
  readonly nextPeriodButton: Locator;

  constructor(public readonly page: Page) {
    this.periodTypeSelect = page.getByRole('button', {
      name: /^(Day|Week|Month)$/,
    });
    this.periodPicker = page.getByRole('button', { name: /^\w+ \d{4}$/ });
    this.previousPeriodButton = page.getByRole('button', {
      name: 'Previous period',
      exact: true,
    });
    this.todayButton = page.getByRole('button', { name: 'Today', exact: true });
    this.nextPeriodButton = page.getByRole('button', {
      name: 'Next period',
      exact: true,
    });
  }

  getRecordLink(recordName: string) {
    return this.page.getByRole('link', { name: recordName, exact: true });
  }
}

import { type Locator, type Page } from '@playwright/test';

export class WorkflowRunPage {
  readonly title: Locator;
  readonly seeWorkflowButton: Locator;
  readonly stopButton: Locator;
  readonly fieldsWidget: Locator;
  readonly canvas: Locator;
  readonly statusTag: Locator;
  readonly nodes: Locator;

  constructor(public readonly page: Page) {
    this.title = page.getByTestId('top-bar-title');
    this.seeWorkflowButton = page.getByRole('button', {
      name: 'See Workflow',
      exact: true,
    });
    this.stopButton = page.getByRole('button', { name: 'Stop', exact: true });
    this.fieldsWidget = page.getByTestId('record-fields-widget');
    this.canvas = page.getByTestId('rf__wrapper');
    this.statusTag = page.getByTestId('workflow-run-status');
    this.nodes = page.getByTestId(/^rf__node-/);
  }
}

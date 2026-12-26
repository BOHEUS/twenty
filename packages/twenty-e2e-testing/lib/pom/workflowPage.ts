import { type Locator, type Page } from '@playwright/test';

export class WorkflowPage {
  readonly nameHeading: Locator;
  readonly overviewTab: Locator;
  readonly flowTab: Locator;
  readonly runsTab: Locator;
  readonly moreTabsButton: Locator;
  readonly testWorkflowButton: Locator;
  readonly deactivateVersionButton: Locator;
  readonly canvas: Locator;
  readonly statusTag: Locator;
  readonly triggerNode: Locator;
  readonly nodes: Locator;
  readonly addStepButton: Locator;
  readonly nodeOptionsButton: Locator;
  readonly stepPanel: Locator;
  readonly stepPanelCloseButton: Locator;
  readonly stepPanelBackButton: Locator;
  readonly stepOptionsButton: Locator;
  readonly deleteStepButton: Locator;

  constructor(public readonly page: Page) {
    this.nameHeading = page.getByRole('heading', { level: 3 }).first();
    this.overviewTab = page.getByTestId('tab-overview');
    this.flowTab = page.getByTestId('tab-flow');
    this.runsTab = page.getByTestId('tab-runs');
    this.moreTabsButton = page.getByTestId('tab-tab-more-button');
    this.testWorkflowButton = page.getByRole('button', {
      name: 'Test Workflow',
      exact: true,
    });
    this.deactivateVersionButton = page.getByRole('button', {
      name: 'Deactivate Version',
      exact: true,
    });
    this.canvas = page.getByTestId('rf__wrapper');
    this.statusTag = page.getByTestId('workflow-visualizer-status');
    this.triggerNode = page.getByTestId('rf__node-trigger');
    this.nodes = page.getByTestId(/^rf__node-/);
    this.addStepButton = page.getByRole('button', {
      name: 'Add a step',
      exact: true,
    });
    this.nodeOptionsButton = page.getByRole('button', {
      name: 'Node options',
      exact: true,
    });
    this.stepPanel = page.getByRole('complementary');
    this.stepPanelCloseButton = this.stepPanel.getByRole('button', {
      name: 'Close side panel',
      exact: true,
    });
    this.stepPanelBackButton = this.stepPanel.getByRole('button', {
      name: 'Back',
      exact: true,
    });
    this.stepOptionsButton = this.stepPanel.getByRole('button', {
      name: 'Options',
      exact: true,
    });
    this.deleteStepButton = this.stepPanel.getByRole('button', {
      name: 'Delete',
      exact: true,
    });
  }

  getNode(stepLabel: string) {
    return this.nodes.filter({ hasText: stepLabel });
  }

  getTriggerType(label: string) {
    return this.stepPanel.getByRole('button', { name: label, exact: true });
  }

  getActionType(label: string) {
    return this.stepPanel.getByRole('button', { name: label, exact: true });
  }
}

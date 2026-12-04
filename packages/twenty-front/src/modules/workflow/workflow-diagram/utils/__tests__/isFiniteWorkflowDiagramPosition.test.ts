import { isFiniteWorkflowDiagramPosition } from '@/workflow/workflow-diagram/utils/isFiniteWorkflowDiagramPosition';

describe('isFiniteWorkflowDiagramPosition', () => {
  it('should accept finite coordinates', () => {
    expect(isFiniteWorkflowDiagramPosition({ x: 0, y: -12.5 })).toBe(true);
  });

  it.each([
    { x: NaN, y: 0 },
    { x: 0, y: NaN },
    { x: Infinity, y: 0 },
    { x: 0, y: -Infinity },
  ])('should reject %o', (position) => {
    expect(isFiniteWorkflowDiagramPosition(position)).toBe(false);
  });
});

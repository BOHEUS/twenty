import { type XYPosition } from '@xyflow/react';

export const isFiniteWorkflowDiagramPosition = (
  position: XYPosition,
): boolean => Number.isFinite(position.x) && Number.isFinite(position.y);

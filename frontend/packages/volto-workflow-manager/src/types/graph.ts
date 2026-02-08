import type {
  Workflow,
  WorkflowState,
  WorkflowTransition,
} from './workflow';

export type { Workflow, WorkflowState, WorkflowTransition };

export interface NodeData {
  [key: string]: unknown;
  label: string;
  description?: string;
  isInitial?: boolean;
  isFinal?: boolean;
}

export interface EdgeData {
  [key: string]: unknown;
  label?: string;
  description?: string;
  transitionId?: string;
}

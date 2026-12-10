// The graph draws the workflow the REST API returns: one definition of it.
export type { Workflow, WorkflowState, WorkflowTransition } from './workflow';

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

/**
 * The browser side of the Workflow Manager: one function per operation of the
 * resource route `/@workflow-manager/<operation>`, which the Aurora server
 * runs against the backend with the user's credentials. The components call
 * these, and nothing else reaches the backend.
 */

export const WORKFLOW_MANAGER_ROUTE = '/@workflow-manager';

export class WorkflowManagerError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.name = 'WorkflowManagerError';
    this.status = status;
    this.data = data;
  }
}

/**
 * Calls one operation of the resource route. It resolves with the backend's
 * JSON, and rejects with a `WorkflowManagerError` that carries the status.
 */
export async function callWorkflowManager<T = unknown>(
  operation: string,
  args: unknown[] = [],
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${WORKFLOW_MANAGER_ROUTE}/${operation}`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ args }),
    });
  } catch {
    throw new WorkflowManagerError('Network error', 0, undefined);
  }
  const body = (await response.json().catch(() => null)) as {
    message?: string;
  } | null;
  if (!response.ok) {
    throw new WorkflowManagerError(
      body?.message || `Request failed with status ${response.status}`,
      response.status,
      body,
    );
  }
  return body as T;
}

export const listWorkflows = () => callWorkflowManager('listWorkflows');
export const getWorkflow = (workflowId: string) =>
  callWorkflowManager('getWorkflow', [workflowId]);
export const addWorkflow = (cloneFromWorkflow: string, workflowName: string) =>
  callWorkflowManager('addWorkflow', [cloneFromWorkflow, workflowName]);
export const updateWorkflow = (
  workflowId: string,
  data: { title?: string; description?: string },
) => callWorkflowManager('updateWorkflow', [workflowId, data]);
export const deleteWorkflow = (workflowId: string) =>
  callWorkflowManager('deleteWorkflow', [workflowId]);
export const updateWorkflowSecurity = (workflowId: string) =>
  callWorkflowManager('updateWorkflowSecurity', [workflowId]);
export const assignWorkflow = (workflowId: string, contentType: string) =>
  callWorkflowManager('assignWorkflow', [workflowId, contentType]);
export const validateWorkflow = (workflowId: string) =>
  callWorkflowManager('validateWorkflow', [workflowId]);

export const listStates = (workflowId: string) =>
  callWorkflowManager('listStates', [workflowId]);
export const addState = (workflowId: string, stateData: unknown) =>
  callWorkflowManager('addState', [workflowId, stateData]);
export const updateState = (
  workflowId: string,
  stateId: string,
  stateData: unknown,
) => callWorkflowManager('updateState', [workflowId, stateId, stateData]);
export const deleteState = (
  workflowId: string,
  stateId: string,
  data: { replacement_state_id?: string } = {},
) => callWorkflowManager('deleteState', [workflowId, stateId, data]);

export const listTransitions = (workflowId: string) =>
  callWorkflowManager('listTransitions', [workflowId]);
export const getTransition = (workflowId: string, transitionId: string) =>
  callWorkflowManager('getTransition', [workflowId, transitionId]);
export const addTransition = (
  workflowId: string,
  transitionId: string,
  payload: unknown,
) => callWorkflowManager('addTransition', [workflowId, transitionId, payload]);
export const updateTransition = (
  workflowId: string,
  transitionId: string,
  payload: unknown,
) =>
  callWorkflowManager('updateTransition', [workflowId, transitionId, payload]);
export const deleteTransition = (workflowId: string, transitionId: string) =>
  callWorkflowManager('deleteTransition', [workflowId, transitionId]);

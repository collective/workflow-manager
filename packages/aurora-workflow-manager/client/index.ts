import { apiRequest } from '@plone/client';
import type PloneClient from '@plone/client';

/**
 * The plone.restapi endpoints of `collective.workflowmanager`, as methods of
 * the Plone client of the request. The Aurora server calls them through the
 * resource route `/@workflow-manager/<operation>`, so the browser never talks
 * to the backend itself, and the user's credentials stay on the server.
 */
async function call(
  this: PloneClient,
  method: string,
  path: string,
  data?: unknown,
): Promise<unknown> {
  const response = await apiRequest(method, path, {
    config: this.config,
    data,
  });
  return response.data;
}

// Workflows

export function listWorkflows(this: PloneClient) {
  return call.call(this, 'get', '/@workflows');
}

export function getWorkflow(this: PloneClient, workflowId: string) {
  return call.call(this, 'get', `/@workflows/${workflowId}`);
}

export function addWorkflow(
  this: PloneClient,
  cloneFromWorkflow: string,
  workflowName: string,
) {
  return call.call(this, 'post', '/@workflows', {
    'clone-from-workflow': cloneFromWorkflow,
    'workflow-name': workflowName,
  });
}

export function updateWorkflow(
  this: PloneClient,
  workflowId: string,
  data: { title?: string; description?: string },
) {
  return call.call(this, 'patch', `/@workflows/${workflowId}`, data);
}

export function deleteWorkflow(this: PloneClient, workflowId: string) {
  return call.call(this, 'delete', `/@workflows/${workflowId}`);
}

export function updateWorkflowSecurity(this: PloneClient, workflowId: string) {
  return call.call(this, 'post', `/@update-security/${workflowId}`, {});
}

export function assignWorkflow(
  this: PloneClient,
  workflowId: string,
  contentType: string,
) {
  return call.call(this, 'post', `/@workflow-assign/${workflowId}`, {
    type_id: contentType,
  });
}

export function validateWorkflow(this: PloneClient, workflowId: string) {
  return call.call(this, 'get', `/@sanity-check/${workflowId}`);
}

// States

export function listStates(this: PloneClient, workflowId: string) {
  return call.call(this, 'get', `/@states/${workflowId}`);
}

export function addState(
  this: PloneClient,
  workflowId: string,
  stateData: unknown,
) {
  return call.call(this, 'post', `/@states/${workflowId}`, stateData);
}

export function updateState(
  this: PloneClient,
  workflowId: string,
  stateId: string,
  stateData: unknown,
) {
  return call.call(
    this,
    'patch',
    `/@states/${workflowId}/${stateId}`,
    stateData,
  );
}

export function deleteState(
  this: PloneClient,
  workflowId: string,
  stateId: string,
  data: { replacement_state_id?: string } = {},
) {
  return call.call(this, 'delete', `/@states/${workflowId}/${stateId}`, data);
}

// Transitions

export function listTransitions(this: PloneClient, workflowId: string) {
  return call.call(this, 'get', `/@transitions/${workflowId}`);
}

export function getTransition(
  this: PloneClient,
  workflowId: string,
  transitionId: string,
) {
  return call.call(this, 'get', `/@transition/${workflowId}/${transitionId}`);
}

export function addTransition(
  this: PloneClient,
  workflowId: string,
  transitionId: string,
  payload: unknown,
) {
  return call.call(
    this,
    'post',
    `/@transitions/${workflowId}/${transitionId}`,
    payload,
  );
}

export function updateTransition(
  this: PloneClient,
  workflowId: string,
  transitionId: string,
  payload: unknown,
) {
  return call.call(
    this,
    'patch',
    `/@transitions/${workflowId}/${transitionId}`,
    payload,
  );
}

export function deleteTransition(
  this: PloneClient,
  workflowId: string,
  transitionId: string,
) {
  return call.call(
    this,
    'delete',
    `/@transitions/${workflowId}/${transitionId}`,
  );
}

/** The operations the resource route accepts, by name. */
export const workflowManagerEndpoints = {
  listWorkflows,
  getWorkflow,
  addWorkflow,
  updateWorkflow,
  deleteWorkflow,
  updateWorkflowSecurity,
  assignWorkflow,
  validateWorkflow,
  listStates,
  addState,
  updateState,
  deleteState,
  listTransitions,
  getTransition,
  addTransition,
  updateTransition,
  deleteTransition,
};

export type WorkflowManagerOperation = keyof typeof workflowManagerEndpoints;

export const clientEndpoints = workflowManagerEndpoints;

declare module '@plone/client' {
  interface PloneClientExtensions {
    listWorkflows: typeof listWorkflows;
    getWorkflow: typeof getWorkflow;
    addWorkflow: typeof addWorkflow;
    updateWorkflow: typeof updateWorkflow;
    deleteWorkflow: typeof deleteWorkflow;
    updateWorkflowSecurity: typeof updateWorkflowSecurity;
    assignWorkflow: typeof assignWorkflow;
    validateWorkflow: typeof validateWorkflow;
    listStates: typeof listStates;
    addState: typeof addState;
    updateState: typeof updateState;
    deleteState: typeof deleteState;
    listTransitions: typeof listTransitions;
    getTransition: typeof getTransition;
    addTransition: typeof addTransition;
    updateTransition: typeof updateTransition;
    deleteTransition: typeof deleteTransition;
  }
}

/**
 * The action creators are the add-on's contract with the REST API of
 * collective.workflowmanager: each one names the service, the method and
 * the body. The backend tests exercise the same paths.
 */
import { describe, expect, it } from 'vitest';
import {
  addState,
  addTransition,
  addWorkflow,
  assignWorkflow,
  clearValidation,
  clearWorkflowSelection,
  deleteState,
  deleteTransition,
  deleteWorkflow,
  getTransitionDetails,
  getWorkflow,
  getWorkflows,
  listStates,
  listTransitions,
  selectWorkflowItem,
  updateState,
  updateTransition,
  updateWorkflow,
  updateWorkflowSecurity,
  validateWorkflow,
} from './index';

const WF = 'my_workflow';

describe('requests to the REST API', () => {
  it.each([
    ['getWorkflows', getWorkflows(), 'GET_WORKFLOWS', 'get', '/@workflows'],
    [
      'getWorkflow',
      getWorkflow(WF),
      'GET_WORKFLOW',
      'get',
      `/@workflows/${WF}`,
    ],
    [
      'addWorkflow',
      addWorkflow('simple_publication_workflow', 'My workflow'),
      'ADD_WORKFLOW',
      'post',
      '/@workflows',
    ],
    [
      'updateWorkflow',
      updateWorkflow(WF, { title: 'New title' }),
      'UPDATE_WORKFLOW',
      'patch',
      `/@workflows/${WF}`,
    ],
    [
      'deleteWorkflow',
      deleteWorkflow(WF),
      'DELETE_WORKFLOW',
      'del',
      `/@workflows/${WF}`,
    ],
    [
      'updateWorkflowSecurity',
      updateWorkflowSecurity(WF),
      'UPDATE_WORKFLOW_SECURITY',
      'post',
      `/@workflows/${WF}/@update-security`,
    ],
    [
      'assignWorkflow',
      assignWorkflow(WF, 'Document'),
      'ASSIGN_WORKFLOW',
      'post',
      `/@workflow-assign/${WF}`,
    ],
    [
      'validateWorkflow',
      validateWorkflow(WF),
      'VALIDATE_WORKFLOW',
      'get',
      `/@sanity-check/${WF}`,
    ],
    ['listStates', listStates(WF), 'LIST_STATES', 'get', `/@states/${WF}`],
    [
      'addState',
      addState(WF, { title: 'Archived' }),
      'ADD_STATE',
      'post',
      `/@states/${WF}`,
    ],
    [
      'updateState',
      updateState(WF, 'private', { title: 'Draft' }),
      'UPDATE_STATE',
      'patch',
      `/@states/${WF}/private`,
    ],
    [
      'deleteState',
      deleteState(WF, 'pending'),
      'DELETE_STATE',
      'del',
      `/@states/${WF}/pending`,
    ],
    [
      'listTransitions',
      listTransitions(WF),
      'LIST_TRANSITIONS',
      'get',
      `/@transitions/${WF}`,
    ],
    [
      'getTransitionDetails',
      getTransitionDetails(WF, 'publish'),
      'GET_TRANSITION',
      'get',
      `/@transitions/${WF}/publish`,
    ],
    [
      'addTransition',
      addTransition(WF, 'archive', { title: 'Archive' } as never),
      'ADD_TRANSITION',
      'post',
      `/@transitions/${WF}/archive`,
    ],
    [
      'updateTransition',
      updateTransition(WF, 'publish', { title: 'Go live' } as never),
      'UPDATE_TRANSITION',
      'patch',
      `/@transitions/${WF}/publish`,
    ],
    [
      'deleteTransition',
      deleteTransition(WF, 'publish'),
      'DELETE_TRANSITION',
      'del',
      `/@transitions/${WF}/publish`,
    ],
  ])('%s', (_name, action, type, op, path) => {
    expect(action.type).toBe(type);
    expect(action.request).toMatchObject({ op, path });
  });
});

describe('request bodies', () => {
  it('addWorkflow names the workflow to clone and the new title', () => {
    expect(
      addWorkflow('simple_publication_workflow', 'My workflow').request.data,
    ).toEqual({
      'clone-from-workflow': 'simple_publication_workflow',
      'workflow-name': 'My workflow',
    });
  });

  it('assignWorkflow sends the content type', () => {
    expect(assignWorkflow(WF, 'Document').request.data).toEqual({
      type_id: 'Document',
    });
  });

  it('deleteState sends an empty body by default', () => {
    expect(deleteState(WF, 'pending').request.data).toEqual({});
  });

  it('deleteState sends the replacement state', () => {
    expect(
      deleteState(WF, 'pending', { replacement_state_id: 'private' }).request
        .data,
    ).toEqual({ replacement_state_id: 'private' });
  });

  it('addTransition carries its ids in meta', () => {
    expect(
      addTransition(WF, 'archive', { title: 'Archive' } as never).meta,
    ).toEqual({ workflowId: WF, transitionId: 'archive' });
  });
});

describe('local actions', () => {
  it('selectWorkflowItem carries the item', () => {
    expect(selectWorkflowItem({ kind: 'state', id: 'private' })).toEqual({
      type: 'SELECT_WORKFLOW_ITEM',
      payload: { kind: 'state', id: 'private' },
    });
  });

  it.each([
    ['clearValidation', clearValidation(), 'CLEAR_VALIDATION'],
    [
      'clearWorkflowSelection',
      clearWorkflowSelection(),
      'CLEAR_WORKFLOW_SELECTION',
    ],
  ])('%s', (_name, action, type) => {
    expect(action).toEqual({ type });
  });
});

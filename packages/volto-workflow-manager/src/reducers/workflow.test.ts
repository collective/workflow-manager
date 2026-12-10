import { describe, expect, it } from 'vitest';
import workflow from './workflow';
import type { Workflow, WorkflowReduxState } from '../types/workflow';

function item(id: string, assigned_types: string[] = []): Workflow {
  return {
    id,
    title: id,
    description: '',
    assigned_types,
    initial_state: 'private',
    states: [],
    transitions: [],
  };
}

function withItems(items: Workflow[]): WorkflowReduxState {
  const initial = workflow(undefined, { type: '@@INIT' });
  return { ...initial, workflows: { ...initial.workflows, items } };
}

describe('workflow reducer', () => {
  it('starts empty', () => {
    const state = workflow(undefined, { type: '@@INIT' });
    expect(state.workflows.items).toEqual([]);
    expect(state.workflow.currentWorkflow).toBeNull();
    expect(state.selectedItem).toBeNull();
  });

  it('loads the list of workflows', () => {
    let state = workflow(undefined, { type: 'GET_WORKFLOWS_PENDING' });
    expect(state.workflows.loading).toBe(true);
    state = workflow(state, {
      type: 'GET_WORKFLOWS_SUCCESS',
      result: { workflows: [item('one'), item('two')] },
    });
    expect(state.workflows).toMatchObject({ loading: false, loaded: true });
    expect(state.workflows.items.map((wf) => wf.id)).toEqual(['one', 'two']);
  });

  it('keeps the error when the list fails', () => {
    const state = workflow(withItems([item('one')]), {
      type: 'GET_WORKFLOWS_FAIL',
      error: 'boom',
    });
    expect(state.workflows).toMatchObject({ error: 'boom', items: [] });
  });

  it('remembers the workflow it created', () => {
    const state = workflow(undefined, {
      type: 'ADD_WORKFLOW_SUCCESS',
      result: { workflow_id: 'my_workflow' },
    });
    expect(state.lastCreatedWorkflowId).toBe('my_workflow');
    expect(state.workflows.loaded).toBe(false);
  });

  it('drops a deleted workflow from the list', () => {
    const state = workflow(withItems([item('one'), item('two')]), {
      type: 'DELETE_WORKFLOW_SUCCESS',
      meta: { workflowId: 'one' },
    });
    expect(state.workflows.items.map((wf) => wf.id)).toEqual(['two']);
  });

  it('replaces an updated workflow in the list', () => {
    const updated = { ...item('one'), title: 'New title' };
    const state = workflow(withItems([item('one'), item('two')]), {
      type: 'UPDATE_WORKFLOW_SUCCESS',
      result: updated,
    });
    expect(state.workflows.items[0].title).toBe('New title');
    expect(state.workflows.items[1].title).toBe('two');
  });

  it.each([
    ['a new type', ['Event'], ['Event', 'Document']],
    ['a type already assigned', ['Document'], ['Document']],
  ])('assigns %s', (_name, before, after) => {
    const state = workflow(withItems([item('one', before), item('two')]), {
      type: 'ASSIGN_WORKFLOW_SUCCESS',
      result: { workflow: 'one', type: 'Document' },
    });
    expect(state.workflows.items[0].assigned_types).toEqual(after);
    expect(state.workflows.items[1].assigned_types).toEqual([]);
  });

  it('selects and clears an item', () => {
    let state = workflow(undefined, {
      type: 'SELECT_WORKFLOW_ITEM',
      payload: { kind: 'state', id: 'private' },
    });
    expect(state.selectedItem).toEqual({ kind: 'state', id: 'private' });
    state = workflow(state, { type: 'CLEAR_WORKFLOW_SELECTION' });
    expect(state.selectedItem).toBeNull();
  });
});

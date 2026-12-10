import { describe, expect, it } from 'vitest';
import type { Transition } from '@plone-collective/workflow-manager-core/types/transition';
import type { StateObject } from '@plone-collective/workflow-manager-core/types/state';
import { workflowFixture } from '../fixtures';
import {
  toTransitionPayload,
  transitionIdFromTitle,
  transitionToData,
  validateTransitionTitle,
} from './transitionForm';

const submit: Transition = {
  id: 'submit',
  title: 'Submit for review',
  description: 'Send the draft to the reviewers.',
  new_state_id: 'published',
  trigger_type: 1,
  guard: {
    roles: ['Editor'],
    groups: ['AuthenticatedUsers'],
    permissions: ['View'],
    expr: 'python:True',
  },
};

const states: StateObject[] = [
  {
    id: 'draft',
    title: 'Draft',
    description: '',
    transitions: ['submit'],
    permission_roles: {},
    group_roles: {},
  },
  {
    id: 'review',
    title: 'Review',
    description: '',
    transitions: [],
    permission_roles: {},
    group_roles: {},
  },
];

describe('transitionToData', () => {
  it('reads the properties, the guards and the source states', () => {
    expect(transitionToData(submit, states)).toEqual({
      properties: {
        title: 'Submit for review',
        description: 'Send the draft to the reviewers.',
        new_state_id: 'published',
        trigger_type: false,
      },
      guards: {
        roles: ['Editor'],
        groups: ['AuthenticatedUsers'],
        permissions: ['View'],
        expr: 'python:True',
      },
      sourceStates: { selected: ['draft'] },
    });
  });

  it('reads trigger_type 0 as an automatic trigger', () => {
    const data = transitionToData({ ...submit, trigger_type: 0 }, states);
    expect(data.properties.trigger_type).toBe(true);
  });

  it('fills the missing fields with empty values', () => {
    const bare = {
      id: 'bare',
      title: 'Bare',
      new_state_id: '',
    } as unknown as Transition;
    expect(transitionToData(bare, [])).toEqual({
      properties: {
        title: 'Bare',
        description: '',
        new_state_id: null,
        trigger_type: false,
      },
      guards: { roles: [], groups: [], permissions: [], expr: '' },
      sourceStates: { selected: [] },
    });
  });
});

describe('toTransitionPayload', () => {
  it('maps the automatic trigger back to trigger_type 0 or 1', () => {
    const data = transitionToData(submit, states);
    expect(toTransitionPayload('submit', data).trigger_type).toBe(1);
    const auto = {
      ...data,
      properties: { ...data.properties, trigger_type: true },
    };
    expect(toTransitionPayload('submit', auto).trigger_type).toBe(0);
  });

  it('sends the guards and the selected source states', () => {
    const data = transitionToData(submit, states);
    const payload = toTransitionPayload('submit', {
      ...data,
      sourceStates: { selected: ['draft', 'review'] },
    });
    expect(payload).toEqual({
      id: 'submit',
      title: 'Submit for review',
      description: 'Send the draft to the reviewers.',
      new_state_id: 'published',
      trigger_type: 1,
      guard: {
        roles: ['Editor'],
        groups: ['AuthenticatedUsers'],
        permissions: ['View'],
        expr: 'python:True',
      },
      states_with_this_transition: ['draft', 'review'],
    });
  });
});

describe('transitionIdFromTitle', () => {
  it('trims, joins the words with underscores and lowers the case', () => {
    expect(transitionIdFromTitle('  Submit   For Review ')).toBe(
      'submit_for_review',
    );
  });
});

describe('validateTransitionTitle', () => {
  it('requires a title', () => {
    expect(validateTransitionTitle('   ', workflowFixture)).toBe('required');
  });

  it('asks for at least two characters', () => {
    expect(validateTransitionTitle('a', workflowFixture)).toBe('tooShort');
  });

  it('refuses a title whose id is taken', () => {
    expect(validateTransitionTitle('Submit', workflowFixture)).toBe('exists');
  });

  it('refuses a title whose name is taken, whatever the case', () => {
    expect(validateTransitionTitle('submit FOR review', workflowFixture)).toBe(
      'exists',
    );
  });

  it('accepts a new title', () => {
    expect(validateTransitionTitle('Publish now', workflowFixture)).toBeNull();
  });
});

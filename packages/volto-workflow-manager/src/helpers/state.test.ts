import { describe, expect, it } from 'vitest';
import { isDestinationOf, replacementChoices } from './state';

describe('isDestinationOf', () => {
  const transitions = [
    { id: 'submit', new_state_id: 'pending' },
    { id: 'publish', new_state_id: 'published' },
  ];

  it('is true when a transition leads to the state', () => {
    expect(isDestinationOf(transitions, 'pending')).toBe(true);
  });

  it('is false when no transition leads to the state', () => {
    expect(isDestinationOf(transitions, 'private')).toBe(false);
  });

  it('is false when there are no transitions', () => {
    expect(isDestinationOf([], 'pending')).toBe(false);
  });
});

describe('replacementChoices', () => {
  const states = [
    { id: 'private', title: 'Private' },
    { id: 'pending', title: 'Pending' },
    { id: 'published', title: 'Published' },
  ];

  it('offers every state but the one being deleted', () => {
    expect(replacementChoices(states, 'pending')).toEqual([
      { id: 'private', title: 'Private' },
      { id: 'published', title: 'Published' },
    ]);
  });

  it('offers nothing when the state is the only one', () => {
    expect(replacementChoices([states[0]], 'private')).toEqual([]);
  });
});

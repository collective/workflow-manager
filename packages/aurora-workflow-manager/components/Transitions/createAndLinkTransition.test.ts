import { beforeEach, describe, expect, it, vi } from 'vitest';
import { addTransition, updateState } from '../../api';
import { workflowFixture } from '../fixtures';
import { createAndLinkTransition } from './createAndLinkTransition';

vi.mock('../../api', () => ({
  addTransition: vi.fn(),
  updateState: vi.fn(),
}));

const payload = { title: 'Publish now', new_state_id: 'published' };

describe('createAndLinkTransition', () => {
  beforeEach(() => {
    vi.mocked(addTransition).mockReset().mockResolvedValue({});
    vi.mocked(updateState).mockReset().mockResolvedValue({});
  });

  it('adds the transition and lists it among the transitions of its source state', async () => {
    await createAndLinkTransition(
      workflowFixture,
      'publish_now',
      payload,
      'draft',
    );

    expect(addTransition).toHaveBeenCalledWith(
      'review_workflow',
      'publish_now',
      payload,
    );
    expect(updateState).toHaveBeenCalledWith('review_workflow', 'draft', {
      id: 'draft',
      transitions: ['submit', 'publish_now'],
    });
  });

  it('only adds the transition when there is no source state', async () => {
    await createAndLinkTransition(
      workflowFixture,
      'publish_now',
      payload,
      null,
    );

    expect(addTransition).toHaveBeenCalledTimes(1);
    expect(updateState).not.toHaveBeenCalled();
  });

  it('stops when adding the transition fails', async () => {
    const error = new Error('Conflict');
    vi.mocked(addTransition).mockRejectedValue(error);

    await expect(
      createAndLinkTransition(workflowFixture, 'publish_now', payload, 'draft'),
    ).rejects.toBe(error);
    expect(updateState).not.toHaveBeenCalled();
  });
});

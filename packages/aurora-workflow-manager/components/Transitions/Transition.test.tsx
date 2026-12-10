import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { deleteTransition, listStates, listTransitions } from '../../api';
import { notify } from '../../helpers/notify';
import { workflowFixture } from '../fixtures';
import Transition from './Transition';

vi.mock('../../api', () => ({
  listTransitions: vi.fn(),
  listStates: vi.fn(),
  deleteTransition: vi.fn(),
}));

vi.mock('../../helpers/notify', () => ({
  notify: vi.fn(),
}));

const transitionsResponse = {
  workflow_id: 'review_workflow',
  workflow_title: 'Review workflow',
  transitions: [
    {
      id: 'submit',
      title: 'Submit for review',
      description: 'Send the draft to the reviewers.',
      new_state_id: 'published',
      trigger_type: 1,
      guard: { roles: ['Editor'], groups: [], permissions: [], expr: '' },
    },
  ],
};

const statesResponse = {
  workflow_id: 'review_workflow',
  workflow_title: 'Review workflow',
  initial_state: 'draft',
  states: [
    {
      id: 'draft',
      title: 'Draft',
      description: '',
      transitions: ['submit'],
      permission_roles: {},
      group_roles: {},
    },
    {
      id: 'published',
      title: 'Published',
      description: '',
      transitions: [],
      permission_roles: {},
      group_roles: {},
    },
  ],
};

function renderTransition(onDataChange = vi.fn(), isDisabled = false) {
  render(
    <Transition
      workflowId="review_workflow"
      workflow={workflowFixture}
      onDataChange={onDataChange}
      isDisabled={isDisabled}
    />,
  );
  return onDataChange;
}

/** Opens the picker and chooses a transition by its title. */
async function chooseTransition(title: string) {
  const picker = await screen.findByRole('button', {
    name: /Choose transition/,
  });
  fireEvent.click(picker);
  fireEvent.click(screen.getByRole('option', { name: title }));
}

describe('Transition', () => {
  beforeEach(() => {
    vi.mocked(listTransitions)
      .mockReset()
      .mockResolvedValue(transitionsResponse);
    vi.mocked(listStates).mockReset().mockResolvedValue(statesResponse);
    vi.mocked(deleteTransition).mockReset().mockResolvedValue({});
    vi.mocked(notify).mockReset();
  });

  it('loads the transitions and shows the properties of the chosen one', async () => {
    renderTransition();

    await chooseTransition('Submit for review');

    expect(listTransitions).toHaveBeenCalledWith('review_workflow');
    expect(listStates).toHaveBeenCalledWith('review_workflow');
    expect(await screen.findByRole('textbox', { name: /Title/ })).toHaveValue(
      'Submit for review',
    );
  });

  it('reports no change until a field is edited, then the update payload', async () => {
    const onDataChange = renderTransition();
    expect(onDataChange).toHaveBeenLastCalledWith(null);

    await chooseTransition('Submit for review');
    const title = await screen.findByRole('textbox', { name: /Title/ });
    expect(onDataChange).toHaveBeenLastCalledWith(null);

    fireEvent.change(title, { target: { value: 'Send to review' } });

    expect(onDataChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        id: 'submit',
        title: 'Send to review',
        new_state_id: 'published',
        trigger_type: 1,
        guard: expect.objectContaining({ roles: ['Editor'] }),
        states_with_this_transition: ['draft'],
      }),
    );
  });

  it('deletes the chosen transition once the user confirms it', async () => {
    renderTransition();
    await chooseTransition('Submit for review');

    fireEvent.click(
      await screen.findByRole('button', { name: 'Delete transition' }),
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Delete' }));

    await waitFor(() =>
      expect(deleteTransition).toHaveBeenCalledWith(
        'review_workflow',
        'submit',
      ),
    );
    expect(notify).toHaveBeenCalledWith('Transition deleted.');
  });

  it('shows the error when the transitions can not be loaded', async () => {
    vi.mocked(listTransitions).mockRejectedValue(new Error('Forbidden'));

    renderTransition();

    expect(await screen.findByRole('alert')).toHaveTextContent('Forbidden');
  });
});

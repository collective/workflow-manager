import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { deleteState, listStates, listTransitions } from '../../api';
import { notify } from '../../helpers/notify';
import { workflowFixture } from '../fixtures';
import State from './State';

vi.mock('../../api', () => ({
  listStates: vi.fn(),
  listTransitions: vi.fn(),
  deleteState: vi.fn(),
}));

vi.mock('../../helpers/notify', () => ({
  notify: vi.fn(),
}));

const statesResponse = {
  workflow_id: 'review_workflow',
  workflow_title: 'Review workflow',
  initial_state: 'draft',
  states: [
    {
      id: 'draft',
      title: 'Draft',
      description: 'Being written.',
      transitions: ['submit'],
      permission_roles: { View: ['Anonymous', 'Editor'] },
      group_roles: { AuthenticatedUsers: ['Editor'] },
    },
    {
      id: 'published',
      title: 'Published',
      description: 'Visible to everyone.',
      transitions: [],
      permission_roles: {},
      group_roles: {},
    },
  ],
};

const transitionsResponse = {
  workflow_id: 'review_workflow',
  transitions: [
    { id: 'submit', title: 'Submit for review', new_state_id: 'published' },
  ],
};

function renderState(props: { isDisabled?: boolean } = {}) {
  const onDataChange = vi.fn();
  const onChanged = vi.fn();
  render(
    <State
      workflowId="review_workflow"
      workflow={workflowFixture}
      onDataChange={onDataChange}
      onChanged={onChanged}
      isDisabled={props.isDisabled ?? false}
    />,
  );
  return { onDataChange, onChanged };
}

async function chooseState(name: string) {
  fireEvent.click(await screen.findByRole('button', { name: /Choose state/ }));
  fireEvent.click(await screen.findByRole('option', { name }));
}

describe('State', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listStates).mockResolvedValue(statesResponse);
    vi.mocked(listTransitions).mockResolvedValue(transitionsResponse);
  });

  it('loads the states and the transitions of the workflow', async () => {
    renderState();
    await chooseState('Draft');
    expect(listStates).toHaveBeenCalledWith('review_workflow');
    expect(listTransitions).toHaveBeenCalledWith('review_workflow');
  });

  it('does not let a state be chosen while the editor is disabled', async () => {
    renderState({ isDisabled: true });
    expect(
      await screen.findByRole('button', { name: /Choose state/ }),
    ).toBeDisabled();
  });

  it('reports the edited title of the chosen state', async () => {
    const { onDataChange } = renderState();
    await chooseState('Draft');

    const title = await screen.findByRole('textbox', { name: 'Title' });
    expect(title).toHaveValue('Draft');
    fireEvent.change(title, { target: { value: 'Drafting' } });

    await waitFor(() =>
      expect(onDataChange).toHaveBeenLastCalledWith({
        id: 'draft',
        title: 'Drafting',
        description: 'Being written.',
        is_initial_state: true,
        transitions: ['submit'],
        permission_roles: { View: ['Anonymous', 'Editor'] },
        group_roles: { AuthenticatedUsers: ['Editor'] },
      }),
    );
  });

  it('reports no payload while the chosen state is unchanged', async () => {
    const { onDataChange } = renderState();
    await chooseState('Draft');
    await screen.findByRole('textbox', { name: 'Title' });
    expect(onDataChange).toHaveBeenLastCalledWith(null);
  });

  it('deletes the chosen state after the confirmation', async () => {
    vi.mocked(deleteState).mockResolvedValue({
      status: 'ok',
      message: 'State deleted',
    });
    const { onChanged } = renderState();
    await chooseState('Draft');

    fireEvent.click(
      await screen.findByRole('button', { name: 'Delete state' }),
    );
    const confirm = await screen.findByRole('button', { name: 'Delete' });
    await act(async () => {
      fireEvent.click(confirm);
    });

    expect(deleteState).toHaveBeenCalledWith('review_workflow', 'draft', {});
    expect(notify).toHaveBeenCalledWith('State deleted.', 'success');
    expect(onChanged).toHaveBeenCalledTimes(1);
  });

  it('deletes a state that a transition leads to only with the replacement chosen', async () => {
    vi.mocked(deleteState).mockResolvedValue({
      status: 'ok',
      message: 'State deleted',
    });
    renderState();
    // The transition "submit" leads to "Published", so it needs a replacement.
    await chooseState('Published');

    fireEvent.click(
      await screen.findByRole('button', { name: 'Delete state' }),
    );
    const confirm = await screen.findByRole('button', { name: 'Delete' });
    expect(confirm).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: /Replacement state/ }));
    fireEvent.click(await screen.findByRole('option', { name: 'Draft' }));
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    });

    expect(deleteState).toHaveBeenCalledWith('review_workflow', 'published', {
      replacement_state_id: 'draft',
    });
  });

  it('shows the error when the chosen state cannot be deleted', async () => {
    vi.mocked(deleteState).mockRejectedValue(
      new Error('The state is used by a transition.'),
    );
    renderState();
    await chooseState('Draft');

    fireEvent.click(
      await screen.findByRole('button', { name: 'Delete state' }),
    );
    await act(async () => {
      fireEvent.click(await screen.findByRole('button', { name: 'Delete' }));
    });

    expect(notify).toHaveBeenCalledWith(
      'The state could not be deleted: The state is used by a transition.',
      'error',
    );
  });

  it('shows the error when the states cannot be loaded', async () => {
    vi.mocked(listStates).mockRejectedValue(new Error('Catalog down'));
    renderState();
    expect(
      await screen.findByText('The states could not be loaded: Catalog down'),
    ).toBeInTheDocument();
  });
});

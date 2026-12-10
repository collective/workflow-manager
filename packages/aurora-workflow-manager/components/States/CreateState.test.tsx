import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { addState, getWorkflow } from '../../api';
import { notify } from '../../helpers/notify';
import { workflowFixture } from '../fixtures';
import CreateState from './CreateState';

vi.mock('../../api', () => ({
  addState: vi.fn(),
  getWorkflow: vi.fn(),
}));

vi.mock('../../helpers/notify', () => ({
  notify: vi.fn(),
}));

function renderCreate(onClose = vi.fn(), onCreated = vi.fn()) {
  render(
    <CreateState
      workflowId="review_workflow"
      isOpen
      onClose={onClose}
      onCreated={onCreated}
    />,
  );
  return { onClose, onCreated };
}

const addButton = () => screen.getByRole('button', { name: 'Add State' });
const nameField = () => screen.getByRole('textbox', { name: /State Name/ });

async function typeName(value: string) {
  await act(async () => {
    fireEvent.change(nameField(), { target: { value } });
  });
}

describe('CreateState', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getWorkflow).mockResolvedValue(workflowFixture);
    vi.mocked(addState).mockResolvedValue({
      status: 'ok',
      message: 'State added',
      state: {
        id: 'review',
        title: 'Review',
        description: '',
        transitions: [],
        permission_roles: {},
        group_roles: {},
      },
    });
  });

  it('loads the workflow it adds the state to', async () => {
    renderCreate();
    await screen.findByText(/Review workflow/);
    expect(getWorkflow).toHaveBeenCalledWith('review_workflow');
  });

  it('keeps Add State disabled until the name is valid', async () => {
    renderCreate();
    await screen.findByText(/Review workflow/);
    expect(addButton()).toBeDisabled();

    await typeName('Review');
    expect(addButton()).toBeEnabled();
  });

  it('refuses a name that another state of the workflow already has', async () => {
    renderCreate();
    await screen.findByText(/Review workflow/);

    await typeName('draft');
    expect(
      screen.getByText('A state with this title already exists'),
    ).toBeInTheDocument();
    expect(addButton()).toBeDisabled();
  });

  it('adds the state with its description and clone source, then closes', async () => {
    const { onClose, onCreated } = renderCreate();
    await screen.findByText(/Review workflow/);

    fireEvent.click(
      screen.getByRole('button', { name: /Clone from existing state/ }),
    );
    fireEvent.click(await screen.findByRole('option', { name: 'Published' }));
    await typeName('Review');
    fireEvent.change(screen.getByRole('textbox', { name: /Description/ }), {
      target: { value: 'For reviewers' },
    });

    await act(async () => {
      fireEvent.click(addButton());
    });

    expect(addState).toHaveBeenCalledWith('review_workflow', {
      title: 'Review',
      description: 'For reviewers',
      clone_from_id: 'published',
    });
    expect(notify).toHaveBeenCalledWith(
      'State Created. The new state has been added successfully.',
      'success',
    );
    expect(onCreated).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(onClose).toHaveBeenCalled(), { timeout: 3000 });
  });

  it('shows the error when the state cannot be added, and stays open', async () => {
    vi.mocked(addState).mockRejectedValue(new Error('Boom'));
    const { onClose } = renderCreate();
    await screen.findByText(/Review workflow/);

    await typeName('Review');
    await act(async () => {
      fireEvent.click(addButton());
    });

    expect(notify).toHaveBeenCalledWith('State Creation Failed: Boom', 'error');
    expect(onClose).not.toHaveBeenCalled();
    expect(addButton()).toBeEnabled();
  });
});

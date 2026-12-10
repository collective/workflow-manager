import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { validateWorkflow } from '../../api';
import { notify } from '../../helpers/notify';
import { workflowFixture } from '../fixtures';
import ActionsToolbar from './ActionsToolbar';

vi.mock('../../api', () => ({
  validateWorkflow: vi.fn(),
  assignWorkflow: vi.fn(),
  updateWorkflowSecurity: vi.fn(),
}));

vi.mock('../../helpers/notify', () => ({
  notify: vi.fn(),
}));

// The create dialogs belong to the States and Transitions sections: here they
// only show whether they were asked to open.
vi.mock('../States/CreateState', async () => {
  const { createElement } = await import('react');
  return {
    default: ({ isOpen }: { isOpen: boolean }) =>
      isOpen ? createElement('div', null, 'Create state dialog') : null,
  };
});

vi.mock('../Transitions/CreateTransition', async () => {
  const { createElement } = await import('react');
  return {
    default: ({ isOpen }: { isOpen: boolean }) =>
      isOpen ? createElement('div', null, 'Create transition dialog') : null,
  };
});

const clean = {
  state_errors: [],
  transition_errors: [],
  initial_state_error: false,
};

const broken = {
  state_errors: [{ id: 'draft', title: 'Draft', error: 'No roles.' }],
  transition_errors: [],
  initial_state_error: false,
};

function renderToolbar() {
  const onAssigned = vi.fn();
  render(
    <ActionsToolbar
      workflowId={workflowFixture.id}
      workflow={workflowFixture}
      onChanged={onAssigned}
    />,
  );
  return { onAssigned };
}

describe('ActionsToolbar', () => {
  beforeEach(() => {
    vi.mocked(validateWorkflow).mockReset();
    vi.mocked(notify).mockClear();
  });

  it('runs the sanity check and reports the errors it found', async () => {
    vi.mocked(validateWorkflow).mockResolvedValue({ errors: broken });
    renderToolbar();

    fireEvent.click(screen.getByRole('button', { name: /Sanity Check/ }));

    await waitFor(() =>
      expect(notify).toHaveBeenCalledWith(
        'Errors were found. Click "View Results" for details.',
        'error',
      ),
    );
    expect(validateWorkflow).toHaveBeenCalledWith('review_workflow');
    expect(
      screen.getByRole('button', { name: 'View Validation Errors' }),
    ).toBeInTheDocument();
  });

  it('reports a clean workflow, with the results still one click away', async () => {
    vi.mocked(validateWorkflow).mockResolvedValue({ errors: clean });
    renderToolbar();

    fireEvent.click(screen.getByRole('button', { name: /Sanity Check/ }));

    await waitFor(() =>
      expect(notify).toHaveBeenCalledWith(
        'No errors found in the workflow.',
        'success',
      ),
    );
    expect(
      screen.getByRole('button', { name: 'View Validation Results' }),
    ).toBeInTheDocument();
  });

  it('shows the check as running, and blocks a second one', async () => {
    let finish: (value: unknown) => void = () => {};
    vi.mocked(validateWorkflow).mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      }),
    );
    renderToolbar();

    fireEvent.click(screen.getByRole('button', { name: /Sanity Check/ }));

    const checking = await screen.findByRole('button', { name: /Checking/ });
    expect(checking).toBeDisabled();

    finish({ errors: clean });
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: /Sanity Check/ }),
      ).toBeEnabled(),
    );
  });

  it('reports a failed check, and shows no result', async () => {
    vi.mocked(validateWorkflow).mockRejectedValue(new Error('Boom'));
    renderToolbar();

    fireEvent.click(screen.getByRole('button', { name: /Sanity Check/ }));

    await waitFor(() =>
      expect(notify).toHaveBeenCalledWith('Validation failed: Boom', 'error'),
    );
    expect(
      screen.queryByRole('button', { name: /View Validation/ }),
    ).toBeNull();
  });

  it('opens the state dialog from Add State', async () => {
    renderToolbar();
    expect(screen.queryByText('Create state dialog')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /Add State/ }));
    expect(await screen.findByText('Create state dialog')).toBeInTheDocument();
  });

  it('opens the transition dialog from Add Transition', async () => {
    renderToolbar();
    fireEvent.click(screen.getByRole('button', { name: 'Add Transition' }));
    expect(
      await screen.findByText('Create transition dialog'),
    ).toBeInTheDocument();
  });

  it('opens the assign dialog from Assign', async () => {
    renderToolbar();
    fireEvent.click(screen.getByRole('button', { name: 'Assign' }));
    expect(await screen.findByText('Assign Workflow')).toBeInTheDocument();
  });
});

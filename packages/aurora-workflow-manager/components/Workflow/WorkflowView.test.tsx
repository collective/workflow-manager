import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  getWorkflow,
  updateState,
  updateTransition,
  updateWorkflow,
} from '../../api';
import { notify } from '../../helpers/notify';
import { workflowFixture } from '../fixtures';
import WorkflowView from './WorkflowView';

vi.mock('../../api', () => ({
  getWorkflow: vi.fn(),
  updateWorkflow: vi.fn(),
  updateState: vi.fn(),
  updateTransition: vi.fn(),
}));

vi.mock('../../helpers/notify', () => ({
  notify: vi.fn(),
}));

// The sections of the tabs and the graph are tested in their own folders. The
// sidebar stub reports one workflow change, so the save flow can be tested.
vi.mock('./WorkflowSidebar', async () => {
  const { createElement } = await import('react');
  return {
    default: ({
      onDataChange,
    }: {
      onDataChange: (payload: unknown, kind: string) => void;
    }) =>
      createElement(
        'button',
        {
          type: 'button',
          onClick: () =>
            onDataChange(
              { title: 'Editorial workflow', description: 'Edited.' },
              'workflow',
            ),
        },
        'Edit the workflow',
      ),
  };
});

vi.mock('./ActionsToolbar', () => ({ default: () => null }));
vi.mock('../Graph/WorkflowGraph', () => ({ default: () => null }));

function renderView() {
  return render(
    <MemoryRouter>
      <WorkflowView workflowId={workflowFixture.id} />
    </MemoryRouter>,
  );
}

const saveButton = () => screen.getByRole('button', { name: 'Save changes' });

describe('WorkflowView', () => {
  beforeEach(() => {
    vi.mocked(getWorkflow).mockReset().mockResolvedValue(workflowFixture);
    vi.mocked(updateWorkflow).mockReset().mockResolvedValue({});
    vi.mocked(updateState).mockReset();
    vi.mocked(updateTransition).mockReset();
    vi.mocked(notify).mockClear();
  });

  it('reads the workflow and names it in the header', async () => {
    renderView();
    expect(await screen.findByText('Review workflow')).toBeInTheDocument();
    expect(getWorkflow).toHaveBeenCalledWith('review_workflow');
  });

  it('keeps Save off until a tab reports a change', async () => {
    renderView();
    await screen.findByText('Review workflow');
    expect(saveButton()).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: 'Edit the workflow' }));
    expect(saveButton()).toBeEnabled();
  });

  it('saves the workflow change, tells the user, and reads the workflow again', async () => {
    renderView();
    await screen.findByText('Review workflow');
    fireEvent.click(screen.getByRole('button', { name: 'Edit the workflow' }));

    fireEvent.click(saveButton());

    await waitFor(() =>
      expect(updateWorkflow).toHaveBeenCalledWith('review_workflow', {
        title: 'Editorial workflow',
        description: 'Edited.',
      }),
    );
    await waitFor(() =>
      expect(notify).toHaveBeenCalledWith('Changes saved.', 'success'),
    );
    await waitFor(() => expect(getWorkflow).toHaveBeenCalledTimes(2));
  });

  it('shows the reason when the save fails, and does not report success', async () => {
    vi.mocked(updateWorkflow).mockRejectedValue(new Error('Forbidden'));
    renderView();
    await screen.findByText('Review workflow');
    fireEvent.click(screen.getByRole('button', { name: 'Edit the workflow' }));

    fireEvent.click(saveButton());

    await waitFor(() =>
      expect(notify).toHaveBeenCalledWith(
        'Failed to save changes. Forbidden',
        'error',
      ),
    );
    expect(notify).not.toHaveBeenCalledWith('Changes saved.', 'success');
  });

  it('shows the error when the workflow cannot be read', async () => {
    vi.mocked(getWorkflow).mockRejectedValue(new Error('Missing'));
    renderView();
    expect(
      await screen.findByText('Error loading workflow: Missing'),
    ).toBeInTheDocument();
  });
});

import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { deleteWorkflow, updateWorkflow } from '../../api';
import { notify } from '../../helpers/notify';
import { workflowFixture } from '../fixtures';
import WorkflowTable from './WorkflowTable';

vi.mock('../../api', () => ({
  deleteWorkflow: vi.fn(),
  updateWorkflow: vi.fn(),
}));

vi.mock('../../helpers/notify', () => ({
  notify: vi.fn(),
}));

const workflows = [
  workflowFixture,
  { ...workflowFixture, id: 'plain', title: '', description: '' },
];

function renderTable(
  overrides: Partial<Parameters<typeof WorkflowTable>[0]> = {},
) {
  const handleWorkflowClick = vi.fn();
  const onChanged = vi.fn();
  render(
    <WorkflowTable
      workflows={workflows}
      handleWorkflowClick={handleWorkflowClick}
      isClickable
      onChanged={onChanged}
      {...overrides}
    />,
  );
  return { handleWorkflowClick, onChanged };
}

async function chooseAction(workflowTitle: string, action: string) {
  fireEvent.click(
    screen.getByRole('button', { name: `Actions for ${workflowTitle}` }),
  );
  fireEvent.click(await screen.findByRole('menuitem', { name: action }));
}

describe('WorkflowTable', () => {
  beforeEach(() => {
    vi.mocked(notify).mockClear();
    vi.mocked(updateWorkflow).mockReset();
    vi.mocked(deleteWorkflow).mockReset();
  });

  it('lists the workflows, with a fallback for a missing title and description', () => {
    renderTable();
    expect(
      screen.getByRole('rowheader', { name: 'Review workflow' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Content is drafted, reviewed and published.'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('rowheader', { name: 'plain' }),
    ).toBeInTheDocument();
    expect(screen.getByText('No description available')).toBeInTheDocument();
  });

  it('opens the workflow with the Edit action', async () => {
    const { handleWorkflowClick } = renderTable();
    await chooseAction('Review workflow', 'Edit');
    expect(handleWorkflowClick).toHaveBeenCalledWith('review_workflow');
  });

  it('keeps the list clickable only when the table says so', async () => {
    const { handleWorkflowClick } = renderTable({ isClickable: false });
    fireEvent.click(screen.getByRole('rowheader', { name: 'Review workflow' }));
    expect(handleWorkflowClick).not.toHaveBeenCalled();
  });

  it('renames the workflow once the title is changed, then reads the list again', async () => {
    const { onChanged } = renderTable();
    vi.mocked(updateWorkflow).mockResolvedValue({});
    await chooseAction('Review workflow', 'Rename');

    const dialog = await screen.findByRole('dialog');
    const confirm = within(dialog).getByRole('button', { name: 'Rename' });
    expect(confirm).toBeDisabled();

    fireEvent.change(
      within(dialog).getByRole('textbox', { name: 'New workflow name' }),
      {
        target: { value: 'Editorial workflow' },
      },
    );
    expect(confirm).toBeEnabled();
    fireEvent.click(confirm);

    await waitFor(() =>
      expect(updateWorkflow).toHaveBeenCalledWith('review_workflow', {
        title: 'Editorial workflow',
      }),
    );
    await waitFor(() => expect(onChanged).toHaveBeenCalled());
    expect(notify).toHaveBeenCalledWith(
      'Workflow renamed successfully.',
      'success',
    );
  });

  it('shows the reason when the rename fails', async () => {
    const { onChanged } = renderTable();
    vi.mocked(updateWorkflow).mockRejectedValue(new Error('Forbidden'));
    await chooseAction('Review workflow', 'Rename');

    const dialog = await screen.findByRole('dialog');
    fireEvent.change(
      within(dialog).getByRole('textbox', { name: 'New workflow name' }),
      {
        target: { value: 'Editorial workflow' },
      },
    );
    fireEvent.click(within(dialog).getByRole('button', { name: 'Rename' }));

    await waitFor(() =>
      expect(notify).toHaveBeenCalledWith(
        'Failed to rename workflow. Forbidden',
        'error',
      ),
    );
    expect(onChanged).not.toHaveBeenCalled();
  });

  it('deletes the workflow after the confirmation, then reads the list again', async () => {
    const { onChanged } = renderTable();
    vi.mocked(deleteWorkflow).mockResolvedValue({});
    await chooseAction('Review workflow', 'Delete');

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/cannot be undone/)).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

    await waitFor(() =>
      expect(deleteWorkflow).toHaveBeenCalledWith('review_workflow'),
    );
    await waitFor(() => expect(onChanged).toHaveBeenCalled());
    expect(notify).toHaveBeenCalledWith(
      'Workflow deleted successfully.',
      'success',
    );
  });

  it('does not delete anything when the confirmation is cancelled', async () => {
    renderTable();
    await chooseAction('Review workflow', 'Delete');

    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
    expect(deleteWorkflow).not.toHaveBeenCalled();
  });

  it('shows the reason when the delete fails', async () => {
    const { onChanged } = renderTable();
    vi.mocked(deleteWorkflow).mockRejectedValue(new Error('Locked'));
    await chooseAction('Review workflow', 'Delete');

    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));

    await waitFor(() =>
      expect(notify).toHaveBeenCalledWith(
        'Failed to delete workflow. Locked',
        'error',
      ),
    );
    expect(onChanged).not.toHaveBeenCalled();
  });
});

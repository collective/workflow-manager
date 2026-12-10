import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { assignWorkflow, updateWorkflowSecurity } from '../../api';
import { notify } from '../../helpers/notify';
import { workflowFixture } from '../fixtures';
import AssignWorkflow from './AssignWorkflow';

vi.mock('../../api', () => ({
  assignWorkflow: vi.fn(),
  updateWorkflowSecurity: vi.fn(),
}));

vi.mock('../../helpers/notify', () => ({
  notify: vi.fn(),
}));

function renderDialog() {
  const onClose = vi.fn();
  const onAssigned = vi.fn();
  render(
    <AssignWorkflow
      workflow={workflowFixture}
      isOpen
      onClose={onClose}
      onAssigned={onAssigned}
    />,
  );
  return { onClose, onAssigned };
}

async function assignPage() {
  fireEvent.click(
    screen.getByRole('button', { name: /Select a content type/ }),
  );
  fireEvent.click(await screen.findByRole('option', { name: 'Page' }));
  fireEvent.click(screen.getByRole('button', { name: 'Assign' }));
}

describe('AssignWorkflow', () => {
  beforeEach(() => {
    vi.mocked(assignWorkflow).mockReset().mockResolvedValue({});
    vi.mocked(updateWorkflowSecurity).mockReset().mockResolvedValue({});
    vi.mocked(notify).mockClear();
  });

  it('cannot assign before a content type is chosen', () => {
    renderDialog();
    expect(screen.getByRole('button', { name: 'Assign' })).toBeDisabled();
  });

  it('assigns the workflow, then reads it again and closes', async () => {
    const { onClose, onAssigned } = renderDialog();
    await assignPage();

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(assignWorkflow).toHaveBeenCalledWith('review_workflow', 'Document');
    expect(updateWorkflowSecurity).not.toHaveBeenCalled();
    expect(onAssigned).toHaveBeenCalled();
    expect(notify).toHaveBeenCalledWith(
      'Workflow Assigned. The workflow has been assigned successfully.',
      'success',
    );
  });

  it('updates the security of the existing content after assigning', async () => {
    const { onClose, onAssigned } = renderDialog();
    fireEvent.click(
      screen.getByRole('checkbox', {
        name: 'Also update the security of the existing content',
      }),
    );
    await assignPage();

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(updateWorkflowSecurity).toHaveBeenCalledWith('review_workflow');
    expect(vi.mocked(assignWorkflow).mock.invocationCallOrder[0]).toBeLessThan(
      vi.mocked(updateWorkflowSecurity).mock.invocationCallOrder[0],
    );
    expect(onAssigned).toHaveBeenCalled();
  });

  it('keeps the dialog open and shows the reason when the assignment fails', async () => {
    vi.mocked(assignWorkflow).mockRejectedValue(new Error('Not allowed'));
    const { onClose, onAssigned } = renderDialog();
    await assignPage();

    await waitFor(() =>
      expect(notify).toHaveBeenCalledWith(
        'Assignment failed: Not allowed',
        'error',
      ),
    );
    expect(onClose).not.toHaveBeenCalled();
    expect(onAssigned).not.toHaveBeenCalled();
  });
});

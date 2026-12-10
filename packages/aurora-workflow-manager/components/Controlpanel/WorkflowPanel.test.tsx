import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { addWorkflow, listWorkflows, WorkflowManagerError } from '../../api';
import { notify } from '../../helpers/notify';
import { workflowFixture } from '../fixtures';
import WorkflowPanel from './WorkflowPanel';

vi.mock('../../api', async () => {
  const actual = await vi.importActual<typeof import('../../api')>('../../api');
  return {
    ...actual,
    addWorkflow: vi.fn(),
    listWorkflows: vi.fn(),
  };
});

vi.mock('../../helpers/notify', () => ({
  notify: vi.fn(),
}));

// The editor is tested in its own folder: the stub shows which one is open.
vi.mock('../Workflow/WorkflowView', async () => {
  const { createElement } = await import('react');
  return {
    default: ({ workflowId }: { workflowId: string }) =>
      createElement('div', null, `Editing ${workflowId}`),
  };
});

const shipped = {
  ...workflowFixture,
  id: 'plone_workflow',
  title: 'Plone workflow',
};

function renderPanel(path = '/controlpanel/workflowmanager') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <WorkflowPanel />
    </MemoryRouter>,
  );
}

describe('WorkflowPanel', () => {
  beforeEach(() => {
    vi.mocked(listWorkflows)
      .mockReset()
      .mockResolvedValue({ workflows: [workflowFixture, shipped] });
    vi.mocked(addWorkflow).mockReset();
    vi.mocked(notify).mockClear();
  });

  it('lists the workflows of the site, without the ones that come with Plone', async () => {
    renderPanel();
    const table = await screen.findByRole('grid', { name: 'Workflow table' });
    expect(within(table).getByText('Review workflow')).toBeInTheDocument();
    expect(within(table).queryByText('Plone workflow')).toBeNull();
  });

  it('opens the editor of the workflow chosen in the list', async () => {
    renderPanel();
    // The table renders before its rows load: wait for the row's actions.
    const actions = await screen.findByRole('button', {
      name: 'Actions for Review workflow',
    });

    fireEvent.click(actions);
    fireEvent.click(await screen.findByRole('menuitem', { name: 'Edit' }));

    expect(
      await screen.findByText('Editing review_workflow'),
    ).toBeInTheDocument();
  });

  it('shows the editor, and no list, when a workflow is in the URL', async () => {
    renderPanel('/controlpanel/workflowmanager?workflow=review_workflow');
    expect(
      await screen.findByText('Editing review_workflow'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('grid')).toBeNull();
    expect(listWorkflows).not.toHaveBeenCalled();
  });

  it('creates a workflow from the one chosen, then opens it', async () => {
    vi.mocked(addWorkflow).mockResolvedValue({
      workflow_id: 'editorial_workflow',
    });
    renderPanel();
    await screen.findByRole('grid', { name: 'Workflow table' });

    fireEvent.click(screen.getByRole('button', { name: 'Add workflow' }));
    const dialog = await screen.findByRole('dialog');
    fireEvent.change(
      within(dialog).getByRole('textbox', { name: /Workflow Name/ }),
      {
        target: { value: 'Editorial workflow' },
      },
    );
    fireEvent.click(within(dialog).getByRole('button', { name: /Clone from/ }));
    fireEvent.click(
      await screen.findByRole('option', { name: 'Review workflow' }),
    );
    fireEvent.click(within(dialog).getByRole('button', { name: 'Add' }));

    await waitFor(() =>
      expect(addWorkflow).toHaveBeenCalledWith(
        'review_workflow',
        'Editorial workflow',
      ),
    );
    expect(
      await screen.findByText('Editing editorial_workflow'),
    ).toBeInTheDocument();
  });

  it('says so, and only so, when the user cannot manage workflows', async () => {
    vi.mocked(listWorkflows).mockRejectedValue(
      new WorkflowManagerError('Unauthorized', 401, undefined),
    );
    renderPanel();

    expect(
      await screen.findByText(/You need the Manage portal permission/),
    ).toBeInTheDocument();
    expect(screen.queryByRole('grid')).toBeNull();
    expect(notify).not.toHaveBeenCalled();
  });

  it('reports a failed load with a notification', async () => {
    vi.mocked(listWorkflows).mockRejectedValue(
      new WorkflowManagerError('Server error', 500, undefined),
    );
    renderPanel();

    await waitFor(() =>
      expect(notify).toHaveBeenCalledWith(
        'Error loading workflows: Server error',
        'error',
      ),
    );
  });
});

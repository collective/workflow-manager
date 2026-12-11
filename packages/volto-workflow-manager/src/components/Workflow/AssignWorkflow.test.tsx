import React from 'react';
import { defaultTheme, Provider } from '@adobe/react-spectrum';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AssignWorkflow from './AssignWorkflow';

// The messages are their default text: no IntlProvider is needed to render.
vi.mock('react-intl', () => ({
  defineMessages: (messages: Record<string, unknown>) => messages,
  useIntl: () => ({
    formatMessage: (message: { defaultMessage: string }) =>
      message.defaultMessage,
  }),
}));

const dispatch = vi.fn();

vi.mock('../../types', () => ({
  useAppDispatch: () => dispatch,
}));

vi.mock('../../actions', () => ({
  assignWorkflow: (workflowId: string, contentType: string) => ({
    type: 'ASSIGN',
    workflowId,
    contentType,
  }),
  getWorkflow: (workflowId: string) => ({ type: 'GET', workflowId }),
  updateWorkflowSecurity: (workflowId: string) => ({
    type: 'UPDATE_SECURITY',
    workflowId,
  }),
}));

vi.mock('@plone/volto/components/manage/Toast/Toast', () => ({
  default: () => null,
}));

vi.mock('react-toastify', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

const workflow = {
  id: 'simple_publication_workflow',
  title: 'Simple Publication Workflow',
  context_data: {
    assignable_types: [{ id: 'Document', title: 'Page' }],
  },
} as any;

function renderDialog() {
  const onClose = vi.fn();
  render(
    <Provider theme={defaultTheme}>
      <AssignWorkflow workflow={workflow} isOpen onClose={onClose} />
    </Provider>,
  );
  return { onClose };
}

async function assignPage() {
  fireEvent.click(
    screen.getByRole('button', { name: /Select a content type/ }),
  );
  fireEvent.click(await screen.findByRole('option', { name: 'Page' }));
  fireEvent.click(screen.getByRole('button', { name: 'Assign' }));
}

// Each test opens a React Spectrum dialog and picker, which takes about five
// seconds on CI, the default timeout of Vitest.
describe('AssignWorkflow and the security update', { timeout: 15000 }, () => {
  beforeEach(() => {
    dispatch.mockReset();
    dispatch.mockResolvedValue(undefined);
  });

  it('only assigns the workflow when the security update is not asked for', async () => {
    renderDialog();
    await assignPage();
    await waitFor(() =>
      expect(dispatch).toHaveBeenCalledWith({
        type: 'ASSIGN',
        workflowId: 'simple_publication_workflow',
        contentType: 'Document',
      }),
    );
    expect(dispatch).not.toHaveBeenCalledWith(
      expect.objectContaining({ type: 'UPDATE_SECURITY' }),
    );
  });

  it('updates the security of the existing content after assigning', async () => {
    renderDialog();
    fireEvent.click(
      screen.getByRole('checkbox', {
        name: 'Also update the security of the existing content',
      }),
    );
    await assignPage();
    await waitFor(() =>
      expect(dispatch).toHaveBeenCalledWith({
        type: 'UPDATE_SECURITY',
        workflowId: 'simple_publication_workflow',
      }),
    );
    const types = dispatch.mock.calls.map(([action]) => action.type);
    expect(types.indexOf('ASSIGN')).toBeLessThan(
      types.indexOf('UPDATE_SECURITY'),
    );
  });
});

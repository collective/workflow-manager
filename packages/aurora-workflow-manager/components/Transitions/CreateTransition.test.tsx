import type { ComponentProps } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { addTransition, updateState } from '../../api';
import { notify } from '../../helpers/notify';
import { workflowFixture } from '../fixtures';
import CreateTransition from './CreateTransition';

vi.mock('../../api', () => ({
  addTransition: vi.fn(),
  updateState: vi.fn(),
}));

vi.mock('../../helpers/notify', () => ({
  notify: vi.fn(),
}));

function renderDialog(
  props: Partial<ComponentProps<typeof CreateTransition>> = {},
) {
  const handlers = {
    onClose: vi.fn(),
    onCreated: vi.fn(),
  };
  render(
    <CreateTransition
      workflowId="review_workflow"
      workflow={workflowFixture}
      isOpen
      onClose={handlers.onClose}
      onCreated={handlers.onCreated}
      {...props}
    />,
  );
  return handlers;
}

function chooseDestination(title: string) {
  fireEvent.click(screen.getByRole('button', { name: /Destination State/ }));
  fireEvent.click(screen.getByRole('option', { name: title }));
}

function typeName(value: string) {
  fireEvent.change(screen.getByRole('textbox', { name: /Transition Name/ }), {
    target: { value },
  });
}

describe('CreateTransition', () => {
  beforeEach(() => {
    vi.mocked(addTransition).mockReset().mockResolvedValue({});
    vi.mocked(updateState).mockReset().mockResolvedValue({});
    vi.mocked(notify).mockReset();
  });

  it('renders nothing while closed', () => {
    render(
      <CreateTransition
        workflowId="review_workflow"
        workflow={workflowFixture}
        isOpen={false}
        onClose={vi.fn()}
      />,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('enables the submit button only with a name and a destination', () => {
    renderDialog();
    const submit = screen.getByRole('button', { name: 'Add Transition' });
    expect(submit).toBeDisabled();

    typeName('Publish now');
    expect(submit).toBeDisabled();

    chooseDestination('Published');
    expect(submit).toBeEnabled();
  });

  it('refuses a title that another transition already has', () => {
    renderDialog();
    typeName('Submit');

    expect(
      screen.getByText('A transition with this title already exists'),
    ).toBeInTheDocument();
    chooseDestination('Published');
    expect(
      screen.getByRole('button', { name: 'Add Transition' }),
    ).toBeDisabled();
  });

  it('adds the transition and lists it on its source state', async () => {
    const { onClose, onCreated } = renderDialog({
      initialSourceStateId: 'draft',
      initialDestinationStateId: 'published',
    });
    typeName('Publish now');

    fireEvent.click(screen.getByRole('button', { name: 'Add Transition' }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(addTransition).toHaveBeenCalledWith(
      'review_workflow',
      'publish_now',
      {
        title: 'Publish now',
        new_state_id: 'published',
        description: undefined,
        clone_from_id: undefined,
      },
    );
    expect(updateState).toHaveBeenCalledWith('review_workflow', 'draft', {
      id: 'draft',
      transitions: ['submit', 'publish_now'],
    });
    expect(onCreated).toHaveBeenCalled();
    expect(notify).toHaveBeenCalledWith('Transition Created');
  });

  it('shows the error and stays open when the backend refuses the transition', async () => {
    vi.mocked(addTransition).mockRejectedValue(new Error('Conflict'));
    const { onClose, onCreated } = renderDialog();
    typeName('Publish now');
    chooseDestination('Published');

    fireEvent.click(screen.getByRole('button', { name: 'Add Transition' }));

    await waitFor(() =>
      expect(notify).toHaveBeenCalledWith('Conflict', 'error'),
    );
    expect(onClose).not.toHaveBeenCalled();
    expect(onCreated).not.toHaveBeenCalled();
  });
});

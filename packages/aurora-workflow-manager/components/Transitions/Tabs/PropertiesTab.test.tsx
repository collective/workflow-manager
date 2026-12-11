import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { workflowFixture } from '../../fixtures';
import PropertiesTab from './PropertiesTab';

const data = {
  title: 'Submit for review',
  description: 'Send the draft to the reviewers.',
  new_state_id: 'published',
  trigger_type: false,
};

const schema = {
  properties: {
    new_state_id: {
      choices: workflowFixture.states.map((state) => [state.id, state.title]),
    },
  },
};

function renderTab(
  handlers: {
    onChange?: (data: unknown) => void;
    handleDeleteTransition?: (id: string | null) => void;
  } = {},
  isDisabled = false,
) {
  const onChange = handlers.onChange ?? vi.fn();
  const handleDeleteTransition = handlers.handleDeleteTransition ?? vi.fn();
  render(
    <PropertiesTab
      data={data}
      schema={schema}
      onChange={onChange}
      isDisabled={isDisabled}
      handleDeleteTransition={handleDeleteTransition}
      selectedTransitionId="submit"
    />,
  );
  return { onChange, handleDeleteTransition };
}

describe('PropertiesTab', () => {
  it('sends the whole properties with the title changed', () => {
    const onChange = vi.fn();
    renderTab({ onChange });

    fireEvent.change(screen.getByRole('textbox', { name: /Title/ }), {
      target: { value: 'Send to review' },
    });

    expect(onChange).toHaveBeenLastCalledWith({
      ...data,
      title: 'Send to review',
    });
  });

  it('offers the destination states of the schema', () => {
    renderTab();
    fireEvent.click(screen.getByRole('button', { name: /Destination State/ }));
    expect(screen.getByRole('option', { name: 'Draft' })).toBeInTheDocument();
    expect(
      screen.getByRole('option', { name: 'Published' }),
    ).toBeInTheDocument();
  });

  it('deletes the transition only once the user confirms the dialog', () => {
    const { handleDeleteTransition } = renderTab();

    fireEvent.click(screen.getByRole('button', { name: 'Delete transition' }));
    expect(handleDeleteTransition).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(handleDeleteTransition).toHaveBeenCalledWith('submit');
  });

  it('asks for a transition instead of the form when disabled', () => {
    renderTab({}, true);
    expect(
      screen.getByText('Select a transition to edit its properties.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });
});

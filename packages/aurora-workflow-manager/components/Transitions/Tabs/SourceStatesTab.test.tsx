import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { workflowFixture } from '../../fixtures';
import SourceStatesTab from './SourceStatesTab';

function renderTab(selected: string[], onChange = vi.fn(), isDisabled = false) {
  render(
    <SourceStatesTab
      data={{ selected }}
      availableStates={workflowFixture.states}
      onChange={onChange}
      isDisabled={isDisabled}
    />,
  );
  return onChange;
}

describe('SourceStatesTab', () => {
  it('ticks the states the transition starts from', () => {
    renderTab(['draft']);
    expect(screen.getByRole('checkbox', { name: 'Draft' })).toBeChecked();
    expect(
      screen.getByRole('checkbox', { name: 'Published' }),
    ).not.toBeChecked();
  });

  it('adds a state to the sources when it is ticked', () => {
    const onChange = renderTab(['draft']);

    fireEvent.click(screen.getByRole('checkbox', { name: 'Published' }));

    expect(onChange).toHaveBeenLastCalledWith({
      selected: ['draft', 'published'],
    });
  });

  it('removes a state from the sources when it is unticked', () => {
    const onChange = renderTab(['draft', 'published']);

    fireEvent.click(screen.getByRole('checkbox', { name: 'Draft' }));

    expect(onChange).toHaveBeenLastCalledWith({ selected: ['published'] });
  });

  it('asks for a transition instead of the checkboxes when disabled', () => {
    renderTab([], vi.fn(), true);
    expect(
      screen.getByText('Select a transition to configure its source states.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });
});

import { fireEvent, render, screen } from '@testing-library/react';
import { workflowFixture } from '../../fixtures';
import TransitionsTab from './TransitionsTab';

describe('TransitionsTab', () => {
  it('checks the transitions the state has', () => {
    render(
      <TransitionsTab
        data={{ selected: ['submit'] }}
        availableTransitions={workflowFixture.transitions}
        onChange={vi.fn()}
        isDisabled={false}
      />,
    );
    expect(
      screen.getByRole('checkbox', { name: 'Submit for review' }),
    ).toBeChecked();
  });

  it('adds a transition to the selection when it is checked', () => {
    const onChange = vi.fn();
    render(
      <TransitionsTab
        data={{ selected: [] }}
        availableTransitions={workflowFixture.transitions}
        onChange={onChange}
        isDisabled={false}
      />,
    );
    fireEvent.click(
      screen.getByRole('checkbox', { name: 'Submit for review' }),
    );
    expect(onChange).toHaveBeenCalledWith({ selected: ['submit'] });
  });

  it('removes a transition from the selection when it is unchecked', () => {
    const onChange = vi.fn();
    render(
      <TransitionsTab
        data={{ selected: ['submit'] }}
        availableTransitions={workflowFixture.transitions}
        onChange={onChange}
        isDisabled={false}
      />,
    );
    fireEvent.click(
      screen.getByRole('checkbox', { name: 'Submit for review' }),
    );
    expect(onChange).toHaveBeenCalledWith({ selected: [] });
  });

  it('shows no checkboxes while no state is selected', () => {
    render(
      <TransitionsTab
        data={{ selected: [] }}
        availableTransitions={workflowFixture.transitions}
        onChange={vi.fn()}
        isDisabled
      />,
    );
    expect(screen.queryByRole('checkbox')).toBeNull();
    expect(
      screen.getByText('Select a state to configure its transitions.'),
    ).toBeInTheDocument();
  });
});

import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { workflowFixture } from '../fixtures';
import WorkflowTab from './WorkflowTab';

const renderTab = (onDataChange = vi.fn(), isDisabled = false) =>
  render(
    <WorkflowTab
      workflow={workflowFixture}
      workflowId={workflowFixture.id}
      onDataChange={onDataChange}
      isDisabled={isDisabled}
    />,
  );

describe('WorkflowTab', () => {
  it('starts from the saved title and description', () => {
    renderTab();
    expect(screen.getByRole('textbox', { name: /Title/ })).toHaveValue(
      'Review workflow',
    );
    expect(screen.getByRole('textbox', { name: /Description/ })).toHaveValue(
      'Content is drafted, reviewed and published.',
    );
  });

  it('reports the edited values, and null once they are the saved ones again', () => {
    const onDataChange = vi.fn();
    renderTab(onDataChange);
    const title = screen.getByRole('textbox', { name: /Title/ });

    fireEvent.change(title, { target: { value: 'Editorial workflow' } });
    expect(onDataChange).toHaveBeenLastCalledWith({
      title: 'Editorial workflow',
      description: 'Content is drafted, reviewed and published.',
    });

    fireEvent.change(title, { target: { value: 'Review workflow' } });
    expect(onDataChange).toHaveBeenLastCalledWith(null);
  });

  it('reports a change of the description too', () => {
    const onDataChange = vi.fn();
    renderTab(onDataChange);

    fireEvent.change(screen.getByRole('textbox', { name: /Description/ }), {
      target: { value: 'Drafted by the team.' },
    });
    expect(onDataChange).toHaveBeenLastCalledWith({
      title: 'Review workflow',
      description: 'Drafted by the team.',
    });
  });

  it('does not let the fields be edited while the editor is busy', () => {
    renderTab(vi.fn(), true);
    expect(screen.getByRole('textbox', { name: /Title/ })).toBeDisabled();
  });
});

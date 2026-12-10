import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { workflowFixture } from '../fixtures';
import WorkflowSidebar from './WorkflowSidebar';

// jsdom has no Web Animations: the tab panels animate their change with it.
if (!Element.prototype.getAnimations) {
  Element.prototype.getAnimations = () => [];
}

// The States and Transitions tabs belong to their own sections: here each one
// is a button that reports a change, so the sidebar's wiring can be tested.
vi.mock('../States/State', async () => {
  const { createElement } = await import('react');
  return {
    default: ({ onDataChange }: { onDataChange: (payload: unknown) => void }) =>
      createElement(
        'button',
        { type: 'button', onClick: () => onDataChange({ id: 'draft' }) },
        'Change a state',
      ),
  };
});

vi.mock('../Transitions/Transition', async () => {
  const { createElement } = await import('react');
  return {
    default: ({ onDataChange }: { onDataChange: (payload: unknown) => void }) =>
      createElement(
        'button',
        { type: 'button', onClick: () => onDataChange({ id: 'submit' }) },
        'Change a transition',
      ),
  };
});

function renderSidebar(onDataChange = vi.fn(), isDisabled = false) {
  render(
    <WorkflowSidebar
      currentWorkflow={workflowFixture}
      onDataChange={onDataChange}
      isDisabled={isDisabled}
    />,
  );
  return { onDataChange };
}

describe('WorkflowSidebar', () => {
  it('opens on the Workflow tab, with the title of the workflow', () => {
    renderSidebar();
    expect(screen.getByRole('tab', { name: 'Workflow' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('textbox', { name: /Title/ })).toHaveValue(
      'Review workflow',
    );
  });

  it('shows the States tab, and reports its changes as state data', () => {
    const { onDataChange } = renderSidebar();
    fireEvent.click(screen.getByRole('tab', { name: 'States' }));

    fireEvent.click(screen.getByRole('button', { name: 'Change a state' }));
    expect(onDataChange).toHaveBeenCalledWith({ id: 'draft' }, 'state');
  });

  it('reports the transitions changes as transition data', () => {
    const { onDataChange } = renderSidebar();
    fireEvent.click(screen.getByRole('tab', { name: 'Transitions' }));

    fireEvent.click(
      screen.getByRole('button', { name: 'Change a transition' }),
    );
    expect(onDataChange).toHaveBeenCalledWith({ id: 'submit' }, 'transition');
  });

  it('collapses to its toggle, and keeps the tabs with their drafts', () => {
    renderSidebar();
    fireEvent.change(screen.getByRole('textbox', { name: /Title/ }), {
      target: { value: 'Draft title' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Shrink sidebar' }));

    expect(
      screen.getByRole('button', { name: 'Expand sidebar' }),
    ).toBeVisible();
    expect(
      screen.getByRole('textbox', { name: /Title/, hidden: true }),
    ).toHaveValue('Draft title');
    expect(screen.getByRole('tablist', { hidden: true })).not.toBeVisible();
  });

  it('passes the busy state to the tab fields', () => {
    renderSidebar(vi.fn(), true);
    expect(screen.getByRole('textbox', { name: /Title/ })).toBeDisabled();
  });
});

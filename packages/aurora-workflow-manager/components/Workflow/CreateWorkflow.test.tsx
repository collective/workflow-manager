import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { workflowFixture } from '../fixtures';
import CreateWorkflow from './CreateWorkflow';

function renderDialog() {
  const onCreate = vi.fn();
  const onClose = vi.fn();
  render(
    <CreateWorkflow
      workflows={[workflowFixture]}
      onCreate={onCreate}
      onClose={onClose}
    />,
  );
  return { onCreate, onClose };
}

const addButton = () => screen.getByRole('button', { name: 'Add' });

describe('CreateWorkflow', () => {
  it('needs a name and a workflow to clone from before adding', async () => {
    renderDialog();
    expect(addButton()).toBeDisabled();

    fireEvent.change(screen.getByRole('textbox', { name: /Workflow Name/ }), {
      target: { value: 'Editorial' },
    });
    expect(addButton()).toBeDisabled();

    fireEvent.click(screen.getByRole('button', { name: /Clone from/ }));
    fireEvent.click(
      await screen.findByRole('option', { name: 'Review workflow' }),
    );
    expect(addButton()).toBeEnabled();
  });

  it('creates the workflow from the chosen one, with the name', async () => {
    const { onCreate } = renderDialog();
    fireEvent.change(screen.getByRole('textbox', { name: /Workflow Name/ }), {
      target: { value: 'Editorial' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Clone from/ }));
    fireEvent.click(
      await screen.findByRole('option', { name: 'Review workflow' }),
    );

    fireEvent.click(addButton());
    expect(onCreate).toHaveBeenCalledWith('review_workflow', 'Editorial');
  });

  it('closes without creating anything on Cancel', () => {
    const { onCreate, onClose } = renderDialog();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalled();
    expect(onCreate).not.toHaveBeenCalled();
  });
});

import React from 'react';
import { defaultTheme, Provider } from '@adobe/react-spectrum';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import PropertiesTab from './PropertiesTab';

vi.mock('@plone/volto/components/manage/Form', () => ({
  BlockDataForm: () => null,
}));

const data = { title: 'Pending', description: '', isInitialState: false };

const states = [
  { id: 'private', title: 'Private' },
  { id: 'published', title: 'Published' },
];

function renderTab(props: Partial<React.ComponentProps<typeof PropertiesTab>>) {
  const handleDeleteState = vi.fn();
  render(
    <Provider theme={defaultTheme}>
      <PropertiesTab
        data={data}
        schema={{}}
        onChange={vi.fn()}
        handleDeleteState={handleDeleteState}
        selectedStateId="pending"
        isDisabled={false}
        {...props}
      />
    </Provider>,
  );
  // The delete button is the only button of the tab, the other one is in the dialog.
  fireEvent.click(screen.getAllByRole('button')[0]);
  return { handleDeleteState, dialog: screen.getByRole('dialog') };
}

describe('PropertiesTab deletion of a state', () => {
  it('deletes a state that no transition leads to, without a replacement', () => {
    const { handleDeleteState, dialog } = renderTab({
      needsReplacement: false,
    });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));
    expect(handleDeleteState).toHaveBeenCalledWith('pending', undefined);
  });

  it('asks for a replacement when a transition leads to the state', () => {
    const { handleDeleteState, dialog } = renderTab({
      needsReplacement: true,
      replacementStates: states,
    });
    const deleteButton = within(dialog).getByRole('button', {
      name: 'Delete',
    }) as HTMLButtonElement;
    expect(deleteButton.disabled).toBe(true);
    expect(handleDeleteState).not.toHaveBeenCalled();
  });

  it('sends the chosen replacement state with the deletion', async () => {
    const { handleDeleteState, dialog } = renderTab({
      needsReplacement: true,
      replacementStates: states,
    });
    fireEvent.click(
      within(dialog).getByRole('button', { name: /Replacement state/ }),
    );
    fireEvent.click(await screen.findByRole('option', { name: 'Private' }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));
    expect(handleDeleteState).toHaveBeenCalledWith('pending', 'private');
  });
});

import type { ComponentProps } from 'react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import PropertiesTab from './PropertiesTab';

const data = {
  title: 'Draft',
  description: 'Being written.',
  isInitialState: true,
};

const states = [
  { id: 'draft', title: 'Draft' },
  { id: 'published', title: 'Published' },
];

const renderTab = (
  props: Partial<ComponentProps<typeof PropertiesTab>> = {},
) => {
  const onChange = vi.fn();
  const handleDeleteState = vi.fn();
  render(
    <PropertiesTab
      data={data}
      onChange={onChange}
      handleDeleteState={handleDeleteState}
      selectedStateId="draft"
      isDisabled={false}
      {...props}
    />,
  );
  return { onChange, handleDeleteState };
};

const openDelete = () =>
  fireEvent.click(screen.getByRole('button', { name: 'Delete state' }));

describe('PropertiesTab', () => {
  it('reports the whole properties with the edited title', () => {
    const { onChange } = renderTab();
    fireEvent.change(screen.getByRole('textbox', { name: 'Title' }), {
      target: { value: 'Drafting' },
    });
    expect(onChange).toHaveBeenLastCalledWith({
      ...data,
      title: 'Drafting',
    });
  });

  it('deletes the state only after the confirmation', () => {
    const { handleDeleteState } = renderTab();
    openDelete();
    expect(handleDeleteState).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(handleDeleteState).toHaveBeenCalledWith('draft', undefined);
  });

  it('does not delete the state when the deletion is cancelled', () => {
    const { handleDeleteState } = renderTab();
    openDelete();
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(handleDeleteState).not.toHaveBeenCalled();
  });

  it('deletes a state no transition leads to, without asking for a replacement', () => {
    const { handleDeleteState } = renderTab({ needsReplacement: false });
    openDelete();
    expect(
      screen.queryByRole('textbox', { name: /Replacement state/ }),
    ).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(handleDeleteState).toHaveBeenCalledWith('draft', undefined);
  });

  it('keeps Delete disabled until a replacement is chosen', async () => {
    renderTab({ needsReplacement: true, replacementStates: states });
    openDelete();
    const dialog = screen.getByRole('dialog');
    expect(
      within(dialog).getByRole('button', { name: 'Delete' }),
    ).toBeDisabled();
  });

  it('sends the chosen replacement state with the deletion', async () => {
    const { handleDeleteState } = renderTab({
      needsReplacement: true,
      replacementStates: states,
    });
    openDelete();
    const dialog = screen.getByRole('dialog');
    fireEvent.click(
      within(dialog).getByRole('button', { name: /Replacement state/ }),
    );
    fireEvent.click(await screen.findByRole('option', { name: 'Published' }));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Delete' }));
    expect(handleDeleteState).toHaveBeenCalledWith('draft', 'published');
  });
});

import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { workflowFixture } from '../../fixtures';
import GuardsTab from './GuardsTab';

const context = workflowFixture.context_data;
const data = { roles: ['Reviewer'], groups: [], permissions: [], expr: '' };

function renderTab(onChange = vi.fn(), isDisabled = false) {
  render(
    <GuardsTab
      data={data}
      availableRoles={context?.available_roles ?? []}
      availableGroups={context?.groups ?? []}
      availablePermissions={context?.managed_permissions ?? []}
      onChange={onChange}
      isDisabled={isDisabled}
    />,
  );
  return onChange;
}

describe('GuardsTab', () => {
  it('shows the roles already picked as selected', () => {
    renderTab();
    const roles = screen.getByRole('listbox', { name: 'Roles' });
    expect(
      screen.getByRole('option', { name: 'Reviewer', selected: true }),
    ).toBeInTheDocument();
    expect(roles).toBeInTheDocument();
  });

  it('sends the roles picked, adding the role clicked', () => {
    const onChange = renderTab();

    fireEvent.click(screen.getByRole('option', { name: 'Editor' }));

    expect(onChange).toHaveBeenLastCalledWith({
      ...data,
      roles: ['Reviewer', 'Editor'],
    });
  });

  it('lists the groups and permissions by their titles', () => {
    renderTab();
    expect(
      screen.getByRole('option', { name: 'Logged-in users' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'View' })).toBeInTheDocument();
  });

  it('asks for a transition instead of showing the lists when disabled', () => {
    renderTab(vi.fn(), true);
    expect(
      screen.getByText('Select a transition to configure its guards.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });
});

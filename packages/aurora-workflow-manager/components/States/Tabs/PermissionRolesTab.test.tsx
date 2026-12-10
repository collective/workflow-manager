import { fireEvent, render, screen } from '@testing-library/react';
import { workflowFixture } from '../../fixtures';
import PermissionRolesTab from './PermissionRolesTab';

const renderTab = (data: Record<string, string[]>, onChange = vi.fn()) => {
  render(
    <PermissionRolesTab
      data={data}
      managedPermissions={
        workflowFixture.context_data?.managed_permissions ?? []
      }
      availableRoles={workflowFixture.context_data?.available_roles ?? []}
      onChange={onChange}
      isDisabled={false}
    />,
  );
  return { onChange };
};

describe('PermissionRolesTab', () => {
  it('checks the roles that have each permission in the state', () => {
    renderTab({ View: ['Anonymous', 'Editor'] });
    expect(
      screen.getByRole('checkbox', { name: 'Editor has permission View' }),
    ).toBeChecked();
    expect(
      screen.getByRole('checkbox', {
        name: 'Reviewer has permission View',
      }),
    ).not.toBeChecked();
  });

  it('grants a permission to a role that does not have it', () => {
    const { onChange } = renderTab({ View: ['Anonymous'] });
    fireEvent.click(
      screen.getByRole('checkbox', { name: 'Reviewer has permission View' }),
    );
    expect(onChange).toHaveBeenCalledWith({
      View: ['Anonymous', 'Reviewer'],
    });
  });

  it('revokes a permission from a role that has it, leaving the others', () => {
    const { onChange } = renderTab({
      View: ['Anonymous', 'Editor'],
      'Modify portal content': ['Editor'],
    });
    fireEvent.click(
      screen.getByRole('checkbox', { name: 'Editor has permission View' }),
    );
    expect(onChange).toHaveBeenCalledWith({
      View: ['Anonymous'],
      'Modify portal content': ['Editor'],
    });
  });
});

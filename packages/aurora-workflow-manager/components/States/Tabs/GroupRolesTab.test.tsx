import { fireEvent, render, screen } from '@testing-library/react';
import { workflowFixture } from '../../fixtures';
import GroupRolesTab from './GroupRolesTab';

const renderTab = (data: Record<string, string[]>, onChange = vi.fn()) => {
  render(
    <GroupRolesTab
      data={data}
      groups={workflowFixture.context_data?.groups ?? []}
      availableRoles={workflowFixture.context_data?.available_roles ?? []}
      onChange={onChange}
      isDisabled={false}
    />,
  );
  return { onChange };
};

describe('GroupRolesTab', () => {
  it('checks the local roles each group has in the state', () => {
    renderTab({ AuthenticatedUsers: ['Editor'] });
    expect(
      screen.getByRole('checkbox', {
        name: 'AuthenticatedUsers has role Editor',
      }),
    ).toBeChecked();
    expect(
      screen.getByRole('checkbox', {
        name: 'AuthenticatedUsers has role Reviewer',
      }),
    ).not.toBeChecked();
  });

  it('gives a group a role it does not have yet', () => {
    const { onChange } = renderTab({});
    fireEvent.click(
      screen.getByRole('checkbox', {
        name: 'AuthenticatedUsers has role Reviewer',
      }),
    );
    expect(onChange).toHaveBeenCalledWith({
      AuthenticatedUsers: ['Reviewer'],
    });
  });

  it('takes a role away from a group that has it', () => {
    const { onChange } = renderTab({ AuthenticatedUsers: ['Editor'] });
    fireEvent.click(
      screen.getByRole('checkbox', {
        name: 'AuthenticatedUsers has role Editor',
      }),
    );
    expect(onChange).toHaveBeenCalledWith({ AuthenticatedUsers: [] });
  });
});

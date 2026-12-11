import { login } from './login';
import { expect, test } from './test';
import { createWorkflow, getWorkflow, openWorkflowManager } from './workflow';

test.describe('States', () => {
  let workflowId: string;

  test.beforeEach(async ({ page, request }) => {
    workflowId = await createWorkflow(request);
    await login(page);
    await openWorkflowManager(page, workflowId);
  });

  test('As a manager I can add a state', async ({ page, request }) => {
    await page.getByRole('button', { name: 'Add State', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: 'Create new state' });
    await expect(dialog).toBeVisible();
    // Aurora labels the fields "State Name" and "Description (optional)".
    await dialog
      .getByRole('textbox', { name: 'State Name' })
      .fill('Under Review');
    await dialog
      .getByRole('textbox', { name: 'Description (optional)' })
      .fill('Waiting for a second opinion');
    await dialog
      .getByRole('button', { name: 'Add State', exact: true })
      .click();
    await expect(dialog).toBeHidden();

    // The graph shows the new state, and the backend has it.
    // Aurora's graph nodes are groups that hold the state title, not buttons.
    await expect(
      page
        .getByRole('group')
        .filter({ has: page.getByText('Under Review', { exact: true }) }),
    ).toBeVisible();
    const { data } = await getWorkflow(request, workflowId);
    const state = data.states.find(
      (s: { id: string }) => s.id === 'under_review',
    );
    expect(state).toMatchObject({
      title: 'Under Review',
      description: 'Waiting for a second opinion',
    });
  });
});

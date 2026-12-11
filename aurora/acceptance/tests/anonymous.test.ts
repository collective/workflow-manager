import { expect, test } from '@playwright/test';

// No backend fixture: an anonymous visitor changes nothing.
test.describe('Anonymous visitors', () => {
  // Aurora redirects to the site's login page without a `return_url`; Volto
  // redirects to `/controlpanel/workflowmanager/login?return_url=...`.
  test('the server redirects the control panel to the login form', async ({
    request,
  }) => {
    const response = await request.get('/@@controlpanel/workflowmanager', {
      maxRedirects: 0,
    });
    expect(response.status()).toBe(302);
    expect(response.headers()['location']).toContain('/login');
  });

  test('the browser lands on the login form', async ({ page }) => {
    await page.goto('/@@controlpanel/workflowmanager');
    await expect(page).toHaveURL(/\/login/);
    // Aurora's login form has no `#login` id; its heading names the form.
    await expect(
      page.getByRole('heading', { name: 'Sign in to Plone site' }),
    ).toBeVisible();
  });
});

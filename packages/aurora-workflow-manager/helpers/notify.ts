import config from '@plone/registry';

/**
 * Shows a toast of the app. Aurora's toast queue is a utility of the registry,
 * so the screens don't import it: they call this, which does nothing when no
 * app registered one (in tests and in Storybook).
 */
export function notify(
  title: string,
  variant: 'success' | 'error' = 'success',
) {
  let queue:
    { add: (item: { title: string; variant?: string }) => unknown } | undefined;
  try {
    queue = config.getUtility({ name: 'queue', type: 'toast' }).method();
  } catch {
    queue = undefined;
  }
  queue?.add({ title, variant });
}

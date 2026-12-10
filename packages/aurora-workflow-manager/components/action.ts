/**
 * A stand-in for Storybook's `action`, for the stories: it returns a handler
 * that does nothing, so the stories don't depend on the Storybook addon.
 */
export function action(_name: string) {
  return (..._args: unknown[]) => undefined;
}

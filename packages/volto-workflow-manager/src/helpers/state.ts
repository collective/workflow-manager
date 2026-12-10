export interface StateChoice {
  id: string;
  title: string;
}

/**
 * Tell whether a transition of the workflow leads to the state, which makes
 * the state a destination that can only be deleted with a replacement.
 *
 * @param transitions The transitions of the workflow.
 * @param stateId The ID of the state.
 */
export function isDestinationOf(
  transitions: { new_state_id: string | null }[],
  stateId: string,
): boolean {
  return transitions.some((transition) => transition.new_state_id === stateId);
}

/**
 * The states a deleted state can be replaced with: every state but itself.
 *
 * @param states The states of the workflow.
 * @param stateId The ID of the state being deleted.
 */
export function replacementChoices<T extends StateChoice>(
  states: T[],
  stateId: string,
): T[] {
  return states.filter((state) => state.id !== stateId);
}

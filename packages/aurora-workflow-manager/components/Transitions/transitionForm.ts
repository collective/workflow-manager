import type {
  Transition,
  TransitionData,
} from '@plone-collective/workflow-manager-core/types/transition';
import type { StateObject } from '@plone-collective/workflow-manager-core/types/state';
import type { Workflow } from '@plone-collective/workflow-manager-core/types/workflow';

/** Why a transition title can't be used. The screen translates the code. */
export type TransitionTitleError = 'required' | 'tooShort' | 'exists';

/**
 * The editor's form data of a transition, read from the REST API: its
 * properties, its guards and the states it can be triggered from.
 *
 * @param transition The transition, as `listTransitions` returns it.
 * @param states All the states of the workflow, as `listStates` returns them.
 * @returns The data the tabs edit.
 */
export function transitionToData(
  transition: Transition,
  states: StateObject[],
): TransitionData {
  return {
    properties: {
      title: transition.title || '',
      description: transition.description || '',
      new_state_id: transition.new_state_id || null,
      trigger_type: transition.trigger_type === 0,
    },
    guards: {
      roles: transition.guard?.roles || [],
      groups: transition.guard?.groups || [],
      permissions: transition.guard?.permissions || [],
      expr: transition.guard?.expr || '',
    },
    sourceStates: {
      selected: states
        .filter((state) => (state.transitions || []).includes(transition.id))
        .map((state) => state.id),
    },
  };
}

/**
 * The payload `updateTransition` sends for the data of a transition.
 *
 * @param transitionId The id of the transition.
 * @param data The data the tabs edit.
 * @returns The payload of the update.
 */
export function toTransitionPayload(
  transitionId: string,
  data: TransitionData,
) {
  const { properties, guards, sourceStates } = data;
  return {
    id: transitionId,
    title: properties.title,
    description: properties.description,
    new_state_id: properties.new_state_id,
    trigger_type: properties.trigger_type ? 0 : 1,
    guard: {
      roles: guards.roles,
      groups: guards.groups,
      permissions: guards.permissions,
      expr: guards.expr,
    },
    states_with_this_transition: sourceStates.selected,
  };
}

/**
 * The id a new transition gets from its title: spaces become underscores.
 *
 * @param title The title typed by the user.
 * @returns The id, in lower case.
 */
export function transitionIdFromTitle(title: string): string {
  return title.trim().replace(/\s+/g, '_').toLowerCase();
}

/**
 * Checks a title for a new transition against the transitions of the workflow.
 *
 * @param title The title typed by the user.
 * @param workflow The workflow the transition is added to.
 * @returns The problem with the title, or `null` when it can be used.
 */
export function validateTransitionTitle(
  title: string,
  workflow: Workflow,
): TransitionTitleError | null {
  if (!title.trim()) {
    return 'required';
  }
  if (title.length < 2) {
    return 'tooShort';
  }
  const transitionId = transitionIdFromTitle(title);
  const exists = (workflow.transitions || []).some(
    (transition) =>
      transition.id === transitionId ||
      transition.title.toLowerCase() === title.toLowerCase(),
  );
  return exists ? 'exists' : null;
}

import type { Workflow } from '@plone-collective/workflow-manager-core/types/workflow';
import { addTransition, updateState } from '../../api';

/** The data of a transition the editor creates. */
export interface AddTransitionPayload {
  title: string;
  new_state_id: string;
  description?: string;
  clone_from_id?: string;
}

/**
 * Adds a transition to a workflow and, when it has a source state, lists the
 * new transition among that state's transitions.
 *
 * The steps run in order and stop at the first failure, which rejects with
 * the `WorkflowManagerError` of the call that failed. The caller refreshes the
 * workflow afterwards.
 *
 * @param workflow The workflow the transition is added to.
 * @param transitionId The id of the new transition.
 * @param payload The data of the new transition.
 * @param sourceStateId The state the transition starts from, if any.
 */
export async function createAndLinkTransition(
  workflow: Workflow,
  transitionId: string,
  payload: AddTransitionPayload,
  sourceStateId: string | null,
): Promise<void> {
  await addTransition(workflow.id, transitionId, payload);
  if (!sourceStateId) {
    return;
  }
  const sourceState = workflow.states.find(
    (state) => state.id === sourceStateId,
  );
  if (!sourceState) {
    return;
  }
  await updateState(workflow.id, sourceStateId, {
    id: sourceStateId,
    transitions: [...(sourceState.transitions || []), transitionId],
  });
}

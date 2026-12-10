/**
 * Turn a workflow, as the REST API returns it, into the nodes and edges of
 * its graph.
 *
 * Framework-free on purpose: no React, Volto or graph-library imports, so the
 * Volto add-on and a future Aurora add-on can share it.
 */
import type { EdgeData, NodeData, Workflow } from '../types/graph';

/** Centre of the circle the states are laid out on. */
export const LAYOUT_CENTER = { x: 400, y: 300 } as const;
/** The smallest radius of that circle. */
export const LAYOUT_MIN_RADIUS = 200;
/** How much the radius grows with each state. */
export const LAYOUT_RADIUS_PER_STATE = 40;

export interface GraphNode {
  id: string;
  type: 'custom';
  data: NodeData;
  position: { x: number; y: number };
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  type: 'bidirectional';
  data: EdgeData;
}

export interface WorkflowGraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}

/**
 * The radius of the circle for a number of states.
 *
 * @param count The number of states.
 * @returns The radius, never below {@link LAYOUT_MIN_RADIUS}.
 */
export function layoutRadius(count: number): number {
  return Math.max(LAYOUT_MIN_RADIUS, count * LAYOUT_RADIUS_PER_STATE);
}

/**
 * Build the graph of a workflow: one node per state, on a circle, and one
 * edge per transition a state offers.
 *
 * A state without transitions is final. A transition a state names but the
 * workflow does not define is skipped.
 *
 * @param workflow The workflow, as the REST API returns it.
 * @returns The nodes and edges of the graph.
 */
export function workflowToGraph(workflow: Workflow): WorkflowGraphData {
  const states = workflow.states || [];
  const count = states.length;
  const radius = layoutRadius(count);

  const nodes: GraphNode[] = states.map((state, idx) => {
    const angle = (idx * 2 * Math.PI) / count;
    return {
      id: state.id,
      type: 'custom',
      data: {
        label: state.title,
        stateId: state.id,
        isInitial: state.id === workflow.initial_state,
        isFinal: !state.transitions?.length,
      },
      position: {
        x: LAYOUT_CENTER.x + Math.cos(angle) * radius,
        y: LAYOUT_CENTER.y + Math.sin(angle) * radius,
      },
    };
  });

  const transitions = new Map(
    (workflow.transitions || []).map((transition) => [
      transition.id,
      transition,
    ]),
  );
  const edges: GraphEdge[] = [];
  for (const state of states) {
    for (const transitionId of state.transitions || []) {
      const transition = transitions.get(transitionId);
      if (!transition) continue;
      edges.push({
        id: `${state.id}-${transitionId}-${transition.new_state_id}`,
        source: state.id,
        target: transition.new_state_id,
        type: 'bidirectional',
        data: {
          label: transition.title,
          transitionId: transition.id,
        },
      });
    }
  }

  return { nodes, edges };
}

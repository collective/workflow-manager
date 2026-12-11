import { describe, expect, it } from 'vitest';
import type { Workflow } from '../types/graph';
import {
  LAYOUT_CENTER,
  LAYOUT_MIN_RADIUS,
  layoutRadius,
  workflowToGraph,
} from './graph';

function workflow(overrides: Partial<Workflow> = {}): Workflow {
  return {
    id: 'simple_publication_workflow',
    title: 'Simple Publication Workflow',
    description: '',
    assigned_types: [],
    initial_state: 'private',
    states: [
      { id: 'private', title: 'Private', transitions: ['publish', 'submit'] },
      { id: 'pending', title: 'Pending review', transitions: ['publish'] },
      { id: 'published', title: 'Published', transitions: [] },
    ],
    transitions: [
      { id: 'publish', title: 'Publish', new_state_id: 'published' },
      {
        id: 'submit',
        title: 'Submit for publication',
        new_state_id: 'pending',
      },
    ],
    ...overrides,
  };
}

describe('layoutRadius', () => {
  it.each([
    [0, LAYOUT_MIN_RADIUS],
    [3, LAYOUT_MIN_RADIUS],
    [5, LAYOUT_MIN_RADIUS],
    [6, 240],
    [10, 400],
  ])('%i states: radius %i', (count, expected) => {
    expect(layoutRadius(count)).toBe(expected);
  });
});

describe('workflowToGraph: nodes', () => {
  const { nodes } = workflowToGraph(workflow());

  it('has one node per state, in order', () => {
    expect(nodes.map((node) => node.id)).toEqual([
      'private',
      'pending',
      'published',
    ]);
  });

  it('labels each node with the state title', () => {
    expect(nodes.map((node) => node.data.label)).toEqual([
      'Private',
      'Pending review',
      'Published',
    ]);
  });

  it('marks the initial state only', () => {
    expect(nodes.map((node) => node.data.isInitial)).toEqual([
      true,
      false,
      false,
    ]);
  });

  it('marks states without transitions as final', () => {
    expect(nodes.map((node) => node.data.isFinal)).toEqual([
      false,
      false,
      true,
    ]);
  });

  it('treats a state with no transitions key as final', () => {
    const graph = workflowToGraph(
      workflow({ states: [{ id: 'only', title: 'Only' }] }),
    );
    expect(graph.nodes[0].data.isFinal).toBe(true);
  });

  it('puts the first state to the right of the centre', () => {
    expect(nodes[0].position).toEqual({
      x: LAYOUT_CENTER.x + LAYOUT_MIN_RADIUS,
      y: LAYOUT_CENTER.y,
    });
  });

  it('puts every state on the circle', () => {
    for (const node of nodes) {
      const distance = Math.hypot(
        node.position.x - LAYOUT_CENTER.x,
        node.position.y - LAYOUT_CENTER.y,
      );
      expect(distance).toBeCloseTo(LAYOUT_MIN_RADIUS);
    }
  });
});

describe('workflowToGraph: edges', () => {
  it('has one edge per transition a state offers', () => {
    const { edges } = workflowToGraph(workflow());
    expect(
      edges.map((edge) => [edge.source, edge.data.transitionId, edge.target]),
    ).toEqual([
      ['private', 'publish', 'published'],
      ['private', 'submit', 'pending'],
      ['pending', 'publish', 'published'],
    ]);
  });

  it('gives each edge a unique id and the transition title', () => {
    const { edges } = workflowToGraph(workflow());
    expect(new Set(edges.map((edge) => edge.id)).size).toBe(edges.length);
    expect(edges[0]).toMatchObject({
      id: 'private-publish-published',
      type: 'bidirectional',
      data: { label: 'Publish' },
    });
  });

  it('skips transitions the workflow does not define', () => {
    const { edges } = workflowToGraph(
      workflow({
        states: [{ id: 'private', title: 'Private', transitions: ['gone'] }],
      }),
    );
    expect(edges).toEqual([]);
  });
});

describe('workflowToGraph: empty workflow', () => {
  it('has no nodes and no edges', () => {
    expect(workflowToGraph(workflow({ states: [], transitions: [] }))).toEqual({
      nodes: [],
      edges: [],
    });
  });
});

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import type { Edge, Node } from '@xyflow/react';
import useHistory from './useHistory';

// The graph the hook changes: a stand-in for React Flow's nodes and edges.
const flow = vi.hoisted(() => ({
  nodes: [] as Node[],
  edges: [] as Edge[],
}));

vi.mock('@xyflow/react', () => ({
  useReactFlow: () => ({
    setNodes: (update: Node[] | ((nodes: Node[]) => Node[])) => {
      flow.nodes = typeof update === 'function' ? update(flow.nodes) : update;
    },
    setEdges: (update: Edge[] | ((edges: Edge[]) => Edge[])) => {
      flow.edges = typeof update === 'function' ? update(flow.edges) : update;
    },
  }),
}));

const node = (id: string): Node => ({
  id,
  position: { x: 0, y: 0 },
  data: { label: id },
});
const edge = (id: string): Edge => ({ id, source: 'a', target: 'b' });

describe('useHistory', () => {
  beforeEach(() => {
    flow.nodes = [node('draft')];
    flow.edges = [];
  });

  it('adds a node and removes it again on undo, then adds it on redo', () => {
    const { result } = renderHook(() => useHistory());

    act(() => result.current.addNode(node('review')));
    expect(flow.nodes.map((n) => n.id)).toEqual(['draft', 'review']);

    act(() => result.current.undo());
    expect(flow.nodes.map((n) => n.id)).toEqual(['draft']);

    act(() => result.current.redo());
    expect(flow.nodes.map((n) => n.id)).toEqual(['draft', 'review']);
  });

  it('restores a removed edge on undo', () => {
    flow.edges = [edge('submit')];
    const { result } = renderHook(() => useHistory());

    act(() => result.current.removeEdge(edge('submit')));
    expect(flow.edges).toEqual([]);

    act(() => result.current.undo());
    expect(flow.edges.map((e) => e.id)).toEqual(['submit']);
  });

  it('reverts several changes made together, newest first', () => {
    const { result } = renderHook(() => useHistory());

    act(() => {
      result.current.addNode(node('review'));
      result.current.addEdge(edge('submit'));
    });
    act(() => result.current.undo());
    expect(flow.edges).toEqual([]);
    expect(flow.nodes.map((n) => n.id)).toEqual(['draft', 'review']);

    act(() => result.current.undo());
    expect(flow.nodes.map((n) => n.id)).toEqual(['draft']);
  });

  it('drops the undone changes when a new change is made', () => {
    const { result } = renderHook(() => useHistory());

    act(() => result.current.addNode(node('review')));
    act(() => result.current.undo());
    act(() => result.current.addNode(node('published')));
    act(() => result.current.redo());

    expect(flow.nodes.map((n) => n.id)).toEqual(['draft', 'published']);
  });

  it('does nothing to the graph when there is nothing to undo', () => {
    const { result } = renderHook(() => useHistory());

    act(() => result.current.undo());

    expect(flow.nodes.map((n) => n.id)).toEqual(['draft']);
  });
});

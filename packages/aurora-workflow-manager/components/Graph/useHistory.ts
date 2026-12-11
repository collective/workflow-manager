import { useCallback, useRef, useState } from 'react';
import { type Edge, type Node, useReactFlow } from '@xyflow/react';

/** What a history entry did to the graph, so undo and redo can reverse it. */
export enum HistoryAction {
  AddNode = 'addNode',
  RemoveNode = 'removeNode',
  AddEdge = 'addEdge',
  RemoveEdge = 'removeEdge',
}

export type HistoryItem = {
  action: HistoryAction;
  data: Node | Edge | undefined;
};

/**
 * Undo and redo over the nodes and edges of the graph. Each change records
 * the item it touched; undo and redo apply the opposite or the same change
 * without recording it again.
 *
 * Must be used inside a React Flow provider.
 *
 * @returns The four changes, and `undo` and `redo`.
 */
export default function useHistory() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const currentIndex = useRef(-1);

  const { setNodes, setEdges } = useReactFlow();

  const addToHistory = useCallback((newState: HistoryItem) => {
    // A new change drops whatever could have been redone.
    const keep = currentIndex.current + 1;
    currentIndex.current = keep;
    setHistory((prev) => [...prev.slice(0, keep), newState]);
  }, []);

  const addNode = useCallback(
    (node: Node | undefined, shouldAddToHistory = true) => {
      if (node) setNodes((prevNodes) => prevNodes.concat(node));
      if (shouldAddToHistory)
        addToHistory({
          action: HistoryAction.AddNode,
          data: node,
        });
    },
    [addToHistory, setNodes],
  );

  const addEdge = useCallback(
    (edge: Edge | undefined, shouldAddToHistory = true) => {
      if (edge) setEdges((prevEdges) => prevEdges.concat(edge));
      if (shouldAddToHistory)
        addToHistory({
          action: HistoryAction.AddEdge,
          data: edge,
        });
    },
    [addToHistory, setEdges],
  );

  const removeNode = useCallback(
    (node: Node | undefined, shouldAddToHistory = true) => {
      if (node)
        setNodes((prevNodes) =>
          prevNodes.filter((prevNode) => prevNode.id !== node.id),
        );
      if (shouldAddToHistory)
        addToHistory({
          action: HistoryAction.RemoveNode,
          data: node,
        });
    },
    [addToHistory, setNodes],
  );

  const removeEdge = useCallback(
    (edge: Edge | undefined, shouldAddToHistory = true) => {
      if (edge)
        setEdges((prevEdges) =>
          prevEdges.filter((prevEdge) => prevEdge.id !== edge.id),
        );
      if (shouldAddToHistory)
        addToHistory({
          action: HistoryAction.RemoveEdge,
          data: edge,
        });
    },
    [addToHistory, setEdges],
  );

  const undo = useCallback(() => {
    const canUndo = currentIndex.current > -1;
    if (canUndo) {
      const { action, data } = history[currentIndex.current] || {};
      currentIndex.current -= 1;
      switch (action) {
        case HistoryAction.AddNode: {
          removeNode(data as Node, false);
          break;
        }
        case HistoryAction.AddEdge: {
          removeEdge(data as Edge, false);
          break;
        }
        case HistoryAction.RemoveNode: {
          addNode(data as Node, false);
          break;
        }
        case HistoryAction.RemoveEdge: {
          addEdge(data as Edge, false);
          break;
        }
      }
    }
  }, [addEdge, addNode, history, removeEdge, removeNode]);

  const redo = useCallback(() => {
    const canRedo = currentIndex.current < history.length - 1;
    if (canRedo) {
      currentIndex.current += 1;
      const { action, data } = history[currentIndex.current] || {};
      switch (action) {
        case HistoryAction.AddNode: {
          addNode(data as Node, false);
          break;
        }
        case HistoryAction.AddEdge: {
          addEdge(data as Edge, false);
          break;
        }
        case HistoryAction.RemoveNode: {
          removeNode(data as Node, false);
          break;
        }
        case HistoryAction.RemoveEdge: {
          removeEdge(data as Edge, false);
          break;
        }
      }
    }
  }, [addEdge, addNode, history, removeEdge, removeNode]);

  return { addNode, removeNode, addEdge, removeEdge, undo, redo };
}

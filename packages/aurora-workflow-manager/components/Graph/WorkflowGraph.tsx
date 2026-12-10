import type { FC, MouseEvent } from 'react';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Background,
  Controls,
  ConnectionMode,
  MarkerType,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  reconnectEdge,
  useEdgesState,
  useNodesState,
  type Connection,
  type DefaultEdgeOptions,
  type Edge,
  type FitViewOptions,
  type Node,
  type OnReconnect,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { Workflow } from '@plone-collective/workflow-manager-core/types/workflow';
import type {
  EdgeData,
  NodeData,
} from '@plone-collective/workflow-manager-core/types/graph';
import { workflowToGraph } from '@plone-collective/workflow-manager-core/helpers/graph';
import CreateTransition from '../Transitions/CreateTransition';
import CustomEdge from './Edges/CustomEdge';
import CustomNode from './Nodes/CustomNode';

/** The item a click on the graph selects: a state node or a transition edge. */
export interface SelectedItem {
  kind: 'state' | 'transition';
  id: string;
}

export interface WorkflowGraphProps {
  workflow: Workflow;
  /**
   * Called with the state clicked, or the transition of the edge clicked. The
   * parent shows the matching editor. Replaces the Volto selection in redux.
   */
  onSelectItem?: (item: SelectedItem | null) => void;
  /** Called after a transition is created from the graph, so the parent refreshes the workflow. */
  onCreated?: () => void;
}

const fitViewOptions: FitViewOptions = { padding: 0.2 };
const defaultEdgeOptions: DefaultEdgeOptions = {
  animated: false,
  type: 'bidirectional',
};
const edgeTypes = { bidirectional: CustomEdge };
const nodeTypes = { custom: CustomNode };

const WorkflowGraphInner: FC<WorkflowGraphProps> = ({
  workflow,
  onSelectItem,
  onCreated,
}) => {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node<NodeData>>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge<EdgeData>>([]);
  const [isCreateTransitionOpen, setCreateTransitionOpen] = useState(false);
  const [newTransitionInfo, setNewTransitionInfo] = useState<{
    source: string;
    target: string;
  } | null>(null);

  // Lay the graph out again whenever the workflow changes.
  useEffect(() => {
    const graph = workflowToGraph(workflow);
    setNodes(graph.nodes as Node<NodeData>[]);
    setEdges(
      graph.edges.map((edge): Edge<EdgeData> => ({
        ...edge,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: '#b1b1b7',
        },
      })),
    );
  }, [workflow, setNodes, setEdges]);

  const onConnect = useCallback((connection: Connection) => {
    setNewTransitionInfo({
      source: connection.source,
      target: connection.target,
    });
    setCreateTransitionOpen(true);
  }, []);

  const handleCloseCreateDialog = () => {
    setCreateTransitionOpen(false);
    setNewTransitionInfo(null);
  };

  const onReconnect: OnReconnect = useCallback(
    (oldEdge, newConnection) => {
      setEdges((els) => reconnectEdge(oldEdge, newConnection, els));
    },
    [setEdges],
  );

  const onNodeClick = useCallback(
    (_event: MouseEvent, node: Node<NodeData>) => {
      onSelectItem?.({ kind: 'state', id: node.id });
    },
    [onSelectItem],
  );

  const onEdgeClick = useCallback(
    (_event: MouseEvent, edge: Edge<EdgeData>) => {
      const transitionId = edge.data?.transitionId;
      if (transitionId) {
        onSelectItem?.({ kind: 'transition', id: transitionId });
      }
    },
    [onSelectItem],
  );

  return (
    <>
      <div className="h-full w-full">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          onReconnect={onReconnect}
          onNodeClick={onNodeClick}
          onEdgeClick={onEdgeClick}
          edgeTypes={edgeTypes}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={fitViewOptions}
          defaultEdgeOptions={defaultEdgeOptions}
          connectionMode={ConnectionMode.Strict}
        >
          <Background />
          <Controls />
          <MiniMap nodeColor={(node) => (node.selected ? '#0078d4' : '#ddd')} />
        </ReactFlow>
      </div>
      <CreateTransition
        workflowId={workflow.id}
        workflow={workflow}
        isOpen={isCreateTransitionOpen}
        onClose={handleCloseCreateDialog}
        onCreated={onCreated}
        initialSourceStateId={newTransitionInfo?.source}
        initialDestinationStateId={newTransitionInfo?.target}
      />
    </>
  );
};

/**
 * The graph of a workflow: a node per state and an edge per transition. Click
 * a node or an edge to select it; connect two nodes to add a transition
 * between them; drag an edge's end to another state to move the transition.
 */
const WorkflowGraph: FC<WorkflowGraphProps> = (props) => {
  const { t } = useTranslation();
  if (!props.workflow) {
    return (
      <div>
        {t('workflowManager.graph.loading', {
          defaultValue: 'Loading workflow...',
        })}
      </div>
    );
  }
  return (
    <ReactFlowProvider>
      <WorkflowGraphInner {...props} />
    </ReactFlowProvider>
  );
};

export default WorkflowGraph;

import { useCallback, useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { selectWorkflowItem } from '../../actions';
import {
  ReactFlow,
  ReactFlowProvider,
  Controls,
  Background,
  MiniMap,
  reconnectEdge,
  useEdgesState,
  useNodesState,
  ConnectionMode,
  MarkerType,
  type Node,
  type Edge,
  type FitViewOptions,
  type OnReconnect,
  type DefaultEdgeOptions,
  type Connection,
} from '@xyflow/react';
import CustomEdge from './Edges/CustomEdge';
import CustomNode from './Nodes/CustomNode';
import type { Workflow, EdgeData, NodeData } from '../../types/graph';
import { workflowToGraph } from '../../helpers/graph';
import '@xyflow/react/dist/style.css';
import CreateTransition from '../Transitions/CreateTransition';
import { setSidebarTab } from '@plone/volto/actions/sidebar/sidebar';

const fitViewOptions: FitViewOptions = { padding: 0.2 };
const defaultEdgeOptions: DefaultEdgeOptions = {
  animated: false,
  type: 'bidirectional',
};
const edgeTypes = { bidirectional: CustomEdge };
const nodeTypes = { custom: CustomNode };

interface WorkflowGraphProps {
  workflow: Workflow;
}

const WorkflowGraphInner: React.FC<WorkflowGraphProps> = ({ workflow }) => {
  const dispatch = useDispatch();
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [isCreateTransitionOpen, setCreateTransitionOpen] = useState(false);
  const [newTransitionInfo, setNewTransitionInfo] = useState<{
    source: string;
    target: string;
  } | null>(null);

  useEffect(() => {
    if (!workflow) return;

    const graph = workflowToGraph(workflow);
    setNodes(graph.nodes as Node<NodeData>[]);
    setEdges(
      graph.edges.map(
        (edge): Edge<EdgeData> => ({
          ...edge,
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: '#b1b1b7',
          },
        }),
      ),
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
    (_event: React.MouseEvent, node: Node<NodeData>) => {
      const selected = { kind: 'state' as const, id: node.id };
      dispatch(selectWorkflowItem(selected));
      dispatch(setSidebarTab(1));
    },
    [dispatch],
  );

  const onEdgeClick = useCallback(
    (_event: React.MouseEvent, edge: Edge<EdgeData>) => {
      const transitionId = edge.data?.transitionId;
      if (transitionId) {
        const selected = { kind: 'transition' as const, id: transitionId };
        dispatch(selectWorkflowItem(selected));
        dispatch(setSidebarTab(2));
      }
    },
    [dispatch],
  );

  return (
    <>
      <div style={{ width: '100%', height: '100%' }}>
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
        isOpen={isCreateTransitionOpen}
        onClose={handleCloseCreateDialog}
        initialSourceStateId={newTransitionInfo?.source}
        initialDestinationStateId={newTransitionInfo?.target}
      />
    </>
  );
};

const WorkflowGraph: React.FC<WorkflowGraphProps> = (props) => {
  if (!props.workflow) {
    return <div>Loading workflow...</div>;
  }
  return (
    <ReactFlowProvider>
      <WorkflowGraphInner {...props} />
    </ReactFlowProvider>
  );
};

export default WorkflowGraph;

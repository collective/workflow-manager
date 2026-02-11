import { useCallback, useState, useEffect } from 'react';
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
import { updateTransition } from '../../actions/transition';
import { getWorkflow } from '../../actions/workflow';
import { toast } from 'react-toastify';
import Toast from '@plone/volto/components/manage/Toast/Toast';
import { useAppDispatch } from '../../types';
import CustomEdge from './Edges/CustomEdge';
import CustomNode from './Nodes/CustomNode';
import type { Workflow, EdgeData, NodeData } from '../../types/graph';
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
  const dispatch = useAppDispatch();
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [isCreateTransitionOpen, setCreateTransitionOpen] = useState(false);
  const [newTransitionInfo, setNewTransitionInfo] = useState<{
    source: string;
    target: string;
  } | null>(null);

  useEffect(() => {
    if (!workflow) return;

    const nodeCount = workflow.states.length;
    const radius = Math.max(200, nodeCount * 40);
    const newNodes: Node<NodeData>[] = workflow.states.map((state, idx) => {
      const angle = (idx * 2 * Math.PI) / nodeCount;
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
          x: 400 + Math.cos(angle) * radius,
          y: 300 + Math.sin(angle) * radius,
        },
      };
    });

    const newEdges: Edge<EdgeData>[] = [];
    const transitionsMap = new Map(
      (workflow.transitions || []).map((t) => [t.id, t]),
    );
    workflow.states.forEach((state) => {
      (state.transitions || []).forEach((transitionId) => {
        const transition = transitionsMap.get(transitionId);
        if (!transition) return;

        newEdges.push({
          id: `${state.id}-${transitionId}-${transition.new_state_id}`,
          source: state.id,
          target: transition.new_state_id,
          type: 'bidirectional',
          data: {
            label: transition.title,
            transitionId: transition.id,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: '#b1b1b7',
          },
        });
      });
    });

    setNodes(newNodes);
    setEdges(newEdges);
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
      const previousEdges = edges;

      // Optimistically update the edge position in the local graph
      setEdges((els) => reconnectEdge(oldEdge, newConnection, els));

      const transitionId = oldEdge.data?.transitionId as string | undefined;
      const workflowId = workflow?.id;

      const originalSourceId = oldEdge.source;
      const originalTargetId = oldEdge.target;

      const newSourceId = newConnection.source ?? originalSourceId;
      const newTargetId = newConnection.target ?? originalTargetId;

      // If we don't have the necessary IDs, just keep the optimistic update
      if (!transitionId || !workflowId || !newSourceId || !newTargetId) {
        return;
      }

      const sourceChanged = newSourceId !== originalSourceId;
      const targetChanged = newTargetId !== originalTargetId;

      // Nothing relevant changed, no need to persist
      if (!sourceChanged && !targetChanged) {
        return;
      }

      (async () => {
        try {
          const payload: {
            new_state_id?: string;
            states_with_this_transition?: string[];
          } = {};

          if (targetChanged) {
            payload.new_state_id = newTargetId;
          }

          if (sourceChanged) {
            const currentSourceStateIds =
              workflow.states
                ?.filter(
                  (state) => (state.transitions || []).includes(transitionId),
                )
                .map((state) => state.id) || [];

            const updatedSourceStateIds = Array.from(
              new Set(
                currentSourceStateIds
                  .filter((id) => id !== originalSourceId)
                  .concat(newSourceId),
              ),
            );

            payload.states_with_this_transition = updatedSourceStateIds;
          }

          const result: any = await dispatch(
            updateTransition(workflowId, transitionId, payload),
          );

          if (result && result.error) {
            setEdges(previousEdges);
            toast.error(
              <Toast
                error
                title="Failed to update connection"
                content="The workflow transition could not be updated. The connection has been reverted."
              />,
            );
            return;
          }

          // Ensure the client-side workflow matches the backend after the change
          await dispatch(getWorkflow(workflowId));
        } catch (_error) {
          setEdges(previousEdges);
          toast.error(
            <Toast
              error
              title="Failed to update connection"
              content="An unexpected error occurred while updating the workflow. The connection has been reverted."
            />,
          );
        }
      })();
    },
    [dispatch, edges, setEdges, workflow],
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

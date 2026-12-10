import type { FC } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { NodeData } from '@plone-collective/workflow-manager-core/types/graph';
import './index.css';

interface CustomNodeProps extends NodeProps {
  data: NodeData;
}

/** A state of the graph: its title, and its description on wide screens. */
const CustomNode: FC<CustomNodeProps> = ({ data, id, selected }) => {
  return (
    <div
      className={`custom-node ${selected ? 'selected' : ''}`}
      data-node-id={id}
      title={data.description || data.label}
    >
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: '#555' }}
        isConnectable={true}
      />

      <div className="node-content">
        <strong>{data.label}</strong>
        {data.description && (
          <div className="node-description">{data.description}</div>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Right}
        style={{ background: '#555' }}
        isConnectable={true}
      />
    </div>
  );
};

export default CustomNode;

import type { CSSProperties, FC } from 'react';
import { useMemo } from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  useStore,
} from '@xyflow/react';
import type { EdgeProps, ReactFlowState } from '@xyflow/react';
import type { EdgeData } from '@plone-collective/workflow-manager-core/types/graph';
import {
  getBidirectionalLabelPosition,
  getBidirectionalOffset,
  getSpecialPath,
  truncateLabel,
} from './edgeGeometry';

interface CustomEdgeProps extends EdgeProps {
  data?: EdgeData;
  pathOptions?: {
    borderRadius?: number;
  };
}

/**
 * A transition of the graph. When two states are linked both ways, the two
 * edges curve apart, so they don't sit on top of each other; a single edge is
 * a smooth step. The label is the transition's title, cut to two words.
 */
const CustomEdge: FC<CustomEdgeProps> = (props) => {
  const {
    id,
    source,
    target,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    data,
    selected,
    markerEnd,
    style,
    pathOptions,
  } = props;

  const shouldCurve = useStore((state: ReactFlowState) => {
    const partner = state.edges.find(
      (edge) =>
        edge.id !== id && edge.source === target && edge.target === source,
    );
    return partner ? id.localeCompare(partner.id) > 0 : false;
  });

  const [defaultPath, defaultLabelX, defaultLabelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    borderRadius: pathOptions?.borderRadius ?? 10,
  });

  let edgePath = defaultPath;
  let labelX = defaultLabelX;
  let labelY = defaultLabelY;

  if (shouldCurve) {
    const ends = { sourceX, sourceY, targetX, targetY };
    const offset = getBidirectionalOffset(ends);
    edgePath = getSpecialPath(ends, offset);
    const labelPosition = getBidirectionalLabelPosition(ends, offset);
    labelX = labelPosition.x;
    labelY = labelPosition.y;
  }

  const truncatedLabel = useMemo(
    () => truncateLabel(data?.label),
    [data?.label],
  );

  const labelStyle = useMemo<CSSProperties>(() => {
    const baseStyle: CSSProperties = {
      position: 'absolute',
      transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
      fontSize: 10,
      fontWeight: 600,
      padding: '5px 10px',
      borderRadius: 12,
      pointerEvents: 'all',
      maxWidth: '140px',
      textAlign: 'center',
      boxShadow: '0 1px 2px rgba(30, 58, 138, 0.18)',
      transition:
        'background-color 140ms ease, border-color 140ms ease, color 140ms ease, box-shadow 140ms ease',
    };

    if (selected) {
      return {
        ...baseStyle,
        background: '#dbe6ff',
        border: '1px solid #3b6ef5',
        color: '#102349',
        boxShadow: '0 3px 8px rgba(59, 110, 245, 0.28)',
      };
    }

    return {
      ...baseStyle,
      background: '#f5f8ff',
      border: '1px solid #c4d4ff',
      color: '#1e3a8a',
    };
  }, [labelX, labelY, selected]);

  const edgeColor = selected ? '#0078d4' : '#b1b1b7';
  const edgeWidth = selected ? 2 : 1.5;

  return (
    <>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          ...style,
          stroke: edgeColor,
          strokeWidth: edgeWidth,
          strokeDasharray: '5,5',
        }}
      />
      {data?.label && (
        <EdgeLabelRenderer>
          <div
            style={labelStyle}
            className="nodrag nopan"
            title={data.description || data.label}
          >
            {truncatedLabel}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
};

export default CustomEdge;

import { ReactFlow, type Node } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { Meta, StoryObj } from '@storybook/react-vite';
import type { NodeData } from '@plone-collective/workflow-manager-core/types/graph';
import CustomNode from './CustomNode';

interface StoryArgs {
  data: NodeData;
}

const nodeTypes = { custom: CustomNode };

/**
 * A node needs the React Flow store for its handles, so the story renders it
 * inside a React Flow with one node.
 */
const meta = {
  title: 'Graph/Nodes/CustomNode',
  decorators: [
    (Story) => (
      <div className="h-48 w-80">
        <Story />
      </div>
    ),
  ],
  parameters: {
    layout: 'centered',
  },
  args: {
    data: {
      label: 'Draft',
      description: 'Being written.',
      stateId: 'draft',
      isInitial: true,
      isFinal: false,
    },
  },
  render: ({ data }: StoryArgs) => {
    const nodes: Node<NodeData>[] = [
      {
        id: data.stateId as string,
        type: 'custom',
        position: { x: 60, y: 40 },
        data,
      },
    ];
    return (
      <ReactFlow
        nodes={nodes}
        edges={[]}
        nodeTypes={nodeTypes}
        fitView
        proOptions={{ hideAttribution: true }}
      />
    );
  },
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A state with its description. */
export const Default: Story = {};

/** A final state, with no transition out of it. */
export const Final: Story = {
  args: {
    data: {
      label: 'Published',
      description: 'Visible to everyone.',
      stateId: 'published',
      isInitial: false,
      isFinal: true,
    },
  },
};

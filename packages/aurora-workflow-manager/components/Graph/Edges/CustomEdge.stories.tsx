import { ReactFlow, type Edge, type Node } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { Meta, StoryObj } from '@storybook/react-vite';
import CustomEdge from './CustomEdge';

const edgeTypes = { bidirectional: CustomEdge };

const nodes: Node[] = [
  {
    id: 'draft',
    type: 'default',
    position: { x: 0, y: 60 },
    data: { label: 'Draft' },
  },
  {
    id: 'published',
    type: 'default',
    position: { x: 320, y: 60 },
    data: { label: 'Published' },
  },
];

/**
 * An edge needs the React Flow store to find its partner edge, so the story
 * renders it inside a React Flow with two states.
 */
const meta = {
  title: 'Graph/Edges/CustomEdge',
  decorators: [
    (Story) => (
      <div className="h-80 w-[480px]">
        <Story />
      </div>
    ),
  ],
  parameters: {
    layout: 'centered',
  },
  render: () => {
    const edges: Edge[] = [
      {
        id: 'draft-submit-published',
        source: 'draft',
        target: 'published',
        type: 'bidirectional',
        data: { label: 'Submit for review', transitionId: 'submit' },
      },
    ];
    return (
      <ReactFlow
        nodes={nodes}
        edges={edges}
        edgeTypes={edgeTypes}
        fitView
        proOptions={{ hideAttribution: true }}
      />
    );
  },
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

/** One transition between two states: a smooth step with its title. */
export const Single: Story = {};

/** Two transitions in both directions: each curves away from the other. */
export const Bidirectional: Story = {
  render: () => {
    const edges: Edge[] = [
      {
        id: 'draft-submit-published',
        source: 'draft',
        target: 'published',
        type: 'bidirectional',
        data: { label: 'Submit for review', transitionId: 'submit' },
      },
      {
        id: 'published-reject-draft',
        source: 'published',
        target: 'draft',
        type: 'bidirectional',
        data: { label: 'Reject', transitionId: 'reject' },
      },
    ];
    return (
      <ReactFlow
        nodes={nodes}
        edges={edges}
        edgeTypes={edgeTypes}
        fitView
        proOptions={{ hideAttribution: true }}
      />
    );
  },
};

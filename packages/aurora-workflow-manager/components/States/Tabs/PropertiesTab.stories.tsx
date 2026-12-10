import { useState, type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { workflowFixture } from '../../fixtures';
import PropertiesTab from './PropertiesTab';

const draft = workflowFixture.states[0];
const published = workflowFixture.states[1];

/** Keeps the edited data, as the editor does, so the fields can be typed in. */
function Harness(args: ComponentProps<typeof PropertiesTab>) {
  const [data, setData] = useState(args.data);
  return (
    <PropertiesTab
      {...args}
      data={data}
      onChange={(next) => {
        setData(next);
        args.onChange(next);
      }}
    />
  );
}

const meta = {
  title: 'Workflow Manager/States/Tabs/PropertiesTab',
  component: PropertiesTab,
  render: (args) => <Harness {...args} />,
  args: {
    data: {
      title: draft.title,
      description: draft.description ?? '',
      isInitialState: true,
    },
    onChange: () => {},
    handleDeleteState: () => {},
    selectedStateId: draft.id,
    isDisabled: false,
  },
} satisfies Meta<typeof PropertiesTab>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The title, description and initial-state switch of the state. */
export const Default: Story = {};

/** No state is selected: the tab only says so. */
export const NoStateSelected: Story = {
  args: { selectedStateId: null, isDisabled: true },
};

/** A transition leads to this state: deleting it asks for a replacement. */
export const NeedsReplacement: Story = {
  args: {
    data: {
      title: published.title,
      description: published.description ?? '',
      isInitialState: false,
    },
    selectedStateId: published.id,
    needsReplacement: true,
    replacementStates: workflowFixture.states.filter(
      (state) => state.id !== published.id,
    ),
  },
};

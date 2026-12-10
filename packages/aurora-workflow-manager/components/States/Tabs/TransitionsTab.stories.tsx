import { useState, type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { workflowFixture } from '../../fixtures';
import TransitionsTab from './TransitionsTab';

/** Keeps the selection, as the editor does, so the checkboxes can be toggled. */
function Harness(args: ComponentProps<typeof TransitionsTab>) {
  const [data, setData] = useState(args.data);
  return (
    <TransitionsTab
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
  title: 'Workflow Manager/States/Tabs/TransitionsTab',
  component: TransitionsTab,
  render: (args) => <Harness {...args} />,
  args: {
    data: { selected: workflowFixture.states[0].transitions ?? [] },
    availableTransitions: workflowFixture.transitions,
    onChange: () => {},
    isDisabled: false,
  },
} satisfies Meta<typeof TransitionsTab>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One checkbox per transition of the workflow. */
export const Default: Story = {};

/** No state is selected: the tab only says so. */
export const Disabled: Story = {
  args: { isDisabled: true },
};

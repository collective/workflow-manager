import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from '../../action';
import { workflowFixture } from '../../fixtures';
import SourceStatesTab from './SourceStatesTab';

const meta = {
  title: 'Transitions/Tabs/SourceStatesTab',
  component: SourceStatesTab,
  parameters: {
    layout: 'padded',
  },
  args: {
    data: { selected: ['draft'] },
    availableStates: workflowFixture.states,
    onChange: action('change'),
    isDisabled: false,
  },
} satisfies Meta<typeof SourceStatesTab>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One checkbox per state; the ticked ones can start the transition. */
export const Default: Story = {};

/** No transition is selected: the tab says what to pick. */
export const Disabled: Story = {
  args: {
    isDisabled: true,
  },
};

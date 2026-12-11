import type { Meta, StoryObj } from '@storybook/react-vite';
import { action } from '../../action';
import { workflowFixture } from '../../fixtures';
import PropertiesTab from './PropertiesTab';

const meta = {
  title: 'Transitions/Tabs/PropertiesTab',
  component: PropertiesTab,
  parameters: {
    layout: 'padded',
  },
  args: {
    data: {
      title: 'Submit for review',
      description: 'Send the draft to the reviewers.',
      new_state_id: 'published',
      trigger_type: false,
    },
    schema: {
      title: 'Transition Properties',
      properties: {
        new_state_id: {
          choices: workflowFixture.states.map((state) => [
            state.id,
            state.title,
          ]),
        },
      },
    },
    selectedTransitionId: 'submit',
    handleDeleteTransition: action('delete'),
    onChange: action('change'),
    isDisabled: false,
  },
} satisfies Meta<typeof PropertiesTab>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The fields of the transition, and the button to delete it. */
export const Default: Story = {};

/** No transition is selected: the tab says what to pick. */
export const Disabled: Story = {
  args: {
    isDisabled: true,
  },
};

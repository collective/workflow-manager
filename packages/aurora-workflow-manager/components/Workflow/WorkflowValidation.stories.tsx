import type { Meta, StoryObj } from '@storybook/react-vite';
import WorkflowValidation from './WorkflowValidation';

const meta = {
  title: 'Workflow Manager/Control panel/Validation',
  component: WorkflowValidation,
  args: {
    validationErrors: null,
  },
} satisfies Meta<typeof WorkflowValidation>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Before a sanity check: the button is not shown. */
export const NotChecked: Story = {};

/** The last check found nothing. */
export const Clean: Story = {
  args: {
    validationErrors: {
      state_errors: [],
      transition_errors: [],
      initial_state_error: false,
    },
  },
};

/** The last check found errors in a state and in a transition. */
export const WithErrors: Story = {
  args: {
    validationErrors: {
      state_errors: [{ id: 'draft', title: 'Draft', error: 'No roles.' }],
      transition_errors: [
        {
          id: 'submit',
          title: 'Submit for review',
          error: 'Points to a missing state.',
        },
      ],
      initial_state_error: true,
    },
  },
};

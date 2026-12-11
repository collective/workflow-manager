import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ValidationErrors } from '@plone-collective/workflow-manager-core/types/workflow';
import WorkflowValidation from './WorkflowValidation';

const clean: ValidationErrors = {
  state_errors: [],
  transition_errors: [],
  initial_state_error: false,
};

const broken: ValidationErrors = {
  state_errors: [{ id: 'draft', title: 'Draft', error: 'No roles.' }],
  transition_errors: [{ id: 'submit', error: 'Points to a missing state.' }],
  initial_state_error: true,
};

describe('WorkflowValidation', () => {
  it('renders nothing before a sanity check has run', () => {
    const { container } = render(
      <WorkflowValidation validationErrors={null} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('offers the results of a clean check, with no errors listed', async () => {
    render(<WorkflowValidation validationErrors={clean} />);
    fireEvent.click(
      screen.getByRole('button', { name: 'View Validation Results' }),
    );

    const dialog = await screen.findByRole('dialog');
    expect(
      within(dialog).getByText('No validation errors found.'),
    ).toBeInTheDocument();
  });

  it('lists every error when the check found some', async () => {
    render(<WorkflowValidation validationErrors={broken} />);
    fireEvent.click(
      screen.getByRole('button', { name: 'View Validation Errors' }),
    );

    const dialog = await screen.findByRole('dialog');
    expect(
      within(dialog).getByText(/The workflow must have a valid initial state/),
    ).toBeInTheDocument();
    expect(within(dialog).getByText('State Errors')).toBeInTheDocument();
    expect(within(dialog).getByText(/No roles\./)).toBeInTheDocument();
    expect(within(dialog).getByText('Transition Errors')).toBeInTheDocument();
    expect(
      within(dialog).getByText(/Points to a missing state\./),
    ).toBeInTheDocument();
  });
});

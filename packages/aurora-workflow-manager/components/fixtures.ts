import type { Workflow } from '@plone-collective/workflow-manager-core/types/workflow';

/**
 * A small workflow for the stories and the tests: two states, one transition
 * between them, and the context the editor needs (roles, groups, the
 * permissions the workflow manages and the types it can be assigned to).
 */
export const workflowFixture: Workflow = {
  id: 'review_workflow',
  title: 'Review workflow',
  description: 'Content is drafted, reviewed and published.',
  assigned_types: ['Document'],
  initial_state: 'draft',
  states: [
    {
      id: 'draft',
      title: 'Draft',
      description: 'Being written.',
      isInitial: true,
      isFinal: false,
      permissions: ['View', 'Modify portal content'],
      transitions: ['submit'],
    },
    {
      id: 'published',
      title: 'Published',
      description: 'Visible to everyone.',
      isInitial: false,
      isFinal: true,
      permissions: ['View'],
      transitions: [],
    },
  ],
  transitions: [
    { id: 'submit', title: 'Submit for review', new_state_id: 'published' },
  ],
  context_data: {
    assignable_types: [
      { id: 'Document', title: 'Page' },
      { id: 'News Item', title: 'News Item' },
    ],
    available_roles: ['Anonymous', 'Authenticated', 'Editor', 'Reviewer'],
    groups: [{ id: 'AuthenticatedUsers', title: 'Logged-in users' }],
    managed_permissions: [
      {
        perm: 'View',
        name: 'View',
        description: 'Can see the item.',
      },
      {
        perm: 'Modify portal content',
        name: 'Modify portal content',
        description: 'Can change the item.',
      },
    ],
  },
};

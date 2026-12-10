import { type Workflow } from './workflow';

export interface GroupRolesData {
  [groupId: string]: string[];
}

export interface GroupInfo {
  id: string;
  title: string;
}

export interface GroupRolesTabProps {
  data: GroupRolesData;
  groups: GroupInfo[];
  availableRoles: string[];
  onChange: (newData: GroupRolesData) => void;
  isDisabled: boolean;
}

export interface PermissionRolesData {
  [permissionName: string]: string[];
}

export interface PermissionInfo {
  name: string;
  perm: string;
  description: string;
}

export interface PermissionRolesTabProps {
  data: PermissionRolesData;
  managedPermissions: PermissionInfo[];
  availableRoles: string[];
  onChange: (newData: PermissionRolesData) => void;
  isDisabled: boolean;
}

export interface PropertiesData {
  isInitialState: boolean;
  title: string;
  description: string;
}

export interface PropertiesTabProps {
  data: PropertiesData;
  onChange: (newData: PropertiesData) => void;
  isDisabled: boolean;
  handleDeleteState: (stateId: string, replacementStateId?: string) => void;
  selectedStateId: string | null;
  /** The form schema, which the Volto add-on's tab renders. Aurora labels from its catalog. */
  schema?: unknown;
  /** True when a transition leads to the state: deleting it needs a replacement. */
  needsReplacement?: boolean;
  /** The states the deleted state can be replaced with. */
  replacementStates?: { id: string; title: string }[];
}

export interface TransitionsData {
  selected: string[];
}

export interface AvailableTransition {
  id: string;
  title: string;
}

export interface TransitionsTabProps {
  data: TransitionsData;
  availableTransitions: AvailableTransition[];
  onChange: (newData: TransitionsData) => void;
  isDisabled: boolean;
}

export interface StateData {
  properties: PropertiesData;
  transitions: TransitionsData;
  permissions: PermissionRolesData;
  groupRoles: GroupRolesData;
}

export interface StateProps {
  workflowId: string;
  workflow: Workflow;
  onDataChange: (payload: any | null) => void;
  isDisabled: boolean;
  /** Called after a state is deleted, so the parent reloads the workflow. */
  onChanged?: () => void;
  /** Opens the editor on this state, such as one clicked in the graph. */
  selectedStateId?: string | null;
}

export interface CreateStateProps {
  workflowId: string;
  isOpen: boolean;
  onClose: () => void;
  /** Called after a state is created, so the parent reloads the workflow. */
  onCreated?: () => void;
}

export interface StateObject {
  id: string;
  title: string;
  description: string;
  transitions: string[];
  permission_roles: Record<string, string[]>;
  group_roles: Record<string, string[]>;
}

export interface ListStatesResponse {
  workflow_id: string;
  workflow_title: string;
  initial_state: string | null;
  states: StateObject[];
}

export interface StateActionResponse {
  status: string;
  state: StateObject;
  message: string;
}

export interface DeleteStateResponse {
  status: string;
  message: string;
}

export interface StateReduxState {
  get: {
    loading: boolean;
    loaded: boolean;
    error: string | null;
    data: StateObject | null;
  };
  list: {
    loading: boolean;
    loaded: boolean;
    error: string | null;
    data: ListStatesResponse | null;
  };
  add: {
    loading: boolean;
    loaded: boolean;
    error: string | null;
    data: StateActionResponse | null;
  };
  update: {
    loading: boolean;
    loaded: boolean;
    error: string | null;
    data: StateActionResponse | null;
  };
  delete: {
    loading: boolean;
    loaded: boolean;
    error: string | null;
    data: DeleteStateResponse | null;
  };
}

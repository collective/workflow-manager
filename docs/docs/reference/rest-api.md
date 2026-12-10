---
myst:
  html_meta:
    "description": "The REST API services of collective.workflowmanager, with their methods, paths, and request bodies."
    "property=og:description": "The REST API services of collective.workflowmanager, with their methods, paths, and request bodies."
    "property=og:title": "REST API"
    "keywords": "Plone, Workflow Manager, REST API, plone.restapi, workflow, state, transition"
---

# REST API

`collective.workflowmanager` registers these services on the Plone site root.
Every path below is relative to the site's API root, such as `http://localhost:8080/Plone/++api++`.
Request and response bodies are JSON.

(rest-api-permission-label)=

## Permission

Every service requires the `Manage portal` permission.
Requests from users without it get `401 Unauthorized`.

(rest-api-status-label)=

## Status codes

The services answer with these status codes:

| Status | Meaning |
|---|---|
| `200` | The request succeeded. |
| `201` | The service created a workflow, a state, or a transition. |
| `400` | A path segment or a field of the request body is missing or not valid. |
| `404` | The workflow, state, or transition in the path does not exist. |
| `409` | A workflow, state, or transition with the new id already exists. |
| `500` | Changing a state or a transition failed. |

The body of an error response has an `error` key with a message.
A service that answers `400` changes nothing.

(rest-api-workflows-label)=

## Workflows

| Method | Path | Does |
|---|---|---|
| `GET` | `/@workflows` | Lists the workflows of the site. |
| `GET` | `/@workflows/{workflow}` | Returns one workflow, with its states and transitions. |
| `POST` | `/@workflows` | Creates a workflow as a copy of another one. |
| `PATCH` | `/@workflows/{workflow}` | Changes the title or the description of a workflow. |
| `DELETE` | `/@workflows/{workflow}` | Deletes a workflow. |
| `POST` | `/@workflow-assign/{workflow}` | Assigns the workflow to a content type. |
| `POST` | `/@update-security/{workflow}` | Updates the role mappings of the existing content that uses the workflow. |
| `GET` | `/@sanity-check/{workflow}` | Checks the workflow for problems. |

`POST /@workflows` takes these fields:

| Field | Required | Value |
|---|---|---|
| `workflow-name` | yes | The title of the new workflow. Its id is the title in lowercase, with underscores in place of spaces. |
| `clone-from-workflow` | yes | The id of the workflow to copy. |

`PATCH /@workflows/{workflow}` takes `title` and `description`.
Both are optional.

`DELETE /@workflows/{workflow}` refuses, with `400`, a workflow that is still assigned to a content type.

`POST /@workflow-assign/{workflow}` takes `type_id`, the id of the content type.
It is required.

`GET /@sanity-check/{workflow}` returns `status`, `success` or `error`, and the problems it found:

-   `initial_state_error` is `true` when the workflow has no valid initial state.
-   `state_errors` lists the states that no transition reaches.
-   `transition_errors` lists the transitions that lead to no existing state, and those that no state offers.

(rest-api-states-label)=

## States

| Method | Path | Does |
|---|---|---|
| `GET` | `/@states/{workflow}` | Lists the states of a workflow. |
| `POST` | `/@states/{workflow}` | Adds a state. |
| `PATCH` | `/@states/{workflow}/{state}` | Changes a state. |
| `DELETE` | `/@states/{workflow}/{state}` | Deletes a state. |

`POST /@states/{workflow}` takes these fields:

| Field | Required | Value |
|---|---|---|
| `title` | yes | The title of the state. Its id is the title in lowercase, with underscores in place of spaces, and without other characters than letters, digits, and underscores. |
| `description` | no | The description of the state. |
| `clone_from_id` | no | The id of a state of the same workflow, whose settings the new state copies. |

`PATCH /@states/{workflow}/{state}` takes these fields, all optional:

| Field | Value |
|---|---|
| `title` | The title of the state. |
| `description` | The description of the state. |
| `is_initial_state` | `true` makes the state the initial state of the workflow. |
| `transitions` | The ids of the transitions that the state offers. |
| `permission_roles` | A mapping from each permission to the roles that have it in this state. |
| `group_roles` | A mapping from each group to the roles it has in this state. |

`DELETE /@states/{workflow}/{state}` needs `replacement_state_id` in the request body when a transition leads to the state.
Those transitions then lead to the replacement state.

(rest-api-transitions-label)=

## Transitions

| Method | Path | Does |
|---|---|---|
| `GET` | `/@transitions/{workflow}` | Lists the transitions of a workflow. |
| `GET` | `/@transition/{workflow}/{transition}` | Returns one transition. |
| `POST` | `/@transitions/{workflow}/{transition}` | Adds a transition with the id in the path. |
| `PATCH` | `/@transitions/{workflow}/{transition}` | Changes a transition. |
| `DELETE` | `/@transitions/{workflow}/{transition}` | Deletes a transition. |

The id of a new transition starts with a letter or an underscore, and has only letters, digits, and underscores.

`POST /@transitions/{workflow}/{transition}` takes these fields:

| Field | Required | Value |
|---|---|---|
| `title` | yes | The title of the transition. |
| `description` | no | The description of the transition. |
| `new_state_id` | no | The id of the state the transition leads to. |
| `clone_from_id` | no | The id of a transition of the same workflow, whose settings the new transition copies. |
| `initial_states` | no | The ids of the states that offer the new transition. |

`PATCH /@transitions/{workflow}/{transition}` takes these fields, all optional:

| Field | Value |
|---|---|
| `title` | The title of the transition. |
| `description` | The description of the transition. |
| `new_state_id` | The id of the state the transition leads to. It must exist. |
| `trigger_type` | `0` for an automatic transition, `1` for a transition that a user runs. |
| `guard` | An object with `permissions`, `roles`, and `groups`, each a list, and `expr`, a TALES expression. |
| `states_with_this_transition` | The ids of the states that offer the transition. |

(rest-api-layout-label)=

## Graph layout

| Method | Path | Does |
|---|---|---|
| `GET` | `/@workflow-layout/{workflow}` | Returns the stored positions of the graph's nodes. |
| `POST` | `/@workflow-layout/{workflow}` | Stores the positions of the graph's nodes. |

`GET` returns `workflow_id` and `layout`, an object that is empty until a layout is stored.
`POST` takes the layout as a JSON object, and refuses any other JSON value with `400`.
The site stores the layouts in an annotation.

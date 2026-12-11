# @plone-collective/workflow-manager-core

The code shared by the Volto and Plone Aurora add-ons of Workflow Manager, a visual workflow editor for Plone.

[![npm](https://img.shields.io/npm/v/@plone-collective/workflow-manager-core)](https://www.npmjs.com/package/@plone-collective/workflow-manager-core)
[![Documentation](https://img.shields.io/badge/-Documentation-blue?style=flat-square)](https://collective.github.io/workflow-manager/)
[![CI](https://github.com/collective/workflow-manager/actions/workflows/main.yml/badge.svg)](https://github.com/collective/workflow-manager/actions/workflows/main.yml)

You don't install this package yourself.
It comes with [`@plone-collective/volto-workflow-manager`](https://www.npmjs.com/package/@plone-collective/volto-workflow-manager) and [`@plone-collective/aurora-workflow-manager`](https://www.npmjs.com/package/@plone-collective/aurora-workflow-manager), which depend on it.

## What it contains

It has no user interface and no dependency on Volto or Plone Aurora: it is TypeScript, published as JavaScript with type declarations.

| Entry point | Contents |
|---|---|
| `@plone-collective/workflow-manager-core` | The constants, the graph helper and types, the workflow types, and the three reducers |
| `@plone-collective/workflow-manager-core/types/workflow`, `…/types/state`, `…/types/transition`, `…/types/graph` | The types of workflows, states, transitions, and the workflow graph, as the REST API of `collective.workflowmanager` returns them |
| `@plone-collective/workflow-manager-core/helpers/graph` | `workflowToGraph`, which turns a workflow into the nodes and edges of the graph editor |
| `@plone-collective/workflow-manager-core/helpers/state` | Helpers for the states of a workflow, such as the states that can replace a deleted one |
| `@plone-collective/workflow-manager-core/reducers/workflow`, `…/reducers/state`, `…/reducers/transition` | The reducers of the editor's data |
| `@plone-collective/workflow-manager-core/constants` | The action types the reducers handle |

## Documentation

- [Documentation](https://collective.github.io/workflow-manager/)
- [Issue tracker](https://github.com/collective/workflow-manager/issues)
- [Source code](https://github.com/collective/workflow-manager/tree/main/packages/workflow-manager-core)

## Credits

Workflow Manager was created by [Manas Kenge](https://github.com/Manas-Kenge).
It is maintained by the Plone Community, in the [collective](https://github.com/collective) organization.

## License

The project is licensed under the MIT License.

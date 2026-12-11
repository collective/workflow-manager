---
myst:
  html_meta:
    "description": "Workflow Manager is a visual workflow editor for Plone, with control panels for Volto and Plone Aurora."
    "property=og:description": "Workflow Manager is a visual workflow editor for Plone, with control panels for Volto and Plone Aurora."
    "property=og:title": "Workflow Manager"
    "keywords": "Plone, Volto, Aurora, workflow, collective.workflowmanager, volto-workflow-manager, aurora-workflow-manager"
---

# Workflow Manager

Workflow Manager is a visual workflow editor for {term}`Plone`, for both {term}`Volto` and {term}`Plone Aurora`.
It shows a {term}`workflow` as a graph of {term}`states <state>` and {term}`transitions <transition>`.

Site administrators can use it to do the following:

-   Create a workflow by copying an existing one.
-   Add, edit, and delete its states and transitions.
-   Set the permissions of each state and the guard of each transition.
-   Assign the workflow to a content type.
-   Check the workflow for problems, such as states that no transition reaches.

Workflow Manager has four packages, released together:

| Package | What it is | License |
|---|---|---|
| `collective.workflowmanager` | The backend {term}`add-on`, with the REST API services | GPL-2.0 |
| `@plone-collective/volto-workflow-manager` | The Volto add-on, with the control panel | MIT |
| `@plone-collective/aurora-workflow-manager` | The Plone Aurora add-on, with the control panel | MIT |
| `@plone-collective/workflow-manager-core` | The code both frontend add-ons share | MIT |

A site needs the backend add-on and one of the two frontend add-ons.
The core package comes with either frontend add-on.
You do not install it yourself.

It supports Plone 6.1 and 6.2 on Python 3.11 to 3.14, Volto 19, and Plone Aurora 1.0, in alpha.

The Storybook of each frontend add-on shows its components:

-   [Volto add-on Storybook](https://collective.github.io/workflow-manager/storybook/)
-   [Plone Aurora add-on Storybook](https://collective.github.io/workflow-manager/storybook-aurora/)

Workflow Manager was created by [Manas Kenge](https://github.com/Manas-Kenge).
It is maintained by the Plone Community, in the [collective](https://github.com/collective) organization.

```{toctree}
:caption: How-to guides
:maxdepth: 2
:hidden: true

how-to-guides/index
```

```{toctree}
:caption: Reference
:maxdepth: 2
:hidden: true

reference/index
```

```{toctree}
:caption: Appendices
:maxdepth: 2
:hidden: true

contributing
glossary
genindex
```

---
myst:
  html_meta:
    "description": "Workflow Manager is a visual workflow editor for Plone, built for Volto."
    "property=og:description": "Workflow Manager is a visual workflow editor for Plone, built for Volto."
    "property=og:title": "Workflow Manager"
    "keywords": "Plone, Volto, workflow, collective.workflowmanager, volto-workflow-manager"
---

# Workflow Manager

Workflow Manager is a visual workflow editor for {term}`Plone`, built for {term}`Volto`.
It shows a {term}`workflow` as a graph of {term}`states <state>` and {term}`transitions <transition>`.

Site administrators can use it to do the following:

-   Create a workflow by copying an existing one.
-   Add, edit, and delete its states and transitions.
-   Set the permissions of each state and the guard of each transition.
-   Assign the workflow to a content type.
-   Check the workflow for problems, such as states that no transition reaches.

Workflow Manager has two {term}`add-ons <add-on>`, released together:

| Package | What it is | License |
|---|---|---|
| `collective.workflowmanager` | The backend add-on, with the REST API services | GPL-2.0 |
| `@plone-collective/volto-workflow-manager` | The Volto add-on, with the control panel | MIT |

It supports Plone 6.1 and 6.2 on Python 3.11 to 3.14, and Volto 19.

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

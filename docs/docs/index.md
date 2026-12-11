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

(index-frontend-label)=

## Choose your frontend

A Plone site runs one frontend: Volto or Plone Aurora.
Workflow Manager has a control panel for each.
Install the backend add-on, then the add-on of the frontend your site runs.

````{grid} 1 1 2 2
:gutter: 3

```{grid-item-card} Volto
:link: install-volto-label
:link-type: ref
:img-top: /_static/screenshots/volto-editor.png
:img-alt: The workflow editor in Volto, with the graph of a workflow and its tabs in the sidebar.

For sites on {term}`Volto` 19.
```

```{grid-item-card} Plone Aurora
:link: install-aurora-label
:link-type: ref
:img-top: /_static/screenshots/aurora-editor.png
:img-alt: The workflow editor in Plone Aurora, with the graph of a workflow and its tabs in the sidebar of the CMSUI.

For sites on {term}`Plone Aurora` 1.0, in alpha.
```
````

The Storybook of each frontend add-on shows its components:

-   [Volto add-on Storybook](https://collective.github.io/workflow-manager/storybook/)
-   [Plone Aurora add-on Storybook](https://collective.github.io/workflow-manager/storybook-aurora/)

(index-packages-label)=

## Packages

Workflow Manager has four packages, released together.

| Package | What it is | License |
|---|---|---|
| `collective.workflowmanager` | The backend {term}`add-on`, with the REST API services | GPL-2.0 |
| `@plone-collective/volto-workflow-manager` | The Volto add-on, with the control panel | MIT |
| `@plone-collective/aurora-workflow-manager` | The Plone Aurora add-on, with the control panel | MIT |
| `@plone-collective/workflow-manager-core` | The code both frontend add-ons share | MIT |

The core package comes with either frontend add-on.
You do not install it yourself.

The backend add-on supports Plone 6.1 and 6.2 on Python 3.11 to 3.14.

(index-docs-label)=

## Documentation

````{grid} 1 1 3 3
:gutter: 3

```{grid-item-card} How-to guides
:link: how-to-guides/index
:link-type: doc

Install Workflow Manager, then create and edit a workflow.
```

```{grid-item-card} Reference
:link: reference/index
:link-type: doc

The REST API services of the backend add-on.
```

```{grid-item-card} Contributing
:link: contributing
:link-type: doc

Set up the repository, run the tests, and build this documentation.
```
````

Workflow Manager was created by [Manas Kenge](https://github.com/Manas-Kenge).
It is maintained by the Plone Community, in the [collective](https://github.com/collective) organization.

```{toctree}
:maxdepth: 2
:hidden: true

how-to-guides/index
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
